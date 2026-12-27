<script lang="ts">
	import type { Design } from '../design.svelte';
	import { expressivePresets, neutralPresets, scalePresets, type Preset } from '../presets';
	import type { PreviewColors } from '../preview';
	import { layerCss } from '../shadow';
	import type { Lang, Text } from '../text';

	interface Props {
		design: Design;
		colors: PreviewColors;
		t: Text;
		lang: Lang;
	}

	let { design, colors, t, lang }: Props = $props();

	const scale = $derived(design.doc.mode === 'scale');
</script>

{#snippet group(title: string, presets: Preset[])}
	<div class="group" role="group" aria-label={title}>
		<span class="title">{title}</span>
		{#each presets as preset (preset.name)}
			<button
				aria-pressed={design.doc.presetName === preset.name && !design.presetModified}
				onclick={() => design.applyPreset(preset)}
			>
				<!-- Contoh kecil: bayangan presetnya sendiri di atas latar pratinjau, skala 60%. -->
				<span
					class="plate"
					style:background={colors.background}
					style:--surface={colors.surface}
					style:--shadow={preset.layers
						.map((layer) => layerCss({ ...layer, ...design.inkOf(layer) }, 0.6))
						.join(', ')}
				></span>
				{lang === 'en' ? preset.en : preset.name}
			</button>
		{/each}
	</div>
{/snippet}

<section aria-labelledby="judul-preset">
	<h2 class="sr-only" id="judul-preset">{t.preset}</h2>
	{#if scale}{@render group(t.modeScale, scalePresets)}{/if}
	{@render group(scale ? t.modeSingle : t.neutral, neutralPresets)}
	{@render group(t.expressive, expressivePresets)}
</section>

<style>
	/* Ponsel: satu baris yang digeser ke samping. */
	section {
		display: flex;
		gap: 16px;
		margin-inline: calc(var(--gutter) * -1);
		padding: 4px var(--gutter) 12px;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.group {
		display: flex;
		gap: 4px;
		align-items: center;
	}

	.title {
		margin-right: 4px;
		color: var(--color-muted);
		font-size: 0.8125rem;
	}

	button {
		display: flex;
		gap: 8px;
		align-items: center;
		min-height: var(--tap);
		padding: 0 10px 0 6px;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: var(--color-text);
		font: 600 0.8125rem var(--font-sans);
		white-space: nowrap;
		cursor: pointer;
	}

	button:hover {
		background: var(--color-surface);
	}

	button[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--color-accent);
	}

	button:focus-visible {
		outline-offset: -4px;
	}

	.plate {
		position: relative;
		flex: none;
		width: 36px;
		height: 30px;
		forced-color-adjust: none;
		overflow: hidden;
		border-radius: 6px;
		outline: 1px solid color-mix(in srgb, var(--color-text) 12%, transparent);
		outline-offset: -1px;
	}

	.plate::after {
		content: '';
		position: absolute;
		inset: 7px 9px 10px;
		border-radius: 3px;
		background: var(--surface);
		box-shadow: var(--shadow);
	}

	@media (width >= 768px) {
		section {
			flex-wrap: wrap;
			grid-area: presets;
			gap: 0 clamp(8px, 2vw, 32px);
			margin: 0;
			padding: 4px var(--gutter);
			border-bottom: 1px solid var(--color-border);
		}

		.group {
			gap: clamp(0px, 0.6vw, 8px);
		}

		button {
			gap: 6px;
			padding: 0 4px 0 2px;
			font-size: 0.78125rem;
		}

		.plate {
			width: 32px;
		}

		.plate::after {
			inset: 7px 8px 10px;
		}
	}

	@media (width >= 1280px) {
		button {
			gap: 8px;
			padding: 0 10px 0 6px;
			font-size: 0.8125rem;
		}

		.plate {
			width: 48px;
			height: min(36px, var(--tap) - 4px);
		}

		.plate::after {
			inset: 22% 11px 34%;
		}
	}
</style>
