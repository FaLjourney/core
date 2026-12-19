# Quadpix

Generator QR statis di browser, bagian dari keluarga alat desain Falverse.
Tanpa akun; isi QR diproses lokal dan tidak pernah disimpan.

Fungsi V1: delapan jenis isi (URL, teks, Wi-Fi, email, telepon, SMS,
kontak vCard 3.0, lokasi), bentuk modul persegi/membulat/titik, sudut
pencari persegi/membulat, zona tenang 4–8 modul, warna bebas dengan rasio
kontras, logo tengah dengan batas rumus PRD 9.14 (dirasterisasi lokal),
uji pindai dekoder wajib sebelum unduh (PRD 9.16), panduan cetak dinamis
PRD 11.5, ekspor SVG (ukuran fisik mm), PNG (ukuran dibulatkan ke
kelipatan modul), dan PDF satu halaman seukuran cetak dengan modul
vektor. Antarmuka Indonesia dan Inggris di `/id/` dan `/en/`; bahasa awal
mengikuti browser (Indonesia bila browser berbahasa Indonesia, selain itu
Inggris). Hanya pengaturan tampilan/ekspor yang disimpan di browser;
tema manual memakai kunci keluarga `theme-mode`. Analitik agregat tanpa
cookie lewat `@core/analytics` (produk, halaman, bahasa, jenis ekspor;
tidak pernah isi QR), menghormati Do Not Track dan nonaktif sampai
endpoint dikonfigurasi saat deploy.

Material: karya Valchora Dithering × Bara sebagai bahan kartu/poster,
shader modul dither buatan sendiri, foto suasana generate berlabel
ilustrasi. Logo saat ini sementara, menunggu logo dari Naufal.

Hasil QR bebas dipakai termasuk komersial tanpa atribusi. Kode Quadpix
berlisensi AGPL-3.0. Pustaka pihak ketiga: `qrcode` (MIT) untuk matriks
QR dan `jsqr` (Apache-2.0) untuk dekoder uji pindai; pemberitahuan
lisensinya mengikuti paket masing-masing.

Status: fungsi V1 dibangun, menunggu vonis dan deploy (domain Falverse
belum diputuskan). Posisi urutan bangun: 3 dari 10, sesudah Diffusora.
