/**
 * Satu-satunya berkas yang menyentuh canvas: dekode, resize, encode, dan
 * pencarian kualitas untuk target ukuran. Logika murninya ada di compress.ts.
 */
import {
	hasMetadata,
	LIMITS,
	MIME,
	resizedDimensions,
	suggestedWidth,
	transplantMetadata,
	type ImageFormat,
	type OutputFormat
} from './compress.ts';

export interface Settings {
	/** 1–100, tidak dipakai untuk PNG. */
	quality: number;
	maxWidth: number | null;
	targetBytes: number | null;
	/** Hex, mengisi bagian transparan saat keluarannya JPEG. */
	background: string;
	keepMetadata: boolean;
}

/** kept: dibawa; removed: ada lalu dibuang; lost: diminta tapi formatnya tidak bisa; none: memang tidak ada; unchecked: format masukan tidak bisa diperiksa. */
export type MetadataOutcome = 'kept' | 'removed' | 'lost' | 'none' | 'unchecked';

export interface Output {
	blob: Blob;
	format: OutputFormat;
	width: number;
	height: number;
	/** Dimensi piksel aslinya, dibaca dari bitmap. */
	source: { width: number; height: number };
	metadata: MetadataOutcome;
	/**
	 * Lebar yang disarankan bila target ukuran belum tercapai, selain itu null. Juga null bila
	 * metadata yang dipertahankan saja sudah melewati target: lebar berapa pun tidak menolong.
	 */
	suggestedWidth: number | null;
}

export type Failure = 'decode' | 'encode' | 'memory' | 'too-many-pixels' | 'webp-side';

export class EngineError extends Error {
	reason: Failure;
	constructor(reason: Failure) {
		super(reason);
		this.reason = reason;
	}
}

/** Muat sebagai <img>: dimensinya sudah terbaca dari header, pikselnya belum didekode. */
async function load(file: Blob): Promise<HTMLImageElement> {
	const img = new Image();
	img.src = URL.createObjectURL(file);
	try {
		await new Promise((resolve, reject) => {
			img.onload = resolve;
			img.onerror = () => reject(new EngineError('decode'));
		});
		return img;
	} finally {
		URL.revokeObjectURL(img.src);
	}
}

async function decode(file: Blob, input: ImageFormat): Promise<ImageBitmap | HTMLImageElement> {
	try {
		return await createImageBitmap(file, { imageOrientation: 'from-image' });
	} catch (error) {
		const img = await load(file);
		// Browser lama menolak opsi orientasinya; <img> sudah menerapkannya sendiri. Galat lain tidak
		// boleh lewat <img>: berkas terpotong diterimanya, dan bagian yang hilang jadi kosong. HEIC
		// dikecualikan karena hanya Safari yang membacanya dan perilakunya di sana belum diuji.
		if (error instanceof TypeError || input === 'heic') return img;
		// Memori habis dan berkas rusak ditolak dengan galat yang sama. Pembedanya: masih cukupkah memori
		// untuk bingkai dan bitmapnya? RangeError di sini dilaporkan compressImage sebagai memori.
		new ArrayBuffer(img.width * img.height * 8);
		throw new EngineError('decode');
	}
}

/**
 * Dekode `file` lalu gambar ke `canvas` seukuran hasil. Mengembalikan dimensi aslinya; bitmapnya
 * dilepas sebelum encode.
 */
async function draw(
	file: Blob,
	input: ImageFormat,
	canvas: HTMLCanvasElement,
	output: OutputFormat,
	settings: Settings
): Promise<{ width: number; height: number }> {
	const source = await decode(file, input);
	const size = { width: source.width, height: source.height };
	try {
		// <img> di probe() membagi dimensinya dengan kepadatan EXIF, jadi batasnya diperiksa lagi di sini.
		if (size.width * size.height > LIMITS.maxPixels) throw new EngineError('too-many-pixels');
		const { width, height } = resizedDimensions(size.width, size.height, {
			maxWidth: settings.maxWidth,
			maxHeight: null,
			percent: null
		});
		// Batas format WebP per sisi. Chromium memotong kelebihannya tanpa galat.
		if (output === 'webp' && Math.max(width, height) > 16383) throw new EngineError('webp-side');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new EngineError('memory');
		ctx.fillStyle = settings.background;
		ctx.fillRect(0, 0, width, height);
		// Canvas yang gagal dialokasikan tidak melempar apa pun dan hasilnya hitam polos.
		if (ctx.getImageData(0, 0, 1, 1).data[3] === 0) throw new EngineError('memory');
		if (output !== 'jpeg') ctx.clearRect(0, 0, width, height);
		// Bawaannya 'low', yang melewatkan piksel saat memperkecil lebih dari 2x: teks pecah, foto
		// berbintik, dan berkasnya justru membengkak.
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(source, 0, 0, width, height);
		return size;
	} finally {
		if (source instanceof ImageBitmap) source.close();
	}
}

