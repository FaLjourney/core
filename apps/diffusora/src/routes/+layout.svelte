<script lang="ts">
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';
	import { cssVariables } from '@core/theme';

	let { children } = $props();
</script>

<svelte:head>
	{@html `<style>:root{${cssVariables('light')}color-scheme:light}@media (prefers-color-scheme:dark){:root{${cssVariables('dark')}color-scheme:dark}}</style>`}
</svelte:head>

<main>
	{@render children()}
</main>

<style>
	:global(body) {
		margin: 0;
		font-family: var(--font-sans);
		color: var(--color-text);
		background: var(--color-background);
	}

	:global(code) {
		font-family: var(--font-mono);
	}

	main {
		max-width: 64rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
</style>
