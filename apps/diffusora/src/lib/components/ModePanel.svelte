<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { Text } from '../text';

	let { design, t }: { design: Design; t: Text } = $props();

	const mode = $derived(design.doc.mode);
</script>

<div class="switch" role="group" aria-label={t.mode}>
	<button aria-pressed={mode === 'single'} onclick={() => design.setMode('single')}>
		{t.modeSingle}
	</button>
	<button aria-pressed={mode === 'scale'} onclick={() => design.setMode('scale')}>
		{t.modeScale}
	</button>
</div>

<style>
	.switch {
		display: flex;
		flex: 1;
		gap: 4px;
		padding: 4px;
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	button {
		flex: 1;
		min-height: calc(var(--tap) - 8px);
		padding: 0 8px;
		border: 0;
		border-radius: 4px;
		background: none;
		color: var(--color-muted);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	button:hover {
		color: var(--color-text);
	}

	button[aria-pressed='true'] {
		background: var(--color-text);
		color: var(--color-background);
	}

	@media (width >= 768px) {
		.switch {
			flex: none;
		}

		button {
			padding: 0 16px;
		}
	}
</style>
