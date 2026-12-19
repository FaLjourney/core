import { describe, expect, it } from 'vitest';
import {
	decodeState,
	defaultLevelNames,
	encodeState,
	exportText,
	scaleLevels,
	shadowValue,
	validateNames,
	warnings,
	type DesignState,
	type Layer
} from './shadow';

const layer: Layer = {
	id: 1,
	x: 0,
	y: 12,
	blur: 32,
	spread: -8,
	color: '#1e1b4b',
	opacity: 18,
	inset: false,
	active: true,
	locked: false
};

const state: DesignState = {
	v: 1,
	layers: [layer],
	presetName: 'Tenang',
	background: 'pola',
	component: 'kartu',
	lightAngle: 135,
	lightDistance: 16,
	levelCount: 5,
	levelNames: ['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl'],
	tokenName: 'shadow-md',
	customBackground: '#e0e7ff',
	surface: '#ffffff'
};

describe('shadow', () => {
	it('membuat nilai box-shadow dari lapisan aktif saja', () => {
		expect(shadowValue([layer, { ...layer, id: 2, active: false }])).toBe(
			'0px 12px 32px -8px rgb(30 27 75 / 0.18)'
		);
		expect(shadowValue([{ ...layer, active: false }])).toBe('none');
	});

	it('skala elevasi 3 sampai 8 level dengan nama sendiri', () => {
		expect(scaleLevels([layer], 3, ['a', 'b', 'c']).map((l) => l.name)).toEqual(['a', 'b', 'c']);
		expect(scaleLevels([layer], 99, []).length).toBe(8);
		expect(scaleLevels([layer], 1, []).length).toBe(3);
	});

	it('ekspor empat format dari model yang sama', () => {
		const levels = scaleLevels([layer], 5, state.levelNames);
		expect(exportText('css', [layer], levels, 'shadow-md')).toContain('box-shadow:');
		expect(exportText('variabel', [layer], levels, 'shadow-md')).toContain('--shadow-md:');
		expect(exportText('tailwind', [layer], levels, 'shadow-md')).toContain('@theme');
		const dtcg = JSON.parse(exportText('dtcg', [layer], levels, 'shadow-md'));
		expect(dtcg.shadow.$type).toBe('shadow');
		expect(dtcg.shadow.md.$type).toBeUndefined();
		expect(dtcg.shadow.md.$value[0].blur).toEqual({ value: 32, unit: 'px' });
	});

	it('state bolak-balik lewat hash dan menolak yang rusak', () => {
		expect(decodeState(encodeState(state))).toEqual(state);
		expect(decodeState('bukan-base64!!')).toBeNull();
		expect(decodeState(encodeState({ ...state, v: 2 as 1 }))).toBeNull();
	});

	it('peringatan berbasis aturan', () => {
		expect(warnings([{ ...layer, blur: 150 }], 'id').join(' ')).toContain('Blur');
		expect(warnings([layer], 'id')).toEqual([]);
	});
});

const insetLayer: Layer = {
	...layer,
	id: 2,
	x: 2,
	y: 3,
	blur: 4,
	spread: 0,
	color: '#ff6b6b',
	opacity: 50,
	inset: true
};

function encodeRaw(value: unknown): string {
	return encodeState(value as DesignState);
}

