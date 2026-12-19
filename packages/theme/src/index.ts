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

/**
 * Warna ciri khas per produk, keputusan Naufal 20 Desember 2026: struktur,
 * token, dan komponen sama, aksen dan nuansa permukaan berbeda dari bahan
 * tiap produk. Hanya accent/onAccent/surface/surfaceMuted yang diganti;
 * teks di atas aksen ≥4.5:1 di kedua mode (diuji di index.test.ts).
 */
export type ProductName =
	| 'diffusora'
	| 'quadpix'
	| 'gradfold'
	| 'lygopix'
	| 'paletheia'
	| 'pattix'
	| 'glyphvox'
	| 'iconietta'
	| 'praximorph';

export type ProductAccent = Pick<ColorTokens, 'accent' | 'onAccent' | 'surface' | 'surfaceMuted'>;

export const productAccents: Record<ProductName, Record<ResolvedTheme, ProductAccent>> = {
	// Bayangan di atas permukaan: indigo senja, permukaan berembun ungu.
	diffusora: {
		light: { accent: '#4f46e5', onAccent: '#ffffff', surface: '#eef2ff', surfaceMuted: '#f5f7ff' },
		dark: { accent: '#818cf8', onAccent: '#171717', surface: '#1c1b2e', surfaceMuted: '#14131f' }
	},
	// Modul QR hitam-putih: aksen monokrom, permukaan netral murni.
	quadpix: {
		light: { accent: '#171717', onAccent: '#ffffff', surface: '#f5f5f5', surfaceMuted: '#fafafa' },
		dark: { accent: '#fafafa', onAccent: '#171717', surface: '#171717', surfaceMuted: '#111111' }
	},
	// Lipatan gradasi: magenta, permukaan berembun pink.
	gradfold: {
		light: { accent: '#a21caf', onAccent: '#ffffff', surface: '#fdf4ff', surfaceMuted: '#fefaff' },
		dark: { accent: '#e879f9', onAccent: '#171717', surface: '#2a142e', surfaceMuted: '#1d0f20' }
	},
	// Kompresi yang mengecilkan: hijau hemat, permukaan berembun hijau.
	lygopix: {
		light: { accent: '#15803d', onAccent: '#ffffff', surface: '#f0fdf4', surfaceMuted: '#f7fef9' },
		dark: { accent: '#4ade80', onAccent: '#171717', surface: '#12241a', surfaceMuted: '#0d1a12' }
	},
	// Palet warna: oranye pigmen, permukaan krem hangat.
	paletheia: {
		light: { accent: '#c2410c', onAccent: '#ffffff', surface: '#fff7ed', surfaceMuted: '#fffbf5' },
		dark: { accent: '#fb923c', onAccent: '#171717', surface: '#2a1a10', surfaceMuted: '#1e130b' }
	},
	// Ubin tekstil: burgundy kain, permukaan berembun mawar.
	pattix: {
		light: { accent: '#9f1239', onAccent: '#ffffff', surface: '#fff1f2', surfaceMuted: '#fff8f9' },
		dark: { accent: '#fb7185', onAccent: '#171717', surface: '#2b141b', surfaceMuted: '#1f0e13' }
	},
	// Tinta huruf: biru tinta, permukaan berembun biru kertas.
	glyphvox: {
		light: { accent: '#1d4ed8', onAccent: '#ffffff', surface: '#eff6ff', surfaceMuted: '#f7fbff' },
		dark: { accent: '#93c5fd', onAccent: '#171717', surface: '#141e30', surfaceMuted: '#0f1622' }
	},
	// Lencana ikon: kuning amber, permukaan berembun kuning.
	iconietta: {
		light: { accent: '#b45309', onAccent: '#ffffff', surface: '#fffbeb', surfaceMuted: '#fffdf5' },
		dark: { accent: '#fbbf24', onAccent: '#171717', surface: '#2a2110', surfaceMuted: '#1e180b' }
	},
	// Sistem untuk AI: teal sirkuit, permukaan berembun teal.
	praximorph: {
		light: { accent: '#0f766e', onAccent: '#ffffff', surface: '#f0fdfa', surfaceMuted: '#f7fefc' },
		dark: { accent: '#2dd4bf', onAccent: '#171717', surface: '#102622', surfaceMuted: '#0b1b18' }
	}
};

/** Token lengkap satu produk: dasar keluarga ditimpa aksen ciri khasnya. */
export function productTokens(product: ProductName, theme: ResolvedTheme): ColorTokens {
	return { ...themes[theme], ...productAccents[product][theme] };
}

/** Skala bersama dari docs/design-system.md §3–§4 dan §7. */
export const scale = {
	space: [4, 8, 12, 16, 24, 32, 48],
	radiusControl: '8px',
	radiusPanel: '12px',
	fontSans: "'Manrope Variable', system-ui, sans-serif",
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
