<script lang="ts">
	import type { Text } from '../text';
	import Logo from './Logo.svelte';

	let { t }: { t: Text } = $props();
</script>

<footer>
	<div class="brand">
		<Logo />
		<div>
			<p class="name">Diffusora</p>
			<p>{t.tagline}</p>
		</div>
	</div>
	<div class="notes">
		<p>
			<a href="https://github.com/FaLjourney/core/blob/main/LICENSE">{t.footerLicense}</a>,
			{t.footerOutput}
		</p>
		<p>
			{t.footerPattern}
			<a href="https://valchora.vercel.app">Valchora</a>.
		</p>
	</div>
</footer>

<style>
	/* Penutup halaman dari tepi ke tepi, warna pertama di palet. */
	footer {
		--logo: 48px;
		display: grid;
		gap: 24px 48px;
		align-items: center;
		margin-inline: calc(var(--gutter) * -1);
		padding: 32px var(--gutter);
		background: var(--violet);
		color: #ffffff;
		line-height: 1.6;
	}

	.brand {
		display: flex;
		gap: 16px;
		align-items: center;
	}

	p {
		margin: 0;
	}

	.name {
		font: 600 1.5rem / 1.2 var(--font-display);
	}

	.notes p + p {
		margin-top: 8px;
	}

	a {
		color: inherit;
		font-weight: 700;
		text-underline-offset: 3px;
	}

	a:focus-visible {
		outline-color: #ffffff;
	}

	@media (width >= 768px) {
		footer {
			grid-template-columns: auto minmax(0, 42rem);
			justify-content: space-between;
			margin: 0;
			padding: 48px max(32px, (100% - 76rem) / 2);
		}
	}
</style>
