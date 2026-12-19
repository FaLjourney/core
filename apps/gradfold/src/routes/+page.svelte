<script lang="ts">
	import { onMount } from 'svelte';

	// Bahasa awal mengikuti browser, alamat menunjukkan /id/ atau /en/.
	onMount(() => {
		const lang = navigator.language.toLowerCase().startsWith('en') ? 'en' : 'id';
		location.replace(`/${lang}/${location.hash}`);
	});
</script>

<p>Gradfold…</p>
