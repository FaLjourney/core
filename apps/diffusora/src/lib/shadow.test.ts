import { describe, expect, it } from 'vitest';
import {
	decodeState,
	defaultLevelNames,
	defaultState,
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
	type DesignState,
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
		expect(exportText('css', 'scale', single, levels, 2)).toContain('box-shadow:');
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

	it('nama ketikan dipakai persis di semua format', () => {
		const kustom = generateScale(layers, 3, ['kartu', 'modal', 'shadow-lg']);
		const dtcg = JSON.parse(exportText('dtcg', 'scale', token, kustom));
		expect(Object.keys(dtcg.shadow)).toEqual(['$type', 'kartu', 'modal', 'shadow-lg']);
		const tokenKustom: ShadowToken = { name: 'bayangan-kartu', layers };
		expect(exportText('css', 'single', tokenKustom, levels)).toContain('.bayangan-kartu {');
		expect(exportText('variabel', 'single', tokenKustom, levels)).toContain('--bayangan-kartu:');
		expect(exportText('tailwind', 'single', tokenKustom, levels)).toContain('--bayangan-kartu:');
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
		const cssSkala = exportText('css', 'scale', doc.single, doc.scale.levels, 0);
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
