<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { PreviewColors } from '../preview';
	import { EDGE, layerCss, type Layer } from '../shadow';
	import type { Text } from '../text';
	import ImportDialog from './ImportDialog.svelte';
	import Info from './Info.svelte';

	let { design, colors, t }: { design: Design; colors: PreviewColors; t: Text } = $props();

	const layers = $derived(design.target.layers);
	const selected = $derived(design.selected);

	const summary = (layer: Layer) =>
		[layer.inset && 'inset', layer.x, layer.y, layer.blur, layer.spread]
			.filter((v) => v !== false)
			.join(' ');

	/** Baris terpilih ikut terlihat; hanya daftarnya yang bergulir, bukan halamannya. */
	function follow(list: HTMLElement) {
		$effect(() => {
			// Baris garis tepi, bila ada, mendahului lapisan pertama.
			const row = list.children[layers.indexOf(selected) + Number(design.showDark)] as HTMLElement;
			const last = row.offsetTop + row.offsetHeight - list.clientHeight;
			const first = row.offsetTop - (design.showDark ? row.offsetHeight : 0);
			list.scrollTop = Math.max(last, Math.min(list.scrollTop, first));
		});
	}
</script>

<section aria-labelledby="judul-lapisan">
	<div class="head">
		<div class="title-row">
			<h2 class="panel-title" id="judul-lapisan">{t.layers}</h2>
			<Info label={t.layersInfo}>
				<p>{t.layerOrder}</p>
				{#if design.doc.mode === 'scale'}<p>{t.scaleNote}</p>{/if}
			</Info>
		</div>
		<ImportDialog {design} {t} />
		<button class="text-button" onclick={() => design.addLayer()} disabled={design.full}>
			{design.full ? t.maxLayers : t.addLayer}
		</button>
	</div>
	<ol {@attach follow}>
		{#if design.showDark}
			<li class={['line', { off: !design.doc.dark.edge }]}>
				<span
					class="plate"
					style:background={colors.background}
					style:--surface={colors.surface}
					style:--shadow={layerCss(EDGE)}
				></span>
				<span class="edge">{t.darkEdge}</span>
				<span class="summary">{summary(EDGE)}</span>
				<label class="toggle" title={t.active}>
					<input
						type="checkbox"
						bind:checked={design.doc.dark.edge}
						aria-label="{t.active}: {t.darkEdge}"
					/>
				</label>
			</li>
		{/if}
		{#each layers as layer, i (layer.id)}
			<li
				class={{ current: layer === selected, off: !layer.active }}
				onfocusin={() => (design.selectedId = layer.id)}
			>
				<!-- Pelat kecil: hanya bayangan lapisan ini, di atas latar pratinjau. -->
				<button
					class="plate"
					style:background={colors.background}
					style:--surface={colors.surface}
					style:--shadow={layerCss({ ...layer, ...design.inkOf(layer) }, 0.45)}
					aria-pressed={layer === selected}
					aria-label="{t.selectLayer} {i + 1}"
					onclick={() => (design.selectedId = layer.id)}
				></button>
				<input
					class="name"
					value={layer.name ?? ''}
					placeholder="{t.layer} {i + 1}"
					aria-label="{t.layerName} {i + 1}"
					oninput={(event) => (layer.name = event.currentTarget.value)}
				/>
				{#if layer === selected}
					<button
						class="icon-button"
						aria-label="{t.moveUp} {i + 1}"
						title={t.moveUp}
						disabled={i === 0}
						onclick={() => design.moveLayer(i, -1)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M12 19V5" /><path d="m5 12 7-7 7 7" />
						</svg>
					</button>
					<button
						class="icon-button"
						aria-label="{t.moveDown} {i + 1}"
						title={t.moveDown}
						disabled={i === layers.length - 1}
						onclick={() => design.moveLayer(i, 1)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
						</svg>
					</button>
					<button
						class="icon-button"
						aria-label="{t.duplicate} {i + 1}"
						title={t.duplicate}
						disabled={design.full}
						onclick={() => design.duplicateLayer(i)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<rect x="9" y="9" width="12" height="12" rx="2" />
							<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
						</svg>
					</button>
					<button
						class="icon-button"
						aria-label="{t.deleteLayer} {i + 1}"
						title={t.deleteLayer}
						disabled={layers.length <= 1}
						onclick={() => design.removeLayer(i)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M18 6 6 18" /><path d="m6 6 12 12" />
						</svg>
					</button>
				{:else}
					<span class="summary">{summary(layer)}</span>
				{/if}
				<label class="toggle" title={t.active}>
					<input type="checkbox" bind:checked={layer.active} aria-label="{t.active} {i + 1}" />
				</label>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		padding-top: 8px;
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		container-type: inline-size;
	}

	.text-button {
		overflow: hidden;
		min-width: 0;
		margin-right: -8px;
		text-overflow: ellipsis;
	}

	ol {
		position: relative;
		margin: 0 calc(var(--gutter) * -1);
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		height: 48px;
		padding-inline: var(--gutter);
	}

	/* Baris terpilih ditandai bidang dan garis tepi, jadi tidak bergantung pada warna saja. */
	li.current {
		background: var(--color-surface);
		box-shadow: inset 3px 0 var(--color-accent);
	}

	.plate {
		position: relative;
		box-sizing: border-box;
		flex: none;
		width: 36px;
		height: 32px;
		forced-color-adjust: none;
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--color-text) 12%, transparent);
		border-radius: 4px;
	}

	button.plate {
		cursor: pointer;
	}

	.plate::after {
		content: '';
		position: absolute;
		inset: 7px 8px;
		border-radius: 3px;
		background: var(--surface);
		box-shadow: var(--shadow);
	}

	.off .plate::after {
		box-shadow: none;
	}

	.name {
		flex: 1;
		width: 0;
		min-width: 0;
		height: 100%;
		padding: 0 8px 0 10px;
		border: 0;
		background: none;
		color: var(--color-text);
		font: 600 1rem var(--font-sans);
		text-overflow: ellipsis;
	}

	.name::placeholder {
		color: var(--color-text);
		opacity: 1;
	}

	.edge {
		flex: 1;
		padding: 0 8px 0 10px;
		font-size: 1rem;
		font-weight: 600;
	}

	.name:focus-visible {
		outline-offset: -4px;
	}

	.summary {
		color: var(--color-muted);
		font: 0.8125rem var(--font-mono);
		white-space: nowrap;
	}

	/* Nilai yang dicoret: lapisannya tidak ikut ke CSS. */
	.off :is(.name, .edge),
	.off .name::placeholder {
		color: var(--color-muted);
	}

	.off .summary {
		text-decoration: line-through;
	}

	.toggle {
		display: grid;
		place-items: center end;
		width: 36px;
		height: 100%;
		cursor: pointer;
	}

	.icon-button {
		width: 36px;
	}

	/* Alat satu layar: hanya daftar lapisan yang menggulir, itu pun bila tidak muat. */
	@media (width >= 768px) {
		section {
			display: flex;
			flex-direction: column;
			grid-area: layers;
			min-height: 0;
			padding: 4px var(--gutter) 0;
		}

		.head {
			flex: none;
		}

		ol {
			min-height: 0;
			overflow-y: auto;
			scrollbar-width: thin;
		}

		li {
			height: var(--tap);
		}

		.line {
			position: sticky;
			top: 0;
			z-index: 1;
			background: var(--color-background);
		}

		.name,
		.edge {
			font-size: 0.875rem;
		}

		.icon-button {
			width: 32px;
		}
	}

	@media (1024px <= width < 1280px) and (orientation: landscape) {
		.icon-button,
		.toggle {
			width: 28px;
		}
	}
</style>
