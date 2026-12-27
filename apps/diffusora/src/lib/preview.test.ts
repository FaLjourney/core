import { describe, expect, it } from 'vitest';
import { darkBackground, previewColors, previewWarnings } from './preview';
import { defaultState, type PreviewSettings } from './shadow';

const preview = (change: Partial<PreviewSettings>) => ({ ...defaultState().preview, ...change });
const warned = (change: Partial<PreviewSettings>, mode: 'single' | 'scale' = 'single') =>
	previewWarnings(preview(change), mode, 'id').length > 0;

describe('peringatan permukaan dan latar yang mirip', () => {
	it('diam di keadaan awal dan di latar gelap bawaan', () => {
		expect(warned({})).toBe(false);
		expect(warned({ background: 'gelap' })).toBe(false);
	});

	it('muncul bila tepi komponen praktis hilang', () => {
		const white = { background: 'khusus', customBackground: '#ffffff' };
		expect(warned(white)).toBe(true);
		expect(warned({ ...white, component: 'teks' })).toBe(true);
		expect(warned({ background: 'gelap', surface: '#111116' })).toBe(true);
		expect(warned({ ...white, surface: '#e5e5ea' })).toBe(false);
	});

	it('hanya untuk contoh yang memakai warna permukaan', () => {
		const white = { background: 'khusus', customBackground: '#ffffff', component: 'tombol' };
		expect(warned(white)).toBe(false);
		expect(warned(white, 'scale')).toBe(true);
	});

	it('melewati latar yang tidak punya satu warna', () => {
		for (const background of ['pola', 'shader', 'indigo'])
			expect(warned({ background, surface: '#2a0a52' })).toBe(false);
	});
});

it('permukaan putih bawaan ikut gelap di latar khusus hanya selagi versi gelap tampil', () => {
	const custom = preview({ background: 'khusus', customBackground: '#0f172a' });
	expect(previewColors(custom, false).surface).toBe('#ffffff');
	expect(previewColors(custom, false, true).surface).toBe('#1d1d24');
	expect(previewColors({ ...custom, surface: '#ffe4c7' }, false, true).surface).toBe('#ffe4c7');
	// Yang dibandingkan peringatannya permukaan yang benar-benar tampil.
	const near = { ...custom, customBackground: '#1c1c22' };
	expect(previewWarnings(near, 'single', 'id')).toEqual([]);
	expect(previewWarnings(near, 'single', 'id', true)).toHaveLength(1);
});

describe('latar segelap tema gelap', () => {
	const dark = (change: Partial<PreviewSettings>) => darkBackground(preview(change));

	it('latar gelap, atau warna khusus yang hampir hitam', () => {
		expect(dark({ background: 'gelap' })).toBe(true);
		expect(dark({ background: 'khusus', customBackground: '#454545' })).toBe(true);
		expect(dark({ background: 'khusus', customBackground: '#464646' })).toBe(false);
	});

	it('warna khusus yang tersimpan diabaikan selagi latar lain dipakai', () => {
		for (const background of ['terang', 'indigo', 'pola', 'shader'])
			expect(dark({ background, customBackground: '#000000' })).toBe(false);
	});
});
