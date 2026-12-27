<script lang="ts">
	import { onMount } from 'svelte';
	import type { Tone } from '../highlight';
	import type { Text } from '../text';

	let { t }: { t: Text } = $props();

	let dialog: HTMLDialogElement;

	/** Alamat yang berakhiran #panduan langsung membuka layarnya. */
	function openLink() {
		if (location.hash === '#panduan') dialog.showModal();
	}
	onMount(openLink);

	const tones: Tone[] = ['x', 'y', 'blur', 'spread', 'opacity'];
	const steps = $derived([
		[t.guide1, t.guide1Body],
		[t.guide2, t.guide2Body],
		[t.guide3, t.guide3Body],
		[t.guide4, t.guide4Body],
		[t.guide5, t.guide5Body],
		[t.guide6, t.guide6Body]
	]);
	const uses = $derived([
		['CSS', '<div class="shadow-md">', t.useCss],
		[t.declaration, '.card { box-shadow: … }', t.useDeclaration],
		[t.variables, 'box-shadow: var(--shadow-md);', t.useVariables],
		['Tailwind', '<div class="shadow-md">', t.useTailwind],
		['DTCG', 'diffusora-dtcg.tokens.json', t.useDtcg]
	]);
	const keys = $derived([
		['Ctrl Z', t.undo],
		['Ctrl Shift Z', t.redo],
		['← →', t.keyArrows],
		['Shift ← →', t.keyLamp]
	]);
</script>

