export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ColorTokens {
	background: string;
	surface: string;
	text: string;
	muted: string;
	border: string;
	accent: string;
}

export const lightTokens: ColorTokens = {
	background: '#ffffff',
	surface: '#f5f5f5',
	text: '#171717',
	muted: '#737373',
	border: '#e5e5e5',
	accent: '#2563eb'
};

export const darkTokens: ColorTokens = {
	background: '#0a0a0a',
	surface: '#171717',
	text: '#fafafa',
	muted: '#a3a3a3',
	border: '#262626',
	accent: '#60a5fa'
};

export const themes: Record<ResolvedTheme, ColorTokens> = {
	light: lightTokens,
	dark: darkTokens
};

export function isThemeMode(value: unknown): value is ThemeMode {
	return value === 'light' || value === 'dark' || value === 'system';
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
	return mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
}

/** CSS custom-property declarations, e.g. `--color-background: #ffffff;` per line. */
export function cssVariables(theme: ResolvedTheme | ColorTokens): string {
	const tokens = typeof theme === 'string' ? themes[theme] : theme;
	return Object.entries(tokens)
		.map(([name, value]) => `--color-${name}: ${value};`)
		.join('\n');
}

const STORAGE_KEY = 'theme-mode';

/** Stored manual choice, or null outside the browser / when unset or invalid. */
export function getStoredThemeMode(key: string = STORAGE_KEY): ThemeMode | null {
	if (typeof window === 'undefined') return null;
	try {
		const value = window.localStorage.getItem(key);
		return isThemeMode(value) ? value : null;
	} catch {
		return null;
	}
}

/** Persist the manual choice; no-op outside the browser. */
export function setStoredThemeMode(mode: ThemeMode, key: string = STORAGE_KEY): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(key, mode);
	} catch {
		// Storage unavailable (private mode, quota) — theme still applies for the session.
	}
}
