import { describe, expect, it } from 'vitest';
import {
	checkLimits,
	crc32,
	dedupeNames,
	detectFormat,
	formatBytes,
	hasMetadata,
	isAnimated,
	jpegExifOrientation,
	outputName,
	percentChange,
	resizedDimensions,
	suggestedWidth,
	transplantMetadata,
	zipStore
} from './compress.ts';

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

describe('detectFormat', () => {
	it('mengenali format dari isi, bukan ekstensi', () => {
		expect(detectFormat(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('jpeg');
		expect(detectFormat(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('png');
		expect(detectFormat(new Uint8Array([...text('RIFF'), 0, 0, 0, 0, ...text('WEBP')]))).toBe(
			'webp'
		);
		expect(detectFormat(new Uint8Array([0, 0, 0, 24, ...text('ftypavif')]))).toBe('avif');
		expect(detectFormat(new Uint8Array([0, 0, 0, 24, ...text('ftypheic')]))).toBe('heic');
		expect(detectFormat(text('GIF89a'))).toBeNull();
		expect(detectFormat(bytes())).toBeNull();
	});
});

describe('isAnimated', () => {
	it('mendeteksi chunk ANIM WebP dan acTL PNG', () => {
		const webp = new Uint8Array([
			...text('RIFF'),
			0,
			0,
			0,
			0,
			...text('WEBPVP8X'),
			...text('ANIM')
		]);
		expect(isAnimated(webp, 'webp')).toBe(true);
		const png = new Uint8Array([
			0x89,
			0x50,
			0x4e,
			0x47,
			0x0d,
			0x0a,
			0x1a,
			0x0a,
			0,
			0,
			0,
			0,
			...text('acTL'),
			0,
			0,
			0,
			0
		]);
		expect(isAnimated(png, 'png')).toBe(true);
	});
});

describe('checkLimits', () => {
	it('menolak per berkas dengan alasan batas yang dilewati', () => {
		expect(checkLimits(0, null, 0, 0)).toBe('empty');
		expect(checkLimits(51 * 1024 * 1024, null, 0, 0)).toBe('too-large');
		expect(checkLimits(1024, 101_000_000, 0, 0)).toBe('too-many-pixels');
		expect(checkLimits(1024, null, 50, 0)).toBe('batch-full');
		expect(checkLimits(1024, null, 1, 500 * 1024 * 1024)).toBe('batch-too-large');
		expect(checkLimits(1024, 1_000_000, 1, 2048)).toBeNull();
	});
});

describe('nama keluaran', () => {
	it('pola bawaan nama-asli-lygopix dengan ekstensi format keluaran', () => {
		expect(outputName('foto-produk.jpg', 'webp', true)).toBe('foto-produk-lygopix.webp');
		expect(outputName('foto produk (1).PNG', 'jpeg', true)).toBe('foto-produk-(1)-lygopix.jpg');
		expect(outputName('foto.jpg', 'jpeg', false)).toBe('foto.jpg');
	});
	it('duplikat diberi nomor urut', () => {
		expect(dedupeNames(['a.webp', 'a.webp', 'b.webp', 'a.webp'])).toEqual([
			'a.webp',
			'a-2.webp',
			'b.webp',
			'a-3.webp'
		]);
	});
});

describe('resize', () => {
	it('proporsional dan tidak memperbesar dari batas maksimum', () => {
		expect(
			resizedDimensions(4000, 3000, { maxWidth: 1000, maxHeight: null, percent: null })
		).toEqual({
			width: 1000,
			height: 750
		});
		expect(resizedDimensions(800, 600, { maxWidth: 1000, maxHeight: null, percent: null })).toEqual(
			{
				width: 800,
				height: 600
			}
		);
		expect(resizedDimensions(800, 600, { maxWidth: null, maxHeight: null, percent: 50 })).toEqual({
			width: 400,
			height: 300
		});
	});
	it('lebar saran untuk target ukuran', () => {
		expect(suggestedWidth(4000, 800_000, 200_000)).toBe(2000);
		expect(suggestedWidth(4000, 100_000, 200_000)).toBe(4000);
	});
});

describe('angka', () => {
	it('formatBytes dwibahasa', () => {
		expect(formatBytes(612 * 1024, 'id')).toBe('612 KB');
		expect(formatBytes(4.8 * 1024 * 1024, 'id')).toBe('4,8 MB');
		expect(formatBytes(4.8 * 1024 * 1024, 'en')).toBe('4.8 MB');
	});
	it('percentChange jujur untuk hasil membesar', () => {
		expect(percentChange(100, 13)).toBe(-87);
		expect(percentChange(84, 96)).toBe(14);
	});
});

/** JPEG minimal dengan APP1 EXIF orientasi 6 (little-endian). */
function jpegWithExif(orientation: number): Uint8Array {
	const tiff = bytes(
		0x49,
		0x49,
		42,
		0,
		8,
		0,
		0,
		0, // II, 42, IFD0 di offset 8
		1,
		0, // satu entri
		0x12,
		0x01,
		3,
		0,
		1,
		0,
		0,
		0,
		orientation,
		0,
		0,
		0, // tag orientasi, SHORT, 1
		0,
		0,
		0,
		0
	);
	const exif = new Uint8Array([...text('Exif\0\0'), ...tiff]);
	const length = exif.length + 2;
	return new Uint8Array([
		0xff,
		0xd8,
		0xff,
		0xe1,
		(length >> 8) & 0xff,
		length & 0xff,
		...exif,
		0xff,
		0xd9
	]);
}

describe('metadata', () => {
	it('membaca orientasi EXIF', () => {
		expect(jpegExifOrientation(jpegWithExif(6))).toBe(6);
		expect(jpegExifOrientation(bytes(0xff, 0xd8, 0xff, 0xd9))).toBeNull();
	});
	it('transplant JPEG menyalin EXIF dan menegakkan orientasi jadi 1', () => {
		const result = bytes(0xff, 0xd8, 0xff, 0xda, 0x00, 0x08, 1, 2, 3, 0xff, 0xd9);
		const out = transplantMetadata(jpegWithExif(6), result, 'jpeg');
		expect(out).not.toBeNull();
		expect(hasMetadata(out!, 'jpeg')).toBe(true);
		expect(jpegExifOrientation(out!)).toBe(1);
		expect(out!.subarray(out!.length - result.length + 2)).toEqual(result.subarray(2));
	});
	it('format lain tidak bisa membawa metadata', () => {
		expect(transplantMetadata(jpegWithExif(1), bytes(1, 2, 3), 'webp')).toBeNull();
	});
});

describe('zipStore', () => {
	it('crc32 sesuai nilai baku', () => {
		expect(crc32(text('123456789'))).toBe(0xcbf43926);
	});
	it('struktur ZIP store terbaca: local header, central directory, end record', () => {
		const zip = zipStore([
			{ name: 'a-lygopix.webp', data: text('isi-a') },
			{ name: 'b-lygopix.jpg', data: text('isi-b-lebih-panjang') }
		]);
		const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
		expect(view.getUint32(0, true)).toBe(0x04034b50);
		const endAt = zip.length - 22;
		expect(view.getUint32(endAt, true)).toBe(0x06054b50);
		expect(view.getUint16(endAt + 10, true)).toBe(2);
		const centralAt = view.getUint32(endAt + 16, true);
		expect(view.getUint32(centralAt, true)).toBe(0x02014b50);
		expect(new TextDecoder().decode(zip)).toContain('a-lygopix.webp');
	});
});