describe('decodeState menolak secara utuh', () => {
	it('hash terpotong, bukan JSON, dan versi asing', () => {
		const good = encodeState(state);
		expect(decodeState(good.slice(0, Math.floor(good.length / 2)))).toBeNull();
		expect(decodeState(btoa('halo dunia'))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, v: 0 }))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, v: '1' }))).toBeNull();
		expect(decodeState('')).toBeNull();
	});

	it('layers bukan array atau kosong', () => {
		expect(decodeState(encodeRaw({ ...state, layers: 'satu' }))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, layers: [] }))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, layers: null }))).toBeNull();
	});

	it('satu lapisan rusak membatalkan seluruh state', () => {
		const rusak: unknown[] = [
			{ ...layer, x: '12' },
			{ ...layer, blur: null },
			{ ...layer, color: 'merah' },
			{ ...layer, color: '#fff' },
			{ ...layer, inset: 'ya' },
			{ ...layer, active: 1 },
			{ ...layer, opacity: undefined },
			null,
			'lapisan'
		];
		for (const bad of rusak) {
			expect(decodeState(encodeRaw({ ...state, layers: [layer, bad] }))).toBeNull();
		}
	});

	it('bolak-balik setia termasuk unicode, inset, dan terkunci', () => {
		const kaya: DesignState = {
			...state,
			layers: [layer, { ...insetLayer, locked: true, active: false }],
			presetName: 'Senja é — kustom',
			levelCount: 8,
			levelNames: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
		};
		expect(decodeState(encodeState(kaya))).toEqual(kaya);
	});

	it('medan skalar yang hilang atau salah tipe diganti bawaan, levelCount dijepit', () => {
		const decoded = decodeState(
			encodeRaw({ v: 1, layers: [layer], levelCount: 99, lightAngle: 'miring' })
		);
		expect(decoded?.levelCount).toBe(8);
		expect(decoded?.lightAngle).toBe(135);
		expect(decoded?.presetName).toBe('Tenang');
		expect(decodeState(encodeRaw({ ...state, levelCount: 1 }))?.levelCount).toBe(3);
	});
});

describe('scaleLevels di batas', () => {
	it('3 level terpusat di faktor 1', () => {
		const levels = scaleLevels([layer], 3, []);
		expect(levels.map((l) => l.factor)).toEqual([0.5, 1, 1.75]);
		expect(levels[1].value).toContain('0px 12px 32px -8px');
	});

	it('8 level memakai seluruh tabel faktor', () => {
		const levels = scaleLevels([layer], 8, []);
		expect(levels.map((l) => l.factor)).toEqual([0.25, 0.5, 1, 1.75, 2.75, 3.75, 4.75, 5.75]);
		expect(levels.map((l) => l.name)).toEqual([
			'shadow-xs',
			'shadow-sm',
			'shadow-md',
			'shadow-lg',
			'shadow-xl',
			'shadow-2xl',
			'shadow-3xl',
			'shadow-4xl'
		]);
	});

	it('5 level: shadow-md faktor 1, nama kosong jatuh ke bawaan', () => {
		const levels = scaleLevels([layer], 5, ['', '  ', 'shadow-md']);
		expect(levels[2]).toMatchObject({ name: 'shadow-md', factor: 1 });
		expect(levels[0].name).toBe('shadow-xs');
		expect(levels[1].name).toBe('shadow-sm');
	});

	it('lapisan nonaktif tidak ikut skala, tanpa lapisan aktif nilainya none', () => {
		const levels = scaleLevels([layer, { ...insetLayer, active: false }], 5, []);
		expect(levels[2].value).not.toContain('inset');
		expect(scaleLevels([{ ...layer, active: false }], 5, [])[2].value).toBe('none');
	});
});

