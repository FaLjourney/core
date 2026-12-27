import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const palette = ['#8d99ae', '#2b2d42', '#edf2f4', '#ef233c', '#d90429'];
const css = readFileSync('src/app.css', 'utf8');

type Rgb = [number, number, number];

/** Pisahkan argumen fungsi CSS di koma terluar saja. */
function split(text: string): string[] {
	let depth = 0;
	const parts = [''];
	for (const char of text) {
		depth += char === '(' ? 1 : char === ')' ? -1 : 0;
		if (char === ',' && depth === 0) parts.push('');
		else parts[parts.length - 1] += char;
	}
	return parts;
}

/** Nilai token di app.css untuk satu tema: menghitung var(), light-dark(), dan color-mix(). */
function color(value: string, theme: 0 | 1): Rgb {
	const text = value.trim();
	if (text.startsWith('#')) {
		return [1, 3, 5].map((at) => parseInt(text.slice(at, at + 2), 16)) as Rgb;
	}
	const [, name, body] = text.match(/^([\w-]+)\(([\s\S]*)\)$/)!;
	if (name === 'var') {
		return color(css.match(new RegExp(`\\s${body.trim()}:([^;]+);`))![1], theme);
	}
	const args = split(body);
	if (name === 'light-dark') return color(args[theme], theme);
	const [, first, percent] = args[1].trim().match(/^([\s\S]+?)\s(\d+)%$/)!;
	const [a, b] = [color(first, theme), color(args[2], theme)];
	return a.map((channel, i) => (channel * +percent + b[i] * (100 - +percent)) / 100) as Rgb;
}

function contrast(a: Rgb, b: Rgb): number {
	const [high, low] = [a, b]
		.map((rgb) => {
			const [red, green, blue] = rgb.map((channel) => {
				const c = channel / 255;
				return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
		})
		.sort((x, y) => y - x);
	return (high + 0.05) / (low + 0.05);
}

describe('palet', () => {
	it('tidak ada warna keenam di antarmuka, logo, atau favicon', () => {
		const files = ['src', 'static']
			.flatMap((dir) =>
				readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((file) => `${dir}/${file}`)
			)
			.filter((file) => /\.(css|svelte|html|svg)$/.test(file));
		const used = files.flatMap(
			(file) => readFileSync(file, 'utf8').match(/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/gi) ?? []
		);
		// #ffffff hanya nilai awal warna latar JPEG, bukan warna antarmuka.
		expect(new Set(used.filter((value) => value !== '#ffffff'))).toEqual(new Set(palette));
	});

	it.each([
		['terang', 0],
		['gelap', 1]
	] as const)('kontras mode %s', (_, theme) => {
		const ratio = (a: string, b: string) =>
			contrast(color(`var(--${a})`, theme), color(`var(--${b})`, theme));
		// Teks biasa.
		for (const pair of [
			['color-text', 'color-background'],
			['color-muted', 'color-background'],
			['color-on-accent', 'color-accent'],
			['muted-on-navy', 'navy'],
			['navy', 'grey']
		]) {
			expect(ratio(pair[0], pair[1]), pair.join(' di ')).toBeGreaterThanOrEqual(4.5);
		}
		// Huruf besar, grafis, dan garis kontrol.
		for (const pair of [
			['color-highlight', 'color-background'],
			['color-highlight', 'navy'],
			['color-control', 'color-background']
		]) {
			expect(ratio(pair[0], pair[1]), pair.join(' di ')).toBeGreaterThanOrEqual(3);
		}
	});
});
