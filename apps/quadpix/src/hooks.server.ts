import type { Handle } from '@sveltejs/kit/hooks';

// Atribut lang mengikuti rute saat prerender (/en/ berbahasa Inggris).
export const handle: Handle = async ({ event, resolve }) => {
	const lang = event.url.pathname.startsWith('/en') ? 'en' : 'id';
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('<html lang="id">', `<html lang="${lang}">`)
	});
};
