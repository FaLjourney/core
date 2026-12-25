<script lang="ts">
	import '@fontsource-variable/manrope';
	import '@fontsource-variable/jetbrains-mono';
	import { cssVariables, productTokens } from '@core/theme';

	let { children } = $props();

	// Token Paletheia dari @core/theme: aksen oranye pigmen ciri khasnya, bukan warna
	// karangan aplikasi (docs/design-system.md §2).
	const light = cssVariables(productTokens('paletheia', 'light'));
	const dark = cssVariables(productTokens('paletheia', 'dark'));
</script>

<svelte:head>
	<!-- Token dari @core/theme, bukan masukan pengguna. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<style>:root{${light}color-scheme:light}@media (prefers-color-scheme:dark){:root:not([data-theme='light']){${dark}color-scheme:dark}}:root[data-theme='dark']{${dark}color-scheme:dark}</style>`}
</svelte:head>

{@render children()}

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

	:global(:focus-visible) {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(*) {
			transition: none !important;
		}
	}
</style>
