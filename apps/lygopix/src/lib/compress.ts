/**
 * Logika murni Lygopix: deteksi format dari isi berkas, batas, nama keluaran,
 * dimensi resize, metadata, dan penulis ZIP. Tanpa DOM supaya bisa diuji.
 * Pemrosesan gambarnya sendiri ada di Tool.svelte (canvas browser).
 */

export type ImageFormat = 'jpeg' | 'png' | 'webp' | 'avif' | 'heic';
export type OutputFormat = 'jpeg' | 'png' | 'webp' | 'avif';

export const LIMITS = {
	maxFileBytes: 50 * 1024 * 1024,
	maxPixels: 100_000_000,
	maxFiles: 50,
	maxBatchBytes: 500 * 1024 * 1024
} as const;

export const MIME: Record<OutputFormat, string> = {
	jpeg: 'image/jpeg',
	png: 'image/png',
	webp: 'image/webp',
	avif: 'image/avif'
};

export const EXT: Record<ImageFormat, string> = {
	jpeg: 'jpg',
	png: 'png',
	webp: 'webp',
	avif: 'avif',
	heic: 'heic'
};

function ascii(bytes: Uint8Array, start: number, length: number): string {
	let out = '';
	for (let i = start; i < start + length && i < bytes.length; i++) {
		out += String.fromCharCode(bytes[i]);
	}
	return out;
}

/** Deteksi format dari magic bytes, bukan ekstensi. Null bila tidak dikenal. */
export function detectFormat(bytes: Uint8Array): ImageFormat | null {
	if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return 'jpeg';
	}
	if (
		bytes.length >= 8 &&
		bytes[0] === 0x89 &&
		ascii(bytes, 1, 3) === 'PNG' &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a
	) {
		return 'png';
	}
	if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
		return 'webp';
	}
	if (bytes.length >= 12 && ascii(bytes, 4, 4) === 'ftyp') {
		const brand = ascii(bytes, 8, 4);
		if (brand === 'avif' || brand === 'avis') return 'avif';
		if (['heic', 'heix', 'hevc', 'heim', 'heis', 'mif1', 'mif2', 'msf1'].includes(brand)) {
			return 'heic';
		}
	}
	return null;
}

/** Animasi pada WebP (chunk ANIM) atau PNG (chunk acTL): hanya bingkai pertama yang diproses. */
export function isAnimated(bytes: Uint8Array, format: ImageFormat): boolean {
	if (format === 'webp') {
		for (let i = 12; i + 4 <= bytes.length; i++) {
			if (ascii(bytes, i, 4) === 'ANIM') return true;
			if (ascii(bytes, i, 4) === 'VP8 ') return false;
		}
	}
	if (format === 'png') {
		let offset = 8;
		while (offset + 8 <= bytes.length) {
			const length =
				(bytes[offset] << 24) |
				(bytes[offset + 1] << 16) |
				(bytes[offset + 2] << 8) |
				bytes[offset + 3];
			const type = ascii(bytes, offset + 4, 4);
			if (type === 'acTL') return true;
			if (type === 'IDAT' || length < 0) return false;
			offset += 12 + length;
		}
	}
	return false;
}

export type RejectReason =
	'empty' | 'too-large' | 'too-many-pixels' | 'batch-full' | 'batch-too-large';

/** Periksa satu berkas terhadap batas PRD §2.3 keputusan 2. */
export function checkLimits(
	fileBytes: number,
	pixels: number | null,
	batchCount: number,
	batchBytes: number
): RejectReason | null {
	if (fileBytes === 0) return 'empty';
	if (fileBytes > LIMITS.maxFileBytes) return 'too-large';
	if (pixels !== null && pixels > LIMITS.maxPixels) return 'too-many-pixels';
	if (batchCount >= LIMITS.maxFiles) return 'batch-full';
	if (batchBytes + fileBytes > LIMITS.maxBatchBytes) return 'batch-too-large';
	return null;
}

