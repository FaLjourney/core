# Indeks PRD Delapan Produk Baru

Delapan PRD ini dibuat dan disetujui Naufal pada 19 Desember 2026 untuk produk baru yang namanya sudah disetujui. Valchora tidak termasuk karena produk wallpaper sudah ada sebagai Falette. Pattern generator juga tidak termasuk karena namanya belum dipilih.

## Daftar PRD

1. [Paletheia — Palette Generator](01-paletheia-prd.md)
2. [Iconietta — Icon dan Favicon Generator](02-iconietta-prd.md)
3. [Lygopix — Image Compressor](03-lygopix-prd.md)
4. [Gradfold — Gradient Generator](04-gradfold-prd.md)
5. [Quadpix — QR Generator](05-quadpix-prd.md)
6. [Diffusora — Shadow Generator](06-diffusora-prd.md)
7. [Glyphvox — Font Pairing Generator](07-glyphvox-prd.md)
8. [Praximorph — Design System Generator untuk AI](08-praximorph-prd.md)

## Prinsip bersama

- Semua produk setara dan terhubung lewat halaman pusat. Tidak ada produk unggulan.
- Gratis dan tanpa akun.
- Berjalan di browser. Berkas pengguna diproses lokal dan tidak diunggah ke server.
- Halaman produk menjelaskan alatnya dengan jujur. Alat kerja harus bisa dipakai tanpa membaca halaman pemasaran yang panjang.
- Hasil pengguna diarahkan bebas dipakai, termasuk untuk pekerjaan komersial. Bunyi izin resminya masih perlu ditetapkan.
- Bentuk tiap produk lahir dari bahannya sendiri: warna untuk Paletheia, piksel untuk Quadpix, huruf untuk Glyphvox, dan seterusnya. Satu kostum visual tidak dipakai ulang untuk semua produk.
- Produk kecil cukup membuka alatnya langsung. Produk besar boleh mempunyai halaman produk dan halaman kerja terpisah.
- Paletheia, Gradfold, Glyphvox, Diffusora, dan Iconietta dapat memasok bahan ke Praximorph melalui format token bersama.
- Nama yang sudah dicek bentroknya belum berarti domain tersedia atau merek aman. Pemeriksaan registrar dan merek tetap dilakukan sebelum nama dikunci.

## Keputusan bersama

Sudah diputuskan Naufal pada 19 Desember 2026:

1. Struktur alamat memakai satu domain halaman pusat dengan subdomain untuk tiap produk, misalnya `paletheia.[domain-pusat]`. Nama dan domain halaman pusat diputuskan belakangan.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. Bentuk halaman awal campuran menurut ukuran produk. Iconietta dan Praximorph mempunyai halaman produk dan halaman kerja terpisah. Paletheia, Lygopix, Gradfold, Quadpix, Diffusora, dan Glyphvox langsung membuka alatnya, dengan penjelasan di bawah alat.
4. Lisensi kode semua produk adalah AGPL-3.0, sama seperti Falette.
5. Hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset unggahan pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. Analitik memakai hitungan agregat tanpa cookie. Yang dicatat hanya kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi QR, nama berkas, gambar, hasil desain, teks pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati.
7. Format token bersama memakai DTCG JSON sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4.
8. Praximorph V1 menghasilkan design system dengan aturan lokal saja, tanpa API AI. AI adalah pemakai hasil Praximorph untuk membangun website, mobile app, dan game. API AI milik pengguna dapat dipertimbangkan setelah V1.
9. Praximorph V1 gratis penuh dengan donasi sukarela lewat Trakteer untuk pendukung Indonesia dan Ko-fi untuk pendukung internasional. Donasi tidak membuka fitur tambahan; langganan, paket Pro, dan kunci lisensi tidak termasuk V1.

## Urutan bangun

Naufal memilih produk kecil dibangun lebih dulu pada 19 Desember 2026:

1. Kerangka bersama minimum: bahasa Indonesia/Inggris, tema, komponen dasar, ekspor token, dan pola halaman alat. Nama dan domain halaman pusat harus diputuskan sebelum rilis pertama.
2. Diffusora, produk terkecil, untuk membuktikan kerangka bersama dan ekspor DTCG JSON, CSS variables, serta Tailwind v4.
3. Quadpix, produk kecil yang berdiri sendiri, untuk membuktikan validasi hasil dan ekspor berkas.
4. Gradfold, untuk menguji editor warna dan perpindahan bahan antarproduk.
5. Lygopix, permukaan produknya kecil tetapi codec gambar, pemrosesan batch, dan batas memori browser perlu pembuktian teknis.
6. Paletheia, fondasi warna keluarga produk.
7. Glyphvox, setelah fondasi warna dan token stabil; risiko utamanya kurasi font dan lisensi.
8. Iconietta, karena paket favicon dan banyak format ekspor membuatnya lebih besar.
9. Praximorph terakhir, setelah format bahan dari produk saudara terbukti.

Pertanyaan khusus tiap produk diputuskan tepat sebelum produk itu dibangun, bukan semuanya di awal.

## Keputusan kerangka bersama

Diputuskan Naufal pada 19 Desember 2026:

- Satu monorepo untuk semua produk, agar komponen, tema, dan ekspor token ditulis sekali dan dipakai bersama.
- Stack sama seperti Falette: SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, adapter-static, tanpa server dan database.
- Struktur sama, karakter tiap produk sendiri: navigasi, komponen, dan pola halaman alat seragam; warna, tipografi, dan material lahir dari bahan tiap produk.
- Tema terang dan gelap di semua produk, mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan dan berlaku di seluruh keluarga produk.
- Font antarmuka Manrope, mono JetBrains Mono, ikon Lucide, semuanya self-hosted.
- Deploy di Vercel untuk semua produk, satu proyek per subdomain dari monorepo yang sama.
- Analitik berupa hitungan agregat buatan sendiri, tanpa layanan pihak ketiga, tanpa cookie, dan menghormati Do Not Track.
- Gerbang kualitas penuh sebelum tiap rilis: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel.

## Nama pattern generator

Diputuskan Naufal pada 19 Desember 2026: **Pattix**, usulnya sendiri. Tidak ditemukan produk pattern atau alat desain bernama persis itu; `pattix.com` sudah terdaftar, `pattix.app` tidak ada catatan RDAP-nya. Produk ini hidup di subdomain halaman pusat, jadi domain `.com` sendiri tidak wajib. PRD Pattix ditulis pada hari yang sama sebagai `09-pattix-prd.md`, versi 0.2 sesudah sembilan keputusan khusus Pattix diputuskan Naufal pada hari yang sama (motif unggahan masuk V1 lokal, pola dari gambar ditunda, 60 motif dan 48 preset, ubin 512 dan permukaan penuh PNG, susunan dasar saja, langsung membuka alat, sesudah Paletheia dalam urutan bangun, riwayat 20 pola lokal, token Praximorph semat dan berkas); disetujui Naufal pada hari yang sama, tersisa nama/domain halaman pusat.
