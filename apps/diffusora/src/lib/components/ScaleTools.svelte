<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { Text } from '../text';

	let { design, t }: { design: Design; t: Text } = $props();
</script>

{#if design.doc.mode === 'scale'}
	<label>
		{t.levels}
		<select
			class="input"
			value={design.doc.scale.levels.length}
			onchange={(event) => design.setLevelCount(Number(event.currentTarget.value))}
		>
			{#each [3, 4, 5, 6, 7, 8] as count (count)}<option value={count}>{count}</option>{/each}
		</select>
	</label>
	<button class="text-button" title={t.regenerateNote} onclick={() => design.regenerate()}>
		{t.regenerate}
	</button>
{/if}

<style>
	label {
		display: inline-flex;
		gap: 8px;
		align-items: center;
		white-space: nowrap;
	}
</style>
