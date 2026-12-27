import { luminance, type Mode, type PreviewSettings } from './shadow';

const DARK_TEXT = '#17171c';
const DARK_SURFACE = '#1d1d24';

/** Warna teks yang terbaca di atas `hex`: gelap di permukaan terang, terang di permukaan gelap. */
export function contrastColor(hex: string): string {
	return luminance(hex) > 0.18 ? DARK_TEXT : '#f5f5f7';
}

export interface PreviewColors {
	/** Nilai CSS `background` untuk bidang di belakang komponen. */
	background: string;
	text: string;
	surface: string;
	surfaceText: string;
}

/**
 * Warna bidang pratinjau. Teks mengikuti latar dan permukaannya sendiri, bukan
 * tema halaman; `dark` hanya dipakai pola Valchora, yang punya dua versi. `night`: versi
 * gelap bayangannya sedang tampil, jadi permukaan bawaan ikut gelap di latar khusus juga.
 */
export function previewColors(
	preview: PreviewSettings,
	dark: boolean,
	night = false
): PreviewColors {
	let background = '#f4f4f6';
	let text = DARK_TEXT;
	let darkSurface = '';
	switch (preview.background) {
		case 'gelap':
			[background, text, darkSurface] = ['#101014', '#ffffff', DARK_SURFACE];
			break;
		case 'indigo':
			[background, text] = ['var(--indigo)', '#ffffff'];
			break;
		case 'shader':
			[background, text] = ['#2a0a52', '#ffffff'];
			break;
		case 'pola':
			background = 'var(--pola-bg) var(--pola-image) center / cover';
			[text, darkSurface] = dark ? [DARK_TEXT, DARK_SURFACE] : ['#ffffff', ''];
			break;
		case 'khusus':
			background = preview.customBackground;
			text = contrastColor(background);
			if (night) darkSurface = DARK_SURFACE;
	}
	// Permukaan putih bawaan jadi gelap di latar gelap; warna pilihan pengguna tidak diubah.
	const surface =
		darkSurface && preview.surface.toLowerCase() === '#ffffff' ? darkSurface : preview.surface;
	return { background, text, surface, surfaceText: contrastColor(surface) };
}

/** Latar pratinjau segelap tema gelap: latar 'gelap', atau warna khusus yang hampir hitam. */
export function darkBackground({ background, customBackground }: PreviewSettings): boolean {
	return background === 'gelap' || (background === 'khusus' && luminance(customBackground) < 0.06);
}

/** Peringatan bila permukaan contoh nyaris sama dengan latarnya. */
export function previewWarnings(
	preview: PreviewSettings,
	mode: Mode,
	lang: 'id' | 'en',
	night = false
): string[] {
	// Tombol punya warna sendiri, modal punya lapisan redup; pelat skala selalu memakai permukaan.
	if (mode === 'single' && !['kartu', 'teks'].includes(preview.component)) return [];
	const { background, surface } = previewColors(preview, false, night);
	// Pola, shader, dan variabel CSS tidak punya satu warna yang bisa dibandingkan.
	if (!background.startsWith('#') || preview.background === 'shader') return [];
	const [dark, light] = [luminance(background), luminance(surface)].sort((a, b) => a - b);
	// Kartu putih di latar terang bawaan 1,10; di bawah 1,08 tepinya praktis hilang.
	if ((light + 0.05) / (dark + 0.05) >= 1.08) return [];
	return [
		lang === 'id'
			? 'Permukaan dan latar hampir sama, jadi tepi komponen hanya terlihat dari bayangannya. Tambahkan border atau bedakan warnanya.'
			: 'The surface and background are almost the same, so only the shadow shows the component edge. Add a border or change one of the colours.'
	];
}
