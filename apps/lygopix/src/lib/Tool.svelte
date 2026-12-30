<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { resolve } from '$app/paths';
	import { track } from '#lib/analytics.ts';
	import { copy, type Lang } from '#lib/copy.ts';
	import {
		checkLimits,
		dedupeNames,
		detectFormat,
		formatBytes,
		isAnimated,
		MIME,
		outputName,
		percentChange,
		zipStore,
		type ImageFormat,
		type OutputFormat
	} from '#lib/compress.ts';
	import { canEncode, compressImage, EngineError, probe, type Output } from '#lib/engine.ts';
	import { storedTheme, storeTheme, type ThemeMode } from '#lib/theme.ts';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(copy[lang]);

	type Status = 'waiting' | 'processing' | 'done' | 'failed' | 'cancelled';
	interface Item {
		id: number;
		file: File;
		name: string;
		format: ImageFormat | null;
		width: number;
		height: number;
		status: Status;
		/** Tidak akan pernah bisa diproses, setelan apa pun; sebabnya ada di `error`. */
		rejected: boolean;
		error: string;
		animated: boolean;
		url: string;
		/** `key`: setelan yang menghasilkannya. */
		result: (Output & { url: string; missedTarget: boolean; key: string }) | null;
		downloaded: boolean;
	}

	let items = $state<Item[]>([]);
	let selectedId = $state<number | null>(null);
	let dragging = $state(false);
	let compareValue = $state(58);
	let zoomed = $state(false);
	let zipError = $state('');
	let writable = $state<Record<OutputFormat, boolean>>({
		jpeg: true,
		png: true,
		webp: true,
		avif: true
	});

	let formatChoice = $state<'original' | OutputFormat>('original');
	let quality = $state(80);
	let targetValue = $state<number | null>(null);
	let targetUnit = $state<'KB' | 'MB'>('KB');
	let maxWidth = $state<number | null>(null);
	let keepMeta = $state(false);
	let bgColor = $state('#ffffff');
	/** Isi kolom angkanya nol, negatif, atau bukan angka utuh ("20-"), jadi tidak dipakai. */
	let badTarget = $state(false);
	let badWidth = $state(false);

	const settings = $derived({
		quality,
		maxWidth: badWidth ? null : maxWidth,
		targetBytes:
			badTarget || targetValue === null
				? null
				: Math.round(targetValue * (targetUnit === 'MB' ? 1024 * 1024 : 1024)),
		background: bgColor,
		keepMetadata: keepMeta
	});
	const settingsKey = $derived(JSON.stringify([formatChoice, settings]));

	let manualTheme = $state<ThemeMode | null>(null);
	const deviceDark = new MediaQuery('(prefers-color-scheme: dark)');
	const dark = $derived(manualTheme ? manualTheme === 'dark' : deviceDark.current);

	// Tombol yang ditekan sering ikut hilang (Pilih gambar, Hapus, Coba lagi). Fokusnya dipindah ke
	// `nextFocus`, atau ke baris atau bagian tempatnya berada, tidak jatuh ke awal halaman.
	let home: HTMLElement | null = null;
	let nextFocus: (() => HTMLElement | null | undefined) | undefined;
	const layout = $derived(items.map((item) => item.status + item.result?.missedTarget).join());
	$effect.pre(() => {
		void layout;
		const active = document.activeElement;
		home =
			active === document.body ? null : (active?.closest<HTMLElement>('[tabindex="-1"]') ?? stage);
	});
	$effect(() => {
		void layout;
		const active = document.activeElement;
		if (home && (active === document.body || active?.matches(':disabled'))) {
			const target = nextFocus?.();
			(target ?? home).focus({ preventScroll: !target });
		}
		nextFocus = undefined;
	});

	let nextId = 1;
	/** Naik saat dibatalkan atau dibersihkan, supaya berkas yang masih dibaca tidak menyusul masuk. */
	let intake = 0;
	let controller = new AbortController();
	let queue = Promise.resolve();
	let changeTimer: ReturnType<typeof setTimeout> | undefined;
	let fileInput: HTMLInputElement;
	let stage: HTMLElement;
	let viewport = $state<HTMLElement>();
	let zipAlert = $state<HTMLElement>();
	let rows = $state<HTMLTableSectionElement>();
	let downloadButton: HTMLButtonElement;
	/** Nilai slider sebelum disentuh, dipulihkan kalau sentuhannya ternyata menggulir halaman. */
	let beforeTouch = 0;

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
	const activePreset = $derived(presets.find((preset) => preset.value === quality) ?? null);

	const selected = $derived(
		items.find((item) => item.id === selectedId) ??
			items.find((item) => !item.rejected) ??
			items[0] ??
			null
	);
	const busy = $derived(items.some(pending));
	const finished = $derived(items.filter((item) => item.result));
	/** Nama hasil per berkas, sudah unik, dipakai sama di tabel, unduhan, dan ZIP. */
	const names = $derived.by(() => {
		const unique = dedupeNames(
			finished.map((item) => outputName(item.name, item.result!.format, true))
		);
		return new Map(finished.map((item, index) => [item.id, unique[index]]));
	});
	const summaryText = $derived.by(() => {
		const total = (list: Item[], size: (item: Item) => number) =>
			bytes(list.reduce((sum, item) => sum + size(item), 0)).replace(' ', '\u00a0');
		const smaller = finished.filter((item) => item.result!.blob.size < item.file.size);
		const count = (status: Status, label: string) => {
			const { length } = items.filter((item) => item.status === status);
			return length > 0 && `${length}\u00a0${label.toLowerCase()}`;
		};
		return (
			[
				finished.length > 0 &&
					t.batchSummary(
						finished.length,
						items.length,
						total(finished, (item) => item.file.size),
						total(finished, (item) => item.result!.blob.size),
						total(smaller, (item) => item.file.size - item.result!.blob.size),
						smaller.length
					),
				count('failed', t.statusFailed),
				count('cancelled', t.statusCancelled)
			]
				.filter(Boolean)
				.join(' · ')
				// Titik pemisah menempel ke kata sebelumnya, tidak jatuh di awal baris.
				.replaceAll(' · ', '\u00a0· ')
		);
	});

	/** Satu pengumuman per putaran untuk pembaca layar: hasil batch, yang gagal, lalu berkas yang dilihat. */
	const announcement = $derived(
		busy
			? t.processing
			: [
					summaryText,
					selected?.error,
					selected?.result?.missedTarget && missedText(selected.result)
				]
					.filter(Boolean)
					.join('. ')
	);

	const bytes = (size: number) => formatBytes(size, lang);

	function missedText({ blob, suggestedWidth }: Output): string {
		return suggestedWidth ? t.targetMissed(bytes(blob.size), suggestedWidth) : t.targetMetadata;
	}

	function pending(item: Item): boolean {
		return item.status === 'waiting' || item.status === 'processing';
	}

	// Analitik agregat tanpa cookie: hanya produk, halaman, bahasa, dan jenis
	// ekspor. Tanpa endpoint terkonfigurasi tidak ada yang dikirim; Do Not
	// Track dihormati oleh analytics.ts. Nama berkas tidak pernah dikirim.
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
		manualTheme = storedTheme();
		try {
			const saved = JSON.parse(localStorage.getItem('lygopix:settings') ?? '{}');
			if (saved.quality >= 1 && saved.quality <= 100) quality = Math.round(saved.quality);
			if (/^#[0-9a-f]{6}$/i.test(saved.bgColor)) bgColor = saved.bgColor;
		} catch {
			// Preferensi lokal rusak atau ditolak: pakai bawaan.
		}
		for (const format of Object.keys(MIME) as OutputFormat[]) {
			void canEncode(format).then((able) => (writable[format] = able));
		}
	});

	function toggleTheme() {
		manualTheme = dark ? 'light' : 'dark';
		storeTheme(manualTheme);
		document.documentElement.dataset.theme = manualTheme;
	}

	async function addFiles(files: Iterable<File>) {
		const first = items.length === 0;
		const run = intake;
		for (const file of [...files]) {
			// Folder yang ikut dijatuhkan tidak bisa dibaca; berkas sesudahnya harus tetap masuk.
			const head = await file
				.slice(0, 65536)
				.arrayBuffer()
				.then(
					(data) => new Uint8Array(data),
					() => null
				);
			if (run !== intake) return;
			const format = head && detectFormat(head);
			const accepted = items.filter((item) => !item.rejected);
			const reason =
				head &&
				checkLimits(
					file.size,
					null,
					accepted.length,
					accepted.reduce((sum, item) => sum + item.file.size, 0)
				);
			const error = reason ? t.errors[reason] : format ? '' : t.errors.unsupported;
			items.push({
				id: nextId++,
				file,
				name: file.name || 'gambar',
				format,
				width: 0,
				height: 0,
				status: error ? 'failed' : 'waiting',
				rejected: !!error,
				error,
				animated: !!head && !!format && isAnimated(head, format),
				url: URL.createObjectURL(file),
				result: null,
				downloaded: false
			});
			work();
		}
		// Di layar pendek panggungnya belum tentu terlihat utuh saat gambar pertama masuk.
		if (first && items.length > 0) stage.scrollIntoView({ block: 'nearest' });
	}

	/** Kerjakan semua yang menunggu, satu per satu; berkas yang sedang dilihat didahulukan. */
	function work() {
		const { signal } = controller;
		queue = queue.then(async () => {
			while (!signal.aborted) {
				const item =
					selected?.status === 'waiting'
						? selected
						: items.find((other) => other.status === 'waiting');
				if (!item) return;
				await processItem(item, signal);
				// Beri napas ke antarmuka di antara berkas batch.
				await new Promise((done) => setTimeout(done));
			}
		});
	}

	async function processItem(item: Item, signal: AbortSignal) {
		const input = item.format!;
		const format = formatChoice === 'original' ? input : formatChoice;
		const used = settings;
		const key = settingsKey;
		item.status = 'processing';
		item.error = '';
		try {
			if (!item.width) {
				const size = await probe(item.file);
				if (signal.aborted) return;
				item.width = size.width;
				item.height = size.height;
				const reason = checkLimits(item.file.size, size.width * size.height, 0, 0);
				if (reason) return fail(item, t.errors[reason], true);
			}
			if (format === 'heic') return fail(item, t.errors.heicFormat);
			if (!writable[format]) return fail(item, t.errors.encode(format.toUpperCase()));
			const output = await compressImage(item.file, input, format, used, signal);
			if (item.result) URL.revokeObjectURL(item.result.url);
			item.width = output.source.width;
			item.height = output.source.height;
			item.result = {
				...output,
				url: URL.createObjectURL(output.blob),
				missedTarget: used.targetBytes !== null && output.blob.size > used.targetBytes,
				key
			};
			item.downloaded = false;
			item.status = 'done';
		} catch (error) {
			if (signal.aborted) return;
			const reason = error instanceof EngineError ? error.reason : 'memory';
			fail(
				item,
				reason === 'encode'
					? t.errors.encode(format.toUpperCase())
					: t.errors[reason === 'decode' && input === 'heic' ? 'heicDecode' : reason],
				reason === 'decode' || reason === 'too-many-pixels'
			);
		}
	}

	function fail(item: Item, error: string, rejected = false) {
		if (item.result) URL.revokeObjectURL(item.result.url);
		item.result = null;
		item.error = error;
		item.rejected = rejected;
		item.status = 'failed';
	}

	/** Hentikan antrean; berkas yang belum selesai diberi status `next`. */
	function stop(next: Status) {
		controller.abort();
		controller = new AbortController();
		for (const item of items) if (pending(item)) item.status = next;
	}

	function changed(delay = 0) {
		try {
			localStorage.setItem('lygopix:settings', JSON.stringify({ quality, bgColor }));
		} catch {
			// Penyimpanan penuh atau ditolak: alat tetap jalan tanpa preferensi tersimpan.
		}
		zipError = '';
		stop('waiting');
		// Ditandai saat itu juga: hasil lama tidak boleh terunduh sebagai hasil setelan baru. Hasil yang
		// setelannya kembali sama tetap berlaku, misalnya sesudah jari menggulir halaman lewat slider.
		for (const item of items) {
			if (!item.rejected) item.status = item.result?.key === settingsKey ? 'done' : 'waiting';
		}
		clearTimeout(changeTimer);
		changeTimer = setTimeout(work, delay);
	}

	function retry(item: Item) {
		item.status = 'waiting';
		work();
	}

	function drop(item: Item) {
		URL.revokeObjectURL(item.url);
		if (item.result) URL.revokeObjectURL(item.result.url);
	}

	function removeItem(item: Item) {
		const index = items.findIndex((other) => other.id === item.id);
		nextFocus = () =>
			rows?.rows[Math.min(index, items.length - 1)]?.querySelector(
				'.row-actions button:last-of-type'
			) ?? stage.querySelector('button');
		drop(item);
		items = items.filter((other) => other.id !== item.id);
		// Berkas berikutnya tidak perlu menunggu yang sudah dibuang.
		if (item.status === 'processing') {
			stop('waiting');
			work();
		}
	}

	function cancel() {
		intake++;
		stop('cancelled');
	}

	function clearAll() {
		if (finished.some((item) => !item.downloaded) && !confirm(t.clearConfirm)) return;
		nextFocus = () => stage.querySelector('button');
		intake++;
		stop('cancelled');
		items.forEach(drop);
		items = [];
		selectedId = null;
		zoomed = false;
		zipError = '';
	}

	function save(blob: Blob, name: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = name;
		link.click();
		// Safari di iPhone meminta konfirmasi dulu; URL-nya harus masih hidup saat itu dijawab.
		setTimeout(() => URL.revokeObjectURL(url), 40_000);
	}

	function downloadItem(item: Item) {
		save(item.result!.blob, names.get(item.id)!);
		item.downloaded = true;
		count('single');
	}

	function downloadOriginal(item: Item) {
		save(item.file, item.name);
		count('original');
	}

	async function downloadZip() {
		zipError = '';
		const list = finished;
		try {
			const files = await Promise.all(
				list.map(async (item) => ({
					name: names.get(item.id)!,
					data: new Uint8Array(await item.result!.blob.arrayBuffer())
				}))
			);
			save(
				new Blob([zipStore(files).buffer as ArrayBuffer], { type: 'application/zip' }),
				'lygopix-results.zip'
			);
			for (const item of list) item.downloaded = true;
			count('zip');
		} catch {
			zipError = t.errors.zip;
			await tick();
			zipAlert?.scrollIntoView({ block: 'nearest' });
		}
	}

	function applyWidth(width: number) {
		maxWidth = width;
		badWidth = false;
		changed();
	}

	async function compareItem(item: Item) {
		selectedId = item.id;
		await tick();
		// Bukan panggungnya: di ponsel ia lengket, jadi selalu dianggap sudah terlihat.
		stage.parentElement!.scrollIntoView();
		viewport?.querySelector('input')?.focus({ preventScroll: true });
	}

	function showHandle() {
		if (!viewport) return;
		viewport.scrollLeft = (viewport.scrollWidth * compareValue) / 100 - viewport.clientWidth / 2;
	}

	async function toggleZoom() {
		zoomed = !zoomed;
		await tick();
		// Mulai dari garis pembanding, bukan pojok kiri atas yang hanya berisi gambar asli.
		showHandle();
		if (viewport) viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
	}

	const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files');

	function statusLabel(item: Item): string {
		if (item.status === 'done' && item.result!.blob.size > item.file.size) return t.statusBigger;
		return {
			waiting: t.statusWaiting,
			processing: t.statusProcessing,
			done: t.statusDone,
			failed: t.statusFailed,
			cancelled: t.statusCancelled
		}[item.status];
	}

	const stateLabel = (item: Item) => (pending(item) ? t.processing : statusLabel(item));

	function deltaLabel(item: Item): string {
		const percent = percentChange(item.file.size, item.result!.blob.size);
		return `${percent > 0 ? '+' : ''}${percent}%`;
	}

	function noteOf(item: Item, withMetadata = true): string {
		const metadata = {
			kept: t.metaKeptNote,
			removed: t.metaRemovedNote,
			lost: t.metaCannotKeepNote,
			unchecked: t.metaUncheckedNote,
			none: ''
		};
		return [
			item.animated && t.animatedNote,
			withMetadata && item.result && metadata[item.result.metadata]
		]
			.filter(Boolean)
			.join(' ');
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<link rel="canonical" href={`https://lygopix.vercel.app/${lang}/`} />
	<link rel="alternate" hreflang="id" href="https://lygopix.vercel.app/id/" />
	<link rel="alternate" hreflang="en" href="https://lygopix.vercel.app/en/" />
	<link rel="alternate" hreflang="x-default" href="https://lygopix.vercel.app/id/" />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`https://lygopix.vercel.app/${lang}/`} />
	<meta property="og:image" content="https://lygopix.vercel.app/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!-- Seluruh halaman menerima berkas, supaya lepasan yang meleset tidak membuka gambarnya di tab ini. -->
