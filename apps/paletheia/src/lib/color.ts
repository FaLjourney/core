// Mesin warna Paletheia: konversi, harmoni, skala, kontras, simulasi.
// Matematika OKLCH mengikuti definisi Björn Ottosson (OKLab), ditulis sendiri
// agar tidak menambah dependensi; kebenarannya dikunci unit test.

export interface Rgb {
	r: number;
	g: number;
	b: number;
}

export interface Oklch {
	l: number;
	c: number;
	h: number;
}

export type Harmony =
	| 'analogous'
	| 'complementary'
	| 'split-complementary'
	| 'triadic'
	| 'tetradic'
	| 'square'
	| 'monochromatic'
	| 'shades';

export const HARMONIES: Harmony[] = [
	'analogous',
	'complementary',
	'split-complementary',
	'triadic',
	'tetradic',
	'square',
	'monochromatic',
	'shades'
];

export type CvdMode = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
export const CVD_MODES: CvdMode[] = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const wrapHue = (h: number) => ((h % 360) + 360) % 360;

export function parseHex(input: string): Rgb | null {
	const m = input.trim().replace(/^#/, '');
	if (/^[0-9a-fA-F]{3}$/.test(m)) {
		return {
			r: parseInt(m[0] + m[0], 16),
			g: parseInt(m[1] + m[1], 16),
			b: parseInt(m[2] + m[2], 16)
		};
	}
	if (/^[0-9a-fA-F]{6}$/.test(m)) {
		return {
			r: parseInt(m.slice(0, 2), 16),
			g: parseInt(m.slice(2, 4), 16),
			b: parseInt(m.slice(4, 6), 16)
		};
	}
	return null;
}

export function toHex({ r, g, b }: Rgb): string {
	const part = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
	return `#${part(r)}${part(g)}${part(b)}`;
}

export function normalizeHex(input: string): string | null {
	const rgb = parseHex(input);
	return rgb ? toHex(rgb) : null;
}

const srgbToLinear = (v: number) => {
	const x = v / 255;
	return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
};
const linearToSrgb = (x: number) =>
	255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.max(x, 0), 1 / 2.4) - 0.055);

export function toOklch({ r, g, b }: Rgb): Oklch {
	const R = srgbToLinear(r);
	const G = srgbToLinear(g);
	const B = srgbToLinear(b);
	const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
	const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
	const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	const c = Math.hypot(a, bb);
	const h = c < 0.0001 ? 0 : wrapHue((Math.atan2(bb, a) * 180) / Math.PI);
	return { l: L, c, h };
}

/** RGB linear mentah dari OKLCH; nilai di luar 0..1 berarti di luar gamut sRGB. */
function oklchToLinear({ l: L, c, h }: Oklch): [number, number, number] {
	const hr = (h * Math.PI) / 180;
	const a = c * Math.cos(hr);
	const b = c * Math.sin(hr);
	const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
	const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
	const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
}

export function inGamut(color: Oklch): boolean {
	return oklchToLinear(color).every((v) => v >= -0.001 && v <= 1.001);
}

/** Petakan ke sRGB: turunkan chroma sampai masuk gamut, lightness/hue tetap. */
export function fromOklch(color: Oklch): { rgb: Rgb; outOfGamut: boolean } {
	const target = { l: clamp(color.l, 0, 1), c: Math.max(0, color.c), h: wrapHue(color.h) };
	let { c } = target;
	const outOfGamut = !inGamut(target);
	if (outOfGamut) {
		let lo = 0;
		let hi = c;
		for (let i = 0; i < 24; i++) {
			const mid = (lo + hi) / 2;
			if (inGamut({ ...target, c: mid })) lo = mid;
			else hi = mid;
		}
		c = lo;
	}
	const [R, G, B] = oklchToLinear({ ...target, c });
	return {
		rgb: { r: linearToSrgb(R), g: linearToSrgb(G), b: linearToSrgb(B) },
		outOfGamut
	};
}

export const oklchToHex = (color: Oklch): string => toHex(fromOklch(color).rgb);

export function toHsl({ r, g, b }: Rgb): { h: number; s: number; l: number } {
	const R = r / 255;
	const G = g / 255;
	const B = b / 255;
	const max = Math.max(R, G, B);
	const min = Math.min(R, G, B);
	const l = (max + min) / 2;
	if (max === min) return { h: 0, s: 0, l: l * 100 };
	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h: number;
	if (max === R) h = ((G - B) / d + (G < B ? 6 : 0)) * 60;
	else if (max === G) h = ((B - R) / d + 2) * 60;
	else h = ((R - G) / d + 4) * 60;
	return { h, s: s * 100, l: l * 100 };
}

