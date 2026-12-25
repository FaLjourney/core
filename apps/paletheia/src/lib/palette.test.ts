import { describe, expect, it } from 'vitest';
import {
	applyHarmony,
	applyImport,
	decodeState,
	defaultState,
	encodeState,
	exportCss,
	exportDtcg,
	exportHexList,
	exportSvg,
	exportTailwind,
	extractColors,
	parseImportPreview,
	randomize,
	ROLE_NAMES,
	validateNames
} from './palette';

describe('palet awal dan peran', () => {
	it('palet kurasi tetap dengan peran PRD 9.11', () => {
		const state = defaultState();
		expect(state.colors.map((c) => c.name)).toEqual([
			'primary',
			'secondary',
			'accent',
			'surface',
			'text'
		]);
		expect(state.colors.map((c) => c.hex)).toEqual([
			'#264653',
			'#2a9d8f',
			'#e76f51',
			'#faf3e3',
			'#17252b'
		]);
		expect(ROLE_NAMES).toEqual([
			'primary',
			'secondary',
			'accent',
			'surface',
			'text',
			'muted',
			'success',
			'warning'
		]);
		expect(ROLE_NAMES).not.toContain('danger');
	});
});

describe('state URL', () => {
	it('bolak-balik mempertahankan warna, urutan, nama, kunci, harmoni, basis', () => {
		const state = defaultState();
		state.harmony = 'square';
		state.colors[1].locked = true;
		state.colors[0].name = 'brand';
		expect(decodeState(encodeState(state))).toEqual(state);
	});

	it('menolak state rusak atau asing', () => {
		expect(decodeState('')).toBeNull();
		expect(decodeState('v9.abc')).toBeNull();
		expect(decodeState('v1.bukan-base64!!')).toBeNull();
	});
});

describe('acak dan harmoni terkendali', () => {
	it('warna terkunci tidak berubah saat acak, ganti harmoni, dan ganti basis', () => {
		const state = defaultState();
		state.colors[0].locked = true;
		state.colors[2].locked = true;
		let seed = 42;
		const rand = () => {
			seed = (seed * 1103515245 + 12345) % 2147483648;
			return seed / 2147483648;
		};
		for (const next of [
			randomize(state, rand),
			applyHarmony(state, { harmony: 'square' }),
			applyHarmony(state, { base: '#b91c1c' })
		]) {
			expect(next.colors[0].hex).toBe(state.colors[0].hex);
			expect(next.colors[2].hex).toBe(state.colors[2].hex);
			expect(next.colors.map((c) => c.name)).toEqual(state.colors.map((c) => c.name));
		}
	});
});

