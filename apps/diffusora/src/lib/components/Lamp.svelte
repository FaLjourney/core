<script lang="ts">
	import type { Design } from '../design.svelte';
	import type { Text } from '../text';

	/** `width` dan `height`: ukuran bidang yang ditepii lampu; pusatnya letak contoh. */
	let { design, t, width, height }: { design: Design; t: Text; width: number; height: number } =
		$props();

	/** Jarak pusat lampu ke tepi bidang. */
	const RIM = 30;
	const light = $derived(design.light);
	let start = { x: 0, y: 0 };
	let dragged = false;

	// Bayangan jatuh ke arah sudutnya, jadi lampunya di tepi seberang.
	const lamp = $derived.by(() => {
		const angle = (light.angle * Math.PI) / 180;
		const [dx, dy] = [-Math.sin(angle), Math.cos(angle)];
		const reach = Math.min((width / 2 - RIM) / Math.abs(dx), (height / 2 - RIM) / Math.abs(dy));
		return { x: width / 2 + dx * reach, y: height / 2 + dy * reach };
	});

	function turn(angle: number) {
		light.angle = (Math.round(angle) + 360) % 360;
		light.enabled = true;
		design.applyLight();
	}

	type LampPointer = PointerEvent & { currentTarget: HTMLButtonElement };

	function onpointerdown(event: LampPointer) {
		start = { x: event.clientX, y: event.clientY };
		dragged = false;
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function onpointermove(event: LampPointer) {
		const button = event.currentTarget;
		if (!button.hasPointerCapture(event.pointerId)) return;
		// Tangan yang bergeser sedikit saat mengeklik belum dihitung menyeret.
		dragged ||= Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4;
		if (!dragged) return;
		const box = button.offsetParent!.getBoundingClientRect();
		const x = event.clientX - box.left - width / 2;
		const y = event.clientY - box.top - height / 2;
		turn((Math.atan2(-x, y) * 180) / Math.PI);
	}

	function onclick() {
		if (dragged) return;
		light.enabled = !light.enabled;
		if (light.enabled) design.applyLight();
	}

	function onkeydown(event: KeyboardEvent) {
		dragged = false;
		const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		turn(light.angle + step * (event.shiftKey ? 15 : 1));
	}
</script>

{#if light.enabled}
	<svg aria-hidden="true">
		<line x1={lamp.x} y1={lamp.y} x2="50%" y2="50%" />
	</svg>
{/if}
<button
	style:left="{lamp.x}px"
	style:top="{lamp.y}px"
	aria-pressed={light.enabled}
	aria-label="{t.lamp}, {t.angle} {light.angle}°"
	title={t.lampHint}
	{onpointerdown}
	{onpointermove}
	{onclick}
	{onkeydown}
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="4" />
		<path
			d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
		/>
	</svg>
</button>

<style>
	/* Berkas cahaya: menunjukkan dari mana bayangannya datang. */
	svg:has(line) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	line {
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-dasharray: 1 7;
		stroke-linecap: round;
		opacity: 0.6;
	}

	button {
		position: absolute;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: #ffffff;
		cursor: grab;
		touch-action: none;
		translate: -50% -50%;
	}

	button:active {
		cursor: grabbing;
	}

	/* Padam gelap, menyala putih; keduanya terbaca di atas latar apa pun. */
	button svg {
		box-sizing: border-box;
		width: 32px;
		height: 32px;
		padding: 6px;
		border: 1.5px solid #ffffff;
		border-radius: 50%;
		background: #1a1325;
		transition:
			background-color var(--motion),
			color var(--motion);
	}

	button[aria-pressed='true'] {
		color: #1a1325;
	}

	button[aria-pressed='true'] svg {
		border-color: #1a1325;
		background: #ffffff;
	}

	button:focus-visible {
		outline: 3px solid #ffffff;
		outline-offset: -5px;
		box-shadow: 0 0 0 1px #1a1325;
	}
</style>
