export type Locale = 'id' | 'en';

export const locales = ['id', 'en'] as const satisfies readonly Locale[];
export const defaultLocale: Locale = 'id';

export function isLocale(value: unknown): value is Locale {
	return value === 'id' || value === 'en';
}

/** Locale from the first path segment (`/id/...`, `/en/...`), or null when absent. */
export function localeFromPath(pathname: string): Locale | null {
	const segment = pathname.split('/').find(Boolean);
	return isLocale(segment) ? segment : null;
}

/** Path with its locale prefix replaced, or added when it has none. Query/hash are kept. */
export function localizedPath(pathname: string, locale: Locale): string {
	const suffixAt = pathname.search(/[?#]/);
	const path = suffixAt === -1 ? pathname : pathname.slice(0, suffixAt);
	const suffix = suffixAt === -1 ? '' : pathname.slice(suffixAt);
	const segments = path.split('/').filter(Boolean);
	if (isLocale(segments[0])) segments.shift();
	const rest = segments.join('/');
	return `/${locale}/${rest ? `${rest}${path.endsWith('/') ? '/' : ''}` : ''}${suffix}`;
}

/**
 * Pick a locale from an Accept-Language header, `navigator.language`,
 * or `navigator.languages`. Falls back to `defaultLocale`.
 */
export function detectLocale(input?: string | readonly string[] | null): Locale {
	const list: readonly string[] = Array.isArray(input) ? input : [input ?? ''];
	const tags = list
		.flatMap((value) =>
			value.split(',').map((part) => {
				const [tag, ...params] = part.trim().split(';');
				const q = params.find((p) => p.trim().startsWith('q='));
				return { tag: tag.trim().toLowerCase(), q: q ? Number(q.split('=')[1]) || 0 : 1 };
			})
		)
		.sort((a, b) => b.q - a.q);
	for (const { tag } of tags) {
		const primary = tag.split('-')[0];
		if (isLocale(primary)) return primary;
	}
	return defaultLocale;
}