describe('ekspor', () => {
	it('DTCG 2025.10: $value objek dan skala grup saudara <peran>-scale', () => {
		const state = defaultState();
		const dtcg = JSON.parse(exportDtcg(state, false));
		expect(dtcg.color.primary.$type).toBe('color');
		expect(dtcg.color.primary.$value).toEqual({
			colorSpace: 'srgb',
			components: [0.149, 0.2745, 0.3255],
			hex: '#264653'
		});
		expect(dtcg.color['primary-scale']).toBeUndefined();

		const withScale = JSON.parse(exportDtcg(state, true));
		expect(withScale.color.primary.$value.hex).toBe('#264653');
		const scale = withScale.color['primary-scale'];
		expect(Object.keys(scale)).toEqual([
			'50',
			'100',
			'200',
			'300',
			'400',
			'500',
			'600',
			'700',
			'800',
			'900',
			'950'
		]);
		expect(scale['500'].$value.colorSpace).toBe('srgb');
		expect(scale['500'].$value.hex).toMatch(/^#[0-9a-f]{6}$/);
		expect(scale['500'].$value.components).toHaveLength(3);
	});

	it('CSS, Tailwind v4, dan daftar HEX berasal dari token yang sama', () => {
		const state = defaultState();
		expect(exportCss(state, { scale: false, format: 'hex', prefix: 'color' })).toContain(
			'--color-primary: #264653;'
		);
		expect(exportCss(state, { scale: true, format: 'oklch', prefix: 'brand' })).toContain(
			'--brand-primary-500: oklch('
		);
		const tailwind = exportTailwind(state, { scale: true, format: 'hex' });
		expect(tailwind).toContain('Tailwind v4');
		expect(tailwind).toContain('@theme');
		expect(tailwind).toContain('--color-primary-500:');
		expect(exportHexList(state)).toContain('primary #264653');
	});

	it('SVG mandiri tanpa skrip dan memuat nama + HEX', () => {
		for (const orientation of ['horizontal', 'vertical'] as const) {
			const svg = exportSvg(defaultState(), orientation);
			expect(svg).toContain('<svg');
			expect(svg).toContain('primary');
			expect(svg).toContain('#264653');
			expect(svg).not.toContain('<script');
			expect(svg).not.toMatch(/href=/);
		}
	});

	it('nama duplikat dan tidak valid terdeteksi', () => {
		const state = defaultState();
		state.colors[1].name = 'primary';
		state.colors[2].name = 'nama spasi';
		expect(validateNames(state).length).toBeGreaterThanOrEqual(2);
		expect(validateNames(defaultState())).toEqual([]);
	});
});

describe('impor dengan pratinjau', () => {
	it('bolak-balik DTCG dengan skala tanpa kehilangan nama, nilai, skala', () => {
		const state = defaultState();
		const preview = parseImportPreview(exportDtcg(state, true));
		expect(preview.format).toBe('dtcg');
		expect(preview.errors).toEqual([]);
		expect(preview.candidates).toHaveLength(5);
		const applied = applyImport(preview, [0, 1, 2, 3, 4], 'analogous');
		expect(applied?.colors.map((c) => c.name)).toEqual(state.colors.map((c) => c.name));
		expect(applied?.colors.map((c) => c.hex)).toEqual(state.colors.map((c) => c.hex));
		// Skala impor dipertahankan persis pada ekspor berikutnya.
		expect(JSON.parse(exportDtcg(applied!, true))).toEqual(JSON.parse(exportDtcg(state, true)));
	});

	it('bolak-balik CSS variables dengan skala; token skala bukan warna palet', () => {
		const state = defaultState();
		const css = exportCss(state, { scale: true, format: 'hex', prefix: 'color' });
		const preview = parseImportPreview(css);
		expect(preview.format).toBe('css');
		expect(preview.candidates).toHaveLength(5);
		expect(preview.candidates[0].scale?.['500']).toMatch(/^#[0-9a-f]{6}$/);
		const applied = applyImport(preview, [0, 1, 2, 3, 4], 'analogous');
		expect(exportCss(applied!, { scale: true, format: 'hex', prefix: 'color' })).toBe(css);
	});

	it('bolak-balik daftar HEX', () => {
		const preview = parseImportPreview('#264653, #2a9d8f\n#e76f51');
		expect(preview.format).toBe('hex');
		expect(preview.candidates.map((c) => c.name)).toEqual(['primary', 'secondary', 'accent']);
		expect(applyImport(preview, [0, 1, 2], 'analogous')?.colors).toHaveLength(3);
	});

	it('lebih dari 8 warna tidak dipotong diam-diam; pengguna memilih maks 8', () => {
		const hexes = Array.from(
			{ length: 10 },
			(_, i) => `#${(i * 16).toString(16).padStart(2, '0')}2233`
		);
		const preview = parseImportPreview(hexes.join(' '));
		expect(preview.candidates).toHaveLength(10);
		expect(applyImport(preview, [0, 1, 2, 3, 4, 5, 6, 7, 8], 'analogous')).toBeNull();
		expect(applyImport(preview, [0, 1, 2], 'analogous')?.colors).toHaveLength(3);
	});

	it('kurang dari 3 warna dan nilai tidak valid dilaporkan per token/baris', () => {
		const few = parseImportPreview('#111111 #222222');
		expect(applyImport(few, [0, 1], 'analogous')).toBeNull();
		const bad = parseImportPreview('#264653, #zzzzzz, #2a9d8f, #e76f51');
		expect(bad.candidates).toHaveLength(3);
		expect(bad.errors).toContain('token:#zzzzzz');
		const badCss = parseImportPreview(
			':root {\n--color-primary: #264653;\n--color-secondary: bukan-warna;\n--color-accent: #e76f51;\n--color-surface: #faf3e3;\n}'
		);
		expect(badCss.candidates).toHaveLength(3);
		expect(badCss.errors).toContain('line:3');
		expect(parseImportPreview('halo dunia').candidates).toHaveLength(0);
	});

	it('nama duplikat/tidak aman ditandai dan menghalangi penerapan', () => {
		const preview = parseImportPreview(
			JSON.stringify({
				color: {
					primary: {
						$type: 'color',
						$value: { colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000' }
					},
					'Nama Spasi': { $type: 'color', $value: '#ffffff' },
					accent: { $type: 'color', $value: '#e76f51' },
					surface: { $type: 'color', $value: '#faf3e3' }
				}
			})
		);
		expect(preview.candidates[1].problems).toContain('invalid-name');
		expect(applyImport(preview, [0, 1, 2], 'analogous')).toBeNull();
		expect(applyImport(preview, [0, 2, 3], 'analogous')?.colors).toHaveLength(3);

		const dup = parseImportPreview(
			':root{--color-primary:#111111;--color-primary:#222222;--color-accent:#333333;--color-surface:#444444;}'
		);
		expect(dup.candidates[1].problems).toContain('duplicate-name');
		expect(applyImport(dup, [0, 1, 2], 'analogous')).toBeNull();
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