<svelte:window
	onkeydown={(event) => {
		// Fokus pindah ke tombol berikutnya sesudah Hapus; Enter yang ditahan tidak boleh ikut menekannya.
		if (event.repeat && event.key === 'Enter') event.preventDefault();
	}}
	onpaste={(event) => void addFiles(event.clipboardData?.files ?? [])}
	ondragover={(event) => {
		if (!hasFiles(event)) return;
		event.preventDefault();
		dragging = true;
	}}
	ondragleave={(event) => {
		if (!event.relatedTarget) dragging = false;
	}}
	ondrop={(event) => {
		if (!hasFiles(event)) return;
		event.preventDefault();
		dragging = false;
		void addFiles(event.dataTransfer!.files);
	}}
/>

{#snippet icon(d: string, size = 16)}
	<svg
		viewBox="0 0 24 24"
		width={size}
		height={size}
		aria-hidden="true"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path {d} />
	</svg>
{/snippet}

{#snippet missed(output: Output)}
	{const width = $derived(output.suggestedWidth)}
	{missedText(output)}
	{#if width}
		<button type="button" class="linklike" onclick={() => applyWidth(width)}>
			{t.applyResize(width)}
		</button>
	{/if}
{/snippet}

{#snippet info(id: string, label: string, text: string)}
	<button
		type="button"
		class="info-btn"
		popovertarget="info-{id}"
		style="anchor-name: --info-{id}"
		aria-label="{t.infoLabel}: {label}"
	>
		{@render icon('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8h.01', 18)}
	</button>
	<div
		popover="auto"
		id="info-{id}"
		class="info-pop"
		style="position-anchor: --info-{id}"
		role="note"
	>
		{text}
	</div>
{/snippet}

<header>
	<a class="brand" href="#alat">
		<svg viewBox="0 0 28 28" width="32" height="32" aria-hidden="true">
			<rect width="28" height="28" fill="var(--color-text)" />
			<path fill="var(--color-background)" d="M6 6h5v12h9v4H6z" />
			<g fill="var(--color-highlight)">
				<rect x="19" y="6" width="4" height="4" />
				<rect x="19" y="12" width="3" height="3" opacity=".7" />
				<rect x="19" y="16" width="2" height="2" opacity=".5" />
			</g>
		</svg>
		<span>Lygopix</span>
		<small>{t.tagline}</small>
	</a>
	<nav aria-label="Lygopix">
		<a href="#alat">{t.tool}</a>
		<a href="#penjelasan">{t.about}</a>
	</nav>
	<div class="header-actions">
		<div class="segmented lang" role="group" aria-label="Bahasa / Language">
			{#each ['id', 'en'] as const as code (code)}
				<!-- Muat ulang penuh supaya <html lang> ikut berganti. -->
				<a
					href={resolve(`${code}/`)}
					lang={code}
					aria-current={lang === code ? 'page' : undefined}
					data-sveltekit-reload
				>
					{code.toUpperCase()}
				</a>
			{/each}
		</div>
		<button type="button" class="btn" onclick={toggleTheme}>{dark ? t.light : t.dark}</button>
	</div>
</header>

<main id="alat">
	<section class="intro">
		<h1>{t.headingA} <span>{t.headingB}</span></h1>
		<div>
			<p>{t.sub}</p>
			<p class="local"><b>{t.localA}</b> {t.localB}</p>
		</div>
	</section>

	<div class="tool">
		<section class={['stage', { dragging }]} bind:this={stage} tabindex="-1" aria-label={t.tool}>
			{#if !selected}
				<div class="empty">
					<!-- Kotak dari logo Lygopix: piksel yang menyusut, merah saat sudah kecil. -->
					<svg class="blocks" viewBox="0 0 4 12" aria-hidden="true" fill="var(--grey)">
						<rect width="4" height="4" />
						<rect y="6" width="3" height="3" opacity=".6" />
						<rect y="10" width="2" height="2" fill="var(--color-highlight)" />
					</svg>
					<p class="big">{dragging ? t.dropNow : t.dropTitle}</p>
					<p class="body">{t.dropBody}</p>
					<div class="empty-actions">
						<button type="button" class="btn-primary" onclick={() => fileInput.click()}>
							{t.choose}
						</button>
						<p class="limits">{t.limits}</p>
					</div>
				</div>
			{:else}
				{const result = $derived(selected.result)}
				{const smaller = $derived(!!result && result.blob.size < selected.file.size)}
				<div class="stage-head">
					<span class="fname" title={selected.name}>{selected.name}</span>
					{#if selected.width}
						<span class="dims">{selected.width} × {selected.height}</span>
					{/if}
					<span class="spacer"></span>
					{#if result}
						<button type="button" class="quiet" onclick={toggleZoom}>
							{zoomed ? t.fit : t.zoom}
						</button>
					{/if}
					<button type="button" class="quiet wide-only" onclick={() => fileInput.click()}>
						{t.addFiles}
					</button>
					<button type="button" class="quiet" onclick={clearAll}>{t.clear}</button>
				</div>

				{#if selected.error}
					<div class="stage-message">
						<p>{selected.error}</p>
					</div>
				{:else}
					<div class="compare" style="--w: {selected.width || 3}; --h: {selected.height || 2}">
						<div class={['viewport', { zoomed: zoomed && result }]} bind:this={viewport}>
							{#if selected.width}
								<div class={['frame', { alpha: selected.format !== 'jpeg' }]}>
									<img
										src={selected.url}
										alt={selected.name}
										draggable="false"
										style={result ? `clip-path: inset(0 ${100 - compareValue}% 0 0)` : ''}
									/>
									{#if result}
										<img
											src={result.url}
											alt=""
											draggable="false"
											style="clip-path: inset(0 0 0 {compareValue}%)"
										/>
										<input
											type="range"
											min="0"
											max="100"
											step="any"
											bind:value={compareValue}
											aria-label={t.compareLabel}
											aria-valuetext="{Math.round(compareValue)}%"
											onpointerdown={() => (beforeTouch = compareValue)}
											onpointercancel={() => (compareValue = beforeTouch)}
											onkeydown={() => zoomed && requestAnimationFrame(showHandle)}
										/>
										<div class="handle" style="left: {compareValue}%">
											<span>{@render icon('m9 7-5 5 5 5m6-10 5 5-5 5', 22)}</span>
										</div>
									{/if}
								</div>
							{/if}
						</div>
						{#if result}
							<div class="tags">
								<span>{t.original} · {bytes(selected.file.size)}</span>
								<span>{t.result} · {bytes(result.blob.size)}</span>
							</div>
						{/if}
					</div>
				{/if}

				<div class={['numbers', { stale: result && pending(selected) }]}>
					<div>
						<div class="label">{t.original}</div>
						<div class="value">{bytes(selected.file.size)}</div>
						<div class="sub">
							{selected.format?.toUpperCase() ?? '?'}
							{#if selected.width}<span>{selected.width} × {selected.height}</span>{/if}
						</div>
					</div>
					<div>
						<div class="label"><span aria-hidden="true">→</span> {t.result}</div>
						<div class="value">{result ? bytes(result.blob.size) : '—'}</div>
						<div class="sub">
							{#if result}
								{result.format.toUpperCase()} <span>{result.width} × {result.height}</span>
							{/if}
						</div>
					</div>
					<div class={['cut', { saved: smaller && selected.status !== 'cancelled' }]}>
						{#if result}
							<div class="label">
								{selected.status === 'done'
									? smaller
										? t.saved
										: t.colDelta
									: stateLabel(selected)}
							</div>
							<div class="value">{deltaLabel(selected)}</div>
							<div class="sub">
								{#if smaller}
									{t.smallerBy(bytes(selected.file.size - result.blob.size))}
								{:else if result.blob.size > selected.file.size}
									{t.biggerBy(bytes(result.blob.size - selected.file.size))}
								{:else}
									{t.sameSize}
								{/if}
							</div>
						{:else}
							<div class="label">{t.colStatus}</div>
							<div class="waiting">{stateLabel(selected)}</div>
						{/if}
					</div>
					{#if result?.missedTarget || noteOf(selected)}
						<p class={['caption', { missed: result?.missedTarget }]}>
							{noteOf(selected, !result?.missedTarget)}
							{#if result?.missedTarget}{@render missed(result)}{/if}
						</p>
					{/if}
				</div>
			{/if}
		</section>

		<aside class="panel" aria-label={t.settings}>
			<h2>{t.settings}</h2>

			<div class="field">
				<div class="field-head">
					<span class="flabel" id="format-label">{t.format}</span>
					{@render info(
						'format',
						t.format,
						formatChoice === 'jpeg' ? `${t.formatHint} ${t.bgHint}` : t.formatHint
					)}
					{#if formatChoice === 'jpeg'}
						<label class="bg">
							<span>{t.bgColor} <b>{bgColor}</b></span>
							<input type="color" bind:value={bgColor} oninput={() => changed(300)} />
						</label>
					{/if}
				</div>
				<div class="segmented" role="group" aria-labelledby="format-label">
					{#each formatOptions as option (option.value)}
						{const able = $derived(option.value === 'original' || writable[option.value])}
						<button
							type="button"
							disabled={!able}
							title={able ? undefined : t.formatUnsupported(option.label)}
							aria-pressed={formatChoice === option.value}
							onclick={() => {
								formatChoice = option.value;
								changed();
							}}
						>
							{option.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="field">
				<div class="field-head">
					<span class="flabel" id="quality-label">{t.quality}</span>
					{@render info('quality', t.quality, t.pngQualityNote)}
					<output for="quality" aria-live="off">{quality}</output>
				</div>
				<div class="segmented" role="group" aria-labelledby="quality-label">
					{#each presets as preset (preset.value)}
						<button
							type="button"
							aria-pressed={quality === preset.value}
							onclick={() => {
								quality = preset.value;
								changed();
							}}
						>
							{preset.name} <b>{preset.value}</b>
						</button>
					{/each}
				</div>
				<input
					id="quality"
					class="slider"
					type="range"
					min="1"
					max="100"
					bind:value={quality}
					style="--filled: {((quality - 1) / 99) * 100}%"
					aria-label={t.quality}
					oninput={() => changed(300)}
					onpointerdown={() => (beforeTouch = quality)}
					onpointercancel={() => {
						quality = beforeTouch;
						changed(300);
					}}
				/>
				<p class="hint">{activePreset ? t.presetNote(activePreset.name) : t.customNote}</p>
			</div>

			<div class="field pair">
				<div>
					<div class="field-head">
						<label for="target-size">{t.target}</label>
						{@render info('target', t.target, t.targetHint)}
					</div>
					<div class="number">
						<input
							id="target-size"
							type="number"
							min="0.01"
							step="any"
							placeholder="—"
							inputmode="decimal"
							bind:value={targetValue}
							aria-invalid={badTarget}
							aria-describedby="target-error"
							oninput={(event) => {
								badTarget = !event.currentTarget.validity.valid;
								changed(300);
							}}
						/>
						<select aria-label={t.targetUnit} bind:value={targetUnit} onchange={() => changed()}>
							<option value="KB">KB</option>
							<option value="MB">MB</option>
						</select>
					</div>
					<p class="hint" id="target-error" role="status">
						{badTarget ? t.invalidNumber : ''}
					</p>
				</div>
				<div>
					<div class="field-head">
						<label for="max-width">{t.maxWidth}</label>
						{@render info('max-width', t.maxWidth, t.maxWidthHint)}
					</div>
					<div class="number">
						<input
							id="max-width"
							type="number"
							min="1"
							step="any"
							placeholder={t.maxWidthPlaceholder}
							inputmode="numeric"
							bind:value={maxWidth}
							aria-invalid={badWidth}
							aria-describedby="width-error"
							oninput={(event) => {
								badWidth = !event.currentTarget.validity.valid;
								changed(300);
							}}
						/>
						<span>px</span>
					</div>
					<p class="hint" id="width-error" role="status">
						{badWidth ? t.invalidNumber : ''}
					</p>
				</div>
			</div>

			<div class="field">
				<div class="field-head">
					<label class="check">
						<input
							type="checkbox"
							bind:checked={keepMeta}
							aria-describedby={keepMeta ? 'meta-note' : undefined}
							onchange={() => changed()}
						/>
						<span>{t.keepMeta}</span>
					</label>
					{@render info('metadata', t.keepMeta, t.metaHint)}
				</div>
				{#if keepMeta}
					<p class="meta-note warn" id="meta-note" role="status">{t.metaWarn}</p>
				{/if}
			</div>

			<div class="actions">
				<button
					type="button"
					class="btn-primary"
					disabled={!selected?.result || pending(selected)}
					bind:this={downloadButton}
					onclick={() => downloadItem(selected!)}
				>
					{selected ? t.download : t.chooseFirst}
				</button>
				{#if busy}
					<button
						type="button"
						class="btn"
						onclick={() => {
							nextFocus = () => (downloadButton.disabled ? stage : downloadButton);
							cancel();
						}}
					>
						{t.cancel}
					</button>
				{:else if finished.length > 1}
					<button type="button" class="btn wide-only" onclick={downloadZip}>{t.downloadZip}</button>
				{/if}
			</div>
		</aside>
	</div>

	{#if items.length > 0}
		<section class="batch" tabindex="-1" aria-labelledby="batch-heading">
			<div class="batch-head">
				<h2 id="batch-heading">{t.batch}</h2>
				<p class="summary">
					{#if busy}
						{t.processing}
						{items.filter((item) => !pending(item)).length}/{items.length}
					{:else}
						{summaryText}
					{/if}
				</p>
				{#if busy}
					<button type="button" class="btn" onclick={cancel}>{t.cancel}</button>
				{/if}
				<div class="batch-actions">
					<button type="button" class="btn" onclick={() => fileInput.click()}>{t.addFiles}</button>
					{#if finished.length > 1}
						<button type="button" class="btn-primary" disabled={busy} onclick={downloadZip}>
							{t.downloadZip}
						</button>
					{/if}
				</div>
			</div>
			{#if zipError}
				<p class="zip-error" role="alert" bind:this={zipAlert}>{zipError}</p>
			{/if}
			<table>
				<thead>
					<tr>
						<td></td>
						<th scope="col">{t.colFile}</th>
						<th scope="col" class="num">{t.colBefore}</th>
						<th scope="col" class="num">{t.colAfter}</th>
						<th scope="col" class="num">{t.colDelta}</th>
						<th scope="col">{t.colStatus}</th>
						<td></td>
					</tr>
				</thead>
				<tbody bind:this={rows}>
					{#each items as item (item.id)}
						{const result = $derived(item.result)}
						{const bigger = $derived(!!result && result.blob.size > item.file.size)}
						<tr
							tabindex="-1"
							class={{ selected: item === selected }}
							aria-current={item === selected || undefined}
						>
							<td class="thumb">
								{#if item.width && !item.rejected}
									<img src={item.url} alt="" loading="lazy" decoding="async" draggable="false" />
								{:else}
									<span>{item.format?.toUpperCase() ?? '?'}</span>
								{/if}
							</td>
							<td class="file">
								<span class="fn" id="file-{item.id}">{item.name}</span>
								{#if item.width}
									<div class="meta">
										{item.width} × {item.height}
										{#if result}
											→ {result.format.toUpperCase()}
											{result.width} × {result.height} · {names.get(item.id)}
										{/if}
									</div>
								{/if}
								{#if item.error}
									<div class="meta error">{item.error}</div>
								{:else if noteOf(item)}
									<div class="meta">{noteOf(item)}</div>
								{/if}
								{#if result?.missedTarget}
									<div class="meta">{@render missed(result)}</div>
								{/if}
							</td>
							<td class="num" data-label={t.colBefore}>{bytes(item.file.size)}</td>
							<td class="num" data-label={t.colAfter}>{result ? bytes(result.blob.size) : '—'}</td>
							<td class="num" data-label={t.colDelta}>
								{#if result}
									<span
										class={[
											'delta',
											{ saved: result.blob.size < item.file.size && item.status !== 'cancelled' }
										]}
									>
										{deltaLabel(item)}
									</span>
								{:else}
									—
								{/if}
							</td>
							<td class="status">
								<span>
									{#if item.status === 'failed'}
										{@render icon('M18 6 6 18M6 6l12 12')}
									{:else if item.status === 'done'}
										{@render icon(bigger ? 'M12 19V5M5 12l7-7 7 7' : 'M20 6 9 17l-5-5')}
									{/if}
									{statusLabel(item)}
								</span>
							</td>
							<td class="row-actions">
								<div>
									{#if result}
										<button
											type="button"
											class="quiet"
											aria-describedby="file-{item.id}"
											onclick={() => compareItem(item)}
										>
											{t.compare}
										</button>
										{#if bigger}
											<button
												type="button"
												class="btn"
												aria-describedby="file-{item.id}"
												onclick={() => downloadOriginal(item)}
											>
												{t.downloadOriginal}
											</button>
										{/if}
										<button
											type="button"
											class={bigger ? 'quiet' : 'btn'}
											aria-describedby="file-{item.id}"
											disabled={pending(item)}
											onclick={() => downloadItem(item)}
										>
											{bigger ? t.downloadResult : t.downloadOne}
										</button>
									{/if}
									{#if item.status === 'cancelled' || (item.status === 'failed' && !item.rejected)}
										<button
											type="button"
											class="btn"
											aria-describedby="file-{item.id}"
											onclick={() => retry(item)}
										>
											{t.retry}
										</button>
									{/if}
									<button
										type="button"
										class="quiet"
										aria-describedby="file-{item.id}"
										onclick={() => removeItem(item)}
									>
										{t.remove}
									</button>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	{/if}

	<section class="about" id="penjelasan">
		<div>
			<h2>{t.aboutHeading}</h2>
			<p>{t.aboutBody}</p>
		</div>
		<dl>
			{#each [[t.specFormat, t.specFormatBody], [t.specLimits, t.specLimitsBody], [t.specMeta, t.specMetaBody], [t.specTarget, t.specTargetBody], [t.specRights, t.specRightsBody]] as [term, body] (term)}
				<div>
					<dt>{term}</dt>
					<dd>
						{#if term === t.specLimits}
							<ul>
								{#each t.specLimitsFigures as [figure, scope] (scope)}
									<li><b>{figure}</b> {scope}</li>
								{/each}
							</ul>
						{/if}
						{body}
					</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="about faq">
		<h2>{t.faqHeading}</h2>
		<div class="questions">
			{#each t.faq as [question, answer] (question)}
				<details>
					<summary>{question}</summary>
					<p>{answer}</p>
				</details>
			{/each}
		</div>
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
		<button type="button" class="btn" onclick={() => fileInput.click()}>{t.addFiles}</button>
		{#if finished.length > 1}
			<button type="button" class="btn-primary" disabled={busy} onclick={downloadZip}>
				{t.downloadZip}
			</button>
		{:else}
			<button
				type="button"
				class="btn-primary"
				disabled={!selected?.result || pending(selected)}
				onclick={() => downloadItem(selected!)}
			>
				{t.download}
			</button>
		{/if}
	</div>
{/if}

<p class="sr-only" role="status">{announcement}</p>

<input
	bind:this={fileInput}
	type="file"
	accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif"
	multiple
	hidden
	onchange={(event) => {
		void addFiles(event.currentTarget.files ?? []);
		event.currentTarget.value = '';
	}}
/>

<style>
	/* Kerangka */
	header,
	main,
	footer {
		padding-inline: max(24px, calc(50vw - 640px + 24px));
	}
	header {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 24px;
		min-height: 64px;
		background: var(--color-background);
		border-bottom: 1px solid var(--color-line);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 40px;
		color: inherit;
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
		min-width: 40px;
		color: var(--color-muted);
		text-decoration: none;
		font-size: 0.9375rem;
		line-height: 40px;
	}
	.header-actions {
		display: flex;
		gap: 8px;
	}
	.spacer {
		flex: 1;
	}
	main {
		padding-bottom: 88px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Tombol: satu utama, satu biasa, satu tanpa garis */
	button {
		font: inherit;
		color: inherit;
		cursor: pointer;
	}
	.btn,
	.btn-primary,
	.quiet {
		box-sizing: border-box;
		min-height: 40px;
		padding: 0 14px;
		border: 1px solid transparent;
		border-radius: var(--radius-control);
		background: transparent;
		font-size: 0.875rem;
		font-weight: 600;
		white-space: nowrap;
		transition:
			background-color 160ms ease-out,
			border-color 160ms ease-out;
	}
	.btn {
		border-color: var(--color-control);
	}
	.btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.btn-primary {
		min-height: 52px;
		padding: 0 24px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-size: 1rem;
		font-weight: 700;
	}
	.btn-primary:disabled {
		background: var(--grey);
		color: var(--navy);
		cursor: not-allowed;
	}
	.linklike {
		padding: 0;
		border: 0;
		background: none;
		font-weight: 700;
		text-decoration: underline;
	}
	.segmented {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 1px;
		overflow: hidden;
		border: 1px solid var(--color-control);
		border-radius: var(--radius-control);
		background: var(--color-control);
	}
	.segmented > * {
		display: grid;
		place-content: center;
		grid-auto-flow: column;
		gap: 6px;
		min-height: 44px;
		padding: 0 4px;
		border: 0;
		background: var(--color-background);
		color: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		text-decoration: none;
		transition: background-color 160ms ease-out;
	}
	.segmented b {
		font-family: var(--font-mono);
		font-weight: 400;
	}
	.segmented > [aria-pressed='true'],
	.segmented > [aria-current] {
		background: var(--color-text);
		color: var(--color-background);
		font-weight: 700;
	}
	.segmented > :disabled {
		background: color-mix(in srgb, var(--grey) 25%, var(--color-background));
		color: var(--color-muted);
		text-decoration: line-through;
		cursor: not-allowed;
	}
	.segmented > :focus-visible {
		outline-color: currentColor;
		outline-offset: -5px;
	}
	/* Hanya untuk penunjuk halus: di layar sentuh, hover menempel sesudah diketuk. */
	@media (hover: hover) {
		.btn:enabled:hover,
		.quiet:hover {
			background: color-mix(in srgb, var(--color-text) 10%, transparent);
		}
		.btn-primary:enabled:hover {
			background: color-mix(in srgb, var(--color-accent) 84%, var(--navy));
		}
		.segmented > :not([aria-pressed='true'], [aria-current], :disabled):hover {
			background: color-mix(in srgb, var(--color-text) 10%, var(--color-background));
		}
		nav a:hover,
		.info-btn:hover {
			color: var(--color-text);
		}
	}
	.lang > * {
		min-height: 40px;
		padding: 0 12px;
	}

	/* Judul: baris kedua memang mengecil */
	.intro {
		display: grid;
		grid-template-columns: 1.55fr 1fr;
		gap: 32px;
		align-items: end;
		padding: 32px 0 28px;
	}
	h1 {
		margin: 0;
		font-size: clamp(2.75rem, 6vw, 5.25rem);
		font-weight: 800;
		line-height: 0.98;
		letter-spacing: -0.04em;
	}
	h1 span {
		display: block;
		margin-top: 0.28em;
		font-size: 0.46em;
		letter-spacing: -0.02em;
		color: var(--color-highlight);
	}
	.intro p {
		margin: 0;
		max-width: 44ch;
		line-height: 1.5;
	}
	.intro .local {
		margin-top: 8px;
		font-size: 0.9375rem;
		color: var(--color-muted);
	}
	.intro b {
		color: var(--color-text);
	}

	@media (max-height: 820px) {
		.intro {
			padding-block: 20px;
		}
		h1 {
			font-size: clamp(2.75rem, 5vw, 4.25rem);
		}
	}

	/* Panggung: selalu gelap, di kedua tema */
	.tool {
		--stage-height: clamp(552px, calc(100svh - 288px), 720px);
		display: grid;
		padding-bottom: 28px;
		grid-template-columns: 1.55fr 1fr;
		gap: 32px;
	}
	.stage {
		--color-text: var(--platinum);
		--color-muted: var(--muted-on-navy);
		--color-line: var(--line-on-navy);
		--color-control: var(--grey);
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: var(--stage-height);
		overflow: hidden;
		border: 1px solid var(--color-line);
		border-radius: var(--radius-panel);
		background: var(--color-stage);
		color: var(--color-text);
	}
	.stage.dragging {
		background: color-mix(in srgb, var(--grey) 35%, var(--navy));
	}
	.stage.dragging::after {
		content: '';
		position: absolute;
		inset: 8px;
		z-index: 2;
		border: 2px solid var(--platinum);
		border-radius: 4px;
		pointer-events: none;
	}
	.stage :focus-visible {
		outline-color: var(--platinum);
	}
	/* Cincinnya jatuh di halaman, bukan di panggung yang selalu gelap. */
	.stage:focus-visible {
		outline-color: light-dark(var(--navy), var(--platinum));
	}
	.empty {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: flex-start;
		box-sizing: border-box;
		/* Tombolnya harus terlihat tanpa menggulir, juga di laptop 1366x650. */
		max-height: calc(100svh - 246px);
		min-height: 340px;
		padding: 40px;
	}
	.blocks {
		position: absolute;
		top: 40px;
		right: 40px;
		height: 60%;
	}
	.empty p {
		margin: 0;
	}
	.empty .big {
		font-size: clamp(1.75rem, 3.2vw, 2.75rem);
		font-weight: 800;
		line-height: 1.1;
		letter-spacing: -0.03em;
	}
	.empty .body {
		max-width: 42ch;
		margin: 12px 0 28px;
		line-height: 1.5;
		color: var(--color-muted);
	}
	.empty-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
	}
	.limits {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.stage-head {
		display: flex;
		align-items: center;
		gap: 4px;
		height: 56px;
		padding: 0 8px 0 20px;
	}
	.fname {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.fname,
	.dims {
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}
	.dims {
		margin-left: 8px;
		white-space: nowrap;
		color: var(--color-muted);
	}
	.stage-message {
		flex: 1;
		display: grid;
		align-content: end;
		padding: 20px;
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.4;
	}
	.stage-message p {
		max-width: 34ch;
		margin: 0;
	}

	/* Pembanding: gambar dan labelnya memakai ukuran --fit yang sama */
	.compare {
		--ratio: calc(var(--w) / var(--h));
		--fit: min(100cqw, 100cqh * var(--ratio), max(var(--w) * 1px, 240px));
		flex: 1;
		container-type: size;
		display: grid;
		place-items: center;
		min-height: 200px;
	}
	.compare > * {
		grid-area: 1 / 1;
	}
	.viewport {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: safe center;
	}
	.viewport.zoomed {
		overflow: auto;
		scrollbar-color: var(--grey) var(--navy);
	}
	/* Gambar yang diperbesar harus bisa digeser, jadi hanya garisnya yang menangkap penunjuk. */
	.zoomed .frame input {
		appearance: none;
		pointer-events: none;
	}
	.zoomed .frame input::-webkit-slider-thumb {
		appearance: none;
		width: 44px;
		height: calc(var(--h) * 1px);
		pointer-events: auto;
		touch-action: none;
	}
	.zoomed .frame input::-moz-range-thumb {
		width: 44px;
		height: calc(var(--h) * 1px);
		pointer-events: auto;
		touch-action: none;
	}
	.frame {
		position: relative;
		aspect-ratio: var(--ratio);
		width: var(--fit);
	}
	.zoomed .frame {
		width: calc(var(--w) * 1px);
	}
	.frame.alpha {
		background: repeating-conic-gradient(
				color-mix(in srgb, var(--grey) 40%, var(--platinum)) 0 25%,
				var(--platinum) 0 50%
			)
			0 0 / 24px 24px;
	}
	.frame img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.frame input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: ew-resize;
		touch-action: pan-y;
	}
	.handle {
		position: absolute;
		inset-block: 0;
		width: 2px;
		margin-left: -1px;
		background: var(--platinum);
		box-shadow: 0 0 0 1px var(--navy);
		pointer-events: none;
	}
	.handle span {
		position: absolute;
		top: 50%;
		left: 50%;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		translate: -50% -50%;
		border-radius: var(--radius-control);
		background: var(--platinum);
		box-shadow: 0 0 0 1px var(--navy);
		color: var(--navy);
	}
	.frame:has(input:focus-visible) .handle span {
		outline: 3px solid var(--navy);
		box-shadow: 0 0 0 7px var(--platinum);
	}
	.tags {
		z-index: 1;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		box-sizing: border-box;
		/* Selebar gambarnya; pada gambar tegak yang sempit tetap cukup untuk kedua label. */
		width: max(var(--fit), min(100%, 320px));
		height: calc(var(--fit) / var(--ratio));
		padding: 12px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1;
		white-space: nowrap;
		pointer-events: none;
	}
	.zoomed + .tags {
		width: 100%;
		height: 100%;
	}
	.tags span {
		padding: 6px 9px;
		border: 1px solid var(--line-on-navy);
		border-radius: 4px;
		background: var(--navy);
	}

	/* Asli, hasil, potongan */
	.numbers {
		display: grid;
		grid-template-columns: 1fr 1fr minmax(212px, 0.8fr);
		grid-template-rows: auto minmax(52px, auto);
		border-top: 1px solid var(--color-line);
	}
	.numbers > div {
		padding: 16px 20px 12px;
	}
	.numbers.stale > div:not(.cut) .value {
		opacity: 0.6;
	}
	.label {
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.value {
		font-family: var(--font-mono);
		font-size: clamp(1.5rem, 2.3vw, 2rem);
		font-weight: 700;
		line-height: 1.25;
		white-space: nowrap;
	}
	.sub {
		min-height: 1.5em;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.sub span {
		white-space: nowrap;
	}
	.numbers > .cut {
		grid-row: 1 / 3;
		grid-column: 3;
		background: var(--grey);
		color: var(--navy);
	}
	.numbers > .cut.saved {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.cut .label,
	.cut .sub {
		color: inherit;
	}
	.cut .value {
		font-size: clamp(2rem, 3.2vw, 2.875rem);
		line-height: 1.1;
		letter-spacing: -0.04em;
	}
	.waiting {
		font-size: 1.125rem;
		font-weight: 700;
	}
	.caption {
		grid-column: 1 / 3;
		margin: 0;
		padding: 4px 20px 12px;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-muted);
	}
	.caption.missed {
		font-weight: 600;
		color: var(--color-text);
	}
	.caption .linklike {
		color: var(--color-text);
	}

	/* Pengaturan: daftar bergaris, bukan kartu */
	.panel {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	h2 {
		margin: 0;
		font-size: clamp(1.5rem, 2.4vw, 2rem);
		font-weight: 800;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}
	.panel h2 {
		padding-bottom: 8px;
		font-size: 1.25rem;
		font-weight: 700;
	}
	.field {
		padding: 10px 0 14px;
		border-top: 1px solid var(--color-line);
	}
	.field-head {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-size: 0.9375rem;
		font-weight: 600;
	}
	.field-head output {
		margin-left: auto;
		font-family: var(--font-mono);
		font-size: 1.5rem;
		font-weight: 700;
	}
	.info-btn {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		padding: 0;
		border: 0;
		border-radius: var(--radius-control);
		background: none;
		color: var(--color-muted);
	}
	.info-pop {
		width: min(300px, calc(100vw - 32px));
		box-sizing: border-box;
		padding: 12px 14px;
		border: 0;
		border-radius: var(--radius-control);
		background: var(--color-text);
		color: var(--color-background);
		font-size: 0.875rem;
		line-height: 1.5;
	}
	@supports (position-area: bottom) {
		.info-pop {
			inset: auto;
			margin: 0 16px;
			position-area: bottom span-right;
			position-try-fallbacks:
				flip-inline,
				flip-block,
				bottom span-all,
				top span-all;
		}
	}
	.bg {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-left: auto;
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.2;
		text-align: right;
	}
	.bg b {
		display: block;
		font-family: var(--font-mono);
		font-weight: 400;
		color: var(--color-muted);
	}
	.bg input {
		appearance: none;
		flex: none;
		width: 44px;
		height: 40px;
		padding: 3px;
		border: 1px solid var(--color-control);
		border-radius: var(--radius-control);
		background: none;
		cursor: pointer;
	}
	.bg input::-webkit-color-swatch-wrapper {
		padding: 0;
	}
	.bg input::-webkit-color-swatch {
		border: 0;
		border-radius: 4px;
	}
	.bg input::-moz-color-swatch {
		border: 0;
		border-radius: 4px;
	}
	.slider {
		--track: linear-gradient(to right, var(--color-text) var(--filled), var(--grey) var(--filled));
		appearance: none;
		display: block;
		width: 100%;
		height: 40px;
		margin: 4px 0 0;
		background: none;
		cursor: pointer;
	}
	.slider::-webkit-slider-runnable-track {
		height: 6px;
		border-radius: 2px;
		background: var(--track);
	}
	.slider::-moz-range-track {
		height: 6px;
		border-radius: 2px;
		background: var(--track);
	}
	.slider::-webkit-slider-thumb {
		appearance: none;
		width: 24px;
		height: 24px;
		margin-top: -9px;
		border-radius: 4px;
		background: var(--color-text);
	}
	.slider::-moz-range-thumb {
		width: 24px;
		height: 24px;
		border: 0;
		border-radius: 4px;
		background: var(--color-text);
	}
	.hint {
		min-height: 1.4em;
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-muted);
	}
	.pair {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 16px;
		padding-bottom: 6px;
		line-height: 1.2;
	}
	.number {
		display: flex;
		border: 1px solid var(--color-control);
		border-radius: var(--radius-control);
	}
	.number > * {
		box-sizing: border-box;
		min-width: 0;
		height: 44px;
		padding: 0 12px;
		border: 0;
		border-radius: 6px;
		background: none;
		color: inherit;
		font-family: var(--font-mono);
		font-size: 1rem;
	}
	.number input {
		appearance: textfield;
		flex: 1;
		width: 0;
	}
	.number input::-webkit-inner-spin-button {
		appearance: none;
	}
	.number input::placeholder {
		color: var(--color-muted);
		opacity: 1;
	}
	.number:has([aria-invalid='true']) {
		border-width: 2px;
		border-style: dashed;
	}
	.number option {
		background: var(--color-background);
		color: var(--color-text);
	}
	.number span {
		flex: none;
		line-height: 44px;
		color: var(--color-muted);
	}
	.pair .hint {
		margin-top: 4px;
		font-weight: 600;
		color: var(--color-text);
	}
	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 40px;
		font-size: 0.9375rem;
		font-weight: 600;
		cursor: pointer;
	}
	.check input {
		appearance: none;
		flex: none;
		display: grid;
		width: 22px;
		height: 22px;
		margin: 0;
		border: 1px solid var(--color-control);
		border-radius: 4px;
		cursor: pointer;
	}
	.check input:checked {
		background: var(--color-text);
	}
	.check input:checked::before {
		content: '';
		margin: 4px 3px;
		background: var(--color-background);
		clip-path: polygon(12% 48%, 0 62%, 38% 100%, 100% 18%, 86% 4%, 37% 72%);
	}
	.meta-note {
		min-height: 4.2em;
		margin: 0 0 0 32px;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--color-muted);
	}
	.meta-note.warn {
		font-weight: 600;
		color: var(--color-text);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: auto;
	}
	.actions .btn-primary {
		flex: 1;
	}
	.actions .btn {
		min-height: 52px;
	}

	/* Batch: tabel kerja */
	.batch {
		margin-top: 56px;
	}
	.batch-head {
		display: flex;
		align-items: center;
		gap: 8px 20px;
		padding-bottom: 16px;
	}
	.summary {
		flex: 1;
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--color-muted);
	}
	.batch-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.batch-actions > * {
		min-height: 44px;
		font-size: 0.875rem;
	}
	.zip-error {
		margin: 0 0 16px;
		font-weight: 600;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		border-top: 2px solid var(--color-text);
		font-size: 0.9375rem;
	}
	th {
		padding: 10px 12px;
		font-size: 0.8125rem;
		font-weight: 600;
		text-align: left;
		color: var(--color-muted);
	}
	tbody td {
		padding: 12px;
		border-top: 1px solid var(--color-line);
	}
	td:first-child {
		padding-left: 0;
	}
	td:last-child {
		padding-right: 0;
	}
	.num {
		font-family: var(--font-mono);
		text-align: right;
		white-space: nowrap;
	}
	th.num {
		font-family: inherit;
	}
	.thumb {
		width: 64px;
	}
	.thumb > * {
		display: grid;
		place-items: center;
		width: 64px;
		height: 48px;
		border-radius: 4px;
		object-fit: cover;
		background: var(--grey);
		color: var(--navy);
		font-family: var(--font-mono);
		font-size: 0.6875rem;
	}
	tr.selected .thumb > * {
		outline: 2px solid var(--color-text);
		outline-offset: 2px;
	}
	.fn {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.meta {
		margin-top: 2px;
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--color-muted);
		overflow-wrap: anywhere;
	}
	.meta.error {
		font-weight: 600;
		color: var(--color-text);
	}
	.delta {
		display: inline-block;
		padding: 4px 8px;
		border-radius: 4px;
		background: var(--grey);
		color: var(--navy);
		font-weight: 700;
	}
	.delta.saved {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.status span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.875rem;
		white-space: nowrap;
	}
	.status :global(svg) {
		flex: none;
	}
	.row-actions div {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
	.row-actions .quiet {
		padding: 0 10px;
	}
	/* Di bawah lebar ini keempat tombolnya memeras kolom nama berkas. */
	@media (max-width: 1239px) {
		.dims {
			display: none;
		}
		.file {
			min-width: 200px;
		}
		.status span {
			white-space: normal;
		}
		.row-actions {
			min-width: 236px;
		}
		.row-actions div {
			flex-wrap: wrap;
			gap: 4px;
		}
	}

	/* Penjelasan */
	.about {
		display: grid;
		grid-template-columns: 1fr 1.9fr;
		gap: 32px;
		margin-top: 68px;
	}
	.about p,
	dd {
		margin: 0;
		max-width: 66ch;
		line-height: 1.55;
		color: var(--color-muted);
	}
	.about h2 + p {
		margin-top: 12px;
		max-width: 36ch;
	}
	dl {
		margin: 0;
	}
	dl div {
		display: grid;
		grid-template-columns: 160px 1fr;
		gap: 24px;
		padding: 18px 0;
		border-top: 1px solid var(--color-line);
	}
	dt {
		font-weight: 700;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(4, auto);
		gap: 12px 24px;
		margin: 0 0 12px;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
	}
	li b {
		display: block;
		font-family: var(--font-mono);
		font-size: 1.5rem;
		line-height: 1.2;
		white-space: nowrap;
		color: var(--color-text);
	}
	.faq {
		display: block;
		margin-top: 64px;
	}
	.questions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 32px;
		align-items: start;
		margin-top: 20px;
	}
	details {
		border-top: 1px solid var(--color-line);
	}
	summary {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 14px 0;
		font-weight: 600;
		line-height: 1.5;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		content: '+' / '';
		font-family: var(--font-mono);
		font-size: 1.25rem;
		line-height: 1.2;
	}
	details[open] summary::after {
		content: '−';
		content: '−' / '';
	}
	details p {
		padding-bottom: 18px;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		padding-bottom: 28px;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	footer::before {
		content: '';
		flex: 0 0 100%;
		margin-bottom: 16px;
		border-top: 1px solid var(--color-line);
	}
	.mobile-bar {
		display: none;
	}

	@media (max-width: 1023px) {
		header,
		main,
		footer {
			padding-inline: 16px;
		}
		header {
			/* Baris kedua (menu) ditulis lebih dulu daripada tombol di baris pertama. */
			reading-flow: flex-visual;
			position: static;
			flex-wrap: wrap;
			gap: 4px 12px;
			padding-block: 10px 4px;
		}
		.brand {
			margin-right: auto;
		}
		.brand small {
			display: none;
		}
		nav {
			order: 3;
			width: 100%;
			margin: 0;
		}
		.intro {
			grid-template-columns: 1fr;
			gap: 16px;
			padding: 24px 0;
		}
		.tool {
			--stage-height: 0;
			--picture: clamp(200px, 40svh, 480px);
			grid-template-columns: minmax(0, 1fr);
			gap: 24px;
		}
		.empty {
			min-height: 300px;
			max-height: none;
			padding: 24px 20px;
		}
		.wide-only {
			display: none;
		}
		.compare {
			flex: none;
			height: var(--picture);
		}
		/*
		 * Gambar dan angkanya tetap terlihat saat setelan di bawahnya digeser: kepalanya (57px)
		 * boleh tergulir. Di layar pendek gambarnya (200px) ikut tergulir, tinggal bilah angkanya.
		 */
		.stage:not(:has(.empty)) {
			position: sticky;
			top: -57px;
			z-index: 10;
			margin-inline: -16px;
			border-inline: 0;
			border-radius: 0;
		}
		.panel :is(button, input, select) {
			scroll-margin-top: calc(var(--picture) + 260px);
		}
		@media (max-height: 599px) {
			.stage:not(:has(.empty)) {
				top: -257px;
			}
			.panel :is(button, input, select) {
				scroll-margin-top: 220px;
			}
		}
		/* Diperbesar 300-400%: panggung lengket dan bilah bawah akan menutupi semua setelan. */
		@media (max-height: 359px) {
			.stage:not(:has(.empty)) {
				position: static;
			}
			.panel :is(button, input, select) {
				scroll-margin-top: 0;
			}
		}
		/* Catatan target di panggung bisa bertambah saat angkanya diketik. */
		.number input {
			scroll-margin-bottom: 84px;
		}
		/* Papan ketik ponsel menyisakan sedikit ruang: panggung mengalah saat mengetik angka. */
		.tool:has(input[type='number']:focus) .stage {
			position: static;
		}
		.stage-head {
			padding-left: 16px;
		}
		/* Flex, bukan grid: saat teksnya diperbesar, bagiannya turun baris dan tidak terpotong. */
		.numbers {
			display: flex;
			flex-wrap: wrap;
		}
		.numbers > div {
			flex: 1 0 min-content;
			padding: 10px 8px 10px 16px;
		}
		.numbers > .cut {
			padding-bottom: 10px;
		}
		.caption {
			flex: 1 0 100%;
			box-sizing: border-box;
			padding: 8px 16px;
			border-top: 1px solid var(--color-line);
		}
		.value {
			font-size: 1.125rem;
		}
		.cut .value {
			font-size: 1.75rem;
		}
		.sub {
			font-size: 0.75rem;
		}
		.batch-head {
			flex-wrap: wrap;
		}
		.batch-head h2 {
			width: 100%;
		}
		.batch-actions {
			display: none;
		}
		thead {
			display: none;
		}
		table,
		tbody {
			display: block;
		}
		tr {
			display: grid;
			grid-template-columns: 64px minmax(0, 72px) minmax(0, 72px) auto minmax(0, 1fr);
			gap: 10px 12px;
			align-items: start;
			padding: 16px 0;
			border-top: 1px solid var(--color-line);
		}
		tbody td {
			padding: 0;
			border: 0;
		}
		.file,
		.status {
			grid-column: 2 / -1;
		}
		.file + .num {
			grid-column: 2;
		}
		.row-actions {
			grid-column: 1 / -1;
		}
		.num {
			text-align: left;
			white-space: normal;
		}
		.num::before {
			content: attr(data-label);
			display: block;
			margin-bottom: 4px;
			font-family: var(--font-sans);
			font-size: 0.75rem;
			color: var(--color-muted);
		}
		.delta {
			margin-top: -4px;
		}
		.linklike {
			display: block;
			min-height: 40px;
		}
		.row-actions div {
			flex-wrap: wrap;
			justify-content: flex-start;
			gap: 4px;
			margin-left: -8px;
		}
		.row-actions .quiet {
			padding: 0 8px;
		}
		.row-actions .btn {
			padding: 0 10px;
		}
		.row-actions button,
		.check,
		.slider {
			min-height: 44px;
		}
		.about {
			grid-template-columns: 1fr;
			gap: 20px;
			margin-top: 36px;
		}
		.questions {
			grid-template-columns: 1fr;
		}
		.about h2 + p {
			max-width: 60ch;
		}
		dl div {
			grid-template-columns: 1fr;
			gap: 4px;
		}
		main {
			padding-bottom: 56px;
		}
		footer:has(+ .mobile-bar) {
			padding-bottom: 104px;
		}
		.mobile-bar {
			position: fixed;
			inset: auto 0 0;
			z-index: 25;
			display: flex;
			gap: 8px;
			padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
			border-top: 1px solid var(--color-line);
			background: var(--color-background);
		}
		.mobile-bar > * {
			min-height: 52px;
			padding-inline: 10px;
			font-size: 0.875rem;
		}
		.mobile-bar .btn-primary {
			flex: 1;
			white-space: normal;
		}
	}

	@media (max-width: 767px) {
		.tool {
			--picture: clamp(200px, 27svh, 380px);
		}
		.empty {
			min-height: 0;
		}
		.blocks {
			position: static;
			align-self: flex-end;
			height: 64px;
			margin-bottom: 4px;
		}
		/* Di ponsel pendek, tombolnya lebih penting daripada gambarnya. */
		@media (max-height: 700px) {
			.blocks {
				display: none;
			}
		}
		.field-head:has(.bg) {
			flex-wrap: wrap;
		}
		.bg {
			width: 100%;
			min-height: 48px;
			justify-content: space-between;
			text-align: left;
		}
		.bg b {
			display: inline;
		}
		ul {
			grid-template-columns: 1fr 1fr;
		}
	}

	/* Mode kontras tinggi: kendali buatan sendiri memakai warna sistem, bukan menghilang. */
	@media (forced-colors: active) {
		.slider,
		.check input,
		.segmented > [aria-pressed='true'],
		.segmented > [aria-current] {
			--color-text: CanvasText;
			--color-background: Canvas;
			--color-control: CanvasText;
			--grey: GrayText;
			forced-color-adjust: none;
		}
	}
</style>
