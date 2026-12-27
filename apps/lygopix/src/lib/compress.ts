/**
 * Logika murni Lygopix: deteksi format dari isi berkas, batas, nama keluaran,
 * dimensi resize, metadata, dan penulis ZIP. Tanpa DOM supaya bisa diuji.
 * Pemrosesan gambarnya sendiri ada di engine.ts (canvas browser).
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

const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** Brand utama lalu brand kompatibel dari kotak ftyp AVIF/HEIC; kosong bila bukan ftyp. */
function ftypBrands(bytes: Uint8Array): string[] {
	if (bytes.length < 12 || ascii(bytes, 4, 4) !== 'ftyp') return [];
	const brands = [ascii(bytes, 8, 4)];
	const end = Math.min(view(bytes).getUint32(0), bytes.length);
	for (let at = 16; at + 4 <= end; at += 4) brands.push(ascii(bytes, at, 4));
	return brands;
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
	const brands = ftypBrands(bytes);
	// AVIF lebih dulu: brand utamanya boleh mif1/msf1, sama dengan HEIC.
	if (brands.includes('avif') || brands.includes('avis')) return 'avif';
	if (['heic', 'heix', 'hevc', 'heim', 'heis', 'mif1', 'mif2', 'msf1'].includes(brands[0])) {
		return 'heic';
	}
	return null;
}

/**
 * Animasi pada WebP (chunk ANIM), PNG (chunk acTL), atau AVIF (brand avis):
 * hanya bingkai pertama yang diproses.
 */
