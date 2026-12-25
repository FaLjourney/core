<script lang="ts">
	import { onMount } from 'svelte';
	import { track } from '@core/analytics';
	import { getStoredThemeMode, setStoredThemeMode } from '@core/theme';
	import {
		Check,
		ChevronLeft,
		ChevronRight,
		Copy,
		Dices,
		Download,
		ImagePlus,
		Info,
		Lock,
		LockOpen,
		Minus,
		Moon,
		Pencil,
		Plus,
		Share2,
		Shuffle,
		Sun,
		Trash2,
		Undo2,
		X
	} from '@lucide/svelte';
	import {
		contrastRatio,
		formatColor,
		HARMONIES,
		normalizeHex,
		parseColorInput,
		readableOn,
		similarPairs,
		simulateCvd,
		type CvdMode,
		type Harmony
	} from '#lib/color.ts';
	import {
		applyHarmony,
		applyImport,
		decodeState,
		defaultState,
		encodeState,
		exportCss,
		exportDtcg,
		exportHexList,
		exportSvg,
		exportTailwind,
		extractColors,
		isValidTokenName,
		parseImportPreview,
		randomBaseHex,
		ROLE_NAMES,
		scaleFor,
		validateNames,
		withHex,
		type ImportPreview,
		type PaletteState
	} from '#lib/palette.ts';

	type Lang = 'id' | 'en';

	const copy = {
		id: {
			tagline: 'Generator palet warna di browser',
			tool: 'Alat',
			scale: 'Skala',
			contrast: 'Kontras',
			exportNav: 'Ekspor',
			about: 'Penjelasan',
			heading: 'Susun palet, kunci yang pas.',
			sub: 'Mulai dari satu warna dasar, pilih harmoni, lalu kunci warna yang sudah tepat sebelum mengacak sisanya. Tanpa akun, semua diproses di browser ini.',
			dark: 'Gelap',
			light: 'Terang',
			baseColor: 'Warna dasar',
			baseInfo:
				'Warna dasar adalah fondasi harmoni. Menggantinya menghitung ulang warna yang tidak terkunci; warna terkunci tidak berubah.',
			apply: 'Terapkan',
			hexInvalid: 'HEX tidak valid. Warna sebelumnya tidak diubah.',
			harmony: 'Harmoni',
			harmonyInfo:
				'Delapan aturan hubungan hue: analog berdekatan, komplementer berlawanan, split-complementary di sisi lawan, triadik tiga hue merata, tetradik dua pasangan komplementer, persegi empat hue berjarak 90°, monokromatik satu hue, shades turunan terang-gelap.',
			harmonies: {
				analogous: 'Analog',
				complementary: 'Komplementer',
				'split-complementary': 'Split-complementary',
				triadic: 'Triadik',
				tetradic: 'Tetradik',
				square: 'Persegi',
				monochromatic: 'Monokromatik',
				shades: 'Shades'
			} as Record<Harmony, string>,
			count: 'Jumlah warna',
			addColor: 'Tambah warna',
			removeColor: 'Kurangi warna',
			randomPalette: 'Acak palet',
			randomBase: 'Acak warna dasar',
			undo: 'Urungkan',
			share: 'Salin tautan berbagi',
			shareInfo:
				'State palet ada di alamat tautannya, bukan di server. Siapa pun yang punya tautan bisa melihat palet ini.',
			allLocked: 'Semua warna terkunci, tidak ada yang bisa diacak.',
			lock: 'Kunci',
			locked: 'Terkunci',
			unlock: 'Buka kunci',
			copyHex: 'Salin HEX',
			baseTag: 'Warna dasar',
			similar: '{a} dan {b} sangat mirip. Boleh saja, tapi sulit dibedakan saat berdampingan.',
			editor: 'Warna terpilih',
			editorInfo:
				'Nama token dipakai di semua ekspor. Huruf kecil, angka, dan tanda hubung, diawali huruf. Nama duplikat menghalangi ekspor sampai diperbaiki.',
			tokenName: 'Nama token',
			moveLeft: 'Pindah ke kiri',
			moveRight: 'Pindah ke kanan',
			makeBase: 'Jadikan dasar',
			delete: 'Hapus',
			edit: 'Sunting',
			copyFormat: 'Salin {format}',
			nameInvalid: 'Nama token harus huruf kecil, angka, dan tanda hubung, diawali huruf.',
			nameDuplicate: 'Nama token duplikat. Ekspor terhalang sampai diperbaiki.',
			confirmDeleteLocked: '{name} terkunci. Tetap hapus?',
			minColors: 'Minimal 3 warna.',
			maxColors: 'Maksimal 8 warna.',
			editTitle: 'Sunting {name}',
			before: 'Sebelum',
			after: 'Sesudah',
			cancel: 'Batal',
			colorInvalid: 'Nilai warna tidak valid. Warna sebelumnya tidak diubah.',
			outOfGamut:
				'Warna itu di luar gamut sRGB, jadi dipakai warna terdekat yang bisa ditampilkan.',
			scaleTitle: 'Skala {name} 50–950',
			scaleInfo:
				'Klik tingkat untuk menyalin HEX-nya, atau pakai tingkat itu mengganti warna paletnya. Tanda asal adalah tingkat terdekat dengan warna paletmu. Angka kecil adalah kontras terhadap putih dan hitam.',
			source: 'asal',
			useStep: 'Pakai',
			copyStep: 'Salin {name}-{step} {hex}',
			useStepLabel: 'Pakai {name}-{step} sebagai warna palet',
			contrastTitle: 'Kontras WCAG & penglihatan warna',
			contrastInfo:
				'Rasio menurut WCAG 2.x untuk pasangan yang diuji. Lulus di sini berarti pasangan itu lulus, bukan seluruh desainmu pasti aksesibel.',
			textColor: 'Warna teks',
			bgColor: 'Warna latar',
			matrixLabel: 'Matriks kontras, teks di baris, latar di kolom',
			pairText: 'Teks {text} di atas {bg}',
			pairSample: 'Contoh teks biasa pada pasangan ini.',
			ratioLabel: 'Rasio kontras',
			aaNormal: 'AA teks normal',
			aaLarge: 'AA teks besar',
			aaaNormal: 'AAA teks normal',
			aaaLarge: 'AAA teks besar',
			uiComponent: 'Komponen UI',
			pass: 'lulus',
			fail: 'gagal',
			min: 'min',
			suggestion: 'Tingkat {step} ({hex}) dari skala {name} lulus AA di atas latar ini.',
			applySuggestion: 'Pakai tingkat itu',
			noSuggestion: 'Tidak ada tingkat skala warna teks ini yang lulus AA di atas latar ini.',
			cvdOriginal: 'Asli',
			cvd: {
				protanopia: 'Protanopia',
				deuteranopia: 'Deuteranopia',
				tritanopia: 'Tritanopia',
				achromatopsia: 'Akromatopsia'
			} as Record<CvdMode, string>,
			cvdInfo:
				'Protanopia dan deuteranopia: kesulitan membedakan merah dan hijau. Tritanopia: kesulitan membedakan biru dan kuning. Akromatopsia: warna tampak sebagai tingkat abu. Ini simulasi tampilan, bukan penilaian kondisi siapa pun.',
			cvdSimilar: 'Dalam simulasi ini {a} dan {b} jadi sangat mirip.',
			previewTitle: 'Paletmu di antarmuka',
			previewInfo:
				'Contoh pemakaian dari peran palet: surface jadi latar, text jadi isi, primary dan accent jadi aksi. Bila peran itu tidak ada, warna terdekat urutannya yang dipakai.',
			previewBar: 'contoh bilah atas',
			previewHeading: 'Judul di atas surface',
			previewBody:
				'Teks isi memakai peran text. Tombol utama memakai primary, tombol kedua accent, dan kartu di bawah memakai secondary serta accent.',
			previewPrimary: 'Tombol utama',
			previewAccent: 'Tombol aksen',
			previewOutline: 'Tombol garis',
			imageTitle: 'Ambil warna dari gambar, atau impor',
			imageInfo:
				'Gambar diperkecil lalu dianalisis di browser ini, tidak diunggah. Impor selalu dipratinjau dulu; paletmu tidak berubah sebelum kamu menerapkan hasilnya.',
			dropTitle: 'Jatuhkan gambar di sini',
			dropBody: 'PNG, JPEG, atau WebP. Klik titik pada gambar untuk mengambil warna tertentu.',
			chooseImage: 'Pilih gambar',
			imageInvalid: 'Berkas itu tidak bisa dibaca sebagai gambar. Paletmu tidak diubah.',
			extractCount: 'Jumlah warna hasil',
			applyAll: 'Terapkan semua',
			applyUnlocked: 'Hanya warna tidak terkunci',
			picked: 'Warna titik terpilih {hex} dipakai untuk {name}.',
			importLabel: 'Impor HEX, DTCG JSON, atau CSS variables',
			importPreview: 'Pratinjau impor',
			importApply: 'Terapkan impor',
			importChoose: 'Pilih 3–8 warna untuk diterapkan. Yang terpilih sekarang: {n}.',
			importTooFew: 'Kurang dari 3 warna terbaca, jadi belum bisa diterapkan.',
			importErrors: 'Tidak terbaca: {list}',
			importProblem: 'Nama bermasalah, perbaiki dulu sebelum diterapkan.',
			importNameLabel: 'Nama token {hex}',
			exportTitle: 'Ekspor',
			exportInfo:
				'DTCG JSON 2025.10 adalah sumber tokennya; CSS variables dan Tailwind v4 diturunkan dari token yang sama. Hasilmu bebas dipakai komersial tanpa atribusi.',
			exportScale: 'Sertakan skala 50–950',
			exportOklch: 'Nilai OKLCH (CSS/Tailwind)',
			prefix: 'Awalan variabel CSS',
			orientation: 'Orientasi lembar',
			horizontal: 'Mendatar',
			vertical: 'Tegak',
			copyResult: 'Salin hasil',
			downloadFile: 'Unduh berkas',
			downloadSvg: 'Unduh lembar SVG',
			downloadPng: 'Unduh lembar PNG',
			exportBlocked: 'Nama token duplikat atau tidak valid. Perbaiki dulu, ekspor terhalang.',
			exportTextLabel: 'Hasil ekspor, bisa dipilih dan disalin manual',
			aboutTitle: 'Yang perlu diketahui',
			about1Title: 'Lokal, tanpa akun',
			about1:
				'Palet dan gambar tidak dikirim ke server. Tautan berbagi memuat state di alamatnya sendiri. Analitik hanya hitungan agregat tanpa cookie (kunjungan, produk, bahasa, jenis ekspor, domain asal), dan berhenti bila Do Not Track aktif.',
			about2Title: 'Hasilmu bebas dipakai',
			about2:
				'Palet yang kamu buat bebas dipakai, termasuk untuk keperluan komersial, tanpa atribusi. Kode Paletheia sendiri berlisensi AGPL-3.0. Gambar yang kamu unggah dan font pihak ketiga tetap mengikuti lisensinya masing-masing.',
			about3Title: 'Jujur soal batasnya',
			about3:
				'Simulasi penglihatan warna dan ekstraksi gambar adalah bantuan menilai, bukan kebenaran mutlak. Warna OKLCH di luar gamut sRGB dipetakan ke warna terdekat yang bisa ditampilkan, dan ditandai.',
			footer: 'Paletheia, generator palet warna di browser.',
			siblings: 'Produk saudara',
			copied: 'Tersalin: {text}',
			copyFailed: 'Clipboard gagal. Pilih teksnya dan salin manual.',
			linkCopied: 'Tautan berbagi tersalin. Siapa pun yang punya tautan bisa melihat palet ini.',
			hashInvalid: 'Tautan itu tidak bisa dibaca, jadi palet awal yang dibuka.',
			randomDone: 'Palet diacak. Warna terkunci tetap.',
			harmonyDone: 'Harmoni diganti. Warna terkunci tidak berubah.',
			baseDone: 'Warna dasar diganti. Warna terkunci tidak berubah.',
			undoDone: 'Perubahan terakhir diurungkan.',
			importDone: 'Palet impor diterapkan.',
			extractDone: 'Warna dari gambar diterapkan.',
			toExport: 'Ke ekspor',
			infoAbout: 'Info: {label}',
			close: 'Tutup'
		},
		en: {
			tagline: 'Colour palette generator in the browser',
			tool: 'Tool',
			scale: 'Scale',
			contrast: 'Contrast',
			exportNav: 'Export',
			about: 'About',
			heading: 'Build a palette, lock what works.',
			sub: 'Start from one base colour, pick a harmony, then lock the colours that are already right before randomising the rest. No account, everything runs in this browser.',
			dark: 'Dark',
			light: 'Light',
			baseColor: 'Base colour',
			baseInfo:
				'The base colour is the foundation of the harmony. Changing it recalculates the unlocked colours; locked colours stay put.',
			apply: 'Apply',
			hexInvalid: 'That HEX is not valid. The previous colour was kept.',
			harmony: 'Harmony',
			harmonyInfo:
				'Eight hue relationships: analogous neighbours, complementary opposites, split-complementary beside the opposite, triadic three even hues, tetradic two complementary pairs, square four hues 90° apart, monochromatic one hue, shades light-to-dark derivatives.',
			harmonies: {
				analogous: 'Analogous',
				complementary: 'Complementary',
				'split-complementary': 'Split-complementary',
				triadic: 'Triadic',
				tetradic: 'Tetradic',
				square: 'Square',
				monochromatic: 'Monochromatic',
				shades: 'Shades'
			} as Record<Harmony, string>,
			count: 'Number of colours',
			addColor: 'Add colour',
			removeColor: 'Remove colour',
			randomPalette: 'Randomise palette',
			randomBase: 'Randomise base colour',
			undo: 'Undo',
			share: 'Copy share link',
			shareInfo:
				'The palette state lives in the link address, not on a server. Anyone with the link can see this palette.',
			allLocked: 'Every colour is locked, so there is nothing to randomise.',
			lock: 'Lock',
			locked: 'Locked',
			unlock: 'Unlock',
			copyHex: 'Copy HEX',
			baseTag: 'Base colour',
			similar:
				'{a} and {b} are very similar. That is allowed, but they are hard to tell apart side by side.',
			editor: 'Selected colour',
			editorInfo:
				'The token name is used in every export. Lowercase letters, digits, and hyphens, starting with a letter. Duplicate names block export until fixed.',
			tokenName: 'Token name',
			moveLeft: 'Move left',
			moveRight: 'Move right',
			makeBase: 'Make base',
			delete: 'Delete',
			edit: 'Edit',
			copyFormat: 'Copy {format}',
			nameInvalid:
				'Token names use lowercase letters, digits, and hyphens, starting with a letter.',
			nameDuplicate: 'Duplicate token name. Export is blocked until it is fixed.',
			confirmDeleteLocked: '{name} is locked. Delete it anyway?',
			minColors: 'At least 3 colours.',
			maxColors: 'At most 8 colours.',
			editTitle: 'Edit {name}',
			before: 'Before',
			after: 'After',
			cancel: 'Cancel',
			colorInvalid: 'That colour value is not valid. The previous colour was kept.',
			outOfGamut:
				'That colour is outside the sRGB gamut, so the nearest displayable colour is used.',
			scaleTitle: '{name} scale 50–950',
			scaleInfo:
				'Click a step to copy its HEX, or use that step to replace the palette colour. The source mark is the step nearest your palette colour. The small numbers are contrast against white and black.',
			source: 'source',
			useStep: 'Use',
			copyStep: 'Copy {name}-{step} {hex}',
			useStepLabel: 'Use {name}-{step} as the palette colour',
			contrastTitle: 'WCAG contrast & colour vision',
			contrastInfo:
				'Ratios follow WCAG 2.x for the pair being tested. Passing here means that pair passes, not that your whole design is accessible.',
			textColor: 'Text colour',
			bgColor: 'Background colour',
			matrixLabel: 'Contrast matrix, text in rows, background in columns',
			pairText: '{text} text on {bg}',
			pairSample: 'Sample body text on this pair.',
			ratioLabel: 'Contrast ratio',
			aaNormal: 'AA normal text',
			aaLarge: 'AA large text',
			aaaNormal: 'AAA normal text',
			aaaLarge: 'AAA large text',
			uiComponent: 'UI components',
			pass: 'passes',
			fail: 'fails',
			min: 'min',
			suggestion: 'Step {step} ({hex}) of the {name} scale passes AA on this background.',
			applySuggestion: 'Use that step',
			noSuggestion: 'No step of this text colour scale passes AA on this background.',
			cvdOriginal: 'Original',
			cvd: {
				protanopia: 'Protanopia',
				deuteranopia: 'Deuteranopia',
				tritanopia: 'Tritanopia',
				achromatopsia: 'Achromatopsia'
			} as Record<CvdMode, string>,
			cvdInfo:
				'Protanopia and deuteranopia: difficulty telling red and green apart. Tritanopia: difficulty telling blue and yellow apart. Achromatopsia: colours appear as shades of grey. This is a display simulation, not an assessment of anyone.',
			cvdSimilar: 'In this simulation {a} and {b} become very similar.',
			previewTitle: 'Your palette in an interface',
			previewInfo:
				'A usage example from the palette roles: surface as background, text as content, primary and accent as actions. When a role is missing, the nearest colour in order is used.',
			previewBar: 'sample top bar',
			previewHeading: 'Heading on surface',
			previewBody:
				'Body text uses the text role. The main button uses primary, the second accent, and the cards below use secondary and accent.',
			previewPrimary: 'Primary button',
			previewAccent: 'Accent button',
			previewOutline: 'Outline button',
			imageTitle: 'Take colours from an image, or import',
			imageInfo:
				'The image is shrunk and analysed in this browser, never uploaded. Imports are always previewed first; your palette does not change until you apply the result.',
			dropTitle: 'Drop an image here',
			dropBody: 'PNG, JPEG, or WebP. Click a point on the image to take that exact colour.',
			chooseImage: 'Choose image',
			imageInvalid: 'That file could not be read as an image. Your palette was not changed.',
			extractCount: 'Number of extracted colours',
			applyAll: 'Apply all',
			applyUnlocked: 'Unlocked colours only',
			picked: 'Picked colour {hex} applied to {name}.',
			importLabel: 'Import HEX, DTCG JSON, or CSS variables',
			importPreview: 'Preview import',
			importApply: 'Apply import',
			importChoose: 'Choose 3–8 colours to apply. Currently selected: {n}.',
			importTooFew: 'Fewer than 3 colours were read, so this cannot be applied yet.',
			importErrors: 'Could not read: {list}',
			importProblem: 'A name has a problem; fix it before applying.',
			importNameLabel: 'Token name for {hex}',
			exportTitle: 'Export',
			exportInfo:
				'DTCG JSON 2025.10 is the token source; CSS variables and Tailwind v4 are derived from the same tokens. Your output is free to use commercially without attribution.',
			exportScale: 'Include the 50–950 scale',
			exportOklch: 'OKLCH values (CSS/Tailwind)',
			prefix: 'CSS variable prefix',
			orientation: 'Sheet orientation',
			horizontal: 'Horizontal',
			vertical: 'Vertical',
			copyResult: 'Copy result',
			downloadFile: 'Download file',
			downloadSvg: 'Download SVG sheet',
			downloadPng: 'Download PNG sheet',
			exportBlocked: 'A token name is duplicated or invalid. Fix it first; export is blocked.',
			exportTextLabel: 'Export result, selectable for manual copying',
			aboutTitle: 'Good to know',
			about1Title: 'Local, no account',
			about1:
				'Your palette and images are never sent to a server. Share links carry the state in the address itself. Analytics is only aggregate counts without cookies (visits, product, language, export type, referring domain), and stops when Do Not Track is on.',
			about2Title: 'Your output is free to use',
			about2:
				'Palettes you make are free to use, including commercially, without attribution. The Paletheia code itself is AGPL-3.0. Images you upload and third-party fonts keep their own licences.',
			about3Title: 'Honest about the limits',
			about3:
				'Colour-vision simulation and image extraction help you judge; they are not absolute truth. OKLCH colours outside the sRGB gamut are mapped to the nearest displayable colour, and marked.',
			footer: 'Paletheia, a colour palette generator in your browser.',
			siblings: 'Sibling products',
			copied: 'Copied: {text}',
			copyFailed: 'Clipboard failed. Select the text and copy it manually.',
			linkCopied: 'Share link copied. Anyone with the link can see this palette.',
			hashInvalid: 'That link could not be read, so the starting palette opened instead.',
			randomDone: 'Palette randomised. Locked colours stayed.',
			harmonyDone: 'Harmony changed. Locked colours did not change.',
			baseDone: 'Base colour changed. Locked colours did not change.',
			undoDone: 'The last change was undone.',
			importDone: 'Imported palette applied.',
			extractDone: 'Colours from the image applied.',
			toExport: 'To export',
			infoAbout: 'Info: {label}',
			close: 'Close'
		}
	} as const;

	let { lang }: { lang: Lang } = $props();
	const t = $derived(copy[lang]);
	const fill = (template: string, values: Record<string, string | number>) =>
		template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

	let palette = $state<PaletteState>(defaultState());
	let selected = $state(0);
	let dark = $state(false);
	let feedback = $state('');
	let feedbackError = $state(false);
	let undoStack = $state<PaletteState[]>([]);
	let baseInput = $state('#264653');
	let baseError = $state('');
	let nameInput = $state('primary');
	let editing = $state(false);
	let editValue = $state('');
	let editError = $state('');
	let textIdx = $state(4);
	let bgIdx = $state(3);
	let cvdMode = $state<CvdMode | 'original'>('original');
	let exportFormat = $state<'dtcg' | 'css' | 'tailwind' | 'hex'>('dtcg');
	let exportScale = $state(false);
	let exportOklch = $state(false);
	let exportPrefix = $state('color');
	let orientation = $state<'horizontal' | 'vertical'>('horizontal');
	let importText = $state('');
	let importPreview = $state<ImportPreview | null>(null);
	let importSelected = $state<boolean[]>([]);
	let imageUrl = $state('');
	let imageName = $state('');
	let extractCount = $state(5);
	let extracted = $state<string[]>([]);
	let imagePixels: Uint8ClampedArray | null = null;
	let sampleCanvas: HTMLCanvasElement | null = null;
	let openInfo = $state<string | null>(null);
	let infoPos = $state({ top: 0, left: 0, width: 320, above: false });
	let infoButton: HTMLButtonElement | null = null;
	let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

	const sel = $derived(palette.colors[Math.min(selected, palette.colors.length - 1)]);
	const allLocked = $derived(palette.colors.every((c) => c.locked));
	const nameProblems = $derived(validateNames(palette));
	const exportBlocked = $derived(nameProblems.length > 0);
	const similar = $derived(similarPairs(palette.colors.map((c) => c.hex)));
	const pairRatio = $derived(
		contrastRatio(
			palette.colors[textIdx]?.hex ?? '#000000',
			palette.colors[bgIdx]?.hex ?? '#ffffff'
		)
	);
	const suggestion = $derived.by(() => {
		const text = palette.colors[textIdx];
		const bg = palette.colors[bgIdx];
		if (!text || !bg || pairRatio >= 4.5) return null;
		const steps = scaleFor(text).filter((s) => contrastRatio(s.hex, bg.hex) >= 4.5);
		if (!steps.length) return null;
		// Tingkat lulus yang paling dekat dengan warna asal.
		return steps.reduce((best, s) =>
			Math.abs(contrastRatio(s.hex, text.hex) - 1) < Math.abs(contrastRatio(best.hex, text.hex) - 1)
				? s
				: best
		);
	});
	const cvdSimilar = $derived(
		cvdMode === 'original'
			? []
			: similarPairs(palette.colors.map((c) => simulateCvd(c.hex, cvdMode as CvdMode)))
	);
	const exportText = $derived(
		exportFormat === 'dtcg'
			? exportDtcg(palette, exportScale)
			: exportFormat === 'css'
				? exportCss(palette, {
						scale: exportScale,
						format: exportOklch ? 'oklch' : 'hex',
						prefix: exportPrefix
					})
				: exportFormat === 'tailwind'
					? exportTailwind(palette, {
							scale: exportScale,
							format: exportOklch ? 'oklch' : 'hex'
						})
					: exportHexList(palette)
	);
	const simHex = (hex: string) =>
		cvdMode === 'original' ? hex : simulateCvd(hex, cvdMode as CvdMode);
	const roleHex = (role: string, fallback: number) =>
		(
			palette.colors.find((c) => c.name === role) ??
			palette.colors[Math.min(fallback, palette.colors.length - 1)]
		).hex;
	const surfaceHex = $derived(roleHex('surface', 3));
	const textHex = $derived(roleHex('text', 4));
	const primaryHex = $derived(roleHex('primary', 0));
	const secondaryHex = $derived(roleHex('secondary', 1));
	const accentHex = $derived(roleHex('accent', 2));

	function say(message: string, isError = false) {
		feedback = message;
		feedbackError = isError;
		clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => (feedback = ''), 6000);
	}

	function count(exportType?: string) {
		void track(
			{
				product: 'paletheia',
				page: location.pathname,
				locale: lang,
				exportType,
				referrerDomain: document.referrer || undefined
			},
			{ endpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined }
		);
	}

	onMount(() => {
		const stored = getStoredThemeMode();
		dark =
			stored === 'dark' ||
			(stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
		applyTheme();
		document.documentElement.lang = lang;
		count();
		const hash = location.hash.match(/^#p=(.+)$/);
		if (hash) {
			const decoded = decodeState(hash[1]);
			if (decoded) {
				palette = decoded;
				syncInputs();
			} else {
				say(t.hashInvalid, true);
			}
		}
	});

	function applyTheme() {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light';
	}
	function toggleTheme() {
		dark = !dark;
		setStoredThemeMode(dark ? 'dark' : 'light');
		applyTheme();
	}

	function syncInputs() {
		baseInput = palette.base.toUpperCase();
		nameInput = sel.name;
		selected = Math.min(selected, palette.colors.length - 1);
		textIdx = Math.min(textIdx, palette.colors.length - 1);
		bgIdx = Math.min(bgIdx, palette.colors.length - 1);
	}

	function snapshot() {
		undoStack = [...undoStack.slice(-49), JSON.parse(JSON.stringify(palette)) as PaletteState];
	}
	function undo() {
		const previous = undoStack.at(-1);
		if (!previous) return;
		undoStack = undoStack.slice(0, -1);
		palette = previous;
		syncInputs();
		say(t.undoDone);
	}

	async function copyText(text: string, message?: string) {
		try {
			await navigator.clipboard.writeText(text);
			say(message ?? fill(t.copied, { text }));
			return true;
		} catch {
			say(t.copyFailed, true);
			return false;
		}
	}

	function selectColor(i: number) {
		selected = i;
		nameInput = palette.colors[i].name;
		editing = false;
	}

	function setHarmony(harmony: Harmony) {
		if (harmony === palette.harmony) return;
		snapshot();
		palette = applyHarmony(palette, { harmony });
		syncInputs();
		say(t.harmonyDone);
	}

	function applyBase(hex: string) {
		snapshot();
		palette = applyHarmony(palette, { base: hex });
		baseInput = hex.toUpperCase();
		baseError = '';
		syncInputs();
		say(t.baseDone);
	}

	function submitBase() {
		const hex = normalizeHex(baseInput);
		if (!hex) {
			baseError = t.hexInvalid;
			say(t.hexInvalid, true);
			return;
		}
		applyBase(hex);
	}

	function randomise(newBase = false) {
		if (allLocked) return;
		snapshot();
		palette = applyHarmony(palette, {
			base: newBase ? randomBaseHex() : undefined,
			jitter: 1
		});
		syncInputs();
		say(t.randomDone);
	}

	function changeCount(delta: number) {
		const next = palette.colors.length + delta;
		if (next < 3) return say(t.minColors, true);
		if (next > 8) return say(t.maxColors, true);
		if (delta < 0) {
			const last = palette.colors.at(-1)!;
			if (last.locked && !confirm(fill(t.confirmDeleteLocked, { name: last.name }))) return;
			snapshot();
			palette = { ...palette, colors: palette.colors.slice(0, -1) };
		} else {
			snapshot();
			const used = new Set(palette.colors.map((c) => c.name));
			const name = ROLE_NAMES.find((r) => !used.has(r)) ?? `color-${next}`;
			const grown: PaletteState = {
				...palette,
				colors: [...palette.colors, { hex: '#888888', name, locked: false }]
			};
			// Warna baru mengikuti harmoni; warna lama yang tidak terkunci
			// dihitung ulang dari basis yang sama seperti ganti harmoni.
			palette = applyHarmony(grown, {});
			selected = next - 1;
		}
		syncInputs();
	}

	function toggleLock(i: number) {
		palette.colors[i].locked = !palette.colors[i].locked;
	}

	function move(dir: number) {
		const j = selected + dir;
		if (j < 0 || j >= palette.colors.length) return;
		const colors = [...palette.colors];
		[colors[selected], colors[j]] = [colors[j], colors[selected]];
		palette = { ...palette, colors };
		selected = j;
	}

	function deleteSelected() {
		if (palette.colors.length <= 3) return say(t.minColors, true);
		if (sel.locked && !confirm(fill(t.confirmDeleteLocked, { name: sel.name }))) return;
		snapshot();
		palette = { ...palette, colors: palette.colors.filter((_, i) => i !== selected) };
		syncInputs();
	}

	function renameSelected() {
		const name = nameInput.trim();
		if (!isValidTokenName(name)) {
			say(t.nameInvalid, true);
			nameInput = sel.name;
			return;
		}
		palette.colors[selected].name = name;
		if (validateNames(palette).length) say(t.nameDuplicate, true);
	}

	function openEditor() {
		editValue = sel.hex.toUpperCase();
		editError = '';
		editing = true;
	}
	const editParsed = $derived(editing ? parseColorInput(editValue) : null);
	function applyEdit() {
		if (!editParsed) {
			editError = t.colorInvalid;
			return;
		}
		snapshot();
		palette.colors[selected] = withHex(palette.colors[selected], editParsed.hex);
		editing = false;
		if (editParsed.outOfGamut) say(t.outOfGamut);
	}

	async function shareLink() {
		const url = `${location.origin}${location.pathname}#p=${encodeState(palette)}`;
		history.replaceState(null, '', `#p=${encodeState(palette)}`);
		await copyText(url, t.linkCopied);
		count('share');
	}

	// --- Info popover: penjelasan di balik ikon info, layout tidak bergeser ---
	function toggleInfo(id: string, event: MouseEvent) {
		if (openInfo === id) {
			openInfo = null;
			return;
		}
		const button = event.currentTarget as HTMLButtonElement;
		infoButton = button;
		const rect = button.getBoundingClientRect();
		const width = Math.min(320, window.innerWidth - 32);
		const left = Math.min(Math.max(16, rect.left), window.innerWidth - width - 16);
		const above = rect.bottom + 220 > window.innerHeight && rect.top > 220;
		infoPos = { top: above ? rect.top - 8 : rect.bottom + 8, left, width, above };
		openInfo = id;
	}
	function closeInfo(returnFocus = false) {
		if (!openInfo) return;
		openInfo = null;
		if (returnFocus) infoButton?.focus();
	}

	// --- Ekspor berkas ---
	function download(name: string, content: BlobPart, type: string, exportType: string) {
		if (exportBlocked) return say(t.exportBlocked, true);
		const url = URL.createObjectURL(new Blob([content], { type }));
		const a = document.createElement('a');
		a.href = url;
		a.download = name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 4000);
		count(exportType);
	}
	function downloadText() {
		const ext = { dtcg: 'json', css: 'css', tailwind: 'css', hex: 'txt' }[exportFormat];
		download(
			`paletheia-palette.${ext}`,
			exportText,
			ext === 'json' ? 'application/json' : 'text/plain',
			exportFormat
		);
	}
	function downloadPng() {
		if (exportBlocked) return say(t.exportBlocked, true);
		const scaleFactor = 2;
		const cellW = orientation === 'horizontal' ? 220 : 560;
		const cellH = orientation === 'horizontal' ? 320 : 120;
		const width = orientation === 'horizontal' ? cellW * palette.colors.length : cellW;
		const height = (orientation === 'horizontal' ? cellH : cellH * palette.colors.length) + 44;
		const canvas = document.createElement('canvas');
		canvas.width = width * scaleFactor;
		canvas.height = height * scaleFactor;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.scale(scaleFactor, scaleFactor);
		palette.colors.forEach((entry, i) => {
			const x = orientation === 'horizontal' ? i * cellW : 0;
			const y = orientation === 'horizontal' ? 0 : i * cellH;
			ctx.fillStyle = entry.hex;
			ctx.fillRect(x, y, cellW, cellH);
			ctx.fillStyle = readableOn(entry.hex);
			ctx.font = '600 22px Manrope, system-ui, sans-serif';
			ctx.fillText(entry.name, x + 20, y + cellH - 48);
			ctx.font = '17px "JetBrains Mono", monospace';
			ctx.fillText(entry.hex.toUpperCase(), x + 20, y + cellH - 20);
		});
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, height - 44, width, 44);
		ctx.fillStyle = '#444444';
		ctx.font = '16px Manrope, system-ui, sans-serif';
		ctx.fillText('Paletheia', 20, height - 17);
		canvas.toBlob((blob) => {
			if (blob) download('paletheia-palette.png', blob, 'image/png', 'png');
		});
	}

	// --- Impor ---
	function previewImport() {
		importPreview = parseImportPreview(importText);
		importSelected = importPreview.candidates.map((_, i) => i < 8);
	}
	const importChosen = $derived(
		importPreview ? importPreview.candidates.filter((_, i) => importSelected[i]) : []
	);
	const importBlocked = $derived(
		!importPreview ||
			importChosen.length < 3 ||
			importChosen.length > 8 ||
			importChosen.some((c) => c.problems.length > 0)
	);
	function applyImportPreview() {
		if (!importPreview || importBlocked) return;
		const indices = importPreview.candidates.map((_, i) => i).filter((i) => importSelected[i]);
		const next = applyImport(importPreview, indices, palette.harmony);
		if (!next) return;
		snapshot();
		palette = next;
		selected = 0;
		textIdx = Math.min(4, next.colors.length - 1);
		bgIdx = Math.min(3, next.colors.length - 1);
		syncInputs();
		say(t.importDone);
	}
	function renameCandidate(i: number, name: string) {
		if (!importPreview) return;
		importPreview.candidates[i].name = name.trim();
		// Hitung ulang masalah nama untuk semua kandidat.
		const seen: string[] = [];
		for (const candidate of importPreview.candidates) {
			candidate.problems = [];
			if (!isValidTokenName(candidate.name)) candidate.problems.push('invalid-name');
			else if (seen.includes(candidate.name)) candidate.problems.push('duplicate-name');
			seen.push(candidate.name);
		}
		importPreview = { ...importPreview };
	}

	// --- Ekstraksi gambar lokal ---
	async function loadImage(file: File) {
		if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
			say(t.imageInvalid, true);
			return;
		}
		try {
			const bitmap = await createImageBitmap(file);
			// Perkecil sebelum analisis supaya gambar besar tidak membekukan tab.
			const maxSide = 160;
			const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
			const canvas = document.createElement('canvas');
			canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
			canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('no canvas');
			ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
			imagePixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
			// Canvas sampel untuk klik titik, dibatasi 1024px.
			const sampleRatio = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
			sampleCanvas = document.createElement('canvas');
			sampleCanvas.width = Math.max(1, Math.round(bitmap.width * sampleRatio));
			sampleCanvas.height = Math.max(1, Math.round(bitmap.height * sampleRatio));
			sampleCanvas
				.getContext('2d')
				?.drawImage(bitmap, 0, 0, sampleCanvas.width, sampleCanvas.height);
			if (imageUrl) URL.revokeObjectURL(imageUrl);
			imageUrl = URL.createObjectURL(file);
			imageName = file.name;
			extracted = extractColors(imagePixels, extractCount);
			if (!extracted.length) say(t.imageInvalid, true);
		} catch {
			say(t.imageInvalid, true);
		}
	}
	function reextract() {
		if (imagePixels) extracted = extractColors(imagePixels, extractCount);
	}
	function applyExtracted(unlockedOnly: boolean) {
		if (!extracted.length) return;
		snapshot();
		if (unlockedOnly) {
			let k = 0;
			palette = {
				...palette,
				colors: palette.colors.map((color) => {
					if (color.locked || k >= extracted.length) return color;
					return withHex(color, extracted[k++]);
				})
			};
		} else {
			const used: string[] = [];
			palette = {
				...palette,
				base: extracted[0],
				colors: extracted.map((hex, i) => {
					let name = ROLE_NAMES[i] ?? `color-${i + 1}`;
					if (used.includes(name)) name = `${name}-${i + 1}`;
					used.push(name);
					return { hex, name, locked: false };
				})
			};
			selected = 0;
		}
		syncInputs();
		say(t.extractDone);
	}
	function pickPoint(event: MouseEvent) {
		if (!sampleCanvas) return;
		const img = event.currentTarget as HTMLImageElement;
		const rect = img.getBoundingClientRect();
		const x = Math.floor(((event.clientX - rect.left) / rect.width) * sampleCanvas.width);
		const y = Math.floor(((event.clientY - rect.top) / rect.height) * sampleCanvas.height);
		const ctx = sampleCanvas.getContext('2d');
		if (!ctx) return;
		const [r, g, b, a] = ctx.getImageData(
			Math.min(Math.max(x, 0), sampleCanvas.width - 1),
			Math.min(Math.max(y, 0), sampleCanvas.height - 1),
			1,
			1
		).data;
		if (a < 128) return;
		const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
		snapshot();
		palette.colors[selected] = withHex(palette.colors[selected], hex);
		say(fill(t.picked, { hex: hex.toUpperCase(), name: sel.name }));
	}
