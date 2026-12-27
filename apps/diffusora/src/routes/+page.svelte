<script lang="ts">
	import Meta from '#lib/Meta.svelte';
	import Tool from '#lib/Tool.svelte';
</script>

<svelte:head>
	<!-- Akar mengikuti bahasa browser dan membawa hash desain. Tanpa JavaScript,
		halaman ini tetap tampil dalam Bahasa Indonesia. -->
	<script>
		if (navigator.language) {
			location.replace(
				(/^id/i.test(navigator.language) ? 'id/' : 'en/') + location.search + location.hash
			);
		}
	</script>
</svelte:head>

<Meta lang="id" />
<Tool lang="id" />
