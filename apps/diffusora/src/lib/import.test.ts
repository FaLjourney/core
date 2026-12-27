import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Design } from './design.svelte';
import { parseShadow, readBlocks, readShadows, tokenName, type ImportedShadow } from './import';
import { exportText, stateFromHash, validateNames } from './shadow';

const address = { hash: '', pathname: '/id/', search: '' };
vi.stubGlobal('location', address);
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
vi.mock('$app/navigation', () => ({ goto: (url: string) => (address.hash = url) }));

const pairs = (css: string) => readBlocks(css).flatMap((block) => block.list);

describe('memotong tempelan', () => {
	it.each([
		['0 1px 2px red', '0 1px 2px red'],
		['  0 1px 2px red, inset 0 0 1px blue ; \n', '0 1px 2px red, inset 0 0 1px blue'],
		['/* kartu */ 0 1px 2px red !important;', '0 1px 2px red'],
		['box-shadow: 0 1px 2px red', '0 1px 2px red'],
		['color: red;Box-Shadow:0 1px 2px red ! IMPORTANT;', '0 1px 2px red'],
		['```css\nbox-shadow: 0 1px 2px red;\n```', '0 1px 2px red'],
		['// box-shadow: 0 9px 9px blue;\nbox-shadow: 0 1px 2px red; // lama', '0 1px 2px red'],
		['// dari components/*\nbox-shadow: 0 1px 2px red;', '0 1px 2px red']
	])('tanpa kelas: %j', (css, value) => {
		expect(pairs(css)).toEqual([['', value]]);
	});

	it('variabel memakai namanya sendiri, apa pun bloknya', () => {
		const css = ':root{--Shadow_Card:0 1px red;--warna:#fff}\n.dark { --Shadow_Card: 0 2px red; }';
		expect(pairs(css)).toEqual([
			['--Shadow_Card', '0 1px red'],
			['--warna', '#fff'],
			['--Shadow_Card', '0 2px red']
		]);
	});

	it.each([
		['.kartu.besar:hover', 'kartu'],
		['a.kartu > .judul::before, .lain', 'judul'],
		['.dark .shadow-md', 'shadow-md'],
		["[data-theme='dark'] .shadow-md", 'shadow-md'],
		['.kartu:not(.datar) p', 'kartu'],
		['.hover\\:shadow-lg:hover', 'hover\\:shadow-lg'],
		['button', '']
	])('nama dari selektor %j', (selector, name) => {
		expect(pairs(`${selector} { color: red; box-shadow: A }`)).toEqual([[name, 'A']]);
	});

	it('blok bertingkat mewarisi nama kelas di luarnya', () => {
		const css = `@media (width >= 47.5em) { .kartu { box-shadow: A; &:hover { box-shadow: B; }
			.dark & { box-shadow: C } @media print { box-shadow: D } } } .lain { -webkit-box-shadow: E }`;
		expect(pairs(css)).toEqual([
			['kartu', 'A'],
			['kartu', 'B'],
			['kartu', 'C'],
			['kartu', 'D'],
			['lain', 'E']
		]);
	});

	it('nama di @theme didahulukan dari variabel yang diisikan ke dalamnya', () => {
		const css = ':root { --elevation-md: A; }\n@theme inline { --shadow-md: var(--elevation-md); }';
		expect(pairs(css)).toEqual([
			['--shadow-md', 'var(--elevation-md)'],
			['--elevation-md', 'A']
		]);
	});

	it('teks sampah tidak menggagalkan apa pun', () => {
		expect(pairs('')).toEqual([['', '']]);
		expect(pairs('}}} .a { /* tidak ditutup box-shadow: A }')).toEqual([['', '']]);
		expect(pairs('.a { transition: box-shadow 1s; } red;} body{display:none')).toEqual([]);
		const html = '</style><img src=x onerror="alert(1)">';
		expect(pairs(html)).toEqual([['', html]]);
	});

	it('teks yang sangat panjang dipotong tanpa menggantung', () => {
		// Sekitar 0,1 detik; pola yang mundur berulang-ulang akan butuh berpuluh detik.
		const start = performance.now();
		for (const chunk of ['/*', ' ', '{', '.a{', '--a ', '! ', '.a .b', '(', 'x,'])
			readBlocks(chunk.repeat(200000 / chunk.length));
		expect(performance.now() - start).toBeLessThan(3000);
	});
});

