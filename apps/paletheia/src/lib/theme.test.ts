import { afterEach, expect, it, vi } from 'vitest';
import { getStoredThemeMode, setStoredThemeMode } from './theme';

afterEach(() => vi.unstubAllGlobals());

it('menyimpan pilihan tema dan menolak nilai asing', () => {
	const data = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => data.set(key, value)
	});
	expect(getStoredThemeMode()).toBeNull();
	setStoredThemeMode('dark');
	expect(getStoredThemeMode()).toBe('dark');
	data.set('theme-mode', 'system');
	expect(getStoredThemeMode()).toBeNull();
});

it('tetap jalan saat penyimpanan diblokir', () => {
	vi.stubGlobal('localStorage', {
		getItem: () => {
			throw new Error('diblokir');
		},
		setItem: () => {
			throw new Error('diblokir');
		}
	});
	expect(getStoredThemeMode()).toBeNull();
	expect(() => setStoredThemeMode('light')).not.toThrow();
});
