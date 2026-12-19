<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		children: Snippet;
	}

	let { children, type = 'button', ...rest }: Props = $props();
</script>

<button {type} {...rest}>{@render children()}</button>

<style>
	button {
		font: inherit;
		font-weight: 600;
		color: var(--color-on-accent, #ffffff);
		background: var(--color-accent, #4f46e5);
		border: 1px solid var(--color-accent, #4f46e5);
		border-radius: var(--radius-control, 8px);
		padding: 0.5rem 1rem;
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		filter: brightness(1.08);
	}

	button:focus-visible {
		outline: 2px solid var(--color-accent, #4f46e5);
		outline-offset: 2px;
	}

	button:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
</style>
