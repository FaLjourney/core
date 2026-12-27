<script lang="ts">
	import { onMount } from 'svelte';
	import { track } from './analytics';
	import About from './components/About.svelte';
	import CopyButton from './components/CopyButton.svelte';
	import ExportPanel from './components/ExportPanel.svelte';
	import Footer from './components/Footer.svelte';
	import LayerPanel from './components/LayerPanel.svelte';
	import LayerValues from './components/LayerValues.svelte';
	import LightPanel from './components/LightPanel.svelte';
	import PresetPanel from './components/PresetPanel.svelte';
	import Preview from './components/Preview.svelte';
	import Topbar from './components/Topbar.svelte';
	import { Design } from './design.svelte';
	import { previewColors } from './preview';
	import { text, type Lang } from './text';
	import { theme } from './theme.svelte';

	let { lang }: { lang: Lang } = $props();

	const t = $derived(text[lang]);
	const design = new Design(() => lang);
	const colors = $derived(previewColors(design.doc.preview, theme.dark, design.showDark));

	let copied = $state(false);
	let justReset = $state(false);
	let resetTimer: ReturnType<typeof setTimeout>;

	onMount(() => {
		// Pindah bahasa lewat tautan tidak memuat ulang halaman, jadi lang disetel di sini.
		document.documentElement.lang = lang;
		design.open();
		track();
	});
	$effect(() => design.autosave());

	function undo() {
		justReset = false;
		design.undo();
	}

	function reset() {
		design.reset();
		justReset = true;
		clearTimeout(resetTimer);
		resetTimer = setTimeout(() => (justReset = false), 6000);
	}

	const TYPING = 'textarea, input:not([type=checkbox], [type=range], [type=color])';

	/** Ctrl/Cmd+Z dan Shift+Z atau Y; di kolom teks tetap milik browser. */
	function onkeydown(event: KeyboardEvent) {
		if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
		if (event.target instanceof Element && event.target.matches(TYPING)) return;
		const key = event.key.toLowerCase();
		if (key !== 'z' && key !== 'y') return;
		event.preventDefault();
		// Panduan menutupi alatnya, jadi perubahannya tidak akan terlihat.
		if (document.querySelector('dialog[open]')) return;
		if (key === 'z' && !event.shiftKey) undo();
		else design.redo();
	}

	const onfail = () => (design.notice = 'copyFailed');
</script>

<svelte:window {onkeydown} onhashchange={() => design.openLink()} />

