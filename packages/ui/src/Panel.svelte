<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
</script>

<section>{@render children()}</section>

<style>
	section {
		color: var(--color-text, #171717);
		background: var(--color-surface, #ffffff);
		border: 1px solid var(--color-border, #e5e5e5);
		border-radius: var(--radius-panel, 12px);
		padding: 1.25rem;
	}
</style>
