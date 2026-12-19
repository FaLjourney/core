import { describe, expect, it } from 'vitest';
import {
	decodeState,
	encodeState,
	exportText,
	scaleLevels,
	shadowValue,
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
		expect(dtcg.shadow.md.$type).toBe('shadow');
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