/** Nama keluaran: pola bawaan `nama-asli-lygopix`, ekstensi mengikuti format keluaran. */
export function outputName(originalName: string, format: OutputFormat, suffix: boolean): string {
	const base = originalName.replace(/\.[^.]+$/, '');
	const clean =
		base
			.replace(/[\\/:*?"<>|]/g, '-')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.replace(/^-|-$/g, '') || 'gambar';
	return `${clean}${suffix ? '-lygopix' : ''}.${EXT[format]}`;
}

/** Nama duplikat di batch/ZIP diberi nomor urut, tidak saling menimpa. */
export function dedupeNames(names: string[]): string[] {
	const seen = new Map<string, number>();
	return names.map((name) => {
		const count = seen.get(name) ?? 0;
		seen.set(name, count + 1);
		if (count === 0) return name;
		const dot = name.lastIndexOf('.');
		return dot === -1
			? `${name}-${count + 1}`
			: `${name.slice(0, dot)}-${count + 1}${name.slice(dot)}`;
	});
}

export interface ResizeOptions {
	maxWidth: number | null;
	maxHeight: number | null;
	percent: number | null;
}

/** Dimensi hasil resize proporsional. Tidak memperbesar kecuali persen > 100 diminta eksplisit. */
export function resizedDimensions(
	width: number,
	height: number,
	options: ResizeOptions
): { width: number; height: number } {
	let scale = 1;
	if (options.percent !== null && options.percent > 0) scale = options.percent / 100;
	if (options.maxWidth !== null && options.maxWidth > 0) {
		scale = Math.min(scale, options.maxWidth / width);
	}
	if (options.maxHeight !== null && options.maxHeight > 0) {
		scale = Math.min(scale, options.maxHeight / height);
	}
	if (options.percent === null) scale = Math.min(scale, 1);
	return {
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale))
	};
}

/** Lebar saran untuk mengejar target ukuran, dari rasio ukuran berkas (pendekatan akar). */
export function suggestedWidth(
	currentWidth: number,
	currentBytes: number,
	targetBytes: number
): number {
	if (currentBytes <= targetBytes) return currentWidth;
	return Math.max(1, Math.floor(currentWidth * Math.sqrt(targetBytes / currentBytes)));
}

export function formatBytes(bytes: number, lang: 'id' | 'en'): string {
	const units = ['B', 'KB', 'MB', 'GB'];
	let value = bytes;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	const decimals = unit === 0 || value >= 100 ? 0 : 1;
	const text = value.toFixed(decimals);
	return `${lang === 'id' ? text.replace('.', ',') : text} ${units[unit]}`;
}

/** Persentase perubahan ukuran; negatif berarti mengecil. */
export function percentChange(before: number, after: number): number {
	if (before === 0) return 0;
	return Math.round(((after - before) / before) * 100);
}

/**
 * Orientasi EXIF (1–8) dari JPEG, atau null. Dipakai untuk memastikan
 * orientasi diterapkan sebelum metadata dibuang.
 */
export function jpegExifOrientation(bytes: Uint8Array): number | null {
	const app1 = findJpegApp1Exif(bytes);
	if (!app1) return null;
	return readOrientation(app1.subarray(6));
}

function findJpegApp1Exif(bytes: Uint8Array): Uint8Array | null {
	if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
	let offset = 2;
	while (offset + 4 <= bytes.length) {
		if (bytes[offset] !== 0xff) return null;
		const marker = bytes[offset + 1];
		if (marker === 0xda || marker === 0xd9) return null;
		const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
		if (length < 2 || offset + 2 + length > bytes.length) return null;
		if (marker === 0xe1 && ascii(bytes, offset + 4, 6) === 'Exif\0\0') {
			return bytes.subarray(offset + 4, offset + 2 + length);
		}
		offset += 2 + length;
	}
	return null;
}

