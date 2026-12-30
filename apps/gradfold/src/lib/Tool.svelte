<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { track } from '@core/analytics';
	import { Button, NumberInput, Panel, Slider } from '@core/ui';
	import { getStoredThemeMode, setStoredThemeMode } from '@core/theme';
	import {
		cssVariablesExport,
		decodeState,
		defaultGradient,
		dtcgToken,
		encodeState,
		gradientCss,
		colorToHex,
		parseGradientImport,
		parsePaletteImport,
		presets,
		railCss,
		randomStops,
		tailwindExport,
		textContrast,
		type GradientState,
		type HueMethod,
		type Preset
	} from '#lib/gradient.ts';

	type Lang = 'id' | 'en';

	const copy = {
		id: {
			tagline: 'Generator gradient di browser',
			tool: 'Alat',
			preset: 'Preset',
			about: 'Penjelasan',
			heading: 'Buat gradient, salin hasilnya.',
			sub: 'Atur titik henti warna di rel, periksa hasilnya di contoh pemakaian, lalu salin CSS-nya. Tanpa akun, semua diproses di browser ini.',
			preview: 'Pratinjau',
			previewGradient: 'Gradient',
			previewShader: 'Shader lipatan',
			shaderNote:
				'Shader ini dibuat dari warna titik hentimu, untuk melihat gradient bergerak. CSS yang disalin tetap gradient biasa.',
			context: 'Contoh pemakaian',
			cardTitle: 'Kartu antarmuka',
			cardBody: 'Judul dan teks pendek di atas permukaan kartu.',
			buttonExample: 'Tombol utama',
			textExample: 'Teks gradasi',
			textOn: 'Teks di atas gradient',
			phone: 'Latar layar',
			contrastWhite: 'Teks putih',
			contrastBlack: 'Teks hitam',
			contrastNote:
				'Rasio terendah dari warna titik henti. Teks kecil butuh 4,5:1, teks besar 3:1.',
			kind: 'Jenis gradient',
			linear: 'Linear',
			radial: 'Radial',
			conic: 'Conic',
			stops: 'Titik henti warna',
			stopsHint: 'Seret penanda di rel. Klik rel untuk menambah titik.',
			addStop: 'Tambah titik',
			removeStop: 'Hapus titik terpilih',
			position: 'Posisi',
			opacity: 'Opacity (kepekatan)',
			angle: 'Sudut',
			centerX: 'Pusat mendatar',
			centerY: 'Pusat tegak',
			shape: 'Bentuk radial',
			circle: 'Lingkaran',
			ellipse: 'Elips',
			space: 'Ruang warna',
			spaceHint:
				'Di OKLCH peralihan warna terasa lebih merata. sRGB cara lama yang paling umum. Warna titikmu tidak berubah saat berpindah.',
			huePath: 'Jalur hue',
			hueShorter: 'Terpendek',
			hueLonger: 'Terpanjang',
			hueIncreasing: 'Hue naik',
			hueDecreasing: 'Hue turun',
			random: 'Acak',
			seed: 'Seed',
			output: 'Keluaran',
			copyCss: 'Salin CSS',
			copied: 'Teks tersalin.',
			copyFailed: 'Clipboard gagal. Pilih teks CSS di atas dan salin manual.',
			downloadSvg: 'Unduh SVG',
			downloadPng: 'Unduh PNG',
			formatNote:
				'PNG dan SVG menginterpolasi warna dalam sRGB, jadi warna tengahnya bisa berbeda dari pratinjau OKLCH. SVG conic adalah pendekatan linear.',
			pngFailed: 'PNG gagal dibuat pada ukuran itu. Coba ukuran yang lebih kecil.',
			pngSizeInvalid: 'Ukuran khusus harus lebar 16–7680 dan tinggi 16–4320.',
			importTooLarge: 'Berkas impor terlalu besar, batasnya 1 MB.',
			tokenName: 'Nama token',
			radialSize: 'Ukuran radial',
			outOfGamut:
				'Warna itu di luar gamut sRGB, jadi dipakai warna terdekat yang bisa ditampilkan.',
			seedUsed: 'Seed yang dipakai',
			rangeError: 'Di luar rentang yang diizinkan.',
			downloadJson: 'Unduh JSON',
			presetHeading: 'Katalog preset',
			presetNote:
				'48 preset: 36 dari palet Valchora, 12 preset Gradfold. Memilih preset hanya mengganti titik awalnya; sesudah itu semua nilai bisa diubah.',
			fromValchora: 'Palet Valchora',
			fromGradfold: 'Preset Gradfold',
			aboutHeading: 'Yang perlu diketahui',
			about1Title: 'OKLCH sebagai bawaan',
			about1:
				'Biru ke kuning di sRGB sering melewati abu kusam. Di OKLCH kecerahan terasa rata, jadi tengahnya tidak kotor. sRGB tetap ada kalau hasilmu harus sama persis dengan alat lain.',
			about2Title: 'Hasilmu bebas dipakai',
			about2:
				'Gradient yang kamu buat bebas dipakai, termasuk untuk keperluan komersial, tanpa atribusi. Kode Gradfold sendiri berlisensi AGPL-3.0. Aset yang kamu unggah dan font pihak ketiga tetap mengikuti lisensinya masing-masing.',
			about3Title: 'Lokal, tanpa akun',
			about3:
				'Warna dan state tidak dikirim ke server. Riwayat 20 gradient dan keadaan terakhirmu tersimpan di browser ini. Tautan berbagi memuat state di alamatnya sendiri.',
			footer: 'Gradfold, generator gradient di browser.',
			shareLink: 'Salin tautan berbagi',
			linkCopied: 'Tautan tersalin.',
			history: 'Riwayat lokal',
			historyHint: '20 gradient terakhir di browser ini. Tidak dikirim ke server.',
			clearHistory: 'Hapus riwayat',
			undo: 'Urungkan',
			redo: 'Ulangi',
			duplicateStop: 'Duplikat titik',
			lockStop: 'Kunci titik untuk acak',
			unlockStop: 'Buka kunci titik',
			importPalette: 'Impor palet JSON',
			importFailed: 'Berkas itu tidak berisi warna yang bisa dibaca, jadi gradientmu tidak diubah.',
			imported: 'Palet terimpor.',
			hashInvalid: 'Tautan itu tidak bisa dibaca, jadi gradient awal yang dibuka.',
			exportFormat: 'Format teks',
			copyText: 'Salin teks',
			pngSize: 'Ukuran PNG',
			customSize: 'Ukuran khusus',
			width: 'Lebar',
			height: 'Tinggi',
			dithering: 'Dithering PNG (pecah garis pita warna)',
			dark: 'Gelap',
			light: 'Terang',
			hexInvalid: 'Hex harus berbentuk #rrggbb. Warna sebelumnya tidak diubah.',
			stopLabel: 'Titik henti'
		},
		en: {
			tagline: 'Gradient generator in the browser',
			tool: 'Tool',
			preset: 'Presets',
			about: 'About',
			heading: 'Make a gradient, copy the result.',
			sub: 'Set the colour stops on the rail, check them in the usage examples, then copy the CSS. No account, everything runs in this browser.',
			preview: 'Preview',
			previewGradient: 'Gradient',
			previewShader: 'Fold shader',
			shaderNote:
				'This shader is made from your stop colours, so you can see the gradient move. The CSS you copy stays the plain gradient.',
			context: 'Usage examples',
			cardTitle: 'Interface card',
			cardBody: 'A heading and short text on a card surface.',
			buttonExample: 'Primary button',
			textExample: 'Gradient text',
			textOn: 'Text on the gradient',
			phone: 'Screen background',
			contrastWhite: 'White text',
			contrastBlack: 'Black text',
			contrastNote: 'Lowest ratio across the stop colours. Small text needs 4.5:1, large text 3:1.',
			kind: 'Gradient type',
			linear: 'Linear',
			radial: 'Radial',
			conic: 'Conic',
			stops: 'Colour stops',
			stopsHint: 'Drag a marker on the rail. Click the rail to add a stop.',
			addStop: 'Add stop',
			removeStop: 'Remove selected stop',
			position: 'Position',
			opacity: 'Opacity',
			angle: 'Angle',
			centerX: 'Centre horizontal',
			centerY: 'Centre vertical',
			shape: 'Radial shape',
			circle: 'Circle',
			ellipse: 'Ellipse',
			space: 'Colour space',
			spaceHint:
				'In OKLCH the transition feels more even. sRGB is the older, most common way. Your stop colours do not change when you switch.',
			huePath: 'Hue path',
			hueShorter: 'Shorter',
			hueLonger: 'Longer',
			hueIncreasing: 'Increasing hue',
			hueDecreasing: 'Decreasing hue',
			random: 'Random',
			seed: 'Seed',
			output: 'Output',
			copyCss: 'Copy CSS',
			copied: 'Text copied.',
			copyFailed: 'Clipboard failed. Select the CSS above and copy it manually.',
			downloadSvg: 'Download SVG',
			downloadPng: 'Download PNG',
			formatNote:
				'PNG and SVG interpolate colours in sRGB, so their middle colours can differ from the OKLCH preview. Conic SVG is a linear approximation.',
			pngFailed: 'The PNG could not be made at that size. Try a smaller size.',
			pngSizeInvalid: 'Custom size must be width 16–7680 and height 16–4320.',
			importTooLarge: 'That import file is too large, the limit is 1 MB.',
			tokenName: 'Token name',
			radialSize: 'Radial size',
			outOfGamut:
				'That colour is outside the sRGB gamut, so the nearest displayable colour is used.',
			seedUsed: 'Seed used',
			rangeError: 'Outside the allowed range.',
			downloadJson: 'Download JSON',
			presetHeading: 'Preset catalogue',
			presetNote:
				'48 presets: 36 from Valchora palettes, 12 Gradfold presets. Picking one only replaces the starting point. After that, every value can be changed.',
			fromValchora: 'Valchora palette',
			fromGradfold: 'Gradfold preset',
			aboutHeading: 'Good to know',
			about1Title: 'OKLCH by default',
			about1:
				'Blue to yellow in sRGB often passes through muddy grey. In OKLCH the lightness stays even, so the middle stays clean. sRGB is still there when your result must match another tool exactly.',
			about2Title: 'Your output is free to use',
			about2:
				'Gradients you make are free to use, including commercially, without attribution. Gradfold code itself is AGPL-3.0. Assets you upload and third-party fonts keep their own licences.',
			about3Title: 'Local, no account',
			about3:
				'Colours and state are never sent to a server. Your last 20 gradients and latest state stay in this browser. Share links carry the state in the address itself.',
			footer: 'Gradfold, a gradient generator in your browser.',
			shareLink: 'Copy share link',
			linkCopied: 'Link copied.',
			history: 'Local history',
			historyHint: 'The last 20 gradients in this browser. Never sent to a server.',
			clearHistory: 'Clear history',
			undo: 'Undo',
			redo: 'Redo',
			duplicateStop: 'Duplicate stop',
			lockStop: 'Lock stop for random',
			unlockStop: 'Unlock stop',
			importPalette: 'Import palette JSON',
			importFailed: 'That file holds no readable colours, so your gradient was not changed.',
			imported: 'Palette imported.',
			hashInvalid: 'That link could not be read, so the starting gradient opened instead.',
			exportFormat: 'Text format',
			copyText: 'Copy text',
			pngSize: 'PNG size',
			customSize: 'Custom size',
			width: 'Width',
			height: 'Height',
			dithering: 'PNG dithering (breaks colour banding)',
			dark: 'Dark',
			light: 'Light',
			hexInvalid: 'Hex must look like #rrggbb. The previous colour was kept.',
			stopLabel: 'Colour stop'
		}
	} as const;

	let { lang }: { lang: Lang } = $props();
	const t = $derived(copy[lang]);

	let gradient = $state<GradientState>(structuredClone(defaultGradient));
	let selected = $state(1);
	let activePreset = $state<string | null>('lipatan-magenta');
	let seed = $state(75127);
	let feedback = $state('');
	let hexError = $state('');
	let dark = $state(false);
	let previewMode = $state<'gradient' | 'shader'>('gradient');
	let shaderCanvas = $state<HTMLCanvasElement | null>(null);
	let history = $state<GradientState[]>([]);
	let exportFormat = $state<'css' | 'variables' | 'tailwind' | 'dtcg'>('css');
	let tokenName = $state('gradient');
	let pngSize = $state('1920x1080');
	let pngWidth = $state(1920);
	let pngHeight = $state(1080);
	let dithering = $state(true);
	let undoStack = $state<GradientState[]>([]);
	let redoStack = $state<GradientState[]>([]);
	let saveTimer: ReturnType<typeof setTimeout> | undefined;

	const css = $derived(gradientCss(gradient));
	const rail = $derived(railCss(gradient.stops, gradient.space, gradient.hue));
	const contrast = $derived(textContrast(gradient.stops));
	const stop = $derived(gradient.stops[selected]);
	const exportText = $derived(
		exportFormat === 'css'
			? `background: ${css};`
			: exportFormat === 'variables'
				? cssVariablesExport(gradient, tokenName || 'gradient')
				: exportFormat === 'tailwind'
					? tailwindExport(gradient, tokenName || 'gradient')
					: dtcgToken(gradient, tokenName || 'gradient')
	);

	onMount(() => {
		const stored = getStoredThemeMode();
		dark =
			stored === 'dark' ||
			(stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
		applyTheme();
		document.documentElement.lang = lang;
		count();
		try {
			const rawHistory = JSON.parse(localStorage.getItem('gradfold:history') ?? '[]') as unknown[];
			history = rawHistory
				.map((entry) =>
					entry && typeof entry === 'object'
						? decodeState(encodeState(entry as GradientState))
						: null
				)
				.filter((entry): entry is GradientState => entry !== null)
				.slice(0, 20);
		} catch {
			history = [];
		}
		// Tautan berbagi menang atas simpanan lokal; hash rusak ditolak utuh.
		const hash = location.hash.match(/^#g=(.+)$/);
		const palette = new URLSearchParams(location.search).get('palette');
		if (hash) {
			const decoded = decodeState(hash[1]);
			if (decoded) {
				gradient = decoded;
				activePreset = null;
				selected = 0;
			} else {
				feedback = t.hashInvalid;
				restoreLast();
			}
		} else if (palette) {
			const stops = parsePaletteImport(
				JSON.stringify({ colors: palette.split(',').map((c) => `#${c.replace('#', '')}`) })
			);
			if (stops) {
				gradient.stops = stops;
				activePreset = null;
				selected = 0;
			} else restoreLast();
		} else {
			restoreLast();
		}
	});

	function cloneState(state: GradientState): GradientState {
		return JSON.parse(JSON.stringify(state)) as GradientState;
	}

	// Analitik agregat tanpa cookie: hanya produk, halaman, bahasa, dan
	// jenis ekspor. Tanpa endpoint terkonfigurasi tidak ada yang dikirim;
	// Do Not Track dihormati oleh @core/analytics.
	function count(exportType?: string) {
		void track(
			{
				product: 'gradfold',
				page: location.pathname,
				locale: lang,
				exportType,
				referrerDomain: document.referrer || undefined
			},
			{ endpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined }
		);
	}

	function restoreLast() {
		try {
			const last = localStorage.getItem('gradfold:last');
			if (!last) return;
			const decoded = decodeState(last);
			if (decoded) {
				gradient = decoded;
				activePreset = null;
				selected = 0;
			}
		} catch {
			// Simpanan lokal tidak tersedia; gradient awal tetap dipakai.
		}
	}

	function persist() {
		try {
			localStorage.setItem('gradfold:last', encodeState(gradient));
			const key = JSON.stringify(gradient);
			history = [cloneState(gradient), ...history.filter((h) => JSON.stringify(h) !== key)].slice(
				0,
				20
			);
			localStorage.setItem('gradfold:history', JSON.stringify(history));
		} catch {
			// Storage penuh atau ditolak; alat tetap berjalan untuk sesi ini.
		}
	}

	function snapshot() {
		undoStack = [...undoStack.slice(-49), cloneState(gradient)];
		redoStack = [];
	}

	function undo() {
		const previous = undoStack.at(-1);
		if (!previous) return;
		redoStack = [...redoStack, cloneState(gradient)];
		undoStack = undoStack.slice(0, -1);
		gradient = cloneState(previous);
		selected = 0;
		activePreset = null;
		persist();
	}

	function redo() {
		const next = redoStack.at(-1);
		if (!next) return;
		undoStack = [...undoStack, cloneState(gradient)];
		redoStack = redoStack.slice(0, -1);
		gradient = cloneState(next);
		selected = 0;
		activePreset = null;
		persist();
	}

	// Shader lipatan buatan sendiri (izin Naufal 20 Desember 2026): bidang
	// gradasi yang melipat dan bergerak, warnanya dari titik henti pengguna.
	// Ini pratinjau suasana, bukan keluaran: CSS yang disalin tetap gradient
	// linear/radial/conic biasa, mesh tetap ditunda setelah V1 sesuai PRD.
	// Tanpa WebGL, latar CSS gradient di bawah canvas yang terlihat.
	$effect(() => {
		if (previewMode !== 'shader' || !shaderCanvas) return;
		const canvas = shaderCanvas;
		const gl = canvas.getContext('webgl');
		if (!gl) return;
		const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
		const fragment = `precision mediump float;
			uniform vec2 r;uniform float t;
			uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;
			float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
			float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);
				return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
			float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=0.5;}return v;}
			void main(){
				vec2 uv=gl_FragCoord.xy/r;
				vec2 p=uv*vec2(r.x/r.y,1.0)*2.2;
				float time=t*0.05;
				vec2 warp=vec2(fbm(p+vec2(time,0.0)),fbm(p+vec2(5.2-time,1.3)));
				float fold=fbm(p+warp*1.8+vec2(time*0.6,-time*0.4));
				float band=clamp(uv.x*0.55+uv.y*0.25+fold*0.85-0.35,0.0,1.0);
				vec3 col=mix(c0,c1,smoothstep(0.0,0.38,band));
				col=mix(col,c2,smoothstep(0.38,0.72,band));
				col=mix(col,c3,smoothstep(0.72,1.0,band));
				float sheen=pow(abs(sin((fold+uv.x)*6.2831)),8.0)*0.08;
				gl_FragColor=vec4(col+sheen,1.0);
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
		const colorLocs = ['c0', 'c1', 'c2', 'c3'].map((name) => gl.getUniformLocation(program, name));
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let raf = 0;
		const draw = (now: number) => {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			const w = Math.floor(canvas.clientWidth * dpr);
			const h = Math.floor(canvas.clientHeight * dpr);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
				gl.viewport(0, 0, w, h);
			}
			const stops = untrack(() => [...gradient.stops].sort((a, b) => a.position - b.position));
			for (let i = 0; i < 4; i++) {
				const stop = stops[Math.min(stops.length - 1, Math.round((i / 3) * (stops.length - 1)))];
				const hex = stop.color.replace('#', '');
				gl.uniform3f(
					colorLocs[i],
					parseInt(hex.slice(0, 2), 16) / 255,
					parseInt(hex.slice(2, 4), 16) / 255,
					parseInt(hex.slice(4, 6), 16) / 255
				);
			}
			gl.uniform2f(resLoc, w, h);
			gl.uniform1f(timeLoc, reduced ? 40 : now / 1000);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			if (!reduced) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	});

	function applyTheme() {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light';
	}

	function toggleTheme() {
		dark = !dark;
		setStoredThemeMode(dark ? 'dark' : 'light');
		applyTheme();
	}

	function edited() {
		activePreset = null;
		feedback = '';
		clearTimeout(saveTimer);
		saveTimer = setTimeout(persist, 800);
	}

	function applyPreset(preset: Preset) {
		snapshot();
		gradient.stops = structuredClone(preset.stops);
		selected = 0;
		activePreset = preset.id;
		feedback = '';
		clearTimeout(saveTimer);
		saveTimer = setTimeout(persist, 800);
	}

	function presetCss(preset: Preset): string {
		return railCss(preset.stops, 'oklch', 'shorter');
	}

	function addStop(position = 50) {
		if (gradient.stops.length >= 12) return;
		snapshot();
		const nearest = [...gradient.stops].sort(
			(a, b) => Math.abs(a.position - position) - Math.abs(b.position - position)
		)[0];
		gradient.stops.push({ color: nearest.color, position, opacity: 100 });
		selected = gradient.stops.length - 1;
		edited();
	}

	function removeStop() {
		if (gradient.stops.length <= 2) return;
		snapshot();
		gradient.stops.splice(selected, 1);
		selected = Math.max(0, selected - 1);
		edited();
	}

	function railPosition(event: PointerEvent, railEl: HTMLElement): number {
		const rect = railEl.getBoundingClientRect();
		return Math.round(Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)));
	}

	function railPointerDown(event: PointerEvent) {
		const railEl = event.currentTarget as HTMLElement;
		if ((event.target as HTMLElement).closest('.handle')) return;
		addStop(railPosition(event, railEl));
	}

	function handlePointerDown(event: PointerEvent, index: number) {
		selected = index;
		const handle = event.currentTarget as HTMLElement;
		const railEl = handle.parentElement as HTMLElement;
		handle.setPointerCapture(event.pointerId);
		const move = (e: PointerEvent) => {
			gradient.stops[index].position = railPosition(e, railEl);
			edited();
		};
		const up = () => {
			handle.removeEventListener('pointermove', move);
			handle.removeEventListener('pointerup', up);
		};
		handle.addEventListener('pointermove', move);
		handle.addEventListener('pointerup', up);
	}

	function handleKeydown(event: KeyboardEvent, index: number) {
		const step = event.shiftKey ? 10 : 1;
		if (event.key === 'ArrowLeft')
			gradient.stops[index].position = Math.max(0, gradient.stops[index].position - step);
		else if (event.key === 'ArrowRight')
			gradient.stops[index].position = Math.min(100, gradient.stops[index].position + step);
		else return;
		event.preventDefault();
		selected = index;
		edited();
	}

	function previewPointerDown(event: PointerEvent) {
		if (gradient.type === 'linear') return;
		const el = event.currentTarget as HTMLElement;
		const rect = el.getBoundingClientRect();
		const set = (e: PointerEvent) => {
			gradient.centerX = Math.round(
				Math.min(150, Math.max(-50, ((e.clientX - rect.left) / rect.width) * 100))
			);
			gradient.centerY = Math.round(
				Math.min(150, Math.max(-50, ((e.clientY - rect.top) / rect.height) * 100))
			);
			edited();
		};
		set(event);
		const move = (e: PointerEvent) => set(e);
		const up = () => {
			el.removeEventListener('pointermove', move);
			el.removeEventListener('pointerup', up);
		};
		el.addEventListener('pointermove', move);
		el.addEventListener('pointerup', up);
	}

	function setHex(value: string) {
		const parsed = colorToHex(value);
		if (parsed) {
			stop.color = parsed.hex;
			hexError = parsed.outOfGamut ? t.outOfGamut : '';
			edited();
		} else {
			hexError = t.hexInvalid;
		}
	}

	function randomize() {
		snapshot();
		const locked = gradient.stops.filter((s) => s.locked);
		gradient.stops = [...randomStops(seed), ...locked].slice(0, 12);
		selected = 0;
		edited();
		feedback = `${t.seedUsed}: ${seed}`;
		seed += 1;
	}

	async function copyCss() {
		try {
			await navigator.clipboard.writeText(exportText);
			count(exportFormat);
			feedback = t.copied;
		} catch {
			feedback = t.copyFailed;
		}
	}

	async function copyShareLink() {
		const url = `${location.origin}/${lang}/#g=${encodeState(gradient)}`;
		try {
			await navigator.clipboard.writeText(url);
			count('share-link');
			feedback = t.linkCopied;
		} catch {
			feedback = url;
		}
	}

	async function importPalette(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		if (file.size > 1024 * 1024) {
			feedback = t.importTooLarge;
			return;
		}
		const text = await file.text();
		const whole = parseGradientImport(text);
		if (whole) {
			snapshot();
			gradient = whole;
			selected = 0;
			edited();
			feedback = t.imported;
			return;
		}
		const stops = parsePaletteImport(text);
		if (!stops) {
			feedback = t.importFailed;
			return;
		}
		snapshot();
		gradient.stops = stops;
		selected = 0;
		edited();
		feedback = t.imported;
	}

	function duplicateStop() {
		if (gradient.stops.length >= 12) return;
		snapshot();
		gradient.stops.push({ ...stop, position: Math.min(100, stop.position + 5) });
		selected = gradient.stops.length - 1;
		edited();
	}

	function applyHistory(entry: GradientState) {
		snapshot();
		gradient = cloneState(entry);
		selected = 0;
		activePreset = null;
		persist();
	}

	function clearHistory() {
		history = [];
		try {
			localStorage.removeItem('gradfold:history');
		} catch {
			// abaikan
		}
	}

	function download(name: string, blob: Blob) {
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = name;
		a.click();
		URL.revokeObjectURL(url);
	}

	function downloadSvg() {
		const stops = [...gradient.stops]
			.sort((a, b) => a.position - b.position)
			.map(
				(s) =>
					`<stop offset="${s.position}%" stop-color="${s.color}" stop-opacity="${s.opacity / 100}"/>`
			)
			.join('');
		const rad = ((gradient.angle - 90) * Math.PI) / 180;
		const dx = Math.cos(rad);
		const dy = Math.sin(rad);
		const half = (Math.abs(1920 * dx) + Math.abs(1080 * dy)) / 2;
		const ellipse =
			gradient.shape === 'ellipse'
				? ` gradientTransform="translate(${gradient.centerX * 19.2} ${gradient.centerY * 10.8}) scale(1 ${1080 / 1920}) translate(${-gradient.centerX * 19.2} ${-gradient.centerY * 10.8})"`
				: '';
		const def =
			gradient.type === 'radial'
				? `<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${gradient.centerX * 19.2}" cy="${gradient.centerY * 10.8}" r="${Math.hypot(1920, 1080) / 2}"${ellipse}>${stops}</radialGradient>`
				: `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${960 - dx * half}" y1="${540 - dy * half}" x2="${960 + dx * half}" y2="${540 + dy * half}">${stops}</linearGradient>`;
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs>${def}</defs><rect width="1920" height="1080" fill="url(#g)"/></svg>`;
		download('gradfold.svg', new Blob([svg], { type: 'image/svg+xml' }));
		count('svg');
	}

	function downloadPng() {
		const custom = pngSize === 'custom';
		const width = custom ? Math.round(pngWidth) : Number(pngSize.split('x')[0]);
		const height = custom ? Math.round(pngHeight) : Number(pngSize.split('x')[1]);
		if (!(width >= 16 && width <= 7680 && height >= 16 && height <= 4320)) {
			feedback = t.pngSizeInvalid;
			return;
		}
		try {
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('no 2d context');
			let fill: CanvasGradient;
			if (gradient.type === 'radial') {
				const cx = (gradient.centerX / 100) * width;
				const cy = (gradient.centerY / 100) * height;
				const radius = Math.max(
					Math.hypot(cx, cy),
					Math.hypot(width - cx, cy),
					Math.hypot(cx, height - cy),
					Math.hypot(width - cx, height - cy)
				);
				fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
			} else if (gradient.type === 'conic' && 'createConicGradient' in ctx) {
				fill = ctx.createConicGradient(
					((gradient.angle - 90) * Math.PI) / 180,
					(gradient.centerX / 100) * width,
					(gradient.centerY / 100) * height
				);
			} else {
				const rad = ((gradient.angle - 90) * Math.PI) / 180;
				const dx = Math.cos(rad);
				const dy = Math.sin(rad);
				const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
				fill = ctx.createLinearGradient(
					width / 2 - dx * half,
					height / 2 - dy * half,
					width / 2 + dx * half,
					height / 2 + dy * half
				);
			}
			for (const stop of [...gradient.stops].sort((a, b) => a.position - b.position)) {
				const hex = stop.color.replace('#', '');
				const r = parseInt(hex.slice(0, 2), 16);
				const g = parseInt(hex.slice(2, 4), 16);
				const b = parseInt(hex.slice(4, 6), 16);
				fill.addColorStop(stop.position / 100, `rgb(${r} ${g} ${b} / ${stop.opacity / 100})`);
			}
			ctx.fillStyle = fill;
			ctx.fillRect(0, 0, width, height);
			if (dithering) {
				// Dithering Bayer 4x4: geser tiap kanal mengikuti pola,
				// memecah garis pita pada gradient halus (bawaan aktif, PRD).
				const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
				const image = ctx.getImageData(0, 0, width, height);
				const data = image.data;
				for (let y = 0; y < height; y++) {
					for (let x = 0; x < width; x++) {
						const delta = bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5;
						const i = (y * width + x) * 4;
						data[i] += delta;
						data[i + 1] += delta;
						data[i + 2] += delta;
					}
				}
				ctx.putImageData(image, 0, 0);
			}
			canvas.toBlob((blob) => {
				if (!blob) {
					feedback = t.pngFailed;
					return;
				}
				download('gradfold.png', blob);
				count('png');
			}, 'image/png');
		} catch {
			feedback = t.pngFailed;
		}
	}

	function downloadJson() {
		download(
			'gradfold.json',
			new Blob([JSON.stringify({ version: 1, gradient }, null, 2)], { type: 'application/json' })
		);
		count('json');
	}

	const hueOptions: { value: HueMethod; label: () => string }[] = [
		{ value: 'shorter', label: () => t.hueShorter },
		{ value: 'longer', label: () => t.hueLonger },
		{ value: 'increasing', label: () => t.hueIncreasing },
		{ value: 'decreasing', label: () => t.hueDecreasing }
	];
</script>

<svelte:head>
	<title>{lang === 'id' ? 'Gradfold — Generator Gradient' : 'Gradfold — Gradient Generator'}</title>
	<meta
		name="description"
		content={lang === 'id'
			? 'Generator gradient linear, radial, dan conic dalam OKLCH. Tanpa akun, semua berjalan di browser.'
			: 'Linear, radial, and conic gradient generator in OKLCH. No account, everything runs in your browser.'}
	/>
	<link rel="canonical" href={`https://gradfold.vercel.app/${lang}/`} />
	<link rel="alternate" hreflang="id" href="https://gradfold.vercel.app/id/" />
	<link rel="alternate" hreflang="en" href="https://gradfold.vercel.app/en/" />
	<link rel="alternate" hreflang="x-default" href="https://gradfold.vercel.app/id/" />
	<meta
		property="og:title"
		content={lang === 'id' ? 'Gradfold — Generator Gradient' : 'Gradfold — Gradient Generator'}
	/>
	<meta
		property="og:description"
		content={lang === 'id'
			? 'Generator gradient linear, radial, dan conic dalam OKLCH. Tanpa akun, semua berjalan di browser.'
			: 'Linear, radial, and conic gradient generator in OKLCH. No account, everything runs in your browser.'}
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`https://gradfold.vercel.app/${lang}/`} />
	<meta property="og:image" content="https://gradfold.vercel.app/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<header>
	<a class="brand" href="#alat" aria-label="Gradfold">
		<svg viewBox="0 0 28 28" width="32" height="32" aria-hidden="true">
			<!-- Logo Gradfold buatan Naufal: G piksel + titik gradasi. -->
			<defs>
				<linearGradient id="titik-g" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#ff00ff" />
					<stop offset="1" stop-color="#ff8a00" />
				</linearGradient>
			</defs>
			<rect width="28" height="28" fill="currentColor" />
			<path
				fill="var(--color-background)"
				fill-rule="evenodd"
				d="M6 6H20V10H11V18H17V22H6ZM14 12H20V16H14Z"
			/>
			<rect fill="url(#titik-g)" x="18" y="17" width="5" height="5" />
		</svg>
		<span>Gradfold</span>
		<small>{t.tagline}</small>
	</a>
	<nav aria-label="Gradfold">
		<a href="#alat">{t.tool}</a>
		<a href="#preset">{t.preset}</a>
		<a href="#penjelasan">{t.about}</a>
	</nav>
	<div class="header-actions">
		<div class="segmented small" role="group" aria-label="Bahasa / Language">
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
		<button type="button" class="ghost" aria-pressed={dark} onclick={toggleTheme}>
			{dark ? t.light : t.dark}
		</button>
	</div>
</header>

<svelte:window
	onkeydown={(event) => {
		const target = event.target as HTMLElement;
		if (target.closest('input, textarea, select')) return;
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
			event.preventDefault();
			if (event.shiftKey) redo();
			else undo();
		}
	}}
/>

<main id="alat" style="--grad: {css}">
	<section class="intro">
		<h1>{t.heading}</h1>
		<p>{t.sub}</p>
	</section>

	<section class="tool">
		<div class="preview-column">
			<div class="segmented preview-toggle" role="group" aria-label={t.preview}>
				<button
					type="button"
					aria-pressed={previewMode === 'gradient'}
					onclick={() => (previewMode = 'gradient')}
				>
					{t.previewGradient}
				</button>
				<button
					type="button"
					aria-pressed={previewMode === 'shader'}
					onclick={() => (previewMode = 'shader')}
				>
					{t.previewShader}
				</button>
			</div>
			<div
				class={['preview', { checker: gradient.stops.some((stop) => stop.opacity < 100) }]}
				aria-hidden="true"
				style="background: var(--grad)"
				onpointerdown={previewPointerDown}
			>
				{#if previewMode === 'shader'}
					<canvas bind:this={shaderCanvas} class="shader-canvas" aria-hidden="true"></canvas>
				{/if}
				{#if gradient.type !== 'linear' && previewMode === 'gradient'}
					<span
						class="center-marker"
						style="left: {gradient.centerX}%; top: {gradient.centerY}%"
						aria-hidden="true"
					></span>
				{/if}
			</div>
			{#if previewMode === 'shader'}<p class="hint shader-note">{t.shaderNote}</p>{/if}
			<p class="contrast">
				<span class={{ bad: contrast.white < 4.5 }}>
					{t.contrastWhite}
					<strong>
						{contrast.white.toLocaleString(lang, {
							minimumFractionDigits: 1,
							maximumFractionDigits: 1
						})}:1
					</strong>
				</span>
				<span class={{ bad: contrast.black < 4.5 }}>
					{t.contrastBlack}
					<strong>
						{contrast.black.toLocaleString(lang, {
							minimumFractionDigits: 1,
							maximumFractionDigits: 1
						})}:1
					</strong>
				</span>
				<small>{t.contrastNote}</small>
			</p>

			<div class="contexts-wrap">
				<h2 class="section-title">{t.context}</h2>
				<div class="contexts">
					<div class="context card-example">
						<div class="card-strip" style="background: var(--grad)"></div>
						<strong>{t.cardTitle}</strong>
						<p>{t.cardBody}</p>
					</div>
					<div class="context button-example">
						<span class="example-button" style="background: var(--grad)">{t.buttonExample}</span>
						<p class="gradient-text">{t.textExample}</p>
					</div>
					<div class="context text-example" style="background: var(--grad)">
						<strong>{t.textOn}</strong>
						<small>{t.textOn}</small>
					</div>
					<div class="context phone-example" style="background: var(--grad)">
						<span class="phone-time">09.41</span>
						<small>{t.phone}</small>
					</div>
				</div>
			</div>
			<div class="output-panel">
				<div class="group output">
					<h2>{t.output}</h2>
					<label class="select-row">
						<span>{t.exportFormat}</span>
						<select bind:value={exportFormat}>
							<option value="css">CSS</option>
							<option value="variables">CSS variables</option>
							<option value="tailwind">Tailwind v4</option>
							<option value="dtcg">DTCG JSON</option>
						</select>
					</label>
					<label class="select-row">
						<span>{t.tokenName}</span><input type="text" bind:value={tokenName} />
					</label>
					<pre><code>{exportText}</code></pre>
					<Button onclick={copyCss}>{exportFormat === 'css' ? t.copyCss : t.copyText}</Button>
					<div class="row-actions">
						<button type="button" class="ghost" onclick={copyShareLink}>{t.shareLink}</button>
						<button type="button" class="ghost" onclick={undo} disabled={!undoStack.length}>
							{t.undo}
						</button>
						<button type="button" class="ghost" onclick={redo} disabled={!redoStack.length}>
							{t.redo}
						</button>
						<label class="ghost file-label">
							{t.importPalette}
							<input
								type="file"
								class="visually-hidden"
								accept="application/json,.json"
								onchange={importPalette}
							/>
						</label>
					</div>
					<label class="select-row">
						<span>{t.pngSize}</span>
						<select bind:value={pngSize}>
							<option value="1280x720">1280×720</option>
							<option value="1920x1080">1920×1080</option>
							<option value="3840x2160">3840×2160</option>
							<option value="7680x4320">7680×4320</option>
							<option value="1080x1080">1080×1080</option>
							<option value="1080x1920">1080×1920</option>
							<option value="custom">{t.customSize}</option>
						</select>
					</label>
					{#if pngSize === 'custom'}
						<div class="custom-size">
							<label>
								<span>{t.width}</span>
								<input type="number" min="16" max="7680" bind:value={pngWidth} />
							</label>
							<label>
								<span>{t.height}</span>
								<input type="number" min="16" max="4320" bind:value={pngHeight} />
							</label>
						</div>
					{/if}
					<label class="check-row">
						<input type="checkbox" bind:checked={dithering} />
						<span>{t.dithering}</span>
					</label>
					<div class="row-actions">
						<button type="button" class="ghost" onclick={downloadSvg}>{t.downloadSvg}</button>
						<button type="button" class="ghost" onclick={downloadPng}>{t.downloadPng}</button>
						<button type="button" class="ghost" onclick={downloadJson}>{t.downloadJson}</button>
					</div>
					<p class="hint">{t.formatNote}</p>
					<p class="feedback" aria-live="polite">{feedback}</p>
				</div>

				{#if history.length}
					<div class="group">
						<h2>{t.history}</h2>
						<p class="hint">{t.historyHint}</p>
						<div class="history-grid">
							{#each history as entry, i (i)}
								<button
									type="button"
									class="history-strip"
									style="background: {railCss(entry.stops, entry.space, entry.hue)}"
									aria-label="{t.history} {i + 1}: {entry.stops
										.map((stop) => stop.color)
										.join(', ')}"
									onclick={() => applyHistory(entry)}
								></button>
							{/each}
						</div>
						<button type="button" class="ghost danger" onclick={clearHistory}>
							{t.clearHistory}
						</button>
					</div>
				{/if}
			</div>
		</div>

		<div class="panel-wrap">
			<Panel>
				<div class="controls">
					<div class="group">
						<h2>{t.kind}</h2>
						<div class="segmented" role="group" aria-label={t.kind}>
							{#each [['linear', t.linear], ['radial', t.radial], ['conic', t.conic]] as [value, label] (value)}
								<button
									type="button"
									aria-pressed={gradient.type === value}
									onclick={() => {
										snapshot();
										gradient.type = value as GradientState['type'];
										edited();
									}}
								>
									{label}
								</button>
							{/each}
						</div>
					</div>

					<div class="group">
						<h2>{t.stops}</h2>
						<div
							class="rail"
							style="background: {rail}"
							onpointerdown={railPointerDown}
							role="presentation"
						>
							{#each gradient.stops as s, i (i)}
								<button
									type="button"
									class={['handle', { selected: i === selected }]}
									style="left: clamp(13px, {s.position}%, calc(100% - 13px)); background: {s.color}"
									aria-pressed={i === selected}
									aria-label="{t.stopLabel} {i + 1}: {s.color}, {s.position}%"
									onpointerdown={(e) => handlePointerDown(e, i)}
									onkeydown={(e) => handleKeydown(e, i)}
									onclick={() => (selected = i)}
								></button>
							{/each}
						</div>
						<p class="hint">{t.stopsHint}</p>
						<ul class="stop-list">
							{#each gradient.stops as s, i (i)}
								<li>
									<button
										type="button"
										class={{ selected: i === selected }}
										aria-pressed={i === selected}
										onclick={() => (selected = i)}
									>
										<span class="swatch" style="background: {s.color}"></span>
										<code>{s.color}</code>
										<span class="stop-pos">{s.position}%</span>
									</button>
								</li>
							{/each}
						</ul>
						<div class="stop-editor">
							<label class="color-field">
								<input
									type="color"
									value={stop.color}
									aria-label="{t.stopLabel} {selected + 1}"
									oninput={(e) => {
										stop.color = e.currentTarget.value;
										edited();
									}}
								/>
								<input
									type="text"
									value={stop.color}
									aria-label="Hex, RGB, HSL, OKLCH"
									aria-describedby={hexError ? 'hex-error' : undefined}
									aria-invalid={hexError !== ''}
									onchange={(e) => setHex(e.currentTarget.value)}
								/>
							</label>
							{#if hexError}<p class="error" id="hex-error" aria-live="polite">{hexError}</p>{/if}
							<Slider
								label={t.position}
								bind:value={stop.position}
								min={0}
								max={100}
								unit="%"
								oninput={edited}
							/>
							<Slider
								label={t.opacity}
								bind:value={stop.opacity}
								min={0}
								max={100}
								unit="%"
								oninput={edited}
							/>
							<div class="row-actions">
								<button
									type="button"
									class="ghost"
									onclick={() => addStop()}
									disabled={gradient.stops.length >= 12}
								>
									{t.addStop}
								</button>
								<button
									type="button"
									class="ghost"
									onclick={duplicateStop}
									disabled={gradient.stops.length >= 12}
								>
									{t.duplicateStop}
								</button>
								<button
									type="button"
									class="ghost"
									aria-pressed={Boolean(stop.locked)}
									onclick={() => {
										stop.locked = !stop.locked;
										edited();
									}}
								>
									{stop.locked ? t.unlockStop : t.lockStop}
								</button>
								<button
									type="button"
									class="ghost danger"
									onclick={removeStop}
									disabled={gradient.stops.length <= 2}
								>
									{t.removeStop}
								</button>
							</div>
						</div>
					</div>

					<div class="group">
						{#if gradient.type !== 'radial'}
							<Slider
								label={t.angle}
								bind:value={gradient.angle}
								min={0}
								max={360}
								unit="°"
								oninput={edited}
							/>
							<NumberInput
								label={t.angle}
								bind:value={gradient.angle}
								min={0}
								max={360}
								unit="°"
								rangeError={t.rangeError}
								onchange={edited}
							/>
							<div class="quick-angles" role="group" aria-label={t.angle}>
								{#each [0, 45, 90, 135, 180, 270] as angle (angle)}
									<button
										type="button"
										aria-pressed={gradient.angle === angle}
										onclick={() => {
											gradient.angle = angle;
											edited();
										}}
									>
										{angle}°
									</button>
								{/each}
							</div>
						{/if}
						{#if gradient.type !== 'linear'}
							<Slider
								label={t.centerX}
								bind:value={gradient.centerX}
								min={-50}
								max={150}
								unit="%"
								oninput={edited}
							/>
							<Slider
								label={t.centerY}
								bind:value={gradient.centerY}
								min={-50}
								max={150}
								unit="%"
								oninput={edited}
							/>
							<NumberInput
								label={t.centerX}
								bind:value={gradient.centerX}
								min={-50}
								max={150}
								unit="%"
								rangeError={t.rangeError}
								onchange={edited}
							/>
							<NumberInput
								label={t.centerY}
								bind:value={gradient.centerY}
								min={-50}
								max={150}
								unit="%"
								rangeError={t.rangeError}
								onchange={edited}
							/>
						{/if}
						{#if gradient.type === 'radial'}
							<div class="segmented" role="group" aria-label={t.shape}>
								<button
									type="button"
									aria-pressed={gradient.shape === 'ellipse'}
									onclick={() => {
										gradient.shape = 'ellipse';
										edited();
									}}
								>
									{t.ellipse}
								</button>
								<button
									type="button"
									aria-pressed={gradient.shape === 'circle'}
									onclick={() => {
										gradient.shape = 'circle';
										edited();
									}}
								>
									{t.circle}
								</button>
							</div>
							<label class="select-row">
								<span>{t.radialSize}</span><select
									value={gradient.radialSize ?? 'farthest-corner'}
									onchange={(e) => {
										gradient.radialSize = e.currentTarget.value as GradientState['radialSize'];
										edited();
									}}
								>
									<option value="closest-side">closest-side</option><option value="farthest-side">
										farthest-side
									</option><option value="closest-corner">closest-corner</option><option
										value="farthest-corner"
									>
										farthest-corner
									</option>
								</select>
							</label>
						{/if}
					</div>

					<div class="group">
						<h2>{t.space}</h2>
						<div class="segmented" role="group" aria-label={t.space}>
							<button
								type="button"
								aria-pressed={gradient.space === 'oklch'}
								onclick={() => {
									gradient.space = 'oklch';
									edited();
								}}
							>
								OKLCH
							</button>
							<button
								type="button"
								aria-pressed={gradient.space === 'srgb'}
								onclick={() => {
									gradient.space = 'srgb';
									edited();
								}}
							>
								sRGB
							</button>
						</div>
						<p class="hint">{t.spaceHint}</p>
						{#if gradient.space === 'oklch'}
							<label class="select-row">
								<span>{t.huePath}</span>
								<select bind:value={gradient.hue} onchange={edited}>
									{#each hueOptions as option (option.value)}
										<option value={option.value}>{option.label()}</option>
									{/each}
								</select>
							</label>
						{/if}
						<div class="random-row">
							<label>
								<span>{t.seed}</span>
								<input type="number" bind:value={seed} />
							</label>
							<button type="button" class="ghost" onclick={randomize}>{t.random}</button>
						</div>
					</div>
				</div>
			</Panel>
		</div>
	</section>

	<section id="preset" class="presets">
		<h2 class="section-title">{t.presetHeading}</h2>
		<p class="hint">{t.presetNote}</p>
		<div class="preset-grid">
			{#each presets as preset (preset.id)}
				<button
					type="button"
					class={['preset', { selected: activePreset === preset.id }]}
					aria-pressed={activePreset === preset.id}
					onclick={() => applyPreset(preset)}
				>
					<span class="preset-strip" style="background: {presetCss(preset)}"></span>
					<span class="preset-name">{preset.name[lang]}</span>
					<small>
						{preset.source === 'valchora' ? t.fromValchora : t.fromGradfold} · linear · OKLCH
					</small>
				</button>
			{/each}
		</div>
	</section>

	<section id="penjelasan" class="about">
		<h2 class="section-title">{t.aboutHeading}</h2>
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
	<p>{t.footer}</p>
</footer>

<div class="mobile-bar">
	<button type="button" class="ghost" onclick={randomize}>{t.random}</button>
	<Button onclick={copyCss}>{t.copyCss}</Button>
</div>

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
		z-index: 10;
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
	}

	main {
		max-width: 80rem;
		margin: 0 auto;
		padding: 24px 24px 48px;
	}

	.intro h1 {
		font-size: 1.75rem;
		margin: 0 0 8px;
		letter-spacing: -0.01em;
	}

	.intro p {
		margin: 0 0 24px;
		color: var(--color-muted);
		max-width: 44rem;
		line-height: 1.5;
	}

	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 380px;
		gap: 24px;
		align-items: start;
	}

	.preview {
		position: relative;
		aspect-ratio: 16 / 10;
		border-radius: var(--radius-panel);
		border: 1px solid var(--color-border);
		overflow: hidden;
		touch-action: pan-y;
	}

	.preview.checker {
		background-image: var(--grad), repeating-conic-gradient(#c9c9c9 0% 25%, #ffffff 0% 50%);
		background-size:
			auto,
			24px 24px;
	}

	.preview-toggle {
		margin-bottom: 12px;
		max-width: 320px;
	}

	.shader-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
	}

	.shader-note {
		margin-top: 12px;
	}

	.center-marker {
		position: absolute;
		width: 18px;
		height: 18px;
		border: 2px solid #fff;
		border-radius: 50%;
		box-shadow: 0 0 0 2px rgb(0 0 0 / 0.45);
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.contrast {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
		align-items: baseline;
		margin: 12px 0 0;
		font-size: 0.875rem;
	}

	.contrast strong {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
	}

	.contrast .bad {
		color: var(--color-warning);
	}

	.contrast small {
		color: var(--color-muted);
		font-size: 0.8125rem;
	}

	.section-title {
		font-size: 1.25rem;
		margin: 32px 0 12px;
	}

	.contexts {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}

	.context {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		background: var(--color-surface-muted);
		padding: 16px;
		min-height: 150px;
		box-sizing: border-box;
	}

	.card-example {
		padding: 0;
		overflow: hidden;
		background: var(--color-background);
	}

	.card-strip {
		height: 56px;
	}

	.card-example strong,
	.card-example p {
		display: block;
		margin: 12px 16px 0;
	}

	.card-example p {
		color: var(--color-muted);
		font-size: 0.875rem;
		line-height: 1.5;
		margin-bottom: 16px;
	}

	.button-example {
		display: flex;
		flex-direction: column;
		gap: 20px;
		align-items: flex-start;
		justify-content: center;
	}

	.button-example .example-button {
		border: 0;
		border-radius: var(--radius-control);
		color: #fff;
		font: inherit;
		font-weight: 600;
		padding: 10px 18px;
		min-height: 44px;
		cursor: pointer;
		text-shadow: 0 1px 2px rgb(0 0 0 / 0.35);
	}

	.gradient-text {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		background: var(--grad);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	.text-example {
		color: #fff;
		display: flex;
		flex-direction: column;
		gap: 8px;
		justify-content: center;
		text-shadow: 0 1px 3px rgb(0 0 0 / 0.4);
	}

	.text-example strong {
		font-size: 1.25rem;
	}

	.phone-example {
		color: #fff;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		text-shadow: 0 1px 3px rgb(0 0 0 / 0.4);
	}

	.phone-time {
		font-size: 1.75rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.controls {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.group + .group {
		border-top: 1px solid var(--color-border);
		padding-top: 20px;
	}

	.group h2 {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.segmented {
		display: flex;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
	}

	.segmented button {
		flex: 1;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		min-height: 44px;
		padding: 8px 10px;
		border: 0;
		background: var(--color-surface-muted);
		color: var(--color-text);
		cursor: pointer;
		transition:
			background 160ms ease-out,
			color 160ms ease-out;
	}

	.segmented button + button {
		border-left: 1px solid var(--color-border);
	}

	.segmented button[aria-pressed='true'] {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.segmented.small button {
		min-height: 40px;
		padding: 6px 12px;
		flex: none;
	}

	.rail {
		position: relative;
		height: 44px;
		border-radius: var(--radius-control);
		border: 1px solid var(--color-border-strong);
		cursor: copy;
		touch-action: none;
	}

	.handle {
		position: absolute;
		top: 50%;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		border: 3px solid #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.4);
		transform: translate(-50%, -50%);
		cursor: grab;
		padding: 0;
		touch-action: none;
	}

	.handle.selected {
		box-shadow:
			0 0 0 2px var(--color-accent),
			0 0 0 4px var(--color-background);
	}

	.hint {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--color-muted);
	}

	.stop-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.stop-list button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font: inherit;
		font-size: 0.8125rem;
		min-height: 40px;
		padding: 6px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		cursor: pointer;
	}

	.stop-list button.selected {
		border: 2px solid var(--color-accent);
		padding: 5px 9px;
	}

	.swatch {
		width: 18px;
		height: 18px;
		border-radius: 4px;
		border: 1px solid var(--color-border-strong);
	}

	.stop-pos {
		font-family: var(--font-mono);
		color: var(--color-muted);
	}

	.stop-editor {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.color-field {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.color-field input[type='color'] {
		width: 52px;
		height: 44px;
		padding: 2px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		cursor: pointer;
	}

	.color-field input[type='text'] {
		flex: 1;
		min-height: 44px;
		padding: 0 12px;
		font-family: var(--font-mono);
		font-size: 1rem;
		color: var(--color-text);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		box-sizing: border-box;
	}

	.error {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--color-danger);
	}

	.row-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.ghost {
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		min-height: 44px;
		padding: 8px 14px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		cursor: pointer;
	}

	.ghost:hover:not(:disabled) {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.ghost:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.ghost.danger:hover:not(:disabled) {
		border-color: var(--color-danger);
		color: var(--color-danger);
	}

	.quick-angles {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}

	.quick-angles button {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		min-height: 40px;
		padding: 6px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-surface-muted);
		color: var(--color-text);
		cursor: pointer;
	}

	.quick-angles button[aria-pressed='true'] {
		border: 2px solid var(--color-accent);
		padding: 5px 9px;
	}

	.select-row,
	.random-row label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.select-row select,
	.random-row input {
		min-height: 44px;
		padding: 0 10px;
		font: inherit;
		font-size: 1rem;
		color: var(--color-text);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
	}

	.random-row {
		display: flex;
		gap: 8px;
		align-items: end;
	}

	.random-row label {
		flex: 1;
		flex-direction: column;
		align-items: stretch;
		gap: 4px;
	}

	.random-row input {
		font-family: var(--font-mono);
		width: 100%;
		box-sizing: border-box;
	}

	.output pre {
		margin: 0;
		padding: 12px;
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		overflow-x: auto;
	}

	.output code {
		font-size: 0.8125rem;
		line-height: 1.6;
		white-space: pre-wrap;
		word-break: break-all;
	}

	.custom-size {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
	}

	.custom-size label {
		display: grid;
		gap: 6px;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.custom-size input {
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
	}

	.check-row {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 0.875rem;
		font-weight: 500;
		min-height: 44px;
		cursor: pointer;
	}

	.check-row input {
		width: 20px;
		height: 20px;
		accent-color: var(--color-accent);
	}

	.file-label {
		display: inline-flex;
		align-items: center;
	}

	.history-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 8px;
	}

	.history-strip {
		height: 44px;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		cursor: pointer;
		padding: 0;
	}

	.history-strip:hover {
		border-color: var(--color-accent);
	}

	.feedback {
		margin: 0;
		min-height: 1.25rem;
		font-size: 0.875rem;
		color: var(--color-success);
	}

	.presets .hint {
		max-width: 44rem;
		margin-bottom: 16px;
	}

	.preset-grid {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 12px;
	}

	.preset {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 8px;
		text-align: left;
		font: inherit;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		background: var(--color-surface-muted);
		color: var(--color-text);
		cursor: pointer;
		transition: border-color 160ms ease-out;
	}

	.preset:hover {
		border-color: var(--color-accent);
	}

	.preset.selected {
		border: 2px solid var(--color-accent);
		padding: 7px;
	}

	.preset-strip {
		display: block;
		height: 52px;
		border-radius: var(--radius-control);
		border: 1px solid var(--color-border);
	}

	.preset-name {
		font-size: 0.875rem;
		font-weight: 600;
	}

	.preset small {
		font-size: 0.75rem;
		color: var(--color-muted);
	}

	.about-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 24px;
	}

	.about article {
		border-top: 2px solid var(--color-accent);
		padding-top: 12px;
	}

	.about h3 {
		margin: 0 0 8px;
		font-size: 1rem;
	}

	.about p {
		margin: 0;
		color: var(--color-muted);
		line-height: 1.6;
		font-size: 0.9375rem;
	}

	footer {
		border-top: 1px solid var(--color-border);
		padding: 20px 24px 32px;
		color: var(--color-muted);
		font-size: 0.875rem;
	}

	footer p {
		max-width: 80rem;
		margin: 0 auto;
	}

	.mobile-bar {
		display: none;
	}

	@media (max-width: 1023px) {
		.tool {
			grid-template-columns: minmax(0, 1fr);
		}

		.contexts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.preset-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.mobile-bar {
			display: flex;
			gap: 8px;
			position: sticky;
			bottom: 0;
			padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
			background: var(--color-background);
			border-top: 1px solid var(--color-border);
			z-index: 10;
		}

		.mobile-bar :global(button) {
			flex: 1;
			min-height: 48px;
		}
	}

	@media (max-width: 640px) {
		header {
			padding: 10px 16px;
			gap: 12px;
			flex-wrap: wrap;
		}

		.brand small,
		nav {
			display: none;
		}

		.header-actions {
			margin-left: auto;
		}

		main {
			padding: 20px 16px 32px;
		}

		.preset-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.about-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.segmented button:focus-visible {
		outline-offset: -2px;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.file-label:focus-within {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.output-panel {
		margin-top: 24px;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		padding: 1.25rem;
		display: grid;
		gap: 24px;
	}

	@media (max-width: 1023px) {
		.tool {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}

		.preview-column {
			display: contents;
		}

		.preview-toggle {
			order: 1;
		}

		.preview {
			order: 2;
		}

		.shader-note {
			order: 3;
		}

		.contrast {
			order: 4;
		}

		.panel-wrap {
			order: 5;
		}

		.contexts-wrap {
			order: 6;
		}

		.output-panel {
			order: 7;
			margin-top: 0;
		}
	}
	/* Alat satu layar di desktop: pratinjau dan kontrol
	   setinggi layar, tiap kolom bergulir di dalam dirinya. */
	.intro {
		display: flex;
		align-items: baseline;
		gap: 16px;
		flex-wrap: wrap;
	}

	.intro h1 {
		margin: 0;
	}

	.intro p {
		margin: 0;
		flex: 1;
		min-width: 260px;
	}

	.tool {
		height: calc(100dvh - 170px);
		min-height: 540px;
		margin-top: 16px;
		grid-template-rows: minmax(0, 1fr);
		align-items: stretch;
	}

	.preview-column,
	.panel-wrap {
		overflow-y: auto;
		min-height: 0;
		height: 100%;
		padding-right: 4px;
		scrollbar-width: thin;
	}

	@media (max-width: 1023px) {
		.tool {
			height: auto;
			min-height: 0;
		}

		.preview-column,
		.panel-wrap {
			overflow: visible;
			padding-right: 0;
		}
	}
</style>
