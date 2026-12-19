// State palet, tautan berbagi, ekspor/impor, ekstraksi warna.
// DTCG JSON adalah sumber token utama; format lain diturunkan dari state sama.

import {
	colorDistance,
	formatColor,
	generateHarmony,
	normalizeHex,
	oklchToHex,
	parseHex,
	scaleOf,
	toHex,
	type Harmony
} from './color';

export interface PaletteColor {
	hex: string;
	name: string;
	locked: boolean;
}

export interface PaletteState {
	colors: PaletteColor[];
	harmony: Harmony;
	base: string;
}

export const ROLE_NAMES = [
	'primary',
	'secondary',
	'accent',
	'warning',
	'danger',
	'surface',
	'text',
	'muted'
];

/** Palet awal kurasi tetap (keputusan Naufal 2026-12-19). */
export function defaultState(): PaletteState {
	return {
		harmony: 'analogous',
		base: '#264653',
		colors: [
			{ hex: '#264653', name: 'primary', locked: false },
			{ hex: '#2a9d8f', name: 'secondary', locked: false },
			{ hex: '#e9c46a', name: 'accent', locked: false },
			{ hex: '#f4a261', name: 'warning', locked: false },
			{ hex: '#e76f51', name: 'danger', locked: false }
		]
	};
}

const NAME_RE = /^[a-z][a-z0-9-]*$/;

export function validateNames(state: PaletteState): string[] {
	const problems: string[] = [];
	const seen = new Set<string>();
	for (const color of state.colors) {
		if (!NAME_RE.test(color.name)) problems.push(`invalid:${color.name}`);
		else if (seen.has(color.name)) problems.push(`duplicate:${color.name}`);
		seen.add(color.name);
	}
	return problems;
}

/** Acak warna tidak terkunci dari harmoni aktif; nama dan kunci dipertahankan. */
export function randomize(
	state: PaletteState,
	rand: () => number = Math.random,
	newBase?: string
): PaletteState {
	const base = newBase ?? state.base;
	const generated = generateHarmony(base, state.harmony, state.colors.length, 1, rand);
	return {
		...state,
		base,
		colors: state.colors.map((color, i) =>
			color.locked ? color : { ...color, hex: generated[i] }
		)
	};
}

export function randomBaseHex(rand: () => number = Math.random): string {
	// Hue bebas, lightness/chroma di rentang yang biasanya layak jadi basis.
	return oklchToHex({ l: 0.35 + rand() * 0.35, c: 0.08 + rand() * 0.13, h: rand() * 360 });
}

// --- Tautan berbagi: state berversi di fragment URL ---

