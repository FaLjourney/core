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

import {
	buildPdf,
	decodeCheck,
	logoMaxPercent,
	logoMaxSideModules,
	validateFields,
	type QrStyle
} from './qr';

const baseStyle: QrStyle = {
	shape: 'square',
	corner: 'square',
	foreground: '#171717',
	background: '#ffffff',
	quietZone: 4
};

describe('validasi isian', () => {
	it('menolak email dan nomor tidak valid, menerima yang valid', () => {
		expect(validateFields('email', { ...emptyFields, email: 'halo@' })).toBe('email');
		expect(validateFields('email', { ...emptyFields, email: 'halo@contoh.id' })).toBeNull();
		expect(validateFields('phone', { ...emptyFields, phone: 'hubungi saya' })).toBe('phone');
		expect(validateFields('phone', { ...emptyFields, phone: '+62 (812) 3456-7890' })).toBeNull();
		expect(validateFields('sms', { ...emptyFields, smsNumber: 'abc' })).toBe('sms');
	});

	it('memeriksa rentang koordinat dan label lokasi masuk payload', () => {
		expect(validateFields('geo', { ...emptyFields, latitude: '91', longitude: '107' })).toBe(
			'geoLat'
		);
		expect(validateFields('geo', { ...emptyFields, latitude: '-6,9', longitude: '181' })).toBe(
			'geoLng'
		);
		expect(
			buildPayload('geo', {
				...emptyFields,
				latitude: '-6,9175',
				longitude: '107,6191',
				geoLabel: 'Kafe Bandung'
			})
		).toBe('geo:-6.9175,107.6191?q=Kafe%20Bandung');
	});

	it('kata sandi Wi-Fi wajib kecuali tanpa kata sandi', () => {
		expect(validateFields('wifi', { ...emptyFields, ssid: 'Kafe' })).toBe('wifiPassword');
		expect(
			validateFields('wifi', { ...emptyFields, ssid: 'Kafe', wifiSecurity: 'nopass' })
		).toBeNull();
		expect(validateFields('wifi', emptyFields)).toBeNull();
	});
});

describe('batas logo PRD 9.14', () => {
	it('area terlindungi floor(N×0,20), sisi logo dikurangi 2 modul', () => {
		expect(logoMaxSideModules(41)).toBe(6);
		expect(logoMaxSideModules(21)).toBe(2);
		expect(logoMaxPercent(41, 49)).toBeCloseTo((6 / 49) * 100);
	});
});

describe('uji pindai dekoder', () => {
	it('QR persegi, membulat, titik, sudut membulat, dan terbalik terbaca persis', () => {
		const payload = 'https://contoh.id/menu';
		const matrix = qrMatrix(payload, 'M');
		expect(matrix).not.toBeNull();
		if (!matrix) return;
		expect(decodeCheck(matrix, baseStyle, payload)).toBe(true);
		expect(decodeCheck(matrix, { ...baseStyle, shape: 'rounded' }, payload)).toBe(true);
		expect(decodeCheck(matrix, { ...baseStyle, shape: 'dot' }, payload)).toBe(true);
		expect(decodeCheck(matrix, { ...baseStyle, corner: 'rounded' }, payload)).toBe(true);
		expect(
			decodeCheck(matrix, { ...baseStyle, foreground: '#fafafa', background: '#171717' }, payload)
		).toBe(true);
		expect(decodeCheck(matrix, baseStyle, 'https://lain.id')).toBe(false);
	});

	it('logo pada batas rumus tetap terbaca pada koreksi H', () => {
		const payload = 'https://contoh.id/menu';
		const matrix = qrMatrix(payload, 'H');
		expect(matrix).not.toBeNull();
		if (!matrix) return;
		const side = logoMaxSideModules(matrix.size);
		const logo = {
			width: 8,
			height: 8,
			data: new Uint8ClampedArray(8 * 8 * 4).fill(200)
		};
		expect(decodeCheck(matrix, baseStyle, payload, logo, side)).toBe(true);
	});
});