<!-- *label di layar* jadi tebal, `kode` jadi kode; selebihnya apa adanya. -->
{#snippet rich(body: string)}
	{#each body.split(/(\*[^*]+\*|`[^`]+`)/) as part, i (i)}{#if part.startsWith('*')}<b>
				{part.slice(1, -1)}
			</b>{:else if part.startsWith('`')}<code>{part.slice(1, -1)}</code>{:else}{part}{/if}{/each}
{/snippet}

<svelte:window onhashchange={openLink} />

<button
	class="icon-button open"
	onclick={() => dialog.showModal()}
	title={t.guideTitle}
	aria-haspopup="dialog"
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="9" />
		<path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-2.9 3-2.9 3" />
		<path d="M12 17h.01" />
	</svg>
	<span>{t.guideTitle}</span>
</button>

<dialog bind:this={dialog} id="panduan" aria-labelledby="judul-panduan">
	<div class="bar">
		<h2 class="section-title" id="judul-panduan">{t.guideTitle}</h2>
		<button class="icon-button" onclick={() => dialog.close()} aria-label={t.close} title={t.close}>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M18 6 6 18" /><path d="m6 6 12 12" />
			</svg>
		</button>
	</div>
	<div class="guide">
		<!-- Peta kecil alatnya; nomornya nomor langkah, susunannya mengikuti ukuran layar. -->
		<div class="map" aria-hidden="true">
			<div style:grid-area="presets"><span class="number">1</span></div>
			<div class="view" style:grid-area="stage">
				<span class="lamp number">5</span>
				<div class="card"><span class="number">2</span></div>
			</div>
			<div class="values" style:grid-area="values">
				{#each tones as tone (tone)}<span data-tone={tone}></span>{/each}
				<span class="number">3</span>
			</div>
			<div style:grid-area="layers"><span class="number">4</span></div>
			<div style:grid-area="light"><span class="number">5</span></div>
			<div style:grid-area="export"><span class="number">6</span></div>
		</div>
		<ol>
			{#each steps as [title, body], i (i)}
				<li>
					<span class="number">{i + 1}</span>
					<h3>{title}</h3>
					<p>{@render rich(body)}</p>
				</li>
			{/each}
		</ol>

		<div class="use">
			<h3>{t.useTitle}</h3>
			<p>{@render rich(t.useNote)}</p>
			<dl>
				{#each uses as [format, code, note] (format)}
					<div>
						<dt>{format}</dt>
						<dd>{@render rich(note)}</dd>
						<dd><code>{code}</code></dd>
					</div>
				{/each}
			</dl>
		</div>
		<div class="more">
			<h3>{t.guideImport}</h3>
			<p>{@render rich(t.guideImportBody)}</p>
			<h3>{t.guideScale}</h3>
			<p>{@render rich(t.guideScaleBody)}</p>
			<h3>{t.guideDark}</h3>
			<p>{@render rich(t.guideDarkBody)}</p>
			<h3>{t.guideSave}</h3>
			<p>{@render rich(t.guideSaveBody)}</p>
			<h3>{t.guideKeys}</h3>
			<dl>
				{#each keys as [combo, action] (combo)}
					<div>
						<dt>
							{#each combo.split(' ') as key (key)}<kbd>{key}</kbd>{/each}
						</dt>
						<dd>{action}</dd>
					</div>
				{/each}
			</dl>
			<p>{t.keyMac}</p>
		</div>
	</div>
</dialog>

<style>
	/* Ikonnya sejajar dengan tepi kanan isi. */
	button {
		margin-right: -12px;
	}

	/* Bilah atas ponsel hanya punya ruang untuk ikon; layar lebar menuliskan namanya. */
	.open span {
		display: none;
	}

	dialog {
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: var(--color-background);
		color: var(--color-text);
		overscroll-behavior: contain;
		scrollbar-width: thin;
	}

	/* Halaman di belakangnya diam, dan bilah gulirnya tidak tampil dua. */
	:global(:root:has(dialog[open])) {
		overflow: hidden;
	}

	.bar {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px max(var(--gutter), (100% - 76rem) / 2);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-background);
	}

	.guide {
		display: grid;
		gap: 32px clamp(32px, 5vw, 64px);
		max-width: 76rem;
		margin: 0 auto;
		padding: 24px var(--gutter) 48px;
	}

	h3 {
		margin: 0;
		font-size: 1rem;
	}

	p,
	dd {
		margin: 0;
		color: var(--color-muted);
		line-height: 1.6;
	}

	b {
		color: var(--color-text);
	}

	code,
	kbd {
		display: inline-block;
		padding: 0 6px;
		border-radius: 4px;
		background: var(--color-surface);
		color: var(--color-text);
		font: 0.8125rem / 1.6 var(--font-mono);
	}

	.number {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--color-text);
		color: var(--color-background);
		font: 600 0.8125rem / 1 var(--font-mono);
	}

	/* Di ponsel urutan langkahnya sudah sama dengan urutan gulirnya. */
	.map {
		display: none;
	}

	ol {
		display: grid;
		gap: 24px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr);
		column-gap: 16px;
	}

	li p {
		grid-column: 2;
	}

	.use,
	.more {
		padding-top: 24px;
		border-top: 1px solid var(--color-border);
	}

	h3 + p {
		margin-top: 4px;
	}

	dl {
		margin: 8px 0 0;
	}

	dt {
		font-weight: 600;
	}

	.use dl > div {
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		gap: 6px 0;
		padding-block: 12px;
	}

	.use dl > div + div {
		border-top: 1px solid var(--color-border);
	}

	.use dd {
		grid-column: 2;
	}

	.more > p + h3 {
		margin-top: 24px;
	}

	.more > dl + p {
		margin-top: 8px;
	}

	.more dl > div {
		display: grid;
		grid-template-columns: 136px minmax(0, 1fr);
		align-items: baseline;
		padding-block: 4px;
	}

	.more dt {
		display: flex;
		gap: 4px;
	}

	@media (width >= 768px) {
		.open {
			width: auto;
			margin: 0;
			padding: 0 8px;
			white-space: nowrap;
		}

		.open span {
			display: inline;
		}

		.open svg {
			display: none;
		}

		.bar {
			padding: 16px max(32px, (100% - 76rem) / 2);
		}

		.guide {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			padding: 32px 32px 64px;
		}

		.map {
			display: grid;
			grid-template:
				'presets presets' 1fr
				'stage stage' 7fr
				'values values' 2fr
				'layers light' 3fr
				'export export' 2fr / 1fr 1fr;
			gap: 1px;
			align-self: start;
			aspect-ratio: 3 / 4;
			overflow: hidden;
			border: 1px solid var(--color-border-strong);
			border-radius: 12px;
			background: var(--color-border);
		}

		.map > div {
			display: grid;
			place-items: center;
			background: var(--color-background);
		}

		/* Panggungnya terang di kedua tema, seperti latar bawaan alat. */
		.map > .view {
			position: relative;
			background: #f3f1f8;
		}

		.view .number {
			background: #1a1325;
			color: #ffffff;
		}

		.lamp {
			position: absolute;
			top: 12px;
			left: 12px;
		}

		.card {
			display: grid;
			place-items: center;
			width: 40%;
			aspect-ratio: 8 / 5;
			border-radius: 8px;
			background: #ffffff;
			box-shadow: 14px 14px 24px rgb(26 19 37 / 0.34);
		}

		.map > .values {
			grid-auto-columns: 1fr;
			grid-auto-flow: column;
			place-items: stretch;
			position: relative;
			padding-inline: 14%;
		}

		.values [data-tone] {
			background: var(--tone);
		}

		.values .number {
			position: absolute;
			inset: 0;
			margin: auto;
		}
	}

	@media (width >= 1024px) and (orientation: landscape) {
		.map {
			grid-template:
				'presets presets' 1fr
				'stage layers' 5fr
				'stage light' 3fr
				'values values' 2fr
				'export export' 2fr / minmax(0, 1fr) 28%;
			aspect-ratio: 4 / 3;
		}
	}
</style>
