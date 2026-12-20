<script lang="ts">
	import Tool from '#lib/Tool.svelte';
</script>

<Tool lang="id" />

<svelte:head>
	<!-- Root mengikuti bahasa browser; hash keadaan ikut dibawa. Tanpa JS
		atau bahasa tak terbaca, halaman ini tetap tampil dalam Bahasa Indonesia. -->
	<script>
		try {
			var bahasa = (navigator.language || '').toLowerCase();
			if (bahasa) {
				location.replace(
					(bahasa.indexOf('id') === 0 ? 'id/' : 'en/') + location.search + location.hash
				);
			}
		} catch (e) {}
	</script>
	<title>Diffusora — Generator bayangan CSS</title>
	<meta
		name="description"
		content="Susun bayangan CSS berlapis dan skala elevasinya, lalu salin sebagai CSS, variabel, Tailwind v4, atau token DTCG. Berjalan di browser, tanpa akun."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Diffusora" />
	<meta property="og:title" content="Diffusora — Generator bayangan CSS" />
	<meta
		property="og:description"
		content="Susun bayangan CSS berlapis dan skala elevasinya, lalu salin sebagai CSS, variabel, Tailwind v4, atau token DTCG. Berjalan di browser, tanpa akun."
	/>
	<meta property="og:locale" content="id_ID" />
	<meta property="og:image" content="https://diffusora-fa-lt-ech.vercel.app/og.png" />
	<meta name="twitter:image" content="https://diffusora-fa-lt-ech.vercel.app/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:alt" content="Diffusora — Generator bayangan CSS" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>
