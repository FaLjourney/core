<script lang="ts">
	import { clampToRange } from './controls';

	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		unit?: string;
		disabled?: boolean;
		oninput?: (value: number) => void;
	}

	let { label, value = $bindable(), min, max, step = 1, unit = '', disabled = false, oninput }: Props = $props();
	const id = $props.id();
</script>

<div class="row">
	<label for={id}>{label}</label>
	<output for={id}>{value}{unit}</output>
	<input
		{id}
		type="range"
		{min}
		{max}
		{step}
		{disabled}
		bind:value
		oninput={() => {
			value = clampToRange(value, min, max);
			oninput?.(value);
		}}
	/>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 4px 12px;
		align-items: center;
	}
	label {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text, #171717);
	}
	output {
		font-family: var(--font-mono, monospace);
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
		color: var(--color-muted, #525252);
	}
	input {
		grid-column: 1 / -1;
		width: 100%;
		min-height: 40px;
		accent-color: var(--color-accent, #4f46e5);
	}
	input:focus-visible {
		outline: 2px solid var(--color-accent, #4f46e5);
		outline-offset: 2px;
	}
	input:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
</style>
