<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';

	// Bahasa awal mengikuti browser, alamat menunjukkan /id/ atau /en/.
	// Query (mis. ?palette= dari Paletheia) dan hash state ikut dibawa.
	onMount(() => {
		const lang = navigator.language.toLowerCase().startsWith('en') ? 'en' : 'id';
		location.replace(`/${lang}/${location.search}${location.hash}`);
	});
</script>

<p>
	Gradfold… <a href={resolve('/id')}>Bahasa Indonesia</a> · <a href={resolve('/en')}>English</a>
</p>
