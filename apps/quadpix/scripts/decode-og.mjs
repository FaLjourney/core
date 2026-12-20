// PNG biner disimpan sebagai .b64 agar bisa masuk repo lewat snapshot teks;
// skrip ini mengembalikannya jadi PNG sebelum build/dev.
import { readFileSync, writeFileSync } from 'node:fs';
for (const name of ['apple-touch-icon.png', 'og-id.png', 'og-en.png']) {
	const b64 = readFileSync(new URL(`../assets/${name}.b64`, import.meta.url), 'utf8');
	writeFileSync(new URL(`../static/${name}`, import.meta.url), Buffer.from(b64, 'base64'));
}
