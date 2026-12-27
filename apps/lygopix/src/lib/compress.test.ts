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
const join = (...parts: ArrayLike<number>[]) =>
	new Uint8Array(parts.flatMap((part) => Array.from(part)));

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
	it('membedakan AVIF dan HEIC yang brand utamanya sama-sama mif1 atau msf1', () => {
		const ftyp = (brands: string) =>
			join([0, 0, 0, brands.length + 12], text(`ftyp${brands.slice(0, 4)}`), bytes(0, 0, 0, 0), [
				...text(brands.slice(4))
			]);
		expect(detectFormat(ftyp('mif1mif1avifmiaf'))).toBe('avif');
		expect(detectFormat(ftyp('msf1msf1avismiaf'))).toBe('avif');
		expect(detectFormat(ftyp('mif1mif1heic'))).toBe('heic');
		expect(isAnimated(ftyp('avifmif1avis'), 'avif')).toBe(true);
		expect(isAnimated(ftyp('avifmif1miaf'), 'avif')).toBe(false);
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
		expect(outputName('e\u0301.jpg', 'jpeg', true)).toBe('\u00e9-lygopix.jpg');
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
	it('nomor urut tidak menabrak nama yang sudah ada, tanpa membedakan huruf besar', () => {
		expect(dedupeNames(['a.webp', 'a-2.webp', 'a.webp'])).toEqual([
			'a.webp',
			'a-2.webp',
			'a-3.webp'
		]);
		expect(dedupeNames(['a', 'a', 'a-2'])).toEqual(['a', 'a-2', 'a-2-2']);
		expect(dedupeNames(['Foto.jpg', 'foto.jpg'])).toEqual(['Foto.jpg', 'foto-2.jpg']);
	});
	it('nama selalu bisa disimpan: karakter kontrol dan nama perangkat Windows', () => {
		expect(outputName('a\u0001b\u007f.jpg', 'webp', true)).toBe('a-b-lygopix.webp');
		expect(outputName('CON.jpg', 'webp', false)).toBe('CON-.webp');
		expect(outputName('aux.v2.png', 'png', true)).toBe('aux-.v2-lygopix.png');
		expect(outputName('konsol.jpg', 'jpeg', false)).toBe('konsol.jpg');
	});
	it('nama panjang muat dalam 255 byte beserta nomor urutnya, tanpa memotong karakter', () => {
		for (const letter of ['x', '漢', '😀']) {
			const name = outputName(`${letter.repeat(300)}.jpg`, 'webp', true);
			expect(name).toMatch(new RegExp(`^${letter}+-lygopix\\.webp$`, 'u'));
			const last = dedupeNames(Array<string>(50).fill(name))[49];
			expect(text(last).length).toBeLessThanOrEqual(255);
		}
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
		// Akar rasio luas memberi 2000, dan ukuran hasilnya di lebar itu hampir selalu masih meleset.
		expect(suggestedWidth(4000, 800_000, 200_000)).toBe(1253);
		expect(suggestedWidth(4000, 800_000, 1)).toBe(1);
		expect(suggestedWidth(4000, 100_000, 200_000)).toBe(4000);
	});
});

