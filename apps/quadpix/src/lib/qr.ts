import QRCode from 'qrcode';
import jsQR from 'jsqr';

export type ContentType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard' | 'geo';
export type ModuleShape = 'square' | 'rounded' | 'dot';
export type CornerStyle = 'square' | 'rounded';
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
	contactTitle: string;
	contactWebsite: string;
	contactAddress: string;
	contactNote: string;
	latitude: string;
	longitude: string;
	geoLabel: string;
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
	contactTitle: '',
	contactWebsite: '',
	contactAddress: '',
	contactNote: '',
	latitude: '',
	longitude: '',
	geoLabel: ''
};

const escWifi = (value: string) => value.replace(/([\\;,:"])/g, '\\$1');

/** Payload QR persis seperti yang akan terbaca pemindai. Kosong = belum ada isi. */
export function buildPayload(type: ContentType, f: Fields): string {
	switch (type) {
		case 'url': {
			const url = f.url.trim();
			if (!url) return '';
			return /^https?:\/\//i.test(url) ? url : `https://${url}`;
		}
		case 'text':
			return f.text.trim() ? f.text : '';
		case 'wifi': {
			if (!f.ssid.trim()) return '';
			const pass = f.wifiSecurity === 'nopass' ? '' : `P:${escWifi(f.wifiPassword)};`;
			const hidden = f.wifiHidden ? 'H:true;' : '';
			return `WIFI:T:${f.wifiSecurity};S:${escWifi(f.ssid)};${pass}${hidden};`;
		}
		case 'email': {
			if (!f.email.trim()) return '';
			const params: string[] = [];
			if (f.emailSubject.trim())
				params.push(`subject=${encodeURIComponent(f.emailSubject.trim())}`);
			if (f.emailBody.trim())
				params.push(`body=${encodeURIComponent(f.emailBody.trim().replace(/\r\n|\n/g, '\r\n'))}`);
			const query = params.join('&');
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
			const esc = (value: string) =>
				value
					.trim()
					.replace(/\\/g, '\\\\')
					.replace(/;/g, '\\;')
					.replace(/,/g, '\\,')
					.replace(/\n/g, '\\n');
			const lines = [
				'BEGIN:VCARD',
				'VERSION:3.0',
				`N:${esc(f.contactName)};;;;`,
				`FN:${esc(f.contactName)}`
			];
			if (f.contactOrg.trim()) lines.push(`ORG:${esc(f.contactOrg)}`);
			if (f.contactTitle.trim()) lines.push(`TITLE:${esc(f.contactTitle)}`);
			if (f.contactPhone.trim()) lines.push(`TEL:${f.contactPhone.trim()}`);
			if (f.contactEmail.trim()) lines.push(`EMAIL:${f.contactEmail.trim()}`);
			if (f.contactWebsite.trim()) lines.push(`URL:${f.contactWebsite.trim()}`);
			if (f.contactAddress.trim()) lines.push(`ADR:;;${esc(f.contactAddress)};;;;`);
			if (f.contactNote.trim()) lines.push(`NOTE:${esc(f.contactNote)}`);
			lines.push('END:VCARD');
			// Lipat baris >75 oktet (lanjutan diawali spasi), pemisah CRLF.
			const fold = (line: string) => {
				const bytes = new TextEncoder().encode(line);
				if (bytes.length <= 75) return line;
				const parts: string[] = [];
				let current = '';
				for (const char of line) {
					if (new TextEncoder().encode(current + char).length > (parts.length ? 74 : 75)) {
						parts.push(current);
						current = char;
					} else current += char;
				}
				parts.push(current);
				return parts.join('\r\n ');
			};
			return lines.map(fold).join('\r\n');
		}
		case 'geo': {
			const lat = Number(f.latitude.replace(',', '.'));
			const lng = Number(f.longitude.replace(',', '.'));
			if (
				!/^-?\d+([.,]\d+)?$/.test(f.latitude.trim()) ||
				!/^-?\d+([.,]\d+)?$/.test(f.longitude.trim())
			)
				return '';
			const label = f.geoLabel.trim();
			return `geo:${lat},${lng}${label ? `?q=${encodeURIComponent(label)}` : ''}`;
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
	corner: CornerStyle;
	foreground: string;
	background: string;
	quietZone: number;
}

function isFinder(matrix: QrMatrix, row: number, col: number): boolean {
	const n = matrix.size;
	return (row < 7 && col < 7) || (row < 7 && col >= n - 7) || (row >= n - 7 && col < 7);
}

function roundedRectPath(x: number, y: number, size: number, r: number): string {
	return `M${x + r} ${y}h${size - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${size - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${size - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${size - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}Z`;
}

/** Path SVG semua modul gelap, termasuk zona tenang di sekelilingnya. */
export function qrPath(
	matrix: QrMatrix,
	shape: ModuleShape,
	quietZone: number,
	corner: CornerStyle = 'square'
): string {
	const parts: string[] = [];
	if (corner === 'rounded') {
		// Pola pencari digambar sebagai cincin membulat; modulnya dilewati di bawah.
		const origins: [number, number][] = [
			[0, 0],
			[0, matrix.size - 7],
			[matrix.size - 7, 0]
		];
		for (const [row, col] of origins) {
			const x = col + quietZone;
			const y = row + quietZone;
			parts.push(roundedRectPath(x, y, 7, 2));
			parts.push(roundedRectPath(x + 1, y + 1, 5, 1.4));
			parts.push(roundedRectPath(x + 2, y + 2, 3, 0.9));
		}
	}
	for (let row = 0; row < matrix.size; row++) {
		for (let col = 0; col < matrix.size; col++) {
			if (!matrix.isDark(row, col)) continue;
			if (corner === 'rounded' && isFinder(matrix, row, col)) continue;
			const x = col + quietZone;
			const y = row + quietZone;
			if (shape === 'dot') {
				parts.push(`M${x + 0.5} ${y + 0.02}a0.48 0.48 0 1 0 0 0.96a0.48 0.48 0 1 0 0-0.96`);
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

export function qrSvg(
	matrix: QrMatrix,
	style: QrStyle,
	pixelSize: number,
	printMm?: number
): string {
	const total = matrix.size + style.quietZone * 2;
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${printMm ? `${printMm}mm` : pixelSize}" height="${printMm ? `${printMm}mm` : pixelSize}" viewBox="0 0 ${total} ${total}">`,
		`<rect width="${total}" height="${total}" fill="${style.background}"/>`,
		`<path fill-rule="evenodd" d="${qrPath(matrix, style.shape, style.quietZone, style.corner)}" fill="${style.foreground}"/>`,
		'</svg>'
	].join('');
}

export type ValidationError =
	| 'urlScheme'
	| 'url'
	| 'email'
	| 'phone'
	| 'sms'
	| 'geoLat'
	| 'geoLng'
	| 'wifiPassword'
	| 'contactEmail'
	| 'contactPhone';

const emailOk = (value: string) => /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]{2,}$/.test(value.trim());
const coordOk = (value: string) => /^-?\d+([.,]\d+)?$/.test(value.trim());
const phoneOk = (value: string) => {
	const trimmed = value.trim();
	if (!/^\+?[\d\s()-]+$/.test(trimmed)) return false;
	const digits = trimmed.replace(/\D/g, '');
	return digits.length >= 5 && digits.length <= 15;
};

/**
 * Kesalahan isian yang sudah terisi tetapi tidak valid. Medan wajib yang
 * masih kosong bukan kesalahan di sini; itu keadaan contoh/terblokir biasa.
 */
export function validateFields(type: ContentType, f: Fields): ValidationError | null {
	switch (type) {
		case 'url': {
			const url = f.url.trim();
			if (!url) return null;
			if (/\s/.test(url)) return 'url';
			const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
			if (scheme && !/^https?$/i.test(scheme[1])) return 'urlScheme';
			return null;
		}
		case 'wifi':
			if (f.ssid.trim() && f.wifiSecurity !== 'nopass' && !f.wifiPassword) return 'wifiPassword';
			return null;
		case 'email':
			return f.email.trim() && !emailOk(f.email) ? 'email' : null;
		case 'phone':
			return f.phone.trim() && !phoneOk(f.phone) ? 'phone' : null;
		case 'sms':
			return f.smsNumber.trim() && !phoneOk(f.smsNumber) ? 'sms' : null;
		case 'vcard':
			if (f.contactEmail.trim() && !emailOk(f.contactEmail)) return 'contactEmail';
			if (f.contactPhone.trim() && !phoneOk(f.contactPhone)) return 'contactPhone';
			return null;
		case 'geo': {
			const lat = Number(f.latitude.replace(',', '.'));
			const lng = Number(f.longitude.replace(',', '.'));
			if (f.latitude.trim() && (!coordOk(f.latitude) || lat < -90 || lat > 90)) return 'geoLat';
			if (f.longitude.trim() && (!coordOk(f.longitude) || lng < -180 || lng > 180)) return 'geoLng';
			return null;
		}
		default:
			return null;
	}
}

/**
 * Batas logo PRD 9.14 pada koreksi error H: area terlindungi paling besar
 * floor(N × 0,20) modul, sisi logo paling besar area itu dikurangi 2 modul
 * (bantalan sekurang-kurangnya 1 modul di tiap sisi).
 */
export function logoMaxSideModules(matrixSize: number): number {
	return Math.max(1, Math.floor(matrixSize * 0.2) - 2);
}

/** Batas sisi logo sebagai persen dari lebar total termasuk zona tenang. */
export function logoMaxPercent(matrixSize: number, totalModules: number): number {
	return (logoMaxSideModules(matrixSize) / totalModules) * 100;
}

function hexRgb(hex: string): [number, number, number] {
	const value = hex.replace('#', '');
	return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
}

export interface RasterLogo {
	width: number;
	height: number;
	/** RGBA, width × height × 4. */
	data: Uint8ClampedArray;
}

/**
 * Render QR akhir ke piksel RGBA persis seperti ekspor: bentuk modul, sudut,
 * warna, zona tenang, dan logo di tengah dengan bantalan 1 modul.
 */
export function renderRgba(
	matrix: QrMatrix,
	style: QrStyle,
	scale = 8,
	logo: RasterLogo | null = null,
	logoSideModules = 0
): { data: Uint8ClampedArray; width: number; height: number } {
	const total = matrix.size + style.quietZone * 2;
	const width = total * scale;
	const data = new Uint8ClampedArray(width * width * 4);
	const fg = hexRgb(style.foreground);
	const bg = hexRgb(style.background);
	const darkAt = (mx: number, my: number): boolean => {
		const col = Math.floor(mx) - style.quietZone;
		const row = Math.floor(my) - style.quietZone;
		if (row < 0 || col < 0 || row >= matrix.size || col >= matrix.size) return false;
		if (style.corner === 'rounded' && isFinder(matrix, row, col)) {
			const fx = mx - style.quietZone - (col >= matrix.size - 7 ? matrix.size - 7 : 0);
			const fy = my - style.quietZone - (row >= matrix.size - 7 ? matrix.size - 7 : 0);
			const inRounded = (x: number, y: number, size: number, r: number) => {
				const dx = Math.max(x + r - fx, 0, fx - (x + size - r));
				const dy = Math.max(y + r - fy, 0, fy - (y + size - r));
				return fx >= x && fx < x + size && fy >= y && fy < y + size && dx * dx + dy * dy <= r * r;
			};
			return (inRounded(0, 0, 7, 2) && !inRounded(1, 1, 5, 1.4)) || inRounded(2, 2, 3, 0.9);
		}
		if (!matrix.isDark(row, col)) return false;
		const lx = mx - Math.floor(mx);
		const ly = my - Math.floor(my);
		if (style.shape === 'dot') return (lx - 0.5) ** 2 + (ly - 0.5) ** 2 <= 0.48 ** 2;
		if (style.shape === 'rounded') {
			const dx = Math.max(0.22 - lx, 0, lx - 0.78);
			const dy = Math.max(0.22 - ly, 0, ly - 0.78);
			return dx * dx + dy * dy <= 0.22 ** 2;
		}
		return true;
	};
	for (let y = 0; y < width; y++) {
		for (let x = 0; x < width; x++) {
			const [r, g, b] = darkAt((x + 0.5) / scale, (y + 0.5) / scale) ? fg : bg;
			const i = (y * width + x) * 4;
			data[i] = r;
			data[i + 1] = g;
			data[i + 2] = b;
			data[i + 3] = 255;
		}
	}
	if (logo && logoSideModules > 0) {
		const side = logoSideModules * scale;
		const at = (width - side) / 2;
		const pad = scale;
		for (let y = Math.floor(at - pad); y < at + side + pad; y++) {
			for (let x = Math.floor(at - pad); x < at + side + pad; x++) {
				if (x < 0 || y < 0 || x >= width || y >= width) continue;
				const i = (y * width + x) * 4;
				data[i] = bg[0];
				data[i + 1] = bg[1];
				data[i + 2] = bg[2];
				data[i + 3] = 255;
			}
		}
		const fit = Math.min(side / logo.width, side / logo.height);
		const drawW = Math.max(1, Math.round(logo.width * fit));
		const drawH = Math.max(1, Math.round(logo.height * fit));
		const offX = Math.floor((side - drawW) / 2);
		const offY = Math.floor((side - drawH) / 2);
		for (let y = 0; y < drawH; y++) {
			for (let x = 0; x < drawW; x++) {
				const sx = Math.min(logo.width - 1, Math.floor((x / drawW) * logo.width));
				const sy = Math.min(logo.height - 1, Math.floor((y / drawH) * logo.height));
				const si = (sy * logo.width + sx) * 4;
				const alpha = logo.data[si + 3] / 255;
				const i = ((Math.floor(at) + offY + y) * width + Math.floor(at) + offX + x) * 4;
				for (let c = 0; c < 3; c++)
					data[i + c] = Math.round(logo.data[si + c] * alpha + bg[c] * (1 - alpha));
				data[i + 3] = 255;
			}
		}
	}
	return { data, width, height: width };
}

/** Uji pindai dekoder lokal: payload hasil dekode harus sama persis. */
export function decodeCheck(
	matrix: QrMatrix,
	style: QrStyle,
	payload: string,
	logo: RasterLogo | null = null,
	logoSideModules = 0,
	scale = 8
): boolean {
	const image = renderRgba(matrix, style, scale, logo, logoSideModules);
	const result = jsQR(image.data, image.width, image.height, {
		inversionAttempts: 'attemptBoth'
	});
	return result?.data === payload;
}

export interface PdfLogo {
	width: number;
	height: number;
	/** RGB mentah, width × height × 3, sudah dikomposit di atas warna latar. */
	rgb: Uint8Array;
}

const pdfNum = (value: number) => Number(value.toFixed(3)).toString();

/**
 * PDF minimal satu QR per halaman, ukuran halaman = ukuran cetak (mm),
 * modul vektor. Tanpa dependensi tambahan.
 */
export function buildPdf(
	matrix: QrMatrix,
	style: QrStyle,
	printMm: number,
	logo: PdfLogo | null = null,
	logoSideModules = 0
): Uint8Array {
	const page = (printMm * 72) / 25.4;
	const total = matrix.size + style.quietZone * 2;
	const unit = page / total;
	const fg = hexRgb(style.foreground).map((c) => pdfNum(c / 255));
	const bg = hexRgb(style.background).map((c) => pdfNum(c / 255));
	const yTop = (row: number) => page - (row + style.quietZone) * unit;
	const lines: string[] = [`${bg.join(' ')} rg 0 0 ${pdfNum(page)} ${pdfNum(page)} re f`];
	lines.push(`${fg.join(' ')} rg`);
	const circle = (cx: number, cy: number, r: number) => {
		const k = r * 0.5523;
		lines.push(
			`${pdfNum(cx - r)} ${pdfNum(cy)} m ${pdfNum(cx - r)} ${pdfNum(cy + k)} ${pdfNum(cx - k)} ${pdfNum(cy + r)} ${pdfNum(cx)} ${pdfNum(cy + r)} c ` +
				`${pdfNum(cx + k)} ${pdfNum(cy + r)} ${pdfNum(cx + r)} ${pdfNum(cy + k)} ${pdfNum(cx + r)} ${pdfNum(cy)} c ` +
				`${pdfNum(cx + r)} ${pdfNum(cy - k)} ${pdfNum(cx + k)} ${pdfNum(cy - r)} ${pdfNum(cx)} ${pdfNum(cy - r)} c ` +
				`${pdfNum(cx - k)} ${pdfNum(cy - r)} ${pdfNum(cx - r)} ${pdfNum(cy - k)} ${pdfNum(cx - r)} ${pdfNum(cy)} c f`
		);
	};
	const roundedRect = (x: number, y: number, size: number, r: number) => {
		// y adalah tepi bawah.
		const k = r * 0.5523;
		lines.push(
			`${pdfNum(x + r)} ${pdfNum(y)} m ${pdfNum(x + size - r)} ${pdfNum(y)} l ` +
				`${pdfNum(x + size - r + k)} ${pdfNum(y)} ${pdfNum(x + size)} ${pdfNum(y + r - k)} ${pdfNum(x + size)} ${pdfNum(y + r)} c ` +
				`${pdfNum(x + size)} ${pdfNum(y + size - r)} l ` +
				`${pdfNum(x + size)} ${pdfNum(y + size - r + k)} ${pdfNum(x + size - r + k)} ${pdfNum(y + size)} ${pdfNum(x + size - r)} ${pdfNum(y + size)} c ` +
				`${pdfNum(x + r)} ${pdfNum(y + size)} l ` +
				`${pdfNum(x + r - k)} ${pdfNum(y + size)} ${pdfNum(x)} ${pdfNum(y + size - r + k)} ${pdfNum(x)} ${pdfNum(y + size - r)} c ` +
				`${pdfNum(x)} ${pdfNum(y + r)} l ` +
				`${pdfNum(x)} ${pdfNum(y + r - k)} ${pdfNum(x + r - k)} ${pdfNum(y)} ${pdfNum(x + r)} ${pdfNum(y)} c f`
		);
	};
	if (style.corner === 'rounded') {
		const origins: [number, number][] = [
			[0, 0],
			[0, matrix.size - 7],
			[matrix.size - 7, 0]
		];
		for (const [row, col] of origins) {
			const x = (col + style.quietZone) * unit;
			const top = yTop(row);
			roundedRect(x, top - 7 * unit, 7 * unit, 2 * unit);
			lines.push(`${bg.join(' ')} rg`);
			roundedRect(x + unit, top - 6 * unit, 5 * unit, 1.4 * unit);
			lines.push(`${fg.join(' ')} rg`);
			roundedRect(x + 2 * unit, top - 5 * unit, 3 * unit, 0.9 * unit);
		}
	}
	for (let row = 0; row < matrix.size; row++) {
		for (let col = 0; col < matrix.size; col++) {
			if (!matrix.isDark(row, col)) continue;
			if (style.corner === 'rounded' && isFinder(matrix, row, col)) continue;
			if (style.shape === 'square') {
				let end = col;
				while (
					end + 1 < matrix.size &&
					matrix.isDark(row, end + 1) &&
					!(style.corner === 'rounded' && isFinder(matrix, row, end + 1))
				)
					end++;
				lines.push(
					`${pdfNum((col + style.quietZone) * unit)} ${pdfNum(yTop(row) - unit)} ${pdfNum((end - col + 1) * unit)} ${pdfNum(unit)} re f`
				);
				col = end;
				continue;
			}
			const x = (col + style.quietZone) * unit;
			const top = yTop(row);
			if (style.shape === 'dot') circle(x + unit / 2, top - unit / 2, unit * 0.48);
			else if (style.shape === 'rounded') roundedRect(x, top - unit, unit, unit * 0.22);
			else lines.push(`${pdfNum(x)} ${pdfNum(top - unit)} ${pdfNum(unit)} ${pdfNum(unit)} re f`);
		}
	}
	if (logo && logoSideModules > 0) {
		const side = logoSideModules * unit;
		const at = (page - side) / 2;
		lines.push(
			`${bg.join(' ')} rg ${pdfNum(at - unit)} ${pdfNum(at - unit)} ${pdfNum(side + 2 * unit)} ${pdfNum(side + 2 * unit)} re f`
		);
		lines.push(`q ${pdfNum(side)} 0 0 ${pdfNum(side)} ${pdfNum(at)} ${pdfNum(at)} cm /Im1 Do Q`);
	}
	const content = lines.join('\n');
	const objects: (string | Uint8Array)[][] = [
		['<< /Type /Catalog /Pages 2 0 R >>'],
		['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
		[
			`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfNum(page)} ${pdfNum(page)}] ` +
				`/Contents 4 0 R${logo ? ' /Resources << /XObject << /Im1 5 0 R >> >>' : ''} >>`
		],
		[`<< /Length ${content.length} >>\nstream\n`, content, '\nendstream']
	];
	if (logo) {
		objects.push([
			`<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} ` +
				`/ColorSpace /DeviceRGB /BitsPerComponent 8 /Length ${logo.rgb.length} >>\nstream\n`,
			logo.rgb,
			'\nendstream'
		]);
	}
	const encoder = new TextEncoder();
	const chunks: Uint8Array[] = [encoder.encode('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')];
	const offsets: number[] = [];
	let length = chunks[0].length;
	objects.forEach((parts, index) => {
		offsets.push(length);
		const head = encoder.encode(`${index + 1} 0 obj\n`);
		const tail = encoder.encode('\nendobj\n');
		chunks.push(head);
		length += head.length;
		for (const part of parts) {
			const bytes = typeof part === 'string' ? encoder.encode(part) : part;
			chunks.push(bytes);
			length += bytes.length;
		}
		chunks.push(tail);
		length += tail.length;
	});
	const xrefAt = length;
	let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	for (const offset of offsets) xref += `${String(offset).padStart(10, '0')} 00000 n \n`;
	xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
	chunks.push(encoder.encode(xref));
	const pdf = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
	let at = 0;
	for (const chunk of chunks) {
		pdf.set(chunk, at);
		at += chunk.length;
	}
	return pdf;
}

/** Panduan cetak PRD 11.5: m=0,40 mm, faktor risiko dikalikan. */
export function printGuidance(
	matrixSize: number,
	quietZone: number,
	shape: ModuleShape,
	hasLogo: boolean,
	inverted: boolean
): { totalModules: number; minPrintMm: number } {
	const totalModules = matrixSize + quietZone * 2;
	const factors = (shape === 'square' ? 1 : 1.25) * (hasLogo ? 1.15 : 1) * (inverted ? 1.15 : 1);
	return { totalModules, minPrintMm: Math.max(20, Math.ceil(totalModules * 0.4 * factors)) };
}

/** Ukuran PNG dibulatkan ke kelipatan modul total agar skala piksel utuh. */
export function snapPngSize(exportSize: number, totalModules: number): number {
	return Math.max(totalModules, Math.ceil(exportSize / totalModules) * totalModules);
}
