import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Design } from './design.svelte';
import { highlight } from './highlight';
import { neutralPresets, scalePresets } from './presets';
import {
	decodeState,
	defaultState,
	encodeState,
	shadowValue,
	stateFromHash,
	type DesignState,
	type ExportFormat
} from './shadow';

// Peramban palsu: satu alamat dan satu simpanan.
const KEY = 'diffusora-state-v1';
const store = new Map<string, string>();
const address = { hash: '', pathname: '/id/', search: '' };
vi.stubGlobal('location', address);
vi.stubGlobal('localStorage', {
	getItem: (key: string) => store.get(key) ?? null,
	setItem: (key: string, value: string) => store.set(key, value),
	removeItem: (key: string) => store.delete(key)
});
vi.mock('$app/navigation', () => ({
	goto: (url: string) => (address.hash = url.startsWith('#') ? url : '')
}));

const saved = () => (store.has(KEY) ? decodeState(store.get(KEY)!) : null);
const linked = () => stateFromHash(address.hash);
const blurOf = (state: DesignState | null) => state?.single.layers[1].blur;

function stateWith(change: (state: DesignState) => void) {
	const state = defaultState();
	change(state);
	return encodeState(state);
}

/** Satu edit pengguna yang sudah lewat jeda simpan otomatis. */
function edit(design: Design, change: () => void) {
	change();
	design.autosave();
	vi.advanceTimersByTime(500);
}

let design: Design;
beforeEach(() => {
	vi.useFakeTimers();
	store.clear();
	address.hash = '';
	design = new Design(() => 'id');
});

describe('membuka desain', () => {
	it('tautan tampil apa adanya dan tidak menimpa simpanan penerima', () => {
		const mine = stateWith((state) => (state.single.layers[1].blur = 77));
		store.set(KEY, mine);
		address.hash = `#d=${stateWith((state) => {
			state.light.single = { enabled: true, angle: 135, distance: 81 };
			Object.assign(state.single.layers[0], { x: 50, y: 10 });
		})}`;
		design.open();
		design.autosave();
		vi.advanceTimersByTime(500);
		expect(design.doc.single.layers[0]).toMatchObject({ x: 50, y: 10 });
		expect(store.get(KEY)).toBe(mine);
	});

	it('tautan rusak memakai simpanan tanpa menghapusnya', () => {
		store.set(
			KEY,
			stateWith((state) => (state.single.layers[1].blur = 77))
		);
		address.hash = '#d=rusak';
		design.open();
		expect(design.notice).toBe('badLink');
		expect(blurOf(design.doc)).toBe(77);
		expect(blurOf(saved())).toBe(77);
	});

	it('simpanan rusak dibuang dan keadaan awal dipakai', () => {
		store.set(KEY, 'rusak');
		design.open();
		expect(design.notice).toBe('badSave');
		expect(store.has(KEY)).toBe(false);
		expect(design.doc).toEqual(defaultState());
	});
});

describe('riwayat', () => {
	it('urungkan dan ulangi ikut tersimpan di perangkat dan alamat', () => {
		edit(design, () => (design.doc.single.layers[1].blur = 50));
		edit(design, () => (design.doc.single.layers[1].blur = 60));
		design.undo();
		expect([blurOf(design.doc), blurOf(saved()), blurOf(linked())]).toEqual([50, 50, 50]);
		design.redo();
		expect([blurOf(design.doc), blurOf(saved()), blurOf(linked())]).toEqual([60, 60, 60]);
	});

	it('edit yang belum sempat tersimpan tetap jadi satu langkah sendiri', () => {
		edit(design, () => (design.doc.single.layers[1].blur = 50));
		design.doc.single.layers[1].blur = 60;
		design.undo();
		expect(blurOf(design.doc)).toBe(50);
		design.redo();
		expect(blurOf(design.doc)).toBe(60);
	});

	it('offset manual kembali utuh walau arah cahaya aktif', () => {
		edit(design, () => {
			design.light.enabled = true;
			design.applyLight();
		});
		edit(design, () => (design.doc.single.layers[0].x = 60));
		edit(design, () => (design.doc.single.layers[1].blur = 12));
		design.undo();
		expect(design.doc.single.layers[0].x).toBe(60);
		expect(design.redoStack).toHaveLength(1);
	});

	it('atur ulang menghapus simpanan dan hash, dan masih bisa diurungkan', () => {
		edit(design, () => (design.doc.single.layers[1].blur = 50));
		design.reset();
		expect(design.doc).toEqual(defaultState());
		expect(store.has(KEY)).toBe(false);
		expect(address.hash).toBe('');
		design.undo();
		expect([blurOf(design.doc), blurOf(saved()), blurOf(linked())]).toEqual([50, 50, 50]);
	});
});

