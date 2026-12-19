export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

/**
 * Token warna keluarga sembilan produk. Satu sumber kebenaran:
 * docs/design-system.md menjelaskan tabel ini, aplikasi tidak menulis
 * warna sendiri di luar token.
 */
export interface ColorTokens {
	background: string;
	surface: string;
	surfaceMuted: string;
	text: string;
	muted: string;
	border: string;
	borderStrong: string;
	accent: string;
	onAccent: string;
	danger: string;
	success: string;
	warning: string;
}

export const lightTokens: ColorTokens = {
	background: '#ffffff',
	surface: '#f5f5f5',
	surfaceMuted: '#fafafa',
	text: '#171717',
	muted: '#525252',
	border: '#e5e5e5',
	borderStrong: '#a3a3a3',
	accent: '#4f46e5',
	onAccent: '#ffffff',
	danger: '#b91c1c',
	success: '#15803d',
	warning: '#b45309'
};

export const darkTokens: ColorTokens = {
	background: '#0a0a0a',
	surface: '#171717',
	surfaceMuted: '#111111',
	text: '#fafafa',
	muted: '#a3a3a3',
	border: '#262626',
	borderStrong: '#525252',
	accent: '#818cf8',
	onAccent: '#171717',
	danger: '#f87171',
	success: '#4ade80',
	warning: '#fbbf24'
};

export const themes: Record<ResolvedTheme, ColorTokens> = {
	light: lightTokens,
	dark: darkTokens
};

/** Skala bersama dari docs/design-system.md §3–§4 dan §7. */
export const scale = {
	space: [4, 8, 12, 16, 24, 32, 48],
	radiusControl: '8px',
	radiusPanel: '12px',
	fontSans: "'Inter Variable', system-ui, sans-serif",
	fontMono: "'JetBrains Mono Variable', monospace",
	motionMs: 160
} as const;

export function isThemeMode(value: unknown): value is ThemeMode {
	return value === 'light' || value === 'dark' || value === 'system';
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
	return mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
}

/** CSS custom-property declarations, e.g. `--color-background: #ffffff;` per line. */
export function cssVariables(theme: ResolvedTheme | ColorTokens): string {
	const tokens = typeof theme === 'string' ? themes[theme] : theme;
	const colors = Object.entries(tokens).map(
		([name, value]) => `--color-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${value};`
	);
	return [
		...colors,
		`--radius-control: ${scale.radiusControl};`,
		`--radius-panel: ${scale.radiusPanel};`,
		`--font-sans: ${scale.fontSans};`,
		`--font-mono: ${scale.fontMono};`,
		`--motion-ms: ${scale.motionMs}ms;`
	].join('\n');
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
