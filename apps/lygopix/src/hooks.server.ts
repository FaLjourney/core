import type { Handle } from '@sveltejs/kit/hooks';

// Berjalan saat prerender: <html lang> mengikuti alamat /id/ atau /en/.
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%lang%', event.url.pathname.startsWith('/en') ? 'en' : 'id')
	});