describe('menyunting', () => {
	it('urungkan dan ulangi tidak memindahkan pilihan selama lapisannya masih ada', () => {
		design.selectedId = 1;
		edit(design, () => (design.selected.blur = 9));
		design.undo();
		expect(design.selected).toMatchObject({ id: 1, blur: 2 });
		design.redo();
		expect(design.selected).toMatchObject({ id: 1, blur: 9 });

		edit(design, () => design.addLayer());
		const { id } = design.selected;
		design.undo();
		expect(design.target.layers.map((layer) => layer.id)).not.toContain(id);
		expect(design.selected).toBe(design.target.layers.at(-1));
	});

	it('arah cahaya hanya menggeser lapisan yang tidak terkunci', () => {
		design.doc.single.layers[0].locked = true;
		Object.assign(design.light, { angle: 90, distance: 50 });
		design.applyLight();
		expect(design.doc.single.layers.map(({ x, y }) => [x, y])).toEqual([
			[0, 1],
			[50, 0]
		]);
	});

	it('jumlah lapisan dijaga antara satu dan delapan', () => {
		for (let i = 0; i < 10; i++) design.addLayer();
		design.duplicateLayer(0);
		const ids = design.target.layers.map((layer) => layer.id);
		expect(ids).toHaveLength(8);
		expect(new Set(ids).size).toBe(8);
		for (let i = 0; i < 10; i++) design.removeLayer(0);
		expect(design.target.layers).toHaveLength(1);
		expect(design.selected).toBe(design.target.layers[0]);
	});

	it('preset skala mengganti semua level tanpa menyentuh bayangan tunggal', () => {
		const single = JSON.stringify(design.doc.single);
		design.setMode('scale');
		design.doc.scale.levels[0].name = 'kartu';
		design.applyPreset(scalePresets[1]);
		expect(JSON.stringify(design.doc.single)).toBe(single);
		expect(design.doc.scale.levels.map((level) => level.name)).toEqual([
			'kartu',
			'shadow-sm',
			'shadow-md',
			'shadow-lg',
			'shadow-xl'
		]);
		expect(design.presetModified).toBe(false);
		expect(design.presetLabel).toBe('Tegas');
	});
});