export function isAnimated(bytes: Uint8Array, format: ImageFormat): boolean {
	if (format === 'avif') return ftypBrands(bytes).includes('avis');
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
	// macOS menulis é sebagai e + tanda; disamakan supaya kembarannya dikenali dedupeNames.
	const base = originalName.normalize('NFC').replace(/\.[^.]+$/, '');
	const clean =
		base
			.replace(/[\\/:*?"<>|\p{Cc}]/gu, '-')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.replace(/^-|-$/g, '') || 'gambar';
	// Sistem berkas membatasi nama 255 byte UTF-8; sisanya untuk akhiran, nomor urut, dan ekstensi.
	const short = new TextDecoder()
		.decode(new TextEncoder().encode(clean).subarray(0, 230))
		.replace(/\uFFFD+$/, '');
	// Windows menolak nama perangkat seperti CON atau NUL, apa pun ekstensinya.
	return `${short}${suffix ? '-lygopix' : ''}.${EXT[format]}`.replace(
		/^(con|prn|aux|nul|com\d|lpt\d)(?=\.)/i,
		'$1-'
	);
}

/** Nama duplikat di batch/ZIP diberi nomor urut, tidak saling menimpa. */
export function dedupeNames(names: string[]): string[] {
	// Huruf besar dan kecil disamakan: di Windows dan macOS Foto.jpg menimpa foto.jpg.
	const used = new Set<string>();
	return names.map((name) => {
		const dot = name.lastIndexOf('.');
		const at = dot === -1 ? name.length : dot;
		let unique = name;
		for (let n = 2; used.has(unique.toLowerCase()); n++) {
			unique = `${name.slice(0, at)}-${n}${name.slice(at)}`;
		}
		used.add(unique.toLowerCase());
		return unique;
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

/**
 * Lebar saran untuk mengejar target ukuran, dari rasio ukuran berkas. Detail memadat saat gambar
 * diperkecil, jadi ukurannya turun lebih lambat daripada luasnya dan akar rasio hampir selalu
 * meleset. Pangkat 0,8 dan margin 5% diukur dari 24 foto dan ilustrasi, bukan diturunkan.
 */
export function suggestedWidth(
	currentWidth: number,
	currentBytes: number,
	targetBytes: number
): number {
	if (currentBytes <= targetBytes) return currentWidth;
	return Math.max(1, Math.floor(currentWidth * (targetBytes / currentBytes) ** 0.8 * 0.95));
}

export function formatBytes(bytes: number, lang: 'id' | 'en'): string {
	const units = ['B', 'KB', 'MB', 'GB'];
	let value = bytes;
	let unit = 0;
	// Batasnya dibandingkan sesudah pembulatan, supaya 1023,99 KB tampil 1,0 MB, bukan 1024 KB.
	while (Math.round(value) >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	const decimals = unit === 0 || value >= 99.95 ? 0 : 1;
	const text = value.toFixed(decimals);
	return `${lang === 'id' ? text.replace('.', ',') : text} ${units[unit]}`;
}

/** Persentase perubahan ukuran; negatif berarti mengecil. */
export function percentChange(before: number, after: number): number {
	if (before === 0) return 0;
	// Tidak pernah -100%: hasilnya tetap berisi, hanya pembulatannya yang bilang habis.
	return Math.max(-99, Math.round(((after - before) / before) * 100));
}

/**
 * Orientasi EXIF (1–8) dari JPEG, atau null. Dipakai untuk memastikan
 * orientasi diterapkan sebelum metadata dibuang.
 */
export function jpegExifOrientation(bytes: Uint8Array): number | null {
	const exif = jpegMetadataSegments(bytes).find(isExif);
	return exif ? tiffOrientation(exif.subarray(10)) : null;
}

const isExif = (segment: Uint8Array) => ascii(segment, 4, 6) === 'Exif\0\0';

/** Salinan segmen APP1 (EXIF, XMP), APP13 (IPTC), dan komentar, utuh dengan penandanya. */
function jpegMetadataSegments(bytes: Uint8Array): Uint8Array[] {
	const segments: Uint8Array[] = [];
	if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return segments;
	let offset = 2;
	while (offset + 4 <= bytes.length && bytes[offset] === 0xff) {
		const marker = bytes[offset + 1];
		// Penanda boleh didahului byte 0xFF pengisi sebanyak apa pun.
		if (marker === 0xff) {
			offset++;
			continue;
		}
		const end = offset + 2 + view(bytes).getUint16(offset + 2);
		if (marker === 0xda || marker === 0xd9 || end < offset + 4 || end > bytes.length) break;
		if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
			segments.push(bytes.slice(offset, end));
		}
		offset = end;
	}
	return segments;
}

/** Orientasi dari IFD0 blok TIFF, atau null. Dengan `reset`, tag itu ditulis ulang jadi 1. */
function tiffOrientation(tiff: Uint8Array, reset = false): number | null {
	if (tiff.length < 8) return null;
	const data = view(tiff);
	const little = tiff[0] === 0x49;
	if (data.getUint16(2, little) !== 42) return null;
	const ifd = data.getUint32(4, little);
	if (ifd + 2 > tiff.length) return null;
	const end = Math.min(ifd + 2 + data.getUint16(ifd, little) * 12, tiff.length);
	for (let at = ifd + 2; at + 12 <= end; at += 12) {
		if (data.getUint16(at, little) === 0x0112) {
			const value = data.getUint16(at + 8, little);
			if (reset && value !== 1) {
				data.setUint16(at + 8, 1, little);
				// Thumbnail di IFD1 masih rebah; dilepas dari daftar.
				if (end + 4 <= tiff.length) data.setUint32(end, 0, little);
			}
			return value >= 1 && value <= 8 ? value : null;
		}
	}
	return null;
}

/**
 * Pertahankan metadata atas pilihan eksplisit pengguna: salin segmen EXIF, XMP,
 * IPTC, dan komentar JPEG asli ke hasil JPEG, atau chunk eXIf/teks PNG asli ke
 * hasil PNG. Format lain tidak bisa membawa metadata cara ini; kembalikan null.
 */
export function transplantMetadata(
	original: Uint8Array,
	result: Uint8Array,
	format: OutputFormat
): Uint8Array | null {
	if ((format !== 'jpeg' && format !== 'png') || detectFormat(result) !== format) return null;
	const jpeg = format === 'jpeg';
	const parts = jpeg ? jpegMetadataSegments(original) : pngMetadataChunks(original);
	if (parts.length === 0) return null;
	for (const part of parts) {
		// Piksel hasil sudah tegak; tag orientasi lama akan memutarnya sekali lagi.
		if (jpeg && isExif(part)) {
			tiffOrientation(part.subarray(10), true);
		} else if (jpeg) {
			const at = ascii(part, 0, part.length).search(/(?<=tiff:Orientation(="|>))[2-8]/);
			if (at > 0) part[at] = 0x31;
		} else if (ascii(part, 4, 4) === 'eXIf') {
			tiffOrientation(part.subarray(8, -4), true);
			view(part).setUint32(part.length - 4, crc32(part.subarray(4, -4)));
		}
	}
	// Sesudah SOI pada JPEG; sesudah tanda tangan 8 byte dan IHDR 25 byte pada PNG.
	const at = jpeg ? 2 : 33;
	return concat([result.subarray(0, at), ...parts, result.subarray(at)]);
}

function concat(parts: Uint8Array[]): Uint8Array {
	const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let at = 0;
	for (const part of parts) {
		out.set(part, at);
		at += part.length;
	}
	return out;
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
	if (format === 'jpeg') return jpegMetadataSegments(bytes).length > 0;
	if (format === 'png') return pngMetadataChunks(bytes).length > 0;
	if (format === 'webp') {
		let offset = 12;
		while (offset + 8 <= bytes.length) {
			if (['EXIF', 'XMP '].includes(ascii(bytes, offset, 4))) return true;
			const size = view(bytes).getUint32(offset + 4, true);
			offset += 8 + size + (size % 2);
		}
	}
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
	// Bukan for…of: empat kali lebih lambat, dan ZIP-nya bisa ratusan MB.
	for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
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
	// Waktu DOS 32 bit: tanggal 0 berarti bulan 0 hari 0, yang tidak sah.
	const now = new Date();
	const stamp =
		((now.getFullYear() - 1980) << 25) |
		((now.getMonth() + 1) << 21) |
		(now.getDate() << 16) |
		(now.getHours() << 11) |
		(now.getMinutes() << 5) |
		(now.getSeconds() >> 1);
	let offset = 0;
	for (const file of files) {
		const name = encoder.encode(file.name);
		const crc = crc32(file.data);
		const local = new DataView(new ArrayBuffer(30));
		local.setUint32(0, 0x04034b50, true);
		local.setUint16(4, 20, true);
		local.setUint16(6, 0x0800, true); // nama UTF-8
		local.setUint16(8, 0, true); // store
		local.setUint32(10, stamp, true);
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
		entry.setUint32(12, stamp, true);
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
	return concat([...parts, ...central, new Uint8Array(end.buffer)]);
}
