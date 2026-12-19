import { describe, expect, it } from 'vitest';
import {
	cssVariables,
	darkTokens,
	getStoredThemeMode,
	productAccents,
	productTokens,
	resolveTheme
} from './index';

function luminance(hex: string): number {
	const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

describe('productAccents', () => {
	it('covers all nine products with onAccent contrast at least 4.5:1 in both modes', () => {
		expect(Object.keys(productAccents)).toHaveLength(9);
		for (const modes of Object.values(productAccents)) {
			for (const accent of Object.values(modes)) {
				expect(contrast(accent.accent, accent.onAccent)).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	it('productTokens overrides only accent and surfaces', () => {
		const tokens = productTokens('pattix', 'light');
		expect(tokens.accent).toBe('#9f1239');
		expect(tokens.text).toBe('#171717');
		expect(tokens.background).toBe('#ffffff');
	});
});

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
