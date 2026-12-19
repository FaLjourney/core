import { describe, expect, it } from 'vitest';
import { defaultLocale, detectLocale, isLocale, localeFromPath, locales, localizedPath } from './index';

describe('isLocale', () => {
	it('accepts only id and en', () => {
		expect(locales).toEqual(['id', 'en']);
		expect(defaultLocale).toBe('id');
		expect(isLocale('id')).toBe(true);
		expect(isLocale('en')).toBe(true);
		expect(isLocale('fr')).toBe(false);
		expect(isLocale(undefined)).toBe(false);
		expect(isLocale(null)).toBe(false);
	});
});

describe('localeFromPath', () => {
	it('reads the first segment', () => {
		expect(localeFromPath('/id/')).toBe('id');
		expect(localeFromPath('/en/create')).toBe('en');
		expect(localeFromPath('/id')).toBe('id');
	});

	it('returns null without a locale prefix', () => {
		expect(localeFromPath('/')).toBeNull();
		expect(localeFromPath('/create')).toBeNull();
		expect(localeFromPath('/identity')).toBeNull();
		expect(localeFromPath('')).toBeNull();
	});
});

describe('localizedPath', () => {
	it('adds a prefix when missing', () => {
		expect(localizedPath('/', 'id')).toBe('/id/');
		expect(localizedPath('/create', 'en')).toBe('/en/create');
		expect(localizedPath('', 'id')).toBe('/id/');
	});

	it('replaces an existing prefix and keeps the rest', () => {
		expect(localizedPath('/en/create', 'id')).toBe('/id/create');
		expect(localizedPath('/id/', 'en')).toBe('/en/');
		expect(localizedPath('/id', 'en')).toBe('/en/');
		expect(localizedPath('/en/create/', 'id')).toBe('/id/create/');
	});

	it('keeps query and hash', () => {
		expect(localizedPath('/create?seed=1#top', 'en')).toBe('/en/create?seed=1#top');
	});
});

describe('detectLocale', () => {
	it('parses navigator.language values', () => {
		expect(detectLocale('id-ID')).toBe('id');
		expect(detectLocale('en-US')).toBe('en');
	});

	it('parses Accept-Language, honouring quality values', () => {
		expect(detectLocale('en-US,en;q=0.9,id;q=0.8')).toBe('en');
		expect(detectLocale('fr-FR,id;q=0.9,en;q=0.5')).toBe('id');
		expect(detectLocale('id;q=0.5,en;q=0.9')).toBe('en');
	});

	it('accepts navigator.languages arrays', () => {
		expect(detectLocale(['fr-FR', 'en-GB'])).toBe('en');
	});

	it('falls back to the default locale', () => {
		expect(detectLocale('fr-FR,de;q=0.8')).toBe('id');
		expect(detectLocale('')).toBe('id');
		expect(detectLocale()).toBe('id');
		expect(detectLocale(null)).toBe('id');
	});
});