it.each([
	['--Shadow_Card', 'shadow-card'],
	['hover\\:shadow-[0_1px]', 'hover-shadow-0-1px'],
	['--__--', ''],
	['--2xl', 'shadow-2xl'],
	[`--${'a'.repeat(59)}-bcd`, 'a'.repeat(59)]
])('nama %j dirapikan jadi %j', (raw, name) => {
	expect(tokenName(raw)).toBe(name);
	expect(name && validateNames([], name)).toHaveLength(0);
});

describe('membaca bentuk terhitung', () => {
	const read = (computed: string) => parseShadow(computed, () => 'color(srgb 1.09 -0.2 0.5 / 0.3)');

	it('warna, empat panjang, dan inset', () => {
		const css = 'rgba(30, 27, 75, 0.12) 0px 1px 2px 0px inset, rgb(255, 0, 0) -4px 12px 32px -8px';
		expect(read(css)).toEqual({
			layers: [
				{ x: 0, y: 1, blur: 2, spread: 0, color: '#1e1b4b', opacity: 12, inset: true },
				{ x: -4, y: 12, blur: 32, spread: -8, color: '#ff0000', opacity: 100, inset: false }
			],
			cut: false,
			rounded: false,
			clamped: false
		});
	});

	it('pecahan dibulatkan dan diberitahukan, galat hitungan tidak', () => {
		const { layers, rounded } = read('rgba(0, 0, 0, 0.075) -0.3px 0.5px 1.23457px -1.2px');
		expect(layers[0]).toMatchObject({ x: 0, y: 1, blur: 1, spread: -1, opacity: 8 });
		expect(rounded).toBe(true);
		// 0.07 * 100 = 7.000000000000001 dan 0.57 * 100 = 56.99999999999999
		expect(read('rgba(0, 0, 0, 0.07) 0px 0px 0px 1e-07px').rounded).toBe(false);
		expect(read('rgba(0, 0, 0, 0.57) 0px 32.000004px 0px 0px').rounded).toBe(false);
	});

	it('di luar rentang alat dijepit', () => {
		const { layers, clamped } = read('rgb(0, 0, 0) 1e+09px -201px 3.40282e38px 101px');
		expect(layers[0]).toMatchObject({ x: 200, y: -200, blur: 200, spread: 100 });
		expect(clamped).toBe(true);
		expect(read('rgb(0, 0, 0) 200px -200px 200px -100px').clamped).toBe(false);
	});

	it('warna selain rgb() lewat sRGB, yang di luar jangkauannya dijepit', () => {
		const { layers, rounded, clamped } = read('color(display-p3 1 0 0 / 0.3) 0px 1px 2px 0px');
		expect(layers[0]).toMatchObject({ color: '#ff0080', opacity: 30 });
		expect([rounded, clamped]).toEqual([false, true]);
		const none = parseShadow('oklch(0 0 none) 0px 1px 0px 0px', () => 'color(srgb none 0 -8.3e-7)');
		expect(none).toMatchObject({ layers: [{ color: '#000000', opacity: 100 }], clamped: false });
	});

	it('lebih dari delapan lapisan dipotong, pengisi kosong Tailwind tidak dihitung', () => {
		const layer = 'rgb(0, 0, 0) 0px 1px 2px 0px';
		const empty = 'rgba(0, 0, 0, 0) 0px 0px 0px 0px';
		const eight = read(Array(9).fill(layer).join(', '));
		expect([eight.layers.length, eight.cut]).toEqual([8, true]);
		const tailwind = read([empty, empty, ...Array(8).fill(layer)].join(', '));
		expect([tailwind.layers.length, tailwind.cut]).toEqual([8, false]);
		expect(read(empty).layers).toEqual([]);
		expect(read('none').layers).toEqual([]);
	});
});

