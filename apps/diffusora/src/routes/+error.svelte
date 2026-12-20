<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{page.status} — Diffusora</title>
	<meta name="description" content="Halaman tidak ditemukan. Page not found." />
</svelte:head>

<main class="page">
	<section class="not-found">
		<img src="/brand/logo-terang.svg" alt="Diffusora" width="72" height="72" />
		<p class="code">{page.status}</p>
		<h1>Halaman tidak ditemukan</h1>
		<p>Alamat ini tidak ada di Diffusora. Page not found.</p>
		<p class="links">
			<a href={resolve('/id')}>Kembali ke Diffusora</a>
			<a href={resolve('/en')}>Back to Diffusora</a>
		</p>
	</section>
</main>

<style>
	.not-found {
		max-width: 36rem;
		margin: 12vh auto;
		text-align: left;
	}
	.code {
		margin: 24px 0 0;
		color: var(--color-accent);
		font-family: var(--font-mono);
		font-weight: 700;
	}
	h1 {
		margin: 8px 0 12px;
		font-size: 2.5rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 24px;
		margin-top: 28px;
	}
	.links a {
		display: inline-flex;
		min-height: 44px;
		align-items: center;
		color: var(--color-accent);
		font-weight: 700;
	}
</style>