function hslToRgb(h: number, s: number, l: number): Rgb {
	const H = wrapHue(h) / 360;
	const S = clamp(s, 0, 100) / 100;
	const L = clamp(l, 0, 100) / 100;
	if (S === 0) return { r: L * 255, g: L * 255, b: L * 255 };
	const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
	const p = 2 * L - q;
	const channel = (t: number) => {
		let x = t;
		if (x < 0) x += 1;
		if (x > 1) x -= 1;
		if (x < 1 / 6) return p + (q - p) * 6 * x;
		if (x < 1 / 2) return q;
		if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
		return p;
	};
	return { r: channel(H + 1 / 3) * 255, g: channel(H) * 255, b: channel(H - 1 / 3) * 255 };
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

export function formatColor(hex: string, format: ColorFormat): string {
	const rgb = parseHex(hex);
	if (!rgb) return hex;
	if (format === 'hex') return toHex(rgb).toUpperCase();
	if (format === 'rgb')
		return `rgb(${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)})`;
	if (format === 'hsl') {
		const { h, s, l } = toHsl(rgb);
		return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
	}
	const o = toOklch(rgb);
	return `oklch(${o.l.toFixed(3)} ${o.c.toFixed(3)} ${o.h.toFixed(1)})`;
}

export interface ParsedColor {
	hex: string;
	outOfGamut: boolean;
}

/** Parse HEX / rgb() / hsl() / oklch() dari input pengguna. */
export function parseColorInput(input: string): ParsedColor | null {
	const text = input.trim();
	const hex = normalizeHex(text);
	if (hex) return { hex, outOfGamut: false };
	const nums = (re: RegExp) => {
		const m = text.match(re);
		return m ? m.slice(1).map(Number) : null;
	};
	let v = nums(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*\)$/i);
	if (v) {
		if (v.some((n) => n < 0 || n > 255)) return null;
		return { hex: toHex({ r: v[0], g: v[1], b: v[2] }), outOfGamut: false };
	}
	v = nums(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*\)$/i);
	if (v) {
		if (v[1] > 100 || v[2] > 100) return null;
		return { hex: toHex(hslToRgb(v[0], v[1], v[2])), outOfGamut: false };
	}
	v = nums(/^oklch\(\s*([\d.]+%?)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:deg)?\s*\)$/i);
	if (v) {
		const rawL = text.match(/^oklch\(\s*([\d.]+)(%?)/i);
		const l = rawL?.[2] === '%' ? v[0] / 100 : v[0];
		if (l < -0.001 || l > 1.001 || v[1] < 0 || v[1] > 0.5) return null;
		const { rgb, outOfGamut } = fromOklch({ l, c: v[1], h: v[2] });
		return { hex: toHex(rgb), outOfGamut };
	}
	return null;
}

const HUE_OFFSETS: Record<Harmony, number[]> = {
	analogous: [0, 30, -30, 60, -60, 15, -15, 45],
	complementary: [0, 180, 0, 180, 0, 180, 0, 180],
	'split-complementary': [0, 150, 210, 0, 150, 210, 0, 150],
	triadic: [0, 120, 240, 0, 120, 240, 0, 120],
	// Tetradik persegi panjang (dua pasangan komplementer), Persegi 90° merata
	// (keputusan Naufal 2026-12-26, harmoni ke-8).
	tetradic: [0, 60, 180, 240, 0, 60, 180, 240],
	square: [0, 90, 180, 270, 0, 90, 180, 270],
	monochromatic: [0, 0, 0, 0, 0, 0, 0, 0],
	shades: [0, 0, 0, 0, 0, 0, 0, 0]
};

// Pola lightness/chroma per posisi agar peran warna bervariasi, bukan datar.
const LIGHTNESS_PATTERN = [0, 0.14, -0.02, 0.42, -0.14, 0.1, -0.08, 0.28];
const CHROMA_PATTERN = [1, 0.85, 0.9, 0.65, 0.75, 1.05, 0.55, 0.45];

/**
 * Warna harmoni dari warna dasar. `jitter` (0..1, dari acak) menggeser
 * lightness/chroma warna turunan; warna dasar sendiri tidak berubah.
 */