</script>

{#snippet info(id: string, label: string, text: string)}
	<button
		type="button"
		class="info-button"
		aria-label={fill(t.infoAbout, { label })}
		aria-expanded={openInfo === id}
		aria-controls={`info-${id}`}
		onclick={(event) => toggleInfo(id, event)}
	>
		<Info size={16} strokeWidth={1.75} aria-hidden="true" />
	</button>
	{#if openInfo === id}
		<div
			class={['info-popover', infoPos.above && 'above']}
			id={`info-${id}`}
			role="note"
			style="top:{infoPos.top}px;left:{infoPos.left}px;width:{infoPos.width}px"
		>
			<p>{text}</p>
		</div>
	{/if}
{/snippet}

<svelte:head>
	<title
		>{lang === 'id'
			? 'Paletheia — Generator Palet Warna'
			: 'Paletheia — Colour Palette Generator'}</title
	>
	<meta
		name="description"
		content={lang === 'id'
			? 'Generator palet warna di browser: harmoni, kunci warna, skala 50–950, kontras WCAG, dan ekspor DTCG, CSS, Tailwind v4. Tanpa akun.'
			: 'Colour palette generator in your browser: harmonies, locked colours, 50–950 scales, WCAG contrast, and DTCG, CSS, Tailwind v4 export. No account.'}
	/>
	<meta property="og:title" content="Paletheia" />
	<meta
		property="og:description"
		content={lang === 'id'
			? 'Susun palet, kunci yang pas. Generator palet warna di browser.'
			: 'Build a palette, lock what works. A colour palette generator in your browser.'}
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<svelte:window
	onclick={(event) => {
		const el = event.target as HTMLElement;
		if (!el.closest('.info-popover, .info-button')) closeInfo();
	}}
	onkeydown={(event) => {
		if (event.key === 'Escape') {
			closeInfo(true);
			editing = false;
		}
		const target = event.target as HTMLElement;
		if (target.closest('input, textarea, select')) return;
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
			event.preventDefault();
			undo();
		}
		if (event.key === 'ArrowLeft' && target.closest('.palette')) move(-1);
		if (event.key === 'ArrowRight' && target.closest('.palette')) move(1);
	}}
	onresize={() => closeInfo()}
/>

<header>
	<a class="brand" href="#alat" aria-label="Paletheia">
		<svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
			<rect width="64" height="64" rx="12" fill="#264653" />
			<rect x="10" y="10" width="13" height="44" rx="3" fill="#2a9d8f" />
			<rect x="25.5" y="10" width="13" height="44" rx="3" fill="#e9c46a" />
			<rect x="41" y="10" width="13" height="44" rx="3" fill="#e76f51" />
		</svg>
		<span>Paletheia</span>
		<small>{t.tagline}</small>
	</a>
	<nav aria-label="Paletheia">
		<a href="#alat">{t.tool}</a>
		<a href="#skala">{t.scale}</a>
		<a href="#kontras">{t.contrast}</a>
		<a href="#ekspor">{t.exportNav}</a>
		<a href="#penjelasan">{t.about}</a>
	</nav>
	<div class="header-actions">
		<div class="segmented" role="group" aria-label="Bahasa / Language">
			<button
				type="button"
				aria-pressed={lang === 'id'}
				onclick={() => (location.href = `/id/${location.hash}`)}
			>
				ID
			</button>
			<button
				type="button"
				aria-pressed={lang === 'en'}
				onclick={() => (location.href = `/en/${location.hash}`)}
			>
				EN
			</button>
		</div>
		<button type="button" class="ghost icon-label" aria-pressed={dark} onclick={toggleTheme}>
			{#if dark}<Sun size={16} strokeWidth={1.75} aria-hidden="true" /><span class="theme-label">
					{t.light}
				</span>
			{:else}<Moon size={16} strokeWidth={1.75} aria-hidden="true" /><span class="theme-label">
					{t.dark}
				</span>{/if}
		</button>
	</div>
</header>

<main id="alat">
	<section class="generator">
		<div class="intro">
			<h1>{t.heading}</h1>
			<p>{t.sub}</p>
		</div>

		<div class="tool">
			<div class="palette-column">
				<div class="palette" role="group" aria-label={t.tool}>
					{#each palette.colors as color, i (i)}
						<div
							class="swatch"
							role="button"
							tabindex="0"
							aria-pressed={i === selected}
							aria-label={`${color.name} ${color.hex.toUpperCase()}`}
							style="background:{color.hex};color:{readableOn(color.hex)}"
							onclick={() => selectColor(i)}
							onkeydown={(event) => {
								if (event.key === 'Enter' || event.key === ' ') {
									event.preventDefault();
									selectColor(i);
								}
							}}
						>
							<div class="swatch-head">
								<span class="role">{color.name}</span>
								<span class="hex">{color.hex.toUpperCase()}</span>
								{#if color.hex === palette.base}
									<span class="base-tag">{t.baseTag}</span>
								{/if}
							</div>
							<div class="swatch-acts">
								<button
									type="button"
									aria-pressed={color.locked}
									aria-label={`${color.locked ? t.unlock : t.lock} ${color.name}`}
									onclick={(event) => {
										event.stopPropagation();
										toggleLock(i);
									}}
								>
									{#if color.locked}
										<Lock size={15} strokeWidth={1.75} aria-hidden="true" />{t.locked}
									{:else}
										<LockOpen size={15} strokeWidth={1.75} aria-hidden="true" />{t.lock}
									{/if}
								</button>
								<button
									type="button"
									aria-label={`${t.copyHex} ${color.name}`}
									onclick={(event) => {
										event.stopPropagation();
										copyText(color.hex.toUpperCase());
									}}
								>
									<Copy size={15} strokeWidth={1.75} aria-hidden="true" />{t.copyHex.split(' ')[0]}
								</button>
							</div>
						</div>
					{/each}
				</div>

				{#if similar.length}
					<p class="warning" role="status">
						{fill(t.similar, {
							a: palette.colors[similar[0][0]].name,
							b: palette.colors[similar[0][1]].name
						})}
					</p>
				{/if}

				<div class="editor">
					<div class="editor-row">
						<span class="chip" style="background:{sel.hex}"></span>
						<strong>{sel.name} · {sel.hex.toUpperCase()}</strong>
						{@render info('editor', t.editor, t.editorInfo)}
						<label class="name-field">
							<span>{t.tokenName}</span>
							<input
								type="text"
								bind:value={nameInput}
								onchange={renameSelected}
								aria-invalid={exportBlocked}
							/>
						</label>
						<span class="grow"></span>
						<button
							type="button"
							class="ghost icon-only"
							aria-label={t.moveLeft}
							onclick={() => move(-1)}
						>
							<ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
						</button>
						<button
							type="button"
							class="ghost icon-only"
							aria-label={t.moveRight}
							onclick={() => move(1)}
						>
							<ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
						</button>
						<button type="button" class="ghost" onclick={openEditor}>
							<Pencil size={15} strokeWidth={1.75} aria-hidden="true" />{t.edit}
						</button>
						<button type="button" class="ghost" onclick={() => applyBase(sel.hex)}>
							{t.makeBase}
						</button>
						<button type="button" class="ghost" onclick={deleteSelected}>
							<Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />{t.delete}
						</button>
					</div>
					<div class="formats">
						{#each ['hex', 'rgb', 'hsl', 'oklch'] as format (format)}
							<button
								type="button"
								aria-label={fill(t.copyFormat, { format: format.toUpperCase() })}
								onclick={() =>
									copyText(formatColor(sel.hex, format as 'hex' | 'rgb' | 'hsl' | 'oklch'))}
							>
								<small>{format.toUpperCase()}</small>
								{formatColor(sel.hex, format as 'hex' | 'rgb' | 'hsl' | 'oklch')}
							</button>
						{/each}
					</div>
					{#if exportBlocked}
						<p class="warning" role="alert">{t.nameDuplicate}</p>
					{/if}
				</div>
			</div>

			<aside class="panel">
				<div class="panel-block">
					<h2>{t.baseColor} {@render info('base', t.baseColor, t.baseInfo)}</h2>
					<div class="row">
						<input
							type="color"
							value={palette.base}
							aria-label={t.baseColor}
							oninput={(event) => (baseInput = event.currentTarget.value.toUpperCase())}
							onchange={(event) => applyBase(event.currentTarget.value)}
						/>
						<input
							type="text"
							class="hex-input"
							bind:value={baseInput}
							aria-label="HEX"
							aria-invalid={!!baseError}
							onkeydown={(event) => event.key === 'Enter' && submitBase()}
						/>
						<button type="button" class="ghost grow" onclick={submitBase}>{t.apply}</button>
					</div>
					{#if baseError}<p class="warning" role="alert">{baseError}</p>{/if}
				</div>

				<div class="panel-block">
					<h2>{t.harmony} {@render info('harmony', t.harmony, t.harmonyInfo)}</h2>
					<div class="harmonies" role="group" aria-label={t.harmony}>
						{#each HARMONIES as harmony (harmony)}
							<button
								type="button"
								aria-pressed={palette.harmony === harmony}
								onclick={() => setHarmony(harmony)}
							>
								{t.harmonies[harmony]}
							</button>
						{/each}
					</div>
				</div>

				<div class="panel-block actions">
					<div class="row">
						<span class="row-label" id="count-label">{t.count}</span>
						<span class="grow"></span>
						<div class="count" role="group" aria-labelledby="count-label">
							<button type="button" aria-label={t.removeColor} onclick={() => changeCount(-1)}>
								<Minus size={16} strokeWidth={1.75} aria-hidden="true" />
							</button>
							<output>{palette.colors.length}</output>
							<button type="button" aria-label={t.addColor} onclick={() => changeCount(1)}>
								<Plus size={16} strokeWidth={1.75} aria-hidden="true" />
							</button>
						</div>
					</div>
					<button type="button" class="primary" disabled={allLocked} onclick={() => randomise()}>
						<Shuffle size={16} strokeWidth={1.75} aria-hidden="true" />{t.randomPalette}
					</button>
					{#if allLocked}<p class="warning" role="status">{t.allLocked}</p>{/if}
					<div class="row">
						<button
							type="button"
							class="ghost grow"
							disabled={allLocked}
							onclick={() => randomise(true)}
						>
							<Dices size={15} strokeWidth={1.75} aria-hidden="true" />{t.randomBase}
						</button>
						<button type="button" class="ghost grow" disabled={!undoStack.length} onclick={undo}>
							<Undo2 size={15} strokeWidth={1.75} aria-hidden="true" />{t.undo}
						</button>
					</div>
					<div class="row share-row">
						<button type="button" class="ghost grow" onclick={shareLink}>
							<Share2 size={15} strokeWidth={1.75} aria-hidden="true" />{t.share}
						</button>
						{@render info('share', t.share, t.shareInfo)}
					</div>
				</div>
			</aside>
		</div>
	</section>

	<section class="block" id="skala">
		<div class="block-head">
			<h2>{fill(t.scaleTitle, { name: sel.name })}</h2>
			{@render info('scale', t.scale, t.scaleInfo)}
		</div>
		<div class="scale">
			{#each scaleFor(sel) as step (step.step)}
				<div class="scale-cell" style="background:{step.hex};color:{readableOn(step.hex)}">
					<button
						type="button"
						class="scale-copy"
						aria-label={fill(t.copyStep, {
							name: sel.name,
							step: step.step,
							hex: step.hex.toUpperCase()
						})}
						onclick={() => copyText(step.hex.toUpperCase())}
					>
						{#if step.isSource}<span class="src">{t.source}</span>{/if}
						<span class="step">{step.step}</span>
						<span class="shex">{step.hex.toUpperCase()}</span>
						<span class="scontrast">
							{contrastRatio(step.hex, '#ffffff').toFixed(1)} / {contrastRatio(
								step.hex,
								'#000000'
							).toFixed(1)}
						</span>
					</button>
					<button
						type="button"
						class="scale-use"
						aria-label={fill(t.useStepLabel, { name: sel.name, step: step.step })}
						onclick={() => {
							snapshot();
							palette.colors[selected] = withHex(palette.colors[selected], step.hex);
						}}
					>
						{t.useStep}
					</button>
				</div>
			{/each}
		</div>
	</section>

	<section class="block" id="kontras">
		<div class="block-head">
			<h2>{t.contrastTitle}</h2>
			{@render info('contrast', t.contrast, t.contrastInfo)}
		</div>
		<div class="two">
			<div>
				<div class="row pair-selects">
					<label>
						{t.textColor}
						<select bind:value={textIdx}>
							{#each palette.colors as color, i (i)}
								<option value={i}>{color.name} {color.hex.toUpperCase()}</option>
							{/each}
						</select>
					</label>
					<label>
						{t.bgColor}
						<select bind:value={bgIdx}>
							{#each palette.colors as color, i (i)}
								<option value={i}>{color.name} {color.hex.toUpperCase()}</option>
							{/each}
						</select>
					</label>
				</div>
				<div class="table-wrap">
					<table aria-label={t.matrixLabel}>
						<thead>
							<tr>
								<th scope="col">{t.textColor} \ {t.bgColor}</th>
								{#each palette.colors as color (color.name + color.hex)}
									<th scope="col">{color.name}</th>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each palette.colors as row, ri (ri)}
								<tr>
									<th scope="row">{row.name}</th>
									{#each palette.colors as col, ci (ci)}
										<td class={contrastRatio(row.hex, col.hex) >= 4.5 ? 'pass' : 'fail'}>
											<button
												type="button"
												aria-label={`${row.name} / ${col.name}: ${contrastRatio(row.hex, col.hex).toFixed(2)}`}
												onclick={() => {
													textIdx = ri;
													bgIdx = ci;
												}}
											>
												{contrastRatio(row.hex, col.hex).toFixed(2)}
											</button>
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<div
					class="pair-preview"
					style="background:{palette.colors[bgIdx].hex};color:{palette.colors[textIdx].hex}"
				>
					<strong>
						{fill(t.pairText, {
							text: palette.colors[textIdx].name,
							bg: palette.colors[bgIdx].name
						})}
					</strong>
					<span>{t.pairSample} {t.ratioLabel}: <b class="mono">{pairRatio.toFixed(2)}:1</b></span>
					<div class="badges">
						{#each [[t.aaNormal, 4.5], [t.aaLarge, 3], [t.aaaNormal, 7], [t.aaaLarge, 4.5], [t.uiComponent, 3]] as [label, min] (label)}
							<span class={pairRatio >= (min as number) ? 'ok' : 'no'}>
								{#if pairRatio >= (min as number)}<Check
										size={13}
										strokeWidth={2}
										aria-hidden="true"
									/>{/if}
								{label}
								{pairRatio >= (min as number) ? t.pass : t.fail} ({t.min}
								{min}:1)
							</span>
						{/each}
					</div>
				</div>
				{#if pairRatio < 4.5}
					{#if suggestion}
						<p class="suggestion">
							{fill(t.suggestion, {
								step: suggestion.step,
								hex: suggestion.hex.toUpperCase(),
								name: palette.colors[textIdx].name
							})}
							<button
								type="button"
								class="ghost"
								onclick={() => {
									snapshot();
									palette.colors[textIdx] = withHex(palette.colors[textIdx], suggestion!.hex);
								}}
							>
								{t.applySuggestion}
							</button>
						</p>
					{:else}
						<p class="suggestion">{t.noSuggestion}</p>
					{/if}
				{/if}
			</div>
			<div>
				<div class="segmented wrap" role="group" aria-label={t.contrastTitle}>
					<button
						type="button"
						aria-pressed={cvdMode === 'original'}
						onclick={() => (cvdMode = 'original')}
					>
						{t.cvdOriginal}
					</button>
					{#each ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] as mode (mode)}
						<button
							type="button"
							aria-pressed={cvdMode === mode}
							onclick={() => (cvdMode = mode as CvdMode)}
						>
							{t.cvd[mode as CvdMode]}
						</button>
					{/each}
					{@render info('cvd', t.contrastTitle, t.cvdInfo)}
				</div>
				<div class="sim-strip">
					{#each palette.colors as color (color.name + color.hex)}
						<div style="background:{simHex(color.hex)};color:{readableOn(simHex(color.hex))}">
							{color.name}<br />{simHex(color.hex).toUpperCase()}
						</div>
					{/each}
				</div>
				{#if cvdSimilar.length}
					<p class="warning" role="status">
						{fill(t.cvdSimilar, {
							a: palette.colors[cvdSimilar[0][0]].name,
							b: palette.colors[cvdSimilar[0][1]].name
						})}
					</p>
				{/if}
			</div>
		</div>
	</section>

	<section class="block">
		<div class="block-head">
			<h2>{t.previewTitle}</h2>
			{@render info('preview', t.previewTitle, t.previewInfo)}
		</div>
		<div class="ui-preview">
			<div class="ui-bar" style="background:{primaryHex};color:{readableOn(primaryHex)}">
				Paletheia <span>{t.previewBar}</span>
			</div>
			<div class="ui-body" style="background:{surfaceHex};color:{textHex}">
				<h3>{t.previewHeading}</h3>
				<p>{t.previewBody}</p>
				<div class="ui-btns">
					<span style="background:{primaryHex};color:{readableOn(primaryHex)}">
						{t.previewPrimary}
					</span>
					<span style="background:{accentHex};color:{readableOn(accentHex)}">
						{t.previewAccent}
					</span>
					<span style="border:1px solid {textHex}">{t.previewOutline}</span>
				</div>
				<div class="ui-cards">
					{#each [['secondary', secondaryHex], ['accent', accentHex], ['primary', primaryHex]] as [name, hex] (name)}
						<div class="ui-card" style="background:{hex};color:{readableOn(hex as string)}">
							<strong>{name}</strong><small>{(hex as string).toUpperCase()}</small>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<section class="block">
		<div class="block-head">
			<h2>{t.imageTitle}</h2>
			{@render info('image', t.imageTitle, t.imageInfo)}
		</div>
		<div class="two">
			<div>
				<div
					class="drop"
					role="button"
					tabindex="0"
					aria-label={t.chooseImage}
					ondragover={(event) => event.preventDefault()}
					ondrop={(event) => {
						event.preventDefault();
						const file = event.dataTransfer?.files?.[0];
						if (file) loadImage(file);
					}}
					onclick={() => document.getElementById('image-input')?.click()}
					onkeydown={(event) => {
						if (event.key === 'Enter' || event.key === ' ')
							document.getElementById('image-input')?.click();
					}}
				>
					<ImagePlus size={28} strokeWidth={1.5} aria-hidden="true" />
					<strong>{t.dropTitle}</strong>
					<p>{t.dropBody}</p>
					<span class="ghost as-button">{t.chooseImage}</span>
				</div>
				<input
					id="image-input"
					type="file"
					accept="image/png,image/jpeg,image/webp"
					hidden
					onchange={(event) => {
						const file = event.currentTarget.files?.[0];
						if (file) loadImage(file);
						event.currentTarget.value = '';
					}}
				/>
				{#if imageUrl}
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<img class="image-preview" src={imageUrl} alt={imageName} onclick={pickPoint} />
					<div class="row">
						<label>
							{t.extractCount}
							<select bind:value={extractCount} onchange={reextract}>
								{#each [3, 4, 5, 6, 7, 8] as n (n)}<option value={n}>{n}</option>{/each}
							</select>
						</label>
					</div>
					<div class="extract-strip">
						{#each extracted as hex (hex)}
							<div style="background:{hex};color:{readableOn(hex)}">{hex.toUpperCase()}</div>
						{/each}
					</div>
					<div class="row">
						<button type="button" class="primary grow" onclick={() => applyExtracted(false)}>
							{t.applyAll}
						</button>
						<button type="button" class="ghost grow" onclick={() => applyExtracted(true)}>
							{t.applyUnlocked}
						</button>
					</div>
				{/if}
			</div>
			<div>
				<label class="field-label" for="import-text">{t.importLabel}</label>
				<textarea id="import-text" bind:value={importText} placeholder="#264653, #2a9d8f, #e76f51"
				></textarea>
				<div class="row">
					<button type="button" class="ghost" onclick={previewImport}>{t.importPreview}</button>
					<input
						type="file"
						accept=".json,.css,.txt"
						aria-label={t.importLabel}
						onchange={async (event) => {
							const file = event.currentTarget.files?.[0];
							if (file) {
								importText = await file.text();
								previewImport();
							}
							event.currentTarget.value = '';
						}}
					/>
				</div>
				{#if importPreview}
					{#if importPreview.candidates.length < 3}
						<p class="warning" role="alert">{t.importTooFew}</p>
					{:else}
						<p class="hint">
							{fill(t.importChoose, { n: importChosen.length })}
						</p>
					{/if}
					{#if importPreview.errors.length}
						<p class="warning" role="alert">
							{fill(t.importErrors, { list: importPreview.errors.join(', ') })}
						</p>
					{/if}
					<ul class="import-list">
						{#each importPreview.candidates as candidate, i (i)}
							<li class={['import-item', candidate.problems.length > 0 && 'problem']}>
								<label>
									<input type="checkbox" bind:checked={importSelected[i]} />
									<span class="chip small" style="background:{candidate.hex}"></span>
									<span class="mono">{candidate.hex.toUpperCase()}</span>
								</label>
								<input
									type="text"
									value={candidate.name}
									aria-label={fill(t.importNameLabel, { hex: candidate.hex.toUpperCase() })}
									aria-invalid={candidate.problems.length > 0}
									onchange={(event) => renameCandidate(i, event.currentTarget.value)}
								/>
								{#if candidate.scale}<span class="hint">+ {t.scale} 50–950</span>{/if}
								{#if candidate.problems.length}
									<span class="warning">{t.importProblem}</span>
								{/if}
							</li>
						{/each}
					</ul>
					<button
						type="button"
						class="primary"
						disabled={importBlocked}
						onclick={applyImportPreview}
					>
						{t.importApply}
					</button>
				{/if}
			</div>
		</div>
	</section>

	<section class="block" id="ekspor">
		<div class="block-head">
			<h2>{t.exportTitle}</h2>
			{@render info('export', t.exportTitle, t.exportInfo)}
		</div>
		<div class="export-grid">
			<div>
				<div class="segmented wrap" role="group" aria-label={t.exportTitle}>
					{#each [['dtcg', 'DTCG JSON'], ['css', 'CSS variables'], ['tailwind', 'Tailwind v4'], ['hex', 'HEX']] as [id, label] (id)}
						<button
							type="button"
							aria-pressed={exportFormat === id}
							onclick={() => (exportFormat = id as typeof exportFormat)}
						>
							{label}
						</button>
					{/each}
				</div>
				<textarea class="export-code" readonly aria-label={t.exportTextLabel} value={exportText}
				></textarea>
			</div>
			<div class="panel export-options">
				<label class="check">
					<input type="checkbox" bind:checked={exportScale} />{t.exportScale}
				</label>
				<label class="check">
					<input type="checkbox" bind:checked={exportOklch} />{t.exportOklch}
				</label>
				<label class="field-label">
					{t.prefix}
					<input type="text" bind:value={exportPrefix} />
				</label>
				<label class="field-label">
					{t.orientation}
					<select bind:value={orientation}>
						<option value="horizontal">{t.horizontal}</option>
						<option value="vertical">{t.vertical}</option>
					</select>
				</label>
				{#if exportBlocked}<p class="warning" role="alert">{t.exportBlocked}</p>{/if}
				<div class="stack">
					<button
						type="button"
						class="primary"
						disabled={exportBlocked}
						onclick={async () => {
							if (await copyText(exportText)) count(exportFormat);
						}}
					>
						<Copy size={15} strokeWidth={1.75} aria-hidden="true" />{t.copyResult}
					</button>
					<button type="button" class="ghost" disabled={exportBlocked} onclick={downloadText}>
						<Download size={15} strokeWidth={1.75} aria-hidden="true" />{t.downloadFile}
					</button>
					<button
						type="button"
						class="ghost"
						disabled={exportBlocked}
						onclick={() =>
							download(
								'paletheia-palette.svg',
								exportSvg(palette, orientation),
								'image/svg+xml',
								'svg'
							)}
					>
						<Download size={15} strokeWidth={1.75} aria-hidden="true" />{t.downloadSvg}
					</button>
					<button type="button" class="ghost" disabled={exportBlocked} onclick={downloadPng}>
						<Download size={15} strokeWidth={1.75} aria-hidden="true" />{t.downloadPng}
					</button>
				</div>
			</div>
		</div>
	</section>

	<section class="block" id="penjelasan">
		<div class="block-head"><h2>{t.aboutTitle}</h2></div>
		<div class="about-grid">
			<article>
				<h3>{t.about1Title}</h3>
				<p>{t.about1}</p>
			</article>
			<article>
				<h3>{t.about2Title}</h3>
				<p>{t.about2}</p>
			</article>
			<article>
				<h3>{t.about3Title}</h3>
				<p>{t.about3}</p>
			</article>
		</div>
	</section>
</main>

<footer>
	<span>{t.footer}</span>
	<span>
		{t.siblings}:
		<a href="https://gradfold.vercel.app">Gradfold</a> ·
		<a href="https://diffusora.vercel.app">Diffusora</a> ·
		<a href="https://quadpix.vercel.app">Quadpix</a> ·
		<a href="https://valchora.vercel.app">Valchora</a>
	</span>
</footer>

<div class="mobile-bar">
	<button type="button" class="ghost" disabled={allLocked} onclick={() => randomise()}>
		<Shuffle size={15} strokeWidth={1.75} aria-hidden="true" />{t.randomPalette}
	</button>
	<button
		type="button"
		class="primary"
		onclick={() => document.getElementById('ekspor')?.scrollIntoView({ behavior: 'smooth' })}
	>
		{t.toExport}
	</button>
</div>

{#if feedback}
	<div class={['toast', feedbackError && 'error']} role="status" aria-live="polite">{feedback}</div>
{:else}
	<div class="sr-only" role="status" aria-live="polite"></div>
{/if}

{#if editing}
	<div class="dialog-backdrop">
		<div
			class="dialog"
			role="dialog"
			aria-modal="true"
			aria-label={fill(t.editTitle, { name: sel.name })}
		>
			<div class="dialog-head">
				<strong>{fill(t.editTitle, { name: sel.name })}</strong>
				<button
					type="button"
					class="ghost icon-only"
					aria-label={t.close}
					onclick={() => (editing = false)}
				>
					<X size={18} strokeWidth={1.75} aria-hidden="true" />
				</button>
			</div>
			<div class="before-after">
				<div style="background:{sel.hex};color:{readableOn(sel.hex)}">
					<small>{t.before}</small><span class="mono">{sel.hex.toUpperCase()}</span>
				</div>
				<div
					style="background:{editParsed?.hex ?? sel.hex};color:{readableOn(
						editParsed?.hex ?? sel.hex
					)}"
				>
					<small>{t.after}</small>
					<span class="mono">{(editParsed?.hex ?? sel.hex).toUpperCase()}</span>
				</div>
			</div>
			<div class="row">
				<input
					type="color"
					value={editParsed?.hex ?? sel.hex}
					aria-label={fill(t.editTitle, { name: sel.name })}
					oninput={(event) => (editValue = event.currentTarget.value.toUpperCase())}
				/>
				<input
					type="text"
					class="grow mono-input"
					bind:value={editValue}
					aria-label="HEX / RGB / HSL / OKLCH"
					placeholder="#264653 · rgb(38 70 83) · hsl(197 47% 24%) · oklch(0.36 0.05 220)"
					onkeydown={(event) => event.key === 'Enter' && applyEdit()}
				/>
			</div>
			{#if editParsed}
				<div class="formats">
					{#each ['hex', 'rgb', 'hsl', 'oklch'] as format (format)}
						<button
							type="button"
							onclick={() =>
								(editValue = formatColor(
									editParsed.hex,
									format as 'hex' | 'rgb' | 'hsl' | 'oklch'
								))}
						>
							<small>{format.toUpperCase()}</small>
							{formatColor(editParsed.hex, format as 'hex' | 'rgb' | 'hsl' | 'oklch')}
						</button>
					{/each}
				</div>
			{/if}
			{#if editParsed?.outOfGamut}<p class="warning" role="status">{t.outOfGamut}</p>{/if}
			{#if editError}<p class="warning" role="alert">{editError}</p>{/if}
			<div class="row">
				<button type="button" class="ghost grow" onclick={() => (editing = false)}>
					{t.cancel}
				</button>
				<button type="button" class="primary grow" onclick={applyEdit}>{t.apply}</button>
			</div>
		</div>
	</div>
{/if}

<style>
	:global(*) {
		box-sizing: border-box;
	}
	header {
		display: flex;
		align-items: center;
		gap: 24px;
		height: 57px;
		padding: 0 24px;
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
		white-space: nowrap;
	}
	.brand small {
		font-weight: 400;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	nav {
		display: flex;
		gap: 16px;
		margin-left: auto;
	}
	nav a {
		color: var(--color-muted);
		text-decoration: none;
		font-size: 0.875rem;
		font-weight: 500;
		min-height: 40px;
		display: inline-flex;
		align-items: center;
	}
	nav a:hover {
		color: var(--color-accent);
	}
	.header-actions {
		display: flex;
		gap: 8px;
		align-items: center;
		margin-left: auto;
	}
	nav + .header-actions {
		margin-left: 0;
	}
	.segmented {
		display: inline-flex;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
	}
	.segmented.wrap {
		flex-wrap: wrap;
	}
	.segmented button {
		background: transparent;
		border: 0;
		padding: 8px 14px;
		min-height: 40px;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text);
		cursor: pointer;
	}
	.segmented button[aria-pressed='true'] {
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-weight: 600;
	}
	.ghost {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		background: transparent;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 8px 14px;
		min-height: 40px;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text);
		cursor: pointer;
		white-space: nowrap;
	}
	.ghost:hover:not(:disabled) {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}
	.ghost:disabled,
	.primary:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.primary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		border: 1px solid var(--color-accent);
		border-radius: var(--radius-control);
		padding: 10px 18px;
		min-height: 44px;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		white-space: nowrap;
	}
	.icon-only {
		padding: 8px;
		min-width: 40px;
	}
	.grow {
		flex: 1;
	}
	.mono {
		font-family: var(--font-mono);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	main {
		max-width: 80rem;
		margin: 0 auto;
		padding: 0 24px 48px;
	}
	.generator {
		display: flex;
		flex-direction: column;
		padding-top: 16px;
	}
	.intro {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 24px;
		margin-bottom: 14px;
	}
	.intro h1 {
		font-size: 1.75rem;
		margin: 0;
		letter-spacing: -0.01em;
	}
	.intro p {
		margin: 0;
		color: var(--color-muted);
		max-width: 44rem;
		font-size: 0.9375rem;
	}
	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		gap: 20px;
		align-items: stretch;
		flex: 1;
		min-height: 0;
	}
	.palette-column {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-height: 0;
		min-width: 0;
	}
	.palette {
		display: flex;
		flex: 1;
		min-height: 320px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
	}
	.swatch {
		flex: 1 1 0;
		min-width: 0;
		padding: 16px 12px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 12px;
		cursor: pointer;
		transition: flex-grow 180ms ease-out;
	}
	.swatch[aria-pressed='true'] {
		flex-grow: 1.5;
		box-shadow:
			inset 0 0 0 3px var(--color-background),
			inset 0 0 0 5px currentColor;
	}
	.swatch-head {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		min-width: 0;
	}
	.role {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}
	.hex {
		font-family: var(--font-mono);
		font-size: 0.9375rem;
		font-weight: 600;
	}
	.base-tag {
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		border: 1px solid currentColor;
		border-radius: 6px;
		padding: 2px 7px;
		margin-top: 8px;
	}
	.swatch-acts {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.swatch-acts button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 5px;
		background: transparent;
		border: 1px solid currentColor;
		border-radius: var(--radius-control);
		min-height: 40px;
		padding: 6px 8px;
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 600;
		color: inherit;
		cursor: pointer;
	}
	.swatch-acts button[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px currentColor;
	}

	.editor {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		padding: 12px 16px;
		background: var(--color-surface-muted);
	}
	.editor-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
	}
	.chip {
		width: 40px;
		height: 40px;
		border-radius: var(--radius-control);
		border: 1px solid var(--color-border-strong);
		flex: none;
	}
	.chip.small {
		width: 28px;
		height: 28px;
		display: inline-block;
		vertical-align: middle;
	}
	.name-field {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--color-muted);
	}
	input[type='text'],
	select,
	textarea {
		background: var(--color-background);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 9px 12px;
		min-height: 44px;
		font: inherit;
		font-size: 1rem;
		color: var(--color-text);
	}
	.name-field input {
		min-height: 40px;
		width: 9rem;
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}
	.formats {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.formats button {
		flex: 1 1 150px;
		background: var(--color-background);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 7px 12px;
		min-height: 44px;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-text);
		cursor: pointer;
		text-align: left;
	}
	.formats button:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}
	.formats small {
		display: block;
		font-family: var(--font-sans);
		font-size: 0.625rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		color: var(--color-muted);
	}

	.panel {
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-height: 0;
	}
	.panel h2 {
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		margin: 0 0 10px;
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.row-label {
		font-size: 0.875rem;
		font-weight: 500;
	}
	input[type='color'] {
		width: 44px;
		height: 44px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 2px;
		background: var(--color-background);
		flex: none;
		cursor: pointer;
	}
	.hex-input {
		font-family: var(--font-mono);
		width: 8rem;
		text-transform: uppercase;
	}
	.harmonies {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}
	.harmonies button {
		background: var(--color-background);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 9px 10px;
		min-height: 40px;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text);
		text-align: left;
		cursor: pointer;
	}
	.harmonies button[aria-pressed='true'] {
		border: 2px solid var(--color-accent);
		color: var(--color-accent);
		font-weight: 700;
		padding: 8px 9px;
	}
	.count {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.count button {
		width: 44px;
		height: 44px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-background);
		color: var(--color-text);
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.count output {
		font-family: var(--font-mono);
		font-size: 1.125rem;
		min-width: 2ch;
		text-align: center;
	}
	.actions {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.warning {
		color: var(--color-warning);
		font-size: 0.875rem;
		font-weight: 500;
		margin: 8px 0 0;
	}
	.hint {
		font-size: 0.8125rem;
		color: var(--color-muted);
		margin: 8px 0;
	}

	.info-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--color-muted);
		cursor: pointer;
		flex: none;
	}
	.info-button:hover,
	.info-button[aria-expanded='true'] {
		color: var(--color-accent);
	}
	.info-popover {
		position: fixed;
		z-index: 60;
		background: var(--color-background);
		color: var(--color-text);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-panel);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
		padding: 14px 16px;
		font-size: 0.875rem;
		line-height: 1.55;
	}
	.info-popover.above {
		transform: translateY(-100%);
	}
	.info-popover p {
		margin: 0;
	}

	section.block {
		margin-top: 44px;
	}
	.block-head {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 14px;
	}
	.block-head h2 {
		font-size: 1.25rem;
		margin: 0;
	}
	.scale {
		display: grid;
		grid-template-columns: repeat(11, minmax(0, 1fr));
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
	}
	.scale-cell {
		min-width: 0;
		display: flex;
		flex-direction: column;
		min-height: 7.5rem;
	}
	.scale-copy {
		flex: 1;
		border: 0;
		background: transparent;
		color: inherit;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: flex-start;
		gap: 1px;
		padding: 10px 8px;
		text-align: left;
		font: inherit;
		font-size: 0.75rem;
		cursor: pointer;
	}
	.scale .step {
		font-weight: 700;
	}
	.scale .shex {
		font-family: var(--font-mono);
		font-size: 0.625rem;
		overflow-wrap: anywhere;
	}
	input[type='file'] {
		max-width: 100%;
		min-width: 0;
		font-size: 0.875rem;
	}
	.scale .scontrast {
		font-family: var(--font-mono);
		font-size: 0.625rem;
		opacity: 0.85;
	}
	.scale .src {
		font-size: 0.5625rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		border: 1px solid currentColor;
		border-radius: 6px;
		padding: 1px 5px;
		margin-bottom: 4px;
	}
	.scale-use {
		border: 0;
		border-top: 1px solid currentColor;
		background: transparent;
		color: inherit;
		min-height: 40px;
		font: inherit;
		font-size: 0.75rem;
		font-weight: 700;
		cursor: pointer;
	}

	.two > *,
	.export-grid > * {
		min-width: 0;
	}
	.two {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 24px;
		align-items: start;
	}
	.pair-selects {
		flex-wrap: wrap;
		margin-bottom: 12px;
	}
	.pair-selects label {
		flex: 1;
		min-width: 0;
	}
	.pair-selects select {
		max-width: 100%;
	}
	.pair-selects label,
	.field-label {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 0.875rem;
		font-weight: 500;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 0.8125rem;
	}
	th,
	td {
		border: 1px solid var(--color-border);
		padding: 4px;
		text-align: center;
	}
	th {
		font-weight: 600;
		background: var(--color-surface-muted);
		padding: 7px 8px;
	}
	td button {
		border: 0;
		background: transparent;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: inherit;
		min-height: 40px;
		width: 100%;
		cursor: pointer;
	}
	td.pass {
		color: var(--color-success);
		font-weight: 700;
	}
	td.fail {
		color: var(--color-muted);
	}
	.pair-preview {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		padding: 20px;
		margin-top: 14px;
	}
	.pair-preview strong {
		font-size: 1.25rem;
		display: block;
		margin-bottom: 4px;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 12px;
	}
	.badges span {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border: 1px solid currentColor;
		border-radius: var(--radius-control);
		padding: 4px 9px;
		font-size: 0.75rem;
		font-weight: 600;
	}
	.suggestion {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		font-size: 0.875rem;
	}
	.sim-strip {
		display: flex;
		height: 4.5rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
		margin-top: 12px;
	}
	.sim-strip div {
		flex: 1;
		display: flex;
		align-items: flex-end;
		padding: 8px;
		font-family: var(--font-mono);
		font-size: 0.625rem;
		overflow-wrap: anywhere;
	}

	.ui-preview {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
	}
	.ui-bar {
		display: flex;
		gap: 8px;
		align-items: center;
		padding: 12px 16px;
		font-weight: 700;
	}
	.ui-bar span {
		font-weight: 400;
		opacity: 0.85;
	}
	.ui-body {
		padding: 20px;
	}
	.ui-body h3 {
		margin: 0 0 6px;
		font-size: 1.375rem;
	}
	.ui-body p {
		margin: 0 0 16px;
		max-width: 34rem;
	}
	.ui-btns {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	.ui-btns span {
		border-radius: var(--radius-control);
		padding: 10px 18px;
		font-weight: 600;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	.ui-cards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-top: 20px;
	}
	.ui-card {
		border-radius: var(--radius-panel);
		padding: 14px;
	}
	.ui-card strong {
		display: block;
		margin-bottom: 4px;
	}
	.ui-card small {
		opacity: 0.85;
		font-family: var(--font-mono);
	}

	.drop {
		border: 2px dashed var(--color-border-strong);
		border-radius: var(--radius-panel);
		padding: 28px 20px;
		text-align: center;
		background: var(--color-surface-muted);
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}
	.drop strong {
		font-size: 1.0625rem;
	}
	.drop p {
		margin: 0 0 12px;
		color: var(--color-muted);
		font-size: 0.875rem;
		max-width: 26rem;
	}
	.as-button {
		pointer-events: none;
	}
	.image-preview {
		width: 100%;
		max-height: 320px;
		object-fit: contain;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		margin-top: 14px;
		cursor: crosshair;
		background: var(--color-surface-muted);
	}
	.extract-strip {
		display: flex;
		height: 4rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		overflow: hidden;
		margin: 12px 0;
	}
	.extract-strip div {
		flex: 1;
		display: flex;
		align-items: flex-end;
		padding: 8px;
		font-family: var(--font-mono);
		font-size: 0.625rem;
	}
	textarea {
		width: 100%;
		min-height: 7rem;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		resize: vertical;
		margin: 8px 0 12px;
	}
	.import-list {
		list-style: none;
		margin: 12px 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.import-list li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		padding: 8px 12px;
	}
	.import-list li.problem {
		border-color: var(--color-warning);
	}
	.import-list label {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 40px;
		cursor: pointer;
	}
	.import-list input[type='checkbox'],
	.check input {
		width: 20px;
		height: 20px;
		accent-color: var(--color-accent);
	}
	.import-list input[type='text'] {
		min-height: 40px;
		width: 10rem;
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}

	.export-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 300px;
		gap: 24px;
		align-items: start;
	}
	.export-code {
		min-height: 20rem;
		max-height: 28rem;
		line-height: 1.6;
		margin-top: 12px;
	}
	.export-options {
		gap: 12px;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: center;
		font-size: 0.875rem;
		font-weight: 500;
		min-height: 44px;
		cursor: pointer;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.about-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 24px;
	}
	.about-grid h3 {
		margin: 0 0 6px;
		font-size: 1rem;
	}
	.about-grid p {
		margin: 0;
		color: var(--color-muted);
		font-size: 0.9375rem;
	}
	footer {
		border-top: 1px solid var(--color-border);
		padding: 20px 24px;
		color: var(--color-muted);
		font-size: 0.875rem;
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
	}
	footer a {
		color: var(--color-muted);
	}
	.mobile-bar {
		display: none;
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: 24px;
		transform: translateX(-50%);
		z-index: 70;
		background: var(--color-text);
		color: var(--color-background);
		border-radius: var(--radius-control);
		padding: 12px 18px;
		font-size: 0.875rem;
		font-weight: 500;
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);
		max-width: calc(100vw - 32px);
		text-align: center;
	}
	.toast.error {
		background: var(--color-danger);
		color: #ffffff;
	}
	.dialog-backdrop {
		position: fixed;
		inset: 0;
		z-index: 65;
		background: rgb(0 0 0 / 0.45);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16px;
	}
	.dialog {
		background: var(--color-background);
		color: var(--color-text);
		border-radius: var(--radius-panel);
		padding: 20px;
		width: min(560px, 100%);
		max-height: calc(100dvh - 32px);
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.dialog-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.before-after {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-radius: var(--radius-panel);
		overflow: hidden;
		border: 1px solid var(--color-border);
	}
	.before-after div {
		padding: 16px;
		min-height: 6rem;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: 2px;
	}
	.before-after small {
		text-transform: uppercase;
		font-size: 0.625rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		opacity: 0.85;
	}
	.mono-input {
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}

	/* Generator pas satu layar: desktop dan tablet saja. */
	@media (min-width: 768px) {
		.generator {
			height: calc(100dvh - 57px);
			padding-bottom: 16px;
		}
		.palette {
			min-height: 0;
		}
	}
	@media (min-width: 768px) and (max-width: 1023px) {
		.tool {
			grid-template-columns: 1fr;
			grid-template-rows: minmax(0, 1fr) auto;
		}
		.panel {
			display: grid;
			grid-template-columns: 1fr 1fr;
			grid-template-areas:
				'base harmony'
				'actions harmony';
			gap: 12px 20px;
		}
		.panel-block:first-child {
			grid-area: base;
		}
		.panel-block:nth-child(2) {
			grid-area: harmony;
		}
		.panel-block.actions {
			grid-area: actions;
		}
		nav {
			display: none;
		}
		.brand small {
			display: none;
		}
	}
	@media (max-width: 1023px) {
		.two,
		.export-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 767px) {
		header {
			padding: 0 16px;
			gap: 12px;
		}
		.theme-label {
			display: none;
		}
		.segmented button {
			padding: 8px 10px;
		}
		nav,
		.brand small {
			display: none;
		}
		main {
			padding: 0 16px 112px;
		}
		.tool {
			grid-template-columns: 1fr;
		}
		.palette {
			flex-direction: column;
			min-height: 0;
		}
		.swatch {
			min-height: 6.5rem;
			flex-direction: row;
			align-items: center;
		}
		.swatch[aria-pressed='true'] {
			flex-grow: 1;
		}
		.swatch-acts {
			flex-direction: row;
		}
		.scale {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.ui-cards,
		.about-grid {
			grid-template-columns: 1fr;
		}
		.mobile-bar {
			display: flex;
			gap: 10px;
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 25;
			padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
			background: var(--color-background);
			border-top: 1px solid var(--color-border);
		}
		.mobile-bar > * {
			flex: 1;
		}
		.toast {
			bottom: 92px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.swatch {
			transition: none;
		}
	}
</style>
