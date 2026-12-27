<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();

	const id = $props.id();
	let button: HTMLButtonElement;
	let popover: HTMLDivElement;
	let open = $state(false);
	let place = $state('');

	/** Dihitung dari tombolnya: di atas atau di bawah, mana yang lebih lapang. */
	function position() {
		const rect = button.getBoundingClientRect();
		const width = Math.min(320, innerWidth - 32);
		const left = Math.min(Math.max(16, rect.left), innerWidth - width - 16);
		const above = rect.top > innerHeight - rect.bottom;
		const room = Math.max(rect.top, innerHeight - rect.bottom) - 16;
		const vertical = above
			? `bottom: ${innerHeight - rect.top + 8}px`
			: `top: ${rect.bottom + 8}px`;
		return `width: ${width}px; max-height: ${room}px; left: ${left}px; ${vertical}`;
	}
</script>

<svelte:window
	onscrollcapture={(event) => event.target !== popover && popover.hidePopover()}
	onresize={() => popover.hidePopover()}
/>

<button
	bind:this={button}
	class="icon-button"
	popovertarget={id}
	aria-label={label}
	title={label}
	aria-expanded={open}
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="9" />
		<path d="M12 11v5" />
		<path d="M12 8h.01" />
	</svg>
</button>
<div
	bind:this={popover}
	{id}
	popover="auto"
	role="dialog"
	aria-label={label}
	style={place}
	onbeforetoggle={(event) => {
		open = event.newState === 'open';
		if (open) place = position();
	}}
>
	{@render children()}
</div>

<style>
	button {
		width: 36px;
	}

	button[aria-expanded='true'] {
		color: var(--color-accent);
	}

	div {
		inset: auto;
		box-sizing: border-box;
		margin: 0;
		padding: 16px;
		border: 1px solid var(--color-border);
		border-radius: 12px;
		background: var(--color-background);
		color: var(--color-text);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
	}

	div :global(p) {
		margin: 0;
		color: var(--color-muted);
		line-height: 1.5;
	}

	div :global(p + p) {
		margin-top: 4px;
	}

	div :global(p:has(strong)) {
		margin-top: 12px;
		color: var(--color-text);
	}
</style>
