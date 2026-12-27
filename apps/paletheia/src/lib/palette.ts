// State palet, tautan berbagi, ekspor/impor, ekstraksi warna.
// DTCG JSON 2025.10 adalah sumber token utama; format lain diturunkan dari
// state yang sama.

import {
	contrastRatio,
	exactOklch,
	generateHarmony,
	HARMONIES,
	normalizeHex,
	oklchToHex,
	parseColorInput,
	parseHex,
	readableOn,
	SCALE_STEPS,
	scaleOf,
	toHex,
	type Harmony,
	type ScaleStep
} from './color';

export interface PaletteColor {
	hex: string;
	name: string;
	locked: boolean;
	/** Skala hasil impor yang berbeda dari turunan; dipertahankan saat ekspor. */
	scale?: Record<string, string>;
}

export interface PaletteState {
	colors: PaletteColor[];
	harmony: Harmony;
	base: string;
}

/** Pemetaan peran PRD 9.11 menurut urutan; danger hanya dipasang manual. */
export const ROLE_NAMES = [
	'primary',
	'secondary',
	'accent',
	'surface',
	'text',
	'muted',
	'success',
	'warning'
];

/** Palet awal kurasi tetap: lima warna merek Paletheia, dipilih 2026-12-26. */
export function defaultState(): PaletteState {
	return {
		harmony: 'analogous',
		base: '#ff70a6',
		colors: [
			{ hex: '#ff70a6', name: 'primary', locked: false },
			{ hex: '#ff9770', name: 'secondary', locked: false },
			{ hex: '#ffd670', name: 'accent', locked: false },
			{ hex: '#e9ff70', name: 'surface', locked: false },
			{ hex: '#70d6ff', name: 'text', locked: false }
		]
	};
}

const NAME_RE = /^[a-z][a-z0-9-]*$/;
export const isValidTokenName = (name: string) => NAME_RE.test(name);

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

/** Skala yang dipakai ekspor/tampilan: skala impor bila ada, selain itu turunan. */
export function scaleFor(color: PaletteColor): ScaleStep[] {
	const derived = scaleOf(color.hex);
	if (!color.scale) return derived;
	return derived.map((step) => ({
		...step,
		hex: color.scale?.[String(step.step)] ?? step.hex
	}));
}

/**
 * Tingkat skala yang lulus AA terhadap `against`, sedekat mungkin dengan warna
 * asalnya. Null bila tidak satu pun lulus.
 */
export function passingStep(color: PaletteColor, against: string): ScaleStep | null {
	const steps = scaleFor(color).filter((step) => contrastRatio(step.hex, against) >= 4.5);
	if (!steps.length) return null;
	return steps.reduce((best, step) =>
		contrastRatio(step.hex, color.hex) < contrastRatio(best.hex, color.hex) ? step : best
	);
}

/** Warna yang sama dengan hex baru; skala impor lama dibuang. */
export function withHex(color: PaletteColor, hex: string): PaletteColor {
	return { hex, name: color.name, locked: color.locked };
}

/**
 * Hitung ulang warna tidak terkunci dari warna dasar + harmoni.
 * Warna terkunci, nama, dan urutan dipertahankan; skala impor warna yang
 * berubah dibuang karena tidak lagi turunan warna barunya.
 */
export function applyHarmony(
	state: PaletteState,
	options: { harmony?: Harmony; base?: string; jitter?: number; rand?: () => number } = {}
): PaletteState {
	const harmony = options.harmony ?? state.harmony;
	const base = options.base ?? state.base;
	const generated = generateHarmony(
		base,
		harmony,
		state.colors.length,
		options.jitter ?? 0,
		options.rand ?? Math.random,
		state.colors.map((color) => (color.locked ? color.hex : undefined))
	);
	return {
		harmony,
		base,
		colors: state.colors.map((color, i) => {
			return color.locked ? color : withHex(color, generated[i]);
		})
	};
}

