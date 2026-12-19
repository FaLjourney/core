export type GradientType = 'linear' | 'radial' | 'conic';
export type ColorSpace = 'oklch' | 'srgb';
export type HueMethod = 'shorter' | 'longer' | 'increasing' | 'decreasing';

export interface Stop {
	color: string;
	position: number;
	opacity: number;
}

export interface GradientState {
	type: GradientType;
	angle: number;
	centerX: number;
	centerY: number;
	shape: 'circle' | 'ellipse';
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
		return `radial-gradient(${state.shape} at ${state.centerX}% ${state.centerY}%${interpolation}, ${stops})`;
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

/** Lowest contrast of white and of black text sampled at the stop colours. */
export function textContrast(stops: Stop[]): { white: number; black: number } {
	const ratios = stops.map((s) => {
		const l = luminance(s.color);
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
