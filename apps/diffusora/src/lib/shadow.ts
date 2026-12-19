/** Model bayangan Diffusora: fungsi murni untuk CSS, skala, ekspor, dan state. */

export interface Layer {
	id: number;
	x: number;
	y: number;
	blur: number;
	spread: number;
	color: string;
	opacity: number;
	inset: boolean;
	active: boolean;
	locked: boolean;
}

export interface DesignState {
	v: 1;
	layers: Layer[];
	presetName: string;
	background: string;
	component: string;
	lightAngle: number;
	lightDistance: number;
	levelCount: number;
	levelNames: string[];
	tokenName: string;
	customBackground: string;
	surface: string;
}

export const LEVEL_NAMES = [
	'shadow-xs',
	'shadow-sm',
	'shadow-md',
	'shadow-lg',
	'shadow-xl',
	'shadow-2xl',
	'shadow-3xl',
	'shadow-4xl'
];
const LEVEL_FACTORS = [0.25, 0.5, 1, 1.75, 2.75, 3.75, 4.75, 5.75];

export function hexToRgba(hex: string, opacity: number): string {
	const n = parseInt(hex.slice(1), 16);
	return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${(opacity / 100).toFixed(2)})`;
}

export function layerCss(layer: Layer, scale = 1): string {
	const px = (v: number) => `${Math.round(v * scale)}px`;
	return `${layer.inset ? 'inset ' : ''}${px(layer.x)} ${px(layer.y)} ${px(layer.blur)} ${px(layer.spread)} ${hexToRgba(layer.color, layer.opacity)}`;
}

export function shadowValue(layers: Layer[]): string {
	const active = layers.filter((l) => l.active);
	return active.length ? active.map((l) => layerCss(l)).join(', ') : 'none';
}

export interface ScaleLevel {
	name: string;
	factor: number;
	value: string;
}

export function scaleLevels(layers: Layer[], count: number, names: string[]): ScaleLevel[] {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	// Faktor dipusatkan pada level tengah agar skala 3 dan 8 tetap masuk akal.
	const start = clamped >= 6 ? 0 : 2 - Math.floor((clamped - 1) / 2);
	return Array.from({ length: clamped }, (_, i) => {
		const factor = LEVEL_FACTORS[Math.min(start + i, LEVEL_FACTORS.length - 1)];
		const active = layers.filter((l) => l.active);
		return {
			name: names[i]?.trim() || LEVEL_NAMES[i],
			factor,
			value: active.length
				? active
						.map((l) =>
							layerCss(
								{ ...l, opacity: Math.min(55, Math.round(l.opacity * (0.65 + factor * 0.5))) },
								factor
							)
						)
						.join(', ')
				: 'none'
		};
	});
}

export type ExportFormat = 'css' | 'variabel' | 'tailwind' | 'dtcg';

export function exportText(
	format: ExportFormat,
	layers: Layer[],
	levels: ScaleLevel[],
	tokenName: string
): string {
	const value = shadowValue(layers);
	const name = tokenName.trim() || 'shadow-md';
	if (format === 'css')
		return `.${name.replace(/^shadow-/, 'bayangan-')} {\n\tbox-shadow: ${value};\n}`;
	if (format === 'variabel')
		return `:root {\n${levels.map((l) => `\t--${l.name}: ${l.value};`).join('\n')}\n}`;
	if (format === 'tailwind')
		return `@theme {\n${levels.map((l) => `\t--${l.name}: ${l.value};`).join('\n')}\n}`;
	return JSON.stringify(
		{
			shadow: Object.fromEntries(
				levels.map((l) => [
					l.name.replace(/^shadow-/, ''),
					{
						$type: 'shadow',
						$value: layers
							.filter((layer) => layer.active)
							.map((layer) => ({
								color: hexToRgba(layer.color, layer.opacity),
								offsetX: { value: Math.round(layer.x * l.factor), unit: 'px' },
								offsetY: { value: Math.round(layer.y * l.factor), unit: 'px' },
								blur: { value: Math.round(layer.blur * l.factor), unit: 'px' },
								spread: { value: Math.round(layer.spread * l.factor), unit: 'px' },
								inset: layer.inset
							}))
					}
				])
			)
		},
		null,
		'\t'
	);
}

export function warnings(layers: Layer[], lang: 'id' | 'en'): string[] {
	const active = layers.filter((l) => l.active);
	const out: string[] = [];
	const say = (id: string, en: string) => out.push(lang === 'id' ? id : en);
	if (active.length >= 5)
		say(
			'Banyak lapisan aktif menambah biaya paint, terutama di perangkat lemah. Pertimbangkan menggabungkan lapisan yang mirip.',
			'Many active layers add paint cost, especially on weak devices. Consider merging similar layers.'
		);
	if (active.some((l) => l.blur > 100))
		say(
			'Blur di atas 100px mahal digambar ulang. Turunkan blur atau pakai bayangan lebih kecil untuk keadaan bergerak.',
			'Blur above 100px is expensive to repaint. Lower the blur or use a smaller shadow for moving states.'
		);
	if (active.some((l) => Math.abs(l.x) > 120 || Math.abs(l.y) > 120 || Math.abs(l.spread) > 60))
		say(
			'Offset atau spread sangat besar memperluas area paint. Pastikan memang dibutuhkan.',
			'Very large offset or spread expands the paint area. Make sure it is really needed.'
		);
	if (active.length && active.every((l) => l.opacity < 8))
		say(
			'Bayangan sangat pudar, batas komponen bisa hilang di latar tertentu. Tambahkan border yang terlihat.',
			'The shadow is very faint and the component edge may vanish on some backgrounds. Add a visible border.'
		);
	if (!active.length)
		say(
			'Tidak ada lapisan aktif, hasil ekspor adalah box-shadow: none.',
			'No active layers, the export is box-shadow: none.'
		);
	return out;
}

/** State ke hash URL berversi: #d=<base64url JSON>. */
export function encodeState(state: DesignState): string {
	const bytes = new TextEncoder().encode(JSON.stringify(state));
	let binary = '';
	for (const b of bytes) binary += String.fromCharCode(b);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function isLayer(value: unknown): value is Layer {
	if (typeof value !== 'object' || value === null) return false;
	const l = value as Record<string, unknown>;
	return (
		typeof l.id === 'number' &&
		['x', 'y', 'blur', 'spread', 'opacity'].every(
			(k) => typeof l[k] === 'number' && Number.isFinite(l[k] as number)
		) &&
		typeof l.color === 'string' &&
		/^#[0-9a-f]{6}$/i.test(l.color) &&
		typeof l.inset === 'boolean' &&
		typeof l.active === 'boolean'
	);
}

/** Validasi semua-atau-tidak-sama-sekali; null bila rusak atau versi tidak dikenal. */
export function decodeState(encoded: string): DesignState | null {
	try {
		const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
		const binary = atob(base64);
		const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
		const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<DesignState>;
		if (parsed.v !== 1 || !Array.isArray(parsed.layers) || !parsed.layers.length) return null;
		if (!parsed.layers.every(isLayer)) return null;
		return {
			v: 1,
			layers: parsed.layers.map((l) => ({ ...l, locked: Boolean(l.locked) })),
			presetName: typeof parsed.presetName === 'string' ? parsed.presetName : 'Tenang',
			background: typeof parsed.background === 'string' ? parsed.background : 'terang',
			component: typeof parsed.component === 'string' ? parsed.component : 'kartu',
			lightAngle: typeof parsed.lightAngle === 'number' ? parsed.lightAngle : 135,
			lightDistance: typeof parsed.lightDistance === 'number' ? parsed.lightDistance : 16,
			levelCount:
				typeof parsed.levelCount === 'number' ? Math.min(8, Math.max(3, parsed.levelCount)) : 5,
			levelNames: Array.isArray(parsed.levelNames)
				? parsed.levelNames.filter((n): n is string => typeof n === 'string')
				: [...LEVEL_NAMES],
			tokenName: typeof parsed.tokenName === 'string' ? parsed.tokenName : 'shadow-md',
			customBackground:
				typeof parsed.customBackground === 'string' ? parsed.customBackground : '#e0e7ff',
			surface: typeof parsed.surface === 'string' ? parsed.surface : '#ffffff'
		};
	} catch {
		return null;
	}
}
