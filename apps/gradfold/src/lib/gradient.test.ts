import { describe, expect, it } from 'vitest';
import { defaultGradient, gradientCss, presets, randomStops, textContrast } from './gradient';

describe('gradientCss', () => {
	it('linear memakai sudut dan interpolasi OKLCH bawaan', () => {
		expect(gradientCss(defaultGradient)).toContain('linear-gradient(135deg in oklch shorter hue,');
		expect(gradientCss(defaultGradient)).toContain('#a21caf 42%');
	});

	it('sRGB tanpa klausa interpolasi', () => {
		const css = gradientCss({ ...defaultGradient, space: 'srgb' });
		expect(css).not.toContain('in oklch');
	});

	it('radial dan conic memakai pusat', () => {
		expect(gradientCss({ ...defaultGradient, type: 'radial' })).toContain(
			'radial-gradient(ellipse farthest-corner at 50% 50%'
		);
		expect(gradientCss({ ...defaultGradient, type: 'conic' })).toContain(
			'conic-gradient(from 135deg at 50% 50%'
		);
	});

	it('opacity di bawah 100 menjadi rgb alpha', () => {
		const css = gradientCss({
			...defaultGradient,
			stops: [
				{ color: '#a21caf', position: 0, opacity: 50 },
				{ color: '#000000', position: 100, opacity: 100 }
			]
		});
		expect(css).toContain('rgb(162 28 175 / 0.5) 0%');
	});
});

describe('presets', () => {
	it('tepat 48, 36 dari palet Valchora dan 12 Gradfold', () => {
		expect(presets).toHaveLength(48);
		expect(presets.filter((p) => p.source === 'valchora')).toHaveLength(36);
		expect(presets.filter((p) => p.source === 'gradfold')).toHaveLength(12);
		expect(new Set(presets.map((p) => p.id)).size).toBe(48);
	});
});

describe('randomStops dan textContrast', () => {
	it('seed sama menghasilkan stop sama', () => {
		expect(randomStops(75127)).toEqual(randomStops(75127));
		expect(randomStops(1)).not.toEqual(randomStops(2));
	});

	it('kontras teks putih di atas hitam 21', () => {
		const result = textContrast([{ color: '#000000', position: 0, opacity: 100 }]);
		expect(result.white).toBeCloseTo(21, 0);
		expect(result.black).toBeCloseTo(1, 0);
	});
});

import {
	decodeState,
	dtcgToken,
	encodeState,
	parsePaletteImport,
	tailwindExport
} from './gradient';

describe('state hash dan ekspor token', () => {
	it('encode lalu decode kembali sama', () => {
		expect(decodeState(encodeState(defaultGradient))).toEqual(defaultGradient);
	});

	it('hash rusak atau versi asing ditolak utuh', () => {
		expect(decodeState('bukan-base64!!')).toBeNull();
		expect(decodeState(encodeState({ ...defaultGradient, stops: [] }))).toBeNull();
	});

	it('token DTCG dan Tailwind memuat gradient yang sama', () => {
		expect(dtcgToken(defaultGradient)).toContain('"gradfold.css"');
		expect(tailwindExport(defaultGradient)).toContain('--background-image-gradient:');
	});

	it('impor palet bentuk umum', () => {
		expect(parsePaletteImport('{"colors":["#ff0000","00ff00","#0000ff"]}')).toHaveLength(3);
		expect(parsePaletteImport('["#111111","#eeeeee"]')?.[0].color).toBe('#111111');
		expect(parsePaletteImport('{"bukan":"warna"}')).toBeNull();
		expect(parsePaletteImport('bukan json')).toBeNull();
	});
});

import { colorToHex, parseGradientImport } from './gradient';

describe('perbaikan audit ekspor', () => {
	it('impor stop di luar rentang ditolak utuh', () => {
		expect(
			parsePaletteImport(
				'{"stops":[{"color":"#ff0000","position":999,"opacity":999},{"color":"#0000ff","position":0,"opacity":100}]}'
			)
		).toBeNull();
		expect(
			parsePaletteImport('{"stops":[{"color":"#ff0000","position":0,"opacity":100}]}')
		).toBeNull();
	});

	it('warna duplikat dan hex 3 digit dipertahankan', () => {
		expect(parsePaletteImport('["#f00","#ff0000","#0000ff"]')).toHaveLength(3);
	});

	it('JSON ekspor sendiri dapat diimpor kembali utuh', () => {
		const text = JSON.stringify({ version: 1, gradient: defaultGradient });
		expect(parseGradientImport(text)).toEqual(defaultGradient);
	});

	it('hash dengan padding diterima, nilai luar rentang ditolak', () => {
		expect(decodeState(encodeState(defaultGradient) + '==')).toEqual(defaultGradient);
		expect(decodeState(encodeState({ ...defaultGradient, angle: 9999 }))).toBeNull();
	});

	it('warna rgb/hsl/oklch dibaca, luar gamut ditandai', () => {
		expect(colorToHex('rgb(255 0 0)')?.hex).toBe('#ff0000');
		expect(colorToHex('hsl(120 100% 50%)')?.hex).toBe('#00ff00');
		expect(colorToHex('oklch(0.628 0.258 29.23)')?.hex).toBe('#ff0000');
		expect(colorToHex('oklch(0.7 0.35 30)')?.outOfGamut).toBe(true);
		expect(colorToHex('bukan warna')).toBeNull();
	});
});
