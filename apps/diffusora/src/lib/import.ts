/**
 * Impor CSS. Tempelan dipotong jadi pasangan nama dan nilai, lalu browser yang memahami nilainya.
 * Teksnya hanya pernah jadi nilai gaya satu elemen uji, tidak pernah jadi HTML atau stylesheet.
 */
import type { PresetLayer } from './shadow';

/** Batas alat: lapisan per bayangan, dan level per skala. */
const MAX = 8;

/** `--variabel`, kelas, atau kosong; lalu nilai mentahnya. */
type Declaration = [name: string, value: string];

interface Block {
	/** Kelas yang diberi bayangan oleh blok ini; kosong bila tidak ada. */
	name: string;
	/** Di dalam `@theme` milik Tailwind. */
	theme: boolean;
	list: Declaration[];
}

export interface ImportedShadow {
	name: string;
	layers: PresetLayer[];
	/** Yang berubah supaya muat di alat: lapisan ke-9 dibuang, pecahan dibulatkan, angka dijepit. */
	cut: boolean;
	rounded: boolean;
	clamped: boolean;
}

const DECLARATION = /(?:^|[\s;{}])(--[^\s:;{}]+|(?:-\w+-)?box-shadow)\s*:([^]*)/i;
/** Kelas pertama di tiap bagian selektor; `47.5em` bukan kelas. */
const CLASS = /(?:^|[\s>+~])[^\s>+~.]*\.((?!\d)(?:\\.|[^\s>+~.:#,()[\]'"\\])+)/g;

/** Deklarasi bayangan dan variabel per blok, urut seperti di teksnya kecuali `@theme` di depan. */
export function readBlocks(css: string): Block[] {
	// Komentar yang tidak ditutup berlaku sampai akhir teks, sama seperti di CSS. `//` milik SCSS.
	let text = css.replace(/\/\*[^]*?(?:\*\/|$)|(^|[\s;{}])\/\/.*/g, '$1 ');
	if (!DECLARATION.test(text)) text = `box-shadow:${text}`;

	const root: Block = { name: '', theme: false, list: [] };
	const blocks = [root];
	const stack = [root];
	for (const [, body, end] of text.matchAll(/([^{};]*)([{};]?)/g)) {
		const block = stack.at(-1)!;
		if (end === '{') {
			// Bagian terakhir selektor yang diberi bayangan: `.dark .kartu` bernama kartu.
			const own = body.includes('&') ? [] : [...body.split(',', 1)[0].matchAll(CLASS)];
			stack.push({
				name: own.at(-1)?.[1] ?? block.name,
				theme: block.theme || /@theme\b/.test(body),
				list: []
			});
			blocks.push(stack.at(-1)!);
			continue;
		}
		const [, property, value] = body.match(DECLARATION) ?? [];
		if (property)
			block.list.push([
				property.startsWith('--') ? property : block.name,
				value.replace(/!\s*important\s*$/i, '').trim()
			]);
		if (end === '}' && stack.length > 1) stack.pop();
	}
	return blocks.sort((a, b) => Number(b.theme) - Number(a.theme));
}

/** `--Shadow_Card` jadi `shadow-card`, pola nama yang diterima alat. */
export function tokenName(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-/, '')
		.replace(/^(?=\d)/, 'shadow-')
		.slice(0, 60)
		.replace(/-$/, '');
}

/** Bentuk terhitung sama di semua browser: warna, empat panjang dalam px, lalu inset. */
const LAYER = /([a-z-]+\([^)]*\)) (\S+)px (\S+)px (\S+)px (\S+)px( inset)?/g;
const NUMBER = /none|-?[\d.]+(?:e[-+]?\d+)?/g;
const VARIABLE = /--[^\s,()]+/g;
/** Variabel kerja kelas Tailwind; `--tw-shadow-md` bukan, itu tema proyek yang memakai `prefix(tw)`. */
const INTERNAL =
	/^--tw-(?:inset-)?(?:shadow|ring)(?:-(?:color|colored|alpha|inset|shadow|offset-\w+))?$/;
/** Nilai yang isinya cuma satu variabel: nama kedua untuk bayangan yang sama. */
const ALIAS = /^var\(\s*(--[^\s,()]+)\s*\)$/;
/** Nilai bawaan ditulis satu-satu: `all: initial` di WebKit membuat box-shadow selalu none. */
const NEUTRAL =
	'display: none; color: #000; color-scheme: light; font-size: 16px; forced-color-adjust: none';
/** Pengisi kosong Tailwind, ikut terbawa bila nilainya disalin dari DevTools. */
const EMPTY = 'rgba(0, 0, 0, 0) 0px 0px 0px 0px';

/** Baca `getComputedStyle(…).boxShadow`; tanpa lapisan bila `none`. */
export function parseShadow(
	computed: string,
	toSrgb: (color: string) => string
): Omit<ImportedShadow, 'name'> {
	let rounded = false;
	let clamped = false;
	const whole = (value: number) => {
		// Tiga desimal cukup untuk membuang galat hitungan: 0.07 * 100 = 7.000000000000001.
		const tidy = Number(value.toFixed(3));
		rounded ||= !Number.isInteger(tidy);
		return Math.round(tidy);
	};
	const fit = (value: number, max: number, min = -max) => {
		clamped ||= value > max || value < min;
		return Math.min(max, Math.max(min, value)) || 0;
	};

	const all = [...computed.matchAll(LAYER)].filter(([layer]) => layer !== EMPTY);
	const layers = all.slice(0, MAX).map(([, color, x, y, blur, spread, inset]) => {
		// rgb() dibaca langsung: color-mix di Chromium membulatkan alpha-nya ke 8 bit.
		const legacy = color.startsWith('rgb');
		const numbers = (legacy ? color : toSrgb(color)).match(NUMBER)!;
		const [r, g, b, alpha = 1] = numbers.map((n) => Number(n) || 0);
		const channel = (value: number) =>
			fit(Math.round(legacy ? value : value * 255), 255, 0)
				.toString(16)
				.padStart(2, '0');
		return {
			x: fit(whole(Number(x)), 200),
			y: fit(whole(Number(y)), 200),
			blur: fit(whole(Number(blur)), 200, 0),
			spread: fit(whole(Number(spread)), 100),
			color: `#${channel(r)}${channel(g)}${channel(b)}`,
			opacity: fit(whole(alpha * 100), 100, 0),
			inset: Boolean(inset)
		};
	});
	return { layers, cut: all.length > MAX, rounded, clamped };
}

export interface Reading {
	/** Jumlah bayangan di tempelan; yang dipakai satu, atau skala tiga sampai delapan. */
	found: number;
	shadows: ImportedShadow[];
	/** Ada nama yang muncul lagi dengan bayangan lain, biasanya versi tema gelapnya. */
	repeated: boolean;
	/** Ada bayangan yang tidak terbaca karena variabel di dalamnya tidak ikut ditempel. */
	missing: boolean;
}

export function readShadows(css: string): Reading {
	const probe = document.createElement('div');
	document.body.append(probe);
	const computed = getComputedStyle(probe);
	const toSrgb = (color: string) => {
		probe.style.backgroundColor = `color-mix(in srgb, ${color}, ${color})`;
		return computed.backgroundColor;
	};

	const blocks = readBlocks(css);
	const first = new Map(blocks.flatMap((block) => block.list).reverse());
	const seen = new Map<string, string>();
	const found: ImportedShadow[] = [];
	let repeated = false;
	let missing = false;
	for (const { name: rule, theme, list } of blocks) {
		const own = new Map(list);
		for (const [raw, value] of list) {
			// Bahan internal kelas Tailwind, bukan token: bayangannya terbaca dari box-shadow kelasnya.
			if (raw.startsWith('--tw-') && (rule || own.has(''))) continue;
			const source = value.match(ALIAS)?.[1] ?? raw;
			const alias = source !== raw;
			// Yang dipakai nama aslinya, kecuali di @theme: di sana nama keduanya yang jadi kelas.
			if (alias && (seen.has(tokenName(source)) || (!theme && first.has(source)))) continue;

			probe.style.cssText = NEUTRAL;
			// Set ini bertambah selagi dibaca: variabel di dalam variabel ikut terpasang.
			const used = new Set(value.match(VARIABLE));
			let absent = false;
			for (const variable of used) {
				// Bahan kelas Tailwind hanya berlaku di kelasnya; yang tidak diisi di sana lapisan kosong.
				const internal = INTERNAL.test(variable);
				const given = own.get(variable) ?? (internal ? undefined : first.get(variable));
				absent ||= given === undefined && !internal;
				const fallback = internal && variable.endsWith('-shadow') ? '0 0 #0000' : 'initial';
				// Yang tidak ikut ditempel dikosongkan supaya tidak terisi variabel halaman ini.
				// Teks kosong menghapus variabelnya, padahal `--x: ;` sah di CSS.
				probe.style.setProperty(variable, given === undefined ? fallback : given || ' ');
				for (const inner of given?.match(VARIABLE) ?? []) used.add(inner);
			}
			probe.style.boxShadow = value;
			const before = computed.boxShadow;
			const shadow = parseShadow(before, toSrgb);
			if (!shadow.layers.length) {
				missing ||= absent && (!raw.startsWith('--') || /shadow|elevation/i.test(raw));
				continue;
			}
			// `8px 16px` juga sah sebagai box-shadow; variabel tanpa warna sendiri hampir pasti padding.
			probe.style.color = '#fff';
			if (raw.startsWith('--') && computed.boxShadow !== before) continue;

			const name = tokenName(raw);
			const layers = JSON.stringify(shadow.layers);
			// Deklarasi polos tidak punya nama: yang berbeda isinya tetap bayangan sendiri.
			if (name ? seen.has(name) : seen.get(name) === layers) {
				repeated ||= seen.get(name) !== layers;
				continue;
			}
			seen.set(name, layers).set(tokenName(source), layers);
			found.push({ name, ...shadow });
		}
	}
	probe.remove();
	const shadows = found.slice(0, found.length < 3 ? 1 : MAX);
	return { found: found.length, shadows, repeated, missing };
}
