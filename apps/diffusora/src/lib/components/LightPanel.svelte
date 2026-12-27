<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { Text } from '../text';
	import Info from './Info.svelte';
	import SliderField from './SliderField.svelte';

	let { design, t }: { design: Design; t: Text } = $props();

	const light = $derived(design.light);
	const follow = () => design.applyLight();
</script>

<section aria-labelledby="judul-cahaya">
	<div class="head">
		<div class="title-row">
			<h2 class="panel-title" id="judul-cahaya">{t.lightDirection}</h2>
			<Info label={t.lightInfo}>
				<p>{t.lampHint}</p>
				<p><strong>{t.lightEnabled}</strong></p>
				<p>{t.lightExplain}</p>
				<p><strong>{t.applyLight}</strong></p>
				<p>{t.lightApplyNote}</p>
			</Info>
		</div>
		<label class="check" title={t.lightEnabled}>
			{t.lightShort}
			<input
				type="checkbox"
				bind:checked={light.enabled}
				onchange={() => light.enabled && follow()}
				aria-label={t.lightEnabled}
			/>
		</label>
	</div>
	<div class="fields">
		<SliderField
			label={t.angle}
			bind:value={light.angle}
			min={0}
			max={359}
			disabled={!light.enabled}
			oninput={follow}
		/>
		<SliderField
			label={t.distance}
			bind:value={light.distance}
			min={0}
			max={200}
			disabled={!light.enabled}
			oninput={follow}
		/>
	</div>
	<button class="text-button" onclick={follow}>{t.applyLight}</button>
</section>

<style>
	section {
		padding-block: 8px 12px;
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.text-button {
		margin-left: -8px;
	}

	/* Kedua rel mulai di garis yang sama, sepanjang apa pun namanya. */
	.fields {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) 60px;
		column-gap: 12px;
	}

	.fields :global(.field) {
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
	}

	@media (width >= 768px) {
		section {
			grid-area: light;
			padding: 4px var(--gutter) 8px;
			border-top: 1px solid var(--color-border);
		}
	}
</style>
