<script lang="ts">
	import type { Design } from '../design.svelte';
	import { contrastColor, type PreviewColors } from '../preview';
	import type { Text } from '../text';
	import ScaleTools from './ScaleTools.svelte';
	import SliderField from './SliderField.svelte';
	import Stage from './Stage.svelte';

	let { design, colors, t }: { design: Design; colors: PreviewColors; t: Text } = $props();

	const preview = $derived(design.doc.preview);
	const components = $derived([
		['kartu', t.card],
		['tombol', t.button],
		['modal', t.modal],
		['teks', t.text]
	]);
	const backgrounds = $derived([
		['terang', t.light],
		['gelap', t.dark],
		['indigo', t.indigo],
		['pola', t.pattern],
		['shader', t.shader]
	]);
</script>

<section class="preview" aria-labelledby="judul-pratinjau">
	<h2 id="judul-pratinjau" class="sr-only">{t.previewTitle}</h2>
	<Stage {design} {colors} {t} />

	<div class="tools">
		<div class="tabs" role="group" aria-label={t.component}>
			{#each components as [value, label] (value)}
				<button
					aria-pressed={preview.component === value}
					onclick={() => (preview.component = value)}
				>
					{label}
				</button>
			{/each}
		</div>
		<div class="backgrounds" role="group" aria-label={t.background}>
			{#each backgrounds as [value, label] (value)}
				<button
					class={value}
					aria-pressed={preview.background === value}
					aria-label={label}
					title={label}
					onclick={() => (preview.background = value)}
				></button>
			{/each}
			<!-- Latar khusus: menekannya langsung memakai warnanya dan membuka pemilih. -->
			<span
				class={['custom', { chosen: preview.background === 'khusus' }]}
				style:background={preview.customBackground}
				style:color={contrastColor(preview.customBackground)}
			>
				<input
					type="color"
					aria-label={t.customBg}
					title={t.customBg}
					bind:value={preview.customBackground}
					onclick={() => (preview.background = 'khusus')}
					oninput={() => (preview.background = 'khusus')}
				/>
			</span>
		</div>
		<div class="sample">
			<label>
				{t.surfaceShort}
				<input type="color" aria-label={t.surface} bind:value={preview.surface} />
			</label>
			<SliderField label="Radius" bind:value={preview.radius} min={0} max={48} />
			<!-- Di layar mendatar alat skala ada di samping pilihan modenya. -->
			<div class="scale"><ScaleTools {design} {t} /></div>
		</div>
	</div>
</section>

<style>
	/* Ponsel: isi bagian ini jadi anak langsung alat supaya panggungnya bisa menempel. */
	.preview {
		display: contents;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		align-items: center;
		padding-block: 4px 16px;
	}

	.tabs {
		flex: 1 0 100%;
		margin-inline: -10px;
	}

	.tabs button {
		flex: 1;
	}

	.backgrounds {
		display: flex;
		flex: 1 0 100%;
		gap: 8px;
		margin-block: 8px 4px;
	}

	.backgrounds > * {
		box-sizing: border-box;
		flex: 1;
		height: 40px;
		padding: 0;
		border: 1px solid color-mix(in srgb, var(--color-text) 24%, transparent);
		border-radius: var(--radius);
		cursor: pointer;
		forced-color-adjust: none;
	}

	.backgrounds > :is([aria-pressed='true'], .chosen) {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.backgrounds > button:focus-visible,
	.custom:has(:focus-visible) {
		outline: 3px solid var(--color-text);
		outline-offset: 2px;
	}

	.terang {
		background: #f4f4f6;
	}

	.gelap {
		background: #101014;
	}

	.indigo {
		background: var(--indigo);
	}

	.pola {
		background: var(--pola-bg) var(--pola-image) center / cover;
	}

	.shader {
		background: linear-gradient(150deg, #2a0a52, var(--purple) 55%, var(--sky));
	}

	/* Tanda tambah membedakan warna pilihan sendiri dari latar yang sudah jadi. */
	.custom {
		position: relative;
	}

	.custom::after {
		content: '+';
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font: 600 1rem / 1 var(--font-sans);
		pointer-events: none;
	}

	.custom input {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
		opacity: 0;
	}

	.sample {
		display: flex;
		flex: 1 1 340px;
		flex-wrap: wrap;
		gap: 4px 20px;
		align-items: center;
	}

	.sample label {
		display: inline-flex;
		gap: 8px;
		align-items: center;
	}

	.sample :global(.field) {
		flex: 1 1 180px;
	}

	.scale {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	@media (width >= 768px) {
		.preview {
			display: grid;
			grid-area: preview;
			grid-template: 'stage' minmax(0, 1fr) 'tools' auto / minmax(0, 1fr);
			min-width: 0;
			min-height: 0;
		}

		.tools {
			grid-area: tools;
			gap: 0 clamp(12px, 1.5vw, 24px);
			padding: 2px var(--gutter);
			border-block: 1px solid var(--color-border);
		}

		.tabs {
			flex: none;
		}

		.tabs button {
			flex: none;
		}

		.backgrounds {
			flex: none;
			gap: 6px;
			margin: 0;
		}

		.backgrounds > * {
			flex: none;
			width: 30px;
			height: 30px;
		}

		.sample {
			gap: 0 clamp(12px, 1.5vw, 24px);
		}

		.sample :global(.field) {
			max-width: 300px;
		}
	}

	@media (width >= 1024px) and (orientation: landscape) {
		.scale {
			display: none;
		}
	}
</style>
