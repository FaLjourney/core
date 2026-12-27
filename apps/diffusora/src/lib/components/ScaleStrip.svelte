<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { PreviewColors } from '../preview';
	import { shadowValue } from '../shadow';
	import type { Text } from '../text';

	let { design, colors, t }: { design: Design; colors: PreviewColors; t: Text } = $props();
</script>

<!-- Tiap level naik setingkat dari level sebelumnya, seperti tinggi yang diwakilinya. -->
<div
	class="levels"
	style:--edge={colors.text}
	style:--surface={colors.surface}
	style:--ink={colors.surfaceText}
>
	{#each design.doc.scale.levels as level, i (i)}
		<div
			class={['level', { current: design.level === i }]}
			style:--step={i}
			style:box-shadow={shadowValue(design.shown(level.layers))}
		>
			<button
				aria-label="{t.level} {i + 1}, {level.name}"
				aria-pressed={design.level === i}
				onclick={() => design.selectLevel(i)}
			>
				{i + 1}
			</button>
			<input
				aria-label="{t.tokenName} {i + 1}"
				title={level.name}
				style:--chars={level.name.length}
				bind:value={level.name}
				onfocus={() => design.level !== i && design.selectLevel(i)}
			/>
		</div>
	{/each}
</div>

<style>
	.levels {
		position: relative;
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: clamp(6px, 1.4vw, 20px);
		align-items: end;
		padding: 0 var(--gutter) 14px;
	}

	.level {
		position: relative;
		height: 44px;
		margin-bottom: calc(var(--step) * 3px);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		container-type: inline-size;
	}

	.current {
		outline: 2px solid var(--edge);
		outline-offset: 2px;
	}

	/* Seluruh pelat memilih level; namanya, selebar tulisannya, bisa langsung diketik. */
	button {
		display: flex;
		width: 100%;
		height: 100%;
		padding: 6px 8px;
		border: 0;
		border-radius: inherit;
		background: none;
		color: inherit;
		font: 600 0.75rem / 1.25 var(--font-mono);
		cursor: pointer;
	}

	button:focus-visible {
		outline: 3px solid var(--color-accent);
	}

	input {
		position: absolute;
		inset: auto auto 2px 8px;
		width: calc(max(var(--chars), 4) * 1ch);
		max-width: calc(100% - 14px);
		height: 24px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 500 clamp(0.625rem, 14cqi, 0.8125rem) var(--font-mono);
		letter-spacing: -0.03em;
		text-overflow: ellipsis;
	}

	input:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 0;
	}

	/* Di ponsel dan layar sentuh, ketukan di mana pun memilih level tanpa memunculkan papan ketik. */
	@media (pointer: coarse), (width < 768px) {
		input {
			pointer-events: none;
		}
	}

	/* Terlalu sempit untuk nama: cukup nomornya, nama level terpilih ada di kolom token. */
	@container (width < 60px) {
		button {
			justify-content: center;
			padding-inline: 0;
		}

		input {
			display: none;
		}
	}

	@media (width >= 768px) {
		.level {
			height: clamp(42px, 6.4dvh, 56px);
		}
	}
</style>
