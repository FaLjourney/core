import { describe, expect, it } from 'vitest';
import {
	decodeState,
	defaultState,
	encodeState,
	exportCss,
	exportDtcg,
	exportSvg,
	exportTailwind,
	extractColors,
	parseImport,
	randomize,
	validateNames
} from './palette';

describe('state URL', () => {
	it('bolak-balik mempertahankan warna, urutan, nama, kunci, harmoni, basis', () => {
		const state = defaultState();
		state.colors[1].locked = true;
		state.colors[0].name = 'brand';
		const decoded = decodeState(encodeState(state));
		expect(decoded).toEqual(state);
	});

	it('menolak state rusak atau asing', () => {
		expect(decodeState('')).toBeNull();
		expect(decodeState('v9.abc')).toBeNull();
		expect(decodeState('v1.bukan-base64!!')).toBeNull();
	});
});

describe('acak terkendali', () => {
	it('warna terkunci tidak berubah', () => {
		const state = defaultState();
		state.colors[0].locked = true;
		state.colors[2].locked = true;
		let seed = 42;
		const rand = () => {
			seed = (seed * 1103515245 + 12345) % 2147483648;
			return seed / 2147483648;
		};
		const next = randomize(state, rand);
		expect(next.colors[0].hex).toBe(state.colors[0].hex);
		expect(next.colors[2].hex).toBe(state.colors[2].hex);
		expect(next.colors.map((c) => c.name)).toEqual(state.colors.map((c) => c.name));
	});
});

describe('ekspor dan impor', () => {
	it('DTCG JSON valid dan CSS/Tailwind berasal dari token yang sama', () => {
		const state = defaultState();
		const dtcg = JSON.parse(exportDtcg(state, false));
		expect(dtcg.color.primary.$type).toBe('color');
		expect(dtcg.color.primary.$value).toBe(state.colors[0].hex);
		expect(exportCss(state, { scale: false, format: 'hex', prefix: 'color' })).toContain(
			`--color-primary: ${state.colors[0].hex};`
		);
		expect(exportTailwind(state, { scale: true, format: 'hex' })).toContain('@theme');
		expect(exportTailwind(state, { scale: true, format: 'hex' })).toContain('--color-primary-500:');
		const withScale = JSON.parse(exportDtcg(state, true));
		expect(withScale.color.primary['500'].$value).toMatch(/^#[0-9a-f]{6}$/);
	});

	it('SVG mandiri tanpa skrip dan memuat nama + HEX', () => {
		const svg = exportSvg(defaultState(), 'horizontal');
		expect(svg).toContain('<svg');
		expect(svg).toContain('primary');
		expect(svg).not.toContain('<script');
		expect(svg).not.toMatch(/href=/);
	});

	it('nama duplikat dan tidak valid terdeteksi', () => {
		const state = defaultState();
		state.colors[1].name = 'primary';
		state.colors[2].name = 'nama spasi';
		const problems = validateNames(state);
		expect(problems.length).toBeGreaterThanOrEqual(2);
		expect(validateNames(defaultState())).toEqual([]);
	});

	it('impor HEX, DTCG, CSS variables; kesalahan dilaporkan', () => {
		expect(parseImport('#264653, #2a9d8f\n#e9c46a').colors).toHaveLength(3);
		const dtcg = exportDtcg(defaultState(), false);
		expect(parseImport(dtcg).colors?.map((c) => c.name)).toContain('primary');
		const css = exportCss(defaultState(), { scale: false, format: 'hex', prefix: 'color' });
		expect(parseImport(css).colors).toHaveLength(5);
		expect(parseImport('halo dunia').colors).toBeNull();
		expect(parseImport('#111111 #222222').error).toBeTruthy();
	});
});

describe('ekstraksi warna', () => {
	it('mengelompokkan piksel jadi warna berbeda, abaikan transparan', () => {
		const pixels = new Uint8ClampedArray([
			38, 70, 83, 255, 40, 72, 85, 255, 233, 196, 106, 255, 231, 111, 81, 255, 0, 0, 0, 0
		]);
		const colors = extractColors(pixels, 3);
		expect(colors).toHaveLength(3);
		expect(new Set(colors).size).toBe(3);
	});
});
