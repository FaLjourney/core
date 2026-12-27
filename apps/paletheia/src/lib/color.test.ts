import { describe, expect, it } from 'vitest';
import {
	contrastRatio,
	formatColor,
	generateHarmony,
	HARMONIES,
	parseColorInput,
	parseHex,
	scaleOf,
	similarPairs,
	simulateCvd,
	toHex,
	toOklch
} from './color';

describe('konversi warna', () => {
	it('memparse HEX 3 dan 6 digit, menolak yang rusak', () => {
		expect(parseHex('#abc')).toEqual({ r: 170, g: 187, b: 204 });
		expect(parseHex('2563EB')).toEqual({ r: 37, g: 99, b: 235 });
		expect(parseHex('#12')).toBeNull();
		expect(parseHex('bukan-warna')).toBeNull();
	});

	it('memformat HEX, RGB, HSL, OKLCH dengan sintaks CSS modern', () => {
		expect(formatColor('#2563eb', 'hex')).toBe('#2563EB');
		expect(formatColor('#2563eb', 'rgb')).toBe('rgb(37 99 235)');
		expect(formatColor('#2563eb', 'hsl')).toBe('hsl(221 83% 53%)');
		expect(formatColor('#2563eb', 'oklch')).toMatch(/^oklch\(0\.5\d\d 0\.2\d\d 262\.\d\)$/);
	});

	it('memparse input RGB, HSL, OKLCH dan menandai di luar gamut', () => {
		expect(parseColorInput('rgb(37, 99, 235)')?.hex).toBe('#2563eb');
		// HSL yang dibulatkan boleh bergeser satu tingkat per kanal.
		expect(['#2463eb', '#2563eb']).toContain(parseColorInput('hsl(221 83% 53%)')?.hex);
		const ok = parseColorInput('oklch(0.546 0.215 262.9)');
		expect(ok?.hex).toBe('#2563eb');
		expect(ok?.outOfGamut).toBe(false);
		expect(parseColorInput('oklch(0.7 0.4 20)')?.outOfGamut).toBe(true);
		expect(parseColorInput('rgb(999 0 0)')).toBeNull();
	});

	it('menerima lightness persen di OKLCH, bentuk yang paling umum di CSS', () => {
		expect(parseColorInput('oklch(54.6% 0.215 262.9)')?.hex).toBe('#2563eb');
		expect(parseColorInput('oklch(62.3% 0.214 259.815deg)')?.hex).toMatch(/^#[0-9a-f]{6}$/);
	});

	it('menolak angka yang salah tulis, bukan menghasilkan warna rusak', () => {
		for (const text of [
			'rgb(1.2.3 0 0)',
			'hsl(1..2 50% 50%)',
			'oklch(0.5.1 0.1 20)',
			'oklch(. 0.1 20)'
		])
			expect(parseColorInput(text)).toBeNull();
	});

	it('OKLCH bolak-balik stabil', () => {
		for (const hex of ['#264653', '#e9c46a', '#e76f51', '#000000', '#ffffff']) {
			const o = toOklch(parseHex(hex)!);
			expect(
				parseColorInput(`oklch(${o.l.toFixed(6)} ${o.c.toFixed(6)} ${o.h.toFixed(4)})`)?.hex
			).toBe(hex);
		}
	});
});

describe('harmoni dan skala', () => {
	it('setiap harmoni menghasilkan jumlah diminta tanpa duplikat', () => {
		for (const harmony of [
			'analogous',
			'complementary',
			'split-complementary',
			'triadic',
			'tetradic',
			'square',
			'monochromatic',
			'shades'
		] as const) {
			for (const count of [3, 5, 8]) {
				const colors = generateHarmony('#2563eb', harmony, count);
				expect(colors).toHaveLength(count);
				expect(new Set(colors).size).toBe(count);
				expect(colors[0]).toBe('#2563eb');
			}
		}
	});

	// Basis gelap, sedang, terang, nyaris putih, nyaris hitam, dan abu.
	const BASES = [
		'#264653',
		'#2563eb',
		'#ff70a6',
		'#ff9770',
		'#ffd670',
		'#e9ff70',
		'#70d6ff',
		'#fdfdfd',
		'#050505',
		'#808080'
	];

	it('tidak ada dua warna yang nyaris kembar, di semua harmoni, jumlah, dan basis', () => {
		let seed = 7;
		const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		for (const base of BASES)
			for (const harmony of HARMONIES)
				for (let count = 3; count <= 8; count++)
					for (const jitter of [0, 1, 1, 1])
						expect(
							similarPairs(generateHarmony(base, harmony, count, jitter, rand)),
							`${base} ${harmony} ${count} ${jitter}`
						).toEqual([]);
	});

	it('posisi surface paling terang dan text paling gelap, supaya paletnya bisa dipakai', () => {
		const light = (hex: string) => toOklch(parseHex(hex)!).l;
		for (const base of BASES)
			for (const harmony of HARMONIES) {
				const [, ...rest] = generateHarmony(base, harmony, 5).map(light);
				expect(Math.max(...rest), `${base} ${harmony}`).toBe(rest[2]);
				expect(Math.min(...rest), `${base} ${harmony}`).toBe(rest[3]);
			}
	});

	it('warna terkunci dipertahankan di tempatnya dan tidak digandakan', () => {
		for (const harmony of HARMONIES) {
			// Warna dasar sendiri dikunci di posisi lain: posisi pertama harus mencari variasi.
			const colors = generateHarmony('#ff70a6', harmony, 5, 0, Math.random, [
				undefined,
				undefined,
				'#ff70a6'
			]);
			expect(colors[2]).toBe('#ff70a6');
			expect(similarPairs(colors), harmony).toEqual([]);
		}
	});

	it('tetradik persegi panjang dan Persegi 90° merata, keduanya beda', () => {
		const hues = (colors: string[]) => colors.map((hex) => Math.round(toOklch(parseHex(hex)!).h));
		const base = Math.round(toOklch(parseHex('#2563eb')!).h);
		const rel = (colors: string[]) =>
			hues(colors)
				.slice(0, 4)
				.map((h) => (h - base + 360) % 360)
				.sort((a, b) => a - b);
		// Toleransi ±2° untuk pemetaan gamut dan pembulatan HEX.
		const near = (actual: number[], expected: number[]) =>
			actual.every((h, i) => Math.abs(h - expected[i]) <= 2);
		expect(near(rel(generateHarmony('#2563eb', 'square', 4)), [0, 90, 180, 270])).toBe(true);
		expect(near(rel(generateHarmony('#2563eb', 'tetradic', 4)), [0, 60, 180, 240])).toBe(true);
	});

	it('skala 11 tingkat monoton terang ke gelap', () => {
		const scale = scaleOf('#2563eb');
		expect(scale.map((s) => s.step)).toEqual([
			50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950
		]);
		const lightness = scale.map((s) => toOklch(parseHex(s.hex)!).l);
		for (let i = 1; i < lightness.length; i++) expect(lightness[i]).toBeLessThan(lightness[i - 1]);
		expect(new Set(scale.map((s) => s.hex)).size).toBe(11);
	});
});

describe('kontras dan simulasi', () => {
	it('rasio kontras WCAG terhadap contoh yang diketahui', () => {
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
		expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
		expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
	});

	it('simulasi tidak mengubah warna asal dan akromatopsia jadi abu', () => {
		const original = '#e76f51';
		for (const mode of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] as const) {
			const sim = simulateCvd(original, mode);
			expect(sim).toMatch(/^#[0-9a-f]{6}$/);
		}
		const gray = parseHex(simulateCvd(original, 'achromatopsia'))!;
		expect(gray.r).toBe(gray.g);
		expect(gray.g).toBe(gray.b);
		expect(original).toBe('#e76f51');
	});

	it('mendeteksi pasangan sangat mirip', () => {
		expect(similarPairs(['#2563eb', '#2563ec', '#e9c46a'])).toEqual([[0, 1]]);
		expect(toHex({ r: 37, g: 99, b: 235 })).toBe('#2563eb');
	});
});
