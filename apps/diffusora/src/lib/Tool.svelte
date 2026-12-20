<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { Button, Panel, Slider } from '@core/ui';
	import { getStoredThemeMode, setStoredThemeMode } from '@core/theme';
	import { track } from '@core/analytics';
	import {
		decodeState,
		defaultState,
		encodeState,
		exportText as buildExport,
		generateScale,
		layerCss,
		layersMatchPreset,
		levelValues,
		monotonicWarnings,
		commitHistory,
		presetDisplayName,
		resetWithUndo,
		regenerateScale,
		resizeScale,
		shadowValue as buildShadow,
		stateFromHash,
		validateNames,
		warnings as buildWarnings,
		type DesignState,
		type ExportFormat,
		type Layer,
		type Mode
	} from './shadow';

	let { lang = 'id' }: { lang?: 'id' | 'en' } = $props();

	// Belum memilih (null): kunjungan pertama mengikuti sistem. Pilihan manual
	// Terang/Gelap tersimpan di kunci keluarga theme-mode dan menang berikutnya.
	let themeChoice = $state<'light' | 'dark' | null>(null);
	let systemDark = $state(false);
	const effectiveDark = $derived(themeChoice ? themeChoice === 'dark' : systemDark);

	function applyTheme(mode: 'light' | 'dark') {
		themeChoice = mode;
		document.documentElement.dataset.theme = mode;
		setStoredThemeMode(mode);
	}

	// Analitik agregat tanpa cookie: hanya produk, halaman, bahasa, dan jenis
	// ekspor. Diam total bila endpoint belum dikonfigurasi atau Do Not Track.
	const analyticsEndpoint = import.meta.env.PUBLIC_ANALYTICS_ENDPOINT as string | undefined;
	function trackEvent(exportType?: string) {
		void track(
			{ product: 'diffusora', page: window.location.pathname, locale: lang, exportType },
			{ endpoint: analyticsEndpoint }
		);
	}

	const T = {
		id: {
			tagline: 'Generator bayangan CSS',
			skipToTool: 'Lewati ke alat',
			previewTitle: 'Pratinjau bayangan',
			note: 'Tanpa akun · berjalan di browser · hasil bebas dipakai komersial',
			history: 'Riwayat',
			undo: 'Urungkan',
			redo: 'Ulangi',
			reset: 'Atur ulang',
			theme: 'Tema',
			themeLight: 'Terang',
			themeDark: 'Gelap',
			badLink:
				'Tautan berbagi tidak terbaca. Simpanan terakhir atau keadaan awal ditampilkan sebagai gantinya.',
			noStorage:
				'Browser ini tidak bisa menyimpan otomatis, tapi tautan berbagi tetap bisa dipakai.',
			savedNote:
				'Desainmu tersimpan otomatis di perangkat ini. Siapa pun yang menerima tautan berbagi bisa melihat parameter di dalamnya.',
			component: 'Komponen pratinjau',
			background: 'Latar pratinjau',
			card: 'Kartu',
			button: 'Tombol',
			modal: 'Modal',
			text: 'Blok teks',
			light: 'Terang',
			dark: 'Gelap',
			indigo: 'Indigo',
			pattern: 'Pola Valchora',
			shader: 'Shader senja',
			custom: 'Khusus',
			kicker: 'Elevasi',
			cardTitle: 'Permukaan yang terangkat',
			cardBody: 'Bayangan yang sama dengan CSS yang akan kamu salin.',
			activeLayers: 'lapisan aktif',
			saveChanges: 'Simpan perubahan',
			modalTitle: 'Hapus berkas ini?',
			modalBody: 'Tindakan ini tidak dapat dibatalkan.',
			cancel: 'Batal',
			remove: 'Hapus',
			textTitle: 'Judul di atas permukaan',
			textBody: 'Blok teks dengan bayangan yang sama. Lihat tepinya saat teks dibaca.',
			scaleNote:
				'Pilih kotak skala untuk mengedit levelnya. Tiap level punya lapisan sendiri, dan nama tokennya bisa diganti.',
			levels: 'Jumlah level',
			preset: 'Preset',
			neutral: 'Netral',
			scalePresetsGroup: 'Skala netral',
			singlePresetsGroup: 'Tunggal netral',
			expressive: 'Ekspresif',
			layers: 'Lapisan',
			addLayer: '+ Tambah lapisan',
			layer: 'Lapisan',
			active: 'Aktif',
			duplicate: 'Duplikat',
			moveUp: 'Naikkan',
			moveDown: 'Turunkan',
			deleteLayer: 'Hapus lapisan',
			selectLayer: 'Pilih lapisan',
			maxLayers: 'Maksimal 8 lapisan',
			lightApplyNote:
				'Mengubah offset semua lapisan yang tidak terkunci mengikuti sudut dan jarak saat ini, sekali saja.',
			shadowColor: 'Warna bayangan',
			insetNote: 'bayangan di dalam permukaan',
			lock: 'Kunci lapisan ini dari arah cahaya',
			lightDirection: 'Arah cahaya',
			lightInfo: 'Tentang arah cahaya',
			layersInfo: 'Tentang urutan lapisan',
			angle: 'Sudut',
			distance: 'Jarak',
			applyLight: 'Terapkan ke semua lapisan',
			export: 'Ekspor',
			format: 'Format ekspor',
			variables: 'Variabel',
			copy: 'Salin hasil',
			copied: 'Tersalin',
			download: 'Unduh berkas',
			copyLink: 'Salin tautan',
			linkCopied: 'Tautan tersalin',
			exportNote: 'Nilai sama seperti di pratinjau.',
			copiedNote: 'Hasil tersalin ke clipboard.',
			tokenName: 'Nama token / kelas',
			customBg: 'Warna latar khusus',
			surface: 'Warna permukaan',
			aboutTitle: 'Satu bayangan, lima ketinggian',
			aboutBody:
				'Diffusora menyusun bayangan dari beberapa lapisan: lapisan kontak yang tajam, lalu lapisan ambient yang lembut di bawahnya. Susunan itu jadi skala elevasi. Uji hasilnya di latar terang, gelap, berwarna, pola Valchora, atau shader senja, lalu salin ke proyekmu.',
			about1: 'Berlapis',
			about1Body:
				'Sampai delapan lapisan, masing-masing dengan offset, blur, spread, warna, dan inset sendiri.',
			about2: 'Siap token',
			about2Body:
				'Ekspor CSS, variabel, tema Tailwind v4, dan token DTCG JSON dari model yang sama.',
			about3: 'Lokal',
			about3Body: 'Tidak perlu akun atau unggahan. Nilai desainmu tetap di browser.',
			footerLicense: 'lisensi AGPL-3.0',
			footerOutput: 'hasilmu bebas dipakai, termasuk komersial, tanpa atribusi.',
			footerPattern: 'Pola latar pratinjau: Low-poly × Galaksi (seed 73114), dibuat dengan',
			copyCss: 'Salin CSS',
			layerWord: 'lapisan',
			layerOrder: 'Lapisan pertama digambar paling atas, lapisan berikutnya di bawahnya.',
			layerName: 'Nama lapisan',
			hexHint: 'Ketik HEX enam digit, mis. #4f46e5',
			hexInvalid: 'HEX tidak valid, dikembalikan ke warna terakhir.',
			blurWarn:
				'Blur di atas 100px berat digambar ulang. Turunkan blur atau pakai bayangan lebih kecil untuk elemen yang bergerak.',
			copyFailed: 'Clipboard tidak dapat diakses. Salin manual dari kotak ekspor.',
			badSave: 'Simpanan lokal rusak dan sudah dibuang; keadaan awal ditampilkan.',
			mode: 'Mode',
			modeSingle: 'Tunggal',
			modeScale: 'Skala',
			editingLevel: 'Mengedit level',
			regenerate: 'Hasilkan ulang skala',
			regenerateNote:
				'Skala dibuat ulang dari bayangan tunggal. Semua level diganti, jumlah level dan namanya tetap.',
			lightEnabled: 'Ikuti arah cahaya otomatis',
			lightExplain:
				'Saat aktif, offset lapisan yang tidak terkunci mengikuti sudut dan jarak secara otomatis. Lapisan terkunci tidak berubah.',
			radius: 'Radius pratinjau',
			scalePresetSoft: 'Skala lembut',
			scalePresetFirm: 'Skala tegas',
			showCode: 'Lihat kode',
			hideCode: 'Sembunyikan kode',
			resetDone: 'Diatur ulang'
		},
		en: {
			tagline: 'CSS shadow generator',
			skipToTool: 'Skip to the tool',
			previewTitle: 'Shadow preview',
			note: 'No account · runs in your browser · output free for commercial use',
			history: 'History',
			undo: 'Undo',
			redo: 'Redo',
			reset: 'Reset',
			theme: 'Theme',
			themeLight: 'Light',
			themeDark: 'Dark',
			badLink:
				'The share link could not be read. Your last save or the starting state is shown instead.',
			noStorage: 'This browser cannot save automatically, but share links still work.',
			savedNote:
				'Your design is saved automatically on this device. Anyone who receives a share link can see the parameters inside it.',
			component: 'Preview component',
			background: 'Preview background',
			card: 'Card',
			button: 'Button',
			modal: 'Modal',
			text: 'Text block',
			light: 'Light',
			dark: 'Dark',
			indigo: 'Indigo',
			pattern: 'Valchora pattern',
			shader: 'Dusk shader',
			custom: 'Custom',
			kicker: 'Elevation',
			cardTitle: 'A raised surface',
			cardBody: 'The same shadow as the CSS you will copy.',
			activeLayers: 'active layers',
			saveChanges: 'Save changes',
			modalTitle: 'Delete this file?',
			modalBody: 'This action cannot be undone.',
			cancel: 'Cancel',
			remove: 'Delete',
			textTitle: 'A heading on a surface',
			textBody: 'A text block with the same shadow. Check the edges as you read.',
			scaleNote:
				'Pick a scale box to edit that level. Each level has its own layers, and you can rename its token.',
			levels: 'Levels',
			preset: 'Presets',
			neutral: 'Neutral',
			scalePresetsGroup: 'Neutral scale',
			singlePresetsGroup: 'Neutral single',
			expressive: 'Expressive',
			layers: 'Layers',
			addLayer: '+ Add layer',
			layer: 'Layer',
			active: 'Active',
			duplicate: 'Duplicate',
			moveUp: 'Move up',
			moveDown: 'Move down',
			deleteLayer: 'Delete layer',
			selectLayer: 'Select layer',
			maxLayers: 'Maximum 8 layers',
			lightApplyNote:
				'Changes the offset of every unlocked layer to the current angle and distance, just once.',
			shadowColor: 'Shadow colour',
			insetNote: 'shadow inside the surface',
			lock: 'Lock this layer against light direction',
			lightDirection: 'Light direction',
			lightInfo: 'About light direction',
			layersInfo: 'About layer order',
			angle: 'Angle',
			distance: 'Distance',
			applyLight: 'Apply to all layers',
			export: 'Export',
			format: 'Export format',
			variables: 'Variables',
			copy: 'Copy result',
			copied: 'Copied',
			download: 'Download file',
			copyLink: 'Copy link',
			linkCopied: 'Link copied',
			exportNote: 'Same values as the preview.',
			copiedNote: 'Result copied to the clipboard.',
			tokenName: 'Token / class name',
			customBg: 'Custom background colour',
			surface: 'Surface colour',
			aboutTitle: 'One shadow, five heights',
			aboutBody:
				'Diffusora builds a shadow from several layers: a sharp contact layer, then a soft ambient layer beneath it. That stack is the elevation scale. Try it on light, dark, coloured, Valchora pattern, or dusk shader backgrounds, then copy it into your project.',
			about1: 'Layered',
			about1Body: 'Up to eight layers, each with its own offset, blur, spread, colour, and inset.',
			about2: 'Token-ready',
			about2Body:
				'Export CSS, variables, a Tailwind v4 theme, and DTCG JSON tokens from one model.',
			about3: 'Local',
			about3Body: 'No account or uploads needed. Your design values stay in the browser.',
			footerLicense: 'AGPL-3.0 licence',
			footerOutput: 'your output is free to use, including commercially, without attribution.',
			footerPattern: 'Preview pattern background: Low-poly × Galaksi (seed 73114), made with',
			copyCss: 'Copy CSS',
			layerWord: 'layers',
			layerOrder: 'The first layer is drawn on top, later layers below it.',
			layerName: 'Layer name',
			hexHint: 'Type a six-digit HEX, e.g. #4f46e5',
			hexInvalid: 'Invalid HEX, restored to the last colour.',
			blurWarn:
				'Blur above 100px is costly to repaint. Lower the blur or use a smaller shadow for anything that moves.',
			copyFailed: 'Clipboard is unavailable. Copy manually from the export box.',
			badSave: 'The local save was corrupt, so it was discarded and the starting state is shown.',
			mode: 'Mode',
			modeSingle: 'Single',
			modeScale: 'Scale',
			editingLevel: 'Editing level',
			regenerate: 'Regenerate scale',
			regenerateNote:
				'Regenerating rebuilds every level from the single shadow. The level count and names stay.',
			lightEnabled: 'Follow light direction automatically',
			lightExplain:
				'When it is on, unlocked layers follow the angle and distance automatically. Locked layers stay put.',
			radius: 'Preview radius',
			scalePresetSoft: 'Soft scale',
			scalePresetFirm: 'Firm scale',
			showCode: 'Show code',
			hideCode: 'Hide code',
			resetDone: 'Reset done'
		}
	} as const;
	const t = $derived(T[lang]);

	const STORAGE_KEY = 'diffusora-state-v1';
	let nextId = 10000;
	let doc = $state<DesignState>(defaultState());
	let selectedLevel = $state(2);
	let selectedId = $state(2);
	let exportFormat = $state<ExportFormat>('css');
	let copied = $state(false);
	let linkCopied = $state(false);
	let notice = $state('');
	let hexDraft = $state('');
	let hexNotice = $state('');
	let showCode = $state(false);
	let resetToast = $state(false);
	// Penjelasan panjang tinggal di popover ikon info supaya panel pendek.
	// Popover fixed dihitung dari tombolnya: tidak terpotong panel yang
	// menggulir dan tidak menambah tinggi scroll.
	let openInfo = $state<'layers' | 'light' | null>(null);
	let infoPos = $state({ top: 0, left: 0, width: 320, above: false });
	let infoButton: HTMLButtonElement | null = null;

	function toggleInfo(kind: 'layers' | 'light', event: MouseEvent) {
		if (openInfo === kind) {
			openInfo = null;
			return;
		}
		const button = event.currentTarget as HTMLButtonElement;
		infoButton = button;
		const rect = button.getBoundingClientRect();
		const width = Math.min(320, window.innerWidth - 32);
		const left = Math.min(Math.max(16, rect.left), window.innerWidth - width - 16);
		const above = window.innerHeight - rect.bottom < 260 && rect.top > 260;
		infoPos = { top: above ? rect.top - 8 : rect.bottom + 8, left, width, above };
		openInfo = kind;
	}

	function closeInfo(returnFocus = false) {
		if (!openInfo) return;
		openInfo = null;
		if (returnFocus) infoButton?.focus();
	}

	function onWindowClick(event: MouseEvent) {
		if (!openInfo) return;
		const el = event.target as HTMLElement | null;
		if (el?.closest('.info-popover, .info-button')) return;
		closeInfo();
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') closeInfo(true);
	}
	let resetToastTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		void selected?.id;
		hexDraft = selected?.color ?? '';
	});
	const hexValid = $derived(/^#?[0-9a-f]{6}$/i.test(hexDraft.trim()));
	let shaderCanvas = $state<HTMLCanvasElement | null>(null);

	const target = $derived(
		doc.mode === 'single'
			? doc.single
			: doc.scale.levels[Math.min(selectedLevel, doc.scale.levels.length - 1)]
	);
	const layers = $derived(target.layers);
	const light = $derived(doc.light[doc.mode]);
	const background = $derived(doc.preview.background);
	const component = $derived(doc.preview.component);
	const selected = $derived(layers.find((l) => l.id === selectedId) ?? layers[0]);
	const shadowValue = $derived(buildShadow(layers));
	const scaleLevels = $derived(levelValues(doc.scale.levels));
	const exportResult = $derived.by(() => {
		try {
			return {
				text: buildExport(exportFormat, doc.mode, doc.single, doc.scale.levels, selectedLevel),
				error: ''
			};
		} catch (error) {
			return { text: '', error: error instanceof Error ? error.message : String(error) };
		}
	});
	const exportText = $derived(exportResult.text);
	const nameIssues = $derived(
		doc.mode === 'single'
			? validateNames([], doc.single.name)
			: validateNames(doc.scale.levels.map((l) => l.name))
	);
	const exportBlocked = $derived(Boolean(exportResult.error) || nameIssues.length > 0);
	const warningList = $derived(
		[
			...buildWarnings(layers, lang),
			...(doc.mode === 'scale' ? monotonicWarnings(doc.scale.levels, lang) : [])
		].filter((w) => !w.startsWith('Blur di atas') && !w.startsWith('Blur above'))
	);
	// Warna teks pratinjau diturunkan dari permukaan/latarnya sendiri,
	// bukan tema halaman: permukaan terang teks gelap dan sebaliknya.
	function contrastColor(hex: string): string {
		const match = hex.trim().match(/^#?([0-9a-f]{6})$/i);
		if (!match) return '#17171c';
		const value = Number.parseInt(match[1], 16);
		const channel = (shift: number) => {
			const c = ((value >> shift) & 255) / 255;
			return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		};
		const luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
		return luminance > 0.18 ? '#17171c' : '#f5f5f7';
	}
	const previewFg = $derived(
		background === 'pola'
			? effectiveDark
				? '#17171c'
				: '#ffffff'
			: ['gelap', 'indigo', 'shader'].includes(background)
				? '#ffffff'
				: contrastColor(background === 'khusus' ? doc.preview.customBackground : '#f4f4f6')
	);
	const darkBackground = $derived(
		['gelap', 'indigo', 'shader'].includes(background) || (background === 'pola' && effectiveDark)
	);
	const previewSurface = $derived(
		darkBackground && doc.preview.surface.toLowerCase() === '#ffffff'
			? background === 'indigo' || background === 'shader'
				? '#2a2766'
				: '#1d1d24'
			: doc.preview.surface
	);
	const previewSurfaceFg = $derived(contrastColor(previewSurface));
	const previewBg = $derived(
		background === 'khusus'
			? doc.preview.customBackground
			: ({
					terang: '#f4f4f6',
					gelap: '#101014',
					indigo: '#312e81',
					pola: 'var(--pola-valchora-bg)',
					shader: '#1e1b4b'
				}[background] ?? '#f4f4f6')
	);
	const previewBgStyle = $derived(
		background === 'pola'
			? 'background-color: var(--pola-valchora-bg); background-image: var(--pola-valchora-image); background-position: center; background-size: cover'
			: `background: ${previewBg}`
	);

	function setTargetLayers(next: Layer[]) {
		if (doc.mode === 'single') doc.single.layers = next;
		else doc.scale.levels[selectedLevel].layers = next;
	}

	function switchMode(mode: Mode) {
		doc.mode = mode;
		selectedId = target.layers[target.layers.length - 1].id;
	}

	function snapshot(): DesignState {
		return JSON.parse(JSON.stringify(doc)) as DesignState;
	}
	function applyState(state: DesignState) {
		doc = state;
		selectedLevel = Math.min(selectedLevel, doc.scale.levels.length - 1);
		const all = [doc.single, ...doc.scale.levels].flatMap((t) => t.layers);
		nextId = Math.max(...all.map((l) => l.id)) + 1;
		selectedId = target.layers[target.layers.length - 1].id;
	}

	// Persistensi: hash valid menang, simpanan tidak ditimpa sampai pengguna mengubah.
	let baseline = '';
	let lastCommitted = '';
	let undoStack = $state<string[]>([]);
	let redoStack = $state<string[]>([]);
	let storageOk = $state(true);

	onMount(() => {
		const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
		systemDark = colorScheme.matches;
		const onColorSchemeChange = (event: MediaQueryListEvent) => (systemDark = event.matches);
		colorScheme.addEventListener('change', onColorSchemeChange);
		const storedTheme = getStoredThemeMode();
		// Simpanan lama 'system' diperlakukan sebagai belum memilih: ikuti sistem.
		if (storedTheme === 'light' || storedTheme === 'dark') themeChoice = storedTheme;
		trackEvent();
		const hash = window.location.hash.match(/#d=([A-Za-z0-9_-]+)/)?.[1];
		let loaded: DesignState | null = null;
		if (hash) {
			loaded = decodeState(hash);
			if (!loaded) notice = t.badLink;
		}
		if (!loaded) {
			try {
				const saved = window.localStorage.getItem(STORAGE_KEY);
				if (saved) {
					loaded = decodeState(saved);
					if (!loaded) {
						window.localStorage.removeItem(STORAGE_KEY);
						if (!notice) notice = t.badSave;
					}
				}
			} catch {
				storageOk = false;
			}
		}
		if (loaded) applyState(loaded);
		baseline = JSON.stringify(snapshot());
		lastCommitted = baseline;
		// Tautan berbagi dibuka di tab yang sama: terapkan keadaan baru tanpa
		// menimpa simpanan lokal (baseline disetel ke keadaan baru).
		const onHashChange = () => {
			const encoded = window.location.hash.match(/#d=([A-Za-z0-9_-]+)/)?.[1];
			if (!encoded || encoded === encodeState(snapshot())) return;
			const next = stateFromHash(window.location.hash);
			if (!next) {
				notice = t.badLink;
				return;
			}
			applyState(next);
			undoStack = [];
			redoStack = [];
			baseline = JSON.stringify(snapshot());
			lastCommitted = baseline;
		};
		window.addEventListener('hashchange', onHashChange);
		const onKeydown = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
			const el = event.target as HTMLElement | null;
			const tag = el?.tagName;
			const type = (el as HTMLInputElement | null)?.type;
			if (tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;
			if (tag === 'INPUT' && type !== 'checkbox' && type !== 'range' && type !== 'color') return;
			const key = event.key.toLowerCase();
			if (key === 'z' && !event.shiftKey) {
				event.preventDefault();
				undo();
			} else if ((key === 'z' && event.shiftKey) || key === 'y') {
				event.preventDefault();
				redo();
			}
		};
		window.addEventListener('keydown', onKeydown);
		return () => {
			colorScheme.removeEventListener('change', onColorSchemeChange);
			window.removeEventListener('hashchange', onHashChange);
			window.removeEventListener('keydown', onKeydown);
		};
	});

	$effect(() => {
		const current = JSON.stringify(snapshot());
		if (!baseline || current === baseline) return;
		const timer = setTimeout(() => {
			// Keadaan berubah lagi (mis. tautan berbagi diterapkan): jangan simpan basi.
			if (JSON.stringify(snapshot()) !== current) return;
			if (current !== lastCommitted) {
				const committed = commitHistory(undoStack, lastCommitted, current);
				undoStack = committed.undoStack;
				redoStack = committed.redoStack;
				lastCommitted = committed.lastCommitted;
			}
			try {
				window.localStorage.setItem(STORAGE_KEY, encodeState(snapshot()));
			} catch {
				storageOk = false;
			}
			history.replaceState(null, '', `#d=${encodeState(snapshot())}`);
			baseline = current;
		}, 500);
		return () => clearTimeout(timer);
	});

	function undo() {
		const previous = undoStack[undoStack.length - 1];
		if (!previous) return;
		resetToast = false;
		undoStack = undoStack.slice(0, -1);
		redoStack = [...redoStack, JSON.stringify(snapshot())];
		const state = decodeState(encodeState(JSON.parse(previous) as DesignState));
		if (state) applyState(state);
		lastCommitted = previous;
		baseline = previous;
	}
	function redo() {
		const next = redoStack[redoStack.length - 1];
		if (!next) return;
		redoStack = redoStack.slice(0, -1);
		undoStack = [...undoStack, JSON.stringify(snapshot())];
		const state = decodeState(encodeState(JSON.parse(next) as DesignState));
		if (state) applyState(state);
		lastCommitted = next;
		baseline = next;
	}
	function reset() {
		const hasil = resetWithUndo(snapshot(), undoStack);
		undoStack = hasil.undoStack;
		redoStack = [];
		doc = hasil.doc;
		selectedLevel = 2;
		selectedId = 2;
		nextId = 10000;
		lastCommitted = JSON.stringify(snapshot());
		baseline = lastCommitted;
		resetToast = true;
		clearTimeout(resetToastTimer);
		resetToastTimer = setTimeout(() => (resetToast = false), 6000);
	}

	const presets: {
		name: string;
		group: string;
		layers: Omit<Layer, 'id' | 'active' | 'locked'>[];
	}[] = [
		{
			name: 'Tenang',
			group: 'Netral',
			layers: [
				{ x: 0, y: 1, blur: 2, spread: 0, color: '#1e1b4b', opacity: 12, inset: false },
				{ x: 0, y: 12, blur: 32, spread: -8, color: '#1e1b4b', opacity: 18, inset: false }
			]
		},
		{
			name: 'Melayang',
			group: 'Netral',
			layers: [
				{ x: 0, y: 2, blur: 4, spread: 0, color: '#171717', opacity: 10, inset: false },
				{ x: 0, y: 24, blur: 48, spread: -12, color: '#171717', opacity: 22, inset: false }
			]
		},
		{
			name: 'Tajam',
			group: 'Netral',
			layers: [{ x: 6, y: 6, blur: 0, spread: 0, color: '#171717', opacity: 90, inset: false }]
		},
		{
			name: 'Cekung',
			group: 'Netral',
			layers: [{ x: 0, y: 2, blur: 8, spread: 0, color: '#171717', opacity: 25, inset: true }]
		},
		{
			name: 'Indigo senja',
			group: 'Ekspresif',
			layers: [
				{ x: 0, y: 8, blur: 24, spread: -4, color: '#4f46e5', opacity: 45, inset: false },
				{ x: 0, y: 20, blur: 56, spread: -16, color: '#7c3aed', opacity: 35, inset: false }
			]
		},
		{
			name: 'Bara',
			group: 'Ekspresif',
			layers: [{ x: 0, y: 14, blur: 40, spread: -8, color: '#ea580c', opacity: 40, inset: false }]
		}
	];

	function clampNumber(
		event: Event,
		min: number,
		max: number,
		set: (value: number) => void,
		settle = false,
		get: () => number = () => 0
	) {
		const input = event.currentTarget as HTMLInputElement;
		const value = Number.parseFloat(input.value);
		if (!Number.isFinite(value)) {
			// Kosong/invalid tidak mengubah nilai; saat komit kembalikan tampilan.
			if (settle) input.value = String(Math.round(get()));
			return;
		}
		const rounded = Math.round(Math.min(max, Math.max(min, value)));
		set(rounded);
		if (settle) input.value = String(rounded);
	}

	function applyHex(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		hexDraft = input.value;
		const match = input.value.trim().match(/^#?([0-9a-f]{6})$/i);
		if (match && selected) {
			selected.color = `#${match[1].toLowerCase()}`;
			hexNotice = '';
		}
	}
	function settleHex() {
		if (!hexValid && selected) {
			hexDraft = selected.color;
			hexNotice = t.hexInvalid;
		} else {
			hexNotice = '';
		}
	}
	function syncHexFromPicker() {
		if (selected) hexDraft = selected.color;
		hexNotice = '';
	}

	function applyPreset(preset: (typeof presets)[number]) {
		// Preset hanya menerapkan ke mode aktif (PRD).
		if (doc.mode === 'scale') {
			const base = preset.layers.map((l) => ({ ...l, id: nextId++, active: true, locked: false }));
			doc.scale.levels = generateScale(
				base,
				doc.scale.levels.length,
				doc.scale.levels.map((l) => l.name)
			);
		} else {
			doc.single.layers = preset.layers.map((l) => ({
				...l,
				id: nextId++,
				active: true,
				locked: false
			}));
		}
		selectedId = target.layers[target.layers.length - 1].id;
		doc.presetName = preset.name;
	}

	const scalePresets = [
		{
			name: 'Lembut',
			layers: [
				{ x: 0, y: 1, blur: 3, spread: 0, color: '#1e1b4b', opacity: 8, inset: false },
				{ x: 0, y: 10, blur: 28, spread: -6, color: '#1e1b4b', opacity: 12, inset: false }
			]
		},
		{
			name: 'Tegas',
			layers: [
				{ x: 0, y: 2, blur: 4, spread: 0, color: '#171717', opacity: 18, inset: false },
				{ x: 0, y: 10, blur: 20, spread: -4, color: '#171717', opacity: 24, inset: false }
			]
		}
	];

	function applyScalePreset(preset: (typeof scalePresets)[number]) {
		const base = preset.layers.map((l) => ({ ...l, id: nextId++, active: true, locked: false }));
		doc.scale.levels = generateScale(
			base,
			doc.scale.levels.length,
			doc.scale.levels.map((l) => l.name)
		);
		selectedId = target.layers[target.layers.length - 1].id;
		doc.presetName = preset.name;
	}

	const presetModified = $derived.by(() => {
		const all = [...presets, ...scalePresets];
		const preset = all.find((p) => p.name === doc.presetName);
		if (!preset) return false;
		if (doc.mode === 'single') return !layersMatchPreset(doc.single.layers, preset.layers);
		const base = preset.layers.map((l, i) => ({
			...l,
			id: i + 1,
			active: true,
			locked: false
		}));
		const expected = generateScale(base, doc.scale.levels.length);
		return doc.scale.levels.some(
			(level, i) => !layersMatchPreset(level.layers, expected[i].layers)
		);
	});
	const PRESET_EN: Record<string, string> = {
		Tenang: 'Calm',
		Melayang: 'Floating',
		Tajam: 'Sharp',
		Cekung: 'Concave',
		'Indigo senja': 'Indigo dusk',
		Bara: 'Ember',
		Lembut: 'Soft',
		Tegas: 'Firm'
	};
	function presetLabel(name: string) {
		return lang === 'en' ? (PRESET_EN[name] ?? name) : name;
	}
	const displayPresetName = $derived(
		presetDisplayName(presetLabel(doc.presetName), presetModified, lang)
	);
	function presetIsActive(name: string) {
		return doc.presetName === name && !presetModified;
	}

	function regenerate() {
		doc.scale.levels = regenerateScale(doc.scale.levels, doc.single.layers);
		selectedId = target.layers[target.layers.length - 1].id;
	}

	function changeLevelCount(count: number) {
		doc.scale.levels = resizeScale(doc.scale.levels, count, doc.single.layers);
		selectedLevel = Math.min(selectedLevel, doc.scale.levels.length - 1);
	}

	function addLayer() {
		if (layers.length >= 8) return;
		const layer: Layer = {
			id: nextId++,
			x: 0,
			y: 8,
			blur: 24,
			spread: -4,
			color: '#1e1b4b',
			opacity: 16,
			inset: false,
			active: true,
			locked: false
		};
		setTargetLayers([...layers, layer]);
		selectedId = layer.id;
	}

	function duplicateLayer(id: number) {
		if (layers.length >= 8) return;
		const index = layers.findIndex((l) => l.id === id);
		const copy = { ...layers[index], id: nextId++ };
		setTargetLayers([...layers.slice(0, index + 1), copy, ...layers.slice(index + 1)]);
		selectedId = copy.id;
	}

	function moveLayer(id: number, direction: -1 | 1) {
		const index = layers.findIndex((l) => l.id === id);
		const target = index + direction;
		if (target < 0 || target >= layers.length) return;
		const next = [...layers];
		[next[index], next[target]] = [next[target], next[index]];
		setTargetLayers(next);
	}

	function removeLayer(id: number) {
		if (layers.length <= 1) return;
		setTargetLayers(layers.filter((l) => l.id !== id));
		if (selectedId === id) selectedId = layers[layers.length - 1].id;
	}

	function applyLight() {
		const rad = ((light.angle - 90) * Math.PI) / 180;
		setTargetLayers(
			layers.map((l, i) => {
				if (l.locked) return l;
				const d = light.distance * (0.4 + i * 0.6);
				return { ...l, x: Math.round(Math.cos(rad) * d), y: Math.round(Math.sin(rad) * d) };
			})
		);
	}

	// Saat hubungan cahaya aktif, sudut/jarak menghitung ulang offset tak terkunci.
	$effect(() => {
		void light.angle;
		void light.distance;
		if (light.enabled) untrack(() => applyLight());
	});

	function toggleLight(event: Event) {
		light.enabled = (event.currentTarget as HTMLInputElement).checked;
		if (light.enabled) applyLight();
	}

	async function copyExport() {
		try {
			await navigator.clipboard.writeText(exportText);
			copied = true;
			trackEvent(exportFormat);
			setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
			notice = t.copyFailed;
		}
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(
				`${window.location.origin}${window.location.pathname}#d=${encodeState(snapshot())}`
			);
			linkCopied = true;
			trackEvent('tautan');
			setTimeout(() => (linkCopied = false), 2000);
		} catch {
			linkCopied = false;
			notice = t.copyFailed;
		}
	}

	function downloadExport() {
		const extensions: Record<ExportFormat, string> = {
			css: 'css',
			variabel: 'css',
			tailwind: 'css',
			dtcg: 'tokens.json'
		};
		const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `diffusora-${exportFormat}.${extensions[exportFormat]}`;
		a.click();
		trackEvent(exportFormat);
		URL.revokeObjectURL(url);
	}

	// Shader senja buatan sendiri: latar pratinjau hidup untuk menguji bayangan
	// di atas permukaan bergerak. Berhenti pada prefers-reduced-motion.
	$effect(() => {
		if (background !== 'shader' || !shaderCanvas) return;
		const gl = shaderCanvas.getContext('webgl');
		if (!gl) return;
		const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
		const fragment = `precision mediump float;
			uniform vec2 r;uniform float t;
			float wave(vec2 uv,float f,float s){return sin(uv.x*f+t*s+sin(uv.y*f*0.7-t*s*0.6)*1.4)*0.5+0.5;}
			void main(){
				vec2 uv=gl_FragCoord.xy/r;
				float a=wave(uv,3.0,0.16);
				float b=wave(uv+vec2(0.35,0.2),5.0,-0.11);
				float glow=pow(max(0.0,1.0-distance(uv,vec2(0.72,0.24))),2.4);
				vec3 deep=vec3(0.08,0.06,0.24);
				vec3 indigo=vec3(0.27,0.22,0.72);
				vec3 violet=vec3(0.42,0.25,0.75);
				vec3 rose=vec3(0.85,0.35,0.45);
				vec3 col=mix(deep,indigo,a);
				col=mix(col,violet,b*0.55);
				col+=rose*glow*0.55;
				col+=vec3(0.02)*sin(uv.y*40.0+t*0.3);
				gl_FragColor=vec4(col,1.0);
			}`;
		const compile = (type: number, src: string) => {
			const sh = gl.createShader(type)!;
			gl.shaderSource(sh, src);
			gl.compileShader(sh);
			return sh;
		};
		const program = gl.createProgram()!;
		gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
		gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
		gl.linkProgram(program);
		gl.useProgram(program);
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(program, 'p');
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
		const resLoc = gl.getUniformLocation(program, 'r');
		const timeLoc = gl.getUniformLocation(program, 't');
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let raf = 0;
		const draw = (now: number) => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.floor(shaderCanvas!.clientWidth * dpr);
			const h = Math.floor(shaderCanvas!.clientHeight * dpr);
			if (shaderCanvas!.width !== w || shaderCanvas!.height !== h) {
				shaderCanvas!.width = w;
				shaderCanvas!.height = h;
				gl.viewport(0, 0, w, h);
			}
			gl.uniform2f(resLoc, w, h);
			gl.uniform1f(timeLoc, reduced ? 12 : now / 1000);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			if (!reduced) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	});
</script>

<svelte:window
	onclick={onWindowClick}
	onkeydown={onWindowKeydown}
	onscrollcapture={() => closeInfo()}
	onresize={() => closeInfo()}
/>

<div class="page">
	<a class="skip-link" href="#alat" onclick={(e) => e.currentTarget.blur()}>{t.skipToTool}</a>
	<header class="topbar">
		<div class="brand">
			<svg class="mark" viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true">
				<rect class="mark-bg" width="28" height="28" />
				<path
					class="mark-shadow"
					fill-rule="evenodd"
					d="M7 7H19V9H21V16H17V23H7ZM12 11V19H16V11Z"
				/>
				<path class="mark-d" fill-rule="evenodd" d="M6 6H18V8H20V16H17V22H6ZM11 10V18H15V10Z" />
				<rect class="mark-square" x="18" y="17" width="5" height="5" />
			</svg>
			<div>
				<h1>Diffusora</h1>
				<p>{t.tagline}</p>
			</div>
		</div>
		<div class="topbar-actions">
			<div class="nav-group" role="group" aria-label={t.history}>
				<button
					class="nav-icon"
					onclick={undo}
					disabled={!undoStack.length}
					aria-label={t.undo}
					title={t.undo}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M9 14 4 9l5-5" />
						<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
					</svg>
				</button>
				<button
					class="nav-icon"
					onclick={redo}
					disabled={!redoStack.length}
					aria-label={t.redo}
					title={t.redo}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="m15 14 5-5-5-5" />
						<path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
					</svg>
				</button>
				<button class="nav-icon" onclick={reset} aria-label={t.reset} title={t.reset}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
						<path d="M3 3v5h5" />
					</svg>
				</button>
			</div>
			<div class="nav-group nav-theme" role="group" aria-label={t.theme}>
				<button
					class={['nav-icon', !effectiveDark && 'active']}
					onclick={() => applyTheme('light')}
					aria-pressed={!effectiveDark}
					aria-label="{t.theme}: {t.themeLight}"
					title="{t.theme}: {t.themeLight}"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="12" cy="12" r="4" />
						<path
							d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
						/>
					</svg>
				</button>
				<button
					class={['nav-icon', effectiveDark && 'active']}
					onclick={() => applyTheme('dark')}
					aria-pressed={effectiveDark}
					aria-label="{t.theme}: {t.themeDark}"
					title="{t.theme}: {t.themeDark}"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
					</svg>
				</button>
			</div>
			<nav class="lang-switch" aria-label="Bahasa / Language">
				<a
					href="{resolve('/id')}#d={encodeState(snapshot())}"
					class={lang === 'id' ? 'active' : ''}
					aria-current={lang === 'id'}
				>
					ID
				</a>
				<a
					href="{resolve('/en')}#d={encodeState(snapshot())}"
					class={lang === 'en' ? 'active' : ''}
					aria-current={lang === 'en'}
				>
					EN
				</a>
			</nav>
		</div>
	</header>

	{#if notice}<p class="notice" role="status">{notice}</p>{/if}
	{#if !storageOk}<p class="notice" role="status">{t.noStorage}</p>{/if}
	<p class="saved-note">{t.note}. {t.savedNote}</p>

	<main id="alat" tabindex="-1">
		<div class="tool">
			<section class="preview" aria-labelledby="judul-pratinjau">
				<h2 id="judul-pratinjau" class="sr-only">{t.previewTitle}</h2>
				<div class="preview-bar">
					<div class="segmented" role="group" aria-label={t.component}>
						{#each [['kartu', t.card], ['tombol', t.button], ['modal', t.modal], ['teks', t.text]] as [value, label] (value)}
							<button
								class={component === value ? 'active' : ''}
								aria-pressed={component === value}
								onclick={() => (doc.preview.component = value)}
							>
								{label}
							</button>
						{/each}
					</div>
					<div class="bg-picker" role="group" aria-label={t.background}>
						<span class="bg-picker-label">{t.background}</span>
						{#each [['terang', t.light, t.light], ['gelap', t.dark, t.dark], ['indigo', t.indigo, t.indigo], ['pola', t.pattern, lang === 'id' ? 'Pola' : 'Pattern'], ['shader', t.shader, 'Shader'], ['khusus', t.custom, t.custom]] as [value, label, short] (value)}
							<button
								class="bg-swatch bg-swatch-{value} {background === value ? 'active' : ''}"
								aria-pressed={background === value}
								aria-label={label}
								title={label}
								style={value === 'khusus' ? `background: ${doc.preview.customBackground}` : ''}
								onclick={() => (doc.preview.background = value)}
							>
								<span class="bg-swatch-name">{short}</span>
							</button>
						{/each}
					</div>
				</div>

				<div
					class="stage stage-{background}"
					style={background === 'khusus' ? `background: ${doc.preview.customBackground}` : ''}
				>
					{#if background === 'shader'}
						<canvas bind:this={shaderCanvas} class="shader-canvas" aria-hidden="true"></canvas>
					{/if}
					{#if component === 'kartu'}
						<article
							class="sample-card"
							style="box-shadow: {shadowValue}; background: {previewSurface}; color: {previewSurfaceFg}; border-radius: {doc
								.preview.radius}px"
						>
							<p class="sample-kicker">{t.kicker}</p>
							<h2>{t.cardTitle}</h2>
							<p>{t.cardBody}</p>
							<span class="sample-meta">
								{displayPresetName} · {layers.filter((l) => l.active).length}
								{t.activeLayers}
							</span>
						</article>
					{:else if component === 'tombol'}
						<button
							class="sample-button"
							style="box-shadow: {shadowValue}; border-radius: {doc.preview.radius}px"
						>
							{t.saveChanges}
						</button>
					{:else if component === 'modal'}
						<div class="modal-backdrop">
							<div
								class="sample-modal"
								style="box-shadow: {shadowValue}; background: {previewSurface}; color: {previewSurfaceFg}; border-radius: {doc
									.preview.radius}px"
								role="img"
								aria-label={t.modal}
							>
								<h2>{t.modalTitle}</h2>
								<p>{t.modalBody}</p>
								<div class="sample-actions">
									<span>{t.cancel}</span><span class="danger">{t.remove}</span>
								</div>
							</div>
						</div>
					{:else}
						<div
							class="sample-text"
							style="box-shadow: {shadowValue}; background: {previewSurface}; color: {previewSurfaceFg}; border-radius: {doc
								.preview.radius}px"
						>
							<h2>{t.textTitle}</h2>
							<p>{t.textBody}</p>
						</div>
					{/if}
					{#if warningList.length}
						<div class="warning-stack">
							{#each warningList as warning (warning)}
								<p class="warning" role="status">{warning}</p>
							{/each}
						</div>
					{/if}
				</div>

				<div class="scale-head">
					{#if doc.mode === 'scale'}
						<label for="level-count">{t.levels}</label>
						<select
							id="level-count"
							value={doc.scale.levels.length}
							onchange={(event) =>
								changeLevelCount(Number((event.currentTarget as HTMLSelectElement).value))}
						>
							{#each [3, 4, 5, 6, 7, 8] as n (n)}<option value={n}>{n}</option>{/each}
						</select>
					{/if}
					<span class="color-field">
						<label for="custom-bg">{t.customBg}</label>
						<input id="custom-bg" type="color" bind:value={doc.preview.customBackground} />
					</span>
					<span class="color-field">
						<label for="surface-color">{t.surface}</label>
						<input id="surface-color" type="color" bind:value={doc.preview.surface} />
					</span>
				</div>
				<div class="control-row radius-row">
					<Slider
						label={t.radius}
						bind:value={doc.preview.radius}
						min={0}
						max={48}
						unit="px"
					/><input
						type="number"
						bind:value={doc.preview.radius}
						oninput={(event) =>
							clampNumber(
								event,
								0,
								48,
								(v) => (doc.preview.radius = v),
								false,
								() => doc.preview.radius
							)}
						onchange={(event) =>
							clampNumber(
								event,
								0,
								48,
								(v) => (doc.preview.radius = v),
								true,
								() => doc.preview.radius
							)}
						min="0"
						max="48"
						aria-label={t.radius}
					/>
				</div>
				{#if doc.mode === 'scale'}
					<div
						class="scale"
						style="grid-template-columns: repeat({doc.scale.levels
							.length}, 1fr); {previewBgStyle}; color: {previewFg}"
					>
						{#each scaleLevels as level, i (i)}
							<figure class={doc.mode === 'scale' && selectedLevel === i ? 'level-selected' : ''}>
								<span class="level-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
								<button
									class="scale-box"
									style="box-shadow: {level.value}; background: {previewSurface}; color: {previewSurfaceFg}"
									aria-label="{t.editingLevel} {level.name}"
									aria-pressed={doc.mode === 'scale' && selectedLevel === i}
									onclick={() => {
										selectedLevel = i;
										switchMode('scale');
									}}
								></button>
								<figcaption>
									<input
										aria-label="{t.tokenName} {i + 1}"
										title={doc.scale.levels[i].name}
										bind:value={doc.scale.levels[i].name}
									/>
								</figcaption>
							</figure>
						{/each}
					</div>
					<p class="scale-note">{t.scaleNote}</p>
					{#each nameIssues as issue (issue)}<p class="export-issue" role="alert">{issue}</p>{/each}
				{/if}
			</section>

			<aside class="controls">
				<Panel labelledby="judul-mode">
					<h2 class="panel-title" id="judul-mode">{t.mode}</h2>
					<div class="segmented mode-tabs" role="group" aria-label={t.mode}>
						<button
							class={doc.mode === 'single' ? 'active' : ''}
							aria-pressed={doc.mode === 'single'}
							onclick={() => switchMode('single')}
						>
							{t.modeSingle}
						</button>
						<button
							class={doc.mode === 'scale' ? 'active' : ''}
							aria-pressed={doc.mode === 'scale'}
							onclick={() => switchMode('scale')}
						>
							{t.modeScale}
						</button>
					</div>
				</Panel>
				{#if doc.mode === 'scale'}
					<div class="mode-extra">
						<p class="layer-order">{t.editingLevel}: <code>{target.name}</code></p>
						<button class="text-button" onclick={regenerate}>{t.regenerate}</button>
						<p class="layer-order">{t.regenerateNote}</p>
					</div>
				{/if}

				<Panel labelledby="judul-preset">
					<h2 class="panel-title" id="judul-preset">{t.preset}</h2>
					{#if doc.mode === 'scale'}
						<h3 class="preset-group">{t.scalePresetsGroup}</h3>
						<div class="preset-grid">
							{#each scalePresets as preset (preset.name)}
								<button
									class={presetIsActive(preset.name) ? 'preset active' : 'preset'}
									aria-pressed={presetIsActive(preset.name)}
									onclick={() => applyScalePreset(preset)}
								>
									<span
										class="preset-swatch"
										style="--preset-shadow: {preset.layers
											.map((l) => layerCss({ ...l, id: 0, active: true, locked: false }, 0.45))
											.join(', ')}; {previewBgStyle}; --preset-surface: {previewSurface}"
									></span>
									<span>
										{preset.name === 'Lembut' ? t.scalePresetSoft : t.scalePresetFirm}<small>
											{t.neutral}
										</small>
									</span>
								</button>
							{/each}
						</div>
					{/if}
					<h3 class="preset-group">{doc.mode === 'scale' ? t.singlePresetsGroup : t.neutral}</h3>
					<div class="preset-grid">
						{#each presets.filter((preset) => preset.group === 'Netral') as preset (preset.name)}
							<button
								class={presetIsActive(preset.name) ? 'preset active' : 'preset'}
								aria-pressed={presetIsActive(preset.name)}
								onclick={() => applyPreset(preset)}
							>
								<span
									class="preset-swatch"
									style="--preset-shadow: {preset.layers
										.map((l) => layerCss({ ...l, id: 0, active: true, locked: false }, 0.45))
										.join(', ')}; {previewBgStyle}; --preset-surface: {previewSurface}"
								></span>
								<span>
									{presetLabel(preset.name)}<small>{t.neutral}</small>
								</span>
							</button>
						{/each}
					</div>
					<h3 class="preset-group">{t.expressive}</h3>
					<div class="preset-grid">
						{#each presets.filter((preset) => preset.group === 'Ekspresif') as preset (preset.name)}
							<button
								class={presetIsActive(preset.name) ? 'preset active' : 'preset'}
								aria-pressed={presetIsActive(preset.name)}
								onclick={() => applyPreset(preset)}
							>
								<span
									class="preset-swatch"
									style="--preset-shadow: {preset.layers
										.map((l) => layerCss({ ...l, id: 0, active: true, locked: false }, 0.45))
										.join(', ')}; {previewBgStyle}; --preset-surface: {previewSurface}"
								></span>
								<span>
									{presetLabel(preset.name)}<small>{t.expressive}</small>
								</span>
							</button>
						{/each}
					</div>
				</Panel>

				<Panel labelledby="judul-lapisan">
					<div class="panel-head">
						<div class="panel-title-row">
							<h2 class="panel-title" id="judul-lapisan">{t.layers}</h2>
							<button
								class="icon-button info-button"
								aria-label={t.layersInfo}
								title={t.layersInfo}
								aria-expanded={openInfo === 'layers'}
								aria-controls="info-lapisan"
								onclick={(event) => toggleInfo('layers', event)}
							>
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<circle cx="12" cy="12" r="9" />
									<path d="M12 11v5" />
									<path d="M12 8h.01" />
								</svg>
							</button>
						</div>
						<button class="text-button" onclick={addLayer} disabled={layers.length >= 8}>
							{t.addLayer}
						</button>
					</div>
					{#if layers.length >= 8}<p class="layer-order" role="status">{t.maxLayers}</p>{/if}
					<ul class="layer-list">
						{#each layers as layer, i (layer.id)}
							<li
								class={layer.id === selectedId ? 'selected' : ''}
								onfocusin={() => (selectedId = layer.id)}
							>
								<button
									class="layer-select"
									aria-pressed={layer.id === selectedId}
									aria-label="{t.selectLayer} {i + 1}"
									onclick={() => (selectedId = layer.id)}
								>
									{i + 1}
								</button>
								<div class="layer-main">
									<input
										class="layer-name-input"
										value={layer.name ?? ''}
										placeholder="{t.layer} {i + 1}"
										aria-label="{t.layerName} {i + 1}"
										onfocus={() => (selectedId = layer.id)}
										oninput={(event) =>
											(layer.name = (event.currentTarget as HTMLInputElement).value)}
									/>
									<small>{layer.inset ? 'inset' : 'outset'} · blur {layer.blur}px</small>
								</div>
								<label class="layer-toggle" title={t.active}>
									<input
										type="checkbox"
										bind:checked={layer.active}
										aria-label="{t.active} {i + 1}"
									/>
								</label>
								<button
									class="icon-button"
									aria-label="{t.moveUp} {i + 1}"
									onclick={() => moveLayer(layer.id, -1)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<path d="M12 19V5" /><path d="m5 12 7-7 7 7" />
									</svg>
								</button>
								<button
									class="icon-button"
									aria-label="{t.moveDown} {i + 1}"
									onclick={() => moveLayer(layer.id, 1)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
									</svg>
								</button>
								<button
									class="icon-button"
									aria-label="{t.duplicate} {i + 1}"
									disabled={layers.length >= 8}
									onclick={() => duplicateLayer(layer.id)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<rect x="9" y="9" width="12" height="12" rx="2" /><path
											d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
										/>
									</svg>
								</button>
								<button
									class="icon-button"
									aria-label="{t.deleteLayer} {i + 1}"
									disabled={layers.length <= 1}
									onclick={() => removeLayer(layer.id)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<path d="M18 6 6 18" /><path d="m6 6 12 12" />
									</svg>
								</button>
							</li>
						{/each}
					</ul>

					{#if selected}
						<div class="sliders">
							<div class="control-row">
								<Slider
									label="Offset X"
									bind:value={selected.x}
									min={-200}
									max={200}
									unit="px"
								/><input
									type="number"
									bind:value={selected.x}
									oninput={(event) =>
										clampNumber(
											event,
											-200,
											200,
											(v) => (selected.x = v),
											false,
											() => selected.x
										)}
									onchange={(event) =>
										clampNumber(
											event,
											-200,
											200,
											(v) => (selected.x = v),
											true,
											() => selected.x
										)}
									min="-200"
									max="200"
									aria-label="Offset X"
								/>
							</div>
							<div class="control-row">
								<Slider
									label="Offset Y"
									bind:value={selected.y}
									min={-200}
									max={200}
									unit="px"
								/><input
									type="number"
									bind:value={selected.y}
									oninput={(event) =>
										clampNumber(
											event,
											-200,
											200,
											(v) => (selected.y = v),
											false,
											() => selected.y
										)}
									onchange={(event) =>
										clampNumber(
											event,
											-200,
											200,
											(v) => (selected.y = v),
											true,
											() => selected.y
										)}
									min="-200"
									max="200"
									aria-label="Offset Y"
								/>
							</div>
							<div class="control-row">
								<Slider label="Blur" bind:value={selected.blur} min={0} max={200} unit="px" /><input
									type="number"
									bind:value={selected.blur}
									oninput={(event) =>
										clampNumber(
											event,
											0,
											200,
											(v) => (selected.blur = v),
											false,
											() => selected.blur
										)}
									onchange={(event) =>
										clampNumber(
											event,
											0,
											200,
											(v) => (selected.blur = v),
											true,
											() => selected.blur
										)}
									min="0"
									max="200"
									aria-label="Blur"
								/>
							</div>
							{#if selected.blur > 100}
								<p class="warning blur-warning" role="status">{t.blurWarn}</p>
							{/if}
							<div class="control-row">
								<Slider
									label="Spread"
									bind:value={selected.spread}
									min={-100}
									max={100}
									unit="px"
								/><input
									type="number"
									bind:value={selected.spread}
									oninput={(event) =>
										clampNumber(
											event,
											-100,
											100,
											(v) => (selected.spread = v),
											false,
											() => selected.spread
										)}
									onchange={(event) =>
										clampNumber(
											event,
											-100,
											100,
											(v) => (selected.spread = v),
											true,
											() => selected.spread
										)}
									min="-100"
									max="100"
									aria-label="Spread"
								/>
							</div>
							<div class="control-row">
								<Slider
									label="Opacity"
									bind:value={selected.opacity}
									min={0}
									max={100}
									unit="%"
								/><input
									type="number"
									bind:value={selected.opacity}
									oninput={(event) =>
										clampNumber(
											event,
											0,
											100,
											(v) => (selected.opacity = v),
											false,
											() => selected.opacity
										)}
									onchange={(event) =>
										clampNumber(
											event,
											0,
											100,
											(v) => (selected.opacity = v),
											true,
											() => selected.opacity
										)}
									min="0"
									max="100"
									aria-label="Opacity"
								/>
							</div>
						</div>
						<div class="color-row">
							<label for="shadow-color">{t.shadowColor}</label>
							<span class="color-field">
								<input
									id="shadow-color"
									type="color"
									bind:value={selected.color}
									oninput={syncHexFromPicker}
								/>
								<input
									class="hex-input"
									value={hexDraft}
									aria-label="HEX"
									aria-invalid={!hexValid}
									title={t.hexHint}
									spellcheck="false"
									oninput={applyHex}
									onchange={applyHex}
									onblur={settleHex}
								/>
							</span>
						</div>
						{#if hexNotice}<p class="export-issue" role="alert">{hexNotice}</p>{/if}
						<div class="check-pair">
							<label class="check-row">
								<input type="checkbox" bind:checked={selected.locked} />
								<span>{t.lock}</span>
							</label>
							<label class="check-row">
								<input type="checkbox" bind:checked={selected.inset} />
								<span><code>inset</code> — {t.insetNote}</span>
							</label>
						</div>
					{/if}
				</Panel>

				<Panel labelledby="judul-cahaya">
					<div class="panel-title-row">
						<h2 class="panel-title" id="judul-cahaya">{t.lightDirection}</h2>
						<button
							class="icon-button info-button"
							aria-label={t.lightInfo}
							title={t.lightInfo}
							aria-expanded={openInfo === 'light'}
							aria-controls="info-cahaya"
							onclick={(event) => toggleInfo('light', event)}
						>
							<svg viewBox="0 0 24 24" aria-hidden="true">
								<circle cx="12" cy="12" r="9" />
								<path d="M12 11v5" />
								<path d="M12 8h.01" />
							</svg>
						</button>
					</div>
					<div class="light-head">
						<label class="check-row">
							<input type="checkbox" checked={light.enabled} onchange={toggleLight} />
							<span>{t.lightEnabled}</span>
						</label>
						<button class="text-button" onclick={applyLight}>{t.applyLight}</button>
					</div>
					<div class="sliders">
						<div class="control-row">
							<Slider
								label={t.angle}
								bind:value={light.angle}
								min={0}
								max={359}
								unit="°"
								disabled={!light.enabled}
							/><input
								type="number"
								bind:value={light.angle}
								oninput={(event) =>
									clampNumber(
										event,
										0,
										359,
										(v) => (light.angle = v),
										false,
										() => light.angle
									)}
								onchange={(event) =>
									clampNumber(
										event,
										0,
										359,
										(v) => (light.angle = v),
										true,
										() => light.angle
									)}
								min="0"
								max="359"
								aria-label={t.angle}
								disabled={!light.enabled}
							/>
						</div>
						<div class="control-row">
							<Slider
								label={t.distance}
								bind:value={light.distance}
								min={0}
								max={200}
								unit="px"
								disabled={!light.enabled}
							/><input
								type="number"
								bind:value={light.distance}
								oninput={(event) =>
									clampNumber(
										event,
										0,
										200,
										(v) => (light.distance = v),
										false,
										() => light.distance
									)}
								onchange={(event) =>
									clampNumber(
										event,
										0,
										200,
										(v) => (light.distance = v),
										true,
										() => light.distance
									)}
								min="0"
								max="200"
								aria-label={t.distance}
								disabled={!light.enabled}
							/>
						</div>
					</div>
				</Panel>

				<Panel labelledby="judul-ekspor">
					<div class="export-bar">
						<h2 class="panel-title sr-only" id="judul-ekspor">{t.export}</h2>
						<div class="segmented export-tabs" role="group" aria-label={t.format}>
							{#each [['css', 'CSS'], ['variabel', t.variables], ['tailwind', 'Tailwind'], ['dtcg', 'DTCG']] as [value, label] (value)}
								<button
									class={exportFormat === value ? 'active' : ''}
									aria-pressed={exportFormat === value}
									onclick={() => (exportFormat = value as typeof exportFormat)}
								>
									{label}
								</button>
							{/each}
						</div>
						<Button onclick={copyExport} disabled={exportBlocked}>
							{copied ? t.copied : t.copy}
						</Button>
					</div>
					<div class="export-subbar">
						<label class="token-field" for="token-name">
							<span aria-hidden="true">Token</span>
							<input
								id="token-name"
								class="text-input"
								aria-label={t.tokenName}
								bind:value={target.name}
							/>
						</label>
						<button
							class="text-button"
							aria-expanded={showCode}
							onclick={() => (showCode = !showCode)}
						>
							{showCode ? t.hideCode : t.showCode}
						</button>
						<button class="text-button" onclick={downloadExport} disabled={exportBlocked}>
							{t.download}
						</button>
						<button class="text-button" onclick={copyLink}>
							{linkCopied ? t.linkCopied : t.copyLink}
						</button>
					</div>
					{#if exportResult.error}<p class="export-issue" role="alert">{exportResult.error}</p>{/if}
					{#each nameIssues as issue (issue)}<p class="export-issue" role="alert">{issue}</p>{/each}
					{#if showCode}
						<pre class="export-code {exportFormat === 'dtcg' ? 'export-code-dtcg' : ''}"><code
								>{exportText}</code
							></pre>
					{/if}
					<p class="export-note" aria-live="polite">
						{copied ? t.copiedNote : t.exportNote}
					</p>
				</Panel>
			</aside>
		</div>

		<section class="about" aria-labelledby="judul-tentang">
			<div class="about-copy">
				<h2 id="judul-tentang">{t.aboutTitle}</h2>
				<p class="about-body">{t.aboutBody}</p>
				<ul class="about-points">
					<li>
						<h3>{t.about1}</h3>
						<p>{t.about1Body}</p>
					</li>
					<li>
						<h3>{t.about2}</h3>
						<p>{t.about2Body}</p>
					</li>
					<li>
						<h3>{t.about3}</h3>
						<p>{t.about3Body}</p>
					</li>
				</ul>
			</div>
			<figure class="about-specimen" aria-hidden="true">
				<div class="specimen-row">
					<div class="specimen-item">
						<span class="specimen-surface specimen-xs"></span><span class="specimen-label">
							shadow-xs
						</span>
					</div>
					<div class="specimen-item">
						<span class="specimen-surface specimen-sm"></span><span class="specimen-label">
							shadow-sm
						</span>
					</div>
					<div class="specimen-item">
						<span class="specimen-surface specimen-md"></span><span class="specimen-label">
							shadow-md
						</span>
					</div>
					<div class="specimen-item">
						<span class="specimen-surface specimen-lg"></span><span class="specimen-label">
							shadow-lg
						</span>
					</div>
					<div class="specimen-item">
						<span class="specimen-surface specimen-xl"></span><span class="specimen-label">
							shadow-xl
						</span>
					</div>
				</div>
			</figure>
		</section>
	</main>

	<footer class="site-footer">
		<div class="footer-brand">
			<svg
				class="mark footer-mark"
				viewBox="0 0 28 28"
				shape-rendering="crispEdges"
				aria-hidden="true"
			>
				<rect class="mark-bg" width="28" height="28" />
				<path
					class="mark-shadow"
					fill-rule="evenodd"
					d="M7 7H19V9H21V16H17V23H7ZM12 11V19H16V11Z"
				/>
				<path class="mark-d" fill-rule="evenodd" d="M6 6H18V8H20V16H17V22H6ZM11 10V18H15V10Z" />
				<rect class="mark-square" x="18" y="17" width="5" height="5" />
			</svg>
			<div>
				<p class="footer-name">Diffusora</p>
				<p class="footer-tagline">{t.tagline}</p>
			</div>
		</div>
		<div class="footer-notes">
			<p>
				<a href="https://github.com/FaLjourney/core/blob/main/LICENSE">{t.footerLicense}</a>
				· {t.footerOutput}
			</p>
			<p>
				{t.footerPattern}
				<a href="https://valchora.vercel.app">Valchora</a>.
			</p>
		</div>
	</footer>

	{#if openInfo}
		<div
			class={['info-popover', infoPos.above && 'above']}
			id={openInfo === 'layers' ? 'info-lapisan' : 'info-cahaya'}
			role="dialog"
			aria-label={openInfo === 'layers' ? t.layersInfo : t.lightInfo}
			style="top: {infoPos.top}px; left: {infoPos.left}px; width: {infoPos.width}px"
		>
			{#if openInfo === 'layers'}
				<p>{t.layerOrder}</p>
			{:else}
				<p><strong>{t.lightEnabled}</strong></p>
				<p>{t.lightExplain}</p>
				<p><strong>{t.applyLight}</strong></p>
				<p>{t.lightApplyNote}</p>
			{/if}
		</div>
	{/if}

	{#if resetToast}
		<div class="reset-toast" role="status">
			<span>{t.resetDone}</span>
			<button class="reset-toast-undo" onclick={undo}>{t.undo}</button>
		</div>
	{/if}

	<div class="mobile-bar" title={exportBlocked ? (nameIssues[0] ?? exportResult.error ?? '') : ''}>
		<span>
			{doc.mode === 'scale' ? `${t.modeScale} · ${target.name}` : displayPresetName} ·
			{layers.filter((l) => l.active).length}
			{t.layerWord}
			{#if exportBlocked}<small class="mobile-bar-issue">
					{nameIssues[0] ?? exportResult.error}
				</small>{/if}
		</span>
		<Button onclick={copyExport} disabled={exportBlocked}>{copied ? t.copied : t.copyCss}</Button>
	</div>
</div>

<style>
	/* Pola Valchora mengikuti tema halaman aktif, termasuk pilihan manual. */
	:global(:root) {
		--pola-valchora-bg: #f1edfc;
		--pola-valchora-image: url('/pola-valchora.svg');
		--pola-valchora-label: #ffffff;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) {
			--pola-valchora-bg: #201e27;
			--pola-valchora-image: url('/pola-valchora-gelap.svg');
			--pola-valchora-label: #17171c;
		}
	}
	:global(:root[data-theme='dark']) {
		--pola-valchora-bg: #201e27;
		--pola-valchora-image: url('/pola-valchora-gelap.svg');
		--pola-valchora-label: #17171c;
	}
	.topbar {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
		align-items: end;
		justify-content: space-between;
		padding: 8px 0 20px;
	}
	.brand {
		display: flex;
		gap: 12px;
		align-items: center;
	}
	.mark {
		width: 40px;
		height: 40px;
		flex: none;
	}
	.mark-bg {
		fill: var(--color-text);
	}
	.mark-d {
		fill: var(--color-background);
	}
	.mark-shadow {
		fill: #4f46e5;
		opacity: 0.65;
	}
	.mark-square {
		fill: #3730a3;
	}
	h1 {
		margin: 0;
		font-size: 1.75rem;
		line-height: 1.1;
		letter-spacing: -0.02em;
	}
	.brand p,
	.topbar-note {
		margin: 2px 0 0;
		color: var(--color-muted);
		font-size: 0.875rem;
	}
	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 360px;
		gap: 24px;
		align-items: start;
	}
	.preview {
		position: sticky;
		top: 16px;
	}
	.preview-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		justify-content: space-between;
		margin-bottom: 12px;
	}
	.segmented {
		display: inline-flex;
		flex-wrap: wrap;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		overflow: hidden;
		background: var(--color-surface-muted);
	}
	.segmented button {
		min-height: 40px;
		padding: 0 14px;
		border: 0;
		background: transparent;
		color: var(--color-muted);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
	}
	.segmented button.active {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.segmented button:focus-visible,
	.preset:focus-visible,
	.text-button:focus-visible,
	.icon-button:focus-visible,
	.layer-name-input:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.stage {
		position: relative;
		overflow: hidden;
		display: grid;
		place-items: center;
		min-height: 440px;
		padding: 48px 32px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		transition: background-color var(--motion-ms) ease-out;
	}
	.shader-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.stage > :not(.shader-canvas) {
		position: relative;
	}
	.stage-shader {
		/* Cadangan bila WebGL tidak tersedia; canvas shader menggambar di atasnya. */
		background:
			radial-gradient(60% 80% at 72% 76%, rgb(217 89 115 / 0.55), transparent 70%),
			radial-gradient(70% 90% at 20% 15%, rgb(107 64 191 / 0.6), transparent 70%),
			linear-gradient(160deg, #141033 0%, #2b2380 55%, #171243 100%);
	}
	.stage-terang {
		background: #f4f4f6;
	}
	.stage-gelap {
		background: #101014;
	}
	.stage-indigo {
		background: #312e81;
	}
	.stage-pola {
		background: var(--pola-valchora-bg) var(--pola-valchora-image) center / cover no-repeat;
	}
	.sample-card,
	.sample-modal,
	.sample-text {
		max-width: 380px;
		padding: 28px;
		border-radius: 16px;
		background: #ffffff;
		color: #171717;
	}
	.sample-card h2,
	.sample-modal h2,
	.sample-text h2 {
		margin: 0 0 8px;
		font-size: 1.375rem;
		letter-spacing: -0.01em;
	}
	.sample-card p,
	.sample-modal p,
	.sample-text p {
		margin: 0;
		color: inherit;
		opacity: 0.72;
		line-height: 1.55;
	}
	.sample-kicker {
		margin-bottom: 10px;
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #4f46e5;
	}
	.sample-meta {
		display: block;
		margin-top: 20px;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: #737373;
	}
	.sample-button {
		min-height: 52px;
		padding: 0 28px;
		border: 0;
		border-radius: 12px;
		background: #4f46e5;
		color: #ffffff;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.sample-actions {
		display: flex;
		justify-content: flex-end;
		gap: 20px;
		margin-top: 24px;
		font-weight: 600;
	}
	.sample-actions .danger {
		color: #b91c1c;
	}
	.scale {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 16px;
		margin-top: 28px;
		padding: 28px 20px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		background: var(--color-surface-muted);
	}
	.scale figure {
		margin: 0;
		text-align: center;
	}
	.scale-box {
		height: 64px;
		border-radius: 12px;
		background: var(--color-background);
		border: 1px solid var(--color-border);
	}
	.scale figcaption {
		margin-top: 14px;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.mode-tabs {
		width: 100%;
	}
	.mode-tabs button {
		flex: 1;
		min-height: 44px;
	}
	.preset-group {
		margin: 12px 0 8px;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.radius-row {
		margin: 8px 0 4px;
	}
	.scale-box {
		display: block;
		width: 100%;
		padding: 0;
		cursor: pointer;
	}
	.level-selected .scale-box {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.scale-note {
		margin: 10px 2px 0;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.controls {
		display: grid;
		gap: 16px;
		min-width: 0;
	}
	/* Panel dari @core/ui belum border-box; tanpa ini panel melebar
	   melewati tepi kanan di lebar 360. */
	.controls > :global(section) {
		box-sizing: border-box;
		min-width: 0;
		max-width: 100%;
	}
	.tool > * {
		min-width: 0;
	}
	.layer-list li {
		flex-wrap: wrap;
	}
	.panel-title {
		margin: 0 0 14px;
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.panel-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	.text-button {
		min-height: 40px;
		padding: 6px 2px;
		border: 0;
		background: none;
		color: var(--color-accent);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
	}
	.text-button:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.preset-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}
	.preset {
		display: flex;
		gap: 12px;
		align-items: center;
		min-height: 56px;
		padding: 10px 12px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-background);
		color: var(--color-text);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		text-align: left;
		cursor: pointer;
	}
	.preset.active {
		border: 2px solid var(--color-accent);
		padding: 9px 11px;
	}
	.preset small {
		display: block;
		color: var(--color-muted);
		font-weight: 400;
	}
	.preset-swatch {
		flex: none;
		width: 30px;
		height: 30px;
		border-radius: 8px;
		background: #ffffff;
		border: 1px solid var(--color-border);
	}
	.layer-list {
		display: grid;
		gap: 8px;
		margin: 0 0 16px;
		padding: 0;
		list-style: none;
	}
	.layer-order {
		margin: 0 0 10px;
		color: var(--color-muted);
		font-size: 0.8125rem;
		line-height: 1.45;
	}
	.layer-list li {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 6px;
		align-items: center;
		padding: 8px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-background);
	}
	.layer-list li.selected {
		border: 1px solid var(--color-accent);
	}
	.layer-main {
		flex: 1 1 120px;
		min-width: 0;
	}
	.layer-name-input {
		box-sizing: border-box;
		width: 100%;
		min-height: 40px;
		padding: 0 8px;
		border: 1px solid transparent;
		border-radius: var(--radius-control);
		background: none;
		color: var(--color-text);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
	}
	.layer-name-input:hover,
	.layer-name-input:focus {
		border-color: var(--color-border-strong);
		background: var(--color-surface-muted);
	}
	.layer-main small {
		display: block;
		white-space: nowrap;
		color: var(--color-muted);
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}
	.layer-toggle {
		display: flex;
		min-width: 40px;
		min-height: 40px;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.check-row {
		display: flex;
		gap: 8px;
		align-items: center;
		font-size: 0.875rem;
		cursor: pointer;
	}
	.layer-toggle input,
	.check-row input {
		width: 18px;
		height: 18px;
		accent-color: var(--color-accent);
	}
	.icon-button {
		flex: none;
		width: 40px;
		height: 40px;
		border: 0;
		background: none;
		color: var(--color-muted);
		font-size: 1.25rem;
		cursor: pointer;
	}
	.icon-button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
	.sliders {
		display: grid;
		gap: 6px;
	}
	.control-row {
		display: grid;
		min-width: 0;
		grid-template-columns: minmax(0, 1fr) 76px;
		gap: 12px;
		align-items: end;
	}
	.control-row > * {
		min-width: 0;
	}
	.control-row input[type='number'] {
		box-sizing: border-box;
		width: 100%;
		min-height: 40px;
		margin-bottom: 8px;
		padding: 0 8px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		font-family: var(--font-mono);
		font-size: 1rem;
		text-align: right;
	}
	.color-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 10px;
		font-size: 0.875rem;
		font-weight: 500;
	}
	.color-field {
		display: inline-flex;
		gap: 10px;
		align-items: center;
	}
	.color-field input {
		width: 44px;
		height: 40px;
		padding: 2px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		cursor: pointer;
	}
	.hex-input {
		box-sizing: border-box;
		width: 108px;
		min-height: 40px;
		padding: 0 8px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}
	.hex-input[aria-invalid='true'] {
		border-color: var(--color-warning);
	}
	.check-row {
		margin-top: 14px;
		min-height: 40px;
	}
	.export-tabs {
		margin-bottom: 12px;
	}
	.export-code {
		max-height: 260px;
		overflow: auto;
		margin: 0 0 14px;
		padding: 14px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-background);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.6;
		white-space: pre-wrap;
		word-break: break-word;
	}
	.export-issue {
		margin: 8px 0 0;
		color: var(--color-danger, #b91c1c);
		font-size: 0.875rem;
	}
	.export-note {
		margin: 10px 0 0;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.about {
		max-width: 46rem;
		margin-top: 64px;
	}
	.about h2 {
		font-size: 1.5rem;
		letter-spacing: -0.01em;
	}
	.about p {
		color: var(--color-muted);
		line-height: 1.6;
	}
	footer {
		margin-top: 56px;
		padding: 20px 0 8px;
		border-top: 1px solid var(--color-border);
		color: var(--color-muted);
		font-size: 0.8125rem;
	}
	footer p {
		margin: 4px 0;
	}
	.mobile-bar {
		display: none;
	}
	.topbar-actions {
		display: flex;
		gap: 16px;
		align-items: center;
		flex-wrap: wrap;
	}
	.lang-switch {
		display: inline-flex;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		overflow: hidden;
	}
	.lang-switch a {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		padding: 8px 12px;
		color: var(--color-muted);
		font-size: 0.875rem;
		font-weight: 600;
		text-decoration: none;
	}
	.lang-switch a.active {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.notice {
		padding: 12px 16px;
		border: 1px solid var(--color-warning);
		border-radius: var(--radius-control);
		font-size: 0.875rem;
	}
	.saved-note {
		margin: 0 0 16px;
		color: var(--color-muted);
		font-size: 0.8125rem;
	}
	.scale-head {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 20px;
		align-items: center;
		margin-top: 20px;
		font-size: 0.875rem;
		font-weight: 500;
	}
	.scale-head select {
		min-height: 40px;
		padding: 0 8px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		font: inherit;
	}
	.scale figcaption input {
		width: 100%;
		min-height: 36px;
		border: 0;
		background: transparent;
		color: var(--color-muted);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		text-align: center;
	}
	.warning {
		margin: 10px 0 0;
		padding: 10px 14px;
		border-left: 3px solid var(--color-warning);
		background: var(--color-surface-muted);
		font-size: 0.875rem;
		line-height: 1.5;
	}
	.text-input {
		min-height: 40px;
		padding: 0 10px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		font-family: var(--font-mono);
		font-size: 1rem;
	}
	.export-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 16px;
		align-items: center;
	}
	@media (max-width: 1023px) {
		.preview-bar {
			flex-direction: column;
		}
		.preview-bar .segmented {
			display: flex;
			width: 100%;
		}
		.preview-bar .segmented button {
			flex: 1;
			min-height: 44px;
			line-height: 1.15;
			padding: 0 4px;
			font-size: 0.8125rem;
		}
		.tool {
			grid-template-columns: 1fr;
		}
		.preview {
			position: static;
		}
		.stage {
			min-height: 360px;
			padding: 36px 20px;
		}
		.mobile-bar {
			position: sticky;
			bottom: 0;
			display: flex;
			gap: 16px;
			align-items: center;
			justify-content: space-between;
			margin: 24px -16px 0;
			padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
			border-top: 1px solid var(--color-border);
			background: var(--color-background);
			font-size: 0.875rem;
			font-weight: 500;
		}
	}
	@media (max-width: 560px) {
		.scale {
			gap: 8px;
			padding: 20px 12px 4px;
		}
		.scale-box {
			height: 48px;
		}
		.scale figcaption input {
			font-size: 0.625rem;
			letter-spacing: -0.04em;
			padding: 0;
		}
		.topbar-note {
			display: none;
		}
	}

	/* Rombakan studio: panggung dominan, kontrol satu kolom tenang tanpa kotak panel. */
	.topbar {
		align-items: center;
		padding: 4px 0 16px;
		border-bottom: 1px solid var(--color-border);
	}
	.mark {
		width: 34px;
		height: 34px;
	}
	h1 {
		font-size: 1.375rem;
		font-weight: 800;
		letter-spacing: -0.03em;
	}
	.brand p {
		display: inline;
		margin-left: 10px;
	}
	.saved-note {
		margin: 12px 0 20px;
		font-size: 0.8125rem;
	}
	.tool {
		grid-template-columns: minmax(0, 1.5fr) minmax(340px, 420px);
		gap: 48px;
	}
	.preview {
		top: 24px;
	}
	.preview-bar {
		align-items: end;
		margin-bottom: 14px;
	}
	.segmented {
		border: 0;
		border-radius: 0;
		background: none;
		gap: 2px;
	}
	.segmented button {
		min-height: 40px;
		padding: 0 10px;
		border-bottom: 2px solid transparent;
		font-weight: 600;
	}
	.segmented button.active {
		background: none;
		color: var(--color-text);
		border-bottom-color: var(--color-accent);
	}
	.stage {
		min-height: 560px;
		padding: 64px 40px;
		border: 0;
		border-radius: 24px;
	}
	.sample-card,
	.sample-modal,
	.sample-text {
		max-width: 440px;
		padding: 40px;
	}
	.sample-card h2,
	.sample-modal h2,
	.sample-text h2 {
		font-size: 1.875rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.scale {
		gap: 20px;
		margin-top: 36px;
		padding: 8px 4px 0;
		border: 0;
		background: none;
	}
	.scale-box {
		height: 92px;
		border-radius: 16px;
	}
	.controls {
		gap: 0;
	}
	.controls > :global(section) {
		padding: 28px 0;
		border: 0;
		border-top: 1px solid var(--color-border);
		border-radius: 0;
		background: none;
	}
	.controls > :global(section:first-child) {
		padding-top: 4px;
		border-top: 0;
	}
	.panel-title {
		margin-bottom: 18px;
		font-size: 1.125rem;
		font-weight: 800;
		letter-spacing: -0.01em;
		text-transform: none;
	}
	.mode-tabs button {
		min-height: 48px;
		font-size: 1rem;
	}
	.preset {
		min-height: 64px;
		border-radius: 14px;
	}
	.preset-swatch {
		width: 38px;
		height: 38px;
		border-radius: 10px;
	}
	.layer-list li {
		border-radius: 14px;
		padding: 10px 12px;
	}
	.export-code {
		max-height: 300px;
		padding: 18px;
		border: 0;
		border-radius: 16px;
		background: #171243;
		color: #e0e7ff;
	}
	.about {
		margin-top: 88px;
	}
	.about h2 {
		font-size: 2rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	@media (max-width: 1023px) {
		.tool {
			grid-template-columns: 1fr;
			gap: 8px;
		}
		.stage {
			min-height: 420px;
			padding: 48px 24px;
		}
		.preview-bar .segmented {
			border-bottom: 1px solid var(--color-border);
		}
	}
	@media (max-width: 560px) {
		.stage {
			min-height: 380px;
			border-radius: 20px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 28px;
		}
		.scale {
			gap: 10px;
		}
		.scale-box {
			height: 64px;
		}
		.brand p {
			display: none;
		}
	}

	/* Studio berani: masthead display, bidang indigo, panggung raksasa.
	   Keberanian dari skala dan bidang warna subjeknya: bayangan, elevasi, senja indigo. */
	.topbar {
		align-items: end;
		padding: 16px 0 28px;
		border-bottom: 3px solid var(--color-text);
	}
	.brand {
		gap: 20px;
		align-items: end;
	}
	.mark {
		width: 72px;
		height: 72px;
	}
	h1 {
		font-size: clamp(3rem, 7vw, 5.25rem);
		font-weight: 800;
		line-height: 0.92;
		letter-spacing: -0.04em;
	}
	.brand p {
		display: block;
		margin: 10px 0 4px;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--color-accent);
	}
	.saved-note {
		max-width: 62ch;
		margin: 20px 0 36px;
		font-size: 0.9375rem;
		line-height: 1.6;
	}
	.tool {
		grid-template-columns: minmax(0, 1.65fr) minmax(350px, 400px);
		gap: 56px;
	}
	.preview {
		margin-top: 28px;
	}
	.preview-bar .segmented button {
		min-height: 44px;
		padding: 0 12px;
		font-size: 1rem;
		font-weight: 700;
	}
	.stage {
		min-height: 66vh;
		padding: 72px 48px;
		border-radius: 32px;
	}
	.sample-card,
	.sample-modal,
	.sample-text {
		max-width: 520px;
		padding: 52px;
	}
	.sample-card h2,
	.sample-modal h2,
	.sample-text h2 {
		font-size: 2.5rem;
		line-height: 1.05;
		letter-spacing: -0.03em;
	}
	.sample-card p,
	.sample-modal p,
	.sample-text p {
		font-size: 1.0625rem;
	}
	.sample-button {
		min-height: 64px;
		padding: 0 40px;
		font-size: 1.125rem;
		font-weight: 700;
	}
	.scale {
		gap: 24px;
		margin-top: 48px;
	}
	.level-index {
		display: block;
		margin-bottom: 12px;
		font-family: var(--font-mono);
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--color-muted);
		text-align: left;
	}
	.level-selected .level-index {
		color: var(--color-accent);
	}
	.scale-box {
		height: 144px;
		border-radius: 20px;
	}
	.scale figcaption input {
		min-height: 40px;
		font-size: 0.9375rem;
		font-weight: 700;
		color: var(--color-text);
		text-align: left;
	}
	.controls > :global(section) {
		padding: 40px 0;
	}
	.controls > :global(section:first-child) {
		padding: 32px;
		border-radius: 28px;
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.controls > :global(section:first-child .panel-title) {
		color: var(--color-on-accent);
	}
	.controls > :global(section:first-child .layer-order),
	.controls > :global(section:first-child .layer-order code) {
		color: var(--color-on-accent);
	}
	.controls > :global(section:first-child .text-button) {
		color: var(--color-on-accent);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.panel-title {
		margin-bottom: 24px;
		font-size: 1.875rem;
		font-weight: 800;
		letter-spacing: -0.03em;
	}
	.mode-tabs {
		gap: 8px;
	}
	.mode-tabs button {
		min-height: 64px;
		border: 2px solid color-mix(in srgb, var(--color-on-accent) 55%, transparent);
		border-radius: 16px;
		color: var(--color-on-accent);
		font-size: 1.375rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.mode-tabs button.active {
		border-color: var(--color-on-accent);
		background: var(--color-on-accent);
		color: var(--color-accent);
	}
	.preset {
		min-height: 76px;
		padding: 14px 16px;
		font-size: 1rem;
		font-weight: 700;
	}
	.preset.active {
		padding: 13px 15px;
		background: color-mix(in srgb, var(--color-accent) 10%, var(--color-background));
	}
	.preset-swatch {
		width: 46px;
		height: 46px;
		border-radius: 12px;
	}
	.export-code {
		max-height: 340px;
		padding: 24px;
		border-radius: 20px;
		font-size: 0.9375rem;
	}
	.about {
		max-width: 54rem;
		margin-top: 120px;
	}
	.about h2 {
		font-size: clamp(2.25rem, 5vw, 3.5rem);
		line-height: 1.02;
		letter-spacing: -0.03em;
	}
	footer {
		margin-top: 88px;
		padding: 36px 32px;
		border: 0;
		border-radius: 24px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-family: var(--font-mono);
	}
	@media (max-width: 1023px) {
		.tool {
			grid-template-columns: 1fr;
			gap: 16px;
		}
		.preview {
			margin-top: 0;
		}
		.stage {
			min-height: 56vh;
			padding: 56px 28px;
		}
		.controls > :global(section:first-child) {
			margin-top: 32px;
		}
	}
	@media (max-width: 560px) {
		.mark {
			width: 52px;
			height: 52px;
		}
		h1 {
			font-size: 2.75rem;
		}
		.brand p {
			display: block;
			font-size: 0.6875rem;
		}
		.stage {
			min-height: 52vh;
			padding: 44px 20px;
			border-radius: 24px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 32px 28px;
		}
		.sample-card h2,
		.sample-modal h2,
		.sample-text h2 {
			font-size: 2rem;
		}
		.scale {
			gap: 10px;
		}
		.level-index {
			font-size: 1rem;
		}
		.scale-box {
			height: 84px;
			border-radius: 14px;
		}
		.scale figcaption input {
			font-size: 0.625rem;
		}
		.controls > :global(section:first-child) {
			padding: 24px 20px;
			border-radius: 24px;
		}
		.mode-tabs button {
			font-size: 1.125rem;
		}
		.panel-title {
			font-size: 1.5rem;
		}
	}

	/* Desktop satu layar: alat persis 100dvh, kontrol bergulir di panelnya
	   sendiri, penjelasan dan footer di bawah lipatan. */
	@media (min-width: 1024px) {
		:global(main) {
			display: flex;
			flex-direction: column;
			box-sizing: border-box;
			padding: 16px 24px 0;
		}
		.topbar {
			flex: none;
			padding: 0 0 12px;
		}
		.mark {
			width: 48px;
			height: 48px;
		}
		.brand {
			gap: 14px;
		}
		h1 {
			font-size: 2.75rem;
		}
		.brand p {
			margin: 4px 0 0;
			font-size: 0.6875rem;
		}
		.saved-note {
			flex: none;
			max-width: none;
			margin: 10px 0 12px;
			font-size: 0.8125rem;
			line-height: 1.4;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.tool {
			flex: none;
			height: calc(100dvh - 150px);
			min-height: 0;
			gap: 40px;
			align-items: stretch;
		}
		.preview {
			position: static;
			display: flex;
			flex-direction: column;
			min-height: 0;
			margin-top: 0;
		}
		.preview-bar {
			flex: none;
			margin-bottom: 8px;
		}
		.stage {
			flex: 1;
			min-height: 0;
			padding: 32px 40px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 36px;
		}
		.sample-card h2,
		.sample-modal h2,
		.sample-text h2 {
			font-size: 2rem;
		}
		.scale-head {
			flex: none;
			margin-top: 12px;
		}
		.radius-row {
			flex: none;
		}
		.scale {
			flex: none;
			gap: 16px;
			margin-top: 10px;
		}
		.level-index {
			margin-bottom: 4px;
			font-size: 1rem;
		}
		.scale-box {
			height: 68px;
			border-radius: 14px;
		}
		.scale figcaption input {
			min-height: 32px;
			font-size: 0.8125rem;
		}
		.scale-note {
			flex: none;
			margin: 4px 2px 0;
			font-size: 0.75rem;
		}
		.controls {
			min-height: 0;
			overflow-y: auto;
			overscroll-behavior: contain;
			scrollbar-width: thin;
			scrollbar-color: var(--color-border-strong) transparent;
			padding-right: 12px;
		}
		.controls > :global(section) {
			padding: 24px 0;
		}
		.controls > :global(section:first-child) {
			padding: 24px;
		}
		.panel-title {
			margin-bottom: 16px;
			font-size: 1.5rem;
		}
		.mode-tabs button {
			min-height: 52px;
			font-size: 1.125rem;
		}
		.about {
			margin-top: 72px;
		}
	}

	/* Satu baris alat di atas panggung: komponen kiri, latar sebagai swatch kanan. */
	.preview-bar {
		flex-wrap: nowrap;
		align-items: center;
		gap: 24px;
	}
	.bg-picker {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-left: auto;
	}
	.bg-picker-label {
		margin-right: 4px;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--color-muted);
	}
	.bg-swatch {
		position: relative;
		width: 40px;
		height: 40px;
		flex: none;
		border: 1px solid var(--color-border-strong);
		border-radius: 10px;
		cursor: pointer;
		padding: 0;
	}
	.bg-swatch-terang {
		background: #f4f4f6;
	}
	.bg-swatch-gelap {
		background: #17171c;
	}
	.bg-swatch-indigo {
		background: #312e81;
	}
	.bg-swatch-pola {
		background: var(--pola-valchora-bg) var(--pola-valchora-image) center / cover no-repeat;
	}
	.bg-swatch-shader {
		background: linear-gradient(135deg, #818cf8, #4f46e5 55%, #171243);
	}
	.bg-swatch.active {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.bg-swatch:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 3px;
	}
	.bg-swatch-name {
		display: none;
	}
	@media (max-width: 1023px) {
		.preview-bar {
			flex-direction: column;
			align-items: stretch;
			gap: 10px;
		}
		.bg-picker {
			margin-left: 0;
			justify-content: space-between;
		}
		.bg-picker-label {
			display: none;
		}
		.bg-swatch {
			flex: 1;
			height: 44px;
		}
		.bg-swatch-name {
			display: block;
			position: absolute;
			inset-inline: 0;
			bottom: 3px;
			font-size: 0.5rem;
			font-weight: 700;
			letter-spacing: 0;
			white-space: nowrap;
			overflow: hidden;
			text-transform: uppercase;
			color: #fff;
			text-shadow: 0 1px 2px rgb(0 0 0 / 0.55);
			pointer-events: none;
		}
		.bg-swatch-terang .bg-swatch-name,
		.bg-swatch-khusus .bg-swatch-name {
			color: #3f3f46;
			text-shadow: none;
		}
		.bg-swatch-pola .bg-swatch-name {
			color: var(--pola-valchora-label);
		}
	}

	/* Navbar profesional: grup ikon berbingkai, bukan deret teks. */
	.topbar-actions {
		gap: 10px;
		flex-wrap: nowrap;
	}
	.nav-group {
		display: inline-flex;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
		background: var(--color-surface);
	}
	.nav-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--color-muted);
		cursor: pointer;
		transition:
			background-color var(--motion-ms) ease-out,
			color var(--motion-ms) ease-out;
	}
	.nav-icon + .nav-icon {
		border-left: 1px solid var(--color-border);
	}
	.nav-icon svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.nav-icon:hover:not(:disabled):not(.active) {
		background: var(--color-surface-muted);
		color: var(--color-text);
	}
	.nav-icon:active:not(:disabled) {
		transform: translateY(1px);
	}
	.nav-icon.active {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.nav-icon:disabled {
		color: color-mix(in srgb, var(--color-muted) 55%, transparent);
		cursor: not-allowed;
	}
	.nav-icon:focus-visible,
	.lang-switch a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: -2px;
	}
	.lang-switch {
		border-color: var(--color-border-strong);
		background: var(--color-surface);
	}
	.lang-switch a {
		box-sizing: border-box;
		justify-content: center;
		min-width: 44px;
		height: 40px;
		padding: 0 12px;
	}
	.lang-switch a + a {
		border-left: 1px solid var(--color-border);
	}
	.lang-switch a:hover:not(.active) {
		background: var(--color-surface-muted);
		color: var(--color-text);
	}
	@media (max-width: 560px) {
		.topbar {
			align-items: center;
			row-gap: 14px;
		}
		.brand {
			gap: 12px;
		}
		.mark {
			width: 40px;
			height: 40px;
		}
		h1 {
			font-size: 2rem;
		}
		.brand p {
			margin-top: 4px;
			font-size: 0.5625rem;
		}
		.topbar-actions {
			display: contents;
		}
		.brand {
			order: 1;
		}
		.lang-switch {
			order: 2;
			margin-left: auto;
		}
		.nav-group:first-child {
			order: 3;
		}
		.nav-theme {
			order: 4;
			margin-left: auto;
		}
	}
	@media (max-width: 380px) {
		h1 {
			font-size: 1.75rem;
		}
		.brand p {
			display: none;
		}
	}

	/* Panel kanan padat: densitas alat studio, target sentuh tetap >=40px. */
	.controls > :global(section) {
		padding: 14px 0;
	}
	.controls > :global(section:first-child) {
		padding: 16px;
		border-radius: 20px;
	}
	.panel-title {
		margin-bottom: 10px;
		font-size: 1.125rem;
	}
	.mode-tabs button {
		min-height: 44px;
		border-radius: 12px;
		font-size: 1rem;
	}
	.preset-group {
		margin: 10px 0 6px;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.preset-grid {
		gap: 8px;
	}
	.preset {
		gap: 10px;
		min-height: 48px;
		padding: 8px 10px;
		border-radius: 12px;
		font-size: 0.875rem;
	}
	.preset.active {
		padding: 7px 9px;
	}
	/* Nama grup sudah jadi judul di atas grid; baris kecilnya pengulangan. */
	.preset small {
		display: none;
	}
	.preset-swatch {
		width: 30px;
		height: 30px;
		border-radius: 8px;
	}
	.layer-order {
		margin-bottom: 8px;
	}
	.layer-list {
		gap: 6px;
		margin-bottom: 10px;
	}
	.layer-list li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) repeat(5, 40px);
		gap: 0 2px;
		padding: 4px 6px 6px 10px;
		border-radius: 12px;
	}
	.layer-main {
		display: contents;
	}
	.layer-main small {
		grid-column: 1 / -1;
		grid-row: 2;
		padding-left: 8px;
		font-size: 0.6875rem;
		line-height: 1.3;
	}
	.sliders {
		gap: 2px;
	}
	.control-row {
		grid-template-columns: minmax(0, 1fr) 68px;
		gap: 8px;
		align-items: center;
	}
	.control-row input[type='number'] {
		margin-bottom: 0;
		font-size: 0.9375rem;
	}
	/* Slider sebaris: label kiri, rel tengah, angka kanan.
	   Output bawaan Slider disembunyikan karena kotak angka sudah menampilkannya. */
	.controls :global(div.row) {
		grid-template-columns: 64px minmax(0, 1fr);
		gap: 0 8px;
	}
	.controls :global(div.row > label) {
		font-size: 0.8125rem;
		white-space: nowrap;
	}
	.controls :global(div.row > output) {
		display: none;
	}
	.controls :global(div.row > input) {
		grid-column: 2;
	}
	.color-row {
		margin-top: 6px;
	}
	.check-pair,
	.light-head {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		align-items: center;
		justify-content: space-between;
	}
	.check-row {
		margin-top: 4px;
	}
	.light-head .check-row {
		margin-top: 0;
	}
	.export-tabs {
		margin-bottom: 8px;
	}
	.export-tabs button {
		min-height: 40px;
		padding: 0 8px;
		font-size: 0.875rem;
	}
	.export-code {
		max-height: 220px;
		margin: 10px 0;
		padding: 12px 14px;
		border-radius: 14px;
		font-size: 0.8125rem;
		line-height: 1.55;
	}
	.export-actions {
		gap: 4px 12px;
	}
	.export-actions :global(button) {
		min-height: 40px;
		padding: 0 16px;
	}
	.export-note {
		margin-top: 6px;
	}
	@media (max-width: 560px) {
		.controls > :global(section:first-child) {
			padding: 16px;
			border-radius: 20px;
		}
		.panel-title {
			font-size: 1.125rem;
		}
		.controls :global(div.row) {
			grid-template-columns: 60px minmax(0, 1fr);
		}
		.control-row {
			grid-template-columns: minmax(0, 1fr) 64px;
		}
	}

	/* Panel Mode disamakan dengan baris tab di atas pratinjau: satu baris
	   bidang indigo setinggi 40px, judul dan tab sebaris. Info level mode
	   Skala di baris terpisah di bawahnya supaya tinggi baris ini tetap. */
	.controls > :global(section:first-child) {
		display: flex;
		align-items: stretch;
		gap: 12px;
		height: 40px;
		padding: 0 0 0 16px;
		border-radius: 12px;
		overflow: hidden;
	}
	.controls > :global(section:first-child .panel-title) {
		display: flex;
		align-items: center;
		margin: 0;
		font-size: 1rem;
	}
	.mode-tabs {
		width: auto;
		margin-left: auto;
		gap: 0;
	}
	.mode-tabs button {
		min-height: 40px;
		height: 40px;
		padding: 0 18px;
		border: 0;
		border-left: 1px solid color-mix(in srgb, var(--color-on-accent) 35%, transparent);
		border-radius: 0;
		font-size: 0.9375rem;
	}
	.mode-tabs button:focus-visible {
		outline-offset: -2px;
	}
	.preview-bar .segmented button {
		height: 40px;
		min-height: 40px;
	}
	.mode-extra {
		padding: 10px 2px 0;
	}
	.mode-extra .layer-order {
		margin-bottom: 0;
	}
	.mode-extra .text-button {
		color: var(--color-accent);
	}

	/* Tinggi grup navbar disamakan dengan logo: ponsel logo 40px, grup 40px;
	   desktop logo 48px, grup 48px. Bingkai grup dihitung di dalam tinggi. */
	.nav-group,
	.lang-switch {
		box-sizing: border-box;
		height: 40px;
	}
	.nav-icon,
	.lang-switch a {
		height: 100%;
	}
	@media (min-width: 1024px) {
		.nav-group,
		.lang-switch {
			height: 48px;
		}
	}

	/* Tinggi blok nama persis sama dengan logo, sejajar atas-bawah. */
	.brand > div {
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	@media (max-width: 560px) {
		.brand {
			align-items: center;
		}
		.brand > div {
			height: 40px;
		}
		h1 {
			font-size: 1.625rem;
			line-height: 26px;
		}
		.brand p {
			display: block;
			margin: 3px 0 0;
			font-size: 0.5625rem;
			line-height: 11px;
		}
	}
	@media (min-width: 1024px) {
		.brand {
			align-items: center;
		}
		.brand > div {
			height: 48px;
		}
		h1 {
			font-size: 2rem;
			line-height: 32px;
		}
		.brand p {
			margin: 3px 0 0;
			line-height: 13px;
		}
	}

	/* Ponsel fisik Naufal: lebar CSS-nya di atas 560, jadi aturan ponsel
	   diperluas sampai 767. Panggung ringkas, navbar menyebar, brand
	   persis setinggi logo. */
	@media (max-width: 767px) {
		.topbar {
			align-items: center;
			row-gap: 14px;
			padding-bottom: 16px;
		}
		.brand {
			order: 1;
			flex: 1 1 55%;
			gap: 12px;
			align-items: center;
		}
		.mark {
			width: 40px;
			height: 40px;
		}
		.brand > div {
			height: 40px;
		}
		h1 {
			font-size: 1.625rem;
			line-height: 26px;
		}
		.brand p {
			display: block;
			margin: 3px 0 0;
			font-size: 0.5625rem;
			line-height: 11px;
		}
		.topbar-actions {
			display: contents;
		}
		.lang-switch {
			order: 2;
			margin-left: auto;
		}
		.nav-group:first-child {
			order: 3;
		}
		.nav-theme {
			order: 4;
			margin-left: auto;
		}
		.saved-note {
			margin: 14px 0 20px;
		}
		.stage {
			min-height: 340px;
			padding: 20px;
			border-radius: 24px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 24px;
		}
		.sample-card h2,
		.sample-modal h2,
		.sample-text h2 {
			font-size: 1.625rem;
		}
	}

	/* Ponsel hening: skala elevasi pendek, jarak seksi wajar, about satu
	   kolom, footer ringkas. Desktop tidak disentuh blok ini. */
	@media (max-width: 767px) {
		.topbar {
			row-gap: 10px;
			padding-bottom: 12px;
		}
		.saved-note {
			margin: 12px 0 16px;
			font-size: 0.875rem;
			line-height: 1.5;
		}
		.tool {
			gap: 0;
		}
		.preview-bar {
			gap: 8px;
			margin-bottom: 10px;
		}
		.stage {
			min-height: 320px;
			padding: 16px;
			border-radius: 20px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 20px;
		}
		.sample-card h2,
		.sample-modal h2,
		.sample-text h2 {
			font-size: 1.375rem;
			line-height: 1.15;
		}
		.sample-card p,
		.sample-modal p,
		.sample-text p {
			font-size: 0.9375rem;
			line-height: 1.5;
		}
		.sample-kicker {
			margin-bottom: 6px;
			font-size: 0.75rem;
		}
		.sample-meta {
			margin-top: 14px;
			font-size: 0.75rem;
		}
		.scale-head {
			gap: 8px 12px;
			margin-top: 14px;
			font-size: 0.8125rem;
		}
		.radius-row {
			margin: 4px 0 0;
		}
		.scale {
			gap: 8px;
			margin-top: 14px;
			padding: 0;
		}
		.level-index {
			margin-bottom: 4px;
			font-size: 0.75rem;
			line-height: 1.2;
		}
		.scale-box {
			height: 44px;
			border-radius: 10px;
		}
		.scale figcaption {
			margin-top: 4px;
		}
		.scale figcaption input {
			min-height: 40px;
			padding: 0;
			font-size: 0.6875rem;
			letter-spacing: -0.02em;
		}
		.warning {
			margin-top: 8px;
			padding: 10px 12px;
			font-size: 0.8125rem;
		}
		.scale-note {
			margin: 6px 0 0;
			font-size: 0.75rem;
			line-height: 1.45;
		}
		.controls > :global(section) {
			padding: 16px 0;
		}
		.controls > :global(section:first-child) {
			margin-top: 18px;
			padding: 0 0 0 14px;
		}
		.panel-title {
			margin-bottom: 8px;
			font-size: 1rem;
			letter-spacing: -0.01em;
		}
		.preset-group {
			margin: 8px 0 6px;
		}
		.preset {
			gap: 8px;
			min-height: 44px;
			padding: 6px 8px;
			border-radius: 10px;
			font-size: 0.8125rem;
		}
		.preset.active {
			padding: 5px 7px;
		}
		.preset-swatch {
			width: 26px;
			height: 26px;
			border-radius: 7px;
		}
		.layer-order {
			margin-bottom: 8px;
			font-size: 0.8125rem;
			line-height: 1.45;
		}
		.layer-list {
			margin-bottom: 8px;
		}
		.layer-list li {
			padding: 2px 4px 4px 8px;
			border-radius: 10px;
		}
		.sliders {
			gap: 0;
		}
		.check-row {
			font-size: 0.8125rem;
		}
		.export-code {
			max-height: 180px;
			margin: 8px 0;
			padding: 12px;
			border-radius: 12px;
			font-size: 0.75rem;
			line-height: 1.5;
		}
		.about {
			margin-top: 40px;
		}
		.about h2 {
			margin: 0 0 10px;
			font-size: 1.5rem;
			line-height: 1.15;
			letter-spacing: -0.02em;
		}
		.about p {
			margin: 0;
			font-size: 0.9375rem;
			line-height: 1.55;
		}
		footer {
			margin-top: 36px;
			padding: 14px 0 18px;
			border-top: 1px solid var(--color-border);
			border-radius: 0;
			background: none;
			color: var(--color-muted);
			font-family: inherit;
			font-size: 0.75rem;
			line-height: 1.45;
		}
		footer p {
			margin: 2px 0;
		}
		.nav-group,
		.lang-switch {
			height: auto;
		}
		.nav-icon,
		.lang-switch a {
			min-height: 40px;
		}
		.mobile-bar {
			margin-top: 16px;
			padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
			font-size: 0.8125rem;
		}
		.mobile-bar :global(button) {
			min-height: 40px;
		}
	}
	@media (max-width: 420px) {
		.scale {
			gap: 6px;
		}
		.scale figcaption input {
			font-size: 0.625rem;
		}
		.check-pair {
			flex-direction: column;
			align-items: flex-start;
			gap: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stage {
			transition: none;
		}
	}
	/* --- Perbaikan audit 2026-12-20 --- */
	/* 5+4: Mode seperti tema/bahasa, label teks biasa, fokus terlihat. */
	.controls > :global(section:first-child) {
		background: transparent;
		color: var(--color-text);
		border: 0;
		height: 44px;
		padding: 0;
		overflow: visible;
	}
	.controls > :global(section:first-child .panel-title) {
		color: var(--color-text);
	}
	.mode-tabs {
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
		background: var(--color-surface);
	}
	.mode-tabs button {
		height: 44px;
		min-height: 44px;
		background: transparent;
		color: var(--color-muted);
	}
	.mode-tabs button.active {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.mode-tabs button:focus-visible,
	.nav-icon:focus-visible,
	.lang-switch a:focus-visible,
	.segmented button:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: -3px;
	}
	.mode-tabs button.active:focus-visible,
	.nav-icon.active:focus-visible,
	.lang-switch a.active:focus-visible,
	.segmented button.active:focus-visible {
		outline-color: var(--color-on-accent);
	}

	/* 6: skala dan swatch preset di atas latar pratinjau terpilih. */
	.scale {
		padding: 14px;
		border-radius: 16px;
	}
	.scale figcaption,
	.scale figcaption input,
	.scale .level-index,
	.scale .level-selected .level-index {
		color: inherit;
	}
	.preset-swatch {
		position: relative;
		width: 44px;
		height: 44px;
		border-radius: 10px;
		overflow: visible;
	}
	.preset-swatch::after {
		content: '';
		position: absolute;
		inset: 10px;
		border-radius: 6px;
		background: var(--preset-surface, #ffffff);
		box-shadow: var(--preset-shadow, none);
	}

	/* 9: field HEX utuh. 11: catatan privasi turun baris. */
	.hex-input {
		width: 88px;
		min-width: 88px;
	}
	.saved-note {
		white-space: normal;
		overflow: visible;
		text-overflow: clip;
	}

	/* Target sentuh 44px, checkbox visual lebih besar. */
	.segmented button,
	.preview-bar .segmented button,
	.text-button,
	.export-actions :global(button),
	.mobile-bar :global(button) {
		min-height: 44px;
	}
	.preview-bar .segmented button {
		height: 44px;
	}
	.bg-swatch {
		width: 44px;
		height: 44px;
	}
	.icon-button {
		width: 44px;
		height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--color-muted);
	}
	.icon-button svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.layer-toggle,
	.check-row {
		min-width: 44px;
		min-height: 44px;
	}
	.layer-toggle input,
	.check-row input {
		width: 22px;
		height: 22px;
		flex: none;
	}
	.layer-name-input {
		min-height: 44px;
		border-color: var(--color-border-strong);
		background: var(--color-surface-muted);
	}
	.layer-name-input::placeholder {
		color: var(--color-text);
		opacity: 0.72;
	}
	.blur-warning {
		margin: 2px 0 8px;
	}
	.preview-bar {
		gap: 16px;
	}
	.preview-bar .segmented {
		flex-wrap: nowrap;
	}
	.preview-bar .segmented button {
		padding: 0 10px;
		white-space: nowrap;
	}
	.bg-picker-label {
		white-space: nowrap;
	}
	.export-code {
		tab-size: 2;
		white-space: pre;
		overflow: auto;
	}
	footer {
		margin-top: 48px;
		padding: 16px 0 20px;
		border-top: 1px solid var(--color-border);
		border-radius: 0;
		background: none;
		color: var(--color-muted);
		font-family: inherit;
		font-size: 0.8125rem;
		line-height: 1.5;
	}
	footer p {
		margin: 2px 0;
	}
	footer a {
		color: var(--color-accent);
	}

	/* 1: layar desktop pendek, kunci tinggi dilepas, stage minimal 320px. */
	@media (min-width: 1024px) and (max-height: 780px) {
		.tool {
			height: auto;
		}
		.stage {
			flex: none;
			min-height: 320px;
			height: 320px;
			padding: 24px 32px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 24px;
		}
		.controls {
			overflow-y: visible;
		}
	}

	/* 8: Ekspor sticky di dasar panel kanan desktop. */
	@media (min-width: 1024px) {
		.controls > :global(section:last-child) {
			position: sticky;
			bottom: 0;
			z-index: 5;
			background: var(--color-background);
			border-top: 1px solid var(--color-border);
			padding: 14px 0 10px;
		}
		.controls > :global(section:last-child .export-code) {
			max-height: 120px;
		}
	}

	/* 2+12: ponsel/tablet stage sticky ringkas, teks terbaca, input 16px. */
	@media (max-width: 1023px) {
		.preview {
			display: contents;
		}
		.stage {
			position: sticky;
			top: 8px;
			z-index: 30;
			box-sizing: border-box;
			height: 240px;
			min-height: 0;
			max-height: 240px;
			padding: 14px;
			border-radius: 20px;
		}
		.sample-card,
		.sample-modal,
		.sample-text {
			padding: 16px 18px;
		}
		.sample-card h2,
		.sample-modal h2,
		.sample-text h2 {
			font-size: 1.25rem;
			line-height: 1.15;
		}
		.sample-card p,
		.sample-modal p,
		.sample-text p {
			font-size: 0.875rem;
			line-height: 1.4;
		}
		.sample-kicker,
		.sample-meta {
			display: none;
		}
		.sample-button {
			margin-top: 0;
		}
		.mobile-bar {
			z-index: 40;
		}
	}
	@media (max-width: 767px) {
		.mark {
			width: 44px;
			height: 44px;
		}
		.brand > div {
			height: 44px;
		}
		.brand p {
			font-size: 0.75rem;
			line-height: 14px;
		}
		.bg-swatch-name {
			font-size: 0.6875rem;
		}
		input,
		select,
		.layer-name-input,
		.hex-input,
		.scale figcaption input {
			font-size: 16px;
		}
		.nav-group,
		.lang-switch {
			height: 44px;
		}
	}

	.layer-select {
		flex: none;
		width: 44px;
		height: 44px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-muted);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		cursor: pointer;
	}
	.layer-select[aria-pressed='true'] {
		border-color: var(--color-accent);
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.layer-select:focus-visible {
		outline: 2px solid var(--color-text);
		outline-offset: 2px;
	}
	.mobile-bar-issue {
		display: block;
		color: var(--color-danger, #b91c1c);
		font-size: 0.75rem;
	}
	@media (max-width: 767px) {
		.scale {
			grid-template-columns: repeat(4, 1fr) !important;
		}
		.scale figcaption input {
			font-size: 0.75rem;
		}
	}

	.skip-link {
		position: fixed;
		left: 16px;
		top: 12px;
		transform: translateY(-200%);
		z-index: 50;
		padding: 12px 16px;
		border-radius: var(--radius-control);
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-weight: 700;
	}
	.skip-link:focus-visible {
		transform: none;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.stage {
		position: relative;
	}

	/* --- Perbaikan audit A-H 2026-12-20 --- */
	/* A: kicker/meta ikut warna teks permukaan, bukan warna tetap. */
	.sample-kicker,
	.sample-meta {
		color: inherit;
		opacity: 0.66;
	}
	/* B: stage sticky di semua lebar (menimpa position:relative terakhir). */
	.stage {
		position: sticky;
		top: 8px;
		z-index: 30;
	}
	/* C: baris lapisan satu baris; nama fleksibel, aksi tidak turun. */
	.layer-list li {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr) repeat(5, 40px);
		gap: 0 2px;
		align-items: center;
	}
	.layer-main {
		display: contents;
	}
	.layer-name-input {
		flex: 1;
		min-width: 0;
		width: 100%;
	}
	.layer-main small {
		grid-column: 2 / -1;
		grid-row: 2;
	}
	.layer-list .layer-toggle {
		min-width: 40px;
	}
	.layer-list .icon-button {
		width: 40px;
		height: 44px;
	}
	/* D: ekspor ringkas satu baris format + salin, kode atas permintaan. */
	.export-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 10px;
		align-items: center;
	}
	.export-bar .panel-title {
		margin: 0;
	}
	.export-bar .export-tabs {
		margin: 0;
	}
	.export-bar > :global(button) {
		margin-left: auto;
		min-height: 44px;
	}
	.export-subbar {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 14px;
		align-items: center;
		margin-top: 6px;
	}
	.token-field {
		display: inline-flex;
		gap: 8px;
		align-items: center;
		font-size: 0.8125rem;
		font-weight: 500;
	}
	.token-field .text-input {
		width: 112px;
		min-width: 0;
	}
	/* E: tab pratinjau boleh turun baris, tidak terpotong di 1024px. */
	.preview-bar {
		flex-wrap: wrap;
	}
	.preview-bar .segmented {
		flex-wrap: wrap;
	}
	/* F: kode membungkus kecuali DTCG. */
	.export-code {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.export-code-dtcg {
		white-space: pre;
		overflow-wrap: normal;
	}
	/* G: toast atur ulang. */
	.reset-toast {
		position: fixed;
		left: 50%;
		bottom: 24px;
		z-index: 60;
		display: flex;
		gap: 16px;
		align-items: center;
		transform: translateX(-50%);
		padding: 10px 12px 10px 18px;
		border-radius: var(--radius-control);
		background: var(--color-text);
		color: var(--color-background);
		font-size: 0.9375rem;
		font-weight: 600;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.28);
	}
	.reset-toast-undo {
		min-height: 44px;
		padding: 0 14px;
		border: 0;
		border-radius: var(--radius-control);
		background: var(--color-accent);
		color: var(--color-on-accent);
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	@media (max-width: 767px) {
		.reset-toast {
			bottom: 84px;
			max-width: calc(100vw - 32px);
		}
		.layer-list li {
			grid-template-columns: 44px minmax(0, 1fr) repeat(5, 36px);
		}
		.layer-list .layer-toggle {
			min-width: 36px;
		}
		.layer-list .icon-button {
			width: 36px;
		}
	}
	/* Ikon info di judul panel dan popover penjelasannya. */
	.panel-title-row {
		display: flex;
		align-items: center;
		gap: 2px;
		margin: -6px 0 6px;
	}
	.panel-title-row .panel-title {
		margin: 0;
	}
	.info-button {
		width: 40px;
		height: 40px;
		border-radius: 50%;
	}
	.info-button:hover,
	.info-button[aria-expanded='true'] {
		color: var(--color-accent);
	}
	.info-button:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: -2px;
	}
	.info-popover {
		position: fixed;
		z-index: 70;
		box-sizing: border-box;
		padding: 14px 16px;
		border: 1px solid var(--color-border-strong);
		border-radius: 14px;
		background: var(--color-background);
		color: var(--color-text);
		box-shadow: 0 16px 40px rgb(0 0 0 / 0.28);
	}
	.info-popover.above {
		transform: translateY(-100%);
	}
	.info-popover p {
		margin: 0 0 8px;
		color: var(--color-muted);
		font-size: 0.875rem;
		line-height: 1.5;
	}
	.info-popover p:last-child {
		margin-bottom: 0;
	}
	.info-popover strong {
		color: var(--color-text);
	}
	.modal-backdrop {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 24px;
		border-radius: inherit;
		background: rgb(0 0 0 / 0.55);
	}

	/* Pengecekan menyeluruh 2026-12-20: header tablet sejajar logo
	   seperti desktop dan ponsel, tagline ponsel tidak membungkus,
	   baris ekspor ponsel tetap satu baris. */
	@media (min-width: 768px) and (max-width: 1023px) {
		.topbar {
			align-items: center;
			padding: 12px 0 16px;
		}
		.brand {
			gap: 14px;
			align-items: center;
		}
		.mark {
			width: 48px;
			height: 48px;
		}
		.brand > div {
			height: 48px;
		}
		h1 {
			font-size: 2rem;
			line-height: 32px;
		}
		.brand p {
			margin: 3px 0 0;
			font-size: 0.6875rem;
			line-height: 13px;
		}
		.nav-group,
		.lang-switch {
			height: 48px;
		}
	}
	@media (max-width: 767px) {
		.brand p {
			font-size: 0.6875rem;
			letter-spacing: 0.08em;
			white-space: nowrap;
		}
		.export-bar {
			flex-wrap: nowrap;
		}
		.export-bar .export-tabs button {
			padding: 0 7px;
			font-size: 0.75rem;
		}
		.export-bar > :global(button) {
			flex: none;
			padding: 0 12px;
			font-size: 0.875rem;
		}
	}

	/* Footer studio: bidang indigo Diffusora, brand kiri, catatan kanan. */
	.site-footer {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
		gap: 32px 48px;
		align-items: end;
		margin-top: 88px;
		padding: 40px;
		border: 0;
		border-radius: 20px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-family: inherit;
		font-size: 0.9375rem;
		line-height: 1.6;
	}
	.footer-brand {
		display: flex;
		gap: 16px;
		align-items: center;
		min-width: 0;
	}
	.footer-mark {
		width: 56px;
		height: 56px;
	}
	.site-footer .footer-name {
		margin: 0;
		font-size: 2rem;
		font-weight: 800;
		line-height: 1.05;
		letter-spacing: -0.02em;
	}
	.site-footer .footer-tagline {
		margin: 4px 0 0;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		opacity: 0.82;
	}
	.footer-notes {
		min-width: 0;
		padding-left: 32px;
		border-left: 1px solid color-mix(in srgb, var(--color-on-accent) 38%, transparent);
	}
	.site-footer .footer-notes p {
		margin: 0;
	}
	.site-footer .footer-notes p + p {
		margin-top: 10px;
	}
	.site-footer a {
		color: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.site-footer a:focus-visible {
		outline: 2px solid var(--color-on-accent);
		outline-offset: 3px;
	}
	@media (max-width: 767px) {
		.site-footer {
			grid-template-columns: minmax(0, 1fr);
			gap: 20px;
			margin-top: 48px;
			margin-bottom: 76px;
			padding: 24px 20px;
			border-radius: 16px;
			font-size: 0.8125rem;
			line-height: 1.55;
		}
		.footer-mark {
			width: 44px;
			height: 44px;
		}
		.site-footer .footer-name {
			font-size: 1.5rem;
		}
		.footer-notes {
			padding: 16px 0 0;
			border-top: 1px solid color-mix(in srgb, var(--color-on-accent) 38%, transparent);
			border-left: 0;
		}
	}

	/* Penjelasan: teks editorial di kiri, spesimen skala bayangan produk
	   sendiri di kanan. Bukan judul slide dengan tiga kolom. */
	.about {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		gap: 48px 64px;
		align-items: center;
		max-width: none;
		margin-top: 104px;
	}
	.about-copy {
		min-width: 0;
	}
	.about h2 {
		margin: 0;
		font-size: clamp(2rem, 3.4vw, 2.75rem);
		line-height: 1.08;
	}
	.about .about-body {
		margin: 18px 0 0;
		font-size: 1.0625rem;
		line-height: 1.65;
	}
	.about-points {
		margin: 30px 0 0;
		padding: 0;
		list-style: none;
	}
	.about-points li {
		display: grid;
		grid-template-columns: 118px minmax(0, 1fr);
		gap: 20px;
		padding: 15px 0;
		border-top: 1px solid var(--color-border);
	}
	.about-points li:last-child {
		border-bottom: 1px solid var(--color-border);
	}
	.about-points h3 {
		margin: 2px 0 0;
		font-size: 0.9375rem;
	}
	.about-points p {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.6;
	}
	.about-specimen {
		margin: 0;
		padding: 56px 40px 34px;
		border-radius: 20px;
		background:
			linear-gradient(color-mix(in srgb, var(--color-accent) 9%, transparent) 1px, transparent 1px),
			var(--color-surface-muted);
		background-size:
			100% 44px,
			100% 100%;
	}
	.specimen-row {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 22px;
		align-items: end;
	}
	.specimen-item {
		display: grid;
		gap: 18px;
		justify-items: center;
		min-width: 0;
	}
	.specimen-surface {
		display: block;
		width: 100%;
		max-width: 92px;
		border-radius: 14px;
		background: color-mix(in srgb, var(--color-accent) 13%, var(--color-background));
		border: 1px solid color-mix(in srgb, var(--color-accent) 20%, transparent);
		height: 88px;
	}
	.specimen-xs {
		margin-bottom: 0px;
		box-shadow: 0 1px 2px rgb(30 27 75 / 0.18);
	}
	.specimen-sm {
		margin-bottom: 30px;
		box-shadow:
			0 2px 4px rgb(30 27 75 / 0.14),
			0 6px 14px rgb(30 27 75 / 0.12);
	}
	.specimen-md {
		margin-bottom: 60px;
		box-shadow:
			0 3px 6px rgb(30 27 75 / 0.13),
			0 12px 26px rgb(30 27 75 / 0.16);
	}
	.specimen-lg {
		margin-bottom: 90px;
		box-shadow:
			0 4px 8px rgb(30 27 75 / 0.12),
			0 20px 40px rgb(30 27 75 / 0.2);
	}
	.specimen-xl {
		margin-bottom: 120px;
		box-shadow:
			0 6px 12px rgb(30 27 75 / 0.12),
			0 30px 58px rgb(30 27 75 / 0.26);
	}
	.specimen-label {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-muted);
		white-space: nowrap;
	}
	@media (max-width: 1023px) {
		.about {
			grid-template-columns: minmax(0, 1fr);
			gap: 36px;
			margin-top: 72px;
		}
		.about-copy {
			max-width: 42rem;
		}
	}
	@media (max-width: 767px) {
		.about {
			margin-top: 48px;
			gap: 28px;
		}
		.about h2 {
			font-size: 1.75rem;
		}
		.about .about-body {
			font-size: 0.9375rem;
		}
		.about-points {
			margin-top: 22px;
		}
		.about-points li {
			grid-template-columns: 96px minmax(0, 1fr);
			gap: 14px;
			padding: 13px 0;
		}
		.about-points p {
			font-size: 0.875rem;
		}
		.about-specimen {
			padding: 40px 18px 24px;
			border-radius: 16px;
		}
		.specimen-row {
			gap: 10px;
		}
		.specimen-item {
			gap: 12px;
		}
		.specimen-surface {
			border-radius: 10px;
		}
		.specimen-xs {
			margin-bottom: 0px;
		}
		.specimen-sm {
			margin-bottom: 20px;
		}
		.specimen-md {
			margin-bottom: 40px;
		}
		.specimen-lg {
			margin-bottom: 60px;
		}
		.specimen-xl {
			margin-bottom: 80px;
		}
		.specimen-label {
			font-size: 0.625rem;
		}
	}

	/* Nama produk memakai Unbounded seperti display Valchora; antarmuka
	   tetap Manrope, teknis JetBrains Mono. */
	.brand h1,
	.site-footer .footer-name {
		font-family: 'Unbounded Variable', 'Unbounded', 'Manrope Variable', sans-serif;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	/* Gulir panel dan kode: ramping sewarna tema, tetap terlihat,
	   tidak menjalar ke halaman saat mentok. */
	.controls,
	.export-code {
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--color-border-strong) transparent;
		scrollbar-gutter: stable;
	}
	.controls::-webkit-scrollbar,
	.export-code::-webkit-scrollbar {
		width: 8px;
		height: 8px;
	}
	.controls::-webkit-scrollbar-track,
	.export-code::-webkit-scrollbar-track {
		background: transparent;
	}
	.controls::-webkit-scrollbar-thumb,
	.export-code::-webkit-scrollbar-thumb {
		border: 2px solid transparent;
		border-radius: 999px;
		background: var(--color-border-strong);
		background-clip: padding-box;
	}
	.controls::-webkit-scrollbar-thumb:hover,
	.export-code::-webkit-scrollbar-thumb:hover {
		background: var(--color-muted);
		background-clip: padding-box;
	}
	#alat,
	h2[id] {
		scroll-margin-top: 16px;
	}

	/* Peringatan melayang di dalam stage, bukan di aliran kolom
	   pratinjau: munculnya peringatan offset besar saat Jarak
	   diperbesar tidak lagi menekan tinggi frame pratinjau. */
	.stage > .warning-stack {
		position: absolute;
		right: 16px;
		bottom: 16px;
		left: 16px;
		z-index: 2;
		display: grid;
		gap: 8px;
		max-height: calc(100% - 32px);
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.warning-stack .warning {
		margin: 0;
		border-radius: 12px;
		background: color-mix(in srgb, var(--color-surface) 94%, transparent);
		box-shadow: 0 12px 32px rgb(30 27 75 / 0.18);
	}
	@media (max-width: 767px) {
		.stage > .warning-stack {
			right: 10px;
			bottom: 10px;
			left: 10px;
			max-height: calc(100% - 20px);
		}
		.warning-stack .warning {
			padding: 8px 12px;
			font-size: 0.8125rem;
		}
	}

	/* Grup tema dan bahasa sama ukuran di semua lebar: lebar tiap
	   tombol mengikuti tinggi grupnya, ponsel 44px, tablet dan
	   desktop 48px. */
	.nav-theme .nav-icon,
	.lang-switch a {
		box-sizing: border-box;
		flex: none;
		width: 44px;
		min-width: 44px;
		padding: 0;
	}
	@media (min-width: 768px) {
		.nav-theme .nav-icon,
		.lang-switch a {
			width: 48px;
			min-width: 48px;
		}
	}
</style>
