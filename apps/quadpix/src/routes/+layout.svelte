<script lang="ts">
	import '@fontsource-variable/manrope';
	import '@fontsource-variable/jetbrains-mono';
	import { cssVariables, productTokens } from '@core/theme';

	let { children } = $props();
</script>

<svelte:head>
	<!-- Token dari @core/theme milik sendiri, bukan masukan pengguna. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<style>:root{${cssVariables(productTokens('quadpix', 'light'))}color-scheme:light}@media (prefers-color-scheme:dark){:root{${cssVariables(productTokens('quadpix', 'dark'))}color-scheme:dark}}</style>`}
</svelte:head>

{@render children()}

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(body) {
		margin: 0;
		font-family: var(--font-sans);
		color: var(--color-text);
		background: var(--color-background);
		-webkit-font-smoothing: antialiased;
	}

	:global(code) {
		font-family: var(--font-mono);
	}

	:global(::selection) {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
</style>
