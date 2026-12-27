<script lang="ts">
	import { tick } from 'svelte';
	import { track } from '../analytics';
	import type { Design } from '../design.svelte';
	import { highlight } from '../highlight';
	import type { ExportFormat } from '../shadow';
	import type { Text } from '../text';
	import CopyButton from './CopyButton.svelte';

	interface Props {
		design: Design;
		t: Text;
		copied: boolean;
		onfail: () => void;
	}

	let { design, t, copied = $bindable(), onfail }: Props = $props();

	const formats: [ExportFormat, string][] = $derived([
		['css', 'CSS'],
		['deklarasi', t.declaration],
		['variabel', t.variables],
		['tailwind', 'Tailwind'],
		['dtcg', 'DTCG']
	]);
	const dark = $derived(design.doc.dark);
	const code = $derived(highlight(design.output.text, design.format, design.exportedIndex));

	/** Baris lapisan terpilih ikut terlihat; hanya kotak kodenya yang bergulir. */
	function follow(box: HTMLElement) {
		$effect(() => {
			const mark = code.length > 1 && box.querySelector('mark');
			// Sepertiga, bukan tengah: angkanya bisa terlipat ke baris berikutnya.
			if (mark) box.scrollTop = mark.offsetTop - box.clientHeight / 3;
		});
	}

	let box: HTMLInputElement | undefined;

	/** Di ponsel baris garis tepi muncul di atas panel ini; kotaknya tetap di bawah jari. */
	async function toggleDark(on: boolean) {
		// Saat hidrasi box belum terisi, padahal centang yang sudah ditekan harus tetap berlaku.
		const top = box?.getBoundingClientRect().top;
		design.setDark(on);
		await tick();
		if (top === undefined) return;
		scrollBy({ top: box!.getBoundingClientRect().top - top, behavior: 'instant' });
	}

	function download() {
		const extension = design.format === 'dtcg' ? 'tokens.json' : 'css';
		const url = URL.createObjectURL(new Blob([design.output.text], { type: 'text/plain' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = `diffusora-${design.format}.${extension}`;
		link.click();
		URL.revokeObjectURL(url);
		track(design.format);
	}
</script>

<section aria-labelledby="judul-ekspor">
	<h2 class="sr-only" id="judul-ekspor">{t.export}</h2>
	<div class="form">
		<div class="tabs" role="group" aria-label={t.format}>
			{#each formats as [value, label] (value)}
				<button aria-pressed={design.format === value} onclick={() => (design.format = value)}>
					{label}
				</button>
			{/each}
		</div>
		<div class="names">
			<label class="token">
				{t.tokenShort}
				<input class="input" aria-label={t.tokenName} bind:value={design.target.name} />
			</label>
			<div class="dark">
				<label class="check" title={t.darkVersionNote}>
					<input
						bind:this={box}
						type="checkbox"
						bind:checked={() => dark.enabled, toggleDark}
						title={t.darkVersionNote}
					/>
					{t.darkVersion}
				</label>
				<!-- Deklarasi dan DTCG tidak punya selektor; tempatnya dijaga supaya panelnya tidak bergeser. -->
				{#if dark.enabled}
					<select
						class="input"
						style:visibility={['deklarasi', 'dtcg'].includes(design.format) ? 'hidden' : null}
						aria-label={t.darkVia}
						title={t.darkVia}
						bind:value={dark.via}
					>
						<option value="media">@media</option>
						<option value="class">.dark</option>
						<option value="data">[data-theme]</option>
					</select>
				{/if}
			</div>
		</div>
	</div>
	<div class="code">
		{#if design.blocked}<p class="issue" role="alert">{design.blocked}</p>{/if}
		<!-- Kotak bergulir perlu bisa difokus supaya papan ketik bisa menggulirnya. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre {@attach follow} tabindex="0" role="region" aria-label={t.output}><code
				>{#each code as part, i (i)}{#if part.tone}<mark data-tone={part.tone}>{part.text}</mark
						>{:else}{part.text}{/if}{/each}</code
			></pre>
	</div>
	<div class="actions">
		<CopyButton
			class="primary"
			source={() => design.output.text}
			label={t.copy}
			done={t.copied}
			kind={design.format}
			disabled={!!design.blocked}
			bind:copied
			{onfail}
		/>
		<button class="text-button" onclick={download} disabled={!!design.blocked}>{t.download}</button>
		<CopyButton
			class="text-button"
			source={() => location.origin + location.pathname + design.hash}
			label={t.copyLink}
			done={t.linkCopied}
			kind="tautan"
			{onfail}
		/>
		<p class="sr-only" aria-live="polite">{copied ? t.copiedNote : ''}</p>
	</div>
</section>

<style>
	section {
		display: grid;
		gap: 8px;
		padding-block: 8px 20px;
	}

	.tabs {
		margin-inline: -10px;
	}

	/* Lima format harus muat berdampingan sampai layar 320px. */
	.tabs button {
		flex: 1;
		padding-inline: 4px;
	}

	.names {
		display: grid;
		gap: 8px;
		padding-top: 8px;
	}

	.token,
	.dark {
		display: flex;
		gap: 12px;
		align-items: center;
		justify-content: space-between;
	}

	.dark .check {
		white-space: nowrap;
	}

	.names .input {
		width: 160px;
	}

	.code {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}

	pre {
		position: relative;
		box-sizing: border-box;
		max-height: 220px;
		margin: 0;
		padding: 12px 14px;
		overflow: auto;
		border-radius: var(--radius);
		background: var(--color-surface);
		font: 0.8125rem / 1.55 var(--font-mono);
		overscroll-behavior: contain;
		scrollbar-width: thin;
		tab-size: 2;
		white-space: pre-wrap;
	}

	/* Angka lapisan terpilih memakai warna kontrolnya di pita nilai. */
	mark {
		padding: 1px 4px;
		border-radius: 4px;
		background: var(--tone);
		color: var(--on-tone);
		font-weight: 600;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
	}

	.actions :global(.primary) {
		flex: 1 0 100%;
	}

	/* Layar tegak: format dan tombol sebaris, lalu nama token di samping kodenya. */
	@media (width >= 768px) {
		section {
			grid-area: export;
			grid-template: 'tabs actions' auto 'token code' 76px;
			grid-template-columns: minmax(0, auto) minmax(min-content, 1fr);
			gap: 4px clamp(12px, 1.6vw, 24px);
			padding: 6px var(--gutter) 10px;
		}

		.form {
			display: contents;
		}

		.tabs {
			grid-area: tabs;
			overflow-x: auto;
			scrollbar-width: none;
		}

		.tabs button {
			flex: none;
			padding-inline: 10px;
		}

		.names {
			grid-area: token;
			gap: 4px;
			align-self: start;
			padding-top: 0;
		}

		.names .input {
			width: auto;
		}

		.token .input {
			flex: 1;
			width: 0;
		}

		/* Tinggi kotak kode ditentukan barisnya; isinya yang menggulir. */
		.code {
			grid-area: code;
			height: 0;
			min-height: 100%;
		}

		pre {
			flex: 1;
			min-height: 0;
			max-height: none;
			padding-block: 6px;
		}

		.actions {
			flex-wrap: nowrap;
			grid-area: actions;
			justify-content: flex-end;
		}

		.actions :global(.primary) {
			flex: none;
		}
	}

	/* Layar mendatar: satu baris, kodenya di antara pilihan format dan tombol. */
	@media (width >= 1024px) and (orientation: landscape) {
		section {
			grid-template: 'form code actions' auto / auto minmax(0, 1fr) auto;
			padding-top: 8px;
		}

		.form {
			display: block;
			grid-area: form;
		}

		.names {
			display: flex;
			gap: 12px;
			align-items: center;
			padding-top: 4px;
		}

		.token {
			flex: 1;
		}

		/* Cukup untuk nama bawaan; pilihan pemicu tema gelap ikut di baris ini. */
		.token .input {
			min-width: clamp(104px, 22vw - 121px, 176px);
		}

		.actions {
			display: grid;
			grid-template-columns: auto auto;
			align-content: start;
			justify-content: normal;
			justify-items: stretch;
		}

		.actions :global(.primary) {
			grid-column: 1 / -1;
		}
	}
</style>
