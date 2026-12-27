<script lang="ts">
	import type { Design } from '../design.svelte';
	import { contrastColor } from '../preview';
	import type { Text } from '../text';
	import Fader from './Fader.svelte';

	let { design, t }: { design: Design; t: Text } = $props();

	const selected = $derived(design.selected);
	const number = $derived(design.target.layers.indexOf(selected) + 1);

	// Ketikan HEX yang belum lengkap hidup di sini sampai warnanya berubah.
	let hex = $derived(design.ink.color);
	let hexRejected = $state(false);
	const hexMatch = $derived(hex.trim().match(/^#?([0-9a-f]{6})$/i));

	function typeHex(event: Event & { currentTarget: HTMLInputElement }) {
		hex = event.currentTarget.value;
		if (!hexMatch) return;
		design.setInk({ color: `#${hexMatch[1].toLowerCase()}` });
		hexRejected = false;
	}

	function settleHex() {
		hexRejected = !hexMatch;
		if (hexRejected) hex = design.ink.color;
	}
</script>

<!-- Urutannya sama dengan penulisan box-shadow: inset, x, y, blur, spread, lalu warna. -->
<section aria-labelledby="judul-nilai">
	<div class="layer">
		<h2 class="panel-title" id="judul-nilai">{t.layer} {number}</h2>
		<div class="checks">
			<label class="check" title="inset: {t.insetNote}">
				<input type="checkbox" bind:checked={selected.inset} />Inset
			</label>
			<label class="check" title={t.lock}>
				<input type="checkbox" bind:checked={selected.locked} aria-label={t.lock} />{t.lockShort}
			</label>
		</div>
	</div>
	<Fader tone="x" label="Offset X" bind:value={selected.x} min={-200} max={200} />
	<Fader tone="y" label="Offset Y" bind:value={selected.y} min={-200} max={200} />
	<Fader tone="blur" label="Blur" bind:value={selected.blur} min={0} max={200} />
	<Fader tone="spread" label="Spread" bind:value={selected.spread} min={-100} max={100} />
	<!-- Saat versi gelap tampil, opacity dan warna di sini milik versi gelapnya. -->
	<Fader
		tone="opacity"
		label={design.showDark ? t.opacityDark : 'Opacity'}
		bind:value={() => design.ink.opacity, (opacity) => design.setInk({ opacity })}
		min={0}
		max={100}
		unit="%"
	/>
	<div
		class="color"
		style:background={design.ink.color}
		style:--ink={contrastColor(design.ink.color)}
		title={hexRejected ? t.hexInvalid : t.hexHint}
	>
		<label for="warna-bayangan">{design.showDark ? t.shadowColorDark : t.shadowColor}</label>
		<input
			id="warna-bayangan"
			type="color"
			bind:value={() => design.ink.color, (color) => design.setInk({ color })}
			oninput={() => (hexRejected = false)}
		/>
		<input
			class="hex"
			value={hex}
			aria-label="HEX"
			aria-invalid={!hexMatch}
			spellcheck="false"
			oninput={typeHex}
			onblur={settleHex}
		/>
		{#if hexRejected}<p class="sr-only" role="alert">{t.hexInvalid}</p>{/if}
	</div>
</section>

<style>
	section {
		margin-inline: calc(var(--gutter) * -1);
	}

	.layer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-inline: var(--gutter);
	}

	.checks {
		display: flex;
		gap: 16px;
	}

	/* Bloknya sendiri adalah contoh warnanya; menekannya membuka pemilih warna. */
	.color {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		forced-color-adjust: none;
		box-sizing: border-box;
		height: 60px;
		padding-inline: var(--gutter);
		border-block: 1px solid var(--color-border);
		color: var(--ink);
	}

	.color label {
		font-weight: 600;
	}

	input[type='color'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		opacity: 0;
	}

	.color:has(input[type='color']:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: -5px;
	}

	.hex {
		position: relative;
		width: 7ch;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 500 1.125rem / 1.4 var(--font-mono);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-decoration-thickness: 2px;
		text-underline-offset: 5px;
	}

	.hex:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 3px;
	}

	.hex[aria-invalid='true'] {
		text-decoration-style: wavy;
		text-decoration-color: currentColor;
	}

	/* Layar lebar: satu pita dari tepi ke tepi. */
	@media (width >= 768px) {
		section {
			display: grid;
			grid-area: values;
			grid-template-columns: minmax(176px, 1fr) repeat(5, minmax(0, 1fr)) minmax(104px, 1fr);
			height: 104px;
			margin: 0;
		}

		.layer {
			flex-direction: column;
			align-items: flex-start;
			justify-content: center;
			padding-right: 0;
		}

		.color {
			flex-direction: column;
			gap: 6px;
			align-items: flex-start;
			justify-content: flex-start;
			height: auto;
			padding: clamp(8px, 1.4dvh, 14px) 14px 0;
			border-block: 0;
		}

		.color label {
			font-size: 0.8125rem;
			line-height: 1.3;
			white-space: nowrap;
		}
	}

	@media (width >= 1024px) and (orientation: landscape) {
		section {
			height: clamp(84px, 14dvh, 124px);
		}
	}
</style>
