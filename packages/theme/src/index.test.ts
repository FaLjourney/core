import { describe, expect, it } from 'vitest';
import { cssVariables, darkTokens, getStoredThemeMode, resolveTheme } from './index';

describe('resolveTheme', () => {
	it('keeps explicit modes regardless of system preference', () => {
		expect(resolveTheme('light', true)).toBe('light');
		expect(resolveTheme('dark', false)).toBe('dark');
	});

	it('follows the system preference in system mode', () => {
		expect(resolveTheme('system', true)).toBe('dark');
		expect(resolveTheme('system', false)).toBe('light');
	});
});

describe('cssVariables', () => {
	it('emits --color-* declarations for a resolved theme', () => {
		const css = cssVariables('dark');
		expect(css).toContain(`--color-background: ${darkTokens.background};`);
		expect(css).toContain(`--color-accent: ${darkTokens.accent};`);
		expect(css.split('\n')).toHaveLength(17);
	});

	it('accepts a token object directly', () => {
		expect(cssVariables({ ...darkTokens, accent: '#ff0000' })).toContain('--color-accent: #ff0000;');
	});
});

describe('getStoredThemeMode', () => {
	it('returns null without a window (SSR / tests)', () => {
		expect(getStoredThemeMode()).toBeNull();
	});
});
