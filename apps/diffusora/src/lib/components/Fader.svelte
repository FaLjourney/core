<script lang="ts">
	import type { Tone } from '../highlight';
	import { scrub } from '../scrub';
	import NumberInput from './NumberInput.svelte';

	interface Props {
		tone: Tone;
		label: string;
		value: number;
		min: number;
		max: number;
		unit?: string;
	}

	let { tone, label, value = $bindable(), min, max, unit = 'px' }: Props = $props();
	const id = $props.id();

	const at = (v: number) => ((v - min) / (max - min)) * 100;
</script>

<div class="fader" data-tone={tone} {@attach scrub}>
	<!-- Isian rel berangkat dari nol: dari tengah bila nilainya bisa negatif. -->
	<span class={['rail', { signed: min < 0 }]} style:--zero="{at(0)}%">
		<span style:left="{at(Math.min(0, value))}%" style:right="{100 - at(Math.max(0, value))}%"
		></span>
	</span>
	<label for={id}>{label}</label>
	<input {id} type="range" {min} {max} bind:value />
	<span class="value" style:--digits={String(value).length}>
		<NumberInput {label} bind:value {min} {max} />{unit}
	</span>
</div>

<style>
	/* Ponsel: satu batang selebar layar, nama di kiri dan angka di kanan. */
	.fader {
		--grip: calc(var(--gutter) * 2);
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 60px;
		padding: 0 var(--gutter) 10px;
		box-sizing: border-box;
		background: var(--tone);
		color: var(--on-tone);
	}

	/* Ujung rel sejajar dengan tulisannya, sejauh pusat pegangan bisa bergerak. */
	.rail {
		position: absolute;
		inset: auto calc(var(--grip) / 2) 9px;
		height: 4px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--on-tone) 30%, transparent);
	}

	/* Takik nol */
	.signed::before {
		content: '';
		position: absolute;
		left: var(--zero);
		bottom: 0;
		width: 2px;
		height: 10px;
		background: color-mix(in srgb, var(--on-tone) 60%, transparent);
		translate: -50%;
	}

	.rail span {
		position: absolute;
		inset-block: 0;
		border-radius: inherit;
		background: var(--on-tone);
	}

	label,
	.value {
		position: relative;
		z-index: 1;
		pointer-events: none;
	}

	label {
		font-weight: 600;
	}

	/* Rel tak terlihat menutupi seluruh blok, jadi menyeret di mana pun mengubah nilainya. */
	input[type='range'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		appearance: none;
		background: none;
		cursor: ew-resize;
	}

	/* Jari menggeser bloknya lewat scrub; guliran vertikal tetap milik halaman. */
	@media (pointer: coarse) {
		.fader {
			touch-action: pan-y;
		}

		input[type='range'] {
			pointer-events: none;
		}
	}

	input[type='range']:focus-visible {
		outline: 3px solid var(--on-tone);
		outline-offset: -5px;
	}

	input[type='range']::-webkit-slider-runnable-track {
		height: 100%;
	}

	input[type='range']::-moz-range-track {
		height: 100%;
		background: none;
	}

	/* Pegangannya lebar supaya mudah disentuh, yang tampak hanya bilah di tengahnya. */
	input[type='range']::-webkit-slider-thumb {
		width: var(--grip);
		height: 100%;
		appearance: none;
		background: linear-gradient(var(--on-tone) 0 0) center bottom 3px / 6px 16px no-repeat;
	}

	input[type='range']::-moz-range-thumb {
		width: var(--grip);
		height: 100%;
		border: 0;
		border-radius: 0;
		background: linear-gradient(var(--on-tone) 0 0) center bottom 3px / 6px 16px no-repeat;
	}

	.value {
		display: flex;
		gap: 4px;
		align-items: baseline;
		font: 500 0.875rem var(--font-mono);
	}

	.value :global(input) {
		box-sizing: content-box;
		width: calc(var(--digits) * 1ch);
		/* Bidang tekannya lebih lebar dari angkanya, tanpa menggeser tampilannya. */
		margin-inline: -8px;
		padding: 0 8px;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
		font: 500 1.625rem / 1.15 var(--font-mono);
		text-align: right;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.14em;
		pointer-events: auto;
	}

	.value :global(input:hover) {
		text-decoration-color: currentColor;
	}

	.value :global(input:focus-visible) {
		outline: 2px solid var(--on-tone);
		outline-offset: 3px;
	}

	/* Layar lebar: blok tegak, angka besar di bawah namanya. */
	@media (width >= 768px) {
		.fader {
			--grip: 28px;
			flex-direction: column;
			gap: 2px;
			align-items: flex-start;
			justify-content: flex-start;
			height: auto;
			min-width: 0;
			padding: clamp(8px, 1.4dvh, 14px) 14px 0;
			container-type: inline-size;
		}

		.rail {
			bottom: clamp(9px, 1.8dvh, 16px);
		}

		input[type='range']::-webkit-slider-thumb {
			background-position: center bottom calc(clamp(9px, 1.8dvh, 16px) - 7px);
			background-size: 6px 18px;
		}

		input[type='range']::-moz-range-thumb {
			background-position: center bottom calc(clamp(9px, 1.8dvh, 16px) - 7px);
			background-size: 6px 18px;
		}

		label {
			font-size: 0.8125rem;
			line-height: 1.3;
			white-space: nowrap;
		}

		/* Tablet tegak 768px: "Opacity gelap" tetap di dalam bloknya. */
		@container (width < 76px) {
			label {
				font-size: 0.75rem;
			}
		}

		.value :global(input) {
			font-size: clamp(1.25rem, min(28cqi, 4.7dvh), 2.5rem);
			text-align: left;
		}
	}
</style>