export function generateHarmony(
	baseHex: string,
	harmony: Harmony,
	count: number,
	jitter = 0,
	rand: () => number = Math.random
): string[] {
	const base = toOklch(parseHex(baseHex) ?? { r: 37, g: 99, b: 235 });
	const offsets = HUE_OFFSETS[harmony];
	const result: string[] = [];
	for (let i = 0; i < count; i++) {
		if (i === 0) {
			result.push(toHex(parseHex(baseHex)!));
			continue;
		}
		const mono = harmony === 'monochromatic' || harmony === 'shades';
		const spread = mono
			? (i / Math.max(count - 1, 1) - 0.5) * (harmony === 'shades' ? 0.44 : 0.72)
			: LIGHTNESS_PATTERN[i];
		const l = clamp(base.l + spread + (jitter ? (rand() - 0.5) * 0.16 * jitter : 0), 0.18, 0.92);
		const c = Math.max(
			mono ? 0.01 : 0.05,
			base.c *
				(mono ? 1 - Math.abs(spread) * 0.55 : CHROMA_PATTERN[i]) *
				(jitter ? 0.8 + rand() * 0.45 * jitter : 1)
		);
		let hex = oklchToHex({ l, c, h: base.h + offsets[i] });
		// Hindari duplikat persis: geser lightness sampai berbeda.
		let guard = 0;
		while (result.includes(hex) && guard < 12) {
			guard++;
			hex = oklchToHex({ l: clamp(l + guard * 0.035, 0.05, 0.97), c, h: base.h + offsets[i] });
		}
		result.push(hex);
	}
	return result;
}

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const SCALE_LIGHTNESS = [0.97, 0.93, 0.87, 0.79, 0.69, 0.59, 0.5, 0.42, 0.34, 0.26, 0.18];

export interface ScaleStep {
	step: number;
	hex: string;
	isSource: boolean;
}

/** Skala 50–950: lightness teratur, chroma mereda di ujung agar tidak kusam/keluar gamut. */
export function scaleOf(hex: string): ScaleStep[] {
	const source = toOklch(parseHex(hex) ?? { r: 0, g: 0, b: 0 });
	let nearest = 0;
	SCALE_LIGHTNESS.forEach((l, i) => {
		if (Math.abs(l - source.l) < Math.abs(SCALE_LIGHTNESS[nearest] - source.l)) nearest = i;
	});
	return SCALE_STEPS.map((step, i) => {
		const l = SCALE_LIGHTNESS[i];
		const taper = 1 - Math.pow(Math.abs(l - 0.59) / 0.62, 2) * 0.72;
		return {
			step,
			hex: oklchToHex({ l, c: Math.max(0.004, source.c * taper), h: source.h }),
			isSource: i === nearest
		};
	});
}

function relativeLuminance(hex: string): number {
	const rgb = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
	return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
}

/** Rasio kontras WCAG 2.x. */
export function contrastRatio(a: string, b: string): number {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Jarak perseptual OKLab; < ~0.02 nyaris tak terbedakan. */
export function colorDistance(a: string, b: string): number {
	const oa = toOklch(parseHex(a) ?? { r: 0, g: 0, b: 0 });
	const ob = toOklch(parseHex(b) ?? { r: 0, g: 0, b: 0 });
	const ax = oa.c * Math.cos((oa.h * Math.PI) / 180);
	const ay = oa.c * Math.sin((oa.h * Math.PI) / 180);
	const bx = ob.c * Math.cos((ob.h * Math.PI) / 180);
	const by = ob.c * Math.sin((ob.h * Math.PI) / 180);
	return Math.hypot(oa.l - ob.l, ax - bx, ay - by);
}

export function similarPairs(colors: string[], threshold = 0.035): [number, number][] {
	const pairs: [number, number][] = [];
	for (let i = 0; i < colors.length; i++)
		for (let j = i + 1; j < colors.length; j++)
			if (colorDistance(colors[i], colors[j]) < threshold) pairs.push([i, j]);
	return pairs;
}

// Matriks simulasi Vienot/Brettel yang umum dipakai untuk pratinjau.
const CVD_MATRIX: Record<Exclude<CvdMode, 'achromatopsia'>, number[][]> = {
	protanopia: [
		[0.567, 0.433, 0],
		[0.558, 0.442, 0],
		[0, 0.242, 0.758]
	],
	deuteranopia: [
		[0.625, 0.375, 0],
		[0.7, 0.3, 0],
		[0, 0.3, 0.7]
	],
	tritanopia: [
		[0.95, 0.05, 0],
		[0, 0.433, 0.567],
		[0, 0.475, 0.525]
	]
};

export function simulateCvd(hex: string, mode: CvdMode): string {
	const rgb = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
	if (mode === 'achromatopsia') {
		const gray = Math.round(0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b);
		return toHex({ r: gray, g: gray, b: gray });
	}
	const m = CVD_MATRIX[mode];
	return toHex({
		r: m[0][0] * rgb.r + m[0][1] * rgb.g + m[0][2] * rgb.b,
		g: m[1][0] * rgb.r + m[1][1] * rgb.g + m[1][2] * rgb.b,
		b: m[2][0] * rgb.r + m[2][1] * rgb.g + m[2][2] * rgb.b
	});
}

/** Warna teks hitam/putih yang lebih terbaca di atas warna ini. */
export function readableOn(hex: string): '#000000' | '#ffffff' {
	return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#ffffff') ? '#000000' : '#ffffff';
}
