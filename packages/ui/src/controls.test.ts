import { describe, expect, it } from 'vitest';
import { clampToRange, parseInRange } from './controls';

describe('parseInRange', () => {
	it('accepts values inside the range, edges included', () => {
		expect(parseInRange('0', 0, 100)).toBe(0);
		expect(parseInRange('100', 0, 100)).toBe(100);
		expect(parseInRange('42.5', 0, 100)).toBe(42.5);
	});

	it('rejects out-of-range, empty, and non-numeric input', () => {
		expect(parseInRange('-1', 0, 100)).toBeNull();
		expect(parseInRange('101', 0, 100)).toBeNull();
		expect(parseInRange('', 0, 100)).toBeNull();
		expect(parseInRange('abc', 0, 100)).toBeNull();
	});
});

describe('clampToRange', () => {
	it('clamps slider values to the schema range', () => {
		expect(clampToRange(-5, 0, 100)).toBe(0);
		expect(clampToRange(105, 0, 100)).toBe(100);
		expect(clampToRange(50, 0, 100)).toBe(50);
	});
});