describe('exportText nilai persis', () => {
	const layers = [layer, insetLayer];
	const levels = scaleLevels(layers, 5, state.levelNames);

	it('css: kelas dari token, inset dan alpha ikut', () => {
		const css = exportText('css', layers, levels, 'shadow-md');
		expect(css).toContain('.bayangan-md {');
		expect(css).toContain(
			'box-shadow: 0px 12px 32px -8px rgb(30 27 75 / 0.18), inset 2px 3px 4px 0px rgb(255 107 107 / 0.50);'
		);
		expect(exportText('css', layers, levels, '  ')).toContain('.bayangan-md {');
	});

	it('variabel dan tailwind: nilai level md memakai alpha terskala', () => {
		for (const format of ['variabel', 'tailwind'] as const) {
			const text = exportText(format, layers, levels, 'shadow-md');
			expect(text).toContain('--shadow-md: 0px 12px 32px -8px rgb(30 27 75 / 0.21)');
			expect(text).toContain('inset 2px 3px 4px 0px rgb(255 107 107 / 0.55)');
			expect(text).toContain('--shadow-xl:');
		}
		expect(exportText('variabel', layers, levels, 'shadow-md')).toContain(':root {');
	});

	it('dtcg 2025.10: $type di grup, warna objek, alpha sama dengan skala CSS', () => {
		const dtcg = JSON.parse(exportText('dtcg', layers, levels, 'shadow-md'));
		expect(Object.keys(dtcg.shadow)).toEqual(['$type', 'xs', 'sm', 'md', 'lg', 'xl']);
		expect(dtcg.shadow.$type).toBe('shadow');
		expect(dtcg.shadow.md.$value).toHaveLength(2);
		expect(dtcg.shadow.md.$value[0]).toEqual({
			color: { colorSpace: 'srgb', components: [0.1176, 0.1059, 0.2941], alpha: 0.21 },
			offsetX: { value: 0, unit: 'px' },
			offsetY: { value: 12, unit: 'px' },
			blur: { value: 32, unit: 'px' },
			spread: { value: -8, unit: 'px' },
			inset: false
		});
		expect(dtcg.shadow.md.$value[1].inset).toBe(true);
		expect(dtcg.shadow.md.$value[1].color.alpha).toBe(0.55);
		expect(dtcg.shadow.xl.$value[0].blur).toEqual({ value: 88, unit: 'px' });
		expect(dtcg.shadow.xl.$value[0].color.alpha).toBe(0.36);
		// Alpha DTCG persis alpha CSS level yang sama.
		const cssAlpha = /--shadow-xl: [^;]*?\/ ([0-9.]+)\)/.exec(
			exportText('variabel', layers, levels, 'shadow-md')
		)?.[1];
		expect(dtcg.shadow.xl.$value[0].color.alpha).toBe(Number(cssAlpha));
	});

	it('dtcg: nama kustom tanpa awalan shadow- dipakai utuh sebagai kunci', () => {
		const kustom = scaleLevels(layers, 3, ['kartu', 'modal', 'shadow-lg']);
		const dtcg = JSON.parse(exportText('dtcg', layers, kustom, 'shadow-md'));
		expect(Object.keys(dtcg.shadow)).toEqual(['$type', 'kartu', 'modal', 'lg']);
	});

	it('tanpa lapisan aktif: CSS/variabel/Tailwind none, DTCG ditahan menyebut token', () => {
		const mati = [{ ...layer, active: false }];
		const levelsMati = scaleLevels(mati, 5, state.levelNames);
		expect(exportText('css', mati, levelsMati, 'shadow-md')).toContain('box-shadow: none;');
		expect(exportText('variabel', mati, levelsMati, 'shadow-md')).toContain('--shadow-md: none;');
		expect(exportText('tailwind', mati, levelsMati, 'shadow-md')).toContain('--shadow-md: none;');
		expect(() => exportText('dtcg', mati, levelsMati, 'shadow-md')).toThrow(/shadow-md/);
		expect(() => exportText('dtcg', mati, levelsMati, 'shadow-md')).toThrow(
			/tidak punya lapisan aktif/
		);
	});

	it('dtcg: kunci ganda setelah awalan dibuang ditahan, tidak menimpa diam-diam', () => {
		const tabrakan = [
			{ name: 'shadow-md', factor: 1, value: 'x' },
			{ name: 'md', factor: 1, value: 'x' }
		];
		expect(() => exportText('dtcg', layers, tabrakan, 'shadow-md')).toThrow(/bertabrakan/);
	});
});

