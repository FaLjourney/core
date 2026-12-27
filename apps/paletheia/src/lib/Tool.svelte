<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		Check,
		ChevronLeft,
		ChevronRight,
		Copy,
		Dices,
		Download,
		FileUp,
		ImagePlus,
		Info,
		Link,
		Lock,
		LockOpen,
		Minus,
		Moon,
		Pencil,
		Pipette,
		Plus,
		Shuffle,
		Sun,
		Trash2,
		Undo2,
		X
	} from '@lucide/svelte';
	import { track } from '#lib/analytics.ts';
	import {
		contrastRatio,
		CVD_MODES,
		formatColor,
		HARMONIES,
		normalizeHex,
		parseColorInput,
		parseHex,
		readableOn,
		SCALE_STEPS,
		similarPairs,
		simulateCvd,
		toOklch,
		type CvdMode
	} from '#lib/color.ts';
	import { copy, fill, type Lang } from '#lib/copy.ts';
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
		markProblems,
		parseImportPreview,
		passingStep,
		randomBaseHex,
		randomize,
		ROLE_NAMES,
		scaleFor,
		sheetNameSize,
		validateNames,
		withHex,
		type ImportPreview,
		type PaletteState
	} from '#lib/palette.ts';
	import { getStoredThemeMode, setStoredThemeMode, type ThemeMode } from '#lib/theme.ts';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(copy[lang]);

	// Tiap bagian memakai satu warna merek. Gambar dan ekspor tugas sekali jalan, jadi terbuka sebagai
	// pop-up; sisanya tetap di halaman supaya terlihat saat palet diubah.
	const SECTIONS = [
		{ id: 'skala', tone: '--pink' },
		{ id: 'kontras', tone: '--coral' },
		{ id: 'antarmuka', tone: '--yellow' },
		{ id: 'gambar', tone: '--lime' },
		{ id: 'ekspor', tone: '--sky' },
		{ id: 'penjelasan', tone: undefined }
	] as const;
	const popup = (id: 'gambar' | 'ekspor') => document.getElementById(id) as HTMLDialogElement;

	// --- Palet: diganti utuh lewat change(), jadi setiap perubahan bisa diurungkan ---
	let palette = $state.raw<PaletteState>(defaultState());
	let past = $state.raw<PaletteState[]>([]);
	let selected = $state(0);
	let baseText = $state(defaultState().base.toUpperCase());
	let baseError = $state(false);
	let nameError = $state(false);

	const sel = $derived(palette.colors[selected]);
	const upper = $derived(palette.colors.map((color) => color.hex.toUpperCase()));
	const allLocked = $derived(palette.colors.every((color) => color.locked));
	const nameProblems = $derived(validateNames(palette));
	const near = $derived(lookalikes(palette.colors.map((color) => color.hex)));
	// Lebar kolom dipakai bersama oleh generator, pita, skala, dan matriks, jadi selalu lurus.
	const cols = $derived(
		palette.colors.map((_, i) => (i === selected ? 'var(--open)' : 'minmax(0, 1fr)')).join(' ')
	);
	const mixes = $derived(
		HARMONIES.map((id) => ({ id, colors: applyHarmony(palette, { harmony: id }).colors }))
	);

	function change(next: PaletteState, message?: string) {
		past = [...past.slice(-49), palette];
		show(next);
		if (message) say(message);
	}

	function show(next: PaletteState) {
		palette = next;
		const last = next.colors.length - 1;
		selected = Math.min(selected, last);
		textIdx = Math.min(textIdx, last);
		bgIdx = Math.min(bgIdx, last);
		baseText = next.base.toUpperCase();
		baseError = nameError = false;
	}

	function undo() {
		const previous = past.at(-1);
		if (!previous) return;
		past = past.slice(0, -1);
		show(previous);
		say(t.undoDone);
	}

	function setHex(i: number, hex: string, message?: string) {
		const colors = palette.colors.map((color, j) => (j === i ? withHex(color, hex) : color));
		change({ ...palette, colors }, message);
	}

	/** Untuk tiap warna: nama warna lain yang nyaris sama dengannya, bila ada. */
	function lookalikes(hexes: string[]) {
		const names: (string | undefined)[] = hexes.map(() => undefined);
		for (const [a, b] of similarPairs(hexes)) {
			names[a] ??= palette.colors[b].name;
			names[b] ??= palette.colors[a].name;
		}
		return names;
	}

	function select(i: number) {
		selected = i;
		nameError = false;
	}

	function submitBase(event: SubmitEvent) {
		event.preventDefault();
		const hex = normalizeHex(baseText);
		if (hex) applyBase(hex);
		else baseError = true;
	}

	function applyBase(base: string) {
		change(applyHarmony(palette, { base }), t.baseDone);
	}

	function changeCount(delta: 1 | -1) {
		const next = palette.colors.length + delta;
		if (next < 3) return say(t.minColors, 'warn');
		if (next > 8) return say(t.maxColors, 'warn');
		if (delta < 0) return remove(next);
		const used = new Set(palette.colors.map((color) => color.name));
		const name = ROLE_NAMES.find((role) => !used.has(role)) ?? `color-${next}`;
		// Warna baru mengikuti harmoni; warna lama dipertahankan apa adanya.
		const kept = palette.colors.map((color) => ({ ...color, locked: true }));
		const grown = applyHarmony({
			...palette,
			colors: [...kept, { hex: '#888888', name, locked: false }]
		});
		change({ ...palette, colors: [...palette.colors, grown.colors[next - 1]] });
		selected = next - 1;
	}

	async function remove(i: number) {
		const color = palette.colors[i];
		if (palette.colors.length <= 3) return say(t.minColors, 'warn');
		if (color.locked && !confirm(fill(t.confirmDeleteLocked, { name: color.name }))) return;
		change({ ...palette, colors: palette.colors.filter((_, j) => j !== i) });
		await tick();
		// Tombol Hapus ikut hilang saat warna terakhir dihapus; fokus pindah ke warna terdekat.
		if (document.activeElement === document.body)
			document.getElementById(`pick-${selected}`)?.focus();
	}

	function toggleLock(i: number) {
		const colors = palette.colors.map((color, j) =>
			j === i ? { ...color, locked: !color.locked } : color
		);
		change({ ...palette, colors });
	}

	function rename(name: string) {
		nameError = !isValidTokenName(name);
		if (nameError || name === sel.name) return;
		const colors = palette.colors.map((color, j) => (j === selected ? { ...color, name } : color));
		change({ ...palette, colors });
	}

	/** Pindahkan warna, lalu kembalikan fokus ke kontrol yang sama di tempat barunya. */
	async function move(from: number, dir: 1 | -1, control = `pick-${from + dir}`) {
		const to = from + dir;
		if (to < 0 || to >= palette.colors.length) return;
		const colors = [...palette.colors];
		[colors[from], colors[to]] = [colors[to], colors[from]];
		change({ ...palette, colors });
		selected = to;
		await tick();
		const target = document.getElementById(control) as HTMLButtonElement | null;
		(target?.disabled ? document.getElementById(`pick-${to}`) : target)?.focus();
	}

	// --- Pesan singkat di bilah atas: tidak menggeser atau menutupi alat ---
	type Tone = 'ok' | 'warn' | 'error';
	let status = $state.raw<{ text: string; tone: Tone } | null>(null);
	let statusTimer: ReturnType<typeof setTimeout> | undefined;

	function say(text: string, tone: Tone = 'ok') {
		status = { text, tone };
		clearTimeout(statusTimer);
		statusTimer = setTimeout(() => (status = null), tone === 'ok' ? 4000 : 8000);
	}

	async function copyText(text: string, done = fill(t.copied, { text }), failed?: string) {
		try {
			await navigator.clipboard.writeText(text);
			say(done);
			return true;
		} catch {
			say(failed ?? fill(t.copyFailed, { text }), 'error');
			return false;
		}
	}

	function report(exportType?: string) {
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

	// --- Tautan berbagi dan bahasa: isi palet dibawa di fragment alamat ---
	const cleanHash = `#p=${encodeState(defaultState())}`;
	const shareHash = $derived(`#p=${encodeState(palette)}` as const);

	async function shareLink() {
		if (await copyText(`${location.origin}/${lang}/${shareHash}`, t.linkCopied, t.linkCopyFailed))
			report('share');
		await goto(resolve(`${lang}/${shareHash}`), { shallow: true, replace: true });
	}

	function readHash() {
		const encoded = location.hash.match(/^#p=(.+)$/)?.[1];
		if (!encoded) return null;
		const state = decodeState(encoded);
		if (!state) say(t.hashInvalid, 'error');
		return state;
	}

	/** Gulir ke bagian tanpa menyentuh fragment, karena fragment menyimpan isi palet. */
	function jump(event: MouseEvent) {
		const target = document.querySelector<HTMLElement>(
			(event.currentTarget as HTMLAnchorElement).hash
		);
		if (!target) return;
		event.preventDefault();
		target.scrollIntoView();
		target.focus({ preventScroll: true });
	}

	// --- Tema: ikut perangkat sampai pengguna memilih sendiri ---
	const deviceDark = new MediaQuery('(prefers-color-scheme: dark)');
	let mode = $state<ThemeMode | null>(null);
	const dark = $derived(mode ? mode === 'dark' : deviceDark.current);

	function toggleTheme() {
		mode = dark ? 'light' : 'dark';
		setStoredThemeMode(mode);
		document.documentElement.dataset.theme = mode;
	}

	onMount(() => {
		mode = getStoredThemeMode();
		const shared = readHash();
		if (shared) show(shared);
		report();
	});

	// --- Sunting satu warna ---
	let dialog = $state<HTMLDialogElement>();
	let editText = $state('');
	let editError = $state(false);
	let lch = $state.raw({ l: 0, c: 0, h: 0 });
	const edited = $derived(parseColorInput(editText));

	function openEditor() {
		setEditText(sel.hex.toUpperCase());
		dialog?.showModal();
	}

	/** Teks menggerakkan penggeser; slide() menulis balik nilai OKLCH-nya. */
	function setEditText(text: string) {
		editText = text;
		editError = false;
		const parsed = parseColorInput(text);
		if (parsed) lch = toOklch(parseHex(parsed.hex)!);
	}

	function slide(part: 'l' | 'c', value: number) {
		lch = { ...lch, [part]: value };
		editText = `oklch(${lch.l.toFixed(3)} ${lch.c.toFixed(3)} ${lch.h.toFixed(1)})`;
		editError = false;
	}

	function applyEdit(event: SubmitEvent) {
		event.preventDefault();
		if (!edited) return void (editError = true);
		setHex(selected, edited.hex);
		dialog?.close();
		if (edited.outOfGamut) say(t.outOfGamut, 'warn');
	}

	// --- Kontras: indeks negatif adalah hitam (-1) dan putih (-2), bukan warna palet ---
	let textIdx = $state(4);
	let bgIdx = $state(3);
	const texts = $derived([
		...palette.colors.map((color, id) => ({ ...color, id })),
		{ id: -1, name: t.black, hex: '#000000', locked: true },
		{ id: -2, name: t.white, hex: '#ffffff', locked: true }
	]);
	const pairText = $derived(texts.find((color) => color.id === textIdx) ?? texts[0]);
	const pairBg = $derived(palette.colors[bgIdx]);
	const ratio = $derived(contrastRatio(pairText.hex, pairBg.hex));
	/** Hitam dan putih tidak punya skala, jadi latarnya yang disarankan berubah. */
	const fix = $derived.by(() => {
		if (ratio >= 4.5) return null;
		const i = textIdx < 0 ? bgIdx : textIdx;
		const step = passingStep(palette.colors[i], textIdx < 0 ? pairText.hex : pairBg.hex);
		return step && { ...step, i, name: palette.colors[i].name };
	});
	const criteria = $derived([
		{ label: t.normalText, aa: 4.5, aaa: 7 },
		{ label: t.largeText, aa: 3, aaa: 4.5 },
		{ label: t.uiComponent, aa: 3, aaa: null }
	]);

	// --- Penglihatan warna dan contoh antarmuka ---
	const visions = $derived(
		[null, ...CVD_MODES].map((id) => {
			const hexes = palette.colors.map(({ hex }) => (id ? simulateCvd(hex, id) : hex));
			return { id, label: id ? t.cvd[id] : t.original, hexes, near: lookalikes(hexes) };
		})
	);
	let view = $state<CvdMode | null>(null);
	const mock = $derived.by(() => {
		const role = (name: string, position: number) =>
			palette.colors.find((color) => color.name === name) ??
			palette.colors[Math.min(position, palette.colors.length - 1)];
		const seen = (hex: string) => (view ? simulateCvd(hex, view) : hex);
		const surface = role('surface', 3);
		const text = role('text', 4);
		const passes = contrastRatio(text.hex, surface.hex) >= 4.5;
		const step = passes ? null : passingStep(text, surface.hex);
		return {
			surface: seen(surface.hex),
			text: seen(passes ? text.hex : (step?.hex ?? readableOn(surface.hex))),
			primary: seen(role('primary', 0).hex),
			accent: seen(role('accent', 2).hex),
			cards: palette.colors
				.filter((color) => color !== surface)
				.map((color) => ({ name: color.name, hex: color.hex, seen: seen(color.hex) })),
			note:
				step &&
				fill(t.previewAdjusted, {
					name: text.name,
					bg: surface.name,
					step: step.step,
					hex: step.hex.toUpperCase()
				})
		};
	});

	// --- Gambar lokal ---
	let image = $state.raw<{
		url: string;
		name: string;
		sample: CanvasRenderingContext2D;
	} | null>(null);
	let pixels: Uint8ClampedArray | null = null;
	let reading = $state(false);
	let extractCount = $state(5);
	let extracted = $state.raw<string[]>([]);

	function shrink(bitmap: ImageBitmap, side: number) {
		const ratio = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement('canvas');
		canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
		canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
		const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
		ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		return ctx;
	}

	async function loadImage(file: File | undefined) {
		if (!file) return;
		if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return say(t.imageInvalid, 'error');
		reading = true;
		try {
			const bitmap = await createImageBitmap(file);
			// Diperkecil sebelum analisis supaya gambar besar tidak membekukan tab.
			const small = shrink(bitmap, 160);
			const { width, height } = small.canvas;
			const { data } = small.getImageData(0, 0, width, height);
			const colors = extractColors(data, extractCount);
			if (!colors.length) return say(t.imageInvalid, 'error');
			if (image) URL.revokeObjectURL(image.url);
			image = { url: URL.createObjectURL(file), name: file.name, sample: shrink(bitmap, 1024) };
			pixels = data;
			extracted = colors;
		} catch {
			say(t.imageInvalid, 'error');
		} finally {
			reading = false;
		}
	}

	function dropImage(event: DragEvent) {
		const file = event.dataTransfer?.files[0];
		if (!file) return;
		event.preventDefault();
		if (!popup('gambar').open) popup('gambar').showModal();
		loadImage(file);
	}

	function applyExtracted(unlockedOnly: boolean) {
		popup('gambar').close();
		if (unlockedOnly) {
			const queue = [...extracted];
			const colors = palette.colors.map((color) =>
				color.locked || !queue.length ? color : withHex(color, queue.shift()!)
			);
			change({ ...palette, colors }, t.extractDone);
			return;
		}
		selected = 0;
		const colors = extracted.map((hex, i) => ({ hex, name: ROLE_NAMES[i], locked: false }));
		change({ ...palette, base: extracted[0], colors }, t.extractDone);
	}

	function pickPoint(event: MouseEvent) {
		if (!image) return;
		const { width, height } = image.sample.canvas;
		// Gambar ditampilkan dengan object-fit: contain, jadi tepi kosongnya dikurangi dulu.
		const img = event.currentTarget as HTMLImageElement;
		const scale = Math.min(img.clientWidth / width, img.clientHeight / height);
		const x = (event.offsetX - (img.clientWidth - width * scale) / 2) / scale;
		const y = (event.offsetY - (img.clientHeight - height * scale) / 2) / scale;
		if (x < 0 || y < 0 || x >= width || y >= height) return;
		const [r, g, b, a] = image.sample.getImageData(x, y, 1, 1).data;
		if (a < 128) return;
		const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
		setHex(selected, hex, fill(t.picked, { hex: hex.toUpperCase(), name: sel.name }));
	}

	// --- Impor: selalu pratinjau dulu ---
	let importText = $state('');
	let preview = $state.raw<ImportPreview | null>(null);
	let picks = $state<boolean[]>([]);
	const chosen = $derived(preview ? preview.candidates.filter((_, i) => picks[i]) : []);
	const importReady = $derived(
		chosen.length >= 3 && chosen.length <= 8 && chosen.every((c) => !c.problems.length)
	);

	function previewImport() {
		preview = parseImportPreview(importText);
		picks = preview.candidates.map((_, i) => i < 8);
	}

	async function openImport(file: File | undefined) {
		if (!file) return;
		if (file.size > 1024 * 1024) return say(t.importTooLarge, 'error');
		importText = await file.text();
		previewImport();
	}

	/** Kode masalah seperti `line:3` jadi kalimat yang bisa dibaca. */
	function describe(code: string) {
		const [kind, ...rest] = code.split(':');
		return fill(t.importCodes[kind], { value: rest.join(':') });
	}

	function renameCandidate(i: number, name: string) {
		if (!preview) return;
		const candidates = preview.candidates.map((candidate, j) => ({
			...candidate,
			name: j === i ? name.trim() : candidate.name
		}));
		preview = { ...preview, candidates: markProblems(candidates) };
	}

	function applyPreview() {
		if (!preview) return;
		const indices = preview.candidates.map((_, i) => i).filter((i) => picks[i]);
		const next = applyImport(preview, indices, palette.harmony);
		if (!next) return;
		popup('gambar').close();
		selected = 0;
		change(next, t.importDone);
	}

	// --- Ekspor ---
	const FORMATS = {
		dtcg: { label: 'DTCG JSON', ext: 'json', type: 'application/json' },
		css: { label: 'CSS variables', ext: 'css', type: 'text/css' },
		tailwind: { label: 'Tailwind v4', ext: 'css', type: 'text/css' },
		hex: { label: 'HEX', ext: 'txt', type: 'text/plain' }
	};
	type Format = keyof typeof FORMATS;
	let format = $state<Format>('dtcg');
	let withScale = $state(false);
	let asOklch = $state(false);
	let prefix = $state('color');
	let orientation = $state<'horizontal' | 'vertical'>('horizontal');

	const exportText = $derived.by(() => {
		if (format === 'dtcg') return exportDtcg(palette, withScale);
		if (format === 'hex') return exportHexList(palette);
		const options = { scale: withScale, format: asOklch ? 'oklch' : 'hex', prefix } as const;
		return format === 'css' ? exportCss(palette, options) : exportTailwind(palette, options);
	});
	const sheet = $derived(exportSvg(palette, orientation));

	function download(content: BlobPart, ext: string, type: string, exportType: string) {
		const url = URL.createObjectURL(new Blob([content], { type }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `paletheia-palette.${ext}`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 4000);
		report(exportType);
	}

	async function downloadPng() {
		const flat = orientation === 'horizontal';
		const [cellW, cellH] = flat ? [220, 320] : [560, 120];
		const count = palette.colors.length;
		const [width, height] = flat ? [cellW * count, cellH + 44] : [cellW, cellH * count + 44];
		const canvas = document.createElement('canvas');
		canvas.width = width * 2;
		canvas.height = height * 2;
		const ctx = canvas.getContext('2d')!;
		const sans = '"Manrope Variable", system-ui, sans-serif';
		const mono = '"JetBrains Mono Variable", monospace';
		await Promise.all([
			document.fonts.load(`600 22px ${sans}`),
			document.fonts.load(`17px ${mono}`)
		]);
		ctx.scale(2, 2);
		palette.colors.forEach(({ hex, name }, i) => {
			const [x, y] = flat ? [i * cellW, 0] : [0, i * cellH];
			ctx.fillStyle = hex;
			ctx.fillRect(x, y, cellW, cellH);
			ctx.fillStyle = readableOn(hex);
			ctx.font = `600 ${sheetNameSize(name, cellW)}px ${sans}`;
			ctx.fillText(name, x + 20, y + cellH - 48, cellW - 40);
			ctx.font = `17px ${mono}`;
			ctx.fillText(hex.toUpperCase(), x + 20, y + cellH - 20);
		});
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, height - 44, width, 44);
		ctx.fillStyle = '#444444';
		ctx.font = `16px ${sans}`;
		ctx.fillText('Paletheia', 20, height - 17);
		canvas.toBlob((blob) => blob && download(blob, 'png', 'image/png', 'png'));
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<meta property="og:title" content="Paletheia" />
	<meta property="og:description" content={t.ogDescription} />
	<meta property="og:type" content="website" />
	<link rel="canonical" href={`https://paletheia.vercel.app/${lang}/`} />
	<link rel="alternate" hreflang="id" href="https://paletheia.vercel.app/id/" />
	<link rel="alternate" hreflang="en" href="https://paletheia.vercel.app/en/" />
	<link rel="alternate" hreflang="x-default" href="https://paletheia.vercel.app/id/" />
	<meta property="og:url" content={`https://paletheia.vercel.app/${lang}/`} />
	<meta property="og:image" content="https://paletheia.vercel.app/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<svelte:window
	onhashchange={() => {
		const shared = readHash();
		if (shared) change(shared);
	}}
	onkeydown={(event) => {
		if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== 'z')
			return;
		if (dialog?.open || (event.target as HTMLElement).closest('input, textarea, select')) return;
		event.preventDefault();
		undo();
	}}
	ondragover={(event) => event.dataTransfer?.types.includes('Files') && event.preventDefault()}
	ondrop={dropImage}
/>

{#snippet tip(id: string, label: string, text: string)}
	<button
		type="button"
		class="info"
		popovertarget="tip-{id}"
		style="anchor-name:--tip-{id}"
		aria-label={fill(t.infoAbout, { label })}
	>
		<Info size={16} strokeWidth={1.75} aria-hidden="true" />
	</button>
	<p class="tip" id="tip-{id}" popover="auto" style="position-anchor:--tip-{id}">{text}</p>
{/snippet}

{#snippet title(tag: 'h2' | 'h3', id: string, label: string, text: string)}
	<div class="title">
		<!-- Tanpa spasi di antaranya, supaya ikonnya menempel pada kata terakhir. -->
		<svelte:element this={tag} id="{id}-title">{label}</svelte:element>{@render tip(
			id,
			label,
			text
		)}
	</div>
{/snippet}

{#snippet message()}
	<p class={['status', status?.tone]} role="status">{status?.text}</p>
{/snippet}

{#snippet closeButton()}
	<button
		type="button"
		aria-label={t.close}
		onclick={(event) => event.currentTarget.closest('dialog')?.close()}
	>
		<X size={20} strokeWidth={1.75} aria-hidden="true" />
	</button>
{/snippet}

{#snippet swatches()}
	{#each palette.colors as color, i (i)}
		<button
			type="button"
			class={{ open: i === selected }}
			style:--c={color.hex}
			style:--ink={readableOn(color.hex)}
			aria-pressed={i === selected}
			aria-label="{color.name} {upper[i]}"
			onclick={() => select(i)}
		>
			<span>{color.name}</span>
		</button>
	{/each}
{/snippet}

{#snippet imageFile()}
	<label class={['file', !image && 'solid']}>
		<ImagePlus size={16} strokeWidth={1.75} aria-hidden="true" />
		{image ? t.replaceImage : t.chooseImage}
		<input
			type="file"
			class="sr-only"
			accept="image/png,image/jpeg,image/webp"
			onchange={(event) => {
				loadImage(event.currentTarget.files?.[0]);
				event.currentTarget.value = '';
			}}
		/>
	</label>
{/snippet}

<header>
	<a class="brand" href="#alat" data-sveltekit-reload onclick={jump}>
		<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
			<path fill="#ff70a6" d="M0 0h12v32H0z" />
			<path fill="#ff9770" d="M12 0h5v32h-5z" />
			<path fill="#ffd670" d="M17 0h5v32h-5z" />
			<path fill="#e9ff70" d="M22 0h5v32h-5z" />
			<path fill="#70d6ff" d="M27 0h5v32h-5z" />
		</svg>
		Paletheia
	</a>
	<div class="prefs">
		<div class="langs" role="group" aria-label={t.language}>
			{#each ['id', 'en'] as const as code (code)}
				<a
					href={resolve(`${code}/${shareHash === cleanHash ? '' : shareHash}`)}
					hreflang={code}
					lang={code}
					aria-current={code === lang ? 'true' : undefined}
				>
					{code.toUpperCase()}
				</a>
			{/each}
		</div>
		<button
			type="button"
			title={dark ? t.useLight : t.useDark}
			aria-label={dark ? t.useLight : t.useDark}
			onclick={toggleTheme}
		>
			{#if dark}
				<Sun size={18} strokeWidth={1.75} aria-hidden="true" />
			{:else}
				<Moon size={18} strokeWidth={1.75} aria-hidden="true" />
			{/if}
		</button>
	</div>
</header>

<nav aria-label={t.sections}>
	{#each SECTIONS as { id, tone } (id)}
		{#if id === 'gambar' || id === 'ekspor'}
			<button
				type="button"
				aria-haspopup="dialog"
				style:--tone="var({tone})"
				onclick={() => popup(id).showModal()}
			>
				{t.nav[id]}
			</button>
		{:else}
			<a href="#{id}" style:--tone={tone && `var(${tone})`} data-sveltekit-reload onclick={jump}>
				{t.nav[id]}
			</a>
		{/if}
	{/each}
</nav>

{@render message()}

<main style:--cols={cols}>
	<section id="alat" tabindex="-1" aria-labelledby="heading">
		<div class="studio">
			<h1 id="heading">{t.heading}</h1>

			<div class="controls">
				<form class="base" onsubmit={submitBase}>
					<div class="label">
						<label for="base-hex">{t.baseColor}</label>
						{@render tip('base', t.baseColor, t.baseInfo)}
						{#if baseError}<span class="problem" id="base-error" role="alert">
								{t.hexInvalid}
							</span>{/if}
					</div>
					<div class="cells">
						<input
							type="color"
							value={palette.base}
							aria-label="{t.baseColor}: {t.colorPicker}"
							oninput={(event) => (baseText = event.currentTarget.value.toUpperCase())}
							onchange={(event) => applyBase(event.currentTarget.value)}
						/>
						<input
							id="base-hex"
							type="text"
							class="mono"
							autocomplete="off"
							spellcheck="false"
							bind:value={baseText}
							aria-invalid={baseError}
							aria-describedby={baseError ? 'base-error' : undefined}
						/>
						<button type="submit">{t.apply}</button>
					</div>
				</form>

				<div class="harmony">
					<div class="label">
						<span id="harmony-label">{t.harmony}</span>
						{@render tip('harmony', t.harmony, t.harmonyInfo)}
					</div>
					<div class="tiles" role="group" aria-labelledby="harmony-label">
						{#each mixes as { id, colors } (id)}
							<button
								type="button"
								aria-pressed={palette.harmony === id}
								onclick={() => change(applyHarmony(palette, { harmony: id }), t.harmonyDone)}
							>
								<span class="mix" aria-hidden="true">
									{#each colors as { hex }, i (i)}<i style:background={hex}></i>{/each}
								</span>
								{t.harmonies[id]}
							</button>
						{/each}
					</div>
				</div>

				<div class="count" role="group" aria-labelledby="count-label">
					<span id="count-label">{t.count}</span>
					<button type="button" aria-label={t.removeColor} onclick={() => changeCount(-1)}>
						<Minus size={16} strokeWidth={2} aria-hidden="true" />
					</button>
					<output class="mono">{palette.colors.length}</output>
					<button type="button" aria-label={t.addColor} onclick={() => changeCount(1)}>
						<Plus size={16} strokeWidth={2} aria-hidden="true" />
					</button>
				</div>

				<button
					type="button"
					class="go"
					disabled={allLocked}
					onclick={() => change(randomize(palette), t.randomDone)}
				>
					{#if allLocked}
						{t.allLocked}
					{:else}
						<Shuffle size={20} strokeWidth={2} aria-hidden="true" />{t.randomPalette}
					{/if}
				</button>

				<div class="cells more">
					<button
						type="button"
						disabled={allLocked}
						onclick={() => change(randomize(palette, Math.random, randomBaseHex()), t.randomDone)}
					>
						<Dices size={16} strokeWidth={1.75} aria-hidden="true" />{t.randomBase}
					</button>
					<button type="button" disabled={!past.length} onclick={undo}>
						<Undo2 size={16} strokeWidth={1.75} aria-hidden="true" />{t.undo}
					</button>
					<div class="share">
						<button type="button" onclick={shareLink}>
							<Link size={16} strokeWidth={1.75} aria-hidden="true" />{t.share}
						</button>
						{@render tip('share', t.share, t.shareInfo)}
					</div>
				</div>
			</div>

			<div class="stage cols" role="group" aria-label={t.palette}>
				{#each palette.colors as color, i (i)}
					{const open = $derived(i === selected)}
					<div
						class={['spine', { open }]}
						style:--c={color.hex}
						style:--ink={readableOn(color.hex)}
						role="group"
						aria-label={color.name}
					>
						<button
							type="button"
							class="pick"
							id="pick-{i}"
							aria-pressed={open}
							aria-label="{color.name} {upper[i]}"
							onclick={() => select(i)}
							onkeydown={(event) => {
								const dir = { ArrowLeft: -1, ArrowRight: 1 }[event.key] as 1 | -1 | undefined;
								if (dir) move(i, dir);
							}}
						></button>

						<div class="detail">
							{#if open}
								<div class="token">
									<input
										type="text"
										autocomplete="off"
										spellcheck="false"
										value={color.name}
										aria-label={t.tokenName}
										aria-invalid={nameError || nameProblems.includes(`duplicate:${color.name}`)}
										onchange={(event) => rename(event.currentTarget.value.trim())}
									/>
									{@render tip('token', t.tokenName, t.tokenInfo)}
								</div>
							{:else}
								<span class="name">{color.name}</span>
							{/if}

							<div class="code"><span>{upper[i]}</span></div>

							<p class="notes">
								{#if color.hex === palette.base}<span>{t.baseTag}</span>{/if}
								{#if near[i]}<span>{t.similar} {near[i]}</span>{/if}
								{#if open && nameError}
									<strong role="alert">{t.nameInvalid}</strong>
								{:else if open && nameProblems.length}
									<strong role="alert">{t.nameDuplicate}</strong>
								{/if}
							</p>

							{#if open}
								<div class="formats">
									{#each ['rgb', 'hsl', 'oklch'] as const as kind (kind)}
										<button
											type="button"
											aria-label="{fill(t.copyFormat, {
												format: kind.toUpperCase()
											})}: {formatColor(color.hex, kind)}"
											onclick={() => copyText(formatColor(color.hex, kind))}
										>
											<span class="mono">{formatColor(color.hex, kind)}</span>
											<Copy size={14} strokeWidth={1.75} aria-hidden="true" />
										</button>
									{/each}
								</div>
								<div class="acts edit">
									<button type="button" onclick={openEditor}>
										<Pencil size={15} strokeWidth={1.75} aria-hidden="true" />{t.edit}
									</button>
									<button
										type="button"
										disabled={color.hex === palette.base}
										onclick={() => applyBase(color.hex)}
									>
										<Pipette size={15} strokeWidth={1.75} aria-hidden="true" />{t.makeBase}
									</button>
								</div>
								<div class="acts order">
									<button
										type="button"
										id="move-left"
										aria-label={t.moveLeft}
										disabled={i === 0}
										onclick={() => move(i, -1, 'move-left')}
									>
										<ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
									</button>
									<button
										type="button"
										id="move-right"
										aria-label={t.moveRight}
										disabled={i === palette.colors.length - 1}
										onclick={() => move(i, 1, 'move-right')}
									>
										<ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
									</button>
									<button type="button" onclick={() => remove(i)}>
										<Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />{t.delete}
									</button>
								</div>
							{/if}

							<div class="acts main">
								<button
									type="button"
									aria-pressed={color.locked}
									aria-label="{color.locked ? t.locked : t.lock} {color.name}"
									onclick={() => toggleLock(i)}
								>
									{#if color.locked}
										<Lock size={15} strokeWidth={2} aria-hidden="true" />{t.locked}
									{:else}
										<LockOpen size={15} strokeWidth={1.75} aria-hidden="true" />{t.lock}
									{/if}
								</button>
								<button
									type="button"
									aria-label="{t.copyHex} {color.name}"
									onclick={() => copyText(upper[i])}
								>
									<Copy size={15} strokeWidth={1.75} aria-hidden="true" />{open
										? t.copyHex
										: t.copy}
								</button>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<div class="strip" role="group" aria-label={t.palette}>
		<div class="strip-acts">
			<button
				type="button"
				aria-label={t.randomPalette}
				disabled={allLocked}
				onclick={() => change(randomize(palette), t.randomDone)}
			>
				<Shuffle size={15} strokeWidth={2} aria-hidden="true" /><span>{t.randomPalette}</span>
			</button>
			<button type="button" aria-label={t.undo} disabled={!past.length} onclick={undo}>
				<Undo2 size={15} strokeWidth={1.75} aria-hidden="true" /><span>{t.undo}</span>
			</button>
		</div>
		<div class="cols swatches">{@render swatches()}</div>
	</div>

	<section id="skala" tabindex="-1" aria-labelledby="skala-title" style:--tone="var(--pink)">
		<div class="part">
			<div class="rail">
				{@render title('h2', 'skala', t.scaleTitle, t.scaleInfo)}
			</div>
			<div class="axis mono" aria-hidden="true">
				{#each SCALE_STEPS as step (step)}<span>{step}</span>{/each}
			</div>
			<div class="chart cols">
				{#each palette.colors as color, i (i)}
					{#if i === selected}
						<div class="open steps" role="group" aria-label={fill(t.scaleOf, { name: color.name })}>
							{#each scaleFor(color) as { step, hex, isSource } (step)}
								{const HEX = $derived(hex.toUpperCase())}
								{const white = $derived(contrastRatio(hex, '#ffffff').toFixed(1))}
								{const black = $derived(contrastRatio(hex, '#000000').toFixed(1))}
								<div class="step" style:--c={hex} style:--ink={readableOn(hex)}>
									<button
										type="button"
										aria-label={fill(t.copyStep, {
											name: color.name,
											step,
											hex: HEX,
											white,
											black
										}) + (isSource ? `, ${t.source}` : '')}
										onclick={() => copyText(HEX)}
									>
										<span class="mono">{HEX}</span>
										<span class="mono ratios" aria-hidden="true">
											<b style:color="#ffffff">A</b>{white}
											<b style:color="#000000">A</b>{black}
										</span>
										{#if isSource}<em>{t.source}</em>{/if}
									</button>
									<button
										type="button"
										aria-label={fill(t.useStepLabel, { name: color.name, step })}
										onclick={() =>
											setHex(i, hex, fill(t.stepDone, { name: color.name, step, hex: HEX }))}
									>
										{t.useStep}
									</button>
								</div>
							{/each}
						</div>
					{:else}
						<button
							type="button"
							class="steps"
							aria-label={fill(t.scaleOf, { name: color.name })}
							onclick={() => select(i)}
						>
							{#each scaleFor(color) as { step, hex } (step)}
								<span class="mono" style:--c={hex} style:--ink={readableOn(hex)}>
									<span>{hex.toUpperCase()}</span>
								</span>
							{/each}
						</button>
					{/if}
				{/each}
			</div>
		</div>
	</section>

	<section id="kontras" tabindex="-1" aria-labelledby="kontras-title" style:--tone="var(--coral)">
		<div class="part">
			<div class="rail">
				{@render title('h2', 'kontras', t.contrastTitle, `${t.matrixHint}\n\n${t.contrastInfo}`)}
			</div>
			<div class="axis" aria-hidden="true">
				{#each texts as { id, name } (id)}<span>{name}</span>{/each}
			</div>
			<div class="chart matrix" role="table" aria-label={t.matrixLabel}>
				{#each texts as row (row.id)}
					<div class="cols" role="row" aria-label={row.name}>
						{#each palette.colors as col, c (c)}
							{const value = $derived(contrastRatio(row.hex, col.hex))}
							{const level = $derived(value >= 7 ? 'AAA' : value >= 4.5 ? 'AA' : '')}
							<div
								role="cell"
								class={{ open: c === selected }}
								style:--c={col.hex}
								style:--ink={readableOn(col.hex)}
							>
								<button
									type="button"
									aria-pressed={row.id === textIdx && c === bgIdx}
									aria-label="{fill(t.pairText, { text: row.name, bg: col.name })}: {value.toFixed(
										2
									)} {level || t.fail}"
									onclick={() => {
										textIdx = row.id;
										bgIdx = c;
									}}
								>
									<b style:color={row.hex} aria-hidden="true">Aa</b>
									<span class={['mono', level && 'pass']}>{value.toFixed(2)}</span>
									<small>{level}</small>
								</button>
							</div>
						{/each}
					</div>
				{/each}
			</div>
		</div>

		<div class="part">
			<div class="rail pair-controls">
				<label>
					{t.textColor}
					<select bind:value={textIdx}>
						{#each texts as { id, name, hex } (id)}
							<option value={id}>{name} {hex.toUpperCase()}</option>
						{/each}
					</select>
				</label>
				<label>
					{t.bgColor}
					<select bind:value={bgIdx}>
						{#each palette.colors as { name }, i (i)}
							<option value={i}>{name} {upper[i]}</option>
						{/each}
					</select>
				</label>
				{#if fix}
					<div class="field">
						<span id="fix-label">{t.suggestion}</span>
						<button
							type="button"
							class="solid"
							aria-describedby="fix-label"
							onclick={() => setHex(fix.i, fix.hex)}
						>
							{fill(t.applySuggestion, {
								name: fix.name,
								step: fix.step,
								hex: fix.hex.toUpperCase()
							})}
						</button>
					</div>
				{:else if ratio < 4.5}
					<p>{t.noSuggestion}</p>
				{/if}
			</div>
			<div class="pair" style:--c={pairBg.hex} style:--ink={readableOn(pairBg.hex)}>
				<p class="ratio">
					<span class="sr-only">{t.ratioLabel}</span>{ratio.toFixed(2)}<small>:1</small>
				</p>
				<table>
					<caption>{fill(t.pairText, { text: pairText.name, bg: pairBg.name })}</caption>
					<tbody>
						{#each criteria as { label, aa, aaa }, i (label)}
							<tr>
								<th scope="row">{label}</th>
								<td style:color={pairText.hex}>
									{#if i === 0}{t.pairSample}
									{:else if i === 1}<span class="large">{t.pairSampleLarge}</span>
									{:else}<span class="ui">
											<Check size={18} strokeWidth={3} aria-hidden="true" />
										</span>
									{/if}
								</td>
								{#each [['AA', aa], ['AAA', aaa]] as const as [grade, min] (grade)}
									<td>
										{#if min}
											<strong>
												{#if ratio >= min}<Check size={15} strokeWidth={2.5} aria-hidden="true" />
												{:else}<X size={15} strokeWidth={2.5} aria-hidden="true" />{/if}
												{grade}
												{ratio >= min ? t.pass : t.fail}
											</strong>
											<small>{t.min} {min}:1</small>
										{/if}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<div class="part">
			<div class="rail">
				{@render title('h3', 'penglihatan', t.visionTitle, t.visionInfo)}
			</div>
			<div class="axis vision-axis" aria-hidden="true">
				{#each visions as { label } (label)}<span>{label}</span>{/each}
			</div>
			<div class="chart matrix vision" role="table" aria-label={t.visionTitle}>
				{#each visions as { label, hexes, near } (label)}
					<div class="cols" role="row" aria-label={label}>
						{#each hexes as hex, i (i)}
							<div
								role="cell"
								class={{ open: i === selected }}
								style:--c={hex}
								style:--ink={readableOn(hex)}
							>
								<span class="mono">{hex.toUpperCase()}</span>
								{#if near[i]}<small>{t.similar} <span>{near[i]}</span></small>{/if}
							</div>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section
		id="antarmuka"
		tabindex="-1"
		aria-labelledby="antarmuka-title"
		style:--tone="var(--yellow)"
	>
		<div class="part">
			<div class="rail">
				{@render title(
					'h2',
					'antarmuka',
					t.previewTitle,
					t.previewInfo + (mock.note ? `\n\n${mock.note}` : '')
				)}
				<div class="views" role="group" aria-label={t.viewAs}>
					<span>{t.viewAs}</span>
					{#each visions as { id, label } (label)}
						<button type="button" aria-pressed={view === id} onclick={() => (view = id)}>
							{label}
						</button>
					{/each}
				</div>
			</div>
			<div class="mock" style:--c={mock.surface} style:--ink={mock.text}>
				<div class="mock-bar" style:--c={mock.primary} style:--ink={readableOn(mock.primary)}>
					<b>Paletheia</b> <span>{t.previewBar}</span>
				</div>
				<div class="mock-main">
					<div class="mock-body">
						<h3>{t.previewHeading}</h3>
						<p>{t.previewBody}</p>
						<div class="mock-buttons">
							<span style:--c={mock.primary} style:--ink={readableOn(mock.primary)}>
								{t.previewPrimary}
							</span>
							<span style:--c={mock.accent} style:--ink={readableOn(mock.accent)}>
								{t.previewAccent}
							</span>
							<span class="outline">{t.previewOutline}</span>
						</div>
					</div>
					<div class="mock-cards">
						{#each mock.cards as { name, hex, seen }, i (i)}
							<div style:--c={seen} style:--ink={readableOn(seen)}>
								<b>{name}</b><span class="mono">{hex.toUpperCase()}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="about" id="penjelasan" tabindex="-1" aria-labelledby="penjelasan-title">
		{@render title('h2', 'penjelasan', t.aboutTitle, t.sub)}
		{@render title('h3', 'lokal', t.about1Title, t.about1)}
		{@render title('h3', 'hak-pakai', t.about2Title, t.about2)}
		{@render title('h3', 'batas', t.about3Title, t.about3)}
	</section>

	<div class="mobile-bar">
		<button
			type="button"
			class="go"
			disabled={allLocked}
			onclick={() => change(randomize(palette), t.randomDone)}
		>
			<Shuffle size={18} strokeWidth={2} aria-hidden="true" />{t.randomPalette}
		</button>
		<button type="button" aria-haspopup="dialog" onclick={() => popup('ekspor').showModal()}>
			{t.nav.ekspor}
		</button>
	</div>
</main>

<footer>
	<span>{t.footer}</span>
	<span>
		{t.siblings}:
		<a href="https://gradfold.vercel.app">Gradfold</a>,
		<a href="https://diffusora.vercel.app">Diffusora</a>,
		<a href="https://quadpix.vercel.app">Quadpix</a>,
		<a href="https://valchora.vercel.app">Valchora</a>
	</span>
</footer>

<dialog
	class="popup"
	id="gambar"
	closedby="any"
	aria-labelledby="gambar-title"
	style:--tone="var(--lime)"
>
	<div class="dialog-head">
		{@render title('h2', 'gambar', t.imageTitle, t.imageInfo)}
		{@render closeButton()}
		{@render message()}
	</div>
	<div class="sources">
		<div class="drop" aria-busy={reading}>
			{#if image}
				<div class="swatches" role="group" aria-label={t.palette}>{@render swatches()}</div>
				<!-- Mengambil titik butuh penunjuk; hasil ekstraksi di bawahnya bisa dari papan ketik. -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<img src={image.url} alt={image.name} onclick={pickPoint} />
				<ul class="found">
					{#each extracted as hex (hex)}
						<li class="mono" style:--c={hex} style:--ink={readableOn(hex)}>
							{hex.toUpperCase()}
						</li>
					{/each}
				</ul>
				{#if extracted.length < 3}
					<p class="problem" role="alert">{fill(t.imageFew, { n: extracted.length })}</p>
				{/if}
				<label class="field">
					{t.extractCount}
					<select
						bind:value={extractCount}
						onchange={() => pixels && (extracted = extractColors(pixels, extractCount))}
					>
						{#each [3, 4, 5, 6, 7, 8] as n (n)}<option value={n}>{n}</option>{/each}
					</select>
				</label>
				<div class="actions">
					<button
						type="button"
						class="solid"
						disabled={extracted.length < 3}
						onclick={() => applyExtracted(false)}
					>
						{t.applyAll}
					</button>
					<button type="button" disabled={allLocked} onclick={() => applyExtracted(true)}>
						{t.applyUnlocked}
					</button>
					{@render imageFile()}
				</div>
			{:else}
				<div class="empty">
					<ImagePlus size={40} strokeWidth={1.25} aria-hidden="true" />
					<h3>{reading ? t.imageReading : t.dropTitle}</h3>
					<div class="actions">{@render imageFile()}</div>
				</div>
			{/if}
		</div>

		<div class="import">
			<label for="import-text">{t.importLabel}</label>
			<textarea
				id="import-text"
				class="mono"
				spellcheck="false"
				bind:value={importText}
				placeholder="#ff70a6, #ff9770, #ffd670&#10;#e9ff70, #70d6ff"></textarea>
			{#if preview}
				<div class="preview" role="group" aria-label={t.importPreview}>
					<p role="status">
						{preview.candidates.length < 3
							? t.importTooFew
							: fill(t.importChoose, { n: chosen.length })}
					</p>
					{#if preview.errors.length}
						<p class="problem" role="alert">
							{fill(t.importErrors, { list: preview.errors.map(describe).join(', ') })}
						</p>
					{/if}
					<ul>
						{#each preview.candidates as candidate, i (i)}
							{const HEX = $derived(candidate.hex.toUpperCase())}
							{const problem = $derived(candidate.problems[0])}
							<li>
								<label style:--c={candidate.hex} style:--ink={readableOn(candidate.hex)}>
									<input type="checkbox" bind:checked={picks[i]} />
									<span class="mono">{HEX}</span>
								</label>
								<input
									type="text"
									class="mono"
									autocomplete="off"
									spellcheck="false"
									value={candidate.name}
									aria-label={fill(t.importNameLabel, { hex: HEX })}
									aria-invalid={!!problem}
									onchange={(event) => renameCandidate(i, event.currentTarget.value)}
								/>
								{#if candidate.scale}<small>{t.importScale}</small>{/if}
								{#if problem}
									<small class="problem">
										{problem === 'duplicate-name' ? t.importNameDuplicate : t.importNameInvalid}
									</small>
								{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
			<div class="actions">
				<button type="button" class={preview ? undefined : 'solid'} onclick={previewImport}>
					{t.importPreview}
				</button>
				<label class="file">
					<FileUp size={16} strokeWidth={1.75} aria-hidden="true" />
					{t.importFile}
					<input
						type="file"
						class="sr-only"
						accept=".json,.css,.txt"
						onchange={(event) => {
							openImport(event.currentTarget.files?.[0]);
							event.currentTarget.value = '';
						}}
					/>
				</label>
				{#if preview}
					<button type="button" class="solid" disabled={!importReady} onclick={applyPreview}>
						{t.importApply}
					</button>
				{/if}
			</div>
		</div>
	</div>
</dialog>

<dialog
	class="popup"
	id="ekspor"
	closedby="any"
	aria-labelledby="ekspor-title"
	style:--tone="var(--sky)"
>
	<div class="dialog-head">
		{@render title('h2', 'ekspor', t.exportTitle, t.exportInfo)}
		{@render closeButton()}
		{@render message()}
	</div>
	<div class="options">
		<label class="check">
			<input type="checkbox" bind:checked={withScale} />{t.exportScale}
		</label>
		<label class="check"><input type="checkbox" bind:checked={asOklch} />{t.exportOklch}</label>
		<label class="field">
			{t.prefix}
			<input type="text" class="mono" autocomplete="off" spellcheck="false" bind:value={prefix} />
		</label>
	</div>
	<div class="outputs">
		<div class="tokens">
			<div class="cells tabs" role="group" aria-label={t.exportFormat}>
				{#each Object.entries(FORMATS) as [id, { label }] (id)}
					<button
						type="button"
						aria-pressed={format === id}
						onclick={() => (format = id as Format)}
					>
						{label}
					</button>
				{/each}
			</div>
			<textarea
				class="mono"
				readonly
				spellcheck="false"
				aria-label={t.exportTextLabel}
				value={exportText}></textarea>
			{#if nameProblems.length}<p class="problem" role="alert">{t.exportBlocked}</p>{/if}
			<div class="cells">
				<button
					type="button"
					class="solid"
					disabled={!!nameProblems.length}
					onclick={async () => {
						if (await copyText(exportText, t.exportCopied, t.exportCopyFailed)) report(format);
					}}
				>
					<Copy size={16} strokeWidth={1.75} aria-hidden="true" />{t.copyResult}
				</button>
				<button
					type="button"
					disabled={!!nameProblems.length}
					onclick={() => download(exportText, FORMATS[format].ext, FORMATS[format].type, format)}
				>
					<Download size={16} strokeWidth={1.75} aria-hidden="true" />{t.downloadFile}
				</button>
			</div>
		</div>
		<div class="sheet">
			<div class="cells tabs" role="group" aria-label={t.orientation}>
				{#each ['horizontal', 'vertical'] as const as id (id)}
					<button
						type="button"
						aria-pressed={orientation === id}
						onclick={() => (orientation = id)}
					>
						{t[id]}
					</button>
				{/each}
			</div>
			<div class="paper">
				<img
					src="data:image/svg+xml,{encodeURIComponent(sheet)}"
					alt={fill(t.sheetAlt, { names: palette.colors.map((c) => c.name).join(', ') })}
				/>
			</div>
			<div class="cells">
				<button
					type="button"
					disabled={!!nameProblems.length}
					onclick={() => download(sheet, 'svg', 'image/svg+xml', 'svg')}
				>
					<Download size={16} strokeWidth={1.75} aria-hidden="true" />{t.downloadSvg}
				</button>
				<button type="button" disabled={!!nameProblems.length} onclick={downloadPng}>
					<Download size={16} strokeWidth={1.75} aria-hidden="true" />{t.downloadPng}
				</button>
			</div>
		</div>
	</div>
</dialog>

<dialog bind:this={dialog} aria-labelledby="edit-title">
	<form onsubmit={applyEdit}>
		<div class="dialog-head">
			<h2 id="edit-title">{fill(t.editTitle, { name: sel.name })}</h2>
			{@render closeButton()}
		</div>
		<div class="compare">
			<div style:--c={sel.hex} style:--ink={readableOn(sel.hex)}>
				<span>{t.before}</span><b class="mono">{sel.hex.toUpperCase()}</b>
			</div>
			<div style:--c={edited?.hex ?? sel.hex} style:--ink={readableOn(edited?.hex ?? sel.hex)}>
				<p role="status">{edited?.outOfGamut ? t.outOfGamut : ''}</p>
				<span>{t.after}</span><b class="mono">{(edited?.hex ?? sel.hex).toUpperCase()}</b>
			</div>
		</div>
		<div class="dialog-body">
			<label for="edit-value">{t.colorValue}</label>
			<div class="cells">
				<input
					type="color"
					value={edited?.hex ?? sel.hex}
					aria-label={t.colorPicker}
					oninput={(event) => setEditText(event.currentTarget.value.toUpperCase())}
				/>
				<!-- svelte-ignore a11y_autofocus -->
				<input
					id="edit-value"
					type="text"
					class="mono"
					autocomplete="off"
					spellcheck="false"
					autofocus
					value={editText}
					aria-invalid={editError}
					aria-describedby={editError ? 'edit-error' : undefined}
					oninput={(event) => setEditText(event.currentTarget.value)}
				/>
			</div>
			{#if editError}<p class="problem" id="edit-error" role="alert">{t.colorInvalid}</p>{/if}
			<label class="slider">
				{t.lightness} <output class="mono">{lch.l.toFixed(3)}</output>
				<input
					type="range"
					min="0"
					max="1"
					step="0.005"
					value={lch.l}
					oninput={(event) => slide('l', event.currentTarget.valueAsNumber)}
				/>
			</label>
			<label class="slider">
				{t.chroma} <output class="mono">{lch.c.toFixed(3)}</output>
				<input
					type="range"
					min="0"
					max="0.33"
					step="0.002"
					value={lch.c}
					oninput={(event) => slide('c', event.currentTarget.valueAsNumber)}
				/>
			</label>
			<div class="formats">
				{#each ['hex', 'rgb', 'hsl', 'oklch'] as const as kind (kind)}
					<button
						type="button"
						disabled={!edited}
						onclick={() => edited && setEditText(formatColor(edited.hex, kind))}
					>
						<span class="mono">{edited ? formatColor(edited.hex, kind) : kind.toUpperCase()}</span>
					</button>
				{/each}
			</div>
		</div>
		<div class="cells">
			<button type="button" onclick={() => dialog?.close()}>{t.cancel}</button>
			<button type="submit" class="solid">{t.apply}</button>
		</div>
	</form>
</dialog>

<style>
	/* --- Dasar: semua kontrol adalah sel datar. Terpilih = bergaris tebal; hitam penuh hanya untuk
	   tombol utama dan warna yang terkunci --- */
	button,
	.file,
	.langs a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
		padding: 6px 12px;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.2;
		text-decoration: none;
		cursor: pointer;
	}
	button :global(svg),
	.file :global(svg) {
		flex: none;
	}
	button:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	[aria-pressed='true'],
	.langs [aria-current='true'] {
		box-shadow: inset 0 -3px var(--fg);
		font-weight: 800;
	}
	.solid,
	.acts [aria-pressed='true'] {
		background: var(--fg);
		box-shadow: none;
		color: var(--bg);
	}
	@media (hover: hover) {
		button:not(:disabled):hover,
		.file:hover,
		.langs a:hover {
			background: color-mix(in srgb, var(--fg) 8%, var(--bg));
		}
		.solid:not(:disabled):hover,
		.acts [aria-pressed='true']:hover {
			background: color-mix(in srgb, var(--fg) 80%, var(--bg));
		}
	}

	h1,
	h2,
	h3,
	p,
	ul {
		margin: 0;
		padding: 0;
	}
	ul {
		list-style: none;
	}
	h1,
	h2,
	h3 {
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.05;
		text-wrap: balance;
	}
	h3 {
		font-size: 1.5rem;
	}
	small {
		font-size: 0.75rem;
		font-weight: 600;
	}
	.mono {
		font-family: var(--font-mono);
		font-variant-ligatures: none;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	section:focus {
		outline: none;
	}
	/* Lompatan bagian dan fokus papan ketik tidak tertutup bilah yang menempel. */
	section,
	section :is(button, input, select, textarea) {
		scroll-margin: calc(var(--bar) + var(--strip)) 0 var(--dock);
	}
	#alat {
		scroll-margin-top: calc(var(--bar) + var(--nav));
	}
	.strip button {
		scroll-margin-bottom: var(--dock);
	}
	.popup :is(button, input, select, textarea) {
		scroll-margin-top: 72px;
	}

	input[type='text'],
	select,
	textarea {
		width: 100%;
		min-width: 0;
		min-height: 44px;
		padding: 8px 12px;
		border: 1px solid var(--control);
		border-radius: 0;
		background: var(--paper);
		color: var(--text);
		font: inherit;
		font-size: 1rem;
		font-weight: 500;
	}
	.mono:is(input, textarea) {
		font-family: var(--font-mono);
	}
	textarea {
		display: block;
		resize: none;
		line-height: 1.6;
	}
	[aria-invalid='true'] {
		box-shadow: inset 0 -4px var(--coral);
	}
	input[type='color'] {
		flex: none;
		width: 56px;
		height: auto;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	input[type='color']::-webkit-color-swatch-wrapper {
		padding: 0;
	}
	input[type='color']::-webkit-color-swatch {
		border: 0;
		border-radius: 0;
	}
	input[type='color']::-moz-color-swatch {
		border: 0;
		border-radius: 0;
	}
	input[type='checkbox'] {
		flex: none;
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--text);
	}
	input[type='range'] {
		width: 100%;
		height: 32px;
		margin: 0;
		accent-color: var(--text);
	}

	/* Deret sel yang menempel satu sama lain, dipisah garis tipis. */
	.cells {
		display: flex;
		border-top: 1px solid var(--line);
	}
	.cells > * {
		flex: 1 1 0;
	}
	.cells > * + * {
		border-left: 1px solid var(--line);
	}
	.cells > input {
		border-top: 0;
		border-right: 0;
		border-bottom: 0;
	}
	.cells > input[type='color'] {
		flex: none;
	}
	.label {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 32px;
		padding-left: 16px;
		font-size: 0.875rem;
		font-weight: 700;
	}
	/* Pesan galat menimpa baris labelnya, jadi alat tidak bergeser. */
	.label .problem {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		padding: 0 16px;
	}
	.problem {
		background: var(--coral);
		color: #000;
		font-size: 0.8125rem;
		font-weight: 600;
	}
	.info {
		width: 40px;
		min-height: 40px;
		margin: -4px 0;
		padding: 0;
	}
	/* Yang dibalik lingkarannya saja, supaya kotaknya tidak menabrak judul. */
	.info,
	.info:not(:disabled):hover {
		background: none;
		color: inherit;
	}
	.info:is(:hover, :has(+ .tip:popover-open)) :global(svg) {
		color: var(--bg);
	}
	.info:is(:hover, :has(+ .tip:popover-open)) :global(circle) {
		fill: var(--fg);
		stroke: var(--fg);
	}
	.title {
		font-size: 2.25rem;
		line-height: 1.05;
		text-wrap: balance;
	}
	.title:has(> h3) {
		font-size: 1.5rem;
	}
	.title > :first-child {
		display: inline;
		font-size: inherit;
	}
	.title .info {
		margin-right: -12px;
		vertical-align: middle;
	}
	.title .info :global(svg) {
		width: 20px;
		height: 20px;
	}
	.tip {
		inset: auto;
		width: min(320px, calc(100vw - 32px));
		margin: 4px 16px;
		padding: 14px 16px;
		border: 1px solid var(--text);
		background: var(--paper);
		color: var(--text);
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.5;
		white-space: pre-line;
		text-wrap: wrap;
		position-area: block-end span-all;
		position-try-fallbacks: flip-block;
	}
	@supports not (position-area: block-end) {
		.tip {
			inset: 0;
			margin: auto;
		}
	}

	/* Contoh warna: isi dan garisnya diturunkan dari warna itu sendiri. */
	.step,
	.steps > .mono,
	.vision [role='cell'],
	.mock,
	.mock-bar,
	.mock-buttons > span,
	.mock-cards > div,
	.found > li,
	.preview li > label,
	.compare > div {
		--fg: var(--ink);
		--bg: var(--c);
		--line: color-mix(in srgb, var(--ink) 30%, transparent);
		background: var(--c);
		color: var(--ink);
	}
	/* Garis tepi tipis, supaya warna yang hampir putih tetap terlihat di atas putih. */
	.spine::before,
	.swatches > button::before,
	.matrix b {
		background: var(--c);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 14%, transparent);
	}
	/* Kolom palet: satu yang terpilih terbuka lebar, sisanya berbagi rata. */
	.cols {
		display: grid;
		grid-template-columns: var(--cols);
		column-gap: var(--gap);
		min-width: 0;
	}
	.cols > * {
		min-width: 0;
	}

	/* --- Bilah atas --- */
	header {
		position: sticky;
		top: 0;
		z-index: 30;
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		height: var(--bar);
		border-bottom: 1px solid var(--line);
		background: var(--paper);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 16px;
		color: inherit;
		font-size: 1.25rem;
		font-weight: 800;
		letter-spacing: -0.03em;
		text-decoration: none;
	}
	.prefs,
	.langs {
		display: flex;
	}
	.prefs {
		width: var(--prefs);
	}
	.langs a,
	.prefs button {
		flex: 1;
		min-width: 44px;
		border-left: 1px solid var(--line);
	}
	.status {
		position: fixed;
		top: 0;
		left: 0;
		right: var(--prefs);
		z-index: 32;
		display: flex;
		align-items: center;
		height: calc(var(--bar) - 1px);
		padding: 0 16px;
		overflow: hidden;
		color: #000;
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	/* Selama pop-up terbuka, pesannya tampil di kepala pop-up itu. */
	.status:empty,
	:global(:root:has(dialog[open])) nav + .status {
		visibility: hidden;
	}
	.ok {
		background: var(--lime);
	}
	.warn {
		background: var(--yellow);
	}
	.error {
		background: var(--coral);
	}
	nav {
		display: flex;
		height: var(--nav);
		border-bottom: 1px solid var(--line);
	}
	nav > * {
		flex: 1;
		min-width: max-content;
		min-height: 0;
		padding: 0 6px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-top: 6px solid var(--tone, transparent);
		color: inherit;
		font-size: 0.8125rem;
		font-weight: 600;
		line-height: 1.2;
		text-decoration: none;
	}
	@media (hover: hover) {
		nav a:hover {
			background: color-mix(in srgb, var(--fg) 8%, var(--bg));
		}
	}

	/* --- Generator --- */
	.studio {
		display: grid;
		grid-template: 'title' auto 'stage' minmax(0, 1fr) 'controls' auto / minmax(0, 1fr);
		/* Jangan digabung dengan tabindex="-1": Chrome akan melewati semua isinya saat tombol Tab ditekan. */
		reading-flow: grid-rows;
	}
	h1 {
		grid-area: title;
		padding: 16px;
		font-size: 1.75rem;
	}
	.controls {
		grid-area: controls;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.stage {
		grid-area: stage;
	}
	.controls > * {
		border-top: 1px solid var(--line);
	}
	.base .cells > :last-child {
		flex: none;
	}
	.base input[type='text'] {
		text-transform: uppercase;
	}
	.harmony {
		display: flex;
		flex-direction: column;
	}
	.tiles {
		display: grid;
		grid-template-columns: 1fr 1fr;
		grid-auto-rows: minmax(56px, 1fr);
		flex: 1;
	}
	.tiles button {
		flex-direction: column;
		align-items: stretch;
		gap: 0;
		min-height: 0;
		padding: 4px 4px 5px 12px;
		border-top: 1px solid var(--line);
		font-size: 0.8125rem;
		line-height: 1.3;
		text-align: left;
		white-space: nowrap;
	}
	.tiles button:nth-child(even) {
		border-left: 1px solid var(--line);
	}
	.tiles button[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--fg);
	}
	.mix {
		display: flex;
		flex: 0 1 28px;
		min-height: 8px;
		margin: 0 8px 5px 0;
	}
	.mix i {
		flex: 1;
	}
	.count {
		display: flex;
		align-items: center;
		padding-left: 16px;
		font-size: 0.875rem;
		font-weight: 700;
	}
	.count > span {
		flex: 1;
	}
	.count button {
		width: 48px;
		border-left: 1px solid var(--line);
	}
	.count output {
		width: 48px;
		border-left: 1px solid var(--line);
		font-size: 1.125rem;
		line-height: 44px;
		text-align: center;
	}
	.go {
		min-height: 56px;
		background: var(--pink);
		color: #6b0036; /* pink-800 dari skalanya sendiri: 4,84:1. Putih hanya 2,59:1. */
		font-size: 1.125rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.go:not(:disabled):hover {
		background: color-mix(in srgb, var(--pink) 80%, #fff);
	}
	.go:disabled {
		font-size: 0.875rem;
		letter-spacing: 0;
		opacity: 1;
		background: var(--yellow);
		color: #000;
	}
	.more {
		flex-wrap: wrap;
	}
	.share {
		flex: 1 0 100%;
		display: flex;
		align-items: center;
		border-top: 1px solid var(--line);
		border-left: 0 !important;
	}
	.share > button:first-child {
		flex: 1;
	}
	.share .info {
		width: 52px;
		min-height: 44px;
		margin: 0;
		border-left: 1px solid var(--line);
	}

	/* Seperti kartu contoh cat: warnanya bersih di atas, keterangannya di atas putih. */
	.stage {
		grid-template-rows: minmax(64px, 1fr) auto;
		padding: var(--pad) var(--pad) 0;
	}
	.spine {
		position: relative;
		display: grid;
		grid-row: span 2;
		grid-template-rows: subgrid;
	}
	.spine::before {
		content: '';
	}
	.detail {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.pick,
	.pick:not(:disabled):hover {
		position: absolute;
		inset: 0;
		width: 100%;
		background: none;
		box-shadow: none;
	}
	.name,
	.code,
	.notes {
		position: relative;
		pointer-events: none;
	}
	.name,
	.token {
		min-height: 40px;
		padding-top: 10px;
		font-weight: 700;
	}
	.name {
		overflow: hidden;
		font-size: 0.9375rem;
		line-height: 1.9;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.token,
	.formats,
	.acts {
		position: relative;
	}
	.token {
		display: flex;
		align-items: center;
	}
	.token input {
		min-height: 36px;
		padding: 0;
		border: 0;
		background: none;
		font-size: 1rem;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
	}
	.token input[aria-invalid='true'] {
		box-shadow: none;
		text-decoration-thickness: 3px;
	}
	.code {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		line-height: 1.4;
	}
	.open .code {
		font-family: inherit;
		font-size: clamp(2rem, 16cqw, 4.5rem);
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 1;
	}
	.notes {
		display: flex;
		flex-wrap: wrap;
		gap: 0 12px;
		min-height: 24px;
		padding: 4px 0 8px;
		color: var(--muted);
		font-size: 0.75rem;
		font-weight: 600;
		line-height: 1.3;
	}
	.notes strong {
		flex: 1 0 100%;
		padding: 6px 8px;
		background: var(--coral);
		color: #000;
	}
	.formats button {
		width: 100%;
		min-height: 36px;
		justify-content: space-between;
		padding-inline: 0;
		border-top: 1px solid var(--line);
		font-size: 0.8125rem;
	}
	.acts {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		border-top: 1px solid var(--line);
	}
	.acts button {
		min-height: 40px;
		padding: 4px 6px;
	}
	.acts > * + * {
		border-left: 1px solid var(--line);
	}
	.acts.main {
		margin-top: auto;
	}
	.acts.main button {
		min-height: 44px;
	}
	.spine:not(.open) .acts.main {
		grid-auto-flow: row;
	}
	.spine:not(.open) .acts.main > * + * {
		border-top: 1px solid var(--line);
		border-left: 0;
	}

	@container (max-width: 92px) {
		.name {
			font-size: 0.8125rem;
			line-height: 2.3;
		}
		.code {
			font-size: 0.75rem;
		}
		.acts.main button {
			flex-direction: column;
			gap: 2px;
			font-size: 0.75rem;
		}
	}
	@container (max-width: 52px) {
		.name {
			font-size: 0.75rem;
			letter-spacing: -0.03em;
			line-height: 2.5;
		}
		.code {
			font-size: 0.6875rem;
			letter-spacing: -0.04em;
		}
		.acts.main button {
			font-size: 0;
		}
	}

	/* --- Pita palet: kepala kolom yang ikut tergulir --- */
	.strip {
		position: sticky;
		top: var(--bar);
		z-index: 20;
		display: grid;
		grid-template-columns: var(--gutter) minmax(0, 1fr);
		height: var(--strip);
		border-block: 1px solid var(--line);
		background: var(--paper);
	}
	.strip-acts {
		display: flex;
		overflow: hidden;
	}
	.strip-acts button {
		flex: 1;
		min-height: 0;
		padding: 0 8px;
		font-size: 0.8125rem;
	}
	.strip-acts > * + * {
		border-left: 1px solid var(--line);
	}
	.strip-acts span {
		display: none;
	}
	.strip .cols {
		padding-inline: 0 var(--pad);
	}
	.swatches > button,
	.swatches > button:not(:disabled):hover {
		flex-direction: column;
		align-items: stretch;
		justify-content: flex-start;
		gap: 0;
		min-width: 0;
		min-height: 0;
		padding: 0;
		background: none;
		box-shadow: none;
		font-size: 0.8125rem;
		text-align: left;
	}
	.swatches > button::before {
		content: '';
		height: 10px;
	}
	.swatches > button span {
		padding-top: 7px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.swatches > button:hover {
		text-decoration: underline;
	}

	/* --- Bagian bagan: sumbu di kiri, kolom palet di kanan --- */
	.part {
		display: grid;
		grid-template-columns: var(--axis) minmax(0, 1fr);
		border-top: 1px solid var(--line);
	}
	.part:first-child > .rail {
		border-top: 6px solid var(--tone);
	}
	.axis,
	.chart {
		padding-block: var(--pad);
	}
	.chart {
		padding-inline: 0 var(--pad);
	}
	.rail {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: 14px;
		align-items: flex-start;
		padding: 24px 16px 8px;
	}
	.rail p {
		max-width: 60ch;
		font-size: 0.9375rem;
		font-weight: 500;
	}
	.rail .solid {
		align-self: flex-start;
		padding: 10px 16px;
	}
	.axis {
		display: grid;
		grid-auto-rows: 1fr;
		font-size: 0.8125rem;
		font-weight: 600;
	}
	.axis span {
		display: flex;
		align-items: center;
		min-width: 0;
		padding: 0 6px 0 16px;
		overflow-wrap: anywhere;
		line-height: 1.15;
	}
	.part > :not(.rail, .axis, .chart) {
		grid-column: 1 / -1;
	}
	.field,
	.pair-controls label {
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 100%;
		font-size: 0.875rem;
		font-weight: 700;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 32px;
		font-size: 0.9375rem;
		font-weight: 600;
		cursor: pointer;
	}

	/* Skala */
	#skala {
		--axis: 48px;
	}
	.steps {
		display: flex;
		flex-direction: column;
		container-type: inline-size;
	}
	button.steps,
	button.steps:not(:disabled):hover {
		align-items: stretch;
		gap: 0;
		padding: 0;
		background: none;
	}
	.steps > * {
		flex: 1 1 0;
		min-height: 44px;
	}
	.steps > .mono {
		display: flex;
		align-items: center;
		padding: 0 12px;
		font-size: 0.75rem;
		font-weight: 500;
	}
	button.steps:hover > .mono {
		text-decoration: underline;
	}
	@container (max-width: 76px) {
		button.steps > .mono > span {
			display: none;
		}
	}
	.step {
		display: flex;
	}
	.step button {
		font-size: 0.8125rem;
	}
	.step button:first-child {
		flex: 1;
		justify-content: flex-start;
		gap: 14px;
	}
	.step button:last-child {
		border-left: 1px solid var(--line);
	}
	.step .mono:first-child {
		font-weight: 700;
	}
	.ratios {
		display: inline-flex;
		gap: 4px;
		align-items: center;
		font-size: 0.75rem;
		font-weight: 500;
	}
	.ratios b {
		font-family: var(--font-sans);
		font-size: 1rem;
		font-weight: 800;
	}
	.ratios b + b {
		margin-left: 6px;
	}
	.step em {
		margin-left: auto;
		padding: 1px 6px;
		background: var(--ink);
		color: var(--c);
		font-size: 0.75rem;
		font-style: normal;
	}

	/* Kolom terbuka yang sempit di ponsel dan tablet: isinya jadi dua baris. */
	@container (max-width: 300px) {
		.step button {
			padding: 0 8px;
		}
		.step button:first-child {
			flex-wrap: wrap;
			align-content: center;
			gap: 0 6px;
		}
		.step em {
			margin-left: 0;
			padding: 0 4px;
			font-size: 0.6875rem;
		}
		.ratios {
			order: 1;
			flex: 1 0 100%;
			font-size: 0.6875rem;
		}
		.ratios b {
			font-size: 0.75rem;
		}
	}

	/* Matriks kontras: contohnya kecil, angkanya di atas putih */
	.matrix {
		display: grid;
		grid-auto-rows: minmax(58px, 1fr);
	}
	.matrix [role='cell'] {
		display: flex;
		container-type: inline-size;
	}
	/* Ditarik ke kiri sebesar jaraknya, supaya contohnya lurus dengan kolom di atasnya. */
	.matrix button {
		--in: 6px;
		display: grid;
		grid-template-columns: 48px auto 1fr;
		justify-content: start;
		gap: 0 8px;
		width: calc(100% + var(--in));
		margin-left: calc(-1 * var(--in));
		padding: var(--in);
		box-shadow: none;
		text-align: left;
	}
	.matrix button:not(:disabled):hover {
		background: none;
	}
	.matrix button:hover {
		outline: 1px solid var(--text);
		outline-offset: -1px;
	}
	.matrix button[aria-pressed='true'],
	.matrix button:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -2px;
	}
	.matrix b {
		display: grid;
		place-items: center;
		height: 100%;
		font-size: 1.25rem;
		font-weight: 800;
		letter-spacing: -0.04em;
	}
	.matrix .mono {
		font-size: 0.8125rem;
		font-weight: 500;
	}
	.matrix .pass {
		font-weight: 800;
	}
	/* Kolom sedang: AA/AAA turun ke bawah angkanya. */
	@container (108px < width <= 150px) {
		.matrix button {
			grid-template: 1fr 1fr / 48px 1fr;
		}
		.matrix b,
		.matrix .mono:has(+ :empty) {
			grid-row: span 2;
		}
		.matrix small {
			grid-column: 2;
			line-height: 1.1;
		}
	}
	/* Kolom sempit: contohnya pindah ke atas; baris AA/AAA selalu disediakan supaya tingginya sama. */
	@container (width <= 108px) {
		.matrix button {
			--in: 4px;
			grid-template: 1fr auto 14px / 1fr;
			gap: 2px;
		}
		.matrix b {
			font-size: 0.875rem;
			line-height: 1;
		}
		.matrix .mono {
			font-size: 0.75rem;
			line-height: 1.1;
		}
	}
	.vision,
	.vision-axis {
		row-gap: var(--gap);
	}
	.vision [role='cell'] {
		flex-direction: column;
		justify-content: center;
		line-height: 1.25;
	}
	.vision [role='cell'] > * {
		padding-inline: 12px;
	}
	.vision .mono {
		font-size: 0.75rem;
	}
	/* Kolom sempit (8 warna): cukup warnanya, nilainya ada di kolom yang terbuka. */
	@container (max-width: 76px) {
		.matrix button {
			--in: 3px;
		}
		.vision [role='cell'] > * {
			padding-inline: 4px;
		}
		.vision .mono {
			display: none;
		}
	}
	@container (max-width: 46px) {
		.matrix button {
			--in: 0px;
			padding-block: 2px;
		}
		.matrix .mono {
			font-size: 0.6875rem;
			letter-spacing: -0.06em;
		}
		/* Terlalu sempit untuk kata: cukup tandanya, kalimatnya tetap terbaca pembaca layar. */
		.vision small {
			font-size: 0;
		}
		.vision small::before {
			content: '≈' / '';
			font-size: 1.25rem;
		}
	}
	.vision small,
	.vision small span {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.vision small span {
		display: inline-block;
		max-width: 100%;
		vertical-align: bottom;
	}

	/* Satu pasangan diuji dari dekat */
	.pair-controls {
		gap: 16px;
	}
	.pair {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 24px 16px 28px;
	}
	.ratio {
		font-size: clamp(4.5rem, 14cqw, 9.5rem);
		font-weight: 800;
		letter-spacing: -0.06em;
		line-height: 0.8;
	}
	.ratio small {
		font-size: 0.4em;
		font-weight: 800;
	}
	.pair table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}
	.pair caption {
		padding-bottom: 8px;
		font-weight: 700;
		text-align: left;
	}
	.pair th,
	.pair td {
		padding: 10px 12px 10px 0;
		border-top: 1px solid var(--line);
		text-align: left;
		vertical-align: middle;
	}
	.pair th {
		font-weight: 600;
	}
	.pair td:nth-child(2) {
		padding-left: 16px;
		background: var(--c);
	}
	.pair td:nth-child(3) {
		padding-left: 20px;
	}
	.pair td strong {
		display: flex;
		align-items: center;
		gap: 4px;
		white-space: nowrap;
	}
	.pair td small {
		padding-left: 19px;
		white-space: nowrap;
	}
	.pair .large {
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.pair .ui {
		display: inline-grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border: 3px solid currentColor;
		border-radius: 8px;
	}

	/* Contoh antarmuka: sengaja memakai sudut bulat, karena ini desain pengguna, bukan alatnya. */
	.views {
		display: flex;
		flex-wrap: wrap;
		width: 100%;
		border: 1px solid var(--line);
	}
	.views > span {
		flex: 1 0 100%;
		padding: 6px 12px;
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.views button {
		flex: 1 0 auto;
		min-height: 40px;
		border-top: 1px solid var(--line);
		font-size: 0.8125rem;
	}
	.mock {
		display: flex;
		flex-direction: column;
		margin: var(--pad);
		outline: 1px solid var(--line);
	}
	.mock-bar {
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 16px;
	}
	.mock-bar b {
		font-weight: 800;
	}
	.mock-main {
		flex: 1;
		display: grid;
	}
	.mock-body {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 16px;
		padding: 32px 16px;
	}
	.mock-body h3 {
		font-size: clamp(1.75rem, 4vw, 3rem);
	}
	.mock-body p {
		max-width: 52ch;
	}
	.mock-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.mock-buttons > span {
		padding: 12px 20px;
		border-radius: 8px;
		font-weight: 700;
	}
	.mock-buttons > .outline {
		background: none;
		color: inherit;
		box-shadow: inset 0 0 0 1.5px currentColor;
	}
	.mock-cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		grid-auto-rows: minmax(96px, 1fr);
		gap: 10px;
		padding: 0 16px 24px;
	}
	.mock-cards > div {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 14px;
		border-radius: 12px;
		overflow-wrap: anywhere;
	}
	.mock-cards .mono {
		font-size: 0.8125rem;
	}

	/* Gambar dan impor */
	.sources,
	.outputs {
		display: grid;
	}
	.drop,
	.import,
	.tokens,
	.sheet {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.empty {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: 8px;
		margin: 16px;
		padding: 24px;
		border: 2px dashed var(--control);
	}
	.empty .actions {
		padding: 12px 0 0;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 12px 16px 16px;
	}
	.actions > * {
		padding-inline: 16px;
		border: 1px solid var(--fg);
	}
	/* Warna yang diisi titik di gambar; dipilih di sini karena pita palet tertutup pop-up. */
	.drop > .swatches {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: 4px;
		padding: 10px 16px;
	}
	.drop > .swatches > button {
		min-height: 44px;
		font-size: 0.75rem;
	}
	.drop > .swatches > button::before {
		height: 14px;
	}
	.drop > .swatches > button[aria-pressed='true'] {
		box-shadow: inset 0 -3px var(--text);
	}
	.drop img {
		width: 100%;
		height: clamp(220px, 40vh, 380px);
		object-fit: contain;
		background: var(--shade);
		cursor: crosshair;
	}
	.found {
		display: flex;
	}
	.found > li {
		flex: 1;
		min-width: 0;
		padding: 34px 8px 8px;
		overflow: hidden;
		font-size: 0.75rem;
		text-overflow: ellipsis;
	}
	.drop > .problem,
	.import .problem,
	.tokens > .problem {
		padding: 10px 16px;
		color: #000;
	}
	.drop > .field {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 12px 16px;
	}
	.drop > .field select {
		width: 80px;
	}
	.cells {
		flex-wrap: wrap;
	}
	.file {
		position: relative;
	}
	.file:has(:focus-visible) {
		outline: 3px solid currentColor;
		outline-offset: -3px;
	}
	.import > label {
		padding: 16px 16px 10px;
		font-weight: 700;
	}
	.import textarea,
	.tokens textarea {
		flex: 1;
		min-height: 200px;
		padding: 12px 16px;
		border: 0;
		border-top: 1px solid var(--line);
		font-size: 0.875rem;
	}
	.preview {
		border-top: 1px solid var(--line);
		font-size: 0.875rem;
	}
	.preview > p {
		padding: 10px 16px;
		font-weight: 600;
	}
	.preview li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		border-top: 1px solid var(--line);
	}
	.preview li > label {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 140px;
		min-height: 44px;
		padding: 0 16px;
		cursor: pointer;
	}
	.preview li > label input {
		accent-color: var(--ink);
	}
	.preview li > input {
		flex: 1;
		border: 0;
		font-size: 0.875rem;
	}
	.preview li small {
		flex: 1 0 100%;
		padding: 6px 16px;
	}

	/* Ekspor */
	.options {
		display: grid;
		gap: 10px;
		padding: 16px;
		border-bottom: 1px solid var(--line);
	}
	.tabs {
		border-top: 0;
		border-bottom: 1px solid var(--line);
	}
	.tokens textarea {
		min-height: 320px;
		border-top: 0;
		font-size: 0.8125rem;
	}
	.paper {
		flex: 1;
		display: grid;
		place-items: center;
		min-height: 220px;
		padding: 24px 16px;
		background: var(--shade);
	}
	.paper img {
		max-width: 100%;
		max-height: 340px;
	}

	/* --- Penjelasan dan kaki --- */
	.about {
		display: grid;
	}
	.about > .title {
		padding: 20px 16px;
		border-top: 1px solid var(--line);
	}
	.about > .title:has(> h3) {
		font-size: 1.125rem;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 32px;
		justify-content: space-between;
		padding: 20px 16px calc(20px + var(--dock));
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.8125rem;
	}
	footer a {
		color: inherit;
	}

	.mobile-bar {
		position: fixed;
		inset: auto 0 0;
		z-index: 25;
		display: flex;
		padding-bottom: env(safe-area-inset-bottom);
		border-top: 1px solid var(--line);
		background: var(--paper);
	}
	.mobile-bar > * {
		flex: 1;
		min-height: 56px;
	}

	/* --- Dialog: sunting, gambar, ekspor --- */
	dialog {
		width: min(560px, calc(100vw - 24px));
		max-height: calc(100dvh - 24px);
		padding: 0;
		border: 0;
		background: var(--paper);
		color: var(--text);
		overscroll-behavior: contain;
	}
	/* Tanpa overflow, latar ini bukan wadah gulir dan halaman di belakangnya ikut tergulir. */
	dialog::backdrop {
		overflow: hidden;
		background: rgb(0 0 0 / 0.6);
		overscroll-behavior: contain;
	}
	.popup {
		width: 100vw;
		max-width: none;
		height: 100dvh;
		max-height: none;
	}
	.popup[open] {
		display: flex;
		flex-direction: column;
	}
	.popup > :last-child {
		flex: 1 0 auto;
	}
	.popup > .dialog-head {
		position: sticky;
		top: 0;
		z-index: 1;
		border-top: 6px solid var(--tone);
		border-bottom: 1px solid var(--line);
		background: var(--paper);
	}
	.dialog-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.dialog-head .title {
		padding-left: 16px;
		font-size: 1.25rem;
	}
	.dialog-head .title h2 {
		padding: 0;
	}
	.dialog-head .status {
		position: absolute;
		inset: 0 56px 0 0;
		height: auto;
	}
	.dialog-head h2 {
		padding: 0 20px;
		font-size: 1.25rem;
		overflow-wrap: anywhere;
	}
	.dialog-head > button {
		width: 56px;
		min-height: 56px;
	}
	.compare {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
	.compare > div {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-height: 144px;
		padding: 14px 20px;
		font-size: 0.875rem;
	}
	.compare p {
		flex: 1;
		font-size: 0.75rem;
		font-weight: 600;
		line-height: 1.3;
	}
	.compare b {
		font-size: 1.375rem;
	}
	.dialog-body {
		display: grid;
		gap: 10px;
		padding: 20px;
		font-size: 0.875rem;
		font-weight: 600;
	}
	.dialog-body > .cells {
		border: 1px solid var(--control);
	}
	.dialog-body > p {
		padding: 8px 12px;
		line-height: 1.4;
	}
	.slider {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}
	.dialog-body .formats {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border: 1px solid var(--line);
		border-top: 0;
	}
	.dialog-body .formats button {
		padding-inline: 12px;
	}
	.dialog-body .formats button:nth-child(even) {
		border-left: 1px solid var(--line);
	}

	/* --- Ponsel: kolom palet jadi baris --- */
	@media (max-width: 699px) {
		nav a:last-child {
			display: none;
		}
		.stage {
			display: flex;
			flex-direction: column;
			gap: 10px;
			padding: 0 16px 10px;
		}
		.spine {
			display: block;
		}
		.spine::before {
			display: block;
			height: 128px;
		}
		.spine:not(.open) {
			display: grid;
			grid-template: auto / 88px minmax(0, 1fr);
			column-gap: 14px;
		}
		.spine:not(.open)::before {
			height: auto;
		}
		.spine:not(.open) .detail {
			display: grid;
			grid-template:
				'name lock copy' auto 'code lock copy' auto 'note lock copy' auto / minmax(0, 1fr)
				68px 68px;
			padding-block: 8px;
		}
		.spine:not(.open) .name {
			grid-area: name;
			min-height: 0;
			padding: 0;
			line-height: 1.5;
		}
		.spine:not(.open) .code {
			grid-area: code;
		}
		.spine:not(.open) .notes {
			grid-area: note;
			min-height: 0;
			padding: 0;
		}
		.spine:not(.open) .acts.main {
			display: contents;
		}
		.spine:not(.open) .acts.main > * {
			position: relative;
			flex-direction: column;
			gap: 3px;
			border: 0;
			font-size: 0.75rem;
		}
		.spine:not(.open) .acts.main > :first-child {
			grid-area: lock;
		}
		.spine:not(.open) .acts.main > :last-child {
			grid-area: copy;
		}
		.controls > .go {
			display: none;
		}
		.dialog-body .formats {
			grid-template-columns: 1fr;
		}
		.dialog-body .formats button:nth-child(even) {
			border-left: 0;
		}
		.strip {
			grid-template-columns: minmax(0, 1fr);
		}
		.strip-acts,
		.strip .cols > button span {
			display: none;
		}
		/* Di ponsel semua kolom sama lebar, kecuali di skala. */
		.strip .cols,
		.matrix .cols {
			grid-template-columns: none;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
		}
		.matrix .cols {
			column-gap: 2px;
		}
		#kontras > .part:first-child {
			--axis: 82px;
		}
		.strip .cols {
			padding-inline: 12px;
		}
		.strip .cols > button,
		.strip .cols > button:not(:disabled):hover {
			padding-block: 8px;
		}
		.strip .cols > button::before {
			flex: 1;
			height: auto;
		}
		.strip .cols > button[aria-pressed='true'] {
			box-shadow: inset 0 -3px var(--text);
		}
		.axis span {
			padding: 0 2px 0 16px;
			font-size: 0.75rem;
		}
		.steps > .mono {
			padding: 0 4px;
		}
		.pair th,
		.pair td:nth-child(2) {
			display: block;
			padding-right: 0;
		}
		.pair td:nth-child(2) {
			border-top: 0;
			padding: 12px 16px;
		}
		.pair td:nth-child(3) {
			padding-left: 0;
		}
		.pair tr {
			display: grid;
			grid-template-columns: 1fr 1fr;
			border-top: 1px solid var(--line);
		}
		.pair th,
		.pair td {
			border-top: 0;
		}
		.pair th,
		.pair td:nth-child(2) {
			grid-column: 1 / -1;
		}
	}

	/* --- Tablet dan desktop --- */
	@media (min-width: 700px) {
		.mobile-bar {
			display: none;
		}
		nav > * {
			font-size: 0.875rem;
		}
		/* Satu tepi kiri dari logo sampai kaki halaman. */
		.brand,
		.label,
		.label .problem,
		.count {
			padding-left: var(--pad);
		}
		h1 {
			padding: 14px var(--pad);
		}
		.title {
			font-size: 2.5rem;
		}
		.stage {
			height: max(380px, 60vh);
		}
		.controls {
			display: grid;
			grid-template: 'base harmony' auto 'count harmony' auto 'go harmony' 1fr 'more harmony' auto / 1fr 1fr;
		}
		.base {
			grid-area: base;
		}
		.harmony {
			grid-area: harmony;
			border-left: 1px solid var(--line);
		}
		.count {
			grid-area: count;
		}
		.controls > .go {
			grid-area: go;
		}
		.more {
			grid-area: more;
		}
		.rail {
			padding: 28px var(--pad) 8px;
		}
		.axis span {
			padding: 0 0 0 var(--pad);
		}
		#skala {
			--axis: var(--gutter);
		}
		.pair {
			flex-flow: row wrap;
			align-items: center;
			gap: 24px clamp(24px, 3vw, 48px);
			padding: 36px var(--pad);
		}
		/* Turun ke bawah angkanya kalau tidak muat bersebelahan. */
		.pair table {
			flex: 1 1 26rem;
			width: auto;
			font-size: 0.9375rem;
		}
		.mock-bar,
		.mock-body {
			padding-inline: 24px;
		}
		.mock-cards {
			padding: 0 24px 24px;
		}
		.popup {
			width: min(1080px, calc(100vw - 48px));
			height: min(760px, calc(100dvh - 48px));
		}
		.dialog-head .title {
			font-size: 1.5rem;
		}
		.sources {
			grid-template-columns: 1fr 1fr;
		}
		.drop img {
			flex: 1 1 160px;
			height: 0;
		}
		.options {
			grid-template-columns: auto auto 1fr;
			align-items: center;
			gap: 12px 28px;
			padding-block: 10px;
		}
		.options .field {
			flex-direction: row;
			align-items: center;
			justify-content: flex-end;
			gap: 12px;
		}
		.options .field input {
			width: 144px;
		}
		.sources > * + *,
		.outputs > * + * {
			border-left: 1px solid var(--line);
		}
		.outputs {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
		.about {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.about > .title {
			padding: 28px var(--pad);
		}
		.about > .title:first-child {
			grid-column: 1 / -1;
		}
		.about > .title:nth-child(n + 3) {
			border-left: 1px solid var(--line);
		}
		footer {
			padding-inline: var(--pad);
		}
	}
	/* Tablet tegak: generator pas satu layar. */
	@media (min-width: 700px) and (min-height: 860px) {
		.studio {
			height: calc(100dvh - var(--bar) - var(--nav));
		}
		.stage {
			height: auto;
			min-height: 0;
		}
	}

	/* --- Desktop dan tablet mendatar: sumbu di kiri, kolom di kanan --- */
	@media (min-width: 960px) and (orientation: landscape) {
		.status {
			left: var(--rail);
			padding: 0 20px;
			font-size: 0.9375rem;
		}
		nav {
			position: sticky;
			top: 0;
			z-index: 31;
			height: calc(var(--bar) - 1px);
			margin: calc(-1 * var(--bar)) var(--prefs) 1px var(--rail);
			border-bottom: 0;
		}
		nav > * {
			border-left: 1px solid var(--line);
		}
		.studio {
			grid-template: 'title stage' auto 'controls stage' minmax(0, 1fr) / var(--rail) minmax(
					0,
					1fr
				);
			min-height: 480px;
			reading-flow: normal;
		}
		h1 {
			padding-block: clamp(8px, 2vh, 24px);
			padding-right: 8px;
			font-size: clamp(1.25rem, min(4.2vh, var(--rail) / 9), 2.5rem);
		}
		.stage {
			height: auto;
			min-height: 0;
		}
		.controls {
			display: flex;
			min-height: 0;
		}
		.harmony {
			flex: 1;
			min-height: 0;
			border-left: 0;
		}
		.tiles {
			grid-auto-rows: minmax(34px, 1fr);
			min-height: 0;
		}
		.go {
			min-height: clamp(44px, 8vh, 80px);
		}
		.strip-acts span {
			display: inline;
		}
		.strip .cols,
		.chart {
			padding-inline: var(--pad);
		}
		/* Satu garis sumbu menerus dari generator sampai contoh antarmuka. */
		h1,
		.controls,
		.strip-acts,
		.rail {
			border-right: 1px solid var(--line);
		}
		.part {
			grid-template-columns: var(--rail) minmax(0, 1fr);
		}
		#skala {
			--axis: 48px;
		}
		.rail,
		.axis {
			grid-area: 1 / 1;
		}
		.part > :not(.rail, .axis) {
			grid-area: 1 / 2;
		}
		.rail {
			padding: 28px var(--pad);
		}
		.rail:has(+ .axis) {
			padding-right: calc(var(--axis) + 12px);
		}
		.title {
			font-size: calc(var(--rail) / 10);
		}
		.axis {
			justify-self: end;
			width: var(--axis);
			pointer-events: none;
		}
		.axis span {
			justify-content: flex-end;
			padding: 0 12px 0 0;
			text-align: right;
		}
		.mock-main {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		.mock-cards {
			grid-template-columns: 1fr 1fr;
			padding: 24px 24px 24px 0;
		}
		.about {
			grid-template-columns: var(--rail) repeat(3, minmax(0, 1fr));
		}
		.about > .title:first-child {
			grid-column: auto;
		}
		.about > .title:nth-child(n + 2) {
			border-left: 1px solid var(--line);
		}
	}
	@media (min-width: 960px) and (orientation: landscape) and (min-height: 540px) {
		.studio {
			height: calc(100dvh - var(--bar));
		}
	}
	@media (min-width: 960px) and (orientation: landscape) and (max-height: 640px) {
		.controls button,
		.controls input {
			min-height: 40px;
		}
		.tiles button {
			min-height: 0;
		}
		.label {
			min-height: 28px;
		}
		.count output {
			line-height: 40px;
		}
	}

	@media (forced-colors: active) {
		.mix i,
		.spine::before,
		.swatches > button::before,
		.step,
		.steps > .mono,
		.matrix b,
		.vision [role='cell'],
		.pair td:nth-child(2),
		.mock,
		.found > li,
		.preview li > label,
		.compare > div {
			forced-color-adjust: none;
		}
	}
</style>