<div class="page">
	<div class="screen">
		<a class="skip" href="#alat" onclick={(event) => event.currentTarget.blur()}>{t.skipToTool}</a>
		<Topbar {design} {t} {lang} onundo={undo} onreset={reset} />

		{#if design.notice}<p class="notice" role="status">{t[design.notice]}</p>{/if}
		{#if !design.storageOk}<p class="notice" role="status">{t.noStorage}</p>{/if}

		<main id="alat" tabindex="-1">
			<PresetPanel {design} {colors} {t} {lang} />
			<Preview {design} {colors} {t} />
			<LayerValues {design} {t} />
			{#if design.warnings.length}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="warnings" role="region" aria-label={t.warnings} tabindex="0">
					{#each design.warnings as warning (warning)}
						<p class="warning" role="status">{warning}</p>
					{/each}
				</div>
			{/if}
			<LayerPanel {design} {colors} {t} />
			<LightPanel {design} {t} />
			<ExportPanel {design} {t} bind:copied {onfail} />
		</main>
	</div>

	<aside class="privacy">{t.note} {t.savedNote}</aside>
	<About {t} />
	<Footer {t} />

	{#if justReset}
		<div class="toast" role="status">
			<span>{t.resetDone}</span>
			<button onclick={undo}>{t.undo}</button>
		</div>
	{/if}

	<div class="mobile-bar" role="region" aria-label={t.copyCss}>
		<span>
			{#if design.blocked}<small>{design.blocked}</small>{:else}
				<strong>{design.target.name}</strong>
				{design.presetLabel}
			{/if}
		</span>
		<CopyButton
			class="primary"
			source={() => design.output.text}
			label={t.copyCss}
			done={t.copied}
			kind={design.format}
			disabled={!!design.blocked}
			bind:copied
			{onfail}
		/>
	</div>
</div>

<style>
	.page {
		padding-inline: var(--gutter);
	}

	.skip {
		position: fixed;
		top: 12px;
		left: 16px;
		z-index: 50;
		padding: 12px 16px;
		border-radius: var(--radius);
		background: var(--color-text);
		color: var(--color-background);
		font-weight: 700;
		transform: translateY(-200%);
	}

	.skip:focus-visible {
		transform: none;
	}

	main {
		outline: none;
	}

	/* Garis pemisah antarbagian ponsel. */
	main > :global(section + section) {
		border-top: 1px solid var(--color-border);
	}

	/* Setelah pita nilai, jadi munculnya tidak menggeser blok yang sedang diseret jari. */
	.warnings {
		display: grid;
		gap: 4px;
		padding-block: 12px;
	}

	.notice {
		margin: 0 0 8px;
		padding: 10px 14px;
		border-left: 3px solid var(--color-warning);
		background: var(--color-surface);
	}

	.privacy {
		max-width: 62ch;
		margin: 0;
		padding-top: 16px;
		border-top: 1px solid var(--color-border);
		color: var(--color-muted);
	}

	.toast {
		position: fixed;
		bottom: 88px;
		left: 50%;
		z-index: 60;
		display: flex;
		gap: 16px;
		align-items: center;
		max-width: calc(100vw - 32px);
		padding: 8px 8px 8px 16px;
		border-radius: var(--radius);
		background: var(--color-text);
		color: var(--color-background);
		font-weight: 600;
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
		transform: translateX(-50%);
	}

	.toast button {
		min-height: 40px;
		padding: 0 14px;
		border: 0;
		border-radius: 4px;
		background: var(--color-background);
		color: var(--color-text);
		font: inherit;
		cursor: pointer;
	}

	.mobile-bar {
		position: sticky;
		bottom: 0;
		z-index: 40;
		display: flex;
		gap: 16px;
		align-items: center;
		justify-content: space-between;
		margin-inline: calc(var(--gutter) * -1);
		padding: 8px var(--gutter) calc(8px + env(safe-area-inset-bottom));
		border-top: 1px solid var(--color-border);
		background: var(--color-background);
		color: var(--color-muted);
		font-size: 0.8125rem;
	}

	@media (height < 480px) {
		.mobile-bar {
			position: static;
		}
	}

	.mobile-bar span {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mobile-bar strong {
		display: block;
		color: var(--color-text);
		font: 600 0.875rem var(--font-mono);
	}

	.mobile-bar small {
		color: var(--color-danger);
		font-size: 0.75rem;
	}

	.mobile-bar :global(.primary) {
		flex: none;
	}

	/*
	 * Desktop dan tablet: seluruh alat muat satu layar, dari tepi ke tepi. Panggung
	 * menyerap sisa tinggi; batas bawahnya menjaga kontrol tidak terpotong di jendela pendek.
	 */
	@media (width >= 768px) {
		.page {
			padding: 0;
		}

		.screen {
			display: flex;
			flex-direction: column;
			height: 100dvh;
			min-height: 900px;
		}

		main {
			display: grid;
			flex: 1;
			grid-template:
				'presets presets' auto
				'preview preview' minmax(0, 1fr)
				'warnings warnings' auto
				'values values' auto
				'layers light' 176px
				'export export' auto / minmax(0, 1fr) minmax(0, 1fr);
			min-height: 0;
		}

		main > :global(section + section) {
			border-top: 0;
		}

		.warnings {
			grid-area: warnings;
			box-sizing: border-box;
			max-height: clamp(34px, 7.5dvh, 80px);
			padding: 8px var(--gutter);
			overflow-y: auto;
		}

		.notice {
			margin: 0;
			padding: 6px var(--gutter);
		}

		.privacy {
			max-width: none;
			padding: 12px var(--gutter);
		}

		.toast {
			bottom: 24px;
		}

		.mobile-bar {
			display: none;
		}
	}

	@media (width >= 1024px) and (orientation: landscape) {
		.screen {
			min-height: 575px;
		}

		main {
			grid-template:
				'presets presets' auto
				'preview layers' minmax(0, 1fr)
				'preview light' auto
				'warnings warnings' auto
				'values values' auto
				'export export' auto / minmax(0, 1fr) clamp(300px, 26%, 400px);
		}

		main > :global(:is([aria-labelledby='judul-lapisan'], [aria-labelledby='judul-cahaya'])) {
			border-left: 1px solid var(--color-border);
		}
	}
</style>
