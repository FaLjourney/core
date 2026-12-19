<script lang="ts">
	import { Button, Panel, Slider } from '@core/ui';

	interface Layer {
		id: number;
		x: number;
		y: number;
		blur: number;
		spread: number;
		color: string;
		opacity: number;
		inset: boolean;
		active: boolean;
	}

	let nextId = 3;
	let layers = $state<Layer[]>([
		{
			id: 1,
			x: 0,
			y: 1,
			blur: 2,
			spread: 0,
			color: '#1e1b4b',
			opacity: 12,
			inset: false,
			active: true
		},
		{
			id: 2,
			x: 0,
			y: 12,
			blur: 32,
			spread: -8,
			color: '#1e1b4b',
			opacity: 18,
			inset: false,
			active: true
		}
	]);
	let selectedId = $state(2);
	let background = $state<'terang' | 'gelap' | 'indigo' | 'pola' | 'shader'>('terang');
	let shaderCanvas = $state<HTMLCanvasElement | null>(null);
	let component = $state<'kartu' | 'tombol' | 'modal' | 'teks'>('kartu');
	let exportFormat = $state<'css' | 'variabel' | 'tailwind' | 'dtcg'>('css');
	let lightAngle = $state(135);
	let lightDistance = $state(16);
	let copied = $state(false);
	let presetName = $state('Tenang');

	const selected = $derived(layers.find((l) => l.id === selectedId) ?? layers[0]);

	function hexToRgba(hex: string, opacity: number): string {
		const n = parseInt(hex.slice(1), 16);
		return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${(opacity / 100).toFixed(2)})`;
	}

	function layerCss(l: Layer, scale = 1): string {
		const px = (v: number) => `${Math.round(v * scale)}px`;
		return `${l.inset ? 'inset ' : ''}${px(l.x)} ${px(l.y)} ${px(l.blur)} ${px(l.spread)} ${hexToRgba(l.color, l.opacity)}`;
	}

	const shadowValue = $derived.by(() => {
		const active = layers.filter((l) => l.active);
		return active.length ? active.map((l) => layerCss(l)).join(', ') : 'none';
	});

	const scaleLevels = $derived(
		[
			{ name: 'shadow-xs', factor: 0.25 },
			{ name: 'shadow-sm', factor: 0.5 },
			{ name: 'shadow-md', factor: 1 },
			{ name: 'shadow-lg', factor: 1.75 },
			{ name: 'shadow-xl', factor: 2.75 }
		].map((level) => ({
			...level,
			value:
				layers
					.filter((l) => l.active)
					.map((l) => layerCss(l, level.factor))
					.join(', ') || 'none'
		}))
	);

	const exportText = $derived.by(() => {
		if (exportFormat === 'css') return `.kartu {\n\tbox-shadow: ${shadowValue};\n}`;
		if (exportFormat === 'variabel')
			return `:root {\n${scaleLevels.map((l) => `\t--${l.name}: ${l.value};`).join('\n')}\n}`;
		if (exportFormat === 'tailwind')
			return `@theme {\n${scaleLevels.map((l) => `\t--${l.name}: ${l.value};`).join('\n')}\n}`;
		return JSON.stringify(
			{
				shadow: Object.fromEntries(
					scaleLevels.map((l) => [
						l.name.replace('shadow-', ''),
						{ $type: 'shadow', $value: l.value }
					])
				)
			},
			null,
			'\t'
		);
	});

	const presets: { name: string; group: string; layers: Omit<Layer, 'id' | 'active'>[] }[] = [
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

	function applyPreset(preset: (typeof presets)[number]) {
		layers = preset.layers.map((l) => ({ ...l, id: nextId++, active: true }));
		selectedId = layers[layers.length - 1].id;
		presetName = preset.name;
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
			active: true
		};
		layers = [...layers, layer];
		selectedId = layer.id;
	}

	function removeLayer(id: number) {
		if (layers.length <= 1) return;
		layers = layers.filter((l) => l.id !== id);
		if (selectedId === id) selectedId = layers[layers.length - 1].id;
	}

	function applyLight() {
		const rad = ((lightAngle - 90) * Math.PI) / 180;
		layers = layers.map((l, i) => {
			const d = lightDistance * (0.4 + i * 0.6);
			return { ...l, x: Math.round(Math.cos(rad) * d), y: Math.round(Math.sin(rad) * d) };
		});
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

	async function copyExport() {
		try {
			await navigator.clipboard.writeText(exportText);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
		}
	}
</script>

<header class="topbar">
	<div class="brand">
		<span class="mark" aria-hidden="true"></span>
		<div>
			<h1>Diffusora</h1>
			<p>Generator bayangan CSS</p>
		</div>
	</div>
	<p class="topbar-note">Tanpa akun · berjalan di browser · hasil bebas dipakai komersial</p>
</header>

<div class="tool">
	<section class="preview" aria-label="Pratinjau bayangan">
		<div class="preview-bar">
			<div class="segmented" role="group" aria-label="Komponen pratinjau">
				{#each [['kartu', 'Kartu'], ['tombol', 'Tombol'], ['modal', 'Modal'], ['teks', 'Teks']] as [value, label] (value)}
					<button
						class={component === value ? 'active' : ''}
						aria-pressed={component === value}
						onclick={() => (component = value as typeof component)}
					>
						{label}
					</button>
				{/each}
			</div>
			<div class="segmented" role="group" aria-label="Latar pratinjau">
				{#each [['terang', 'Terang'], ['gelap', 'Gelap'], ['indigo', 'Indigo'], ['pola', 'Pola Valchora'], ['shader', 'Shader senja']] as [value, label] (value)}
					<button
						class={background === value ? 'active' : ''}
						aria-pressed={background === value}
						onclick={() => (background = value as typeof background)}
					>
						{label}
					</button>
				{/each}
			</div>
		</div>

		<div class="stage stage-{background}">
			{#if background === 'shader'}
				<canvas bind:this={shaderCanvas} class="shader-canvas" aria-hidden="true"></canvas>
			{/if}
			{#if component === 'kartu'}
				<article class="sample-card" style="box-shadow: {shadowValue}">
					<p class="sample-kicker">Elevasi</p>
					<h2>Permukaan yang terangkat</h2>
					<p>Bayanganmu jatuh di sini, persis seperti CSS yang akan kau salin.</p>
					<span class="sample-meta">
						{presetName} · {layers.filter((l) => l.active).length} lapisan aktif
					</span>
				</article>
			{:else if component === 'tombol'}
				<button class="sample-button" style="box-shadow: {shadowValue}">Simpan perubahan</button>
			{:else if component === 'modal'}
				<div
					class="sample-modal"
					style="box-shadow: {shadowValue}"
					role="img"
					aria-label="Contoh modal"
				>
					<h2>Hapus berkas ini?</h2>
					<p>Tindakan ini tidak dapat dibatalkan.</p>
					<div class="sample-actions"><span>Batal</span><span class="danger">Hapus</span></div>
				</div>
			{:else}
				<div class="sample-text" style="box-shadow: {shadowValue}">
					<h2>Judul di atas permukaan</h2>
					<p>Blok teks dengan bayangan yang sama, untuk menilai keterbacaan tepinya.</p>
				</div>
			{/if}
		</div>

		<div class="scale" aria-label="Skala elevasi">
			{#each scaleLevels as level (level.name)}
				<figure>
					<div class="scale-box" style="box-shadow: {level.value}"></div>
					<figcaption>{level.name}</figcaption>
				</figure>
			{/each}
		</div>
		<p class="scale-note">
			Skala elevasi lima level, diturunkan dari bayangan yang sedang kau edit.
		</p>
	</section>

	<aside class="controls">
		<Panel>
			<h2 class="panel-title">Preset</h2>
			<div class="preset-grid">
				{#each presets as preset (preset.name)}
					<button
						class={presetName === preset.name ? 'preset active' : 'preset'}
						aria-pressed={presetName === preset.name}
						onclick={() => applyPreset(preset)}
					>
						<span
							class="preset-swatch"
							style="box-shadow: {preset.layers
								.map((l) => layerCss({ ...l, id: 0, active: true }, 0.45))
								.join(', ')}"
						></span>
						<span>{preset.name}<small>{preset.group}</small></span>
					</button>
				{/each}
			</div>
		</Panel>

		<Panel>
			<div class="panel-head">
				<h2 class="panel-title">Lapisan</h2>
				<button class="text-button" onclick={addLayer} disabled={layers.length >= 8}>
					+ Tambah lapisan
				</button>
			</div>
			<ul class="layer-list">
				{#each layers as layer, i (layer.id)}
					<li class={layer.id === selectedId ? 'selected' : ''}>
						<button class="layer-name" onclick={() => (selectedId = layer.id)}>
							Lapisan {i + 1}
							<small>{layer.inset ? 'inset' : 'outset'} · blur {layer.blur}px</small>
						</button>
						<label class="layer-toggle">
							<input type="checkbox" bind:checked={layer.active} />
							<span>Aktif</span>
						</label>
						<button
							class="icon-button"
							aria-label="Hapus lapisan {i + 1}"
							disabled={layers.length <= 1}
							onclick={() => removeLayer(layer.id)}
						>
							×
						</button>
					</li>
				{/each}
			</ul>

			{#if selected}
				<div class="sliders">
					<Slider label="Offset X" bind:value={selected.x} min={-200} max={200} unit="px" />
					<Slider label="Offset Y" bind:value={selected.y} min={-200} max={200} unit="px" />
					<Slider label="Blur" bind:value={selected.blur} min={0} max={200} unit="px" />
					<Slider label="Spread" bind:value={selected.spread} min={-100} max={100} unit="px" />
					<Slider label="Opacity" bind:value={selected.opacity} min={0} max={100} unit="%" />
				</div>
				<div class="color-row">
					<label for="shadow-color">Warna bayangan</label>
					<span class="color-field">
						<input id="shadow-color" type="color" bind:value={selected.color} />
						<code>{selected.color}</code>
					</span>
				</div>
				<label class="check-row">
					<input type="checkbox" bind:checked={selected.inset} />
					<span><code>inset</code> — bayangan di dalam permukaan</span>
				</label>
			{/if}
		</Panel>

		<Panel>
			<h2 class="panel-title">Arah cahaya</h2>
			<div class="sliders">
				<Slider label="Sudut" bind:value={lightAngle} min={0} max={359} unit="°" />
				<Slider label="Jarak" bind:value={lightDistance} min={0} max={200} unit="px" />
			</div>
			<button class="text-button" onclick={applyLight}>Terapkan ke semua lapisan</button>
		</Panel>

		<Panel>
			<h2 class="panel-title">Ekspor</h2>
			<div class="segmented export-tabs" role="group" aria-label="Format ekspor">
				{#each [['css', 'CSS'], ['variabel', 'Variabel'], ['tailwind', 'Tailwind'], ['dtcg', 'DTCG']] as [value, label] (value)}
					<button
						class={exportFormat === value ? 'active' : ''}
						aria-pressed={exportFormat === value}
						onclick={() => (exportFormat = value as typeof exportFormat)}
					>
						{label}
					</button>
				{/each}
			</div>
			<pre class="export-code"><code>{exportText}</code></pre>
			<Button onclick={copyExport}>{copied ? 'Tersalin' : 'Salin hasil'}</Button>
			<p class="export-note" aria-live="polite">
				{copied ? 'Hasil tersalin ke clipboard.' : 'Nilai persis seperti pratinjau, tanpa diubah.'}
			</p>
		</Panel>
	</aside>
</div>

<section class="about">
	<h2>Bayangan sebagai sistem, bukan efek tunggal</h2>
	<p>
		Diffusora menyusun bayangan berlapis — lapisan kontak yang tajam dan lapisan ambient yang lembut
		— lalu menurunkannya menjadi skala elevasi lima level yang konsisten. Uji di latar terang,
		gelap, berwarna, atau pola Valchora sebelum menyalinnya ke proyekmu.
	</p>
	<div class="about-grid">
		<div>
			<h3>Berlapis</h3>
			<p>
				Sampai delapan lapisan, masing-masing dengan offset, blur, spread, warna, dan inset sendiri.
			</p>
		</div>
		<div>
			<h3>Siap token</h3>
			<p>Ekspor CSS, variabel, tema Tailwind v4, dan token DTCG JSON dari model yang sama.</p>
		</div>
		<div>
			<h3>Lokal</h3>
			<p>Tanpa akun dan tanpa unggahan. Nilai desainmu tidak meninggalkan browser.</p>
		</div>
	</div>
</section>

<footer>
	<p>Diffusora · kode AGPL-3.0 · hasilmu bebas dipakai, termasuk komersial, tanpa atribusi.</p>
	<p>Pola latar pratinjau: Carina Nebula × Galaksi, dibuat dengan Valchora.</p>
</footer>

<div class="mobile-bar">
	<span>{presetName} · {layers.filter((l) => l.active).length} lapisan</span>
	<Button onclick={copyExport}>{copied ? 'Tersalin' : 'Salin CSS'}</Button>
</div>

<style>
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
		width: 34px;
		height: 34px;
		border-radius: 9px;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow:
			0 1px 2px rgb(30 27 75 / 0.18),
			0 10px 24px -6px rgb(79 70 229 / 0.45);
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
	.layer-name:focus-visible {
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
		background: #0b1026 url('/pola-valchora.svg') center / cover no-repeat;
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
		color: #525252;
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
	.scale-note {
		margin: 10px 2px 0;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.controls {
		display: grid;
		gap: 16px;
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
	.layer-list li {
		display: flex;
		gap: 10px;
		align-items: center;
		padding: 8px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: var(--color-background);
	}
	.layer-list li.selected {
		border: 2px solid var(--color-accent);
		padding: 7px 9px;
	}
	.layer-name {
		flex: 1;
		padding: 4px;
		border: 0;
		background: none;
		color: var(--color-text);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		text-align: left;
		cursor: pointer;
	}
	.layer-name small {
		display: block;
		color: var(--color-muted);
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}
	.layer-toggle,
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
		width: 36px;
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
	.color-field code {
		font-size: 0.875rem;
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
	.about-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 24px;
		margin-top: 28px;
	}
	.about-grid h3 {
		margin: 0 0 6px;
		font-size: 1rem;
	}
	.about-grid p {
		margin: 0;
		font-size: 0.9375rem;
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
		.scale figcaption {
			font-size: 0.625rem;
			letter-spacing: -0.03em;
		}
		.about-grid {
			grid-template-columns: 1fr;
		}
		.topbar-note {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stage {
			transition: none;
		}
	}
</style>
