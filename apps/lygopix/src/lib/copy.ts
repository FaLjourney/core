/** Semua teks antarmuka, Indonesia dan Inggris. Kunci keduanya harus sama. */
export type Lang = 'id' | 'en';

export const copy = {
	id: {
		tagline: 'Kompresor gambar di browser',
		infoLabel: 'Penjelasan',
		tool: 'Alat',
		about: 'Penjelasan',
		dark: 'Gelap',
		light: 'Terang',
		title: 'Lygopix — Kompresor Gambar di Browser',
		description:
			'Perkecil ukuran gambar JPEG, PNG, WebP, dan AVIF langsung di browser. Tanpa akun, tanpa unggahan, metadata otomatis dihapus.',
		headingA: 'Gambar besar,',
		headingB: 'jadi kecil.',
		sub: 'Masukkan gambar, atur format dan kualitasnya, bandingkan hasilnya, lalu unduh. Satu berkas atau lima puluh sekaligus.',
		localA: 'Gambarmu tidak diunggah.',
		localB: 'Semua diproses di perangkat ini, tanpa akun.',
		dropTitle: 'Seret gambar ke sini',
		dropNow: 'Lepas gambar di sini',
		dropBody:
			'Atau pilih dari perangkat, atau tempel dari clipboard. JPEG, PNG, WebP, AVIF, HEIC (di Safari).',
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
			'Bawaannya format asli berkas. Format yang tidak bisa ditulis browser ini dinonaktifkan, jadi hasil selalu sesuai pilihanmu.',
		formatUnsupported: (format: string) => `Browser ini tidak bisa menulis ${format}.`,
		quality: 'Kualitas',
		presetHigh: 'Tinggi',
		presetBalanced: 'Seimbang',
		presetSmall: 'Kecil',
		presetNote: (name: string) => `Preset ${name}. Geser untuk mengatur sendiri.`,
		customNote: 'Pengaturan sendiri, bukan preset.',
		pngQualityNote: 'Keluaran PNG tidak punya tingkat kualitas, jadi slider ini diabaikan.',
		target: 'Target ukuran maksimum',
		targetUnit: 'Satuan target ukuran',
		targetHint:
			'Kualitas diturunkan lebih dulu, kecuali PNG. Kalau belum cukup, resize ditawarkan dan hanya dipakai setelah kamu setuju.',
		maxWidth: 'Lebar maksimum',
		maxWidthPlaceholder: 'Asli',
		invalidNumber: 'Isi angka di atas 0.',
		maxWidthHint: 'Rasio dipertahankan, gambar tidak diperbesar.',
		bgColor: 'Warna latar untuk JPEG',
		bgHint: 'Bagian transparan diisi warna ini karena JPEG tidak mendukung transparansi.',
		keepMeta: 'Pertahankan metadata (EXIF)',
		metaHint:
			'Bawaan: metadata dihapus, termasuk lokasi dan info perangkat. Orientasi foto tetap diterapkan.',
		metaWarn:
			'Metadata yang dipertahankan bisa berisi lokasi pengambilan dan model perangkat. Siapa pun yang menerima berkas hasil bisa membacanya.',
		download: 'Unduh hasil',
		downloadZip: 'Unduh semua sebagai ZIP',
		chooseFirst: 'Pilih gambar dulu',
		processing: 'Memproses…',
		cancel: 'Batalkan',
		batch: 'Batch',
		batchSummary: (
			done: number,
			files: number,
			before: string,
			after: string,
			saved: string,
			count: number
		) =>
			`${done === files ? '' : `${done} dari `}${files} berkas · asli ${before} · hasil ${after} · ` +
			(count ? `hemat ${saved} dari ${count} berkas yang mengecil` : 'tidak ada yang mengecil'),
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
		metaUncheckedNote:
			'Metadata aslinya tidak bisa diperiksa; hasilnya ditulis ulang tanpa metadata.',
		metaCannotKeepNote:
			'Metadata hanya bisa dipertahankan dari JPEG ke JPEG atau PNG ke PNG; hasil ini tidak memuatnya.',
		targetMissed: (size: string, width: number) =>
			`Target belum tercapai; hasil terdekat ${size}. Coba lebar ${width} px untuk semua berkas.`,
		targetMetadata: 'Target belum tercapai: metadata yang dipertahankan saja sudah melebihinya.',
		applyResize: (width: number) => `Terapkan lebar ${width} px`,
		aboutHeading: 'Yang perlu diketahui',
		aboutBody:
			'Lygopix memperkecil berkas gambar langsung di browser. Gambar tidak dikirim ke server mana pun, dan hasil yang lebih besar dari aslinya ditandai apa adanya.',
		specFormat: 'Format',
		specFormatBody:
			'Masuk: JPEG, PNG, WebP, dan AVIF; HEIC hanya di browser yang bisa membacanya, misalnya Safari. Keluar: JPEG dan PNG, ditambah WebP dan AVIF kalau browser ini bisa menulisnya. Bawaannya format asli. Untuk HEIC, atau AVIF di browser yang tidak bisa menulisnya, pilih format keluarannya sendiri.',
		specLimits: 'Batas',
		specLimitsFigures: [
			['50 MB', 'per berkas'],
			['100 MP', 'per gambar'],
			['50 berkas', 'per batch'],
			['500 MB', 'total batch']
		] as [string, string][],
		specLimitsBody:
			'Diproses satu per satu. Berkas yang melewati batas ditolak dengan penjelasan; berkas lain tetap jalan. Di ponsel, gambar sangat besar bisa gagal karena memori perangkat.',
		specMeta: 'Metadata',
		specMetaBody:
			'EXIF, termasuk lokasi dan info perangkat, otomatis dihapus. Orientasi foto diterapkan ke piksel lebih dulu supaya foto tidak miring. Kamu bisa mempertahankan metadata, tetapi tidak di semua format.',
		specTarget: 'Target ukuran',
		specTargetBody:
			'Isi batas maksimum, misalnya 200 KB untuk formulir unggahan. Kualitas diturunkan lebih dulu; dimensi tidak diubah tanpa persetujuanmu.',
		specRights: 'Hak pakai hasil',
		specRightsBody:
			'Hasil bebas dipakai, termasuk komersial, tanpa atribusi, selama kamu berhak atas gambar aslinya. Kode berlisensi AGPL-3.0.',
		faqHeading: 'Pertanyaan umum',
		faq: [
			[
				'Apakah gambar saya diunggah ke server?',
				'Tidak. Dekode, kompresi, dan pembuatan ZIP semuanya berjalan di browser ini. Hasil hilang begitu halaman ditutup, jadi unduh yang mau kamu simpan.'
			],
			[
				'Kenapa hasil PNG kadang lebih besar?',
				'Browser menulis ulang PNG tanpa mengoptimalkannya, jadi PNG yang sudah dioptimalkan bisa membesar. Lygopix menandainya dan menawarkan berkas asli. Coba juga format atau dimensi lain.'
			],
			[
				'Kenapa AVIF atau WebP tidak bisa dipilih?',
				'Browser ini tidak bisa menulis format itu, jadi pilihannya dinonaktifkan. WebP bisa ditulis Chrome dan Firefox; AVIF belum bisa ditulis kebanyakan browser.'
			],
			[
				'Kenapa berkas HEIC saya gagal?',
				'Kebanyakan browser tidak bisa membaca HEIC. Buka Lygopix di Safari, atau ubah ke JPEG dulu. Di Safari, pilih juga format keluarannya; HEIC hanya bisa jadi masukan.'
			]
		] as [string, string][],
		footer: 'Lygopix, kompresor gambar di browser.',
		footerRights: 'Hasil bebas dipakai komersial',
		footerLicense: 'Kode AGPL-3.0',
		errors: {
			unsupported: 'Format berkas ini tidak didukung. Pakai JPEG, PNG, WebP, atau AVIF.',
			empty: 'Berkas ini kosong. Pilih berkas lain.',
			'too-large': 'Berkas melewati batas 50 MB per berkas. Perkecil dulu di aplikasi lain.',
			'too-many-pixels':
				'Gambar melewati batas 100 megapiksel. Perkecil dimensinya di aplikasi lain.',
			'batch-full': 'Batch sudah berisi 50 berkas. Hapus sebagian dulu.',
			'batch-too-large': 'Batch melewati batas total 500 MB. Hapus sebagian dulu.',
			decode:
				'Browser ini tidak bisa membaca berkasnya; mungkin rusak. Coba simpan ulang sebagai JPEG atau PNG.',
			heicDecode:
				'Browser ini tidak bisa membaca HEIC. Ubah ke JPEG dulu, atau buka Lygopix di Safari.',
			heicFormat: 'HEIC hanya masukan. Pilih format keluaran lain, misalnya JPEG atau PNG.',
			encode: (format: string) =>
				`Browser ini tidak bisa menulis ${format}. Pilih format keluaran lain.`,
			memory:
				'Memori perangkat tidak cukup untuk gambar ini. Coba isi lebar maksimum yang lebih kecil.',
			'webp-side': 'WebP dibatasi 16.383 px per sisi. Isi lebar maksimum atau pilih format lain.',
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
			'Shrink JPEG, PNG, WebP, and AVIF images right in your browser. No account, no uploads, metadata removed by default.',
		headingA: 'Big images,',
		headingB: 'made small.',
		sub: 'Drop images in, set the format and quality, compare the result, then download. One file or fifty at once.',
		localA: 'Your images are not uploaded.',
		localB: 'Everything is processed on this device, no account needed.',
		dropTitle: 'Drag images here',
		dropNow: 'Drop images here',
		dropBody:
			'Or pick them from your device, or paste from the clipboard. JPEG, PNG, WebP, AVIF, HEIC (in Safari).',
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
			'Defaults to the file’s original format. Formats this browser cannot write are disabled, so you always get what you picked.',
		formatUnsupported: (format: string) => `This browser cannot write ${format}.`,
		quality: 'Quality',
		presetHigh: 'High',
		presetBalanced: 'Balanced',
		presetSmall: 'Small',
		presetNote: (name: string) => `${name} preset. Drag to set your own.`,
		customNote: 'Custom setting, not a preset.',
		pngQualityNote: 'PNG output has no quality level, so this slider is ignored.',
		target: 'Maximum target size',
		targetUnit: 'Target size unit',
		targetHint:
			'Quality is lowered first, except for PNG. If that falls short, resizing is offered and applied only if you agree.',
		maxWidth: 'Maximum width',
		maxWidthPlaceholder: 'Original',
		invalidNumber: 'Enter a number above 0.',
		maxWidthHint: 'Keeps the aspect ratio, never enlarges.',
		bgColor: 'Background colour for JPEG',
		bgHint: 'Transparent areas are filled with this colour because JPEG has no transparency.',
		keepMeta: 'Keep metadata (EXIF)',
		metaHint:
			'By default metadata is removed, including location and device info. Photo orientation is still applied.',
		metaWarn:
			'Kept metadata can include the location where the photo was taken and the device model. Anyone who receives the result can read it.',
		download: 'Download result',
		downloadZip: 'Download all as ZIP',
		chooseFirst: 'Choose an image first',
		processing: 'Processing…',
		cancel: 'Cancel',
		batch: 'Batch',
		batchSummary: (
			done: number,
			files: number,
			before: string,
			after: string,
			saved: string,
			count: number
		) =>
			`${done === files ? '' : `${done} of `}${files} ${files === 1 ? 'file' : 'files'} · original ${before} · result ${after} · ` +
			(count
				? `saved ${saved} from ${count} ${count === 1 ? 'file' : 'files'} that got smaller`
				: 'none got smaller'),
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
		metaUncheckedNote:
			'The original’s metadata cannot be checked; the result is written without any.',
		metaCannotKeepNote:
			'Metadata can only be kept from JPEG to JPEG or PNG to PNG; this result has none.',
		targetMissed: (size: string, width: number) =>
			`Target not reached; the closest result is ${size}. Try ${width} px wide for all files.`,
		targetMetadata:
			'Target not reached: the metadata you kept is larger than the target on its own.',
		applyResize: (width: number) => `Apply ${width} px width`,
		aboutHeading: 'Good to know',
		aboutBody:
			'Lygopix shrinks image files right in your browser. Images are not sent to any server, and a result that ends up larger than the original is labelled as such.',
		specFormat: 'Formats',
		specFormatBody:
			'In: JPEG, PNG, WebP, and AVIF, plus HEIC in browsers that can read it, such as Safari. Out: JPEG and PNG, plus WebP and AVIF if this browser can write them. The default is the original format. For HEIC, or AVIF in a browser that cannot write it, you pick one.',
		specLimits: 'Limits',
		specLimitsFigures: [
			['50 MB', 'per file'],
			['100 MP', 'per image'],
			['50 files', 'per batch'],
			['500 MB', 'batch total']
		] as [string, string][],
		specLimitsBody:
			'Processed one at a time. A file over a limit is rejected with an explanation; the rest still run. On phones, very large images can fail if the device runs out of memory.',
		specMeta: 'Metadata',
		specMetaBody:
			'EXIF, including location and device info, is removed by default. Photo orientation is applied to the pixels first so photos do not end up sideways. You can choose to keep metadata, but not in every format.',
		specTarget: 'Target size',
		specTargetBody:
			'Set a maximum, for example 200 KB for an upload form. Quality is lowered first; dimensions are never changed without your approval.',
		specRights: 'Using the results',
		specRightsBody:
			'Results are free to use, even commercially, without attribution, as long as you have rights to the original. The code is AGPL-3.0.',
		faqHeading: 'Common questions',
		faq: [
			[
				'Are my images uploaded to a server?',
				'No. Decoding, compression, and ZIP creation all run in this browser. Results are gone once you close the page, so download the ones you want to keep.'
			],
			[
				'Why is a PNG result sometimes larger?',
				'Browsers rewrite PNGs without optimising them, so an already optimised one can grow. Lygopix flags it and offers the original. Changing format or dimensions may help.'
			],
			[
				'Why can’t I choose AVIF or WebP?',
				'This browser cannot write that format, so the option is disabled. Chrome and Firefox can write WebP; most browsers cannot write AVIF yet.'
			],
			[
				'Why did my HEIC file fail?',
				'Most browsers cannot read HEIC. Open Lygopix in Safari, or convert to JPEG first. In Safari, also choose an output format; HEIC is input only.'
			]
		] as [string, string][],
		footer: 'Lygopix, an image compressor in your browser.',
		footerRights: 'Results free for commercial use',
		footerLicense: 'Code under AGPL-3.0',
		errors: {
			unsupported: 'This file format is not supported. Use JPEG, PNG, WebP, or AVIF.',
			empty: 'This file is empty. Choose another one.',
			'too-large': 'The file is over the 50 MB per-file limit. Shrink it in another app first.',
			'too-many-pixels':
				'The image is over the 100 megapixel limit. Resize it in another app first.',
			'batch-full': 'The batch already holds 50 files. Remove some first.',
			'batch-too-large': 'The batch is over the 500 MB total limit. Remove some files first.',
			decode: 'This browser cannot read the file; it may be damaged. Re-save it as JPEG or PNG.',
			heicDecode:
				'This browser cannot read HEIC. Convert it to JPEG first, or open Lygopix in Safari.',
			heicFormat: 'HEIC is input only. Choose another output format, such as JPEG or PNG.',
			encode: (format: string) =>
				`This browser cannot write ${format}. Choose another output format.`,
			memory: 'The device ran out of memory for this image. Try setting a smaller maximum width.',
			'webp-side':
				'WebP is limited to 16,383 px per side. Set a maximum width or choose another format.',
			zip: 'The ZIP could not be created, possibly due to memory. Results can still be downloaded one by one.'
		}
	}
} as const;