/** Acak warna tidak terkunci dari harmoni aktif. */
export function randomize(
	state: PaletteState,
	rand: () => number = Math.random,
	newBase?: string
): PaletteState {
	return applyHarmony(state, { base: newBase, jitter: 1, rand });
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
		const harmony = HARMONIES.find((h) => h === data.h);
		if (!harmony) return null;
		const base = typeof data.b === 'string' ? normalizeHex(data.b) : null;
		if (!base) return null;
		const colors: PaletteColor[] = [];
		const seen = new Set<string>();
		for (const entry of data.c) {
			if (!Array.isArray(entry) || entry.length !== 3) return null;
			const hex = typeof entry[0] === 'string' ? normalizeHex(entry[0]) : null;
			if (!hex || typeof entry[1] !== 'string' || !NAME_RE.test(entry[1])) return null;
			if (seen.has(entry[1])) return null;
			seen.add(entry[1]);
			colors.push({ hex, name: entry[1], locked: entry[2] === 1 });
		}
		return { colors, harmony, base };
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
	format === 'hex' ? hex : exactOklch(hex);

/** Token warna DTCG 2025.10: $value objek, bukan string hex draf lama. */
function dtcgToken(hex: string) {
	const rgb = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
	const component = (v: number) => Math.round((v / 255) * 10000) / 10000;
	return {
		$type: 'color',
		$value: {
			colorSpace: 'srgb',
			components: [component(rgb.r), component(rgb.g), component(rgb.b)],
			hex
		}
	};
}

export function exportDtcg(state: PaletteState, scale: boolean): string {
	const color: Record<string, unknown> = {};
	for (const entry of state.colors) {
		color[entry.name] = dtcgToken(entry.hex);
		if (scale) {
			const group: Record<string, unknown> = {};
			for (const step of scaleFor(entry)) group[String(step.step)] = dtcgToken(step.hex);
			color[`${entry.name}-scale`] = group;
		}
	}
	return JSON.stringify(
		{
			$description: 'Paletheia palette tokens (DTCG 2025.10).',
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
			for (const step of scaleFor(entry))
				lines.push(
					`\t--${prefix}-${entry.name}-${step.step}: ${valueOf(step.hex, options.format)};`
				);
	}
	return `:root {\n${lines.join('\n')}\n}\n`;
}

export function exportTailwind(state: PaletteState, options: ExportOptions): string {
	const lines: string[] = [];
	for (const entry of state.colors) {
		lines.push(`\t--color-${entry.name}: ${valueOf(entry.hex, options.format)};`);
		if (options.scale)
			for (const step of scaleFor(entry))
				lines.push(`\t--color-${entry.name}-${step.step}: ${valueOf(step.hex, options.format)};`);
	}
	return `/* Tailwind v4 theme — paste into your CSS file. */\n@theme {\n${lines.join('\n')}\n}\n`;
}

export function exportHexList(state: PaletteState): string {
	return state.colors.map((c) => `${c.name} ${c.hex.toUpperCase()}`).join('\n') + '\n';
}

/** Ukuran huruf nama token di lembar palet; mengecil supaya nama panjang tidak terpotong. */
export const sheetNameSize = (name: string, cellWidth: number) =>
	Math.min(22, (cellWidth - 40) / (name.length * 0.64));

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
			const ink = readableOn(entry.hex);
			return `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${entry.hex}"/><text x="${x + 20}" y="${y + cellH - 48}" font-family="Manrope, system-ui, sans-serif" font-size="${sheetNameSize(entry.name, cellW).toFixed(1)}" font-weight="600" fill="${ink}">${escapeXml(entry.name)}</text><text x="${x + 20}" y="${y + cellH - 20}" font-family="ui-monospace, monospace" font-size="17" fill="${ink}">${entry.hex.toUpperCase()}</text>`;
		})
		.join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${cells}<rect x="0" y="${height - 44}" width="${width}" height="44" fill="#ffffff"/><text x="20" y="${height - 17}" font-family="Manrope, system-ui, sans-serif" font-size="16" fill="#444444">Paletheia</text></svg>\n`;
}

// --- Impor: selalu pratinjau dulu, palet saat ini tidak berubah ---

export interface ImportCandidate {
	hex: string;
	name: string;
	scale?: Record<string, string>;
	/** Kode masalah: 'invalid-name' | 'duplicate-name'. Menghalangi penerapan. */
	problems: string[];
}

export interface ImportPreview {
	format: 'dtcg' | 'css' | 'hex' | null;
	candidates: ImportCandidate[];
	/** Kesalahan per baris/token, mis. 'token:primary', 'line:3'. */
	errors: string[];
}

/** Tandai nama tidak valid atau duplikat; dipanggil lagi setiap nama kandidat diubah. */
export function markProblems(candidates: ImportCandidate[]): ImportCandidate[] {
	const seen = new Set<string>();
	for (const candidate of candidates) {
		candidate.problems = [];
		if (!NAME_RE.test(candidate.name)) candidate.problems.push('invalid-name');
		else if (seen.has(candidate.name)) candidate.problems.push('duplicate-name');
		seen.add(candidate.name);
	}
	return candidates;
}

/** Hex dari $value DTCG: objek 2025.10, atau string draf lama dari alat lain. */
function dtcgValueHex(value: unknown): string | null {
	if (typeof value === 'string') return normalizeHex(value);
	if (value && typeof value === 'object') {
		const v = value as { hex?: unknown; components?: unknown; colorSpace?: unknown };
		if (typeof v.hex === 'string') {
			const hex = normalizeHex(v.hex);
			if (hex) return hex;
		}
		if (
			Array.isArray(v.components) &&
			v.components.length === 3 &&
			v.components.every((n) => typeof n === 'number' && n >= 0 && n <= 1)
		) {
			const [r, g, b] = v.components as number[];
			return toHex({ r: r * 255, g: g * 255, b: b * 255 });
		}
	}
	return null;
}

function parseDtcgImport(text: string): ImportPreview {
	let data: { color?: unknown };
	try {
		data = JSON.parse(text) as { color?: unknown };
	} catch {
		return { format: null, candidates: [], errors: ['invalid-json'] };
	}
	if (!data.color || typeof data.color !== 'object')
		return { format: null, candidates: [], errors: ['invalid'] };
	const candidates: ImportCandidate[] = [];
	const scales = new Map<string, Record<string, string>>();
	const errors: string[] = [];
	for (const [name, token] of Object.entries(data.color as Record<string, unknown>)) {
		const node = token as { $value?: unknown; DEFAULT?: { $value?: unknown } } | null;
		if (name.endsWith('-scale') && node && typeof node === 'object' && !('$value' in node)) {
			const role = name.slice(0, -'-scale'.length);
			const scale: Record<string, string> = {};
			for (const [step, stepToken] of Object.entries(node)) {
				const hex = dtcgValueHex((stepToken as { $value?: unknown })?.$value);
				if (hex && (SCALE_STEPS as readonly number[]).includes(Number(step))) scale[step] = hex;
				else errors.push(`token:${name}.${step}`);
			}
			if (Object.keys(scale).length) scales.set(role, scale);
			continue;
		}
		const raw = node?.$value ?? node?.DEFAULT?.$value;
		const hex = dtcgValueHex(raw);
		if (hex) candidates.push({ hex, name, problems: [] });
		else errors.push(`token:${name}`);
	}
	for (const [role, scale] of scales) {
		const candidate = candidates.find((c) => c.name === role);
		if (candidate) candidate.scale = scale;
		else errors.push(`scale-orphan:${role}`);
	}
	return { format: 'dtcg', candidates: markProblems(candidates), errors };
}

function parseCssImport(text: string): ImportPreview | null {
	const candidates: ImportCandidate[] = [];
	const scales = new Map<string, Record<string, string>>();
	const errors: string[] = [];
	let found = false;
	text.split('\n').forEach((line, index) => {
		for (const match of line.matchAll(/--([a-zA-Z0-9-]+)\s*:\s*([^;]+);/g)) {
			found = true;
			const parsed = parseColorInput(match[2].trim());
			if (!parsed) {
				errors.push(`line:${index + 1}`);
				continue;
			}
			let name = match[1];
			if (name.startsWith('color-')) name = name.slice('color-'.length);
			const scaleMatch = name.match(/^(.+)-(\d+)$/);
			if (scaleMatch && (SCALE_STEPS as readonly number[]).includes(Number(scaleMatch[2]))) {
				// --color-<peran>-<tingkat> adalah skala peran itu, bukan warna palet.
				// Awalan khusus (--brand-primary-500) ikut dikenali: segmen pertama
				// dibuang hanya bila sisanya masih memuat nama peran.
				let role = scaleMatch[1];
				const segments = role.split('-');
				if (!candidates.some((c) => c.name === role) && segments.length > 1)
					role = segments.slice(1).join('-');
				const scale = scales.get(role) ?? {};
				scale[scaleMatch[2]] = parsed.hex;
				scales.set(role, scale);
				continue;
			}
			candidates.push({ hex: parsed.hex, name, problems: [] });
		}
	});
	if (!found) return null;
	for (const [role, scale] of scales) {
		const candidate = candidates.find((c) => c.name === role);
		if (candidate) candidate.scale = scale;
		else errors.push(`scale-orphan:${role}`);
	}
	return { format: 'css', candidates: markProblems(candidates), errors };
}

function parseHexImport(text: string): ImportPreview {
	const candidates: ImportCandidate[] = [];
	const errors: string[] = [];
	const add = (hex: string, name?: string) => {
		const i = candidates.length;
		candidates.push({ hex, name: name ?? ROLE_NAMES[i] ?? `color-${i + 1}`, problems: [] });
	};
	for (const line of text.split('\n')) {
		// Baris "nama #hex" adalah bentuk daftar HEX hasil ekspor Paletheia.
		const named = line.trim().match(/^([a-z][a-z0-9-]*)\s+(#[0-9a-f]+)$/i);
		const namedHex = named && normalizeHex(named[2]);
		if (namedHex) {
			add(namedHex, named[1]);
			continue;
		}
		for (const token of line.split(/[\s,;]+/).filter(Boolean)) {
			const hex = normalizeHex(token);
			if (hex) add(hex);
			else errors.push(`token:${token}`);
		}
	}
	return {
		format: candidates.length ? 'hex' : null,
		candidates: markProblems(candidates),
		errors
	};
}

export function parseImportPreview(text: string): ImportPreview {
	const trimmed = text.trim();
	if (!trimmed) return { format: null, candidates: [], errors: ['empty'] };
	if (trimmed.startsWith('{')) return parseDtcgImport(trimmed);
	return parseCssImport(trimmed) ?? parseHexImport(trimmed);
}

/**
 * Terapkan pilihan pratinjau (3–8 warna, tanpa masalah nama) jadi state baru.
 * Mengembalikan null bila pilihan tidak memenuhi syarat; pemanggil
 * menampilkan alasannya dan palet saat ini tidak berubah.
 */
export function applyImport(
	preview: ImportPreview,
	selected: number[],
	harmony: Harmony
): PaletteState | null {
	if (selected.length < 3 || selected.length > 8) return null;
	const chosen = selected.map((i) => preview.candidates[i]);
	if (chosen.some((c) => !c || c.problems.length)) return null;
	const colors: PaletteColor[] = chosen.map((c) => ({
		hex: c.hex,
		name: c.name,
		locked: false,
		...(c.scale ? { scale: c.scale } : {})
	}));
	return { colors, harmony, base: colors[0].hex };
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
	const ordered = centers
		.map((center, i) => ({
			hex: toHex({ r: center[0], g: center[1], b: center[2] }),
			size: sizes[i]
		}))
		.sort((a, b) => b.size - a.size);
	return [...new Set(ordered.map((entry) => entry.hex))];
}