describe('versi gelap', () => {
	it('menyalakannya memindahkan latar terang ke gelap dalam satu langkah riwayat', () => {
		edit(design, () => design.setDark(true));
		expect(design.doc.dark.enabled).toBe(true);
		expect(design.doc.preview.background).toBe('gelap');
		expect(design.showDark).toBe(true);
		expect([saved(), linked()]).toEqual([design.doc, design.doc]);
		expect(design.undoStack).toHaveLength(1);
		design.undo();
		expect(design.doc).toEqual(defaultState());
	});

	it('latar yang sudah gelap tidak diganti, dan mematikannya tidak mengubah latar', () => {
		Object.assign(design.doc.preview, { background: 'khusus', customBackground: '#0b1020' });
		expect(design.showDark).toBe(false);
		design.setDark(true);
		expect([design.doc.preview.background, design.showDark]).toEqual(['khusus', true]);
		design.setDark(false);
		expect([design.doc.preview.background, design.showDark]).toEqual(['khusus', false]);

		design.doc.preview.background = 'terang';
		design.setDark(false);
		expect(design.doc.preview.background).toBe('terang');
	});

	it('mematikannya mengembalikan latar semula, kecuali latarnya sudah diganti lagi', () => {
		const { preview } = design.doc;
		preview.background = 'pola';
		design.setDark(true);
		design.setDark(false);
		expect(preview.background).toBe('pola');

		design.setDark(true);
		preview.background = 'indigo';
		design.setDark(false);
		expect(preview.background).toBe('indigo');
	});

	it('di desain yang baru dibuka, mematikannya kembali ke latar terang', () => {
		const dark = stateWith((state) => {
			state.dark.enabled = true;
			state.preview.background = 'gelap';
			state.single.name = 'kartu';
		});
		design.doc.preview.background = 'pola';
		design.setDark(true);
		address.hash = `#d=${dark}`;
		for (const opened of [design, new Design(() => 'id')]) {
			opened.openLink();
			opened.setDark(false);
			expect(opened.doc.preview.background).toBe('terang');
		}
	});

	it('peringatan permukaan hilang begitu garis tepi menggantikan border', () => {
		const { preview } = design.doc;
		Object.assign(preview, { background: 'gelap', surface: '#111116' });
		expect(design.warnings.join()).toMatch(/border/);
		design.setDark(true);
		expect(design.warnings).toEqual([]);
		design.doc.dark.edge = false;
		expect(design.warnings.join()).toMatch(/border/);
	});

	it('warna dan opacity yang disunting milik versi yang sedang tampil', () => {
		design.setInk({ opacity: 30 });
		expect(design.ink).toEqual({ color: '#1e1b4b', opacity: 30 });
		expect(design.selected.dark).toBeUndefined();

		design.setDark(true);
		expect(design.ink).toEqual({ color: '#000000', opacity: 90 });
		design.setInk({ opacity: 70 });
		design.setInk({ color: '#4f46e5' });
		expect(design.ink).toEqual({ color: '#4f46e5', opacity: 70 });
		expect(design.selected).toMatchObject({ color: '#1e1b4b', opacity: 30 });

		design.doc.preview.background = 'terang';
		expect(design.showDark).toBe(false);
		expect(design.ink).toEqual({ color: '#1e1b4b', opacity: 30 });
		design.setInk({ opacity: 25 });
		expect(design.selected).toMatchObject({ opacity: 25, dark: { color: '#4f46e5', opacity: 70 } });
	});

	it('mengubah opacity gelap saja tidak mengunci warnanya', () => {
		design.setDark(true);
		design.setInk({ opacity: 70 });
		design.selected.color = '#ea580c';
		expect(design.ink).toEqual({ color: '#ea580c', opacity: 70 });
	});

	it('nama yang bisa keluar dari selektornya menahan ekspor, kecuali deklarasi', () => {
		design.target.name = 'x{}*{color:red}';
		expect(design.blocked).toMatch(/tidak valid/);
		design.format = 'deklarasi';
		expect(design.blocked).toBe('');
	});

	it('deklarasi berisi versi yang sedang tampil saja', () => {
		design.format = 'deklarasi';
		const { text } = design.output;
		design.setDark(true);
		expect(design.output.text).toBe(
			`box-shadow: ${shadowValue(design.shown(design.target.layers))};`
		);
		expect(design.output.text).not.toBe(text);
		design.doc.preview.background = 'terang';
		expect(design.output.text).toBe(text);
	});

	it('inkOf menjawab untuk lapisan mana pun, termasuk lapisan preset', () => {
		const [first] = design.target.layers;
		const [preset] = neutralPresets[2].layers;
		expect(design.inkOf(first)).toEqual({ color: '#1e1b4b', opacity: 12 });
		expect(design.inkOf(preset)).toEqual({ color: '#171717', opacity: 90 });
		design.setDark(true);
		expect(design.inkOf(first)).toEqual({ color: '#000000', opacity: 36 });
		expect(design.inkOf(preset)).toEqual({ color: '#000000', opacity: 100 });
	});

	it('duplikat punya warna gelapnya sendiri', () => {
		design.setDark(true);
		design.setInk({ opacity: 70 });
		design.duplicateLayer(1);
		design.setInk({ opacity: 10 });
		expect(design.target.layers.map((layer) => layer.dark?.opacity)).toEqual([undefined, 70, 10]);
	});

	it('menekan preset mengembalikan warna gelap ke turunan otomatis', () => {
		design.setDark(true);
		design.setInk({ opacity: 70 });
		expect(design.presetLabel).toBe('Tenang (diubah)');
		design.applyPreset(neutralPresets[0]);
		expect(design.presetLabel).toBe('Tenang');
		expect(design.ink).toEqual({ color: '#000000', opacity: 54 });
	});

	it('pratinjau dan hasil ekspor memakai lapisan dan pengaturan yang sama', () => {
		const shown = () => shadowValue(design.shown(design.target.layers));
		const light = '0px 1px 2px 0px rgb(30 27 75 / 0.12), 0px 12px 32px -8px rgb(30 27 75 / 0.18)';
		const dark = '0px 1px 2px 0px rgb(0 0 0 / 0.36), 0px 12px 32px -8px rgb(0 0 0 / 0.54)';
		const edge = '0px 0px 0px 1px rgb(255 255 255 / 0.10)';
		expect(shown()).toBe(light);
		expect(design.output.text).toBe(`.shadow-md {\n\tbox-shadow: ${light};\n}`);

		design.setDark(true);
		design.doc.dark.via = 'class';
		expect(shown()).toBe(`${edge}, ${dark}`);
		expect(design.output.text).toContain(
			`\n\n.dark .shadow-md {\n\tbox-shadow: ${edge}, ${dark};\n}`
		);

		design.doc.dark.edge = false;
		expect(shown()).toBe(dark);
		expect(design.output.text).toContain(`\n\n.dark .shadow-md {\n\tbox-shadow: ${dark};\n}`);

		design.doc.preview.background = 'terang';
		expect(shown()).toBe(light);
	});
});

