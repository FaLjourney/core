import { describe, expect, it } from 'vitest';
import { buildPayload, contrastRatio, emptyFields, qrMatrix } from './qr';

describe('buildPayload', () => {
	it('menambah https pada URL tanpa skema', () => {
		expect(buildPayload('url', { ...emptyFields, url: 'contoh.id/menu' })).toBe(
			'https://contoh.id/menu'
		);
	});

	it('meng-escape karakter khusus Wi-Fi', () => {
		const payload = buildPayload('wifi', {
			...emptyFields,
			ssid: 'Kafe;Baru',
			wifiPassword: 'kopi:susu'
		});
		expect(payload).toBe('WIFI:T:WPA;S:Kafe\\;Baru;P:kopi\\:susu;;');
	});

	it('kosong bila isi utama belum diisi', () => {
		expect(buildPayload('email', emptyFields)).toBe('');
		expect(buildPayload('geo', { ...emptyFields, latitude: '-6,9' })).toBe('');
	});
});

describe('qrMatrix dan kontras', () => {
	it('membuat matriks dengan pola pencari di pojok', () => {
		const matrix = qrMatrix('https://contoh.id', 'M');
		expect(matrix).not.toBeNull();
		expect(matrix?.isDark(0, 0)).toBe(true);
		expect(matrix?.isDark(0, 7)).toBe(false);
	});

	it('kontras hitam-putih 21:1', () => {
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
	});
});
