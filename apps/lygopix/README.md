# Lygopix

Kompresor gambar yang berjalan penuh di browser, dalam bahasa Indonesia (`/id/`) dan Inggris (`/en/`). Gambar dibaca, dikompresi, dan dikemas jadi ZIP di perangkat pengguna, tanpa akun dan tanpa server aplikasi.

Satu batch menampung sampai 50 berkas. Format keluaran, kualitas, target ukuran, dan lebar maksimum bisa diatur, lalu hasilnya dibandingkan dengan gambar asli sebelum diunduh.

## Menjalankan

Butuh Node 24.

```sh
npm install
npm run dev
```

Untuk melihat hasil build:

```sh
npm run build
npm run preview
```

Gerbang sebelum merge dan deploy:

```sh
npm run check && npm run lint && npm test && npm run build
```

## Susunan `src/lib`

- `Tool.svelte`: tampilan dan alur alat.
- `engine.ts`: pekerjaan di canvas, yaitu dekode, resize, encode, dan pencarian kualitas untuk target ukuran.
- `compress.ts`: logika tanpa DOM, yaitu deteksi format, batas, nama berkas, metadata, dan ZIP.
- `copy.ts`: semua teks antarmuka. Kunci Indonesia dan Inggris harus sama; `copy.test.ts` memeriksanya.
- `analytics.ts` dan `theme.ts`: hitungan agregat opsional dan pilihan tema.

## Warna

Antarmuka memakai lima warna: `#8d99ae`, `#2b2d42`, `#edf2f4`, `#ef233c`, dan `#d90429`. Tokennya ada di `src/app.css`. Warna lain hanya boleh campuran kelimanya lewat `color-mix()`; `src/palette.test.ts` menolak warna keenam dan memeriksa kontrasnya.

Merah penuh dipakai untuk dua hal: tombol utama dan ukuran yang berkurang. Hasil yang membesar memakai abu.

## Deploy ke Vercel

Impor repo ini sebagai proyek Vercel. `vercel.json` sudah mengatur perintah build (seluruh gerbang di atas), folder keluaran `build`, dan header keamanan.

Variabel `VITE_ANALYTICS_ENDPOINT` opsional dan dibaca saat build. Tanpa variabel itu, atau saat Do Not Track aktif, tidak ada yang dikirim. Kalau diisi, halaman mengirim hitungan kunjungan dan unduhan ke alamat tersebut tanpa cookie: produk, halaman, bahasa, jenis unduhan, dan domain asal. CSP di `vercel.json` hanya mengizinkan koneksi ke domain sendiri, jadi endpoint di domain lain harus ditambahkan ke `connect-src`. Halaman belum menjelaskan hitungan ini kepada pengunjung; tambahkan penjelasannya sebelum mengisi variabel itu.

## Keterbatasan

- Keluaran WebP dan AVIF mengikuti encoder browser; format yang tidak tersedia dinonaktifkan. Chromium 159 menulis WebP tetapi tidak AVIF (dicek 26 Desember 2026). Menurut [caniuse](https://caniuse.com/mdn-api_htmlcanvaselement_toblob_type_parameter_webp), Safari tidak menulis WebP.
- HEIC hanya bisa jadi masukan dan hanya terbaca di browser yang mendukungnya. Menurut [caniuse](https://caniuse.com/heif), itu Safari 17 ke atas.
- Berkas yang terpotong ditolak, termasuk yang hanya kehilangan penanda akhirnya, supaya bagian yang hilang tidak diam-diam jadi kosong.
- Chromium mengabaikan orientasi EXIF pada WebP, jadi WebP seperti itu keluar sesuai tampilannya di browser.
- PNG ditulis ulang oleh browser. Hasilnya bisa lebih besar dari aslinya, PNG 16-bit turun ke 8-bit, dan warna piksel setengah transparan bisa bergeser sedikit.
- Batas memori ponsel belum diukur di perangkat fisik. Gambar besar bisa gagal di sana walaupun masih di bawah 100 megapiksel.

## Lisensi

Kode berlisensi [AGPL-3.0](LICENSE). Hasil kompresi bebas dipakai, termasuk komersial, tanpa atribusi, selama pemakainya berhak atas gambar aslinya.