function encode(canvas: HTMLCanvasElement, format: OutputFormat, quality: number): Promise<Blob> {
	return new Promise((resolve, reject) =>
		canvas.toBlob(
			(blob) => {
				// Null berarti canvas terlalu besar atau memori habis, bukan formatnya.
				if (!blob) reject(new EngineError('memory'));
				else if (blob.type !== MIME[format]) reject(new EngineError('encode'));
				else resolve(blob);
			},
			MIME[format],
			format === 'png' ? undefined : quality / 100
		)
	);
}

/** Dimensi gambar sesudah orientasi EXIF diterapkan. Melempar EngineError('decode'). */
export async function probe(file: Blob): Promise<{ width: number; height: number }> {
	const { naturalWidth: width, naturalHeight: height } = await load(file);
	return { width, height };
}

/** Apakah browser ini benar-benar bisa menulis format tersebut. */
export async function canEncode(format: OutputFormat): Promise<boolean> {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 2;
	return encode(canvas, format, 80).then(
		() => true,
		() => false
	);
}

/**
 * Kompres satu gambar. Melempar EngineError bila gagal, atau AbortError bila
 * `signal` dibatalkan di tengah jalan.
 */
export async function compressImage(
	file: File,
	input: ImageFormat,
	output: OutputFormat,
	settings: Settings,
	signal: AbortSignal
): Promise<Output> {
	const { quality, targetBytes, keepMetadata } = settings;
	const canvas = document.createElement('canvas');
	try {
		const source = await draw(file, input, canvas, output, settings);
		signal.throwIfAborted();
		let blob = await encode(canvas, output, quality);
		signal.throwIfAborted();

		const original = new Uint8Array(await file.arrayBuffer());
		const carry = async () =>
			transplantMetadata(original, new Uint8Array(await blob.arrayBuffer()), output);
		let carried = keepMetadata ? await carry() : null;
		// Metadata yang ikut memotong jatah target; ukurannya tetap berapa pun kualitas dan lebarnya.
		const budget = (targetBytes ?? Infinity) - (carried ? carried.length - blob.size : 0);

		// Target ukuran: cari kualitas lebih dulu, dimensi tidak diubah.
		if (blob.size > budget && output !== 'png') {
			let lo = 10;
			let hi = quality - 1;
			while (lo <= hi) {
				const mid = Math.floor((lo + hi) / 2);
				const candidate = await encode(canvas, output, mid);
				signal.throwIfAborted();
				if (candidate.size <= budget) {
					blob = candidate;
					lo = mid + 1;
				} else {
					if (candidate.size < blob.size) blob = candidate;
					hi = mid - 1;
				}
			}
			if (carried) carried = await carry();
		}

		let metadata: MetadataOutcome = 'none';
		if (input === 'avif' || input === 'heic') metadata = 'unchecked';
		else if (carried) metadata = 'kept';
		else if (hasMetadata(original, input)) metadata = keepMetadata ? 'lost' : 'removed';
		signal.throwIfAborted();

		return {
			blob: carried ? new Blob([carried.buffer as ArrayBuffer], { type: blob.type }) : blob,
			format: output,
			width: canvas.width,
			height: canvas.height,
			source,
			metadata,
			suggestedWidth:
				blob.size > budget && budget > 0 ? suggestedWidth(canvas.width, blob.size, budget) : null
		};
	} catch (error) {
		signal.throwIfAborted();
		throw error instanceof EngineError ? error : new EngineError('memory');
	} finally {
		// Dilepas sekarang juga, tanpa menunggu pengumpul sampah: berkas berikutnya butuh memorinya.
		canvas.width = 0;
	}
}
