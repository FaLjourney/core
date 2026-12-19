# core

Monorepo keluarga alat desain Naufal. Semua produk setara, gratis, tanpa akun,
berjalan di browser, dan berkas pengguna diproses lokal. Hasil yang dibuat
pengguna bebas dipakai, termasuk untuk pekerjaan komersial, tanpa atribusi.

Valchora, generator wallpaper yang sudah live di https://valchora.vercel.app/,
berada di repo terpisah dan bukan bagian monorepo ini. Sembilan produk baru
dan halaman pusatnya, **Falverse**, dibangun di sini. Nama hub diputuskan Naufal pada 20 Desember 2026: **Falverse**. Domainnya belum dibeli; tiap produk nanti hidup di subdomain di bawah domain Falverse. Cek 20 Desember 2026: tidak ditemukan produk persis bernama Falverse, `falverse.app` tidak ada catatan RDAP-nya (404), `falverse.com` belum terbukti statusnya. RDAP kosong bukan jaminan domain tersedia; cek registrar dan merek wajib sebelum domain dibeli.

## Produk dan urutan bangun

Produk kecil dibangun lebih dulu:

| Urutan | Produk | Fungsi | Status |
| --- | --- | --- | --- |
| 1 | Kerangka bersama + [Falverse](apps/hub/) | Halaman pusat dan kerangka bersama minimum | Belum dibangun |
| 2 | [Diffusora](apps/diffusora/) | Shadow generator | Dalam pembangunan |
| 3 | [Quadpix](apps/quadpix/) | QR generator | Belum dibangun |
| 4 | [Gradfold](apps/gradfold/) | Gradient generator | Belum dibangun |
| 5 | [Lygopix](apps/lygopix/) | Image compressor | Belum dibangun |
| 6 | [Paletheia](apps/paletheia/) | Palette generator | Dalam pembangunan |
| 7 | [Pattix](apps/pattix/) | Pattern generator | Belum dibangun |
| 8 | [Glyphvox](apps/glyphvox/) | Font pairing generator | Belum dibangun |
| 9 | [Iconietta](apps/iconietta/) | Icon dan favicon generator | Belum dibangun |
| 10 | [Praximorph](apps/praximorph/) | Design system generator untuk AI | Belum dibangun |

PRD kesembilan produk ada di [docs/prd/](docs/prd/), mulai dari
[indeksnya](docs/prd/00-index-prd.md).

## Stack

SvelteKit 3, Svelte 5, TypeScript strict, Vite, adapter-static. Tanpa server
dan tanpa database; tiap produk di-deploy sebagai situs statis di subdomain
di bawah domain Falverse.

## Perintah

Dari root, perintah berikut diteruskan ke semua workspace yang memilikinya:

```sh
npm run check
npm test
npm run lint
npm run build
```

## Lisensi

Kode berlisensi AGPL-3.0 (lihat [LICENSE](LICENSE)). Hasil yang dibuat
pengguna dengan alat-alat ini bebas dipakai untuk pekerjaan komersial tanpa
atribusi; aset unggahan pengguna dan font pihak ketiga tetap mengikuti hak
serta lisensi aslinya.
