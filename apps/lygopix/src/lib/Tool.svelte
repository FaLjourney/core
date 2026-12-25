<script lang="ts">
	import { onMount } from 'svelte';
	import { track } from '@core/analytics';
	import { getStoredThemeMode, setStoredThemeMode } from '@core/theme';
	import {
		checkLimits,
		dedupeNames,
		detectFormat,
		EXT,
		formatBytes,
		hasMetadata,
		isAnimated,
		MIME,
		outputName,
		percentChange,
		resizedDimensions,
		suggestedWidth,
		transplantMetadata,
		zipStore,
		type ImageFormat,
		type OutputFormat,
		type RejectReason
	} from '#lib/compress.ts';

	type Lang = 'id' | 'en';
	let { lang }: { lang: Lang } = $props();

	const copy = {
		id: {
			tagline: 'Kompresor gambar di browser',
			infoLabel: 'Penjelasan',
			tool: 'Alat',
			about: 'Penjelasan',
			dark: 'Gelap',
			light: 'Terang',
			title: 'Lygopix — Kompresor Gambar di Browser',
			description:
				'Perkecil ukuran gambar JPEG, PNG, WebP, AVIF, dan HEIC langsung di browser. Tanpa akun, tanpa unggahan, metadata dihapus sebagai bawaan.',
			headingA: 'Gambar besar,',
			headingB: 'jadi kecil.',
			sub: 'Masukkan gambar, atur format dan kualitasnya, bandingkan hasilnya, lalu unduh. Satu berkas atau lima puluh sekaligus.',
			localA: 'Tidak ada yang diunggah.',
			localB: 'Semua diproses di perangkat ini, tanpa akun.',
			dropTitle: 'Seret gambar ke sini',
			dropBody:
				'Atau pilih dari perangkat, atau tempel dari clipboard. JPEG, PNG, WebP, AVIF, dan HEIC.',
			choose: 'Pilih gambar',
			limits: 'maks 50 MB per berkas · 50 berkas per batch',
			addFiles: 'Tambah berkas',
			clear: 'Bersihkan',
			clearConfirm: 'Hasil yang belum diunduh akan hilang. Bersihkan semua berkas?',
			original: 'Asli',
			result: 'Hasil',
			saved: 'Hemat',
			biggerBy: (size: string) => `${size} lebih besar`,
			smallerBy: (size: string) => `${size} lebih kecil`,
			sameSize: 'Ukuran sama',
			compareLabel: 'Geser untuk membandingkan gambar asli dan hasil',
			zoom: 'Zoom 100%',
			fit: 'Pas layar',
			settings: 'Pengaturan',
			format: 'Format keluaran',
			formatOriginal: 'Asli',
			formatHint:
				'Bawaan mengikuti format asli berkas. Format yang tidak bisa ditulis browser ini dinonaktifkan, tidak diganti diam-diam.',
			formatUnsupported: (format: string) => `Browser ini tidak bisa menulis ${format}.`,
			quality: 'Kualitas',
			presetHigh: 'Tinggi',
			presetBalanced: 'Seimbang',
			presetSmall: 'Kecil',
			presetNote: (name: string) => `Preset ${name}. Geser untuk mengatur sendiri.`,
			customNote: 'Pengaturan sendiri, bukan preset.',
			pngQualityNote: 'PNG lossless: slider kualitas tidak dipakai untuk keluaran PNG.',
			target: 'Target ukuran maksimum',
			targetUnit: 'Satuan target ukuran',
			targetHint:
				'Kualitas diturunkan lebih dulu. Kalau belum cukup, resize ditawarkan dan hanya dipakai setelah kamu menyetujui.',
			maxWidth: 'Lebar maksimum',
			maxWidthPlaceholder: 'Asli',
			maxWidthHint: 'px, rasio dipertahankan, tidak diperbesar',
			bgColor: 'Warna latar untuk JPEG',
			bgHint: 'Bagian transparan diisi warna ini karena JPEG tidak mendukung transparansi.',
			keepMeta: 'Pertahankan metadata (EXIF)',
			metaHint:
				'Bawaan: metadata dihapus, termasuk lokasi dan info perangkat. Orientasi foto tetap diterapkan.',
			metaWarn:
				'Metadata yang dipertahankan bisa berisi lokasi pengambilan dan model perangkat. Siapa pun yang menerima berkas hasil bisa membacanya.',
			suffix: 'Akhiran nama -lygopix',
			outName: 'Nama hasil',
			download: 'Unduh hasil',
			downloadZip: 'Unduh semua sebagai ZIP',
			chooseFirst: 'Pilih gambar dulu',
			processing: 'Memproses…',
			cancel: 'Batalkan',
			batch: 'Batch',
			batchSummary: (files: number, before: string, after: string, saved: string, count: number) =>
				`${files} berkas · asli ${before} · hasil ${after} · hemat ${saved} dari ${count} berkas yang mengecil`,
			colFile: 'Berkas',
			colBefore: 'Asli',
			colAfter: 'Hasil',
			colDelta: 'Selisih',
			colStatus: 'Status',
			compare: 'Bandingkan',
			downloadOne: 'Unduh',
			downloadOriginal: 'Unduh asli',
			downloadResult: 'Unduh hasil',
			remove: 'Hapus',
			retry: 'Coba lagi',
			statusWaiting: 'Menunggu',
			statusProcessing: 'Memproses',
			statusDone: 'Selesai',
			statusBigger: 'Lebih besar dari asli',
			statusFailed: 'Gagal',
			statusCancelled: 'Dibatalkan',
			animatedNote: 'Gambar animasi: hanya bingkai pertama yang diproses.',
			metaRemovedNote: 'Metadata dihapus dari hasil.',
			metaKeptNote: 'Metadata dipertahankan sesuai pilihanmu.',
			metaCannotKeepNote:
				'Metadata tidak bisa dibawa ke format keluaran ini, jadi hasil tidak memuat metadata.',
			targetMissed: (size: string, width: number) =>
				`Target belum tercapai; hasil terdekat ${size}. Resize ke lebar ${width} px bisa mencapainya.`,
			applyResize: (width: number) => `Terapkan lebar ${width} px`,
			aboutHeading: 'Yang perlu diketahui',
			aboutBody:
				'Lygopix memperkecil berkas gambar langsung di browser. Gambar tidak dikirim ke server mana pun, dan hasil yang lebih besar dari aslinya ditandai apa adanya.',
			specFormat: 'Format',
			specFormatBody:
				'Masuk: JPEG, PNG, WebP, AVIF, HEIC. Keluar: JPEG, PNG, WebP, AVIF, mengikuti format asli sebagai bawaan. HEIC hanya masukan; hasil keluar sebagai format pilihanmu. Ketersediaan tiap format mengikuti kemampuan browser ini.',
			specLimits: 'Batas',
			specLimitsBody:
				'50 MB per berkas, 100 megapiksel per gambar, 50 berkas dan 500 MB per batch, diproses satu per satu. Berkas yang melewati batas ditolak sendiri dengan penjelasan; berkas lain tetap jalan. Di ponsel, gambar sangat besar bisa gagal karena memori perangkat.',
			specMeta: 'Metadata',
			specMetaBody:
				'EXIF, termasuk lokasi dan info perangkat, dihapus sebagai bawaan. Orientasi foto diterapkan ke piksel lebih dulu supaya foto tidak miring. Mempertahankan metadata harus dipilih sendiri.',
			specTarget: 'Target ukuran',
			specTargetBody:
				'Isi batas maksimum, misalnya 200 KB untuk formulir unggahan. Kualitas dicari lebih dulu; dimensi tidak diubah tanpa persetujuanmu.',
			specRights: 'Hak pakai hasil',
			specRightsBody:
				'Hasil kompresi bebas dipakai, termasuk untuk pekerjaan komersial, tanpa atribusi. Kode Lygopix berlisensi AGPL-3.0.',
			faqHeading: 'Pertanyaan umum',
			faq: [
				[
					'Apakah gambar saya diunggah ke server?',
					'Tidak. Dekode, kompresi, dan pembuatan ZIP semuanya berjalan di browser ini. Hasil hanya hidup selama halaman terbuka, kecuali kamu mengunduhnya.'
				],
				[
					'Kenapa hasil PNG kadang lebih besar?',
					'PNG yang sudah teroptimasi tidak selalu bisa diperkecil lagi tanpa mengubah format atau dimensi. Lygopix menandai hasil seperti itu dan menawarkan berkas aslinya.'
				],
				[
					'Kenapa AVIF atau WebP tidak bisa dipilih?',
					'Browser ini tidak menyediakan encoder untuk format itu. Lygopix menonaktifkannya dengan penjelasan, bukan mengganti format pilihanmu diam-diam.'
				],
				[
					'Kenapa berkas HEIC saya gagal?',
					'HEIC hanya diterima sebagai masukan, dan hanya browser tertentu yang bisa membacanya, misalnya Safari. Di browser lain, ubah HEIC ke JPEG lebih dulu.'
				]
			] as [string, string][],
			footer: 'Lygopix, kompresor gambar di browser.',
			footerRights: 'Hasil bebas dipakai komersial',
			footerLicense: 'Kode AGPL-3.0',
			errors: {
				unsupported:
					'Format berkas ini tidak didukung. Lygopix menerima JPEG, PNG, WebP, AVIF, dan HEIC.',
				empty: 'Berkas kosong, tidak ada yang bisa diproses.',
				'too-large': 'Berkas melewati batas 50 MB per berkas. Perkecil atau pisahkan berkas ini.',
				'too-many-pixels': 'Gambar melewati batas 100 megapiksel. Perkecil dimensinya lebih dulu.',
				'batch-full': 'Batch sudah berisi 50 berkas. Proses atau hapus sebagian dulu.',
				'batch-too-large': 'Batch melewati batas total 500 MB. Proses sebagian dulu.',
				decode:
					'Berkas tidak bisa dibaca browser ini; mungkin rusak atau formatnya tidak didukung di sini.',
				heicDecode:
					'Browser ini tidak bisa membaca HEIC. Ubah ke JPEG dulu, atau buka Lygopix di Safari.',
				heicFormat:
					'HEIC hanya masukan. Pilih format keluaran (JPEG, PNG, WebP, atau AVIF) untuk berkas ini.',
				encode: (format: string) =>
					`Browser ini tidak bisa menulis ${format}. Pilih format keluaran lain.`,
				memory:
					'Memori perangkat tidak cukup untuk gambar ini. Coba dimensi lebih kecil atau berkas lain dulu.',
				zip: 'ZIP gagal dibuat, mungkin karena memori. Hasil tetap bisa diunduh satu per satu.'
			}
		},
		en: {
			tagline: 'Image compressor in your browser',
			infoLabel: 'More info',
			tool: 'Tool',
			about: 'About',
			dark: 'Dark',
			light: 'Light',
			title: 'Lygopix — Image Compressor in Your Browser',
			description:
				'Shrink JPEG, PNG, WebP, AVIF, and HEIC images right in your browser. No account, no uploads, metadata removed by default.',
			headingA: 'Big images,',
			headingB: 'made small.',
			sub: 'Drop images in, set the format and quality, compare the result, then download. One file or fifty at once.',
			localA: 'Nothing is uploaded.',
			localB: 'Everything is processed on this device, with no account.',
			dropTitle: 'Drag images here',
			dropBody:
				'Or pick them from your device, or paste from the clipboard. JPEG, PNG, WebP, AVIF, and HEIC.',
			choose: 'Choose images',
			limits: 'max 50 MB per file · 50 files per batch',
			addFiles: 'Add files',
			clear: 'Clear',
			clearConfirm: 'Results that have not been downloaded will be lost. Clear all files?',
			original: 'Original',
			result: 'Result',
			saved: 'Saved',
			biggerBy: (size: string) => `${size} larger`,
			smallerBy: (size: string) => `${size} smaller`,
			sameSize: 'Same size',
			compareLabel: 'Drag to compare the original image and the result',
			zoom: 'Zoom 100%',
			fit: 'Fit screen',
			settings: 'Settings',
			format: 'Output format',
			formatOriginal: 'Original',
			formatHint:
				'Defaults to the file’s original format. Formats this browser cannot write are disabled, never swapped silently.',
			formatUnsupported: (format: string) => `This browser cannot write ${format}.`,
			quality: 'Quality',
			presetHigh: 'High',
			presetBalanced: 'Balanced',
			presetSmall: 'Small',
			presetNote: (name: string) => `${name} preset. Drag to set your own.`,
			customNote: 'Custom setting, not a preset.',
			pngQualityNote: 'PNG is lossless: the quality slider does not apply to PNG output.',
			target: 'Maximum target size',
			targetUnit: 'Target size unit',
			targetHint:
				'Quality is lowered first. If that is not enough, resizing is offered and only applied after you approve.',
			maxWidth: 'Maximum width',
			maxWidthPlaceholder: 'Original',
			maxWidthHint: 'px, aspect ratio kept, never enlarged',
			bgColor: 'Background colour for JPEG',
			bgHint: 'Transparent areas are filled with this colour because JPEG has no transparency.',
			keepMeta: 'Keep metadata (EXIF)',
			metaHint:
				'By default metadata is removed, including location and device info. Photo orientation is still applied.',
			metaWarn:
				'Kept metadata can include the location where the photo was taken and the device model. Anyone who receives the result can read it.',
			suffix: '-lygopix name suffix',
			outName: 'Result name',
			download: 'Download result',
			downloadZip: 'Download all as ZIP',
			chooseFirst: 'Choose an image first',
			processing: 'Processing…',
			cancel: 'Cancel',
			batch: 'Batch',
			batchSummary: (files: number, before: string, after: string, saved: string, count: number) =>
				`${files} files · original ${before} · result ${after} · saved ${saved} from ${count} files that got smaller`,
			colFile: 'File',
			colBefore: 'Original',
			colAfter: 'Result',
			colDelta: 'Change',
			colStatus: 'Status',
			compare: 'Compare',
			downloadOne: 'Download',
			downloadOriginal: 'Download original',
			downloadResult: 'Download result',
			remove: 'Remove',
			retry: 'Retry',
			statusWaiting: 'Waiting',
			statusProcessing: 'Processing',
			statusDone: 'Done',
			statusBigger: 'Larger than original',
			statusFailed: 'Failed',
			statusCancelled: 'Cancelled',
			animatedNote: 'Animated image: only the first frame is processed.',
			metaRemovedNote: 'Metadata removed from the result.',
			metaKeptNote: 'Metadata kept, as you chose.',
			metaCannotKeepNote:
				'Metadata cannot be carried into this output format, so the result has none.',
			targetMissed: (size: string, width: number) =>
				`Target not reached; closest result is ${size}. Resizing to ${width} px wide could reach it.`,
			applyResize: (width: number) => `Apply ${width} px width`,
			aboutHeading: 'Good to know',
			aboutBody:
				'Lygopix shrinks image files right in your browser. Images are not sent to any server, and a result that ends up larger than the original is labelled as such.',
			specFormat: 'Formats',
			specFormatBody:
				'In: JPEG, PNG, WebP, AVIF, HEIC. Out: JPEG, PNG, WebP, AVIF, defaulting to the original format. HEIC is input only; it comes out in the format you choose. Which formats work depends on this browser.',
			specLimits: 'Limits',
			specLimitsBody:
				'50 MB per file, 100 megapixels per image, 50 files and 500 MB per batch, processed one at a time. A file over a limit is rejected on its own with an explanation; the rest still run. On phones, very large images can fail on device memory.',
			specMeta: 'Metadata',
			specMetaBody:
				'EXIF, including location and device info, is removed by default. Photo orientation is applied to the pixels first so photos do not end up sideways. Keeping metadata must be chosen explicitly.',
			specTarget: 'Target size',
			specTargetBody:
				'Set a maximum, for example 200 KB for an upload form. Quality is searched first; dimensions are never changed without your approval.',
			specRights: 'Using the results',
			specRightsBody:
				'Compressed results are free to use, including commercially, with no attribution. Lygopix code is licensed under AGPL-3.0.',
			faqHeading: 'Common questions',
			faq: [
				[
					'Are my images uploaded to a server?',
					'No. Decoding, compression, and ZIP creation all run in this browser. Results live only while the page is open, unless you download them.'
				],
				[
					'Why is a PNG result sometimes larger?',
					'An already optimised PNG cannot always shrink further without changing format or dimensions. Lygopix labels those results and offers the original file.'
				],
				[
					'Why can I not choose AVIF or WebP?',
					'This browser provides no encoder for that format. Lygopix disables it with an explanation instead of silently changing your chosen format.'
				],
				[
					'Why did my HEIC file fail?',
					'HEIC is accepted as input only, and only some browsers can read it, such as Safari. In other browsers, convert HEIC to JPEG first.'
				]
			] as [string, string][],
			footer: 'Lygopix, an image compressor in your browser.',
			footerRights: 'Results free for commercial use',
			footerLicense: 'Code under AGPL-3.0',
			errors: {
				unsupported:
					'This file format is not supported. Lygopix accepts JPEG, PNG, WebP, AVIF, and HEIC.',
				empty: 'The file is empty; there is nothing to process.',
				'too-large':
					'The file is over the 50 MB per-file limit. Shrink it or process it separately.',
				'too-many-pixels':
					'The image is over the 100 megapixel limit. Reduce its dimensions first.',
				'batch-full': 'The batch already holds 50 files. Process or remove some first.',
				'batch-too-large': 'The batch is over the 500 MB total limit. Process some of it first.',
				decode: 'This browser cannot read the file; it may be damaged or unsupported here.',
				heicDecode:
					'This browser cannot read HEIC. Convert it to JPEG first, or open Lygopix in Safari.',
				heicFormat:
					'HEIC is input only. Choose an output format (JPEG, PNG, WebP, or AVIF) for this file.',
				encode: (format: string) =>
					`This browser cannot write ${format}. Choose another output format.`,
				memory:
					'The device ran out of memory for this image. Try smaller dimensions or another file first.',
				zip: 'The ZIP could not be created, possibly due to memory. Results can still be downloaded one by one.'
			}
		}
	} as const;

	const t = $derived(copy[lang]);

	type Status = 'waiting' | 'processing' | 'done' | 'failed' | 'cancelled';
	interface Item {
		id: number;
		file: File;
		name: string;
		format: ImageFormat | null;
		size: number;
		width: number;
		height: number;
		status: Status;
		rejected: boolean;
		error: string;
		note: string;
		animated: boolean;
		origUrl: string;
		result: Blob | null;
		resultUrl: string;
		outFormat: OutputFormat | null;
		outWidth: number;
		outHeight: number;
		targetMissed: boolean;
		suggestedWidth: number;
		downloaded: boolean;
	}

	let items = $state<Item[]>([]);
	let selectedId = $state<number | null>(null);
	let processing = $state(false);
	let dragging = $state(false);
	let compareValue = $state(58);
	let zoomed = $state(false);
	let zipError = $state('');
	let openInfo = $state<string | null>(null);
	let dark = $state(false);
	let encodeSupport = $state<Record<OutputFormat, boolean | null>>({
		jpeg: null,
		png: null,
		webp: null,
		avif: null
	});

	let formatChoice = $state<'original' | OutputFormat>('original');
	let quality = $state(80);
	let targetValue = $state<number | null>(null);
	let targetUnit = $state<'KB' | 'MB'>('KB');
	let maxWidth = $state<number | null>(null);
	let keepMeta = $state(false);
	let suffix = $state(true);
	let bgColor = $state('#ffffff');

	let nextId = 1;
	let runId = 0;
	let reprocessTimer: ReturnType<typeof setTimeout> | undefined;
	let fileInput: HTMLInputElement;

	const presets = $derived([
		{ name: t.presetHigh, value: 92 },
		{ name: t.presetBalanced, value: 80 },
		{ name: t.presetSmall, value: 60 }
	]);
	const formatOptions: { value: 'original' | OutputFormat; label: string }[] = $derived([
		{ value: 'original', label: t.formatOriginal },
		{ value: 'jpeg', label: 'JPEG' },
		{ value: 'png', label: 'PNG' },
		{ value: 'webp', label: 'WebP' },
		{ value: 'avif', label: 'AVIF' }
	]);

	const selected = $derived(items.find((item) => item.id === selectedId) ?? null);
	const doneItems = $derived(items.filter((item) => item.status === 'done' && item.result));
	const activePreset = $derived(presets.find((preset) => preset.value === quality) ?? null);
	const targetBytes = $derived(
		targetValue !== null && targetValue > 0
			? Math.round(targetValue * (targetUnit === 'MB' ? 1024 * 1024 : 1024))
			: null
	);
	const summary = $derived.by(() => {
		const before = doneItems.reduce((sum, item) => sum + item.size, 0);
		const after = doneItems.reduce((sum, item) => sum + (item.result?.size ?? 0), 0);
		const smaller = doneItems.filter((item) => (item.result?.size ?? 0) < item.size);
		const saved = smaller.reduce((sum, item) => sum + item.size - (item.result?.size ?? 0), 0);
		return { before, after, saved, smallerCount: smaller.length };
	});
	const previewName = $derived.by(() => {
		const item = selected ?? items[0];
		if (!item) return `gambar-lygopix.${EXT[formatChoice === 'original' ? 'jpeg' : formatChoice]}`;
		const format =
			formatChoice !== 'original'
				? formatChoice
				: item.format && item.format !== 'heic'
					? item.format
					: 'jpeg';
		return outputName(item.name, format, suffix);
	});

	// Analitik agregat tanpa cookie: hanya produk, halaman, bahasa, dan jenis
	// ekspor. Tanpa endpoint terkonfigurasi tidak ada yang dikirim; Do Not
	// Track dihormati oleh @core/analytics. Nama berkas tidak pernah dikirim.
	function count(exportType?: string) {
		void track(
			{
				product: 'lygopix',
				page: location.pathname,
				locale: lang,
				exportType,
				referrerDomain: document.referrer || undefined
			},
			{ endpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined }
		);
	}

	onMount(() => {
		count();
		const stored = getStoredThemeMode();
		dark =
			stored === 'dark' ||
			(stored !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
		applyTheme();
		try {
			const saved = JSON.parse(localStorage.getItem('lygopix:settings') ?? 'null') as Record<
				string,
				unknown
			> | null;
			if (saved) {
				if (typeof saved.quality === 'number') quality = saved.quality;
				if (typeof saved.suffix === 'boolean') suffix = saved.suffix;
				if (typeof saved.bgColor === 'string') bgColor = saved.bgColor;
			}
		} catch {
			// Preferensi lokal rusak: abaikan, pakai bawaan.
		}
		void detectEncodeSupport();
	});

	function applyTheme() {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light';
	}
	function toggleTheme() {
		dark = !dark;
		setStoredThemeMode(dark ? 'dark' : 'light');
		applyTheme();
	}

	function saveSettings() {
		try {
			localStorage.setItem('lygopix:settings', JSON.stringify({ quality, suffix, bgColor }));
		} catch {
			// Penyimpanan penuh/ditolak: alat tetap jalan tanpa preferensi tersimpan.
		}
	}

	async function detectEncodeSupport() {
		const canvas = document.createElement('canvas');
		canvas.width = 2;
		canvas.height = 2;
		for (const format of Object.keys(MIME) as OutputFormat[]) {
			const blob = await new Promise<Blob | null>((resolve) =>
				canvas.toBlob(resolve, MIME[format], 0.8)
			);
			encodeSupport[format] = blob !== null && blob.type === MIME[format];
		}
	}

	interface Decoded {
		source: CanvasImageSource;
		width: number;
		height: number;
		close: () => void;
	}

	async function decode(file: File): Promise<Decoded> {
		if ('createImageBitmap' in window) {
			try {
				const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
				return {
					source: bitmap,
					width: bitmap.width,
					height: bitmap.height,
					close: () => bitmap.close()
				};
			} catch {
				// Coba jalur <img> di bawah; sebagian browser menolak opsi orientasi.
			}
		}
		const url = URL.createObjectURL(file);
		try {
			const img = new Image();
			img.src = url;
			await img.decode();
			return {
				source: img,
				width: img.naturalWidth,
				height: img.naturalHeight,
				close: () => URL.revokeObjectURL(url)
			};
		} catch (error) {
			URL.revokeObjectURL(url);
			throw error;
		}
	}

	async function addFiles(files: FileList | File[]) {
		const incoming = [...files];
		for (const file of incoming) {
			const head = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
			const format = detectFormat(head);
			let item: Item = {
				id: nextId++,
				file,
				name: file.name || 'gambar',
				format,
				size: file.size,
				width: 0,
				height: 0,
				status: 'waiting',
				rejected: false,
				error: '',
				note: '',
				animated: format ? isAnimated(head, format) : false,
				origUrl: URL.createObjectURL(file),
				result: null,
				resultUrl: '',
				outFormat: null,
				outWidth: 0,
				outHeight: 0,
				targetMissed: false,
				suggestedWidth: 0,
				downloaded: false
			};
			items.push(item);
			// Mutasi sesudah ini harus lewat proksi state supaya tampilan ikut berubah.
			item = items[items.length - 1];
			if (!format) {
				item.status = 'failed';
				item.rejected = true;
				item.error = t.errors.unsupported;
				continue;
			}
			const batchBytes = items
				.filter((other) => other.id !== item.id && !other.rejected)
				.reduce((sum, other) => sum + other.size, 0);
			const batchCount = items.filter((other) => other.id !== item.id && !other.rejected).length;
			const reject: RejectReason | null = checkLimits(file.size, null, batchCount, batchBytes);
			if (reject) {
				item.status = 'failed';
				item.rejected = true;
				item.error = t.errors[reject];
				continue;
			}
			try {
				const decoded = await decode(file);
				item.width = decoded.width;
				item.height = decoded.height;
				decoded.close();
			} catch {
				item.status = 'failed';
				item.rejected = true;
				item.error = format === 'heic' ? t.errors.heicDecode : t.errors.decode;
				continue;
			}
			const pixelReject = checkLimits(file.size, item.width * item.height, 0, 0);
			if (pixelReject) {
				item.status = 'failed';
				item.rejected = true;
				item.error = t.errors[pixelReject];
			}
		}
		if (selectedId === null) {
			selectedId = items.find((item) => !item.rejected)?.id ?? items[0]?.id ?? null;
		}
		void processAll();
	}

	function encodeCanvas(
		canvas: HTMLCanvasElement,
		format: OutputFormat,
		qualityValue: number
	): Promise<Blob | null> {
		return new Promise((resolve) =>
			canvas.toBlob(resolve, MIME[format], format === 'png' ? undefined : qualityValue / 100)
		);
	}

	async function processItem(item: Item, run: number): Promise<void> {
		if (item.rejected || !item.format) return;
		item.status = 'processing';
		item.error = '';
		item.note = '';
		item.targetMissed = false;
		const outFormat: OutputFormat | null =
			formatChoice !== 'original' ? formatChoice : item.format === 'heic' ? null : item.format;
		if (!outFormat) {
			item.status = 'failed';
			item.error = t.errors.heicFormat;
			return;
		}
		if (encodeSupport[outFormat] === false) {
			item.status = 'failed';
			item.error = t.errors.encode(outFormat.toUpperCase());
			return;
		}
		let decoded: Decoded;
		try {
			decoded = await decode(item.file);
		} catch {
			item.status = 'failed';
			item.error = item.format === 'heic' ? t.errors.heicDecode : t.errors.decode;
			return;
		}
		try {
			const dims = resizedDimensions(decoded.width, decoded.height, {
				maxWidth,
				maxHeight: null,
				percent: null
			});
			const canvas = document.createElement('canvas');
			canvas.width = dims.width;
			canvas.height = dims.height;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('no-2d-context');
			if (outFormat === 'jpeg') {
				ctx.fillStyle = bgColor;
				ctx.fillRect(0, 0, dims.width, dims.height);
			}
			ctx.drawImage(decoded.source, 0, 0, dims.width, dims.height);
			decoded.close();

			let blob = await encodeCanvas(canvas, outFormat, quality);
			if (!blob || blob.type !== MIME[outFormat]) {
				item.status = 'failed';
				item.error = t.errors.encode(outFormat.toUpperCase());
				return;
			}

			// Target ukuran: cari kualitas lebih dulu, dimensi tidak diubah.
			if (targetBytes !== null && blob.size > targetBytes && outFormat !== 'png') {
				let lo = 10;
				let hi = quality - 1;
				let best: Blob = blob;
				for (let attempt = 0; attempt < 6 && lo <= hi; attempt++) {
					const mid = Math.floor((lo + hi) / 2);
					const candidate = await encodeCanvas(canvas, outFormat, mid);
					if (run !== runId) return;
					if (!candidate) break;
					if (candidate.size <= targetBytes) {
						best = candidate;
						lo = mid + 1;
					} else {
						if (candidate.size < best.size) best = candidate;
						hi = mid - 1;
					}
				}
				blob = best;
			}
			if (run !== runId) return;
			if (targetBytes !== null && blob.size > targetBytes) {
				item.targetMissed = true;
				item.suggestedWidth = suggestedWidth(dims.width, blob.size, targetBytes);
			}

			const originalBytes = new Uint8Array(await item.file.arrayBuffer());
			const hadMetadata = hasMetadata(originalBytes, item.format);
			if (keepMeta) {
				const resultBytes = new Uint8Array(await blob.arrayBuffer());
				const transplanted = transplantMetadata(originalBytes, resultBytes, outFormat);
				if (transplanted) {
					blob = new Blob([transplanted.buffer as ArrayBuffer], { type: MIME[outFormat] });
					item.note = t.metaKeptNote;
				} else if (hadMetadata) {
					item.note = t.metaCannotKeepNote;
				}
			} else if (hadMetadata) {
				item.note = t.metaRemovedNote;
			}
			if (item.animated) {
				item.note = item.note ? `${t.animatedNote} ${item.note}` : t.animatedNote;
			}
			if (run !== runId) return;

			if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
			item.result = blob;
			item.resultUrl = URL.createObjectURL(blob);
			item.outFormat = outFormat;
			item.outWidth = dims.width;
			item.outHeight = dims.height;
			item.downloaded = false;
			item.status = 'done';
		} catch {
			if (run !== runId) return;
			item.status = 'failed';
			item.error = t.errors.memory;
		}
	}

	async function processAll() {
		const run = ++runId;
		processing = true;
		zipError = '';
		for (const item of items) {
			if (run !== runId) return;
			if (item.rejected) continue;
			await processItem(item, run);
			// Beri napas ke antarmuka di antara berkas batch.
			await new Promise((resolve) => setTimeout(resolve, 0));
		}
		if (run === runId) processing = false;
	}

	function cancelProcessing() {
		runId++;
		processing = false;
		for (const item of items) {
			if (item.status === 'processing' || item.status === 'waiting') {
				if (!item.result) item.status = 'cancelled';
			}
		}
	}

	function scheduleReprocess() {
		saveSettings();
		if (items.length === 0) return;
		clearTimeout(reprocessTimer);
		reprocessTimer = setTimeout(() => void processAll(), 500);
	}

	function removeItem(item: Item) {
		URL.revokeObjectURL(item.origUrl);
		if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
		items = items.filter((other) => other.id !== item.id);
		if (selectedId === item.id) selectedId = items[0]?.id ?? null;
	}

	function clearAll() {
		if (doneItems.some((item) => !item.downloaded) && !confirm(t.clearConfirm)) return;
		cancelProcessing();
		for (const item of items) {
			URL.revokeObjectURL(item.origUrl);
			if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
		}
		items = [];
		selectedId = null;
		zipError = '';
	}

	function downloadBlob(blob: Blob, name: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 4000);
	}

	function itemOutName(item: Item): string {
		return outputName(item.name, item.outFormat ?? 'jpeg', suffix);
	}

	function downloadItem(item: Item) {
		if (!item.result) return;
		downloadBlob(item.result, itemOutName(item));
		item.downloaded = true;
		count('single');
	}

	function downloadOriginal(item: Item) {
		downloadBlob(item.file, item.name);
		count('original');
	}

	async function downloadZip() {
		zipError = '';
		try {
			const names = dedupeNames(doneItems.map(itemOutName));
			const files = await Promise.all(
				doneItems.map(async (item, index) => ({
					name: names[index],
					data: new Uint8Array(await item.result!.arrayBuffer())
				}))
			);
			const zip = zipStore(files);
			downloadBlob(
				new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' }),
				'lygopix-results.zip'
			);
			for (const item of doneItems) item.downloaded = true;
			count('zip');
		} catch {
			zipError = t.errors.zip;
		}
	}

	function applySuggestedWidth(width: number) {
		maxWidth = width;
		scheduleReprocess();
	}

	function onDrop(event: DragEvent) {
		event.preventDefault();
		dragging = false;
		if (event.dataTransfer?.files.length) void addFiles(event.dataTransfer.files);
	}

	function onPaste(event: ClipboardEvent) {
		const files = [...(event.clipboardData?.files ?? [])];
		if (files.length) void addFiles(files);
	}

	function statusLabel(item: Item): string {
		if (item.status === 'done' && item.result && item.result.size > item.size)
			return t.statusBigger;
		return {
			waiting: t.statusWaiting,
			processing: t.statusProcessing,
			done: t.statusDone,
			failed: t.statusFailed,
			cancelled: t.statusCancelled
		}[item.status];
	}

	function deltaLabel(item: Item): string {
		if (!item.result) return '—';
		const percent = percentChange(item.size, item.result.size);
		return percent > 0 ? `+${percent}%` : `${percent}%`;
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
</svelte:head>

<svelte:window onpaste={onPaste} />

{#snippet infoTip(id: string, text: string)}
	<span class="info-wrap">
		<button
			type="button"
			class="info-btn"
			aria-label={t.infoLabel}
			aria-expanded={openInfo === id}
			onclick={() => (openInfo = openInfo === id ? null : id)}
			onkeydown={(event) => {
				if (event.key === 'Escape') openInfo = null;
			}}
		>
			<svg
				viewBox="0 0 24 24"
				width="18"
				height="18"
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
			>
				<circle cx="12" cy="12" r="9" />
				<path d="M12 11v5" stroke-linecap="round" />
				<circle cx="12" cy="8" r="0.5" fill="currentColor" />
			</svg>
		</button>
		{#if openInfo === id}
			<span class="info-pop" role="note">{text}</span>
		{/if}
	</span>
{/snippet}

<header>
	<a class="brand" href="#alat" aria-label="Lygopix">
		<svg viewBox="0 0 28 28" width="32" height="32" aria-hidden="true">
			<rect width="28" height="28" fill="currentColor" />
			<path fill="var(--color-background)" d="M6 6h5v12h9v4H6z" />
			<rect x="19" y="6" width="4" height="4" fill="#22c55e" />
			<rect x="19" y="12" width="3" height="3" fill="#22c55e" opacity=".65" />
			<rect x="19" y="16" width="2" height="2" fill="#22c55e" opacity=".4" />
		</svg>
		<span>Lygopix</span>
		<small>{t.tagline}</small>
	</a>
	<nav aria-label="Lygopix">
		<a href="#alat">{t.tool}</a>
		<a href="#penjelasan">{t.about}</a>
	</nav>
	<div class="header-actions">
		<div class="segmented" role="group" aria-label="Bahasa / Language">
			<button type="button" aria-pressed={lang === 'id'} onclick={() => (location.href = '/id/')}>
				ID
			</button>
			<button type="button" aria-pressed={lang === 'en'} onclick={() => (location.href = '/en/')}>
				EN
			</button>
		</div>
		<button type="button" class="ghost" aria-pressed={dark} onclick={toggleTheme}>
			{dark ? t.light : t.dark}
		</button>
	</div>
</header>

<main id="alat">
	<section class="intro">
		<h1>{t.headingA}<br /><span class="shrink">{t.headingB}</span></h1>
		<div>
			<p>{t.sub}</p>
			<p class="local"><b>{t.localA}</b> {t.localB}</p>
		</div>
	</section>

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<section
		class="tool"
		ondragover={(event) => {
			event.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={onDrop}
	>
		<div class={['stage', { dragging }]}>
			{#if items.length === 0}
				<div class="dropzone">
					<p class="big">{t.dropTitle}</p>
					<p>{t.dropBody}</p>
					<button type="button" class="btn-primary" onclick={() => fileInput.click()}>
						{t.choose}
					</button>
					<p class="limits">{t.limits}</p>
				</div>
			{:else if selected}
				<div class="stage-head">
					<span class="fname">{selected.name}</span>
					{#if selected.width}
						<span class="dims">{selected.width} × {selected.height}</span>
					{/if}
					<span class="spacer"></span>
					{#if selected.result}
						<button
							type="button"
							class="ghost"
							aria-pressed={zoomed}
							onclick={() => (zoomed = !zoomed)}
						>
							{zoomed ? t.fit : t.zoom}
						</button>
					{/if}
					<button type="button" class="ghost" onclick={() => fileInput.click()}>
						{t.addFiles}
					</button>
					<button type="button" class="ghost" onclick={clearAll}>{t.clear}</button>
				</div>
				{#if selected.result && selected.resultUrl}
					<div class={['compare', { zoomed }]}>
						<div class="compare-inner" style={zoomed ? `width:${selected.width}px` : ''}>
							<img class="before-img" src={selected.origUrl} alt={selected.name} />
							<div class="after" style="clip-path: inset(0 0 0 {compareValue}%)">
								<img src={selected.resultUrl} alt="" />
							</div>
							<span class="tag before-tag">{t.original} · {formatBytes(selected.size, lang)}</span>
							<span class="tag after-tag">
								{t.result} · {formatBytes(selected.result.size, lang)}
							</span>
							<div class="handle" style="left:{compareValue}%"></div>
							<input
								type="range"
								min="0"
								max="100"
								bind:value={compareValue}
								aria-label={t.compareLabel}
							/>
						</div>
					</div>
					<div class="numbers">
						<div>
							<div class="label">{t.original}</div>
							<div class="value">{formatBytes(selected.size, lang)}</div>
							<div class="sub">
								{selected.format?.toUpperCase()} · {selected.width} × {selected.height}
							</div>
						</div>
						<div class="arrow" aria-hidden="true">→</div>
						<div>
							<div class="label">{t.result}</div>
							<div class="value">{formatBytes(selected.result.size, lang)}</div>
							<div class="sub">
								{selected.outFormat?.toUpperCase()} · {selected.outWidth} × {selected.outHeight}
							</div>
						</div>
						<div class={['saved', { bigger: selected.result.size > selected.size }]}>
							<div class="label">{t.saved}</div>
							<div class="value">{deltaLabel(selected)}</div>
							<div class="sub">
								{#if selected.result.size < selected.size}
									{t.smallerBy(formatBytes(selected.size - selected.result.size, lang))}
								{:else if selected.result.size > selected.size}
									{t.biggerBy(formatBytes(selected.result.size - selected.size, lang))}
								{:else}
									{t.sameSize}
								{/if}
							</div>
						</div>
					</div>
					{#if selected.targetMissed}
						<p class="notice">
							{t.targetMissed(formatBytes(selected.result.size, lang), selected.suggestedWidth)}
							<button
								type="button"
								class="ghost"
								onclick={() => applySuggestedWidth(selected!.suggestedWidth)}
							>
								{t.applyResize(selected.suggestedWidth)}
							</button>
						</p>
					{/if}
					{#if selected.note}
						<p class="caption">{selected.note}</p>
					{/if}
				{:else}
					<div class="stage-message" role="status">
						{#if selected.status === 'processing' || selected.status === 'waiting'}
							<p>{t.processing}</p>
						{:else if selected.error}
							<p class="error-text">{selected.error}</p>
						{/if}
					</div>
				{/if}
			{/if}
		</div>

		<aside class="panel" aria-label={t.settings}>
			<h2>{t.settings}</h2>

			<div class="field">
				<div class="label-row">
					<span class="flabel" id="format-label">{t.format}</span>{@render infoTip(
						'format',
						t.formatHint
					)}
				</div>
				<div class="format-grid" role="group" aria-labelledby="format-label">
					{#each formatOptions as option (option.value)}
						<button
							type="button"
							disabled={option.value !== 'original' && encodeSupport[option.value] === false}
							title={option.value !== 'original' && encodeSupport[option.value] === false
								? t.formatUnsupported(option.label)
								: undefined}
							aria-pressed={formatChoice === option.value}
							onclick={() => {
								formatChoice = option.value;
								scheduleReprocess();
							}}
						>
							{option.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="field">
				<div class="label-row">
					<span class="flabel">{t.quality}</span>{@render infoTip('quality', t.pngQualityNote)}
				</div>
				<div class="presets">
					{#each presets as preset (preset.value)}
						<button
							type="button"
							aria-pressed={quality === preset.value}
							onclick={() => {
								quality = preset.value;
								scheduleReprocess();
							}}
						>
							{preset.name}<b>{preset.value}</b>
						</button>
					{/each}
				</div>
				<div class="slider-row">
					<input
						type="range"
						min="1"
						max="100"
						bind:value={quality}
						aria-label={t.quality}
						oninput={scheduleReprocess}
					/>
					<output>{quality}</output>
				</div>
				<p class="hint">
					{#if activePreset}
						{t.presetNote(activePreset.name)}
					{:else}
						{t.customNote}
					{/if}
				</p>
			</div>

			<div class="field">
				<div class="label-row">
					<label for="target-size">{t.target}</label>{@render infoTip('target', t.targetHint)}
				</div>
				<div class="inline-inputs">
					<input
						id="target-size"
						type="number"
						min="1"
						placeholder="—"
						inputmode="numeric"
						bind:value={targetValue}
						oninput={scheduleReprocess}
					/>
					<select aria-label={t.targetUnit} bind:value={targetUnit} onchange={scheduleReprocess}>
						<option value="KB">KB</option>
						<option value="MB">MB</option>
					</select>
				</div>
			</div>

			<div class="field">
				<div class="label-row">
					<label for="max-width">{t.maxWidth}</label>{@render infoTip('max-width', t.maxWidthHint)}
				</div>
				<div class="inline-inputs">
					<input
						id="max-width"
						type="number"
						min="1"
						placeholder={t.maxWidthPlaceholder}
						inputmode="numeric"
						bind:value={maxWidth}
						oninput={scheduleReprocess}
					/>
				</div>
			</div>

			{#if formatChoice === 'jpeg'}
				<div class="field">
					<div class="label-row">
						<label for="bg-color">{t.bgColor}</label>{@render infoTip('bg', t.bgHint)}
					</div>
					<div class="inline-inputs">
						<input id="bg-color" type="color" bind:value={bgColor} oninput={scheduleReprocess} />
						<span class="mono">{bgColor}</span>
					</div>
				</div>
			{/if}

			<div class="field">
				<div class="label-row">
					<label class="check">
						<input type="checkbox" bind:checked={keepMeta} onchange={scheduleReprocess} />
						<span>{t.keepMeta}</span>
					</label>
					{@render infoTip('metadata', t.metaHint)}
				</div>
				{#if keepMeta}
					<p class="warn">{t.metaWarn}</p>
				{/if}
			</div>

			<div class="field">
				<label class="check">
					<input type="checkbox" bind:checked={suffix} onchange={saveSettings} />
					<span>{t.suffix}</span>
				</label>
				<span class="flabel spaced">{t.outName}</span>
				<div class="outname">{previewName}</div>
			</div>

			<div class="actions">
				{#if processing}
					<button type="button" class="btn-secondary" onclick={cancelProcessing}>{t.cancel}</button>
				{/if}
				<button
					type="button"
					class="btn-primary"
					disabled={!selected?.result}
					onclick={() => selected && downloadItem(selected)}
				>
					{items.length === 0 ? t.chooseFirst : t.download}
				</button>
				{#if doneItems.length > 1}
					<button type="button" class="btn-secondary" onclick={downloadZip}>{t.downloadZip}</button>
				{/if}
				{#if zipError}
					<p class="error-text" role="alert">{zipError}</p>
				{/if}
			</div>
		</aside>
	</section>

	{#if items.length > 0}
		<section class="batch" aria-label={t.batch}>
			<div class="batch-head">
				<h2>{t.batch}</h2>
				{#if doneItems.length > 0}
					<span class="summary">
						{t.batchSummary(
							items.length,
							formatBytes(summary.before, lang),
							formatBytes(summary.after, lang),
							formatBytes(summary.saved, lang),
							summary.smallerCount
						)}
					</span>
				{/if}
				<span class="spacer"></span>
				{#if processing}
					<span class="summary" role="status">{t.processing}</span>
					<button type="button" class="btn-secondary" onclick={cancelProcessing}>{t.cancel}</button>
				{/if}
				<button type="button" class="btn-secondary" onclick={() => fileInput.click()}>
					{t.addFiles}
				</button>
				{#if doneItems.length > 1}
					<button type="button" class="btn-primary" onclick={downloadZip}>{t.downloadZip}</button>
				{/if}
			</div>
			<table>
				<thead>
					<tr>
						<th></th>
						<th>{t.colFile}</th>
						<th>{t.colBefore}</th>
						<th>{t.colAfter}</th>
						<th>{t.colDelta}</th>
						<th>{t.colStatus}</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each items as item (item.id)}
						<tr class={{ selected: item.id === selectedId }}>
							<td class="thumb-cell">
								{#if item.format && item.format !== 'heic' && !item.rejected}
									<img class="thumb" src={item.origUrl} alt="" />
								{:else}
									<div class="thumb-ph">{item.format?.toUpperCase() ?? '?'}</div>
								{/if}
							</td>
							<td>
								<span class="fn">{item.name}</span>
								<div class="meta">
									{#if item.width}
										{item.width} × {item.height}
										{#if item.result}
											→ {item.outFormat?.toUpperCase()}
											{item.outWidth} × {item.outHeight} ·
											{itemOutName(item)}
										{/if}
									{/if}
								</div>
								{#if item.error}
									<div class="meta error-text">{item.error}</div>
								{/if}
								{#if item.note}
									<div class="meta">{item.note}</div>
								{/if}
								{#if item.targetMissed && item.result}
									<div class="meta">
										{t.targetMissed(formatBytes(item.result.size, lang), item.suggestedWidth)}
										<button
											type="button"
											class="linklike"
											onclick={() => applySuggestedWidth(item.suggestedWidth)}
										>
											{t.applyResize(item.suggestedWidth)}
										</button>
									</div>
								{/if}
							</td>
							<td class="num">{formatBytes(item.size, lang)}</td>
							<td class="num">{item.result ? formatBytes(item.result.size, lang) : '—'}</td>
							<td class="num">
								{#if item.result}
									<span class={['delta', { bigger: item.result.size > item.size }]}>
										{deltaLabel(item)}
									</span>
								{:else}
									—
								{/if}
							</td>
							<td>
								<span
									class={[
										'status',
										{
											done:
												item.status === 'done' && !(item.result && item.result.size > item.size),
											bigger: item.status === 'done' && item.result && item.result.size > item.size,
											failed: item.status === 'failed'
										}
									]}
								>
									{statusLabel(item)}
								</span>
							</td>
							<td>
								<div class="row-actions">
									{#if item.result}
										<button type="button" onclick={() => (selectedId = item.id)}>
											{t.compare}
										</button>
										{#if item.result.size > item.size}
											<button type="button" onclick={() => downloadOriginal(item)}>
												{t.downloadOriginal}
											</button>
											<button type="button" onclick={() => downloadItem(item)}>
												{t.downloadResult}
											</button>
										{:else}
											<button type="button" onclick={() => downloadItem(item)}>
												{t.downloadOne}
											</button>
										{/if}
									{:else if item.status === 'failed' && !item.rejected}
										<button type="button" onclick={() => void processAll()}>{t.retry}</button>
									{/if}
									<button type="button" onclick={() => removeItem(item)}>{t.remove}</button>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	{/if}

	<section class="about" id="penjelasan">
		<h2>{t.aboutHeading}</h2>
		<p>{t.aboutBody}</p>
		<dl class="spec">
			<div>
				<dt>{t.specFormat}</dt>
				<dd>{t.specFormatBody}</dd>
			</div>
			<div>
				<dt>{t.specLimits}</dt>
				<dd>{t.specLimitsBody}</dd>
			</div>
			<div>
				<dt>{t.specMeta}</dt>
				<dd>{t.specMetaBody}</dd>
			</div>
			<div>
				<dt>{t.specTarget}</dt>
				<dd>{t.specTargetBody}</dd>
			</div>
			<div>
				<dt>{t.specRights}</dt>
				<dd>{t.specRightsBody}</dd>
			</div>
		</dl>
		<h3 class="faq-heading">{t.faqHeading}</h3>
		{#each t.faq as [question, answer] (question)}
			<details>
				<summary>{question}</summary>
				<p>{answer}</p>
			</details>
		{/each}
	</section>
</main>

<footer>
	<span>{t.footer}</span>
	<span class="spacer"></span>
	<span>{t.footerRights}</span>
	<span>{t.footerLicense}</span>
</footer>

{#if items.length > 0}
	<div class="mobile-bar">
		<button type="button" class="btn-secondary" onclick={() => fileInput.click()}>
			{t.addFiles}
		</button>
		{#if doneItems.length > 1}
			<button type="button" class="btn-primary" onclick={downloadZip}>{t.downloadZip}</button>
		{:else}
			<button
				type="button"
				class="btn-primary"
				disabled={!selected?.result}
				onclick={() => selected && downloadItem(selected)}
			>
				{t.download}
			</button>
		{/if}
	</div>
{/if}

<input
	bind:this={fileInput}
	type="file"
	accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif"
	multiple
	hidden
	onchange={(event) => {
		const input = event.currentTarget;
		if (input.files?.length) void addFiles(input.files);
		input.value = '';
	}}
/>

<style>
	header {
		display: flex;
		align-items: center;
		gap: 24px;
		padding: 12px 24px;
		border-bottom: 1px solid var(--color-border);
		background: var(--color-background);
		position: sticky;
		top: 0;
		z-index: 20;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--color-text);
		text-decoration: none;
		font-weight: 700;
		font-size: 1.125rem;
	}
	.brand small {
		font-weight: 400;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	nav {
		display: flex;
		gap: 20px;
		margin-left: auto;
	}
	nav a {
		color: var(--color-muted);
		text-decoration: none;
		font-size: 0.9375rem;
	}
	nav a:hover {
		color: var(--color-text);
	}
	.header-actions {
		display: flex;
		gap: 8px;
		align-items: center;
	}
	.segmented {
		display: flex;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
	}
	.segmented button {
		background: transparent;
		border: 0;
		color: var(--color-muted);
		padding: 7px 12px;
		min-height: 38px;
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}
	.segmented button[aria-pressed='true'] {
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-weight: 600;
	}
	.ghost {
		background: transparent;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		color: var(--color-text);
		padding: 7px 14px;
		min-height: 38px;
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}
	.linklike {
		background: none;
		border: 0;
		padding: 0;
		color: var(--color-accent);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		text-decoration: underline;
	}

	main {
		max-width: 1280px;
		margin: 0 auto;
		padding: 0 24px 64px;
	}
	.intro {
		display: grid;
		grid-template-columns: 1.4fr 1fr;
		gap: 32px;
		align-items: end;
		padding: 40px 0 28px;
	}
	h1 {
		font-size: clamp(2rem, 4.5vw, 3.25rem);
		line-height: 1.08;
		letter-spacing: -0.02em;
		margin: 0;
		font-weight: 800;
	}
	h1 .shrink {
		color: var(--color-accent);
	}
	.intro p {
		margin: 0;
		color: var(--color-muted);
		font-size: 1.0625rem;
		max-width: 42ch;
	}
	.intro .local {
		margin-top: 12px;
		color: var(--color-text);
		font-size: 0.9375rem;
	}
	.intro .local b {
		color: var(--color-accent);
	}

	.tool {
		display: grid;
		grid-template-columns: 1.55fr 1fr;
		gap: 24px;
		align-items: start;
	}
	.stage {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		background: var(--color-surface-muted);
		overflow: hidden;
	}
	.stage.dragging {
		border-color: var(--color-accent);
		box-shadow: inset 0 0 0 2px var(--color-accent);
	}
	.stage-head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-bottom: 1px solid var(--color-border);
		flex-wrap: wrap;
	}
	.stage-head .fname {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		overflow-wrap: anywhere;
	}
	.stage-head .dims {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.spacer {
		flex: 1;
	}
	.dropzone {
		margin: 24px;
		border: 2px dashed var(--color-border-strong);
		border-radius: var(--radius-panel);
		padding: 64px 24px;
		text-align: center;
		background: var(--color-background);
	}
	.dropzone .big {
		font-size: 1.375rem;
		font-weight: 700;
		margin: 0 0 8px;
	}
	.dropzone p {
		color: var(--color-muted);
		margin: 0 auto 20px;
		max-width: 46ch;
	}
	.dropzone .limits {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		margin: 20px 0 0;
	}
	.btn-primary {
		background: var(--color-accent);
		color: var(--color-on-accent);
		border: 1px solid var(--color-accent);
		border-radius: var(--radius-control);
		padding: 12px 22px;
		font: inherit;
		font-weight: 700;
		min-height: 48px;
		cursor: pointer;
	}
	.btn-primary:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.btn-secondary {
		background: var(--color-background);
		color: var(--color-text);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 11px 18px;
		font: inherit;
		font-weight: 600;
		min-height: 48px;
		cursor: pointer;
	}

	.compare {
		position: relative;
		line-height: 0;
		background: #000;
	}
	.compare.zoomed {
		overflow: auto;
		max-height: 70vh;
	}
	.compare-inner {
		position: relative;
	}
	.compare img {
		width: 100%;
		height: auto;
		display: block;
	}
	.compare .after {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.compare .after img {
		position: absolute;
		inset: 0;
		height: 100%;
		object-fit: cover;
	}
	.compare .tag {
		position: absolute;
		top: 12px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1;
		background: rgb(0 0 0 / 0.72);
		color: #fff;
		padding: 6px 9px;
		border-radius: 6px;
		z-index: 3;
	}
	.compare .before-tag {
		left: 12px;
	}
	.compare .after-tag {
		right: 12px;
	}
	.compare input[type='range'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: ew-resize;
		z-index: 4;
		margin: 0;
	}
	.compare .handle {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 2px;
		background: #fff;
		z-index: 2;
		pointer-events: none;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25);
	}
	.compare .handle::after {
		content: '‹ ›';
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background: #fff;
		color: #171717;
		border-radius: 999px;
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		font-size: 1rem;
		line-height: 1;
		box-shadow: 0 2px 10px rgb(0 0 0 / 0.35);
	}
	.caption {
		padding: 8px 16px;
		font-size: 0.8125rem;
		color: var(--color-muted);
		border-top: 1px solid var(--color-border);
		margin: 0;
	}
	.notice {
		display: flex;
		gap: 12px;
		align-items: center;
		flex-wrap: wrap;
		margin: 0;
		padding: 12px 16px;
		border-top: 1px solid var(--color-border);
		font-size: 0.9375rem;
	}
	.stage-message {
		padding: 64px 24px;
		text-align: center;
		color: var(--color-muted);
	}
	.error-text {
		color: var(--color-danger);
	}

	.numbers {
		display: grid;
		grid-template-columns: 1fr auto 1fr auto;
		gap: 16px;
		align-items: center;
		padding: 20px 24px;
	}
	.numbers .label {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-muted);
	}
	.numbers .value {
		font-family: var(--font-mono);
		font-size: clamp(1.5rem, 3vw, 2.25rem);
		font-weight: 700;
		line-height: 1.15;
	}
	.numbers .arrow {
		font-size: 1.5rem;
		color: var(--color-muted);
	}
	.numbers .saved {
		text-align: right;
	}
	.numbers .saved .value {
		color: var(--color-accent);
	}
	.numbers .saved.bigger .value {
		color: var(--color-warning);
	}
	.numbers .sub {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}

	.panel {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		background: var(--color-surface);
		padding: 20px;
	}
	.panel h2 {
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		margin: 0 0 16px;
	}
	.field {
		padding: 14px 0;
		border-top: 1px solid var(--color-border);
	}
	.field:first-of-type {
		border-top: 0;
		padding-top: 0;
	}
	.field label,
	.field .flabel {
		display: block;
		font-weight: 600;
		font-size: 0.9375rem;
		margin-bottom: 8px;
	}
	.field .flabel.spaced {
		margin-top: 14px;
	}
	.label-row {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 8px;
	}
	.label-row label,
	.label-row .flabel {
		margin-bottom: 0;
	}
	.info-wrap {
		display: inline-flex;
	}
	.field {
		position: relative;
	}
	.info-btn {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		padding: 0;
		background: transparent;
		border: 0;
		border-radius: 999px;
		color: var(--color-muted);
		cursor: pointer;
	}
	.info-btn:hover,
	.info-btn[aria-expanded='true'] {
		color: var(--color-accent);
	}
	.info-pop {
		position: absolute;
		left: 0;
		top: 44px;
		z-index: 30;
		width: min(280px, calc(100vw - 64px));
		padding: 12px 14px;
		background: var(--color-background);
		color: var(--color-text);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-panel);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
		font-size: 0.875rem;
		font-weight: 400;
		line-height: 1.5;
	}
	.field .hint {
		font-size: 0.8125rem;
		color: var(--color-muted);
		margin: 8px 0 0;
	}
	.format-grid {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 6px;
	}
	.format-grid button,
	.presets button {
		background: var(--color-background);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 10px 4px;
		min-height: 44px;
		font: inherit;
		font-size: 0.875rem;
		color: var(--color-text);
		cursor: pointer;
	}
	.format-grid button[aria-pressed='true'],
	.presets button[aria-pressed='true'] {
		border: 2px solid var(--color-accent);
		font-weight: 700;
		padding: 9px 3px;
	}
	.format-grid button:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.presets {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 6px;
		margin-bottom: 14px;
	}
	.presets button b {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
		font-weight: 400;
	}
	.slider-row {
		display: flex;
		align-items: center;
		gap: 14px;
	}
	.slider-row input[type='range'] {
		flex: 1;
		accent-color: var(--color-accent);
		height: 44px;
	}
	.slider-row output {
		font-family: var(--font-mono);
		font-size: 1.125rem;
		font-weight: 700;
		min-width: 3ch;
		text-align: right;
	}
	.inline-inputs {
		display: flex;
		gap: 8px;
		align-items: center;
		flex-wrap: wrap;
	}
	.inline-inputs input[type='number'],
	.inline-inputs select {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 1rem;
		background: var(--color-background);
		color: var(--color-text);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 10px 12px;
		min-height: 44px;
		width: 110px;
	}
	.inline-inputs select {
		width: auto;
		font-family: var(--font-sans);
	}
	.inline-inputs input[type='color'] {
		width: 56px;
		height: 44px;
		padding: 4px;
		background: var(--color-background);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		cursor: pointer;
	}
	.mono {
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		font-size: 0.9375rem;
		cursor: pointer;
	}
	.check input {
		width: 20px;
		height: 20px;
		margin-top: 2px;
		accent-color: var(--color-accent);
		flex: none;
	}
	.warn {
		margin-top: 10px;
		padding: 10px 12px;
		border: 1px solid var(--color-warning);
		border-radius: var(--radius-control);
		font-size: 0.875rem;
		background: var(--color-background);
	}
	.outname {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		background: var(--color-background);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		padding: 11px 12px;
		overflow-wrap: anywhere;
	}
	.panel .actions {
		display: grid;
		gap: 8px;
		margin-top: 18px;
	}

	.batch {
		margin-top: 24px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
	}
	.batch-head {
		display: flex;
		align-items: center;
		gap: 16px;
		flex-wrap: wrap;
		padding: 16px 20px;
		background: var(--color-surface);
	}
	.batch-head h2 {
		font-size: 1.125rem;
		margin: 0;
	}
	.batch-head .summary {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		color: var(--color-muted);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9375rem;
	}
	th {
		font-size: 0.75rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-muted);
		text-align: left;
		padding: 10px 16px;
		border-top: 1px solid var(--color-border);
		font-weight: 600;
	}
	td {
		padding: 12px 16px;
		border-top: 1px solid var(--color-border);
		vertical-align: middle;
	}
	tr.selected td {
		background: var(--color-surface-muted);
	}
	td .fn {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		overflow-wrap: anywhere;
	}
	td .meta {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-muted);
		margin-top: 2px;
		overflow-wrap: anywhere;
	}
	td .meta.error-text {
		color: var(--color-danger);
		font-family: var(--font-sans);
		font-size: 0.8125rem;
	}
	td.num {
		font-family: var(--font-mono);
		white-space: nowrap;
	}
	td .delta {
		font-weight: 700;
		color: var(--color-accent);
	}
	td .delta.bigger {
		color: var(--color-warning);
	}
	.status {
		font-size: 0.8125rem;
		font-weight: 600;
		white-space: nowrap;
		color: var(--color-muted);
	}
	.status.done {
		color: var(--color-success);
	}
	.status.bigger {
		color: var(--color-warning);
	}
	.status.failed {
		color: var(--color-danger);
	}
	.row-actions {
		display: flex;
		gap: 6px;
		justify-content: flex-end;
		flex-wrap: wrap;
	}
	.row-actions button {
		background: transparent;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		color: var(--color-text);
		padding: 7px 12px;
		min-height: 38px;
		font: inherit;
		font-size: 0.8125rem;
		white-space: nowrap;
		cursor: pointer;
	}
	.thumb {
		width: 56px;
		height: 42px;
		object-fit: cover;
		border-radius: 6px;
		display: block;
	}
	.thumb-ph {
		width: 56px;
		height: 42px;
		border-radius: 6px;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		display: grid;
		place-items: center;
		font-family: var(--font-mono);
		font-size: 0.625rem;
		color: var(--color-muted);
	}

	.about {
		margin-top: 72px;
	}
	.about h2 {
		font-size: 1.75rem;
		letter-spacing: -0.01em;
		margin: 0 0 8px;
	}
	.about > p {
		color: var(--color-muted);
		max-width: 62ch;
		margin: 0 0 28px;
	}
	.spec {
		border-top: 1px solid var(--color-border);
		margin: 0;
	}
	.spec div {
		display: grid;
		grid-template-columns: 240px 1fr;
		gap: 24px;
		padding: 18px 0;
		border-bottom: 1px solid var(--color-border);
	}
	.spec dt {
		font-weight: 700;
	}
	.spec dd {
		margin: 0;
		color: var(--color-muted);
		max-width: 68ch;
	}
	.faq-heading {
		font-size: 1.25rem;
		margin: 40px 0 8px;
	}
	details {
		border-bottom: 1px solid var(--color-border);
		padding: 14px 0;
	}
	summary {
		font-weight: 600;
		cursor: pointer;
		min-height: 24px;
	}
	details p {
		color: var(--color-muted);
		max-width: 68ch;
		margin: 8px 0 0;
	}
	footer {
		border-top: 1px solid var(--color-border);
		padding: 20px 24px 28px;
		font-size: 0.8125rem;
		color: var(--color-muted);
		display: flex;
		gap: 16px;
		flex-wrap: wrap;
		max-width: 1280px;
		margin: 0 auto;
	}
	.mobile-bar {
		display: none;
	}

	@media (max-width: 1023px) {
		header {
			flex-wrap: wrap;
			padding: 12px 16px;
			gap: 12px;
		}
		nav {
			order: 3;
			width: 100%;
			margin: 0;
		}
		.brand small {
			display: none;
		}
		main {
			padding: 0 16px 120px;
		}
		.intro {
			grid-template-columns: 1fr;
			gap: 16px;
			padding: 28px 0 20px;
		}
		.tool {
			grid-template-columns: 1fr;
		}
		.numbers {
			grid-template-columns: 1fr auto 1fr;
			padding: 16px;
		}
		.numbers .saved {
			grid-column: 1 / -1;
			text-align: left;
			border-top: 1px solid var(--color-border);
			padding-top: 12px;
		}
		.spec div {
			grid-template-columns: 1fr;
			gap: 6px;
		}
		thead {
			display: none;
		}
		table,
		tbody,
		tr,
		td {
			display: block;
			width: 100%;
		}
		tr {
			padding: 12px 16px;
			border-top: 1px solid var(--color-border);
		}
		td {
			border: 0;
			padding: 3px 0;
		}
		td.thumb-cell {
			display: none;
		}
		.row-actions {
			justify-content: flex-start;
			margin-top: 8px;
		}
		.mobile-bar {
			display: flex;
			gap: 8px;
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 25;
			padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
			background: var(--color-background);
			border-top: 1px solid var(--color-border);
		}
		.mobile-bar .btn-primary {
			flex: 1;
		}
		.dropzone {
			margin: 16px;
			padding: 44px 18px;
		}
	}
</style>
