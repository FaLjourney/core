import { describe, expect, it } from 'vitest';
import { text } from './text';

describe('panduan', () => {
	it.each(['id', 'en'] as const)('hanya menyebut label yang ada di layar (%s)', (lang) => {
		const strings = Object.values(text[lang]);
		const named = strings.flatMap((s) => [...s.matchAll(/\*([^*]+)\*/g)].map((m) => m[1]));
		expect(named).not.toHaveLength(0);
		// Radius ditulis sama di kedua bahasa, jadi tidak ada di text.ts.
		expect([...strings, 'Radius']).toEqual(expect.arrayContaining(named));
	});
});