describe('angka', () => {
	it('formatBytes dwibahasa', () => {
		expect(formatBytes(612 * 1024, 'id')).toBe('612 KB');
		expect(formatBytes(4.8 * 1024 * 1024, 'id')).toBe('4,8 MB');
		expect(formatBytes(4.8 * 1024 * 1024, 'en')).toBe('4.8 MB');
	});
	it('formatBytes tepat di bawah batas satuan', () => {
		expect(formatBytes(1023, 'id')).toBe('1023 B');
		expect(formatBytes(1023.99 * 1024, 'id')).toBe('1,0 MB');
		expect(formatBytes(1024 ** 3 - 1, 'en')).toBe('1.0 GB');
		expect(formatBytes(99.96 * 1024, 'id')).toBe('100 KB');
	});
	it('percentChange jujur untuk hasil membesar', () => {
		expect(percentChange(100, 13)).toBe(-87);
		expect(percentChange(84, 96)).toBe(14);
		expect(percentChange(3_800_000, 14_000)).toBe(-99);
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
	const segment = (marker: number, body: string) =>
		join([0xff, marker, 0, body.length + 2], text(body));
	const extras = [
		segment(0xe1, 'http://ns.adobe.com/xap/1.0/\0<x:xmpmeta/>'),
		segment(0xed, 'Photoshop 3.0\x008BIM'),
		segment(0xfe, 'catatan')
	];
	it('XMP, IPTC, dan komentar JPEG dikenali dan ikut dibawa', () => {
		const plain = join([0xff, 0xd8], segment(0xe0, 'JFIF\0'), [0xff, 0xd9]);
		expect(hasMetadata(plain, 'jpeg')).toBe(false);
		for (const extra of extras) {
			expect(hasMetadata(join([0xff, 0xd8], extra, [0xff, 0xd9]), 'jpeg')).toBe(true);
		}
		const original = join(jpegWithExif(6).slice(0, -2), ...extras, [0xff, 0xd9]);
		const upright = jpegWithExif(1).slice(0, -2);
		expect(transplantMetadata(original, plain, 'jpeg')).toEqual(
			join(upright, ...extras, plain.slice(2))
		);
		expect(jpegExifOrientation(original)).toBe(6);
	});
	it('orientasi lama juga dilepas dari thumbnail EXIF dan XMP', () => {
		const xmp = (value: number) =>
			segment(0xe1, `http://ns.adobe.com/xap/1.0/\0<x tiff:Orientation="${value}"/>`);
		const original = join(jpegWithExif(6).slice(0, -2), xmp(6), [0xff, 0xd9]);
		original[34] = 99; // penunjuk ke IFD1, tempat thumbnail
		expect(transplantMetadata(original, bytes(0xff, 0xd8, 0xff, 0xd9), 'jpeg')).toEqual(
			join(jpegWithExif(1).slice(0, -2), xmp(1), [0xff, 0xd9])
		);
	});
	it('byte 0xFF pengisi sebelum penanda JPEG tidak menyembunyikan metadata', () => {
		const padded = join([0xff, 0xd8, 0xff, 0xff], jpegWithExif(6).slice(2));
		expect(hasMetadata(padded, 'jpeg')).toBe(true);
		expect(jpegExifOrientation(padded)).toBe(6);
	});
	it('chunk EXIF dan XMP WebP dikenali, isi piksel yang mirip tidak', () => {
		const webp = (...chunks: [string, Uint8Array][]) =>
			join(
				text('RIFF\0\0\0\0WEBP'),
				...chunks.map(([type, body]) =>
					join(text(type), [body.length, 0, 0, 0], body, body.length % 2 ? [0] : [])
				)
			);
		expect(hasMetadata(webp(['VP8 ', text('odd')], ['EXIF', bytes(1)]), 'webp')).toBe(true);
		expect(hasMetadata(webp(['VP8 ', text('odd')], ['XMP ', bytes(1)]), 'webp')).toBe(true);
		expect(hasMetadata(webp(['VP8 ', text('EXIF XMP ')]), 'webp')).toBe(false);
	});
	it('transplant PNG menyisipkan eXIf dan teks sesudah IHDR, orientasi 1, CRC sah', () => {
		const chunk = (type: string, body: Uint8Array) => {
			const crc = crc32(join(text(type), body));
			return join([0, 0, 0, body.length], text(type), body, [
				crc >>> 24,
				(crc >>> 16) & 0xff,
				(crc >>> 8) & 0xff,
				crc & 0xff
			]);
		};
		const png = (...chunks: Uint8Array[]) =>
			join(
				[0x89, ...text('PNG\r\n\x1a\n')],
				chunk('IHDR', new Uint8Array(13)),
				...chunks,
				chunk('IEND', bytes())
			);
		const exif = (orientation: number) => chunk('eXIf', jpegWithExif(orientation).slice(12, -2));
		const note = chunk('tEXt', text('Author\0Penguji'));
		const pixels = chunk('IDAT', bytes(9));
		expect(transplantMetadata(png(exif(6), note), png(pixels), 'png')).toEqual(
			png(exif(1), note, pixels)
		);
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
	it('kedua header memuat waktu yang sah', () => {
		const zip = zipStore([{ name: 'a.webp', data: text('a') }]);
		const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
		const central = view.getUint32(zip.length - 6, true);
		for (const at of [10, central + 12]) {
			const stamp = view.getUint32(at, true);
			const time = new Date(
				1980 + (stamp >>> 25),
				((stamp >>> 21) & 15) - 1,
				(stamp >>> 16) & 31,
				(stamp >>> 11) & 31,
				(stamp >>> 5) & 63,
				(stamp & 31) * 2
			);
			expect(Math.abs(Date.now() - time.getTime())).toBeLessThan(5000);
		}
	});
});
