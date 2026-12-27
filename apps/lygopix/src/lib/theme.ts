export type ThemeMode = 'light' | 'dark';

const KEY = 'theme-mode';

/** Pilihan manual yang tersimpan, atau null kalau tema mengikuti perangkat. */
export function storedTheme(): ThemeMode | null {
	try {
		const value = localStorage.getItem(KEY);
		return value === 'light' || value === 'dark' ? value : null;
	} catch {
		return null;
	}
}

export function storeTheme(mode: ThemeMode): void {
	try {
		localStorage.setItem(KEY, mode);
	} catch {
		// Penyimpanan ditolak: tema tetap berlaku untuk sesi ini.
	}
}
