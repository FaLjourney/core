<script lang="ts">
	import { scrub } from '../scrub';
	import NumberInput from './NumberInput.svelte';

	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		disabled?: boolean;
		oninput?: () => void;
	}

	let { label, value = $bindable(), min, max, disabled = false, oninput }: Props = $props();
	const id = $props.id();
</script>

<div class="field" {@attach scrub}>
	<label for={id}>{label}</label>
	<input
		{id}
		type="range"
		{min}
		{max}
		{disabled}
		bind:value
		{oninput}
		style:--at={(value - min) / (max - min)}
	/>
	<NumberInput class="input" {label} bind:value {min} {max} {disabled} {oninput} />
</div>

<style>
	.field {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) 60px;
		gap: 12px;
		align-items: center;
		min-width: 0;
	}

	.field :global(.input) {
		text-align: right;
	}

	input {
		--thumb: 18px;
		--fill: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--at));
		width: 100%;
		height: var(--tap);
		margin: 0;
		appearance: none;
		background: linear-gradient(
				to right,
				var(--color-accent) var(--fill),
				var(--color-border-strong) var(--fill)
			)
			center / 100% 3px no-repeat;
		cursor: pointer;
	}

	@media (pointer: coarse) {
		.field {
			touch-action: pan-y;
		}

		input {
			pointer-events: none;
		}
	}

	/* Cincin sewarna latar memisahkan pegangan dari relnya. */
	input::-webkit-slider-thumb {
		width: var(--thumb);
		height: var(--thumb);
		appearance: none;
		border: 0;
		border-radius: 50%;
		background: var(--color-accent);
		box-shadow: 0 0 0 3px var(--color-background);
	}

	input::-moz-range-thumb {
		width: var(--thumb);
		height: var(--thumb);
		border: 0;
		border-radius: 50%;
		background: var(--color-accent);
		box-shadow: 0 0 0 3px var(--color-background);
	}

	input:focus-visible {
		border-radius: 4px;
		outline-offset: -2px;
	}

	.field:has(:disabled) {
		opacity: 0.5;
	}

	.field :global(:disabled) {
		cursor: not-allowed;
	}
</style>
