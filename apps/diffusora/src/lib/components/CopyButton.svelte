<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { track } from '../analytics';

	interface Props extends HTMLButtonAttributes {
		/** Dipanggil saat tombol ditekan supaya yang tersalin selalu keadaan terakhir. */
		source: () => string;
		label: string;
		done: string;
		/** Jenis ekspor untuk hitungan agregat. */
		kind: string;
		copied?: boolean;
		onfail: () => void;
	}

	let { source, label, done, kind, copied = $bindable(false), onfail, ...rest }: Props = $props();
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		clearTimeout(timer);
		try {
			await navigator.clipboard.writeText(source());
			copied = true;
			track(kind);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			copied = false;
			onfail();
		}
	}
</script>

<button {...rest} onclick={copy}>{copied ? done : label}</button>