function readOrientation(tiff: Uint8Array): number | null {
	if (tiff.length < 8) return null;
	const little = tiff[0] === 0x49 && tiff[1] === 0x49;
	const u16 = (at: number) =>
		little ? tiff[at] | (tiff[at + 1] << 8) : (tiff[at] << 8) | tiff[at + 1];
	const u32 = (at: number) =>
		little
			? tiff[at] | (tiff[at + 1] << 8) | (tiff[at + 2] << 16) | (tiff[at + 3] << 24)
			: (tiff[at] << 24) | (tiff[at + 1] << 16) | (tiff[at + 2] << 8) | tiff[at + 3];
	if (u16(2) !== 42) return null;
	const ifd = u32(4);
	if (ifd + 2 > tiff.length) return null;
	const entries = u16(ifd);
	for (let i = 0; i < entries; i++) {
		const at = ifd + 2 + i * 12;
		if (at + 12 > tiff.length) return null;
		if (u16(at) === 0x0112) {
			const value = u16(at + 8);
			return value >= 1 && value <= 8 ? value : null;
		}
	}
	return null;
}

/** Tulis ulang tag orientasi jadi 1: piksel hasil sudah tegak, tag lama akan memutarnya lagi. */
function resetOrientation(exif: Uint8Array): Uint8Array {
	const copy = new Uint8Array(exif);
	const tiff = copy.subarray(6);
	if (tiff.length < 8) return copy;
	const little = tiff[0] === 0x49 && tiff[1] === 0x49;
	const u16 = (at: number) =>
		little ? tiff[at] | (tiff[at + 1] << 8) : (tiff[at] << 8) | tiff[at + 1];
	const u32 = (at: number) =>
		little
			? tiff[at] | (tiff[at + 1] << 8) | (tiff[at + 2] << 16) | (tiff[at + 3] << 24)
			: (tiff[at] << 24) | (tiff[at + 1] << 16) | (tiff[at + 2] << 8) | tiff[at + 3];
	if (u16(2) !== 42) return copy;
	const ifd = u32(4);
	if (ifd + 2 > tiff.length) return copy;
	const entries = u16(ifd);
	for (let i = 0; i < entries; i++) {
		const at = ifd + 2 + i * 12;
		if (at + 12 > tiff.length) break;
		if (u16(at) === 0x0112) {
			if (little) {
				tiff[at + 8] = 1;
				tiff[at + 9] = 0;
			} else {
				tiff[at + 8] = 0;
				tiff[at + 9] = 1;
			}
		}
	}
	return copy;
}

/**
 * Pertahankan metadata atas pilihan eksplisit pengguna: salin segmen APP1
 * (EXIF/XMP) JPEG asli ke hasil JPEG, atau chunk eXIf/teks PNG asli ke hasil
 * PNG. Format lain tidak bisa membawa metadata cara ini; kembalikan null.
 */
export function transplantMetadata(
	original: Uint8Array,
	result: Uint8Array,
	format: OutputFormat
): Uint8Array | null {
	if (format === 'jpeg') {
		const app1 = findJpegApp1Exif(original);
		if (!app1 || result.length < 2 || result[0] !== 0xff || result[1] !== 0xd8) return null;
		const segment = resetOrientation(app1);
		const length = segment.length + 2;
		const out = new Uint8Array(result.length + 2 + length);
		out.set(result.subarray(0, 2), 0);
		out[2] = 0xff;
		out[3] = 0xe1;
		out[4] = (length >> 8) & 0xff;
		out[5] = length & 0xff;
		out.set(segment, 6);
		out.set(result.subarray(2), 6 + segment.length);
		return out;
	}
	if (format === 'png') {
		const chunks = pngMetadataChunks(original);
		if (chunks.length === 0 || result.length < 8) return null;
		// Sisipkan sesudah IHDR hasil (8 byte tanda tangan + 25 byte chunk IHDR).
		const ihdrEnd =
			8 + 12 + ((result[8] << 24) | (result[9] << 16) | (result[10] << 8) | result[11]);
		if (ihdrEnd > result.length) return null;
		const extra = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
		const out = new Uint8Array(result.length + extra);
		out.set(result.subarray(0, ihdrEnd), 0);
		let at = ihdrEnd;
		for (const chunk of chunks) {
			out.set(chunk, at);
			at += chunk.length;
		}
		out.set(result.subarray(ihdrEnd), at);
		return out;
	}
	return null;
}

