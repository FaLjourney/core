export type GradientType = 'linear' | 'radial' | 'conic';
export type ColorSpace = 'oklch' | 'srgb';
export type HueMethod = 'shorter' | 'longer' | 'increasing' | 'decreasing';

export interface Stop {
	color: string;
	position: number;
	opacity: number;
	locked?: boolean;
}

export interface GradientState {
	type: GradientType;
	angle: number;
	centerX: number;
	centerY: number;
	shape: 'circle' | 'ellipse';
	radialSize?: 'closest-side' | 'farthest-side' | 'closest-corner' | 'farthest-corner';
	space: ColorSpace;
	hue: HueMethod;
	stops: Stop[];
}

export interface Preset {
	id: string;
	name: { id: string; en: string };
	source: 'valchora' | 'gradfold';
	stops: Stop[];
}

export const defaultGradient: GradientState = {
	type: 'linear',
	angle: 135,
	centerX: 50,
	centerY: 50,
	shape: 'ellipse',
	space: 'oklch',
	hue: 'shorter',
	stops: [
		{ color: '#3b0764', position: 0, opacity: 100 },
		{ color: '#a21caf', position: 42, opacity: 100 },
		{ color: '#fb7185', position: 74, opacity: 100 },
		{ color: '#fbbf24', position: 100, opacity: 100 }
	]
};

function stopCss(stop: Stop): string {
	const alpha = stop.opacity / 100;
	const hex = stop.color.replace('#', '');
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	const color = alpha >= 1 ? stop.color : `rgb(${r} ${g} ${b} / ${alpha})`;
	return `${color} ${stop.position}%`;
}

/** CSS gradient value, e.g. `linear-gradient(135deg in oklch, #a21caf 0%, ...)`. */
export function gradientCss(state: GradientState): string {
	const stops = [...state.stops]
		.sort((a, b) => a.position - b.position)
		.map(stopCss)
		.join(', ');
	const interpolation = state.space === 'oklch' ? ` in oklch ${state.hue} hue` : '';
	if (state.type === 'radial') {
		return `radial-gradient(${state.shape} ${state.radialSize ?? 'farthest-corner'} at ${state.centerX}% ${state.centerY}%${interpolation}, ${stops})`;
	}
	if (state.type === 'conic') {
		return `conic-gradient(from ${state.angle}deg at ${state.centerX}% ${state.centerY}%${interpolation}, ${stops})`;
	}
	return `linear-gradient(${state.angle}deg${interpolation}, ${stops})`;
}

/** Rail preview is always horizontal so stop positions read left to right. */
export function railCss(stops: Stop[], space: ColorSpace, hue: HueMethod): string {
	const sorted = [...stops]
		.sort((a, b) => a.position - b.position)
		.map(stopCss)
		.join(', ');
	const interpolation = space === 'oklch' ? ` in oklch ${hue} hue` : '';
	return `linear-gradient(90deg${interpolation}, ${sorted})`;
}

