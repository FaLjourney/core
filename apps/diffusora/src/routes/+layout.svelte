<script lang="ts">
	import '@fontsource-variable/manrope';
	import '@fontsource-variable/jetbrains-mono';
	import '@fontsource-variable/unbounded';
	import { cssVariables, productTokens } from '@core/theme';

	let { children } = $props();
</script>

<svelte:head>
	<!-- Token dari @core/theme, konstanta sendiri tanpa input pengguna. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<style>:root{${cssVariables(productTokens('diffusora', 'light'))}color-scheme:light}@media (prefers-color-scheme:dark){:root:not([data-theme='light']){${cssVariables(productTokens('diffusora', 'dark'))}color-scheme:dark}}:root[data-theme='dark']{${cssVariables(productTokens('diffusora', 'dark'))}color-scheme:dark}</style>`}
</svelte:head>

{@render children()}

<style>
	/* Gulir halaman halus untuk jangkar dan skip link di semua rute;
	   scrollbar halaman ramping sewarna tema, tetap terlihat. */
	:global(html) {
		scroll-behavior: smooth;
		scroll-padding-top: 16px;
		scrollbar-width: thin;
		scrollbar-color: var(--color-border-strong) transparent;
	}
	:global(html::-webkit-scrollbar) {
		width: 10px;
		height: 10px;
	}
	:global(html::-webkit-scrollbar-track) {
		background: transparent;
	}
	:global(html::-webkit-scrollbar-thumb) {
		border: 3px solid var(--color-background);
		border-radius: 999px;
		background: var(--color-border-strong);
	}
	:global(html::-webkit-scrollbar-thumb:hover) {
		background: var(--color-muted);
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html) {
			scroll-behavior: auto;
		}
	}

	:global(body) {
		margin: 0;
		font-family: var(--font-sans);
		color: var(--color-text);
		background: var(--color-background);
	}

	:global(code) {
		font-family: var(--font-mono);
	}

	:global(.page) {
		max-width: 80rem;
		margin: 0 auto;
		padding: 24px 24px 32px;
	}

	@media (max-width: 560px) {
		:global(.page) {
			padding: 16px 16px 24px;
		}
	}
</style>
