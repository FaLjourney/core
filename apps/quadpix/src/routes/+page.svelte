<script lang="ts">
	import { onMount } from 'svelte';

	// Bahasa awal mengikuti browser, alamat menunjukkan /id/ atau /en/.
	onMount(() => {
		const lang = navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
		location.replace(`/${lang}/`);
	});
</script>

<p>Quadpix…</p>
