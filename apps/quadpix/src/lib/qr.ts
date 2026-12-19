import QRCode from 'qrcode';

export type ContentType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard' | 'geo';
export type ModuleShape = 'square' | 'rounded' | 'dot';
export type ErrorLevel = 'L' | 'M' | 'Q' | 'H';

export interface Fields {
	url: string;
	text: string;
	ssid: string;
	wifiPassword: string;
	wifiSecurity: 'WPA' | 'WEP' | 'nopass';
	wifiHidden: boolean;
	email: string;
	emailSubject: string;
	emailBody: string;
	phone: string;
	smsNumber: string;
	smsBody: string;
	contactName: string;
	contactPhone: string;
	contactEmail: string;
	contactOrg: string;
	latitude: string;
	longitude: string;
}

export const emptyFields: Fields = {
	url: '',
	text: '',
	ssid: '',
	wifiPassword: '',
	wifiSecurity: 'WPA',
	wifiHidden: false,
	email: '',
	emailSubject: '',
	emailBody: '',
	phone: '',
	smsNumber: '',
	smsBody: '',
	contactName: '',
	contactPhone: '',
	contactEmail: '',
	contactOrg: '',
	latitude: '',
	longitude: ''
};

const escWifi = (value: string) => value.replace(/([\\;,:"'])/g, '\\$1');

/** Payload QR persis seperti yang akan terbaca pemindai. Kosong = belum ada isi. */
export function buildPayload(type: ContentType, f: Fields): string {
	switch (type) {
		case 'url': {
			const url = f.url.trim();
			if (!url) return '';
			return /^https?:\/\//i.test(url) ? url : `https://${url}`;
		}
		case 'text':
			return f.text.trim();
		case 'wifi': {
			if (!f.ssid.trim()) return '';
			const pass = f.wifiSecurity === 'nopass' ? '' : `P:${escWifi(f.wifiPassword)};`;
			const hidden = f.wifiHidden ? 'H:true;' : '';
			return `WIFI:T:${f.wifiSecurity};S:${escWifi(f.ssid.trim())};${pass}${hidden};`;
		}
		case 'email': {
			if (!f.email.trim()) return '';
			const params = new URLSearchParams();
			if (f.emailSubject.trim()) params.set('subject', f.emailSubject.trim());
			if (f.emailBody.trim()) params.set('body', f.emailBody.trim());
			const query = params.toString();
			return `mailto:${f.email.trim()}${query ? `?${query}` : ''}`;
		}
		case 'phone':
			return f.phone.trim() ? `tel:${f.phone.replace(/[\s()-]/g, '')}` : '';
		case 'sms': {
			if (!f.smsNumber.trim()) return '';
			const body = f.smsBody.trim() ? `?&body=${encodeURIComponent(f.smsBody.trim())}` : '';
			return `sms:${f.smsNumber.replace(/[\s()-]/g, '')}${body}`;
		}
		case 'vcard': {
			if (!f.contactName.trim()) return '';
			const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${f.contactName.trim()}`];
			if (f.contactOrg.trim()) lines.push(`ORG:${f.contactOrg.trim()}`);
			if (f.contactPhone.trim()) lines.push(`TEL:${f.contactPhone.trim()}`);
			if (f.contactEmail.trim()) lines.push(`EMAIL:${f.contactEmail.trim()}`);
			lines.push('END:VCARD');
			return lines.join('\n');
		}
		case 'geo': {
			const lat = Number(f.latitude.replace(',', '.'));
			const lng = Number(f.longitude.replace(',', '.'));
			if (!f.latitude.trim() || !f.longitude.trim() || Number.isNaN(lat) || Number.isNaN(lng))
				return '';
			return `geo:${lat},${lng}`;
		}
	}
}

export interface QrMatrix {
	size: number;
	version: number;
	isDark: (row: number, col: number) => boolean;
}

/** Matriks modul QR asli dari pustaka qrcode; null bila isi melebihi kapasitas. */
export function qrMatrix(payload: string, level: ErrorLevel): QrMatrix | null {
	try {
		const qr = QRCode.create(payload, { errorCorrectionLevel: level });
		return {
			size: qr.modules.size,
			version: qr.version,
			isDark: (row, col) => qr.modules.get(row, col) === 1
		};
	} catch {
		return null;
	}
}

function luminance(hex: string): number {
	const value = hex.replace('#', '');
	const channel = (i: number) => {
		const c = parseInt(value.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** Rasio kontras WCAG antara dua warna hex. */
export function contrastRatio(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

export interface QrStyle {
	shape: ModuleShape;
	foreground: string;
	background: string;
	quietZone: number;
}

/** Path SVG semua modul gelap, termasuk zona tenang di sekelilingnya. */
export function qrPath(matrix: QrMatrix, shape: ModuleShape, quietZone: number): string {
	const parts: string[] = [];
	for (let row = 0; row < matrix.size; row++) {
		for (let col = 0; col < matrix.size; col++) {
			if (!matrix.isDark(row, col)) continue;
			const x = col + quietZone;
			const y = row + quietZone;
			if (shape === 'dot') {
				parts.push(`M${x + 0.5} ${y + 0.08}a0.42 0.42 0 1 0 0 0.84a0.42 0.42 0 1 0 0-0.84`);
			} else if (shape === 'rounded') {
				parts.push(
					`M${x + 0.22} ${y}h0.56a0.22 0.22 0 0 1 0.22 0.22v0.56a0.22 0.22 0 0 1-0.22 0.22h-0.56a0.22 0.22 0 0 1-0.22-0.22v-0.56A0.22 0.22 0 0 1 ${x + 0.22} ${y}Z`
				);
			} else {
				parts.push(`M${x} ${y}h1v1h-1Z`);
			}
		}
	}
	return parts.join('');
}

export function qrSvg(matrix: QrMatrix, style: QrStyle, pixelSize: number): string {
	const total = matrix.size + style.quietZone * 2;
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${total} ${total}">`,
		`<rect width="${total}" height="${total}" fill="${style.background}"/>`,
		`<path d="${qrPath(matrix, style.shape, style.quietZone)}" fill="${style.foreground}"/>`,
		'</svg>'
	].join('');
}
