<script lang="ts">
	import { parseInRange } from './controls';

	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		unit?: string;
		disabled?: boolean;
		/** Pesan galat dwibahasa dari aplikasi, mis. "Di luar rentang 0–100". */
		rangeError: string;
		onchange?: (value: number) => void;
	}

	let {
		label,
		value = $bindable(),
		min,
		max,
		step = 1,
		unit = '',
		disabled = false,
		rangeError,
		onchange
	}: Props = $props();
	const id = $props.id();
	let invalid = $state(false);
</script>

<div class="row">
	<label for={id}>{label}</label>
	<span class="field">
		<input
			{id}
			type="number"
			inputmode="decimal"
			{min}
			{max}
			{step}
			{disabled}
			aria-invalid={invalid}
			aria-describedby={invalid ? `${id}-error` : undefined}
			value={value}
			onchange={(event) => {
				const parsed = parseInRange(event.currentTarget.value, min, max);
				invalid = parsed === null;
				if (parsed !== null) {
					value = parsed;
					onchange?.(parsed);
				}
			}}
		/>
		{#if unit}<span class="unit">{unit}</span>{/if}
	</span>
	{#if invalid}<p id={`${id}-error`} class="error">{rangeError}</p>{/if}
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
	.field {
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}
	input {
		width: 6rem;
		min-height: 40px;
		padding: 0 8px;
		font-family: var(--font-mono, monospace);
		font-size: 1rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
		color: var(--color-text, #171717);
		background: var(--color-surface-muted, #fafafa);
		border: 1px solid var(--color-border-strong, #a3a3a3);
		border-radius: var(--radius-control, 8px);
	}
	input[aria-invalid='true'] {
		border-color: var(--color-danger, #b91c1c);
	}
	input:focus-visible {
		outline: 2px solid var(--color-accent, #4f46e5);
		outline-offset: 2px;
	}
	input:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.unit {
		font-size: 0.8125rem;
		color: var(--color-muted, #525252);
	}
	.error {
		grid-column: 1 / -1;
		margin: 0;
		font-size: 0.8125rem;
		color: var(--color-danger, #b91c1c);
	}
</style>
