/** Nilai di luar rentang tidak diterapkan diam-diam: kembalikan null. */
export function parseInRange(raw: string, min: number, max: number): number | null {
	if (raw.trim() === '') return null;
	const value = Number(raw);
	if (!Number.isFinite(value) || value < min || value > max) return null;
	return value;
}

export function clampToRange(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}
