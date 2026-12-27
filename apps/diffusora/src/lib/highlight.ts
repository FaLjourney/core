import type { ExportFormat } from './shadow';

/** Lima angka pembentuk bayangan; warnanya ada di app.css. */
export type Tone = 'x' | 'y' | 'blur' | 'spread' | 'opacity';

export interface Segment {
	text: string;
	tone?: Tone;
}

const CSS_LAYER =
	/(?<x>-?\d+px) (?<y>-?\d+px) (?<blur>\d+px) (?<spread>-?\d+px) rgb\([\d ]+\/ (?<opacity>[\d.]+)\)/dg;
const DTCG_LAYER =
	/"alpha": (?<opacity>[\d.]+)[^]*?"offsetX": \{\s*"value": (?<x>-?\d+)[^]*?"offsetY": \{\s*"value": (?<y>-?\d+)[^]*?"blur": \{\s*"value": (?<blur>\d+)[^]*?"spread": \{\s*"value": (?<spread>-?\d+)/dg;

/** Potong hasil ekspor di kelima angka milik lapisan ke-`nth`; gabungannya selalu teks aslinya. */
export function highlight(text: string, format: ExportFormat, nth: number): Segment[] {
	const layers = [...text.matchAll(format === 'dtcg' ? DTCG_LAYER : CSS_LAYER)];
	const groups = layers[nth]?.indices?.groups ?? {};
	const segments: Segment[] = [];
	let at = 0;
	for (const [tone, [start, end]] of Object.entries(groups).sort((a, b) => a[1][0] - b[1][0])) {
		segments.push(
			{ text: text.slice(at, start) },
			{ text: text.slice(start, end), tone: tone as Tone }
		);
		at = end;
	}
	return [...segments, { text: text.slice(at) }];
}