describe('sorotan kode saat versi gelap tampil', () => {
	const cssFormats: ExportFormat[] = ['css', 'deklarasi', 'variabel', 'tailwind'];

	/** Angka yang disorot di hasil ekspor, menurut nama kontrolnya. */
	const marked = () =>
		Object.fromEntries(
			highlight(design.output.text, design.format, design.exportedIndex)
				.filter((part) => part.tone)
				.map((part) => [part.tone, part.text])
		);

	it('tunggal: angka lapisan terpilih di bagian yang sedang tampil', () => {
		design.setDark(true);
		const css = { x: '0px', y: '12px', blur: '32px', spread: '-8px' };
		const dtcg = { x: '0', y: '12', blur: '32', spread: '-8' };
		for (const edge of [true, false]) {
			design.doc.dark.edge = edge;
			for (const format of [...cssFormats, 'dtcg'] as const) {
				const numbers = format === 'dtcg' ? dtcg : css;
				design.format = format;
				design.doc.preview.background = 'gelap';
				expect(marked(), format).toEqual({ ...numbers, opacity: '0.54' });
				design.doc.preview.background = 'terang';
				expect(marked(), format).toEqual({ ...numbers, opacity: '0.18' });
			}
		}
	});

	describe('skala', () => {
		// Offset X tiap lapisan berbeda, jadi sorotan yang meleset ke lapisan lain langsung ketahuan.
		beforeEach(() => {
			design.setMode('scale');
			design.setDark(true);
			design.doc.scale.levels
				.flatMap((level) => level.layers)
				.forEach((layer, i) => Object.assign(layer, { x: i + 1, opacity: 20 }));
		});

		function checkEveryLayer(format: ExportFormat) {
			design.format = format;
			const dtcg = format === 'dtcg';
			design.doc.scale.levels.forEach((level, index) => {
				design.selectLevel(index);
				for (const layer of level.layers) {
					design.selectedId = layer.id;
					const where = `${format}, ${level.name}, x ${layer.x}`;
					if (layer.active)
						expect(marked(), where).toMatchObject({
							x: dtcg ? `${layer.x}` : `${layer.x}px`,
							opacity: dtcg ? '0.6' : '0.60'
						});
					else expect(marked(), where).toEqual({});
				}
			});
		}

		it.each([...cssFormats, 'dtcg'] as const)('%s: tiap lapisan di tiap level', (format) => {
			design.doc.scale.levels[1].layers[0].active = false;
			checkEveryLayer(format);
			design.doc.dark.edge = false;
			checkEveryLayer(format);
		});

		it.each(cssFormats)('%s: level tanpa lapisan aktif tidak punya garis tepi', (format) => {
			for (const layer of design.doc.scale.levels[0].layers) layer.active = false;
			checkEveryLayer(format);
		});
	});
});