describe('membaca tempelan lewat elemen uji', () => {
	/** Browser tiruan: nilainya sudah berbentuk terhitung, jadi cukup mengisi var() dan warna bawaan. */
	let probes = 0;
	const variables = new Map<string, string>();
	const style = {
		color: '',
		boxShadow: '',
		set cssText(_: string) {
			variables.clear();
			Object.assign(style, { color: '#000', boxShadow: '' });
		},
		setProperty: (name: string, value: string) => variables.set(name, value)
	};
	const fill = (value: string): string =>
		value.replace(/var\((--[\w-]+)\)/g, (_, name) => fill(variables.get(name) ?? 'initial'));
	const computed = {
		get boxShadow() {
			const ink = style.color === '#fff' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)';
			const layers = fill(style.boxShadow)
				.split(/, (?![^(]*\))/)
				.map((layer) => layer.replace(/^0 0 #0000$/, 'rgba(0, 0, 0, 0) 0px 0px 0px 0px'))
				.map((layer) => layer.replace(/^(\d+px \d+px)$/, `${ink} $1 0px 0px`));
			return layers.every((layer) => /^rgba?\(.*px$/.test(layer)) ? layers.join(', ') : 'none';
		}
	};
	vi.stubGlobal('document', {
		body: { append: () => probes++ },
		createElement: () => ({ style, remove: () => probes-- })
	});
	vi.stubGlobal('getComputedStyle', () => computed);

	const shadow = (y: number) => `rgb(0, 0, 0) 0px ${y}px 2px 0px`;
	const names = (css: string) => readShadows(css).shadows.map(({ name }) => name);
	const offsets = (css: string) => readShadows(css).shadows.map(({ layers }) => layers[0].y);
	const list = (count: number) =>
		Array.from({ length: count }, (_, i) => `--shadow-${i + 1}: ${shadow(i + 1)};`).join('\n');

	it('satu, atau skala tiga sampai delapan; elemen ujinya tidak tertinggal', () => {
		expect([1, 2, 3, 8, 9].map((count) => readShadows(list(count)))).toMatchObject([
			{ found: 1, shadows: { length: 1 } },
			{ found: 2, shadows: { length: 1 } },
			{ found: 3, shadows: { length: 3 } },
			{ found: 8, shadows: { length: 8 } },
			{ found: 9, shadows: { length: 8 } }
		]);
		expect(readShadows('halo')).toMatchObject({ found: 0, shadows: [] });
		expect(probes).toBe(0);
	});

	it('variabel yang ikut ditempel terisi, yang bukan bayangan dilewati', () => {
		const css = `--ink: rgb(0, 0, 0); --card-padding: 8px 16px; --radius: 8px;
			--shadow-card: var(--ink) 0px 5px 2px 0px;`;
		expect(names(css)).toEqual(['shadow-card']);
		expect(offsets(css)).toEqual([5]);
		expect(offsets('box-shadow: 8px 16px')).toEqual([16]);
	});

	it('variabel perantara tidak dihitung dua kali, di @theme nama kelasnya yang dipakai', () => {
		const css = `:root { --elevation-md: ${shadow(4)}; }`;
		expect(names(`${css} @theme inline { --shadow-md: var(--elevation-md); }`)).toEqual([
			'shadow-md'
		]);
		expect(readShadows(`${css} :root { --card: var(--elevation-md); }`)).toMatchObject({
			found: 1,
			shadows: [{ name: 'elevation-md' }]
		});
	});

	it('nama berulang: yang pertama dipakai, dan diberitahukan hanya bila isinya lain', () => {
		const twice = (y: number) =>
			`.card { box-shadow: ${shadow(1)} } .dark .card { box-shadow: ${shadow(y)} }`;
		expect(readShadows(twice(9))).toMatchObject({ found: 1, repeated: true });
		expect(offsets(twice(9))).toEqual([1]);
		expect(readShadows(twice(1))).toMatchObject({ found: 1, repeated: false });
	});

	it('bayangan tanpa nama tetap berdiri sendiri selama isinya berbeda', () => {
		const lines = [1, 2, 2, 3].map((y) => `box-shadow: ${shadow(y)};`).join('\n');
		expect(offsets(lines)).toEqual([1, 2, 3]);
	});

	it('kelas hasil kompilasi Tailwind terbaca dari box-shadow-nya', () => {
		const rule = (name: string, y: number) =>
			`.${name} { --tw-shadow: ${shadow(y)}; box-shadow: var(--tw-ring-shadow), var(--tw-shadow); }`;
		// Cincin milik kelas lain tidak ikut menempel di bayangannya.
		const ring = `.ring { --tw-ring-shadow: ${shadow(99)}; }`;
		const css = ring + rule('shadow-sm', 1) + rule('shadow-md', 4) + rule('shadow-lg', 10);
		expect(names(css)).toEqual(['shadow-sm', 'shadow-md', 'shadow-lg']);
		expect(offsets(css)).toEqual([1, 4, 10]);
		// Isi kelasnya saja, tanpa selektor, seperti salinan dari DevTools.
		const bare = readShadows(rule('shadow-md', 4).slice('.shadow-md {'.length, -1));
		expect(bare).toMatchObject({ found: 1, shadows: [{ name: '' }] });
	});

	it('variabel tema milik proyek dengan prefix(tw) tetap terbaca dari blok lain', () => {
		const css = `:root { --tw-color-line: rgb(0, 0, 0); }
			.card { box-shadow: var(--tw-color-line) 0px 3px 2px 0px; }`;
		expect([names(css), offsets(css)]).toEqual([['card'], [3]]);
	});

	it('bayangan yang variabelnya tidak ikut ditempel diberitahukan, variabel lain tidak', () => {
		const css = `--shadow-a: ${shadow(1)}; --font: var(--sans);`;
		expect(readShadows(css)).toMatchObject({ found: 1, missing: false });
		expect(readShadows(`${css} --shadow-b: var(--ambient);`)).toMatchObject({
			found: 1,
			missing: true
		});
		expect(readShadows('box-shadow: var(--ambient)')).toMatchObject({ found: 0, missing: true });
	});
});

describe('memakai impor', () => {
	const shadow = (name: string, y: number): ImportedShadow => ({
		name,
		layers: [{ x: 0, y, blur: 2, spread: 0, color: '#000000', opacity: 10, inset: false }],
		cut: false,
		rounded: false,
		clamped: false
	});
	const names = (design: Design) => design.doc.scale.levels.map((level) => level.name);

	let design: Design;
	beforeEach(() => {
		address.hash = '';
		design = new Design(() => 'id');
	});

	it('satu bayangan mengganti token tunggal, dan namanya bila ada', () => {
		design.importShadows([shadow('card', 5)]);
		const { single, scale } = design.doc;
		expect(exportText('css', 'single', single, scale.levels)).toBe(
			'.card {\n\tbox-shadow: 0px 5px 2px 0px rgb(0 0 0 / 0.10);\n}'
		);
		expect(design.selected).toBe(design.doc.single.layers[0]);
		expect(design.presetLabel).toBe('CSS');
		design.importShadows([shadow('', 6)]);
		expect(design.doc.single).toMatchObject({ name: 'card', layers: [{ y: 6 }] });
	});

	it('di mode skala hanya level terpilih yang diganti, namanya tetap', () => {
		design.setMode('scale');
		design.selectLevel(1);
		const before = names(design);
		design.importShadows([shadow('card', 99)]);
		expect(names(design)).toEqual(before);
		expect(design.doc.scale.levels.map((level) => level.layers[0].y === 99)).toEqual([
			false,
			true,
			false,
			false,
			false
		]);
		expect(design.doc.single.name).toBe('shadow-md');
	});

	it('beberapa bayangan jadi skala, yang tanpa nama diberi nama yang belum dipakai', () => {
		design.setMode('scale');
		design.selectLevel(4);
		design.importShadows([shadow('', 1), shadow('shadow-xs', 2), shadow('', 3)]);
		expect(names(design)).toEqual(['shadow-sm', 'shadow-xs', 'shadow-md']);
		expect([design.doc.mode, design.level, design.nameIssues]).toEqual(['scale', 2, []]);
		const ids = design.doc.scale.levels.flatMap((level) => level.layers.map((layer) => layer.id));
		expect(new Set([...ids, ...design.doc.single.layers.map((layer) => layer.id)]).size).toBe(5);
		expect(stateFromHash(address.hash)).toEqual(design.doc);
	});

	it('satu langkah riwayat, terpisah dari edit yang belum sempat tersimpan', () => {
		design.doc.single.layers[0].y = 40;
		const before = JSON.stringify(design.doc);
		design.importShadows([shadow('a', 1), shadow('b', 2), shadow('c', 3)]);
		design.doc.presetName = 'sesudahnya';
		design.undo();
		expect(design.doc.presetName).toBe('CSS');
		design.undo();
		expect(JSON.stringify(design.doc)).toBe(before);
	});
});
