import type { PresetLayer } from './shadow';

export interface Preset {
	/** Tersimpan di tautan berbagi, jadi tidak boleh diganti. */
	name: string;
	en: string;
	layers: PresetLayer[];
}

export const neutralPresets: Preset[] = [
	{
		name: 'Tenang',
		en: 'Calm',
		layers: [
			{ x: 0, y: 1, blur: 2, spread: 0, color: '#1e1b4b', opacity: 12, inset: false },
			{ x: 0, y: 12, blur: 32, spread: -8, color: '#1e1b4b', opacity: 18, inset: false }
		]
	},
	{
		name: 'Melayang',
		en: 'Floating',
		layers: [
			{ x: 0, y: 2, blur: 4, spread: 0, color: '#171717', opacity: 10, inset: false },
			{ x: 0, y: 24, blur: 48, spread: -12, color: '#171717', opacity: 22, inset: false }
		]
	},
	{
		name: 'Tajam',
		en: 'Sharp',
		layers: [{ x: 6, y: 6, blur: 0, spread: 0, color: '#171717', opacity: 90, inset: false }]
	},
	{
		name: 'Cekung',
		en: 'Concave',
		layers: [{ x: 0, y: 2, blur: 8, spread: 0, color: '#171717', opacity: 25, inset: true }]
	}
];

export const expressivePresets: Preset[] = [
	{
		name: 'Indigo senja',
		en: 'Indigo dusk',
		layers: [
			{ x: 0, y: 8, blur: 24, spread: -4, color: '#4f46e5', opacity: 45, inset: false },
			{ x: 0, y: 20, blur: 56, spread: -16, color: '#7c3aed', opacity: 35, inset: false }
		]
	},
	{
		name: 'Bara',
		en: 'Ember',
		layers: [{ x: 0, y: 14, blur: 40, spread: -8, color: '#ea580c', opacity: 40, inset: false }]
	}
];

export const scalePresets: Preset[] = [
	{
		name: 'Lembut',
		en: 'Soft',
		layers: [
			{ x: 0, y: 1, blur: 3, spread: 0, color: '#1e1b4b', opacity: 8, inset: false },
			{ x: 0, y: 10, blur: 28, spread: -6, color: '#1e1b4b', opacity: 12, inset: false }
		]
	},
	{
		name: 'Tegas',
		en: 'Firm',
		layers: [
			{ x: 0, y: 2, blur: 4, spread: 0, color: '#171717', opacity: 18, inset: false },
			{ x: 0, y: 10, blur: 20, spread: -4, color: '#171717', opacity: 24, inset: false }
		]
	}
];

export const allPresets = [...neutralPresets, ...expressivePresets, ...scalePresets];
