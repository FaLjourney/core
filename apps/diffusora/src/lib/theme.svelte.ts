import { browser } from '$app/env';
import { MediaQuery } from 'svelte/reactivity';

type Theme = 'light' | 'dark';

const systemDark = new MediaQuery('(prefers-color-scheme: dark)');

// Pilihan tersimpan sudah dipasang skrip di app.html; null berarti ikut perangkat.
let choice = $state<Theme | null>(
	browser ? ((document.documentElement.dataset.theme as Theme) ?? null) : null
);

export const theme = {
	get dark() {
		return choice ? choice === 'dark' : systemDark.current;
	},
	choose(next: Theme) {
		choice = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem('theme-mode', next);
		} catch {
			// Penyimpanan diblokir: tema tetap berlaku sampai halaman ditutup.
		}
	}
};
