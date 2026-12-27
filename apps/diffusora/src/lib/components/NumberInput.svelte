<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'oninput' | 'value'> {
		label: string;
		value: number;
		min: number;
		max: number;
		oninput?: () => void;
	}

	let { label, value = $bindable(), min, max, oninput, ...rest }: Props = $props();

	/** Kosong atau bukan angka tidak mengubah nilai; di luar rentang langsung dijepit. */
	function type(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const typed = input.valueAsNumber;
		if (Number.isNaN(typed)) return;
		value = Math.min(max, Math.max(min, Math.round(typed)));
		if (value !== typed) input.value = String(value);
		oninput?.();
	}
</script>

<input
	{...rest}
	type="number"
	{value}
	{min}
	{max}
	aria-label={label}
	oninput={type}
	onchange={(event) => (event.currentTarget.value = String(value))}
/>

<style>
	input {
		appearance: textfield;
		font-variant-numeric: tabular-nums;
	}

	input::-webkit-inner-spin-button {
		display: none;
	}
</style>
