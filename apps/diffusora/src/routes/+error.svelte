<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';
</script>

<svelte:head>
	<title>{page.status} — Diffusora</title>
	<meta name="description" content="Halaman tidak ditemukan. Page not found." />
</svelte:head>

<main>
	<Logo />
	<p class="code">{page.status}</p>
	<h1>Halaman tidak ditemukan</h1>
	<p>Alamat ini tidak ada di Diffusora. Page not found.</p>
	<p class="links">
		<a href={resolve('/id')}>Kembali ke Diffusora</a>
		<a href={resolve('/en')} lang="en">Back to Diffusora</a>
	</p>
</main>

<style>
	main {
		--logo: 72px;
		max-width: 36rem;
		margin: 12vh auto;
		padding-inline: 24px;
	}

	.code {
		margin: 24px 0 0;
		color: var(--color-accent);
		font-family: var(--font-mono);
		font-weight: 700;
	}

	h1 {
		margin: 8px 0 12px;
		font-size: 2.25rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 24px;
		margin-top: 28px;
	}

	a {
		display: inline-flex;
		min-height: 44px;
		align-items: center;
		color: var(--color-accent);
		font-weight: 700;
	}
</style>