export function encodeState(state: PaletteState): string {
	const compact = {
		c: state.colors.map((color) => [color.hex.slice(1), color.name, color.locked ? 1 : 0]),
		h: state.harmony,
		b: state.base.slice(1)
	};
	const json = JSON.stringify(compact);
	const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
	return `v1.${b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

const HARMONIES_SET = new Set([
	'analogous',
	'complementary',
	'split-complementary',
	'triadic',
	'tetradic',
	'monochromatic',
	'shades'
]);

export function decodeState(encoded: string): PaletteState | null {
	try {
		if (!encoded.startsWith('v1.')) return null;
		const b64 = encoded.slice(3).replace(/-/g, '+').replace(/_/g, '/');
		const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
		const data = JSON.parse(new TextDecoder().decode(bytes)) as {
			c?: unknown;
			h?: unknown;
			b?: unknown;
		};
		if (!Array.isArray(data.c) || data.c.length < 3 || data.c.length > 8) return null;
		if (typeof data.h !== 'string' || !HARMONIES_SET.has(data.h)) return null;
		const base = typeof data.b === 'string' ? normalizeHex(data.b) : null;
		if (!base) return null;
		const colors: PaletteColor[] = [];
		for (const entry of data.c) {
			if (!Array.isArray(entry) || entry.length !== 3) return null;
			const hex = typeof entry[0] === 'string' ? normalizeHex(entry[0]) : null;
			if (!hex || typeof entry[1] !== 'string' || !NAME_RE.test(entry[1])) return null;
			colors.push({ hex, name: entry[1], locked: entry[2] === 1 });
		}
		return { colors, harmony: data.h as Harmony, base };
	} catch {
		return null;
	}
}

// --- Ekspor ---

export interface ExportOptions {
	scale: boolean;
	format: 'hex' | 'oklch';
	prefix?: string;
}

const valueOf = (hex: string, format: 'hex' | 'oklch') =>
	format === 'hex' ? hex : formatColor(hex, 'oklch');

export function exportDtcg(state: PaletteState, scale: boolean): string {
	const color: Record<string, unknown> = {};
	for (const entry of state.colors) {
		if (!scale) {
			color[entry.name] = { $type: 'color', $value: entry.hex };
		} else {
			const group: Record<string, unknown> = {
				DEFAULT: { $type: 'color', $value: entry.hex }
			};
			for (const step of scaleOf(entry.hex))
				group[String(step.step)] = { $type: 'color', $value: step.hex };
			color[entry.name] = group;
		}
	}
	return JSON.stringify(
		{
			$description: 'Paletheia palette tokens. DTCG JSON is the source format.',
			color,
			$extensions: {
				'com.paletheia': {
					version: 1,
					harmony: state.harmony,
					base: state.base,
					order: state.colors.map((c) => c.name),
					locked: state.colors.filter((c) => c.locked).map((c) => c.name)
				}
			}
		},
		null,
		2
	);
}

export function exportCss(state: PaletteState, options: ExportOptions): string {
	const prefix = (options.prefix || 'color').replace(/[^a-z0-9-]/gi, '-').toLowerCase();
	const lines: string[] = [];
	for (const entry of state.colors) {
		lines.push(`\t--${prefix}-${entry.name}: ${valueOf(entry.hex, options.format)};`);
		if (options.scale)
			for (const step of scaleOf(entry.hex))
				lines.push(`\t--${prefix}-${entry.name}-${step.step}: ${valueOf(step.hex, options.format)};`);
	}
	return `:root {\n${lines.join('\n')}\n}\n`;
}

export function exportTailwind(state: PaletteState, options: ExportOptions): string {
	const lines: string[] = [];
	for (const entry of state.colors) {
		lines.push(`\t--color-${entry.name}: ${valueOf(entry.hex, options.format)};`);
		if (options.scale)
			for (const step of scaleOf(entry.hex))
				lines.push(`\t--color-${entry.name}-${step.step}: ${valueOf(step.hex, options.format)};`);
	}
	return `/* Tailwind v4 theme — paste into your CSS file. */\n@theme {\n${lines.join('\n')}\n}\n`;
}

const escapeXml = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function exportSvg(state: PaletteState, orientation: 'horizontal' | 'vertical'): string {
	const cellW = orientation === 'horizontal' ? 220 : 560;
	const cellH = orientation === 'horizontal' ? 320 : 120;
	const width = orientation === 'horizontal' ? cellW * state.colors.length : cellW;
	const height = (orientation === 'horizontal' ? cellH : cellH * state.colors.length) + 44;
	const cells = state.colors
		.map((entry, i) => {
			const x = orientation === 'horizontal' ? i * cellW : 0;
			const y = orientation === 'horizontal' ? 0 : i * cellH;
			const dark = colorDistance(entry.hex, '#ffffff') > colorDistance(entry.hex, '#000000');
			const ink = dark ? '#ffffff' : '#111111';
			return `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${entry.hex}"/><text x="${x + 20}" y="${y + cellH - 48}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="600" fill="${ink}">${escapeXml(entry.name)}</text><text x="${x + 20}" y="${y + cellH - 20}" font-family="ui-monospace, monospace" font-size="17" fill="${ink}">${entry.hex.toUpperCase()}</text>`;
		})
		.join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${cells}<rect x="0" y="${height - 44}" width="${width}" height="44" fill="#ffffff"/><text x="20" y="${height - 17}" font-family="Inter, system-ui, sans-serif" font-size="16" fill="#444444">Paletheia</text></svg>\n`;
}

// --- Impor ---

export interface ImportResult {
	colors: PaletteColor[] | null;
	error: string | null;
}

function toPalette(entries: { hex: string; name?: string }[]): ImportResult {
	if (entries.length < 3) return { colors: null, error: 'too-few' };
	const used = new Set<string>();
	const colors = entries.slice(0, 8).map((entry, i) => {
		let name = entry.name && NAME_RE.test(entry.name) ? entry.name : ROLE_NAMES[i];
		if (used.has(name)) name = `${name}-${i + 1}`;
		used.add(name);
		return { hex: entry.hex, name, locked: false };
	});
	return { colors, error: entries.length > 8 ? 'truncated' : null };
}

