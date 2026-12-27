<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Design } from '../design.svelte';
	import type { Lang, Text } from '../text';
	import { theme } from '../theme.svelte';
	import Guide from './Guide.svelte';
	import Logo from './Logo.svelte';
	import ModePanel from './ModePanel.svelte';
	import ScaleTools from './ScaleTools.svelte';

	interface Props {
		design: Design;
		t: Text;
		lang: Lang;
		onundo: () => void;
		onreset: () => void;
	}

	let { design, t, lang, onundo, onreset }: Props = $props();

	const themeName = $derived(`${t.theme}: ${theme.dark ? t.themeDark : t.themeLight}`);
</script>

<header>
	<div class="brand">
		<Logo />
		<h1>Diffusora</h1>
		<p>{t.tagline}</p>
	</div>
	<ModePanel {design} {t} />
	<div class="scale"><ScaleTools {design} {t} /></div>
	<div class="history" role="group" aria-label={t.history}>
		<button
			class="icon-button"
			onclick={onundo}
			disabled={!design.undoStack.length}
			aria-label={t.undo}
			title={t.undo}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M9 14 4 9l5-5" />
				<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
			</svg>
		</button>
		<button
			class="icon-button"
			onclick={() => design.redo()}
			disabled={!design.redoStack.length}
			aria-label={t.redo}
			title={t.redo}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="m15 14 5-5-5-5" />
				<path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
			</svg>
		</button>
		<button class="icon-button" onclick={onreset} aria-label={t.reset} title={t.reset}>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
				<path d="M3 3v5h5" />
			</svg>
		</button>
	</div>
	<Guide {t} />
	<div class="settings">
		<button
			class="icon-button"
			onclick={() => theme.choose(theme.dark ? 'light' : 'dark')}
			aria-label={themeName}
			title={themeName}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<g class="sun">
					<circle cx="12" cy="12" r="4" />
					<path
						d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
					/>
				</g>
				<path class="moon" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
			</svg>
		</button>
		<nav aria-label="Bahasa / Language">
			<a href="{resolve('/id')}{design.hash}" aria-current={lang === 'id'}>ID</a>
			<a href="{resolve('/en')}{design.hash}" aria-current={lang === 'en'}>EN</a>
		</nav>
	</div>
</header>

<style>
	/* Ponsel: merek dan pilihan halaman di baris atas, mode dan riwayat di baris bawah. */
	header {
		--logo: 32px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px 12px;
		align-items: center;
		padding-block: 8px;
	}

	.brand {
		display: flex;
		flex: 1;
		gap: 10px;
		align-items: center;
	}

	h1 {
		margin: 0;
		font: 600 1.125rem / 1 var(--font-display);
		letter-spacing: -0.01em;
	}

	p {
		display: none;
		margin: 0;
		color: var(--color-muted);
		white-space: nowrap;
	}

	.history,
	.settings,
	nav {
		display: flex;
		align-items: center;
	}

	.settings {
		gap: 4px;
	}

	.brand,
	.settings {
		order: -1;
	}

	.settings {
		margin-right: -8px;
	}

	.scale {
		display: none;
	}

	.history {
		margin-right: -12px;
	}

	/* Hanya ikon tema yang sedang dipakai yang tampak, sudah benar sejak halaman pertama digambar. */
	.sun {
		stroke: light-dark(currentColor, transparent);
	}

	.moon {
		stroke: light-dark(transparent, currentColor);
	}

	a {
		display: grid;
		place-items: center;
		min-width: 36px;
		height: var(--tap);
		border-radius: var(--radius);
		color: var(--color-muted);
		font-weight: 600;
		text-decoration: none;
	}

	a:hover {
		background: var(--color-surface);
	}

	a[aria-current='true'] {
		color: var(--color-text);
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}

	/* Layar 320px: tombol panduan tetap sebaris dengan riwayat. */
	@media (width < 340px) {
		header {
			column-gap: 4px;
		}

		header :global(.icon-button) {
			width: 36px;
		}
	}

	@media (width >= 768px) {
		header {
			flex: none;
			flex-wrap: nowrap;
			gap: clamp(12px, 1.6vw, 24px);
			padding: 6px var(--gutter);
			border-bottom: 1px solid var(--color-border);
		}

		.brand,
		.settings {
			order: 0;
		}

		.brand {
			flex: none;
		}

		.history {
			margin: 0 0 0 auto;
		}
	}

	/* Alat skala ikut di sini hanya di layar mendatar; di layar lain ada di bawah panggung. */
	@media (width >= 1024px) and (orientation: landscape) {
		.scale {
			display: flex;
			gap: 8px;
			align-items: center;
		}
	}

	@media (width >= 1280px) {
		p {
			display: block;
		}
	}
</style>
