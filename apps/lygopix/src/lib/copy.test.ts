import { describe, expect, it } from 'vitest';
import { copy } from './copy.ts';

type Text = string | ((...args: unknown[]) => string);

/** Ratakan satu bahasa jadi [kunci, teks], misalnya ['errors.zip', '…'] atau ['faq.0.1', '…']. */
function flatten(value: object, path = ''): [string, Text][] {
	return Object.entries(value).flatMap(([key, child]) =>
		typeof child === 'object' ? flatten(child, `${path}${key}.`) : [[`${path}${key}`, child]]
	);
}

const keys = (value: object) =>
	flatten(value)
		.map(([key]) => key)
		.sort();

describe('copy', () => {
	it('kunci id dan en sama persis, termasuk errors, dan jumlah FAQ sama', () => {
		expect(keys(copy.en)).toEqual(keys(copy.id));
		expect(copy.en.faq).toHaveLength(copy.id.faq.length);
	});

	it.each(['id', 'en'] as const)('%s: tidak ada teks kosong, fungsi memuat argumennya', (lang) => {
		for (const [key, text] of flatten(copy[lang])) {
			const count = typeof text === 'function' ? text.length : 0;
			const args = Array.from({ length: count }, (_, i) => `argumen-${i}`);
			const result = typeof text === 'function' ? text(...args) : text;
			expect(result.trim(), key).not.toBe('');
			for (const arg of args) expect(result, key).toContain(arg);
		}
	});

	it('ringkasan batch: bentuk tunggal Inggris dan saat tidak ada yang mengecil', () => {
		expect(copy.en.batchSummary(1, 1, '4 MB', '1 MB', '3 MB', 1)).toBe(
			'1 file · original 4 MB · result 1 MB · saved 3 MB from 1 file that got smaller'
		);
		expect(copy.en.batchSummary(2, 2, '1 KB', '3 KB', '0 B', 0)).toMatch(
			/^2 files .* none got smaller$/
		);
		expect(copy.id.batchSummary(2, 3, '1 KB', '3 KB', '0 B', 0)).toMatch(
			/tidak ada yang mengecil$/
		);
	});
});