export function parseImport(text: string): ImportResult {
	const trimmed = text.trim();
	if (!trimmed) return { colors: null, error: 'empty' };

	// DTCG JSON
	if (trimmed.startsWith('{')) {
		try {
			const data = JSON.parse(trimmed) as { color?: Record<string, unknown> };
			if (!data.color || typeof data.color !== 'object') return { colors: null, error: 'invalid' };
			const entries: { hex: string; name: string }[] = [];
			for (const [name, token] of Object.entries(data.color)) {
				const node = token as { $value?: unknown; DEFAULT?: { $value?: unknown } };
				const raw = typeof node?.$value === 'string' ? node.$value : node?.DEFAULT?.$value;
				const hex = typeof raw === 'string' ? normalizeHex(raw) : null;
				if (hex) entries.push({ hex, name });
			}
			return entries.length ? toPalette(entries) : { colors: null, error: 'invalid' };
		} catch {
			return { colors: null, error: 'invalid' };
		}
	}

	// CSS variables: --color-primary: #264653;
	const cssEntries: { hex: string; name: string }[] = [];
	for (const match of trimmed.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
		const hex = normalizeHex(match[2]);
		if (!hex) continue;
		const name = match[1].replace(/^color-/, '').replace(/-\d+$/, '');
		if (!cssEntries.some((e) => e.name === name)) cssEntries.push({ hex, name });
	}
	if (cssEntries.length) return toPalette(cssEntries);

	// Daftar HEX
	const hexes = [...trimmed.matchAll(/#?[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)]
		.map((m) => normalizeHex(m[0]))
		.filter((hex): hex is string => hex !== null);
	if (hexes.length) return toPalette(hexes.map((hex) => ({ hex })));

	return { colors: null, error: 'invalid' };
}

// --- Ekstraksi warna dari piksel gambar (lokal) ---

/**
 * Kelompokkan piksel dengan k-means deterministik di ruang RGB, abaikan
 * transparan, lalu urutkan dari yang paling dominan. Hasil dijamin berbeda
 * sejauh data memungkinkan; aksen kecil tetap terwakili karena pusat awal
 * dipilih menyebar (farthest-point), bukan hanya warna latar terbanyak.
 */
export function extractColors(pixels: Uint8ClampedArray, count: number): string[] {
	const points: [number, number, number][] = [];
	for (let i = 0; i + 3 < pixels.length; i += 4) {
		if (pixels[i + 3] < 128) continue;
		points.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
	}
	if (!points.length) return [];
	const wanted = Math.min(count, points.length);

	// Pusat awal: titik pertama, lalu titik terjauh dari pusat yang sudah ada.
	const centers: [number, number, number][] = [points[0]];
	while (centers.length < wanted) {
		let best = points[0];
		let bestDist = -1;
		for (const point of points) {
			const dist = Math.min(
				...centers.map(
					(c) => (point[0] - c[0]) ** 2 + (point[1] - c[1]) ** 2 + (point[2] - c[2]) ** 2
				)
			);
			if (dist > bestDist) {
				bestDist = dist;
				best = point;
			}
		}
		if (bestDist === 0) break;
		centers.push([...best]);
	}

	let assignment = new Array(points.length).fill(0);
	for (let iteration = 0; iteration < 24; iteration++) {
		assignment = points.map((point) => {
			let best = 0;
			let bestDist = Infinity;
			centers.forEach((c, i) => {
				const dist = (point[0] - c[0]) ** 2 + (point[1] - c[1]) ** 2 + (point[2] - c[2]) ** 2;
				if (dist < bestDist) {
					bestDist = dist;
					best = i;
				}
			});
			return best;
		});
		centers.forEach((center, i) => {
			const members = points.filter((_, p) => assignment[p] === i);
			if (!members.length) return;
			center[0] = members.reduce((sum, p) => sum + p[0], 0) / members.length;
			center[1] = members.reduce((sum, p) => sum + p[1], 0) / members.length;
			center[2] = members.reduce((sum, p) => sum + p[2], 0) / members.length;
		});
	}

	const sizes = centers.map((_, i) => assignment.filter((a) => a === i).length);
	return centers
		.map((center, i) => ({
			hex: toHex({ r: center[0], g: center[1], b: center[2] }),
			size: sizes[i]
		}))
		.filter((entry) => parseHex(entry.hex))
		.sort((a, b) => b.size - a.size)
		.map((entry) => entry.hex);
}
