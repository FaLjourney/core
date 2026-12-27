<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { PreviewColors } from '../preview';
	import { shadowValue } from '../shadow';
	import type { Text } from '../text';
	import Lamp from './Lamp.svelte';
	import ScaleStrip from './ScaleStrip.svelte';
	import Shader from './Shader.svelte';

	let { design, colors, t }: { design: Design; colors: PreviewColors; t: Text } = $props();

	const preview = $derived(design.doc.preview);
	const shader = $derived(preview.background === 'shader');
	const shape = $derived(
		`box-shadow: ${shadowValue(design.shown(design.target.layers))}; border-radius: ${preview.radius}px`
	);
	const surface = $derived(`${shape}; background: ${colors.surface}; color: ${colors.surfaceText}`);

	let width = $state(0);
	let height = $state(0);
</script>

<div
	class={['stage', { shader, scale: design.doc.mode === 'scale' }]}
	style:background={shader ? null : colors.background}
	style:color={colors.text}
>
	{#if shader}<Shader />{/if}
	{#if preview.component === 'modal'}<div class="backdrop"></div>{/if}
	<div class="area" bind:clientWidth={width} bind:clientHeight={height}>
		{#if width}<Lamp {design} {t} {width} {height} />{/if}
		{#if preview.component === 'kartu'}
			<article class="sample" style={surface}>
				<h2>{t.cardTitle}</h2>
				<p>{t.cardBody}</p>
				<p class="meta">{design.presetLabel}, {design.activeCount} {t.activeLayers}</p>
			</article>
		{:else if preview.component === 'tombol'}
			<button class="sample-button" style={shape}>{t.saveChanges}</button>
		{:else if preview.component === 'modal'}
			<div class="sample" style={surface} role="img" aria-label={t.modal}>
				<h2>{t.modalTitle}</h2>
				<p>{t.modalBody}</p>
				<p class="modal-actions"><span>{t.cancel}</span><span>{t.remove}</span></p>
			</div>
		{:else}
			<div class="sample" style={surface}>
				<h2>{t.textTitle}</h2>
				<p>{t.textBody}</p>
			</div>
		{/if}
	</div>
	{#if design.doc.mode === 'scale'}<ScaleStrip {design} {colors} {t} />{/if}
</div>

<style>
	/* Ponsel: panggung menempel di atas selagi kontrolnya digulir. */
	.stage {
		position: sticky;
		top: 0;
		z-index: 30;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		height: 240px;
		margin-inline: calc(var(--gutter) * -1);
		overflow: hidden;
		/* Mode kontras tinggi menghapus bayangan, padahal itu isinya. */
		forced-color-adjust: none;
	}

	.scale {
		height: 300px;
	}

	/* Cadangan bila WebGL tidak tersedia; kanvas shader menutupinya. */
	.shader {
		background: linear-gradient(150deg, #2a0a52, var(--purple) 55%, var(--sky));
	}

	/* Contohnya mengikuti ukuran bidang ini, bukan ukuran layar. */
	.area {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 0;
		container-type: size;
	}

	.backdrop {
		position: absolute;
		inset: 0;
		background: rgb(0 0 0 / 0.4);
	}

	.sample,
	.sample-button {
		position: relative;
		box-sizing: border-box;
	}

	.sample {
		width: max-content;
		max-width: min(clamp(520px, 64cqmin, 720px), 100cqi - 112px);
		padding: clamp(14px, 7cqmin, 40px) clamp(18px, 8cqmin, 44px);
	}

	h2 {
		margin: 0;
		font-size: clamp(1.125rem, 8cqmin, 3rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
		text-wrap: balance;
	}

	.sample p {
		margin: clamp(4px, 2.4cqmin, 12px) 0 0;
		font-size: clamp(0.8125rem, 4cqmin, 1.375rem);
		line-height: 1.45;
		opacity: 0.74;
	}

	.sample .meta {
		display: none;
		font: 0.8125rem / 1.4 var(--font-mono);
	}

	.sample .modal-actions {
		display: flex;
		gap: 24px;
		justify-content: flex-end;
		margin-top: clamp(12px, 6cqmin, 32px);
		font-weight: 700;
		opacity: 1;
	}

	.sample-button {
		min-height: clamp(48px, 20cqmin, 80px);
		padding: 0 clamp(28px, 12cqmin, 52px);
		border: 0;
		background: var(--violet);
		color: #ffffff;
		font: 700 clamp(1rem, 6cqmin, 1.375rem) var(--font-sans);
		cursor: pointer;
	}

	@container (height >= 260px) {
		.sample .meta {
			display: block;
			margin-top: clamp(12px, 5cqmin, 24px);
		}
	}

	@media (height < 480px) {
		.stage {
			position: relative;
		}
	}

	/* Alat satu layar: panggung mengisi sisa ruang dari tepi ke tepi. */
	@media (width >= 768px) {
		.stage {
			position: relative;
			z-index: auto;
			grid-area: stage;
			height: auto;
			min-height: 0;
			margin: 0;
		}
	}
</style>