describe('warnings aturan lengkap', () => {
	it('terlalu banyak lapisan aktif', () => {
		const lima = Array.from({ length: 5 }, (_, i) => ({ ...layer, id: i + 1 }));
		expect(warnings(lima, 'id').join(' ')).toContain('Banyak lapisan aktif');
		expect(warnings(lima.slice(0, 4), 'id')).toEqual([]);
		expect(warnings([...lima.slice(0, 4), { ...layer, id: 9, active: false }], 'id')).toEqual([]);
	});

	it('offset dan spread sangat besar, termasuk negatif', () => {
		expect(warnings([{ ...layer, x: 200 }], 'id').join(' ')).toContain('Offset atau spread');
		expect(warnings([{ ...layer, y: -200 }], 'en').join(' ')).toContain('Very large offset');
		expect(warnings([{ ...layer, spread: 80 }], 'id').join(' ')).toContain('Offset atau spread');
	});

	it('kontras rendah: semua lapisan sangat pudar', () => {
		expect(warnings([{ ...layer, opacity: 5 }], 'id').join(' ')).toContain('sangat pudar');
		expect(warnings([{ ...layer, opacity: 5 }, insetLayer], 'id')).toEqual([]);
	});

	it('tanpa lapisan aktif dan bahasa Inggris', () => {
		expect(warnings([{ ...layer, active: false }], 'id').join(' ')).toContain(
			'Tidak ada lapisan aktif'
		);
		expect(warnings([{ ...layer, blur: 150 }], 'en').join(' ')).toContain('Blur above 100px');
	});
});

describe('nama bawaan per jumlah level (tabel PRD)', () => {
	it('3 sampai 8 level persis tabel', () => {
		expect(defaultLevelNames(3)).toEqual(['shadow-sm', 'shadow-md', 'shadow-lg']);
		expect(defaultLevelNames(4)).toEqual(['shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl']);
		expect(defaultLevelNames(5)).toEqual([
			'shadow-xs',
			'shadow-sm',
			'shadow-md',
			'shadow-lg',
			'shadow-xl'
		]);
		expect(defaultLevelNames(6)).toEqual([...defaultLevelNames(5), 'shadow-2xl']);
		expect(defaultLevelNames(7)).toEqual([...defaultLevelNames(6), 'shadow-3xl']);
		expect(defaultLevelNames(8)).toEqual([...defaultLevelNames(7), 'shadow-4xl']);
	});

	it('skala mengikuti tabel; nama kustom melekat, nama bawaan menyesuaikan', () => {
		expect(scaleLevels([layer], 3, []).map((l) => l.name)).toEqual(defaultLevelNames(3));
		// UI menyimpan daftar bawaan penuh; jumlah 3 tetap sm/md/lg.
		expect(
			scaleLevels([layer], 3, [
				'shadow-xs',
				'shadow-sm',
				'shadow-md',
				'shadow-lg',
				'shadow-xl'
			]).map((l) => l.name)
		).toEqual(['shadow-sm', 'shadow-md', 'shadow-lg']);
		expect(scaleLevels([layer], 4, ['kartu', '', 'shadow-md', '']).map((l) => l.name)).toEqual([
			'kartu',
			'shadow-md',
			'shadow-lg',
			'shadow-xl'
		]);
	});
});

describe('validateNames', () => {
	it('nama sehat tidak bermasalah', () => {
		expect(validateNames(defaultLevelNames(5), 'shadow-md')).toEqual([]);
		expect(validateNames(['kartu', 'modal-besar'], 'bayangan-kartu')).toEqual([]);
	});

	it('ganda setelah normalisasi terdeteksi', () => {
		expect(validateNames(['shadow-md', ' shadow-md ']).join(' ')).toContain('ganda');
		expect(validateNames(['Kartu', 'kartu']).join(' ')).toContain('ganda');
	});

	it('tabrakan kunci DTCG shadow-md vs md terdeteksi', () => {
		expect(validateNames(['shadow-md', 'md']).join(' ')).toContain('bertabrakan');
	});

	it('nama tidak valid dan kosong terdeteksi, termasuk nama token', () => {
		expect(validateNames(['shadow md']).join(' ')).toContain('tidak valid');
		expect(validateNames(['Shadow-MD']).join(' ')).toContain('tidak valid');
		expect(validateNames(['']).join(' ')).toContain('kosong');
		expect(validateNames(['shadow-md'], 'kelas saya').join(' ')).toContain('tidak valid');
		expect(validateNames(['shadow-md'], '').join(' ')).toContain('kosong');
	});
});
