<script lang="ts">
	import type { Lang } from './text';

	let { lang }: { lang: Lang } = $props();

	const meta = {
		id: {
			title: 'Diffusora — Generator bayangan CSS',
			description:
				'Susun bayangan CSS berlapis dan skala elevasinya, lalu salin sebagai CSS, variabel, Tailwind v4, atau token DTCG. Berjalan di browser, tanpa akun.',
			locale: 'id_ID'
		},
		en: {
			title: 'Diffusora — CSS shadow generator',
			description:
				'Compose layered CSS shadows and an elevation scale, then copy the result as CSS, custom properties, Tailwind v4, or DTCG tokens. Runs in your browser, no account.',
			locale: 'en_US'
		}
	};
	const { title, description, locale } = $derived(meta[lang]);
	const image = 'https://diffusora.vercel.app/og.png';
	const canonical = $derived(`https://diffusora.vercel.app/${lang}/`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<link rel="alternate" hreflang="id" href="https://diffusora.vercel.app/id/" />
	<link rel="alternate" hreflang="en" href="https://diffusora.vercel.app/en/" />
	<link rel="alternate" hreflang="x-default" href="https://diffusora.vercel.app/id/" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Diffusora" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:locale" content={locale} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={title} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={image} />
</svelte:head>