function luminance(hex: string): number {
	const channels = [0, 2, 4].map((i) => {
		const v = parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255;
		return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function mixHex(a: string, b: string): string {
	const ch = (hex: string, i: number) => parseInt(hex.replace('#', '').slice(i, i + 2), 16);
	return (
		'#' +
		[0, 2, 4]
			.map((i) =>
				Math.round((ch(a, i) + ch(b, i)) / 2)
					.toString(16)
					.padStart(2, '0')
			)
			.join('')
	);
}

/**
 * Lowest contrast of white and of black text, sampled at visible stop
 * colours and the midpoints between them (interpolated colours can be
 * worse than either stop).
 */
export function textContrast(stops: Stop[]): { white: number; black: number } {
	const visible = [...stops].filter((s) => s.opacity > 0).sort((a, b) => a.position - b.position);
	const samples = visible.flatMap((s, i) =>
		i + 1 < visible.length ? [s.color, mixHex(s.color, visible[i + 1].color)] : [s.color]
	);
	if (!samples.length) return { white: 21, black: 21 };
	const ratios = samples.map((color) => {
		const l = luminance(color);
		return { white: 1.05 / (l + 0.05), black: (l + 0.05) / 0.05 };
	});
	return {
		white: Math.min(...ratios.map((r) => r.white)),
		black: Math.min(...ratios.map((r) => r.black))
	};
}

/** Deterministic random stops from a seed (mulberry32), hue-led so results stay usable. */
export function randomStops(seed: number): Stop[] {
	let a = seed >>> 0;
	const next = () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const baseHue = Math.floor(next() * 360);
	const count = 3 + Math.floor(next() * 2);
	return Array.from({ length: count }, (_, i) => {
		const hue = (baseHue + i * (40 + next() * 70)) % 360;
		const light = 32 + next() * 38;
		return {
			color: hslToHex(hue, 65 + next() * 30, light),
			position: Math.round((i / (count - 1)) * 100),
			opacity: 100
		};
	});
}

function hslToHex(h: number, s: number, l: number): string {
	const sn = s / 100;
	const ln = l / 100;
	const k = (n: number) => (n + h / 30) % 12;
	const a = sn * Math.min(ln, 1 - ln);
	const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
	return (
		'#' +
		[f(0), f(8), f(4)]
			.map((v) =>
				Math.round(v * 255)
					.toString(16)
					.padStart(2, '0')
			)
			.join('')
	);
}

/**
 * 48 preset katalog: 36 dari palet Valchora (tiga warna pilihan tiap palet,
 * atas izin Naufal memakai produk Valchora di luar wallpaper) dan 12 preset
 * fungsional Gradfold. Memilih preset hanya mengganti titik awal; semua nilai
 * sesudahnya dapat diubah penuh.
 */
export const presets: Preset[] = [
	{
		id: 'senja',
		name: { id: 'Senja', en: 'Dusk' },
		source: 'valchora',
		stops: [
			{ color: '#ff6b6b', position: 0, opacity: 100 },
			{ color: '#5b2be0', position: 50, opacity: 100 },
			{ color: '#ffc94a', position: 100, opacity: 100 }
		]
	},
	{
		id: 'laut',
		name: { id: 'Laut', en: 'Sea' },
		source: 'valchora',
		stops: [
			{ color: '#009b97', position: 0, opacity: 100 },
			{ color: '#005890', position: 50, opacity: 100 },
			{ color: '#19315e', position: 100, opacity: 100 }
		]
	},
	{
		id: 'hutan',
		name: { id: 'Hutan', en: 'Forest' },
		source: 'valchora',
		stops: [
			{ color: '#a3b18a', position: 0, opacity: 100 },
			{ color: '#3a5a40', position: 50, opacity: 100 },
			{ color: '#dad7cd', position: 100, opacity: 100 }
		]
	},
	{
		id: 'gurun',
		name: { id: 'Gurun', en: 'Desert' },
		source: 'valchora',
		stops: [
			{ color: '#e9c46a', position: 0, opacity: 100 },
			{ color: '#e76f51', position: 50, opacity: 100 },
			{ color: '#6f4518', position: 100, opacity: 100 }
		]
	},
	{
		id: 'lavender',
		name: { id: 'Lavender', en: 'Lavender' },
		source: 'valchora',
		stops: [
			{ color: '#cdb4db', position: 0, opacity: 100 },
			{ color: '#ffafcc', position: 50, opacity: 100 },
			{ color: '#a2d2ff', position: 100, opacity: 100 }
		]
	},
	{
		id: 'arang',
		name: { id: 'Arang', en: 'Charcoal' },
		source: 'valchora',
		stops: [
			{ color: '#f8f9fa', position: 0, opacity: 100 },
			{ color: '#6c757d', position: 50, opacity: 100 },
			{ color: '#212529', position: 100, opacity: 100 }
		]
	},
	{
		id: 'koral',
		name: { id: 'Koral', en: 'Coral' },
		source: 'valchora',
		stops: [
			{ color: '#ffb5a7', position: 0, opacity: 100 },
			{ color: '#f8edeb', position: 50, opacity: 100 },
			{ color: '#fec89a', position: 100, opacity: 100 }
		]
	},
	{
		id: 'tinta',
		name: { id: 'Tinta', en: 'Ink' },
		source: 'valchora',
		stops: [
			{ color: '#14213d', position: 0, opacity: 100 },
			{ color: '#457b9d', position: 50, opacity: 100 },
			{ color: '#f1faee', position: 100, opacity: 100 }
		]
	},
	{
		id: 'anggur',
		name: { id: 'Anggur', en: 'Grape' },
		source: 'valchora',
		stops: [
			{ color: '#5a189a', position: 0, opacity: 100 },
			{ color: '#9d4edd', position: 50, opacity: 100 },
			{ color: '#e0aaff', position: 100, opacity: 100 }
		]
	},
	{
		id: 'matcha',
		name: { id: 'Matcha', en: 'Matcha' },
		source: 'valchora',
		stops: [
			{ color: '#606c38', position: 0, opacity: 100 },
			{ color: '#dda15e', position: 50, opacity: 100 },
			{ color: '#fefae0', position: 100, opacity: 100 }
		]
	},
	{
		id: 'permen',
		name: { id: 'Permen', en: 'Candy' },
		source: 'valchora',
		stops: [
			{ color: '#ff70a6', position: 0, opacity: 100 },
			{ color: '#ffd670', position: 50, opacity: 100 },
			{ color: '#70d6ff', position: 100, opacity: 100 }
		]
	},
	{
		id: 'batu',
		name: { id: 'Batu', en: 'Stone' },
		source: 'valchora',
		stops: [
			{ color: '#8d99ae', position: 0, opacity: 100 },
			{ color: '#edf2f4', position: 50, opacity: 100 },
			{ color: '#d90429', position: 100, opacity: 100 }
		]
	},
	{
		id: 'fajar',
		name: { id: 'Fajar', en: 'Dawn' },
		source: 'valchora',
		stops: [
			{ color: '#e5989b', position: 0, opacity: 100 },
			{ color: '#ffcdb2', position: 50, opacity: 100 },
			{ color: '#6d6875', position: 100, opacity: 100 }
		]
	},
	{
		id: 'tropis',
		name: { id: 'Tropis', en: 'Tropical' },
		source: 'valchora',
		stops: [
			{ color: '#06d6a0', position: 0, opacity: 100 },
			{ color: '#ffd166', position: 50, opacity: 100 },
			{ color: '#073b4c', position: 100, opacity: 100 }
		]
	},
	{
		id: 'sakura',
		name: { id: 'Sakura', en: 'Sakura' },
		source: 'valchora',
		stops: [
			{ color: '#fb6f92', position: 0, opacity: 100 },
			{ color: '#ffc2d1', position: 50, opacity: 100 },
			{ color: '#590d22', position: 100, opacity: 100 }
		]
	},
	{
		id: 'mawar',
		name: { id: 'Mawar', en: 'Rose' },
		source: 'valchora',
		stops: [
			{ color: '#641220', position: 0, opacity: 100 },
			{ color: '#a11d33', position: 50, opacity: 100 },
			{ color: '#e01e37', position: 100, opacity: 100 }
		]
	},
	{
		id: 'safir',
		name: { id: 'Safir', en: 'Sapphire' },
		source: 'valchora',
		stops: [
			{ color: '#03045e', position: 0, opacity: 100 },
			{ color: '#00b4d8', position: 50, opacity: 100 },
			{ color: '#caf0f8', position: 100, opacity: 100 }
		]
	},
	{
		id: 'danau',
		name: { id: 'Danau', en: 'Lake' },
		source: 'valchora',
		stops: [
			{ color: '#22577a', position: 0, opacity: 100 },
			{ color: '#57cc99', position: 50, opacity: 100 },
			{ color: '#c7f9cc', position: 100, opacity: 100 }
		]
	},
	{
		id: 'bambu',
		name: { id: 'Bambu', en: 'Bamboo' },
		source: 'valchora',
		stops: [
			{ color: '#386641', position: 0, opacity: 100 },
			{ color: '#a7c957', position: 50, opacity: 100 },
			{ color: '#bc4749', position: 100, opacity: 100 }
		]
	},
	{
		id: 'rempah',
		name: { id: 'Rempah', en: 'Spice' },
		source: 'valchora',
		stops: [
			{ color: '#9b2226', position: 0, opacity: 100 },
			{ color: '#bb3e03', position: 50, opacity: 100 },
			{ color: '#ee9b00', position: 100, opacity: 100 }
		]
	},
	{
		id: 'madu',
		name: { id: 'Madu', en: 'Honey' },
		source: 'valchora',
		stops: [
			{ color: '#ff4800', position: 0, opacity: 100 },
			{ color: '#ff8500', position: 50, opacity: 100 },
			{ color: '#ffbf69', position: 100, opacity: 100 }
		]
	},
	{
		id: 'mangga',
		name: { id: 'Mangga', en: 'Mango' },
		source: 'valchora',
		stops: [
			{ color: '#ffbe0b', position: 0, opacity: 100 },
			{ color: '#ff006e', position: 50, opacity: 100 },
			{ color: '#3a86ff', position: 100, opacity: 100 }
		]
	},
	{
		id: 'bara',
		name: { id: 'Bara', en: 'Ember' },
		source: 'valchora',
		stops: [
			{ color: '#370617', position: 0, opacity: 100 },
			{ color: '#9d0208', position: 50, opacity: 100 },
			{ color: '#faa307', position: 100, opacity: 100 }
		]
	},
	{
		id: 'anggrek',
		name: { id: 'Anggrek', en: 'Orchid' },
		source: 'valchora',
		stops: [
			{ color: '#7400b8', position: 0, opacity: 100 },
			{ color: '#5e60ce', position: 50, opacity: 100 },
			{ color: '#4ea8de', position: 100, opacity: 100 }
		]
	},
	{
		id: 'aurora',
		name: { id: 'Aurora', en: 'Aurora' },
		source: 'valchora',
		stops: [
			{ color: '#10002b', position: 0, opacity: 100 },
			{ color: '#0096c7', position: 50, opacity: 100 },
			{ color: '#ff5d8f', position: 100, opacity: 100 }
		]
	},
	{
		id: 'galaksi',
		name: { id: 'Galaksi', en: 'Galaxy' },
		source: 'valchora',
		stops: [
			{ color: '#0d0221', position: 0, opacity: 100 },
			{ color: '#451e3e', position: 50, opacity: 100 },
			{ color: '#ff3860', position: 100, opacity: 100 }
		]
	},
	{
		id: 'neon',
		name: { id: 'Neon', en: 'Neon' },
		source: 'valchora',
		stops: [
			{ color: '#00f5d4', position: 0, opacity: 100 },
			{ color: '#9b5de5', position: 50, opacity: 100 },
			{ color: '#fee440', position: 100, opacity: 100 }
		]
	},
	{
		id: 'retro',
		name: { id: 'Retro', en: 'Retro' },
		source: 'valchora',
		stops: [
			{ color: '#e07a5f', position: 0, opacity: 100 },
			{ color: '#81b29a', position: 50, opacity: 100 },
			{ color: '#f4f1de', position: 100, opacity: 100 }
		]
	},
	{
		id: 'kabut',
		name: { id: 'Kabut', en: 'Mist' },
		source: 'valchora',
		stops: [
			{ color: '#8e9aaf', position: 0, opacity: 100 },
			{ color: '#efd3d7', position: 50, opacity: 100 },
			{ color: '#5e6472', position: 100, opacity: 100 }
		]
	},
	{
		id: 'terakota',
		name: { id: 'Terakota', en: 'Terracotta' },
		source: 'valchora',
		stops: [
			{ color: '#cb997e', position: 0, opacity: 100 },
			{ color: '#b7b7a4', position: 50, opacity: 100 },
			{ color: '#6b705c', position: 100, opacity: 100 }
		]
	},
	{
		id: 'kopi',
		name: { id: 'Kopi', en: 'Coffee' },
		source: 'valchora',
		stops: [
			{ color: '#582f0e', position: 0, opacity: 100 },
			{ color: '#936639', position: 50, opacity: 100 },
			{ color: '#ede0d4', position: 100, opacity: 100 }
		]
	},
	{
		id: 'denim',
		name: { id: 'Denim', en: 'Denim' },
		source: 'valchora',
		stops: [
			{ color: '#0d1b2a', position: 0, opacity: 100 },
			{ color: '#415a77', position: 50, opacity: 100 },
			{ color: '#e0e1dd', position: 100, opacity: 100 }
		]
	},
	{
		id: 'batik',
		name: { id: 'Batik', en: 'Batik' },
		source: 'valchora',
		stops: [
			{ color: '#3d2b1f', position: 0, opacity: 100 },
			{ color: '#a9714b', position: 50, opacity: 100 },
			{ color: '#f1e3c6', position: 100, opacity: 100 }
		]
	},
	{
		id: 'keramik',
		name: { id: 'Keramik', en: 'Ceramic' },
		source: 'valchora',
		stops: [
			{ color: '#003049', position: 0, opacity: 100 },
			{ color: '#f77f00', position: 50, opacity: 100 },
			{ color: '#eae2b7', position: 100, opacity: 100 }
		]
	},
	{
		id: 'pasir',
		name: { id: 'Pasir', en: 'Sand' },
		source: 'valchora',
		stops: [
			{ color: '#e8d5b5', position: 0, opacity: 100 },
			{ color: '#c19a6b', position: 50, opacity: 100 },
			{ color: '#5e503f', position: 100, opacity: 100 }
		]
	},
	{
		id: 'zamrud',
		name: { id: 'Zamrud', en: 'Emerald' },
		source: 'valchora',
		stops: [
			{ color: '#004b23', position: 0, opacity: 100 },
			{ color: '#007200', position: 50, opacity: 100 },
			{ color: '#38b000', position: 100, opacity: 100 }
		]
	},
	{
		id: 'lipatan-magenta',
		name: { id: 'Lipatan Magenta', en: 'Magenta Fold' },
		source: 'gradfold',
		stops: [
			{ color: '#3b0764', position: 0, opacity: 100 },
			{ color: '#a21caf', position: 42, opacity: 100 },
			{ color: '#fb7185', position: 74, opacity: 100 },
			{ color: '#fbbf24', position: 100, opacity: 100 }
		]
	},
	{
		id: 'putih-abu',
		name: { id: 'Putih Abu', en: 'White Grey' },
		source: 'gradfold',
		stops: [
			{ color: '#ffffff', position: 0, opacity: 100 },
			{ color: '#e5e5e5', position: 100, opacity: 100 }
		]
	},
	{
		id: 'hitam-arang',
		name: { id: 'Hitam Arang', en: 'Charcoal Black' },
		source: 'gradfold',
		stops: [
			{ color: '#404040', position: 0, opacity: 100 },
			{ color: '#0a0a0a', position: 100, opacity: 100 }
		]
	},
	{
		id: 'biru-tombol',
		name: { id: 'Biru Tombol', en: 'Button Blue' },
		source: 'gradfold',
		stops: [
			{ color: '#2563eb', position: 0, opacity: 100 },
			{ color: '#1d4ed8', position: 100, opacity: 100 }
		]
	},
	{
		id: 'hijau-segar',
		name: { id: 'Hijau Segar', en: 'Fresh Green' },
		source: 'gradfold',
		stops: [
			{ color: '#22c55e', position: 0, opacity: 100 },
			{ color: '#15803d', position: 100, opacity: 100 }
		]
	},
	{
		id: 'jingga-matahari',
		name: { id: 'Jingga Matahari', en: 'Sun Orange' },
		source: 'gradfold',
		stops: [
			{ color: '#fbbf24', position: 0, opacity: 100 },
			{ color: '#ea580c', position: 100, opacity: 100 }
		]
	},
	{
		id: 'merah-muda-lembut',
		name: { id: 'Merah Muda Lembut', en: 'Soft Pink' },
		source: 'gradfold',
		stops: [
			{ color: '#fdf2f8', position: 0, opacity: 100 },
			{ color: '#f9a8d4', position: 100, opacity: 100 }
		]
	},
	{
		id: 'teal-dalam',
		name: { id: 'Teal Dalam', en: 'Deep Teal' },
		source: 'gradfold',
		stops: [
			{ color: '#134e4a', position: 0, opacity: 100 },
			{ color: '#2dd4bf', position: 100, opacity: 100 }
		]
	},
	{
		id: 'emas',
		name: { id: 'Emas', en: 'Gold' },
		source: 'gradfold',
		stops: [
			{ color: '#fef3c7', position: 0, opacity: 100 },
			{ color: '#d97706', position: 55, opacity: 100 },
			{ color: '#92400e', position: 100, opacity: 100 }
		]
	},
	{
		id: 'perak',
		name: { id: 'Perak', en: 'Silver' },
		source: 'gradfold',
		stops: [
			{ color: '#f8fafc', position: 0, opacity: 100 },
			{ color: '#94a3b8', position: 55, opacity: 100 },
			{ color: '#475569', position: 100, opacity: 100 }
		]
	},
	{
		id: 'langit',
		name: { id: 'Langit', en: 'Sky' },
		source: 'gradfold',
		stops: [
			{ color: '#7dd3fc', position: 0, opacity: 100 },
			{ color: '#e0f2fe', position: 100, opacity: 100 }
		]
	},
	{
		id: 'tanah',
		name: { id: 'Tanah', en: 'Earth' },
		source: 'gradfold',
		stops: [
			{ color: '#78350f', position: 0, opacity: 100 },
			{ color: '#b45309', position: 55, opacity: 100 },
			{ color: '#fde68a', position: 100, opacity: 100 }
		]
	}
];

/** State ke hash URL berversi: #g=<base64url JSON {v:1,...}>. */
export function encodeState(state: GradientState): string {
	const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, ...state }));
	let binary = '';
	for (const b of bytes) binary += String.fromCharCode(b);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function isStop(value: unknown): value is Stop {
	if (typeof value !== 'object' || value === null) return false;
	const s = value as Record<string, unknown>;
	return (
		typeof s.color === 'string' &&
		/^#[0-9a-f]{6}$/i.test(s.color) &&
		typeof s.position === 'number' &&
		Number.isFinite(s.position) &&
		typeof s.opacity === 'number' &&
		Number.isFinite(s.opacity)
	);
}

function inRange(value: unknown, min: number, max: number): value is number {
	return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

/**
 * Validasi state utuh tanpa mengubah nilai diam-diam: nilai di luar
 * rentang atau enum tidak dikenal membuat seluruh state ditolak.
 * Medan radialSize boleh absen (tautan lama), sisanya wajib ada.
 */
export function validateState(parsed: Record<string, unknown>): GradientState | null {
	if (!['linear', 'radial', 'conic'].includes(parsed.type as string)) return null;
	if (!inRange(parsed.angle, 0, 360)) return null;
	if (!inRange(parsed.centerX, -50, 150) || !inRange(parsed.centerY, -50, 150)) return null;
	if (parsed.shape !== 'circle' && parsed.shape !== 'ellipse') return null;
	if (parsed.space !== 'oklch' && parsed.space !== 'srgb') return null;
	if (!['shorter', 'longer', 'increasing', 'decreasing'].includes(parsed.hue as string))
		return null;
	if (
		parsed.radialSize !== undefined &&
		!['closest-side', 'farthest-side', 'closest-corner', 'farthest-corner'].includes(
			parsed.radialSize as string
		)
	)
		return null;
	if (!Array.isArray(parsed.stops) || parsed.stops.length < 2 || parsed.stops.length > 12)
		return null;
	if (
		!parsed.stops.every(
			(stop) => isStop(stop) && inRange(stop.position, 0, 100) && inRange(stop.opacity, 0, 100)
		)
	)
		return null;
	return {
		type: parsed.type as GradientType,
		angle: parsed.angle,
		centerX: parsed.centerX,
		centerY: parsed.centerY,
		shape: parsed.shape,
		...(parsed.radialSize ? { radialSize: parsed.radialSize as GradientState['radialSize'] } : {}),
		space: parsed.space,
		hue: parsed.hue as HueMethod,
		stops: (parsed.stops as Stop[]).map((stop) => ({
			color: stop.color.toLowerCase(),
			position: stop.position,
			opacity: stop.opacity,
			...((stop as { locked?: unknown }).locked ? { locked: true } : {})
		}))
	};
}

/** Validasi semua-atau-tidak-sama-sekali; null bila rusak atau versi tidak dikenal. */
export function decodeState(encoded: string): GradientState | null {
	try {
		const base64 = encoded.replace(/=+$/, '').replaceAll('-', '+').replaceAll('_', '/');
		const binary = atob(base64);
		const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
		const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
		if (parsed.v !== 1) return null;
		return validateState(parsed);
	} catch {
		return null;
	}
}

/** Token DTCG JSON 2025.10: stop gradient dengan objek warna sRGB. */
export function dtcgToken(state: GradientState, name = 'gradient'): string {
	const components = (hex: string) =>
		[0, 2, 4].map((i) => Math.round((parseInt(hex.slice(1 + i, 3 + i), 16) / 255) * 1000) / 1000);
	return JSON.stringify(
		{
			[name]: {
				$type: 'gradient',
				$value: [...state.stops]
					.sort((a, b) => a.position - b.position)
					.map((stop) => ({
						color: {
							colorSpace: 'srgb',
							components: components(stop.color),
							alpha: stop.opacity / 100,
							hex: stop.color
						},
						position: stop.position / 100
					})),
				$extensions: {
					'gradfold.css': gradientCss(state),
					'gradfold.type': state.type,
					'gradfold.angle': state.angle,
					'gradfold.centerX': state.centerX,
					'gradfold.centerY': state.centerY,
					'gradfold.shape': state.shape,
					'gradfold.radialSize': state.radialSize ?? 'farthest-corner',
					'gradfold.colorSpace': state.space,
					'gradfold.hue': state.hue
				}
			}
		},
		null,
		2
	);
}

export function cssVariablesExport(state: GradientState, name = 'gradient'): string {
	return `:root {\n\t--${name}: ${gradientCss(state)};\n}`;
}

export function tailwindExport(state: GradientState, name = 'gradient'): string {
	return `@theme {\n\t--background-image-${name}: ${gradientCss(state)};\n}`;
}

const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i;

function hexOf(value: unknown): string | null {
	if (typeof value === 'string' && HEX.test(value.trim())) {
		const v = value.trim().toLowerCase().replace('#', '');
		const full = v.length === 3 ? [...v].map((c) => c + c).join('') : v;
		return `#${full}`;
	}
	if (typeof value === 'object' && value !== null) {
		const o = value as Record<string, unknown>;
		return hexOf(o.hex ?? o.color ?? o.$value ?? o.value);
	}
	return null;
}

/**
 * Impor berkas JSON Gradfold sendiri ({version: 1, gradient}) sebagai
 * state utuh. Null bila bentuknya bukan itu atau state tidak valid.
 */
export function parseGradientImport(text: string): GradientState | null {
	try {
		const parsed = JSON.parse(text) as Record<string, unknown>;
		if (parsed.version !== 1 || typeof parsed.gradient !== 'object' || parsed.gradient === null)
			return null;
		return validateState(parsed.gradient as Record<string, unknown>);
	} catch {
		return null;
	}
}

/**
 * Impor palet JSON (Paletheia dan bentuk umum lain): {colors:[...]},
 * {stops:[...]}, larik hex, atau token DTCG berisi nilai warna.
 * Warna duplikat dipertahankan (hard stop sah). Lebih dari 12 warna
 * atau stop di luar rentang ditolak utuh, tidak dipotong diam-diam.
 */
export function parsePaletteImport(text: string): Stop[] | null {
	try {
		const parsed: unknown = JSON.parse(text);
		const colors: string[] = [];
		const collect = (value: unknown) => {
			const hex = hexOf(value);
			if (hex) colors.push(hex);
			else if (Array.isArray(value)) value.forEach(collect);
			else if (typeof value === 'object' && value !== null) Object.values(value).forEach(collect);
		};
		if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
			const o = parsed as Record<string, unknown>;
			if (Array.isArray(o.stops)) {
				if (o.stops.length < 2 || o.stops.length > 12) return null;
				if (
					!o.stops.every(
						(stop) =>
							isStop(stop) && inRange(stop.position, 0, 100) && inRange(stop.opacity, 0, 100)
					)
				)
					return null;
				return (o.stops as Stop[]).map((stop) => ({
					color: stop.color.toLowerCase(),
					position: stop.position,
					opacity: stop.opacity
				}));
			}
			const list =
				Array.isArray(o.colors) && o.colors.length
					? o.colors
					: Array.isArray(o.palette) && o.palette.length
						? o.palette
						: parsed;
			collect(list);
		} else {
			collect(parsed);
		}
		if (colors.length < 2 || colors.length > 12) return null;
		return colors.map((color, i) => ({
			color,
			position: Math.round((i / (colors.length - 1)) * 100),
			opacity: 100
		}));
	} catch {
		return null;
	}
}

/**
 * Baca warna dari teks hex, rgb(), hsl(), atau oklch() dan ubah ke hex.
 * outOfGamut true bila warna oklch berada di luar gamut sRGB dan
 * hasilnya dipangkas ke warna terdekat yang dapat ditampilkan.
 */
export function colorToHex(input: string): { hex: string; outOfGamut: boolean } | null {
	const text = input.trim().toLowerCase();
	const hex = hexOf(text);
	if (hex) return { hex, outOfGamut: false };
	const nums = (body: string) =>
		body
			.replaceAll('/', ' ')
			.split(/[\s,]+/)
			.filter(Boolean)
			.map((part) => parseFloat(part));
	const toHex = (rgb: number[]) =>
		'#' +
		rgb
			.map((v) =>
				Math.round(Math.min(1, Math.max(0, v)) * 255)
					.toString(16)
					.padStart(2, '0')
			)
			.join('');
	let match = text.match(/^rgba?\((.+)\)$/);
	if (match) {
		const [r, g, b] = nums(match[1]);
		if ([r, g, b].some((v) => !Number.isFinite(v) || v < 0 || v > 255)) return null;
		return { hex: toHex([r / 255, g / 255, b / 255]), outOfGamut: false };
	}
	match = text.match(/^hsla?\((.+)\)$/);
	if (match) {
		const [h, sPercent, lPercent] = nums(match[1]);
		if (![h, sPercent, lPercent].every(Number.isFinite)) return null;
		return { hex: hslToHex(((h % 360) + 360) % 360, sPercent, lPercent), outOfGamut: false };
	}
	match = text.match(/^oklch\((.+)\)$/);
	if (match) {
		const parts = match[1]
			.replaceAll('/', ' ')
			.split(/[\s,]+/)
			.filter(Boolean);
		if (parts.length < 3) return null;
		const lightness = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
		const chroma = parseFloat(parts[1]);
		const hue = parseFloat(parts[2]);
		if (![lightness, chroma, hue].every(Number.isFinite)) return null;
		// OKLCH -> OKLab -> linear sRGB (matriks Björn Ottosson).
		const a = chroma * Math.cos((hue * Math.PI) / 180);
		const b = chroma * Math.sin((hue * Math.PI) / 180);
		const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
		const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
		const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
		const linear = [
			4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
			-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
			-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
		];
		const outOfGamut = linear.some((v) => v < -0.001 || v > 1.001);
		const gamma = linear.map((v) =>
			v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055
		);
		return { hex: toHex(gamma), outOfGamut };
	}
	return null;
}
