import { describe, expect, it } from 'vitest';
import {
	darkInk,
	darkLayers,
	decodeState,
	defaultLevelNames,
	defaultState,
	EDGE,
	encodeState,
	exportText,
	generateScale,
	commitHistory,
	layersMatchPreset,
	presetDisplayName,
	resetWithUndo,
	monotonicWarnings,
	regenerateScale,
	resizeScale,
	scaleLevels,
	shadowValue,
	stateFromHash,
	validateNames,
	warnings,
	type DarkSettings,
	type DarkVia,
	type DesignState,
	type ExportFormat,
	type Layer,
	type ShadowToken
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
	...defaultState(),
	single: { name: 'shadow-md', layers: [layer] },
	scale: { levels: generateScale([layer], 5) },
	preview: { ...defaultState().preview, background: 'pola' }
};
const single: ShadowToken = state.single;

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
		const levels = state.scale.levels;
		expect(exportText('css', 'scale', single, levels)).toContain('box-shadow:');
		expect(exportText('variabel', 'scale', single, levels)).toContain('--shadow-md:');
		expect(exportText('tailwind', 'scale', single, levels)).toContain('@theme');
		const dtcg = JSON.parse(exportText('dtcg', 'scale', single, levels));
		expect(dtcg.shadow.$type).toBe('shadow');
		expect(dtcg.shadow['shadow-md'].$type).toBeUndefined();
		expect(dtcg.shadow['shadow-md'].$value[0].blur).toEqual({ value: 32, unit: 'px' });
	});

	it('state bolak-balik lewat hash dan menolak yang rusak', () => {
		expect(decodeState(encodeState(state))).toEqual(state);
		expect(decodeState('bukan-base64!!')).toBeNull();
		expect(decodeState(encodeRaw({ ...state, v: 3 }))).toBeNull();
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

	it('single/scale rusak ditolak utuh', () => {
		expect(decodeState(encodeRaw({ ...state, single: 'satu' }))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, scale: { levels: [] } }))).toBeNull();
		expect(decodeState(encodeRaw({ ...state, mode: 'lain' }))).toBeNull();
		expect(
			decodeState(encodeRaw({ ...state, scale: { levels: state.scale.levels.slice(0, 2) } }))
		).toBeNull();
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
			expect(
				decodeState(encodeRaw({ ...state, single: { name: 'shadow-md', layers: [layer, bad] } }))
			).toBeNull();
		}
	});

	it('warna pratinjau yang bukan HEX diganti bawaan, tidak masuk ke style', () => {
		const nakal = structuredClone(state);
		nakal.preview.surface = 'red; position: fixed';
		nakal.preview.customBackground = 'url(https://contoh.test/x.png)';
		expect(decodeState(encodeState(nakal))?.preview).toMatchObject({
			surface: '#ffffff',
			customBackground: '#e0e7ff'
		});
	});

	it('bolak-balik setia termasuk unicode, inset, dan terkunci', () => {
		const kaya: DesignState = {
			...state,
			mode: 'scale',
			single: {
				name: 'shadow-md',
				layers: [layer, { ...insetLayer, locked: true, active: false }]
			},
			presetName: 'Senja é — kustom',
			scale: { levels: generateScale([layer], 8, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) }
		};
		expect(decodeState(encodeState(kaya))).toEqual(kaya);
	});

	it('migrasi v1: layers lama jadi single, skala dihasilkan, mode single', () => {
		const decoded = decodeState(
			encodeRaw({
				v: 1,
				layers: [layer],
				presetName: 'Tenang',
				background: 'pola',
				component: 'kartu',
				lightAngle: 90,
				lightDistance: 20,
				levelCount: 3,
				levelNames: ['kartu', 'shadow-md', 'shadow-lg'],
				tokenName: 'bayangan-saya',
				customBackground: '#e0e7ff',
				surface: '#ffffff'
			})
		);
		expect(decoded?.v).toBe(2);
		expect(decoded?.mode).toBe('single');
		expect(decoded?.single).toEqual({ name: 'bayangan-saya', layers: [layer] });
		expect(decoded?.scale.levels.map((l) => l.name)).toEqual(['kartu', 'shadow-md', 'shadow-lg']);
		expect(decoded?.light.single.angle).toBe(90);
		expect(decoded?.preview.background).toBe('pola');
		expect(decoded?.preview.radius).toBe(16);
	});

	it('v1 rusak tetap ditolak utuh', () => {
		expect(decodeState(encodeRaw({ v: 1, layers: [] }))).toBeNull();
		expect(decodeState(encodeRaw({ v: 1, layers: [{ ...layer, blur: null }] }))).toBeNull();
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
	const token: ShadowToken = { name: 'shadow-md', layers };
	const levels = generateScale(layers, 5);

	it('css: kelas dari token, inset dan alpha ikut', () => {
		const css = exportText('css', 'single', token, levels);
		expect(css).toContain('.shadow-md {');
		expect(css).not.toContain('bayangan');
		expect(css).toContain(
			'box-shadow: 0px 12px 32px -8px rgb(30 27 75 / 0.18), inset 2px 3px 4px 0px rgb(255 107 107 / 0.50);'
		);
		expect(exportText('css', 'single', { name: '  ', layers }, levels)).toContain('.shadow-md {');
	});

	it('variabel dan tailwind: nilai level md memakai alpha terskala', () => {
		for (const format of ['variabel', 'tailwind'] as const) {
			const text = exportText(format, 'scale', token, levels);
			expect(text).toContain('--shadow-md: 0px 12px 32px -8px rgb(30 27 75 / 0.21)');
			expect(text).toContain('inset 2px 3px 4px 0px rgb(255 107 107 / 0.55)');
			expect(text).toContain('--shadow-xl:');
		}
		expect(exportText('variabel', 'scale', token, levels)).toContain(':root {');
	});

	it('dtcg 2025.10: $type di grup, warna objek, alpha sama dengan skala CSS', () => {
		const dtcg = JSON.parse(exportText('dtcg', 'scale', token, levels));
		expect(Object.keys(dtcg.shadow)).toEqual([
			'$type',
			'shadow-xs',
			'shadow-sm',
			'shadow-md',
			'shadow-lg',
			'shadow-xl'
		]);
		expect(dtcg.shadow.$type).toBe('shadow');
		expect(dtcg.shadow['shadow-md'].$value).toHaveLength(2);
		expect(dtcg.shadow['shadow-md'].$value[0]).toEqual({
			color: { colorSpace: 'srgb', components: [0.1176, 0.1059, 0.2941], alpha: 0.21 },
			offsetX: { value: 0, unit: 'px' },
			offsetY: { value: 12, unit: 'px' },
			blur: { value: 32, unit: 'px' },
			spread: { value: -8, unit: 'px' },
			inset: false
		});
		expect(dtcg.shadow['shadow-md'].$value[1].inset).toBe(true);
		expect(dtcg.shadow['shadow-md'].$value[1].color.alpha).toBe(0.55);
		expect(dtcg.shadow['shadow-xl'].$value[0].blur).toEqual({ value: 88, unit: 'px' });
		expect(dtcg.shadow['shadow-xl'].$value[0].color.alpha).toBe(0.36);
		// Alpha DTCG persis alpha CSS level yang sama.
		const cssAlpha = /--shadow-xl: [^;]*?\/ ([0-9.]+)\)/.exec(
			exportText('variabel', 'scale', token, levels)
		)?.[1];
		expect(dtcg.shadow['shadow-xl'].$value[0].color.alpha).toBe(Number(cssAlpha));
	});

	it('deklarasi: hanya properti box-shadow, tanpa nama', () => {
		expect(exportText('deklarasi', 'single', token, levels)).toBe(
			'box-shadow: 0px 12px 32px -8px rgb(30 27 75 / 0.18), inset 2px 3px 4px 0px rgb(255 107 107 / 0.50);'
		);
	});

	it('tailwind ditahan bila namanya tidak akan jadi kelas', () => {
		const as = (name: string) => () => exportText('tailwind', 'single', { name, layers }, levels);
		for (const name of ['kartu', 'shadowkartu', 'bayangan-shadow'])
			expect(as(name)).toThrow(`"shadow-${name}"`);
		for (const name of ['shadow', 'shadow-kartu', 'inset-shadow-kartu'])
			expect(as(name)()).toContain(`--${name}: `);
		// Satu level yang salah nama cukup untuk menahan seluruh skala.
		const mixed = generateScale(layers, 3, ['shadow-sm', 'modal', 'shadow-lg']);
		expect(() => exportText('tailwind', 'scale', token, mixed, 'en')).toThrow('"modal"');
	});

	it('nama ketikan dipakai persis di semua format', () => {
		const kustom = generateScale(layers, 3, ['kartu', 'modal', 'shadow-lg']);
		const dtcg = JSON.parse(exportText('dtcg', 'scale', token, kustom));
		expect(Object.keys(dtcg.shadow)).toEqual(['$type', 'kartu', 'modal', 'shadow-lg']);
		const tokenKustom: ShadowToken = { name: 'bayangan-kartu', layers };
		expect(exportText('css', 'single', tokenKustom, levels)).toContain('.bayangan-kartu {');
		expect(exportText('variabel', 'single', tokenKustom, levels)).toContain('--bayangan-kartu:');
		const dtcgKustom = JSON.parse(exportText('dtcg', 'single', tokenKustom, levels));
		expect(Object.keys(dtcgKustom.shadow)).toEqual(['$type', 'bayangan-kartu']);
	});

	it('tanpa lapisan aktif: CSS/variabel/Tailwind none, DTCG ditahan menyebut token', () => {
		const mati = [{ ...layer, active: false }];
		const tokenMati: ShadowToken = { name: 'shadow-md', layers: mati };
		const levelsMati = generateScale(mati, 5);
		expect(exportText('css', 'single', tokenMati, levelsMati)).toContain('box-shadow: none;');
		expect(exportText('variabel', 'scale', tokenMati, levelsMati)).toContain('--shadow-md: none;');
		expect(exportText('tailwind', 'scale', tokenMati, levelsMati)).toContain('--shadow-md: none;');
		expect(() => exportText('dtcg', 'scale', tokenMati, levelsMati)).toThrow(/shadow-md/);
		expect(() => exportText('dtcg', 'scale', tokenMati, levelsMati)).toThrow(
			/tidak punya lapisan aktif/
		);
	});

	it('dtcg: shadow-md dan md adalah kunci berbeda, nama ganda persis ditahan', () => {
		const beda: ShadowToken[] = [
			{ name: 'shadow-md', layers },
			{ name: 'md', layers },
			{ name: 'shadow-lg', layers }
		];
		const dtcg = JSON.parse(exportText('dtcg', 'scale', token, beda));
		expect(Object.keys(dtcg.shadow)).toEqual(['$type', 'shadow-md', 'md', 'shadow-lg']);
		const ganda: ShadowToken[] = [
			{ name: 'shadow-md', layers },
			{ name: 'shadow-md', layers }
		];
		expect(() => exportText('dtcg', 'scale', token, ganda)).toThrow(/ganda/);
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

	it('shadow-md vs md bukan tabrakan karena nama dipakai persis', () => {
		expect(validateNames(['shadow-md', 'md'])).toEqual([]);
	});

	it('nama tidak valid dan kosong terdeteksi, termasuk nama token', () => {
		expect(validateNames(['shadow md']).join(' ')).toContain('tidak valid');
		expect(validateNames(['Shadow-MD']).join(' ')).toContain('tidak valid');
		expect(validateNames(['']).join(' ')).toContain('kosong');
		expect(validateNames(['shadow-md'], 'kelas saya').join(' ')).toContain('tidak valid');
		expect(validateNames(['shadow-md'], '').join(' ')).toContain('kosong');
	});

	it('pesan yang sama hanya muncul sekali karena menjadi kunci daftar di layar', () => {
		const tiga = validateNames(['x', 'x', 'x']);
		expect(tiga).toEqual(['Nama "x" ganda dengan "x"; ganti salah satunya.']);
		const level = (name: string, y: number) => ({ name, layers: [{ ...layer, y }] });
		const naikTurun = [level('y', 60), level('x', 4), level('y', 60), level('x', 4)];
		expect(monotonicWarnings(naikTurun, 'id')).toHaveLength(1);
	});

	it('pesan mengikuti bahasa halaman', () => {
		const [bentuk, kosong, ganda] = validateNames(['Shadow', '', 'shadow'], undefined, 'en');
		expect(bentuk).toContain('is not valid');
		expect(kosong).toBe('Level 2 name is empty; enter a token name before exporting.');
		expect(ganda).toContain('duplicates "Shadow"');
		const mati = { name: 'shadow-md', layers: [{ ...layer, active: false }] };
		expect(() => exportText('dtcg', 'single', mati, [], 'en')).toThrow(/has no active layers/);
	});
});

describe('model dua mode', () => {
	it('kedua mode tersimpan bersama dan tidak saling menimpa', () => {
		const doc = defaultState();
		const singleBefore = JSON.stringify(doc.single);
		doc.scale.levels[2].layers[0].blur = 99;
		expect(JSON.stringify(doc.single)).toBe(singleBefore);
		const scaleBefore = JSON.stringify(doc.scale);
		doc.single.layers[0].blur = 7;
		expect(JSON.stringify(doc.scale)).toBe(scaleBefore);
		expect(decodeState(encodeState(doc))).toEqual(doc);
	});

	it('ekspor mengikuti mode aktif', () => {
		const doc = defaultState();
		expect(exportText('variabel', 'single', doc.single, doc.scale.levels)).not.toContain(
			'--shadow-xs'
		);
		expect(exportText('variabel', 'scale', doc.single, doc.scale.levels)).toContain('--shadow-xs');
		const cssSkala = exportText('css', 'scale', doc.single, doc.scale.levels);
		for (const level of doc.scale.levels) expect(cssSkala).toContain(`.${level.name} {`);
		expect(cssSkala.match(/box-shadow:/g)).toHaveLength(doc.scale.levels.length);
		const dtcgSingle = JSON.parse(exportText('dtcg', 'single', doc.single, doc.scale.levels));
		expect(Object.keys(dtcgSingle.shadow)).toEqual(['$type', 'shadow-md']);
	});

	it('hasilkan ulang mempertahankan jumlah dan nama', () => {
		const levels = generateScale([layer], 4, ['a', 'b', 'c', 'd']);
		const ulang = regenerateScale(levels, [{ ...layer, blur: 10 }]);
		expect(ulang.map((l) => l.name)).toEqual(['a', 'b', 'c', 'd']);
		expect(ulang[1].layers[0].blur).toBe(10);
	});

	it('hasilkan ulang tidak menggeser nama bawaan yang dipakai di posisi lain', () => {
		const names = ['shadow-2xs', 'shadow-xs', 'shadow-sm', 'shadow-md', ''];
		const levels = names.map((name) => ({ name, layers: [layer] }));
		expect(regenerateScale(levels, [layer]).map((l) => l.name)).toEqual([
			...names.slice(0, 4),
			'shadow-lg'
		]);
	});

	it('level tambahan melanjutkan nama bawaan tertinggi', () => {
		const add = (names: string[], count: number) =>
			resizeScale(
				names.map((name) => ({ name, layers: [layer] })),
				count,
				[layer]
			)
				.slice(names.length)
				.map((l) => l.name);
		expect(add(['shadow-sm', 'shadow-md', 'shadow-lg'], 5)).toEqual(['shadow-xl', 'shadow-2xl']);
		expect(add(['kartu', 'modal', 'menu'], 4)).toEqual(['shadow-xl']);
		// Yang tertinggi sudah terpakai: kembali ke nama kosong terendah.
		expect(add(['shadow-lg', 'shadow-xl', 'shadow-4xl'], 4)).toEqual(['shadow-xs']);
	});

	it('ubah jumlah level: kustom melekat, mengurangi membuang tertinggi', () => {
		const levels = generateScale([layer], 5, ['kartu', '', '', '', '']);
		const enam = resizeScale(levels, 6, [layer]);
		expect(enam).toHaveLength(6);
		expect(enam[0].name).toBe('kartu');
		expect(enam[5].name).toBe('shadow-2xl');
		expect(resizeScale(enam, 3, [layer]).map((l) => l.name)).toEqual([
			'kartu',
			'shadow-sm',
			'shadow-md'
		]);
	});

	it('peringatan monoton hanya bila elevasi turun', () => {
		const levels = generateScale([layer], 5);
		expect(monotonicWarnings(levels, 'id')).toEqual([]);
		levels[3].layers = [{ ...layer, y: 1, blur: 1 }];
		expect(monotonicWarnings(levels, 'id').join(' ')).toContain('tidak monoton');
		expect(monotonicWarnings(levels, 'en').join(' ')).toContain('not monotonic');
	});
});

describe('preset diubah dan tautan berbagi', () => {
	const tenang = [
		{ x: 0, y: 1, blur: 2, spread: 0, color: '#1e1b4b', opacity: 12, inset: false },
		{ x: 0, y: 12, blur: 32, spread: -8, color: '#1e1b4b', opacity: 18, inset: false }
	];
	const layers = tenang.map((l, i) => ({ ...l, id: i + 1, active: true, locked: false }));

	it('lapisan persis preset cocok, blur/opacity berubah tidak', () => {
		expect(layersMatchPreset(layers, tenang)).toBe(true);
		expect(layersMatchPreset([{ ...layers[0] }, { ...layers[1], blur: 178 }], tenang)).toBe(false);
		expect(layersMatchPreset([{ ...layers[0] }, { ...layers[1], opacity: 64 }], tenang)).toBe(
			false
		);
		expect(layersMatchPreset([{ ...layers[0], active: false }, layers[1]], tenang)).toBe(false);
	});

	it('nama tampil ditandai diubah di kedua bahasa', () => {
		expect(presetDisplayName('Tenang', false, 'id')).toBe('Tenang');
		expect(presetDisplayName('Tenang', true, 'id')).toBe('Tenang (diubah)');
		expect(presetDisplayName('Tenang', true, 'en')).toBe('Tenang (modified)');
	});

	it('stateFromHash membaca tautan berbagi dan menolak hash rusak', () => {
		const doc = defaultState();
		doc.single.layers[0].blur = 99;
		const hash = `#d=${encodeState(doc)}`;
		expect(stateFromHash(hash)?.single.layers[0].blur).toBe(99);
		expect(stateFromHash('#d=bukan-state-valid')).toBeNull();
		expect(stateFromHash('')).toBeNull();
		expect(stateFromHash('#lainnya')).toBeNull();
	});
});
describe('reset bisa diurungkan', () => {
	it('keadaan sebelum reset masuk tumpukan undo', () => {
		const doc = defaultState();
		doc.single.layers[0].blur = 123;
		const hasil = resetWithUndo(doc, []);
		expect(hasil.doc.single.layers[0].blur).toBe(defaultState().single.layers[0].blur);
		const restored = JSON.parse(hasil.undoStack[0]) as DesignState;
		expect(restored.single.layers[0].blur).toBe(123);
	});
});

describe('riwayat urungkan', () => {
	it('edit baru setelah urungkan mengosongkan Ulangi dan tercatat', () => {
		// Muat A, tambah lapisan B, urungkan ke A, tambah lapisan lagi C.
		const sesudahB = commitHistory([], 'A', 'B');
		expect(sesudahB.undoStack).toEqual(['A']);
		const sesudahC = commitHistory(sesudahB.undoStack.slice(0, -1), 'A', 'C');
		expect(sesudahC.undoStack).toEqual(['A']);
		expect(sesudahC.redoStack).toEqual([]);
		expect(sesudahC.lastCommitted).toBe('C');
	});
});

describe('id lapisan dari tautan', () => {
	const read = (layers: object[]) =>
		decodeState(encodeRaw({ ...state, single: { name: 'shadow-md', layers } }));

	it('id kembar atau di luar jangkauan menolak tautannya: daftar lapisan memakainya sebagai kunci', () => {
		expect(read([layer, { ...layer, id: 15031 }])).not.toBeNull();
		for (const id of [9007199254740992, -1e12, 1.5])
			expect(read([{ ...layer, id }]), `${id}`).toBeNull();
		expect(read([layer, layer])).toBeNull();
		expect(decodeState(encodeRaw({ v: 1, layers: [layer, layer] }))).toBeNull();
	});
});

describe('nama token yang lolos pemeriksaan tapi merusak hasilnya', () => {
	const as = (format: ExportFormat, name: string) =>
		exportText(format, 'single', { name, layers: [layer] }, []);

	it('diawali angka: ditahan di CSS karena bukan kelas, tetap sah sebagai variabel', () => {
		expect(() => as('css', '2xl')).toThrow('"shadow-2xl"');
		expect(as('variabel', '2xl')).toContain('\t--2xl: ');
	});

	it('spasi di tepinya tidak ikut ditulis', () => {
		expect(as('variabel', ' kartu ')).toContain('\t--kartu: ');
		expect(as('tailwind', ' shadow-kartu')).toContain('\t--shadow-kartu: ');
	});

	it('nama bawaan objek JavaScript bukan nama ganda di DTCG', () => {
		expect(JSON.parse(as('dtcg', 'constructor')).shadow.constructor.$value).toHaveLength(1);
	});
});

describe('versi gelap: warna dan garis tepi', () => {
	const { layers } = defaultState().single;
	const mati = layers.map((l) => ({ ...l, active: false }));

	it('warna gelap jadi hitam tiga kali lebih pekat, paling besar 100', () => {
		expect(darkInk({ color: '#1e1b4b', opacity: 12 })).toEqual({ color: '#000000', opacity: 36 });
		expect(darkInk({ color: '#3f3f3f', opacity: 10 })).toEqual({ color: '#000000', opacity: 30 });
		expect(darkInk({ color: '#171717', opacity: 90 })).toEqual({ color: '#000000', opacity: 100 });
	});

	it('abu-abu juga dihitamkan, karena di latar gelap ia tampak menyala', () => {
		for (const color of ['#404040', '#334155', '#4b5563', '#64748b', '#959da5', '#88a5bf'])
			expect(darkInk({ color, opacity: 10 }), color).toEqual({ color: '#000000', opacity: 30 });
	});

	it('pendar berwarna dan putih tidak berubah', () => {
		for (const color of ['#4f46e5', '#ea580c', '#5a7dbc', '#ffffff'])
			expect(darkInk({ color, opacity: 45 })).toEqual({ color, opacity: 45 });
	});

	it('suntingan pengguna menang atas turunannya, yang tidak disunting tetap mengikuti', () => {
		const ink = { color: '#1e1b4b', opacity: 12 };
		expect(darkInk({ ...ink, dark: { opacity: 70 } })).toEqual({ color: '#000000', opacity: 70 });
		expect(darkInk({ ...ink, dark: { color: '#ff6b6b' } })).toEqual({
			color: '#ff6b6b',
			opacity: 36
		});
		const dark = { color: '#ff6b6b', opacity: 5 };
		expect(darkInk({ color: '#1e1b4b', opacity: 12, dark })).toEqual(dark);
		expect(darkInk({ color: '#4f46e5', opacity: 45, dark })).toEqual(dark);
		expect(shadowValue(darkLayers([{ ...layer, dark }], false))).toBe(
			'0px 12px 32px -8px rgb(255 107 107 / 0.05)'
		);
	});

	it('garis tepi paling depan, hanya bila diminta dan ada lapisan aktif', () => {
		expect(darkLayers(layers, true)[0]).toBe(EDGE);
		expect(darkLayers(layers, true).map((l) => l.id)).toEqual([0, 1, 2]);
		expect(darkLayers(layers, false).map((l) => l.id)).toEqual([1, 2]);
		expect(darkLayers(mati, true).map((l) => l.id)).toEqual([1, 2]);
		expect(shadowValue(darkLayers(mati, true))).toBe('none');
	});

	it('opacity gelap suntingan ikut diskalakan, paling besar 100', () => {
		const dark = { color: '#4f46e5', opacity: 80 };
		const levels = generateScale([{ ...layer, opacity: 10, dark }], 3);
		expect(levels.map((l) => l.layers[0].opacity)).toEqual([9, 12, 15]);
		expect(levels.map((l) => l.layers[0].dark)).toEqual([
			{ color: '#4f46e5', opacity: 72 },
			{ color: '#4f46e5', opacity: 92 },
			{ color: '#4f46e5', opacity: 100 }
		]);
		const [level] = generateScale([layer, { ...layer, dark: { color: '#4f46e5' } }], 3);
		expect(level.layers.map((l) => l.dark)).toEqual([undefined, { color: '#4f46e5' }]);
	});

	it('warna gelap suntingan menandai preset sebagai diubah', () => {
		const dark = { color: '#000000', opacity: 60 };
		expect(layersMatchPreset(layers, layers)).toBe(true);
		expect(layersMatchPreset([layers[0], { ...layers[1], dark }], layers)).toBe(false);
	});
});

describe('versi gelap: ekspor', () => {
	const vias: DarkVia[] = ['media', 'class', 'data'];
	const on = (via: DarkVia, edge = true): DarkSettings => ({ enabled: true, edge, via });

	// Token bawaan: `0 1 2 0` 12% dan `0 12 32 -8` 18%, keduanya #1e1b4b.
	const token = defaultState().single;
	const T = '0px 1px 2px 0px rgb(30 27 75 / 0.12), 0px 12px 32px -8px rgb(30 27 75 / 0.18)';
	const G =
		'0px 0px 0px 1px rgb(255 255 255 / 0.10), 0px 1px 2px 0px rgb(0 0 0 / 0.36), 0px 12px 32px -8px rgb(0 0 0 / 0.54)';

	// Skala ringkas: satu lapisan hitam 10%, hanya offset Y yang berbeda.
	const levels = ['shadow-sm', 'shadow-md', 'shadow-lg'].map((name, i) => ({
		name,
		layers: [{ ...layer, y: i + 1, blur: 4, spread: 0, color: '#000000', opacity: 10 }]
	}));
	const t = (y: number) => `0px ${y}px 4px 0px rgb(0 0 0 / 0.10)`;
	const g = (y: number) =>
		`0px 0px 0px 1px rgb(255 255 255 / 0.10), 0px ${y}px 4px 0px rgb(0 0 0 / 0.30)`;

	const single = (format: ExportFormat, dark?: DarkSettings) =>
		exportText(format, 'single', token, levels, 'id', dark);
	const scale = (format: ExportFormat, dark?: DarkSettings) =>
		exportText(format, 'scale', token, levels, 'id', dark);

	/** Satu lapisan DTCG; di contoh ini offset X selalu nol dan tidak ada yang inset. */
	const dtcg = (rgb: number[], alpha: number, y: number, blur: number, spread: number) => ({
		color: { colorSpace: 'srgb', components: rgb, alpha },
		offsetX: { value: 0, unit: 'px' },
		offsetY: { value: y, unit: 'px' },
		blur: { value: blur, unit: 'px' },
		spread: { value: spread, unit: 'px' },
		inset: false
	});
	const indigo = [0.1176, 0.1059, 0.2941];
	const dtcgLight = {
		'shadow-md': { $value: [dtcg(indigo, 0.12, 1, 2, 0), dtcg(indigo, 0.18, 12, 32, -8)] }
	};
	const json = (shadow: object) => JSON.stringify({ shadow }, null, '\t');

	it('mati: kelima format sama persis dengan sebelum ada versi gelap', () => {
		for (const dark of [undefined, { ...on('class'), enabled: false }]) {
			expect(single('css', dark)).toBe(`.shadow-md {\n\tbox-shadow: ${T};\n}`);
			expect(single('deklarasi', dark)).toBe(`box-shadow: ${T};`);
			expect(single('variabel', dark)).toBe(`:root {\n\t--shadow-md: ${T};\n}`);
			expect(single('tailwind', dark)).toBe(`@theme {\n\t--shadow-md: ${T};\n}`);
			expect(single('dtcg', dark)).toBe(json({ $type: 'shadow', ...dtcgLight }));

			const variables = `\t--shadow-sm: ${t(1)};\n\t--shadow-md: ${t(2)};\n\t--shadow-lg: ${t(3)};`;
			expect(scale('css', dark)).toBe(`.shadow-sm {
	box-shadow: ${t(1)};
}

.shadow-md {
	box-shadow: ${t(2)};
}

.shadow-lg {
	box-shadow: ${t(3)};
}`);
			expect(scale('variabel', dark)).toBe(`:root {\n${variables}\n}`);
			expect(scale('tailwind', dark)).toBe(`@theme {\n${variables}\n}`);
			expect(scale('dtcg', dark)).toBe(
				json({
					$type: 'shadow',
					'shadow-sm': { $value: [dtcg([0, 0, 0], 0.1, 1, 4, 0)] },
					'shadow-md': { $value: [dtcg([0, 0, 0], 0.1, 2, 4, 0)] },
					'shadow-lg': { $value: [dtcg([0, 0, 0], 0.1, 3, 4, 0)] }
				})
			);
		}
	});

	it('css: kelas yang sama di kueri media, atau di bawah .dark dan data-theme', () => {
		expect(single('css', on('media'))).toBe(`.shadow-md {
	box-shadow: ${T};
}

@media (prefers-color-scheme: dark) {
	.shadow-md {
		box-shadow: ${G};
	}
}`);
		expect(single('css', on('class'))).toBe(`.shadow-md {
	box-shadow: ${T};
}

.dark .shadow-md {
	box-shadow: ${G};
}`);
		expect(single('css', on('data'))).toBe(`.shadow-md {
	box-shadow: ${T};
}

[data-theme='dark'] .shadow-md {
	box-shadow: ${G};
}`);
	});

	it('css skala: semua level terang, lalu semua level gelap', () => {
		const light = `.shadow-sm {
	box-shadow: ${t(1)};
}

.shadow-md {
	box-shadow: ${t(2)};
}

.shadow-lg {
	box-shadow: ${t(3)};
}`;
		expect(scale('css', on('media'))).toBe(`${light}

@media (prefers-color-scheme: dark) {
	.shadow-sm {
		box-shadow: ${g(1)};
	}

	.shadow-md {
		box-shadow: ${g(2)};
	}

	.shadow-lg {
		box-shadow: ${g(3)};
	}
}`);
		expect(scale('css', on('data'))).toBe(`${light}

[data-theme='dark'] .shadow-sm {
	box-shadow: ${g(1)};
}

[data-theme='dark'] .shadow-md {
	box-shadow: ${g(2)};
}

[data-theme='dark'] .shadow-lg {
	box-shadow: ${g(3)};
}`);
	});

	it('variabel: nama yang sama diisi ulang di tema gelap', () => {
		expect(single('variabel', on('media'))).toBe(`:root {
	--shadow-md: ${T};
}

@media (prefers-color-scheme: dark) {
	:root {
		--shadow-md: ${G};
	}
}`);
		expect(single('variabel', on('class'))).toBe(`:root {
	--shadow-md: ${T};
}

.dark {
	--shadow-md: ${G};
}`);
		expect(single('variabel', on('data'))).toBe(`:root {
	--shadow-md: ${T};
}

[data-theme='dark'] {
	--shadow-md: ${G};
}`);
	});

	it('tailwind: lewat variabel perantara, dengan selektor tema gelap yang sama seperti variabel', () => {
		for (const via of vias) {
			const rules = (text: string) => text.replaceAll('--shadow-', '--elevation-');
			expect(single('tailwind', on(via))).toBe(`${rules(single('variabel', on(via)))}

@theme inline {
	--shadow-md: var(--elevation-md);
}`);
			expect(scale('tailwind', on(via))).toBe(`${rules(scale('variabel', on(via)))}

@theme inline {
	--shadow-sm: var(--elevation-sm);
	--shadow-md: var(--elevation-md);
	--shadow-lg: var(--elevation-lg);
}`);
		}
		expect(single('tailwind', on('class'))).toContain(
			`\n\n.dark {\n\t--elevation-md: ${G};\n}\n\n`
		);
	});

	it('tailwind: hanya kata shadow pertama yang diganti di nama perantara', () => {
		for (const [name, between] of [
			['shadow', 'elevation'],
			['inset-shadow-kartu', 'inset-elevation-kartu'],
			['shadow-shadow', 'elevation-shadow']
		])
			expect(exportText('tailwind', 'single', { ...token, name }, [], 'id', on('media'))).toContain(
				`--${name}: var(--${between});`
			);
	});

	it('deklarasi: tetap satu baris, dua baris di satu aturan akan saling menimpa', () => {
		for (const via of vias) expect(single('deklarasi', on(via))).toBe(`box-shadow: ${T};`);
	});

	it('dtcg: grup light dan dark dengan nama token yang sama', () => {
		const dark = {
			'shadow-md': {
				$value: [
					dtcg([1, 1, 1], 0.1, 0, 0, 1),
					dtcg([0, 0, 0], 0.36, 1, 2, 0),
					dtcg([0, 0, 0], 0.54, 12, 32, -8)
				]
			}
		};
		for (const via of vias)
			expect(single('dtcg', on(via))).toBe(json({ $type: 'shadow', light: dtcgLight, dark }));
		expect(Object.keys(JSON.parse(scale('dtcg', on('media'))).shadow.dark)).toEqual([
			'shadow-sm',
			'shadow-md',
			'shadow-lg'
		]);
	});

	it('garis tepi bisa dimatikan', () => {
		expect(single('css', on('class', false))).toBe(
			`.shadow-md {\n\tbox-shadow: ${T};\n}\n\n.dark .shadow-md {\n\tbox-shadow: 0px 1px 2px 0px rgb(0 0 0 / 0.36), 0px 12px 32px -8px rgb(0 0 0 / 0.54);\n}`
		);
	});

	it('penahanan tetap berlaku, dan tanpa lapisan aktif kedua versi none', () => {
		const as = (format: ExportFormat, change: Partial<ShadowToken>) => () =>
			exportText(format, 'single', { ...token, ...change }, [], 'id', on('class'));
		const layers = token.layers.map((l) => ({ ...l, active: false }));
		expect(as('css', { layers })()).toBe(
			'.shadow-md {\n\tbox-shadow: none;\n}\n\n.dark .shadow-md {\n\tbox-shadow: none;\n}'
		);
		expect(as('dtcg', { layers })).toThrow(/shadow-md tidak punya lapisan aktif/);
		expect(as('tailwind', { name: 'kartu' })).toThrow('"shadow-kartu"');
		const twins = [levels[0], levels[0]];
		expect(() => exportText('dtcg', 'scale', token, twins, 'id', on('class'))).toThrow(/ganda/);
	});
});

describe('versi gelap: isi tautan', () => {
	const formats: ExportFormat[] = ['css', 'deklarasi', 'variabel', 'tailwind', 'dtcg'];
	const withInk = (dark: unknown) =>
		encodeRaw({ ...state, single: { name: 'shadow-md', layers: [{ ...layer, dark }] } });

	it('tautan lama terbaca dengan versi gelap mati dan ekspor yang sama', () => {
		const before = defaultState();
		const { layers: old } = before.single;
		const v2 = decodeState(encodeRaw({ ...before, dark: undefined }))!;
		const v1 = decodeState(encodeRaw({ v: 1, layers: old, tokenName: 'shadow-md' }))!;
		for (const opened of [v2, v1]) {
			expect(opened.dark).toEqual({ enabled: false, edge: true, via: 'media' });
			for (const format of formats)
				for (const mode of ['single', 'scale'] as const)
					expect(
						exportText(format, mode, opened.single, opened.scale.levels, 'id', opened.dark)
					).toBe(exportText(format, mode, before.single, before.scale.levels));
		}
	});

	it('bolak-balik setia, termasuk warna gelap suntingan', () => {
		const dark = { color: '#4F46e5', opacity: 70 };
		const kaya: DesignState = {
			...state,
			dark: { enabled: true, edge: false, via: 'data' },
			single: { name: 'shadow-md', layers: [{ ...layer, dark }, insetLayer] }
		};
		expect(decodeState(encodeState(kaya))).toEqual(kaya);
	});

	it('warna gelap yang tidak sah dibuang, lapisan dan tautannya tetap dipakai', () => {
		const rusak: unknown[] = [
			{ color: 'red;background:url(x)' },
			{ color: '#000000;background:url(x)', opacity: '50' },
			{ color: '#fff', opacity: null },
			{ color: 0 },
			'#ffffff',
			null
		];
		for (const dark of rusak)
			expect(decodeState(withInk(dark))?.single.layers, JSON.stringify(dark)).toEqual([layer]);
		// JSON.stringify tidak bisa menulis tak hingga, tapi penulis tautan bisa.
		const endless = atob(withInk({ opacity: 987 })).replace('987', '1e999');
		expect(decodeState(btoa(endless))?.single.layers).toEqual([layer]);
	});

	it('suntingan gelap yang sah dipakai, isi lain di sampingnya tidak ikut terbawa', () => {
		const read = (dark: unknown) => decodeState(withInk(dark))?.single.layers[0].dark;
		expect(read({ color: '#ff6b6b', opacity: 5, style: 'x' })).toEqual({
			color: '#ff6b6b',
			opacity: 5
		});
		expect(read({ color: 'red;background:url(x)', opacity: 0 })).toEqual({ opacity: 0 });
		expect(read({ color: '#ff6b6b', opacity: '5' })).toEqual({ color: '#ff6b6b' });
	});

	it('pengaturan yang tidak dikenal kembali ke bawaan, sisanya dipakai', () => {
		const read = (dark: unknown) => decodeState(encodeRaw({ ...state, dark }))?.dark;
		expect(read({ enabled: true, edge: false, via: 'class' })).toEqual({
			enabled: true,
			edge: false,
			via: 'class'
		});
		for (const via of ['lain', 'constructor', 1, undefined])
			expect(read({ enabled: true, edge: false, via })).toEqual({
				enabled: true,
				edge: false,
				via: 'media'
			});
		for (const broken of [undefined, null, 'gelap', 1, [], { enabled: 'ya', edge: 0 }])
			expect(read(broken)).toEqual({ enabled: false, edge: true, via: 'media' });
	});
});
