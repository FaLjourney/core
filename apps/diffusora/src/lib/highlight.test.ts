import { describe, expect, it } from 'vitest';
import { highlight } from './highlight';
import {
	defaultState,
	exportText,
	type DarkSettings,
	type ExportFormat,
	type Layer
} from './shadow';

const { single, scale } = defaultState();
const layer = (change: Partial<Layer>): Layer => ({ ...single.layers[0], ...change });
const token = {
	name: 'shadow-kartu',
	layers: [
		layer({ x: 1, y: 2, blur: 3, spread: 4, opacity: 5 }),
		layer({ x: 9, active: false }),
		layer({ x: -23, y: 40, blur: 0, spread: -8, opacity: 90, inset: true })
	]
};
const formats: ExportFormat[] = ['css', 'deklarasi', 'variabel', 'tailwind', 'dtcg'];
const dark: DarkSettings = { enabled: true, edge: true, via: 'media' };
const tones = (text: string, format: ExportFormat, nth: number) =>
	Object.fromEntries(
		highlight(text, format, nth)
			.filter((segment) => segment.tone)
			.map((segment) => [segment.tone, segment.text])
	);

describe('sorot angka lapisan di kode', () => {
	it('gabungan potongan selalu sama dengan teks yang disalin', () => {
		for (const format of formats) {
			for (const mode of ['single', 'scale'] as const) {
				for (const settings of [undefined, dark]) {
					const text = exportText(format, mode, token, scale.levels, 'id', settings);
					for (const nth of [-1, 0, 1, 5, 99]) {
						const joined = highlight(text, format, nth)
							.map((segment) => segment.text)
							.join('');
						expect(joined).toBe(text);
					}
				}
			}
		}
	});

	it('menandai lapisan aktif yang dipilih, termasuk nilai negatif dan inset', () => {
		const css = exportText('css', 'single', token, []);
		expect(tones(css, 'css', 0)).toEqual({
			x: '1px',
			y: '2px',
			blur: '3px',
			spread: '4px',
			opacity: '0.05'
		});
		expect(tones(css, 'css', 1)).toEqual({
			x: '-23px',
			y: '40px',
			blur: '0px',
			spread: '-8px',
			opacity: '0.90'
		});
		expect(tones(exportText('dtcg', 'single', token, []), 'dtcg', 1)).toEqual({
			x: '-23',
			y: '40',
			blur: '0',
			spread: '-8',
			opacity: '0.9'
		});
	});

	it('tidak menandai apa pun bila lapisannya nonaktif', () => {
		const css = exportText('css', 'single', token, []);
		expect(tones(css, 'css', -1)).toEqual({});
	});
});