describe('PDF', () => {
	it('satu halaman seukuran cetak dengan modul vektor', () => {
		const matrix = qrMatrix('https://contoh.id/menu', 'M');
		expect(matrix).not.toBeNull();
		if (!matrix) return;
		const pdf = buildPdf(matrix, baseStyle, 40);
		const text = new TextDecoder().decode(pdf);
		expect(text.startsWith('%PDF-1.4')).toBe(true);
		expect(text).toContain('/Count 1');
		expect(text).toContain('/MediaBox [0 0 113.386 113.386]');
		expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
	});
});

import { printGuidance } from './qr';

describe('panduan cetak PRD 11.5', () => {
	it('contoh PRD: 41 modul persegi 20 mm, titik+logo 29 mm', () => {
		expect(printGuidance(41, 4, 'square', false, false)).toEqual({
			totalModules: 49,
			minPrintMm: 20
		});
		expect(printGuidance(41, 4, 'dot', true, false).minPrintMm).toBe(29);
		expect(printGuidance(41, 4, 'square', false, true).minPrintMm).toBe(23);
	});

	it('skema URL selain http(s) ditolak', () => {
		expect(validateFields('url', { ...emptyFields, url: 'javascript:alert(1)' })).toBe('urlScheme');
		expect(validateFields('url', { ...emptyFields, url: 'contoh.id/menu' })).toBeNull();
	});

	it('vCard memuat jabatan, situs, alamat, catatan', () => {
		const payload = buildPayload('vcard', {
			...emptyFields,
			contactName: 'Sari',
			contactTitle: 'Barista',
			contactWebsite: 'https://contoh.id',
			contactAddress: 'Jl. Merdeka 1, Bandung',
			contactNote: 'Hubungi pagi'
		});
		expect(payload).toContain('TITLE:Barista');
		expect(payload).toContain('URL:https://contoh.id');
		expect(payload).toContain('ADR:;;Jl. Merdeka 1\\, Bandung;;;;');
		expect(payload).toContain('NOTE:Hubungi pagi');
	});
});

import { snapPngSize } from './qr';

describe('payload emas', () => {
	it('escape Wi-Fi hanya \\ ; , : dan tanda kutip', () => {
		expect(
			buildPayload('wifi', { ...emptyFields, ssid: "A'B", wifiPassword: 'a;b,c:d"e\\f' })
		).toBe('WIFI:T:WPA;S:A\'B;P:a\\;b\\,c\\:d\\"e\\\\f;;');
	});

	it('mailto memakai %20 dan CRLF, alamat berkarakter query ditolak', () => {
		expect(
			buildPayload('email', {
				...emptyFields,
				email: 'halo@contoh.id',
				emailSubject: 'Halo dunia',
				emailBody: 'Baris satu\nBaris dua'
			})
		).toBe('mailto:halo@contoh.id?subject=Halo%20dunia&body=Baris%20satu%0D%0ABaris%20dua');
		expect(validateFields('email', { ...emptyFields, email: 'a?b@contoh.id' })).toBe('email');
	});

	it('vCard CRLF, ada N, escape koma', () => {
		const payload = buildPayload('vcard', {
			...emptyFields,
			contactName: 'Sari, Dewi',
			contactNote: 'satu;dua'
		});
		expect(payload).toContain('N:Sari\\, Dewi;;;;\r\nFN:Sari\\, Dewi');
		expect(payload).toContain('NOTE:satu\\;dua');
		expect(payload.endsWith('END:VCARD')).toBe(true);
	});

	it('koordinat ketat menolak heks dan eksponen', () => {
		expect(validateFields('geo', { ...emptyFields, latitude: '0x10', longitude: '107' })).toBe(
			'geoLat'
		);
		expect(validateFields('geo', { ...emptyFields, latitude: '-6', longitude: '1e2' })).toBe(
			'geoLng'
		);
	});

	it('ukuran PNG dibulatkan ke kelipatan modul', () => {
		expect(snapPngSize(256, 161)).toBe(322);
		expect(snapPngSize(1024, 37)).toBe(1036);
		expect(snapPngSize(512, 512)).toBe(512);
	});
});