function pngMetadataChunks(bytes: Uint8Array): Uint8Array[] {
	const keep = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt']);
	const chunks: Uint8Array[] = [];
	let offset = 8;
	while (offset + 8 <= bytes.length) {
		const length =
			(bytes[offset] << 24) |
			(bytes[offset + 1] << 16) |
			(bytes[offset + 2] << 8) |
			bytes[offset + 3];
		const type = ascii(bytes, offset + 4, 4);
		if (length < 0 || offset + 12 + length > bytes.length) break;
		if (keep.has(type)) chunks.push(bytes.slice(offset, offset + 12 + length));
		if (type === 'IEND') break;
		offset += 12 + length;
	}
	return chunks;
}

/** Ada metadata yang bisa diperiksa di berkas ini? Untuk bahasa antarmuka yang jujur. */
export function hasMetadata(bytes: Uint8Array, format: ImageFormat): boolean {
	if (format === 'jpeg') return findJpegApp1Exif(bytes) !== null;
	if (format === 'png') return pngMetadataChunks(bytes).length > 0;
	return false;
}

const CRC_TABLE = (() => {
	const table = new Uint32Array(256);
	for (let n = 0; n < 256; n++) {
		let c = n;
		for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
		table[n] = c >>> 0;
	}
	return table;
})();

export function crc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
	return (crc ^ 0xffffffff) >>> 0;
}

/**
 * ZIP metode store (tanpa kompresi tambahan): gambar hasil sudah terkompresi,
 * jadi deflate hanya membuang waktu. Dibuat lokal, tanpa library.
 */
export function zipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
	const encoder = new TextEncoder();
	const parts: Uint8Array[] = [];
	const central: Uint8Array[] = [];
	let offset = 0;
	for (const file of files) {
		const name = encoder.encode(file.name);
		const crc = crc32(file.data);
		const local = new DataView(new ArrayBuffer(30));
		local.setUint32(0, 0x04034b50, true);
		local.setUint16(4, 20, true);
		local.setUint16(6, 0x0800, true); // nama UTF-8
		local.setUint16(8, 0, true); // store
		local.setUint32(14, crc, true);
		local.setUint32(18, file.data.length, true);
		local.setUint32(22, file.data.length, true);
		local.setUint16(26, name.length, true);
		parts.push(new Uint8Array(local.buffer), name, file.data);

		const entry = new DataView(new ArrayBuffer(46));
		entry.setUint32(0, 0x02014b50, true);
		entry.setUint16(4, 20, true);
		entry.setUint16(6, 20, true);
		entry.setUint16(8, 0x0800, true);
		entry.setUint32(16, crc, true);
		entry.setUint32(20, file.data.length, true);
		entry.setUint32(24, file.data.length, true);
		entry.setUint16(28, name.length, true);
		entry.setUint32(42, offset, true);
		central.push(new Uint8Array(entry.buffer), name);

		offset += 30 + name.length + file.data.length;
	}
	const centralSize = central.reduce((sum, part) => sum + part.length, 0);
	const end = new DataView(new ArrayBuffer(22));
	end.setUint32(0, 0x06054b50, true);
	end.setUint16(8, files.length, true);
	end.setUint16(10, files.length, true);
	end.setUint32(12, centralSize, true);
	end.setUint32(16, offset, true);
	const all = [...parts, ...central, new Uint8Array(end.buffer)];
	const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
	let at = 0;
	for (const part of all) {
		out.set(part, at);
		at += part.length;
	}
	return out;
}
