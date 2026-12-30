// PNG biner disimpan sebagai .b64 agar bisa masuk repo lewat snapshot teks;
// skrip ini mengembalikannya jadi PNG sebelum build/dev.
import { readFileSync, writeFileSync } from 'node:fs';
const b64 = readFileSync(new URL('../assets/og.png.b64', import.meta.url), 'utf8');
writeFileSync(new URL('../static/og.png', import.meta.url), Buffer.from(b64, 'base64'));
