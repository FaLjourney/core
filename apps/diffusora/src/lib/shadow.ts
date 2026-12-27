/** Model bayangan Diffusora: fungsi murni untuk CSS, skala, ekspor, dan state. */

export interface DarkInk {
	color: string;
	opacity: number;
}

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
	name?: string;
	/** Yang disunting pengguna di versi gelap; selebihnya diturunkan darkInk. */
	dark?: Partial<DarkInk>;
}

export type Mode = 'single' | 'scale';

export interface ShadowToken {
	name: string;
	layers: Layer[];
}

export interface LightSettings {
	enabled: boolean;
	angle: number;
	distance: number;
}

/** Cara tema gelap aktif di proyek pengguna: kueri media, kelas .dark, atau data-theme. */
export type DarkVia = 'media' | 'class' | 'data';

export interface DarkSettings {
	enabled: boolean;
	edge: boolean;
	via: DarkVia;
}

export interface PreviewSettings {
	component: string;
	background: string;
	surface: string;
	customBackground: string;
	radius: number;
}

/** Dokumen desain berversi dua mode (PRD: bayangan tunggal dan skala). */
export interface DesignState {
	v: 2;
	mode: Mode;
	single: ShadowToken;
	scale: { levels: ShadowToken[] };
	light: Record<Mode, LightSettings>;
	dark: DarkSettings;
	preview: PreviewSettings;
	presetName: string;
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

/** Nama bawaan per jumlah level, persis tabel PRD bagian Skala elevasi. */
export function defaultLevelNames(count: number): string[] {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	const start = clamped <= 4 ? 1 : 0;
	return LEVEL_NAMES.slice(start, start + clamped);
}

function levelFactor(count: number, index: number): number {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	const start = clamped >= 6 ? 0 : 2 - Math.floor((clamped - 1) / 2);
	return LEVEL_FACTORS[Math.min(start + index, LEVEL_FACTORS.length - 1)];
}

/** Kecerahan relatif WCAG: 0 hitam, 1 putih. */
export function luminance(hex: string): number {
	const n = parseInt(hex.slice(1), 16);
	const channel = (shift: number) => {
		const c = ((n >> shift) & 255) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}

export function hexToRgba(hex: string, opacity: number): string {
	const n = parseInt(hex.slice(1), 16);
	return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${(opacity / 100).toFixed(2)})`;
}

export function layerCss(layer: PresetLayer, scale = 1): string {
	const px = (v: number) => `${Math.round(v * scale)}px`;
	return `${layer.inset ? 'inset ' : ''}${px(layer.x)} ${px(layer.y)} ${px(layer.blur)} ${px(layer.spread)} ${hexToRgba(layer.color, layer.opacity)}`;
}

export function shadowValue(layers: Layer[]): string {
	const active = layers.filter((l) => l.active);
	return active.length ? active.map((l) => layerCss(l)).join(', ') : 'none';
}

/** Garis tepi versi gelap: di latar gelap, bayangan saja tidak cukup memisahkan permukaan. */
export const EDGE: Layer = {
	id: 0,
	x: 0,
	y: 0,
	blur: 0,
	spread: 1,
	color: '#ffffff',
	opacity: 10,
	inset: false,
	active: true,
	locked: false
};

/** Abu-abu, termasuk yang kebiruan: kanal terbesar dan terkecilnya berdekatan. */
function isGrey(hex: string): boolean {
	const n = parseInt(hex.slice(1), 16);
	const channels = [n >> 16, (n >> 8) & 255, n & 255];
	return Math.max(...channels) - Math.min(...channels) < 64;
}

/** Warna dan opacity lapisan di tema gelap: turunan otomatis, ditimpa suntingan pengguna. */
export function darkInk({
	color,
	opacity,
	dark
}: Pick<Layer, 'color' | 'opacity' | 'dark'>): DarkInk {
	// Di latar gelap, warna tua nyaris hilang dan abu-abu malah menyala, jadi keduanya dihitamkan.
	// Warna cerah dan putih memang dimaksudkan menyala.
	const light = luminance(color);
	const shade = light < 0.05 || (light < 0.5 && isGrey(color));
	return {
		color: shade ? '#000000' : color,
		opacity: shade ? Math.min(100, opacity * 3) : opacity,
		...dark
	};
}

/** Lapisan versi gelap; EDGE paling depan bila `edge` dan ada lapisan aktif. */
export function darkLayers(layers: Layer[], edge: boolean): Layer[] {
	const dark = layers.map((l) => ({ ...l, ...darkInk(l) }));
	return edge && layers.some((l) => l.active) ? [EDGE, ...dark] : dark;
}

/** Alpha ikut naik bersama faktor level, sama untuk CSS dan DTCG. */
function scaledOpacity(opacity: number, factor: number, max: number): number {
	return Math.min(max, Math.round(opacity * (0.65 + factor * 0.5)));
}

function scaledLayers(base: Layer[], factor: number, idOffset: number): Layer[] {
	return base.map((l) => ({
		...l,
		id: idOffset + l.id,
		x: Math.round(l.x * factor),
		y: Math.round(l.y * factor),
		blur: Math.round(l.blur * factor),
		spread: Math.round(l.spread * factor),
		opacity: scaledOpacity(l.opacity, factor, 55),
		dark:
			l.dark?.opacity === undefined
				? l.dark
				: { ...l.dark, opacity: scaledOpacity(l.dark.opacity, factor, 100) }
	}));
}

/**
 * Hasilkan level skala dari satu bayangan dasar memakai faktor elevasi.
 * Nama yang diberikan dipertahankan per posisi; nama kosong/bawaan mengikuti
 * tabel jumlah level (aturan PRD).
 */
export function generateScale(base: Layer[], count: number, names: string[] = []): ShadowToken[] {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	const defaults = defaultLevelNames(clamped);
	return Array.from({ length: clamped }, (_, i) => {
		const given = names[i]?.trim();
		return {
			name: !given || LEVEL_NAMES.includes(given) ? defaults[i] : given,
			layers: scaledLayers(base, levelFactor(clamped, i), (i + 1) * 1000)
		};
	});
}

/** Hasilkan ulang seluruh skala dari bayangan dasar; jumlah dan nama dipertahankan. */
export function regenerateScale(levels: ShadowToken[], base: Layer[]): ShadowToken[] {
	const free = LEVEL_NAMES.filter((name) => levels.every((l) => l.name.trim() !== name));
	return generateScale(base, levels.length).map((level, i) => ({
		...level,
		name: levels[i].name.trim() || free.shift()!
	}));
}

/**
 * Ubah jumlah level: posisi yang ada dipertahankan apa adanya (nama kustom
 * melekat posisi), level baru dihasilkan dari bayangan dasar, mengurangi
 * membuang level tertinggi.
 */
export function resizeScale(levels: ShadowToken[], count: number, base: Layer[]): ShadowToken[] {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	if (clamped <= levels.length) return levels.slice(0, clamped);
	const generated = generateScale(base, clamped);
	const used = new Set(levels.map((l) => l.name));
	return [
		...levels,
		...generated.slice(levels.length).map((level) => {
			// Nama bawaan berikutnya sesudah yang tertinggi terpakai: sm, md, lg dilanjutkan xl, bukan xs.
			const top = LEVEL_NAMES.findLastIndex((n) => used.has(n));
			const names = top < 0 ? [level.name] : [...LEVEL_NAMES.slice(top + 1), ...LEVEL_NAMES];
			const name = names.find((n) => !used.has(n)) ?? level.name;
			used.add(name);
			return { ...level, name };
		})
	];
}

export interface ScaleLevel {
	name: string;
	factor: number;
	value: string;
}

/** Tampilan turunan lama: nilai skala dari satu bayangan (untuk generate/pratinjau). */
export function scaleLevels(layers: Layer[], count: number, names: string[]): ScaleLevel[] {
	const clamped = Math.min(8, Math.max(3, Math.round(count)));
	return generateScale(layers, clamped, names).map((level, i) => ({
		name: level.name,
		factor: levelFactor(clamped, i),
		value: shadowValue(level.layers)
	}));
}

/** Nilai CSS tiap level skala yang tersimpan. */
export function levelValues(levels: ShadowToken[]): { name: string; value: string }[] {
	return levels.map((level) => ({ name: level.name, value: shadowValue(level.layers) }));
}

const neutralLayers = (): Layer[] => [
	{
		id: 1,
		x: 0,
		y: 1,
		blur: 2,
		spread: 0,
		color: '#1e1b4b',
		opacity: 12,
		inset: false,
		active: true,
		locked: false
	},
	{
		id: 2,
		x: 0,
		y: 12,
		blur: 32,
		spread: -8,
		color: '#1e1b4b',
		opacity: 18,
		inset: false,
		active: true,
		locked: false
	}
];

/** Keadaan awal: tunggal netral tenang, skala dihasilkan darinya. */
export function defaultState(): DesignState {
	const single = { name: 'shadow-md', layers: neutralLayers() };
	return {
		v: 2,
		mode: 'single',
		single,
		scale: { levels: generateScale(single.layers, 5) },
		light: {
			single: { enabled: false, angle: 135, distance: 16 },
			scale: { enabled: false, angle: 135, distance: 16 }
		},
		dark: { enabled: false, edge: true, via: 'media' },
		preview: {
			component: 'kartu',
			background: 'terang',
			surface: '#ffffff',
			customBackground: '#e0e7ff',
			radius: 16
		},
		presetName: 'Tenang'
	};
}

export type ExportFormat = 'css' | 'deklarasi' | 'variabel' | 'tailwind' | 'dtcg';

const VALID_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/**
 * Nama yang menghasilkan kelas: di CSS tidak diawali angka, di Tailwind v4 hanya
 * variabel --shadow-* dan --inset-shadow-*.
 */
const CLASS_NAME: Partial<Record<ExportFormat, RegExp>> = {
	css: /^(?!\d)/,
	tailwind: /^(inset-)?shadow(-|$)/
};

/**
 * Masalah nama token/kelas untuk ditampilkan UI sebelum ekspor:
 * kosong, karakter tidak valid, dan ganda setelah normalisasi.
 * Kosong berarti aman. Nama dipakai persis seperti diketik di semua format.
 */
export function validateNames(
	levelNames: string[],
	tokenName?: string,
	lang: 'id' | 'en' = 'id'
): string[] {
	const issues: string[] = [];
	const seen = new Map<string, string>();
	const pick = (id: string, en: string) => (lang === 'id' ? id : en);
	const check = (raw: string, label: string, isLevel: boolean) => {
		const name = raw.trim();
		if (!name) {
			issues.push(
				pick(
					`${label} kosong; isi nama token sebelum ekspor.`,
					`${label} is empty; enter a token name before exporting.`
				)
			);
			return;
		}
		if (!VALID_NAME.test(name))
			issues.push(
				pick(
					`Nama "${name}" tidak valid; pakai huruf kecil, angka, dan tanda hubung saja, tanpa spasi.`,
					`The name "${name}" is not valid; use only lowercase letters, numbers, and hyphens, no spaces.`
				)
			);
		if (!isLevel) return;
		const normalized = name.toLowerCase();
		const twin = seen.get(normalized);
		if (twin)
			issues.push(
				pick(
					`Nama "${name}" ganda dengan "${twin}"; ganti salah satunya.`,
					`The name "${name}" duplicates "${twin}"; rename one of them.`
				)
			);
		else seen.set(normalized, name);
	};
	levelNames.forEach((name, i) =>
		check(name, pick(`Nama level ${i + 1}`, `Level ${i + 1} name`), true)
	);
	if (tokenName !== undefined) check(tokenName, pick('Nama token', 'Token name'), false);
	return [...new Set(issues)];
}

/** Warna DTCG 2025.10: objek colorSpace/components/alpha. */
function dtcgColor(hex: string, opacityPercent: number) {
	const n = parseInt(hex.slice(1), 16);
	const component = (v: number) => Math.round((v / 255) * 10000) / 10000;
	return {
		colorSpace: 'srgb',
		components: [component((n >> 16) & 255), component((n >> 8) & 255), component(n & 255)],
		alpha: opacityPercent / 100
	};
}

/** Menjorokkan isi satu tab lagi; baris kosong tetap kosong. */
const indent = (text: string) => text.replace(/^(?=.)/gm, '\t');

/**
 * Ekspor mengikuti mode aktif (PRD): tunggal satu token; skala seluruh level
 * di semua format, CSS sebagai kelas per nama token persis.
 * Dengan `dark` menyala, isi yang sama ditulis sekali lagi untuk tema gelap,
 * kecuali deklarasi: dua baris di satu aturan akan saling menimpa.
 * CSS, Tailwind, dan DTCG ditahan dengan Error yang menyebut token bermasalahnya.
 */
export function exportText(
	format: ExportFormat,
	mode: Mode,
	single: ShadowToken,
	levels: ShadowToken[],
	lang: 'id' | 'en' = 'id',
	dark?: DarkSettings
): string {
	if (format === 'deklarasi') return `box-shadow: ${shadowValue(single.layers)};`;
	const tokens = (mode === 'single' ? [single] : levels).map((t) => ({
		...t,
		name: t.name.trim()
	}));
	const unusable = tokens.find((t) => CLASS_NAME[format]?.test(t.name) === false);
	if (unusable) {
		const label = format === 'css' ? 'CSS' : 'Tailwind';
		throw new Error(
			lang === 'id'
				? `Ekspor ${label} ditahan: nama "${unusable.name}" tidak menghasilkan kelas. Awali dengan "shadow-", misalnya "shadow-${unusable.name}".`
				: `${label} export is on hold: the name "${unusable.name}" creates no class. Start it with "shadow-", for example "shadow-${unusable.name}".`
		);
	}
	const darkTokens =
		dark?.enabled && tokens.map((t) => ({ ...t, layers: darkLayers(t.layers, dark.edge) }));
	/** Kueri media membungkus isi gelapnya; kelas dan data-theme menjadi `scope` di selektornya. */
	const themed = (part: (list: ShadowToken[], scope?: string) => string) => {
		if (!darkTokens) return part(tokens);
		const night =
			dark.via === 'media'
				? `@media (prefers-color-scheme: dark) {\n${indent(part(darkTokens))}\n}`
				: part(darkTokens, dark.via === 'class' ? '.dark' : "[data-theme='dark']");
		return `${part(tokens)}\n\n${night}`;
	};
	if (format === 'css') {
		return themed((list, scope) =>
			list
				.map(
					(t) =>
						`${scope ? `${scope} ` : ''}.${t.name || 'shadow-md'} {\n\tbox-shadow: ${shadowValue(t.layers)};\n}`
				)
				.join('\n\n')
		);
	}
	if (format === 'variabel' || format === 'tailwind') {
		// Tema Tailwind tidak bisa bercabang gelap, jadi nilainya lewat variabel perantara. Ditulis
		// sebagai CSS biasa: @variant dark di :root tidak pernah cocok dengan varian milik shadcn/ui.
		const between = (name: string) =>
			format === 'tailwind' && darkTokens ? name.replace('shadow', 'elevation') : name;
		const variables = (list: ShadowToken[]) =>
			list.map((t) => `\t--${between(t.name)}: ${shadowValue(t.layers)};`).join('\n');
		if (format === 'tailwind' && !darkTokens) return `@theme {\n${variables(tokens)}\n}`;
		const rules = themed((list, scope = ':root') => `${scope} {\n${variables(list)}\n}`);
		if (format === 'variabel') return rules;
		const theme = tokens.map((t) => `\t--${t.name}: var(--${between(t.name)});`).join('\n');
		return `${rules}\n\n@theme inline {\n${theme}\n}`;
	}
	const empty = tokens.filter((t) => !t.layers.some((l) => l.active));
	if (empty.length) {
		const names = empty.map((t) => t.name).join(', ');
		throw new Error(
			lang === 'id'
				? `Ekspor DTCG ditahan: token ${names} tidak punya lapisan aktif. Aktifkan atau tambah lapisan, atau hapus level itu, lalu ekspor lagi.`
				: `DTCG export is on hold: token ${names} has no active layers. Turn on or add a layer, or remove that level, then export again.`
		);
	}
	const fill = (group: Record<string, unknown>, list: ShadowToken[]) => {
		for (const token of list) {
			const key = token.name;
			if (Object.hasOwn(group, key))
				throw new Error(
					lang === 'id'
						? `Ekspor DTCG ditahan: nama "${token.name}" ganda dengan token lain. Ganti nama salah satunya.`
						: `DTCG export is on hold: the name "${token.name}" duplicates another token. Rename one of them.`
				);
			group[key] = {
				$value: token.layers
					.filter((layer) => layer.active)
					.map((layer) => ({
						color: dtcgColor(layer.color, layer.opacity),
						offsetX: { value: Math.round(layer.x), unit: 'px' },
						offsetY: { value: Math.round(layer.y), unit: 'px' },
						blur: { value: Math.round(layer.blur), unit: 'px' },
						spread: { value: Math.round(layer.spread), unit: 'px' },
						inset: layer.inset
					}))
			};
		}
		return group;
	};
	const shadow = darkTokens
		? { $type: 'shadow', light: fill({}, tokens), dark: fill({}, darkTokens) }
		: fill({ $type: 'shadow' }, tokens);
	return JSON.stringify({ shadow }, null, '\t');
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
			'Offset atau spread sangat besar memperluas area paint. Pastikan memang perlu.',
			'Very large offset or spread expands the paint area. Make sure you need it.'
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

/** Peringatan (bukan larangan) bila urutan elevasi skala tidak monoton. */
export function monotonicWarnings(levels: ShadowToken[], lang: 'id' | 'en'): string[] {
	const score = (token: ShadowToken) =>
		Math.max(0, ...token.layers.filter((l) => l.active).map((l) => Math.abs(l.y) + l.blur));
	const out: string[] = [];
	for (let i = 1; i < levels.length; i++) {
		if (score(levels[i]) < score(levels[i - 1]) * 0.9)
			out.push(
				lang === 'id'
					? `Elevasi tidak monoton: ${levels[i].name} lebih kecil dari ${levels[i - 1].name}. Ini peringatan saja, bukan larangan.`
					: `Elevation is not monotonic: ${levels[i].name} is smaller than ${levels[i - 1].name}. This is a warning, not a ban.`
			);
	}
	return [...new Set(out)];
}

/** State ke hash URL berversi: #d=<base64url JSON>. */
export function encodeState(state: DesignState): string {
	const bytes = new TextEncoder().encode(JSON.stringify(state));
	let binary = '';
	for (const b of bytes) binary += String.fromCharCode(b);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Warna dari tautan berbagi masuk ke atribut style, jadi selain HEX ditolak. */
function hexOr(value: unknown, fallback: string): string {
	return typeof value === 'string' && HEX.test(value) ? value : fallback;
}

function isLayer(value: unknown): value is Layer {
	if (typeof value !== 'object' || value === null) return false;
	const l = value as Record<string, unknown>;
	return (
		Number.isInteger(l.id) &&
		Math.abs(l.id as number) < 1e12 &&
		['x', 'y', 'blur', 'spread', 'opacity'].every(
			(k) => typeof l[k] === 'number' && Number.isFinite(l[k] as number)
		) &&
		typeof l.color === 'string' &&
		HEX.test(l.color) &&
		typeof l.inset === 'boolean' &&
		typeof l.active === 'boolean' &&
		(l.name === undefined || typeof l.name === 'string')
	);
}

/** Suntingan gelap yang tidak sah dibuang tanpa menolak lapisannya; warnanya masuk ke atribut style. */
function cleanInk(value: unknown): Partial<DarkInk> | undefined {
	const { color, opacity } = (value ?? {}) as Record<string, unknown>;
	const ink: Partial<DarkInk> = {};
	if (typeof color === 'string' && HEX.test(color)) ink.color = color;
	if (typeof opacity === 'number' && Number.isFinite(opacity)) ink.opacity = opacity;
	return Object.keys(ink).length ? ink : undefined;
}

function cleanLayer(l: Layer): Layer {
	return {
		...l,
		locked: Boolean(l.locked),
		name: typeof l.name === 'string' ? l.name.slice(0, 60) : undefined,
		dark: cleanInk(l.dark)
	};
}

function isToken(value: unknown): value is ShadowToken {
	if (typeof value !== 'object' || value === null) return false;
	const t = value as Record<string, unknown>;
	return (
		typeof t.name === 'string' &&
		Array.isArray(t.layers) &&
		t.layers.length >= 1 &&
		t.layers.length <= 8 &&
		t.layers.every(isLayer) &&
		new Set(t.layers.map((l) => l.id)).size === t.layers.length
	);
}

function cleanToken(t: ShadowToken): ShadowToken {
	return { name: t.name.slice(0, 60), layers: t.layers.map(cleanLayer) };
}

function cleanLight(value: unknown, fallback: LightSettings): LightSettings {
	if (typeof value !== 'object' || value === null) return { ...fallback };
	const l = value as Record<string, unknown>;
	return {
		enabled: Boolean(l.enabled),
		angle: typeof l.angle === 'number' && Number.isFinite(l.angle) ? l.angle : fallback.angle,
		distance:
			typeof l.distance === 'number' && Number.isFinite(l.distance) ? l.distance : fallback.distance
	};
}

/** Bagian yang hilang atau tidak dikenal kembali ke bawaan. */
function cleanDark(value: unknown): DarkSettings {
	const { enabled, edge, via } = (value ?? {}) as Record<string, unknown>;
	return {
		enabled: enabled === true,
		edge: edge !== false,
		via: via === 'class' || via === 'data' ? via : 'media'
	};
}

/** Migrasi state v1: layers lama jadi single, skala dihasilkan, mode single. */
function migrateV1(parsed: Record<string, unknown>): DesignState | null {
	const token = { name: '', layers: parsed.layers };
	if (!isToken(token)) return null;
	const layers = token.layers.map(cleanLayer);
	const levelCount =
		typeof parsed.levelCount === 'number'
			? Math.min(8, Math.max(3, Math.round(parsed.levelCount)))
			: 5;
	const levelNames = Array.isArray(parsed.levelNames)
		? parsed.levelNames.filter((n): n is string => typeof n === 'string')
		: [];
	const light: LightSettings = {
		enabled: false,
		angle: typeof parsed.lightAngle === 'number' ? parsed.lightAngle : 135,
		distance: typeof parsed.lightDistance === 'number' ? parsed.lightDistance : 16
	};
	return {
		v: 2,
		mode: 'single',
		single: {
			name: typeof parsed.tokenName === 'string' ? parsed.tokenName : 'shadow-md',
			layers
		},
		scale: { levels: generateScale(layers, levelCount, levelNames) },
		light: { single: { ...light }, scale: { ...light } },
		dark: defaultState().dark,
		preview: {
			component: typeof parsed.component === 'string' ? parsed.component : 'kartu',
			background: typeof parsed.background === 'string' ? parsed.background : 'terang',
			surface: hexOr(parsed.surface, '#ffffff'),
			customBackground: hexOr(parsed.customBackground, '#e0e7ff'),
			radius: 16
		},
		presetName: typeof parsed.presetName === 'string' ? parsed.presetName : 'Tenang'
	};
}

/**
 * Validasi semua-atau-tidak-sama-sekali; null bila rusak atau versi tidak
 * dikenal. Versi 1 dikenal dan dimigrasikan ke versi 2.
 */
export function decodeState(encoded: string): DesignState | null {
	try {
		const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
		const binary = atob(base64);
		const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
		const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
		if (parsed.v === 1) return migrateV1(parsed);
		if (parsed.v !== 2) return null;
		if (parsed.mode !== 'single' && parsed.mode !== 'scale') return null;
		if (!isToken(parsed.single)) return null;
		const scale = parsed.scale as Record<string, unknown> | null;
		if (!scale || !Array.isArray(scale.levels)) return null;
		if (scale.levels.length < 3 || scale.levels.length > 8) return null;
		if (!scale.levels.every(isToken)) return null;
		const fallback = defaultState();
		const lightRaw = (parsed.light ?? {}) as Record<string, unknown>;
		const previewRaw = (parsed.preview ?? {}) as Record<string, unknown>;
		const str = (v: unknown, fb: string) => (typeof v === 'string' ? v : fb);
		return {
			v: 2,
			mode: parsed.mode,
			single: cleanToken(parsed.single),
			scale: { levels: (scale.levels as ShadowToken[]).map(cleanToken) },
			light: {
				single: cleanLight(lightRaw.single, fallback.light.single),
				scale: cleanLight(lightRaw.scale, fallback.light.scale)
			},
			dark: cleanDark(parsed.dark),
			preview: {
				component: str(previewRaw.component, fallback.preview.component),
				background: str(previewRaw.background, fallback.preview.background),
				surface: hexOr(previewRaw.surface, fallback.preview.surface),
				customBackground: hexOr(previewRaw.customBackground, fallback.preview.customBackground),
				radius:
					typeof previewRaw.radius === 'number' && Number.isFinite(previewRaw.radius)
						? Math.min(64, Math.max(0, previewRaw.radius))
						: fallback.preview.radius
			},
			presetName: str(parsed.presetName, 'Tenang')
		};
	} catch {
		return null;
	}
}

/** Lapisan preset tanpa identitas/keadaan UI, untuk deteksi preset diubah. */
export type PresetLayer = Omit<Layer, 'id' | 'active' | 'locked' | 'name'>;

/** Benar bila lapisan persis preset: nilai sama, semuanya aktif, versi gelap tidak disunting. */
export function layersMatchPreset(layers: Layer[], preset: PresetLayer[]): boolean {
	if (layers.length !== preset.length) return false;
	return layers.every((layer, i) => {
		const p = preset[i];
		return (
			layer.active &&
			!layer.dark &&
			layer.x === p.x &&
			layer.y === p.y &&
			layer.blur === p.blur &&
			layer.spread === p.spread &&
			layer.color.toLowerCase() === p.color.toLowerCase() &&
			layer.opacity === p.opacity &&
			layer.inset === p.inset
		);
	});
}

/** Nama preset untuk ditampilkan; menyimpang dari preset ditandai diubah. */
export function presetDisplayName(name: string, modified: boolean, lang: 'id' | 'en'): string {
	if (!modified || !name) return name;
	return `${name} (${lang === 'id' ? 'diubah' : 'modified'})`;
}

/** Keadaan dari hash tautan berbagi (#d=...); null bila tidak ada/rusak. */
export function stateFromHash(hash: string): DesignState | null {
	const encoded = hash.match(/#d=([A-Za-z0-9_-]+)/)?.[1];
	return encoded ? decodeState(encoded) : null;
}

/** Catat edit baru ke riwayat: tumpukan Ulangi dikosongkan. */
export function commitHistory(
	undoStack: string[],
	lastCommitted: string,
	current: string
): { undoStack: string[]; redoStack: string[]; lastCommitted: string } {
	if (current === lastCommitted) return { undoStack, redoStack: [], lastCommitted };
	return {
		undoStack: [...undoStack.slice(-49), lastCommitted],
		redoStack: [],
		lastCommitted: current
	};
}

/** Atur ulang sebagai satu langkah yang bisa diurungkan. */
export function resetWithUndo(current: DesignState, undoStack: string[]) {
	return {
		doc: defaultState(),
		undoStack: [...undoStack.slice(-49), JSON.stringify(current)]
	};
}
