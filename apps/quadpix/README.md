# Quadpix

Generator QR statis yang berjalan di browser, bagian dari keluarga alat
desain Falverse. Tanpa akun. Isi QR diproses di perangkat pengguna dan
tidak pernah disimpan.

Ada delapan jenis isi: URL, teks, Wi-Fi, email, telepon, SMS, kontak
vCard 3.0, dan lokasi. Modulnya bisa persegi, membulat, atau titik;
sudut pencari persegi atau membulat; zona tenang 4–8 modul. Warna bebas
dengan rasio kontras yang ditampilkan. Logo di tengah dibatasi rumus
PRD 9.14 dan dirasterisasi lokal. Sebelum unduhan dibuka, hasil akhir
wajib lolos uji pindai dekoder (PRD 9.16): QR didekode ulang dan
dicocokkan dengan isinya. Itu bukti lokal, bukan jaminan semua pemindai.
Panduan cetak dihitung dari kepadatan QR (PRD 11.5) dan sifatnya
perkiraan.

Ekspornya SVG dengan ukuran fisik mm, PNG yang ukurannya dibulatkan ke
kelipatan modul, dan PDF satu halaman seukuran cetak dengan modul
vektor. Antarmuka Indonesia dan Inggris di `/id/` dan `/en/`; bahasa
awal mengikuti browser, Indonesia bila browser berbahasa Indonesia,
selain itu Inggris. Yang disimpan di browser hanya pengaturan tampilan
dan ekspor. Tema manual memakai kunci keluarga `theme-mode`. Analitik
agregat tanpa cookie lewat `@core/analytics` mencatat produk, halaman,
bahasa, dan jenis ekspor, tidak pernah isi QR. Ia menghormati Do Not
Track dan nonaktif sampai endpoint dikonfigurasi saat deploy.

Material halamannya karya Valchora Dithering × Bara untuk kartu dan
poster, shader modul dither buatan sendiri, dan foto suasana generate
berlabel ilustrasi. Logo piksel Q dibuat oleh Naufal.

Hasil QR bebas dipakai, termasuk komersial, tanpa atribusi. Kode
Quadpix berlisensi AGPL-3.0. Pustaka pihak ketiga: `qrcode` (MIT)
untuk matriks QR dan `jsqr` (Apache-2.0) untuk dekoder uji pindai;
pemberitahuan lisensinya mengikuti paket masing-masing.

Status: V1 live di https://quadpix.vercel.app sebagai alamat sementara.
Domain Falverse belum dibeli. Urutan bangun 3 dari 10, sesudah
Diffusora.
