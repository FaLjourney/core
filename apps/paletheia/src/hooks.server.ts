import type { Handle } from '@sveltejs/kit/hooks';

// Berjalan saat build: halaman statis /en/ harus menyatakan dirinya berbahasa Inggris.
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%lang%', event.url.pathname.startsWith('/en') ? 'en' : 'id'),
		// Kode HEX besar di layar pertama memakai Manrope; dimuat lebih awal supaya tidak bergeser.
		preload: (input) =>
			input.type === 'js' ||
			input.type === 'css' ||
			(input.type === 'font' && input.filename.includes('manrope-latin-wght'))
	});
