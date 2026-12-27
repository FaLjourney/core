import type { Handle } from '@sveltejs/kit/hooks';

// Berjalan saat prerender: halaman /en/ ditulis dengan lang="en".
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			event.url.pathname.startsWith('/en')
				? html.replace('<html lang="id">', '<html lang="en">')
				: html
	});
