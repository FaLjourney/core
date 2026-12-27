export type ThemeMode = 'light' | 'dark';

// Kunci yang sama dipakai seluruh keluarga produk; app.html membacanya sebelum halaman digambar.
const STORAGE_KEY = 'theme-mode';

/** Pilihan manual yang tersimpan, atau null bila belum memilih (ikut perangkat). */
export function getStoredThemeMode(): ThemeMode | null {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		return value === 'light' || value === 'dark' ? value : null;
	} catch {
		return null;
	}
}

export function setStoredThemeMode(mode: ThemeMode): void {
	try {
		localStorage.setItem(STORAGE_KEY, mode);
	} catch {
		// Penyimpanan diblokir: tema tetap berganti selama halaman terbuka.
	}
}
