<script lang="ts">
	import type { Design } from '../design.svelte';
	import { readShadows } from '../import';
	import type { Text } from '../text';

	let { design, t }: { design: Design; t: Text } = $props();

	let button: HTMLButtonElement;
	let dialog: HTMLDialogElement;
	let css = $state('');

	const { found, shadows, repeated, missing } = $derived(
		css.trim() ? readShadows(css) : { found: 0, shadows: [], repeated: false, missing: false }
	);
	/** Apa yang terbaca dan apa yang akan terjadi bila dipakai. */
	const status = $derived.by(() => {
		if (!css.trim()) return t.importHint;
		if (!found) return missing ? t.importMissing : t.importNone;
		const scale = shadows.length > 1;
		const single = !scale && design.doc.mode === 'single';
		return [
			`${t.importFound} ${found}.`,
			found > shadows.length && (scale ? t.importEight : t.importFirst),
			scale ? t.importScale : single ? t.importSingle : `${t.importLevel} ${design.level + 1}.`,
			single && shadows[0].name && `${t.importName} ${shadows[0].name}.`,
			design.doc.dark.enabled && t.importDark,
			missing && t.importMissing,
			repeated && t.importRepeated,
			shadows.some((shadow) => shadow.cut) && t.importCut,
			shadows.some((shadow) => shadow.rounded) && t.importRounded,
			shadows.some((shadow) => shadow.clamped) && t.importClamped
		]
			.filter(Boolean)
			.join(' ');
	});

	// Dibacakan sesudah jeda mengetik, bukan tiap huruf.
	let announced = $state('');
	$effect(() => {
		const next = status;
		const timer = setTimeout(() => (announced = next), 600);
		return () => clearTimeout(timer);
	});

	function open() {
		css = '';
		dialog.showModal();
	}

	function use() {
		if (!found) return;
		design.importShadows(shadows);
		dialog.close();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
		// Tanpa ini Firefox meneruskan Enter ke tombol pembuka yang baru saja difokuskan lagi.
		event.preventDefault();
		use();
	}
</script>

<button
	bind:this={button}
	class="icon-button open"
	onclick={open}
	aria-label={t.importCss}
	title={t.importCss}
	aria-haspopup="dialog"
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<rect x="8" y="2" width="8" height="4" rx="1" />
		<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
	</svg>
	<span>{t.importCss}</span>
</button>

<!-- Safari tidak memfokuskan tombol yang diklik, jadi fokusnya dikembalikan sendiri. -->
<dialog bind:this={dialog} aria-labelledby="judul-tempel" onclose={() => button.focus()}>
	<h2 id="judul-tempel">{t.importCss}</h2>
	<textarea
		class="input"
		bind:value={css}
		aria-labelledby="judul-tempel"
		aria-describedby="hasil-tempel"
		placeholder="box-shadow: 0 8px 24px rgb(0 0 0 / 0.12);"
		spellcheck="false"
		{onkeydown}></textarea>
	<div class="foot">
		<p id="hasil-tempel">{status}</p>
		<span class="sr-only" role="status">{announced}</span>
		<button class="text-button" onclick={() => dialog.close()}>{t.cancel}</button>
		<button class="primary" onclick={use} disabled={!found}>{t.importUse}</button>
	</div>
</dialog>

<style>
	.open {
		width: 36px;
		margin-left: auto;
		white-space: nowrap;
	}

	.open span {
		display: none;
	}

	dialog {
		box-sizing: border-box;
		width: min(560px, 100% - 32px);
		max-width: none;
		max-height: calc(100% - 32px);
		padding: 20px;
		border: 1px solid var(--color-border);
		border-radius: 12px;
		background: var(--color-background);
		color: var(--color-text);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
	}

	dialog::backdrop {
		background: rgb(0 0 0 / 0.4);
	}

	/* Bekas tempat bilah gulir halaman dijaga supaya alatnya tidak bergeser, dan ikut diredupkan. */
	:global(:root):has(dialog[open]) {
		scrollbar-gutter: stable;
		background: color-mix(in srgb, var(--color-background) 60%, #000);
	}

	h2 {
		margin: 0 0 12px;
		font-size: 1.125rem;
		line-height: 1.3;
	}

	textarea {
		display: block;
		width: 100%;
		height: clamp(96px, 28dvh, 176px);
		padding: 10px 12px;
		line-height: 1.55;
		resize: vertical;
		tab-size: 2;
	}

	textarea::placeholder {
		color: var(--color-muted);
		opacity: 1;
	}

	/* Sebaris dengan tombolnya bila muat, jadi pesan dua baris tidak mengubah tinggi dialog. */
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 8px;
		align-items: center;
		justify-content: flex-end;
		margin-top: 12px;
	}

	p {
		flex: 1 1 280px;
		margin: 0;
		overflow-wrap: anywhere;
		color: var(--color-muted);
	}

	/* Menempel ke atas, jadi tombolnya tidak tertutup papan ketik ponsel. */
	@media (width < 768px) {
		dialog {
			margin-top: 16px;
		}

		textarea {
			height: 120px;
		}
	}

	/* Tulisan menggantikan ikonnya begitu muat di samping "Maksimal 8 lapisan". */
	@container (width >= 19.125rem) {
		.open,
		.open:hover:not(:disabled) {
			/* Menyusut lebih dulu daripada tulisan di sebelahnya. */
			flex: 0 999 96px;
			width: auto;
			color: var(--color-accent);
		}

		.open span {
			display: inline;
		}

		.open svg {
			display: none;
		}
	}
</style>
