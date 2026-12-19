# PRD Gradfold — Gradient Generator

## 1. Status dokumen

| Item | Keterangan |
| --- | --- |
| Produk | Gradfold |
| Kategori | Gradient generator |
| Versi dokumen | 0.3 |
| Tanggal | 19 Desember 2026 |
| Status | Disetujui Naufal pada 19 Desember 2026 |
| Sinkronisasi | 20 Desember 2026 — delapan keputusan khusus Gradfold, keputusan bersama, dan kerangka bersama dirambatkan ke MVP, prioritas, dan kriteria penerimaan sesuai audit PRD 2026-12-20; tidak ada keputusan produk baru |
| Pemilik keputusan produk | Naufal |
| Cakupan rilis yang dibahas | V1 |

Nama **Gradfold** sudah disetujui Naufal untuk produk gradient generator dalam keluarga alat desainnya. Dokumen ini tidak menyatakan ketersediaan domain, merek dagang, atau nama usaha. Pemeriksaan nama yang sudah dilakukan sebelumnya tidak menggantikan pemeriksaan registrar dan merek dagang resmi sebelum nama dikunci untuk publik.

### 1.1 Keputusan bersama

Delapan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Gradfold:

1. Keluarga produk memakai satu domain halaman pusat dengan subdomain untuk tiap produk. Gradfold berada di subdomainnya sendiri. Nama dan domain halaman pusat belum diputuskan.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser. Alamat bahasa memakai `/id/` dan `/en/`.
3. Gradfold langsung membuka alat kerja. Penjelasan produk, contoh, dan bantuan berada di bawah alat, bukan pada halaman produk terpisah yang harus dilewati pengguna.
4. Lisensi kode Gradfold adalah AGPL-3.0.
5. Hasil yang dibuat pengguna bebas dipakai untuk keperluan komersial tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. Analitik hanya memakai hitungan agregat tanpa cookie: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati.
7. Token desain memakai DTCG JSON 2025.10 sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4 yang diturunkan dari token yang sama.
8. Praximorph V1 hanya memakai aturan lokal. Keputusan ini berarti integrasi Gradfold ke Praximorph tidak bergantung pada API AI eksternal.

### 1.2 Keputusan khusus Gradfold

Delapan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan dirambatkan ke seluruh dokumen ini, termasuk MVP (§8), prioritas (§8.2), fitur rinci (§10–§11), dan kriteria penerimaan satu per satu (§21.9):

1. **Mesh ditunda setelah V1.** V1 hanya menyediakan gradient linear, radial, dan conic. Mesh bukan fitur V1, bukan prioritas P2 dalam V1, dan tidak dijanjikan pada antarmuka, ekspor, atau token V1.
2. **OKLCH adalah ruang warna bawaan; sRGB adalah pilihan.** Gradient baru dan preset yang tidak menyatakan ruang warna lain dibuka dengan interpolasi OKLCH. Pengguna dapat berpindah ke sRGB tanpa nilai color stop asli berubah.
3. **48 preset disajikan seperti katalog dan dapat diubah penuh.** Jumlah preset V1 tepat 48. Memilih preset hanya mengganti state awal; seluruh nilai sesudah itu dapat diubah manual seperti gradient buatan sendiri.
4. **PNG bawaan 1920×1080, maksimum 7680×4320.** Batas, definisi ukuran, dan jalur gagal memori ponsel diatur di §11.4 dan menjadi gerbang pembuktian sebelum rilis.
5. **Integrasi Paletheia melalui tautan state dan berkas JSON.** Kedua jalur masuk V1; pengguna tidak menyalin hex satu per satu.
6. **Riwayat 20 gradient terakhir disimpan lokal dan masuk V1.** Riwayat hanya ada di browser pengguna, dapat dihapus, dan tautan berbagi menang atas simpanan lokal.
7. **Label bahasa Indonesia memakai campuran yang dijelaskan.** Istilah teknis dipertahankan dan diberi penjelasan singkat bahasa Indonesia saat pertama muncul (§10.12).
8. **Dithering PNG adalah pilihan dengan bawaan aktif dan masuk V1.** Pengguna dapat mematikannya untuk piksel yang persis.

### 1.3 Kerangka bersama

Kerangka bersama keluarga produk berlaku untuk Gradfold:

1. Satu monorepo untuk seluruh produk keluarga, dengan struktur bersama dan karakter tiap produk sendiri.
2. Stack: SvelteKit 3, Svelte 5, TypeScript, Vite, dan adapter-static; tanpa server atau basis data untuk fungsi inti.
3. Tema terang dan gelap mengikuti perangkat, dengan pilihan manual yang disimpan lokal.
4. Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide, semuanya self-hosted tanpa permintaan ke pihak ketiga untuk aset tersebut.
5. Deploy di Vercel, satu proyek untuk tiap subdomain produk.
6. Analitik agregat buatan sendiri tanpa cookie, menghormati Do Not Track (§14.1, §17).
7. Gerbang kualitas sebelum tiap rilis: check, lint, tests, dan build lulus, ditambah Pengecekan menyeluruh pada tampilan desktop, tablet, dan ponsel.

### 1.4 Asumsi yang belum menjadi keputusan final

Asumsi berikut dipakai agar PRD dapat ditulis secara konkret. Semuanya masih dapat diubah oleh Naufal:

1. Gradfold adalah alat desain gratis yang berjalan di browser dan tidak mewajibkan akun.
2. Gradfold setara dengan produk lain dalam keluarga alat desain Naufal dan terhubung melalui halaman pusat. Valchora, produk wallpaper yang sudah ada, bukan bagian dari PRD ini dan Gradfold bukan fiturnya.
3. Pembuatan, pratinjau, dan ekspor gradient diproses lokal di browser pengguna. Gradfold tidak mengunggah warna, berkas, atau state pengguna ke server untuk fungsi inti V1.
4. Stack dan kerangka bersama mengikuti §1.3; yang masih asumsi di sini hanyalah hal di luar keputusan tersebut.
5. Tidak ada statistik pasar, klaim jumlah pengguna, daftar pesaing, atau baseline metrik dalam dokumen ini karena data tersebut belum tersedia.

Jika salah satu asumsi berubah, bagian terkait dalam PRD harus diperbarui sebelum implementasi dimulai.

## 2. Ringkasan produk

Gradfold membantu pengguna membuat gradient yang siap dipakai untuk antarmuka, latar, tombol, teks, ilustrasi, dan aset visual lain. Pengguna dapat mengatur jenis gradient, color stops, posisi, opacity, sudut, pusat, ruang warna, dan cara interpolasi warna. Hasilnya dapat dilihat dalam beberapa konteks pemakaian, lalu disalin sebagai CSS atau diekspor sebagai SVG, PNG, JSON, token DTCG JSON 2025.10, CSS variables, dan Tailwind v4.

Produk ini tidak berhenti pada pilihan preset. Preset dan fitur acak membantu pengguna memulai, tetapi kontrol manual harus cukup jelas untuk menghasilkan gradient yang disengaja, dapat diulang, dan dapat dipindahkan ke proyek lain tanpa kehilangan nilai warnanya.

Gradfold dirancang sebagai alat kerja yang tenang dan langsung. Subdomain Gradfold membuka alat kerja pada tampilan pertama, dengan penjelasan produk di bawah alat. Layar utama harus memperlihatkan gradient dalam ukuran yang cukup besar, kontrol yang relevan, dan keluaran yang siap disalin tanpa memaksa pengguna melewati halaman pemasaran.

## 3. Masalah yang diselesaikan

Membuat gradient yang terlihat baik sering terlihat sederhana, tetapi hasil akhirnya mudah bermasalah:

- Warna peralihan dapat menjadi kusam, terlalu gelap, atau berubah hue secara tidak diinginkan.
- Pengguna sulit menilai gradient hanya dari bidang warna besar karena hasil pada tombol, kartu, teks, dan latar layar dapat terasa berbeda.
- Teks di atas gradient dapat kehilangan kontras pada sebagian area, walaupun warna ujungnya terlihat aman.
- Nilai gradient yang dibuat di satu alat sering harus disalin manual ke CSS, token desain, atau alat lain.
- Gradient acak sering menghasilkan kombinasi yang tidak dapat dikendalikan atau diulang.
- Perbedaan ruang warna dan interpolasi jarang dijelaskan, sehingga pengguna tidak tahu mengapa dua gradient dengan warna ujung yang sama menghasilkan peralihan berbeda.
- Ekspor gambar dapat mengalami banding, terutama pada gradient halus dengan perbedaan warna kecil.

Gradfold menyelesaikan masalah tersebut dengan kontrol warna yang eksplisit, pratinjau kontekstual, peringatan kontras, state yang dapat dibagikan, dan keluaran yang mempertahankan nilai gradient secara terstruktur.

## 4. Target pengguna

### 4.1 Pengguna utama

1. **Desainer antarmuka** yang membutuhkan gradient untuk latar, kartu, tombol, hero, atau elemen visual produk digital.
2. **Pengembang web dan aplikasi** yang membutuhkan CSS, token, atau aset gradient yang dapat langsung dimasukkan ke proyek.
3. **Pembuat konten dan desainer grafis** yang membutuhkan latar atau aset gradient dalam bentuk PNG dan SVG.
4. **Pengguna AI untuk membangun website, mobile apps, dan game** yang membutuhkan nilai gradient terstruktur untuk dimasukkan ke design system melalui Praximorph.
5. **Pengguna umum** yang ingin membuat latar atau elemen visual tanpa mempelajari teori warna secara mendalam.

### 4.2 Kebutuhan bersama

Semua pengguna utama membutuhkan:

- hasil yang terlihat sebelum diekspor;
- kontrol yang tidak menyembunyikan nilai penting;
- keluaran yang dapat dipakai ulang;
- proses cepat tanpa akun;
- kepastian bahwa berkas dan state tidak diunggah tanpa kebutuhan;
- bahasa yang menjelaskan akibat pilihan warna tanpa jargon berlebihan.

### 4.3 Bukan target utama V1

Gradfold V1 tidak ditujukan untuk:

- editor gambar raster lengkap;
- alat kolaborasi tim dengan komentar dan riwayat versi bersama;
- pustaka aset publik dengan unggahan komunitas;
- generator identitas merek lengkap;
- alat animasi gradient yang kompleks;
- pengganti perangkat lunak desain profesional.

## 5. Tujuan dan non-tujuan

### 5.1 Tujuan V1

1. Pengguna dapat membuat gradient linear, radial, dan conic dari awal tanpa akun. Mesh ditunda setelah V1 dan tidak ditawarkan di V1.
2. Pengguna dapat mengatur minimal dua color stops, termasuk warna, posisi, dan opacity setiap stop.
3. Interpolasi bawaan adalah OKLCH dan sRGB dapat dipilih; pengguna dapat memahami perbedaan hasil keduanya.
4. Pengguna dapat melihat gradient pada bidang besar, kartu antarmuka, tombol, teks, dan latar.
5. Pengguna menerima peringatan bila teks contoh berisiko tidak terbaca di sebagian gradient.
6. Pengguna dapat menyalin CSS yang valid dan sesuai dengan pratinjau.
7. Pengguna dapat mengekspor SVG, PNG, JSON, token DTCG JSON 2025.10, CSS variables, dan Tailwind v4.
8. Pengguna dapat membagikan tautan yang memulihkan state gradient yang sama.
9. Pengguna dapat memakai fitur acak terkendali tanpa kehilangan kemampuan mengunci bagian yang sudah disukai.
10. Gradfold dapat menerima palet dari Paletheia melalui tautan state dan berkas JSON, dan mengirim gradient terstruktur ke Praximorph melalui DTCG JSON 2025.10.
11. Pengguna dapat memulai dari katalog 48 preset yang dapat diubah penuh, mengekspor PNG bawaan 1920×1080 sampai maksimum 7680×4320 dengan dithering bawaan aktif yang dapat dimatikan, dan membuka kembali 20 gradient terakhir dari riwayat lokal.
12. Label bahasa Indonesia mempertahankan istilah teknis dengan penjelasan singkat saat pertama muncul.
13. Seluruh fungsi inti bekerja lokal di browser dan dapat digunakan pada desktop, tablet, dan ponsel.

### 5.2 Non-tujuan V1

V1 tidak bertujuan untuk:

- menyediakan akun, sinkronisasi cloud, atau ruang kerja tim;
- menyimpan riwayat gradient di server;
- menyediakan marketplace atau galeri publik;
- menghasilkan seluruh identitas visual dari satu gradient;
- mengedit foto atau menerapkan gradient sebagai filter gambar;
- menyediakan animasi, video, atau shader interaktif sebagai keluaran utama;
- menjamin kesamaan warna mutlak pada semua layar, printer, dan perangkat;
- menggantikan pemeriksaan aksesibilitas manual pada produk akhir pengguna.

## 6. Prinsip produk

### 6.1 Gradient adalah bahan utama

Tampilan Gradfold harus lahir dari gradient yang sedang dibuat. Warna antarmuka tidak boleh bersaing dengan hasil kerja pengguna. Dekorasi yang tidak membantu penilaian warna harus dihindari.

### 6.2 Kontrol terlihat, nilai tidak disembunyikan

Warna, posisi, opacity, sudut, dan ruang warna harus dapat dibaca sebagai nilai. Pengguna tidak boleh dipaksa menebak hasil hanya dari posisi slider.

### 6.3 Pratinjau harus menyerupai pemakaian nyata

Bidang gradient besar penting untuk melihat peralihan warna, tetapi tidak cukup. Gradfold juga memperlihatkan gradient pada komponen dan teks agar keputusan pengguna lebih dekat dengan hasil akhir.

### 6.4 Acak boleh membantu, bukan mengambil alih

Fitur acak harus dapat dikendalikan dengan seed, penguncian stop, dan batasan tertentu. Hasil acak yang disukai harus dapat diulang dan diubah manual.

### 6.5 Keluaran harus jujur

CSS, SVG, PNG, JSON, dan token harus menyatakan nilai yang sama sejauh formatnya memungkinkan. Jika suatu format tidak dapat mempertahankan ruang warna, opacity, atau bentuk gradient secara persis, produk harus memberi tahu pengguna sebelum ekspor.

### 6.6 Lokal dan tanpa akun

Fungsi inti tidak membutuhkan identitas pengguna. State berada di browser dan tautan berbagi hanya dibuat ketika pengguna memilih untuk menyalinnya.

### 6.7 Aksesibilitas bukan lapisan tambahan

Kontrol harus dapat digunakan dengan keyboard, label harus terbaca teknologi bantu, dan peringatan tidak boleh hanya disampaikan melalui warna.

## 7. User story

### 7.1 Membuat gradient dasar

Sebagai desainer antarmuka, saya ingin memilih gradient linear dan mengatur dua warna ujungnya agar saya dapat membuat latar hero tanpa menulis CSS manual.

### 7.2 Mengatur color stops

Sebagai pengguna, saya ingin menambah, menghapus, memindahkan, dan mengubah opacity color stops agar peralihan warna sesuai dengan kebutuhan saya.

### 7.3 Memilih ruang warna

Sebagai pengembang, saya ingin membandingkan interpolasi sRGB dan OKLCH agar saya dapat memilih peralihan yang terlihat lebih bersih pada proyek saya.

### 7.4 Menilai konteks pemakaian

Sebagai desainer, saya ingin melihat gradient pada tombol, kartu, teks, dan latar agar saya tidak hanya menilai gradient dari bidang warna kosong.

### 7.5 Memeriksa keterbacaan teks

Sebagai pengguna, saya ingin diberi tahu bila teks putih atau hitam berisiko tidak terbaca di sebagian gradient agar saya dapat mengubah warna atau menambahkan lapisan pelindung.

### 7.6 Menyalin CSS

Sebagai pengembang web, saya ingin menyalin CSS gradient dan variabel warnanya agar saya dapat langsung memakainya di proyek.

### 7.7 Mengekspor aset

Sebagai pembuat konten, saya ingin mengunduh PNG dan SVG dalam ukuran yang saya pilih agar gradient dapat dipakai di alat desain lain.

### 7.8 Menggunakan palet yang sudah ada

Sebagai pengguna Paletheia, saya ingin mengirim palet ke Gradfold dan memilih warna mana yang menjadi color stops agar saya tidak memasukkan hex satu per satu.

### 7.9 Mengirim ke design system

Sebagai pengguna Praximorph, saya ingin mengekspor gradient sebagai token terstruktur agar AI atau pengembang dapat memakainya secara konsisten di website, mobile apps, dan game.

### 7.10 Membagikan hasil

Sebagai pengguna, saya ingin menyalin tautan state Gradfold agar orang lain membuka gradient yang sama dan dapat mengubahnya lebih lanjut.

### 7.11 Mengacak dengan kendali

Sebagai pengguna yang belum memiliki arah warna, saya ingin mengacak gradient dengan seed dan mengunci warna yang saya sukai agar eksplorasi tetap dapat dikendalikan.

## 8. Ruang lingkup MVP

### 8.1 Termasuk dalam MVP

MVP Gradfold mencakup:

1. Alat kerja yang langsung terbuka pada subdomain Gradfold, dengan penjelasan produk di bawah alat.
2. Gradient linear, radial, dan conic.
3. Dua sampai dua belas color stops.
4. Pengaturan warna, posisi, dan opacity setiap stop.
5. Pengaturan sudut untuk linear dan conic.
6. Pengaturan pusat untuk radial dan conic.
7. Pengaturan bentuk dan ukuran dasar radial.
8. Interpolasi OKLCH sebagai bawaan dan sRGB sebagai pilihan.
9. Pilihan arah interpolasi hue untuk OKLCH.
10. Pratinjau bidang besar, kartu UI, tombol, teks, dan latar.
11. Peringatan kontras untuk teks contoh.
12. Katalog tepat 48 preset yang dapat diubah penuh setelah dipilih.
13. Acak terkendali dengan seed dan penguncian stop.
14. Salin CSS.
15. Ekspor SVG, PNG (bawaan 1920×1080, maksimum 7680×4320, dithering pilihan dengan bawaan aktif), JSON, token DTCG JSON 2025.10, CSS variables, dan Tailwind v4.
16. Tautan berbagi state.
17. Impor palet dari Paletheia melalui tautan state dan berkas JSON, diputuskan Naufal pada 19 Desember 2026.
18. Ekspor token DTCG JSON 2025.10 yang dapat dipakai Praximorph.
19. Riwayat lokal 20 gradient terakhir yang dapat dibuka kembali dan dihapus, tanpa pengiriman ke server.
20. Label bahasa Indonesia campuran yang dijelaskan: istilah teknis dipertahankan dengan penjelasan singkat saat pertama muncul.
21. Antarmuka Indonesia dan Inggris sejak V1, dengan bahasa awal mengikuti browser dan alamat `/id/` serta `/en/`.
22. Mode terang dan gelap untuk antarmuka mengikuti perangkat dengan pilihan manual tersimpan, tanpa mengubah nilai gradient.
23. Dukungan desktop, tablet, dan ponsel.
24. Navigasi keyboard dan label aksesibel untuk kontrol inti.
25. Mesh gradient tidak termasuk MVP; mesh ditunda setelah V1.

### 8.2 Prioritas fitur

| Prioritas | Fitur |
| --- | --- |
| P0 | Linear, radial, conic, color stops, posisi, opacity, sudut, pusat, pratinjau utama, salin CSS |
| P0 | OKLCH sebagai bawaan, sRGB sebagai pilihan, peringatan kontras dasar, tautan state, ekspor SVG |
| P0 | Ekspor PNG bawaan 1920×1080 maksimum 7680×4320 beserta definisi batas dan jalur gagal memori ponsel (§11.4), dithering PNG pilihan dengan bawaan aktif |
| P0 | Katalog 48 preset yang dapat diubah penuh, riwayat lokal 20 gradient terakhir, label bahasa Indonesia campuran yang dijelaskan |
| P0 | Responsif, keyboard, label aksesibel, proses lokal |
| P1 | Acak terkendali, pratinjau UI/teks/tombol/latar, JSON, DTCG JSON 2025.10, CSS variables, Tailwind v4 |
| P1 | Impor Paletheia melalui tautan state dan berkas JSON, ekspor untuk Praximorph |
| Setelah V1 | Mesh gradient, preset di luar 48 preset V1 |
| Di luar V1 | Akun, kolaborasi, galeri publik, animasi, editor gambar |

Mesh gradient ditunda setelah V1, diputuskan Naufal pada 19 Desember 2026; mesh bukan prioritas P2 di dalam V1. Dithering PNG dan riwayat lokal masuk V1 sebagai P0, bukan P2. V1 fokus pada linear, radial, dan conic.

## 9. Alur UX

### 9.1 Masuk ke Gradfold

1. Pengguna membuka subdomain Gradfold dari halaman pusat, tautan langsung, atau hasil pencarian.
2. Alat kerja langsung terbuka. Bahasa awal mengikuti bahasa browser, dan alamat menunjukkan `/id/` atau `/en/` sesuai bahasa yang dipakai.
3. Pengguna yang membuka tautan state langsung masuk ke alat kerja dengan gradient dari tautan tersebut.
4. Pengguna baru melihat gradient awal yang netral dan dapat langsung diubah. Tidak ada kewajiban memilih preset atau membuat akun.
5. Penjelasan fungsi, contoh pemakaian, batasan format, lisensi, dan bantuan berada di bawah alat kerja.

Penjelasan di bawah alat tidak boleh menghalangi pengguna lama. Pengguna harus sampai ke gradient tanpa melewati halaman pemasaran terpisah.

### 9.2 Membuat gradient

1. Pengguna memilih jenis gradient: linear, radial, atau conic.
2. Pengguna memilih color stop pada rel gradient atau daftar stop.
3. Pengguna mengubah warna melalui pemilih warna dan masukan nilai.
4. Pengguna mengatur posisi dan opacity stop.
5. Pengguna mengatur sudut, pusat, atau bentuk sesuai jenis gradient.
6. Pengguna memilih ruang warna dan cara interpolasi hue.
7. Pratinjau berubah seketika setiap nilai berubah.
8. Pengguna memeriksa pratinjau konteks dan peringatan kontras.
9. Pengguna menyalin CSS atau mengekspor berkas/token.

### 9.3 Menggunakan preset

1. Pengguna membuka katalog preset yang berisi tepat 48 preset.
2. Setiap preset memperlihatkan gradient sebenarnya, bukan gambar dekoratif yang berbeda dari nilai preset.
3. Memilih preset mengganti state saat ini.
4. Jika pengguna sudah mengubah gradient, produk harus memberi kesempatan membatalkan penggantian melalui undo atau konfirmasi yang tidak mengganggu.
5. Setelah preset dipilih, semua nilai tetap dapat diubah manual penuh; tidak ada nilai preset yang terkunci.

### 9.4 Mengacak gradient

1. Pengguna menekan tombol acak.
2. Gradfold menghasilkan gradient baru berdasarkan seed dan batasan yang aktif.
3. Pengguna dapat mengunci stop, jenis gradient, atau ruang warna sebelum mengacak lagi.
4. Seed yang sedang dipakai terlihat dan dapat disalin.
5. Memasukkan seed yang sama dengan batasan yang sama menghasilkan gradient yang sama.

### 9.5 Menyalin dan mengekspor

1. Pengguna membuka panel keluaran.
2. Pengguna memilih CSS, SVG, PNG, JSON, DTCG JSON 2025.10, CSS variables, atau Tailwind v4.
3. Gradfold memperlihatkan ringkasan nilai dan batasan format bila ada.
4. Pengguna menyalin teks atau mengunduh berkas.
5. Produk memberi umpan balik keberhasilan yang dapat dibaca dan tidak hanya berupa perubahan warna ikon.

### 9.6 Membagikan state

1. Pengguna menekan tombol salin tautan.
2. Gradfold membuat URL yang memuat state gradient versi saat ini.
3. Tautan disalin ke clipboard.
4. Penerima membuka tautan dan melihat gradient yang sama dalam alat kerja.
5. Jika state tidak valid atau berasal dari versi yang tidak dikenal, Gradfold membuka gradient awal dan menjelaskan bahwa tautan tidak dapat dibaca.

### 9.7 Riwayat lokal

1. Gradfold menyimpan 20 gradient terakhir secara lokal di browser; gradient ke-21 menggantikan yang paling lama.
2. Pengguna dapat membuka kembali gradient dari riwayat dan menghapus riwayat.
3. Membuka tautan berbagi menampilkan gradient dari tautan, menang atas state dan riwayat lokal.
4. Riwayat tidak dikirim ke server dan tidak memerlukan akun.

### 9.8 Keadaan kosong dan kesalahan

- Tidak ada keadaan kosong yang menghalangi pembuatan gradient karena alat selalu dimulai dengan dua stop.
- Masukan warna tidak valid tidak boleh menghapus warna sebelumnya.
- Berkas JSON yang tidak valid harus ditolak dengan pesan yang menyebut masalah utamanya.
- Kegagalan clipboard harus menyediakan cara memilih dan menyalin teks secara manual.
- Kegagalan ekspor harus mempertahankan state pengguna dan memberi jalan untuk mencoba lagi.

## 10. Fitur rinci

### 10.1 Jenis gradient

#### Linear

Gradient linear bergerak mengikuti garis arah tertentu.

Kontrol:

- sudut 0 sampai 360 derajat;
- masukan sudut numerik;
- kontrol visual untuk memutar arah;
- pilihan arah cepat, misalnya horizontal, vertikal, dan diagonal;
- color stops sepanjang garis gradient.

CSS yang dihasilkan menggunakan `linear-gradient()`.

#### Radial

Gradient radial menyebar dari pusat ke luar.

Kontrol:

- posisi pusat horizontal dan vertikal;
- bentuk lingkaran atau elips;
- ukuran dasar, misalnya closest-side, farthest-side, closest-corner, dan farthest-corner bila didukung keluaran;
- color stops berdasarkan jarak dari pusat.

CSS yang dihasilkan menggunakan `radial-gradient()`.

#### Conic

Gradient conic berputar mengelilingi pusat.

Kontrol:

- sudut awal;
- posisi pusat;
- color stops berdasarkan sudut atau persentase putaran;
- pilihan membuat pertemuan warna pertama dan terakhir terlihat menyambung atau tegas.

CSS yang dihasilkan menggunakan `conic-gradient()`.

### 10.2 Color stops

Setiap color stop memiliki:

- warna;
- posisi;
- opacity;
- status terkunci untuk fitur acak;
- identitas stabil selama sesi agar fokus keyboard tidak hilang ketika stop dipindah.

Aturan:

- Jumlah stop minimum dua dan maksimum dua belas pada V1.
- Stop dapat ditambah melalui tombol dan dengan mengklik atau mengetuk rel gradient.
- Stop dapat dihapus selama jumlahnya lebih dari dua.
- Stop dapat diduplikasi.
- Stop dapat dipindah dengan seret, tombol panah, dan masukan numerik.
- Posisi stop dinyatakan dalam persen untuk linear dan radial, serta persen atau derajat untuk conic.
- Dua stop boleh berada pada posisi yang sama untuk membuat batas warna tegas.
- Urutan tampilan mengikuti posisi. Jika posisinya sama, urutan yang dibuat pengguna dipertahankan agar batas tegas tidak berbalik tanpa sengaja.
- Menghapus stop yang sedang dipilih memindahkan fokus ke stop terdekat yang masih ada.

### 10.3 Warna dan opacity

Pengguna dapat memasukkan warna melalui:

- pemilih warna visual;
- hex;
- RGB;
- HSL;
- OKLCH.

Nilai yang ditampilkan harus konsisten. Jika pengguna memasukkan warna OKLCH di luar gamut sRGB, Gradfold harus:

1. mempertahankan nilai asli selama state masih dapat menyimpannya;
2. memberi tanda bahwa warna berada di luar gamut sRGB;
3. menjelaskan bahwa sebagian layar dan format ekspor akan memetakan warna tersebut ke warna terdekat yang dapat ditampilkan;
4. tidak diam-diam mengganti nilai asli hanya karena pengguna membuka panel warna.

Opacity setiap stop berkisar dari 0 sampai 100 persen. Pratinjau gradient transparan harus menyediakan latar papan catur, terang, gelap, dan warna pilihan agar pengguna dapat menilai hasil di atas permukaan berbeda.

### 10.4 Sudut dan pusat

Sudut dapat diubah melalui:

- masukan numerik;
- slider;
- kontrol putar visual;
- tombol arah cepat.

Pusat radial dan conic dapat diubah melalui:

- masukan persentase horizontal dan vertikal;
- penanda yang dapat diseret pada pratinjau;
- tombol untuk mengembalikan pusat ke tengah.

Nilai pusat boleh berada di luar bidang pratinjau dalam batas yang wajar, misalnya -50 sampai 150 persen, karena gradient dengan pusat di luar bidang dapat menghasilkan efek yang disengaja. Batas final perlu diuji agar kontrol tidak menjadi sulit dipakai.

### 10.5 Ruang warna dan interpolasi

Gradfold V1 mendukung:

- **sRGB**, untuk hasil yang paling umum dan mudah dipindahkan;
- **OKLCH (bawaan)**, untuk peralihan yang sering terasa lebih merata secara persepsi. OKLCH adalah ruang warna bawaan untuk gradient baru, diputuskan Naufal pada 19 Desember 2026; sRGB tetap dapat dipilih kapan pun.

Untuk OKLCH, pengguna dapat memilih arah interpolasi hue:

- jalur terpendek;
- jalur terpanjang;
- hue meningkat;
- hue menurun.

Antarmuka harus menjelaskan pilihan tersebut dengan bahasa sederhana. Nama teknis boleh ditampilkan, tetapi tidak boleh menjadi satu-satunya penjelasan.

Gradfold harus memperlihatkan perbedaan hasil ketika pengguna berpindah ruang warna. Nilai color stops tidak boleh berubah hanya karena ruang interpolasi diganti, kecuali pengguna secara eksplisit mengubah warna stop.

Keluaran CSS harus menggunakan sintaks interpolasi yang sesuai bila format dan target CSS mendukungnya. Jika CSS yang dihasilkan membutuhkan fallback sRGB, Gradfold menyediakan pilihan untuk menyertakan fallback tersebut.

### 10.6 Pratinjau kontekstual

Pratinjau utama memperlihatkan gradient pada bidang besar. Selain itu, pengguna dapat memeriksa gradient pada:

1. **Kartu antarmuka** dengan judul, teks pendek, dan permukaan kartu.
2. **Tombol** dengan label dan keadaan normal. Keadaan hover atau aktif boleh ditampilkan sebagai contoh, tetapi tidak boleh mengubah nilai gradient.
3. **Teks** besar dan teks kecil, termasuk teks yang diisi gradient dan teks biasa di atas gradient.
4. **Latar layar** dalam rasio ponsel dan desktop.
5. **Permukaan transparan** dengan latar papan catur, terang, dan gelap.

Pratinjau konteks adalah alat penilaian, bukan templat produk yang dijanjikan untuk diekspor. Labelnya harus jelas agar pengguna tidak mengira komponen contoh ikut masuk ke berkas keluaran.

### 10.7 Peringatan kontras

Gradfold memeriksa keterbacaan teks contoh di atas gradient dengan mengambil sampel warna di beberapa titik area teks.

Peringatan harus:

- menyebut warna teks yang diperiksa, misalnya putih atau hitam;
- menunjukkan rasio kontras terendah dari sampel yang relevan;
- menunjukkan area yang paling bermasalah bila memungkinkan;
- membedakan teks besar dan teks kecil;
- memberi saran perbaikan, misalnya menggelapkan stop tertentu, memilih warna teks lain, atau menambahkan lapisan gelap/terang;
- tidak menyatakan gradient aman secara mutlak hanya karena sampel lulus.

Ambang yang dipakai mengikuti WCAG untuk teks normal dan teks besar. Hasil pemeriksaan adalah bantuan awal. Pengguna tetap bertanggung jawab memeriksa produk akhirnya karena ukuran teks, ketebalan huruf, latar sebenarnya, dan lapisan tambahan dapat mengubah hasil.

Untuk teks yang diisi gradient, Gradfold memeriksa kontras gradient terhadap latar contoh. Untuk teks di atas gradient, Gradfold memeriksa kontras warna teks terhadap sampel gradient di belakangnya.

### 10.8 Mesh gradient

Mesh gradient menghasilkan peralihan warna dua dimensi yang lebih organik daripada linear, radial, dan conic. Fitur ini menarik, tetapi tidak memiliki representasi CSS tunggal yang setara dengan tiga jenis gradient utama.

Penilaian kelayakan untuk V1:

- Pratinjau mesh dapat dibuat dengan canvas atau WebGL.
- Ekspor PNG dapat mempertahankan hasil visual.
- Ekspor SVG memerlukan pendekatan khusus dan mungkin tidak mempertahankan hasil secara persis.
- Salin CSS tidak dapat menjanjikan satu deklarasi mesh yang setara. Pendekatan CSS biasanya berupa gabungan beberapa radial gradient.
- Penyimpanan titik dan warna mesh dalam token belum diputuskan dan bukan bagian dari kontrak DTCG JSON 2025.10 V1.

Keputusan Naufal pada 19 Desember 2026: **mesh gradient ditunda setelah V1**. V1 tidak menampilkan pilihan mesh, tidak mengekspor mesh, dan tidak menjanjikan mesh dalam token. Mesh hanya dapat dipertimbangkan sebagai mode tersendiri setelah V1, sesudah gradient inti, ekspor, dan token stabil.

### 10.9 Preset

Preset V1 berjumlah 48 dan disajikan seperti katalog, diputuskan Naufal pada 19 Desember 2026. Preset tetap berfungsi sebagai titik awal yang dapat diubah penuh.

Setiap preset harus:

- memiliki nama yang deskriptif;
- memperlihatkan gradient sebenarnya;
- menyatakan jenis gradient dan ruang warna yang dipakai;
- dapat diubah penuh setelah dipilih;
- tidak mengklaim lisensi atau asal warna yang tidak jelas.

Kualitas dan keberagaman arah warna tetap dijaga pada 48 preset tersebut. Preset tidak boleh semuanya berasal dari satu gaya visual yang sama.

### 10.10 Acak terkendali

Fitur acak memiliki kontrol:

- seed yang terlihat dan dapat dimasukkan manual;
- kunci untuk stop tertentu;
- kunci jenis gradient;
- kunci ruang warna;
- pilihan jumlah stop atau rentang jumlah stop;
- pilihan suasana warna yang sederhana, misalnya terang, gelap, lembut, atau berani, bila definisinya dapat dijelaskan dan diuji.

Hasil acak tidak boleh menghasilkan stop yang tidak valid, opacity yang membuat gradient hilang tanpa penjelasan, atau teks contoh yang selalu tidak terbaca tanpa peringatan.

Seed yang sama, versi algoritma yang sama, dan batasan yang sama harus menghasilkan state yang sama. Jika algoritma acak berubah pada versi berikutnya, tautan lama tetap membuka state gradient yang tersimpan di URL, bukan mengacak ulang dari seed.

### 10.11 Undo dan redo

Pengguna dapat membatalkan perubahan penting, termasuk:

- memilih preset;
- mengacak gradient;
- menghapus stop;
- mengubah jenis gradient;
- mengimpor palet.

Undo dan redo tersedia melalui tombol dan pintasan keyboard yang umum dan hanya berada di sesi browser. Undo/redo berbeda dari riwayat 20 gradient terakhir di §10.13; keduanya tidak dikirim ke server.

### 10.12 Bahasa dan tema antarmuka

Kebutuhan V1:

- bahasa Indonesia dan Inggris tersedia sejak V1;
- bahasa awal mengikuti bahasa browser;
- alamat bahasa memakai `/id/` untuk Indonesia dan `/en/` untuk Inggris;
- pilihan bahasa terlihat dan dapat diganti tanpa kehilangan state;
- tema terang dan gelap untuk antarmuka;
- tema antarmuka tidak mengubah nilai gradient.

Semua label, pesan kesalahan, peringatan, dan penjelasan ruang warna harus tersedia dalam kedua bahasa. Label bahasa Indonesia memakai campuran yang dijelaskan, diputuskan Naufal pada 19 Desember 2026: istilah teknis seperti linear, radial, conic, OKLCH, sRGB, color stop, opacity, dithering, dan preset dipertahankan apa adanya dan diberi penjelasan singkat dalam bahasa Indonesia saat pertama muncul di layar atau panel terkait, misalnya "color stop (titik warna)" dan "dithering (penghalus pita warna)". Sesudah penjelasan pertama, istilah teknisnya saja yang dipakai agar label tetap ringkas. Istilah teknis tidak diterjemahkan paksa menjadi padanan yang tidak dikenal pengguna, dan penjelasan tidak boleh hanya ada di halaman bantuan terpisah.

### 10.13 Riwayat lokal 20 gradient terakhir

Riwayat masuk V1, diputuskan Naufal pada 19 Desember 2026:

- Gradfold menyimpan paling banyak 20 gradient terakhir secara lokal di browser, diurutkan dari yang paling baru.
- Gradient ke-21 menggantikan entri paling lama; tidak ada riwayat tanpa batas.
- Pengguna dapat membuka kembali entri riwayat sebagai state yang dapat diubah penuh, dan dapat menghapus riwayat.
- Tautan berbagi yang dibuka menang atas state tersimpan dan riwayat lokal.
- Riwayat dan state terakhir hanya ada di perangkat pengguna, tidak dikirim ke server, dan tidak memerlukan akun.

## 11. Input, output, dan ekspor

### 11.1 Input

Gradfold menerima input dari:

1. Kontrol manual di alat kerja.
2. Preset.
3. Seed acak.
4. Tautan state.
5. Palet dari Paletheia.
6. Berkas JSON gradient atau palet yang sesuai skema Gradfold.
7. Nilai warna yang ditempel pengguna, misalnya hex atau OKLCH.

Input berkas dibaca lokal. Gradfold harus menolak berkas yang terlalu besar, bukan JSON, atau tidak sesuai skema dengan pesan yang jelas.

### 11.2 Salin CSS

Keluaran CSS minimal mencakup:

- deklarasi `background` atau `background-image`;
- jenis gradient;
- sudut atau pusat;
- color stops, posisi, dan opacity;
- ruang interpolasi bila dipilih;
- fallback bila pengguna mengaktifkannya.

Pengguna dapat memilih bentuk keluaran:

1. deklarasi background saja;
2. CSS variables untuk setiap stop dan gradient lengkap;
3. kelas CSS sederhana;
4. token Tailwind v4 yang diturunkan dari DTCG JSON 2025.10 yang sama.

Nama variabel dan kelas harus dapat diubah atau menggunakan nama bawaan yang jelas. CSS yang disalin harus valid dan menghasilkan gradient yang sama pada browser modern yang mendukung sintaks tersebut.

### 11.3 Ekspor SVG

SVG harus:

- memiliki lebar, tinggi, dan viewBox yang jelas;
- memuat definisi gradient yang sesuai;
- mempertahankan color stops, posisi, dan opacity;
- menyatakan ruang warna atau hasil pemetaan warna bila format tidak dapat mempertahankan nilai asli;
- dapat dibuka sebagai berkas mandiri.

Untuk conic, keterbatasan SVG harus dijelaskan sebelum unduhan. Mesh tidak diekspor di V1 karena ditunda setelah V1. Jika hasil SVG adalah pendekatan visual, label ekspor tidak boleh menyebutnya persis sama dengan pratinjau.

### 11.4 Ekspor PNG

Pengguna dapat memilih:

- lebar dan tinggi;
- rasio umum untuk latar ponsel, desktop, persegi, dan presentasi;
- latar transparan bila gradient memiliki opacity;
- nama berkas.

PNG dirender lokal dengan ukuran bawaan 1920×1080 dan maksimum 7680×4320, diputuskan Naufal pada 19 Desember 2026. Ukuran khusus dapat diketik pengguna dalam batas itu, dan preset ukuran umum tetap disediakan.

Definisi batas ukuran PNG:

- Lebar dan tinggi adalah bilangan bulat positif dalam piksel.
- Lebar maksimum 7680 piksel, tinggi maksimum 4320 piksel, dan jumlah piksel maksimum 33.177.600 (7680×4320). Ketiga batas berlaku bersamaan; ukuran yang melanggar salah satunya ditolak.
- Masukan di luar batas ditolak dengan pesan yang menyebut batasnya. Gradfold tidak diam-diam mengecilkan ukuran, memotong gambar, atau mengunduh berkas dengan dimensi berbeda dari yang dipilih.
- Preset rasio dan ukuran umum harus selalu berada di dalam batas tersebut.

Jalur gagal memori, terutama di ponsel:

- Render ukuran maksimum membutuhkan memori besar dan tidak dijamin berhasil di setiap ponsel. Batas 7680×4320 adalah batas produk, bukan janji bahwa semua perangkat sanggup merendernya.
- Bila render gagal karena memori, canvas, atau pembuatan berkas, state gradient pengguna dipertahankan, tidak ada unduhan rusak yang dinyatakan berhasil, dan pesan kesalahan menjelaskan kegagalan tersebut dalam bahasa yang sedang dipakai.
- Sesudah kegagalan, Gradfold menawarkan jalan keluar yang jelas: mencoba lagi dengan ukuran lebih kecil, misalnya setengah ukuran yang gagal atau ukuran bawaan 1920×1080, tanpa mengubah nilai gradient.
- **Gerbang pembuktian sebelum rilis:** ekspor PNG 7680×4320 dan jalur gagalnya harus dibuktikan pada ponsel nyata kelas menengah ke bawah yang mewakili pengguna, bukan hanya emulator atau desktop. Bila perangkat uji tidak sanggup merender ukuran maksimum, jalur gagal di atas harus terbukti bekerja di perangkat itu; rilis tidak boleh mengklaim ukuran maksimum teruji di ponsel tanpa bukti tersebut.

Dithering PNG masuk V1 sebagai pilihan dengan bawaan aktif, diputuskan Naufal pada 19 Desember 2026, untuk mengurangi banding pada gradient halus. Pilihan dithering terlihat pada panel ekspor PNG sebelum unduhan, dan pengguna dapat mematikannya bila membutuhkan piksel yang persis.

### 11.5 Ekspor JSON

JSON Gradfold menyimpan state lengkap:

- versi skema;
- jenis gradient;
- color stops;
- posisi dan opacity;
- sudut dan pusat;
- bentuk radial;
- ruang warna dan arah interpolasi hue;
- seed bila gradient berasal dari fitur acak;
- nama gradient bila pengguna memberikannya.

JSON yang diekspor harus dapat diimpor kembali ke Gradfold dan menghasilkan state yang sama.

### 11.6 Ekspor token desain

Token desain menyimpan gradient dalam bentuk terstruktur untuk dipakai alat lain dan Praximorph. Sumber utama token adalah DTCG JSON 2025.10. CSS variables dan Tailwind v4 adalah hasil ekspor yang diturunkan dari DTCG JSON 2025.10 yang sama, bukan sumber kebenaran terpisah.

Token minimal memuat:

- nama token;
- jenis gradient;
- daftar stop;
- nilai warna dalam format yang dinyatakan eksplisit;
- posisi dan opacity;
- sudut atau pusat;
- ruang interpolasi;
- nilai CSS siap pakai sebagai bantuan, bukan satu-satunya sumber kebenaran.

Skema token mengikuti spesifikasi DTCG 2025.10 dan harus divalidasi serta diuji bersama Praximorph sebelum integrasi dinyatakan selesai. Jika ada data gradient yang belum dapat dinyatakan oleh tipe token DTCG 2025.10 yang dipakai, data tersebut harus disimpan melalui ekstensi yang terdokumentasi dan tidak boleh mengubah nilai inti token.

### 11.7 Tautan berbagi state

Tautan state harus:

- memuat versi format state;
- memulihkan gradient tanpa akun dan tanpa server;
- cukup ringkas untuk disalin ke pesan dan dokumen;
- tidak memuat data pribadi;
- tetap membuka state lama selama format versi tersebut masih didukung;
- gagal dengan aman bila URL diubah atau terpotong.

State dalam URL terlihat oleh siapa pun yang menerima tautan. Antarmuka harus menyebut hal ini secara singkat agar pengguna tidak mengira tautan bersifat pribadi.

## 12. Aturan kualitas dan validasi

### 12.1 Validasi nilai

| Nilai | Aturan |
| --- | --- |
| Jumlah stop | Minimum 2, maksimum 12 |
| Posisi stop | 0 sampai 100 persen untuk linear dan radial |
| Posisi conic | 0 sampai 100 persen atau 0 sampai 360 derajat |
| Opacity | 0 sampai 100 persen |
| Sudut | Dinormalisasi ke 0 sampai kurang dari 360 derajat |
| Pusat | Batas awal -50 sampai 150 persen untuk sumbu horizontal dan vertikal |
| Ukuran PNG | Bawaan 1920×1080; lebar maksimum 7680, tinggi maksimum 4320, jumlah piksel maksimum 33.177.600; di luar batas ditolak dengan pesan, tidak dikecilkan diam-diam |
| Dithering PNG | Pilihan pada ekspor PNG, bawaan aktif, dapat dimatikan |
| Riwayat lokal | Paling banyak 20 gradient terakhir di browser; entri ke-21 menggantikan yang paling lama; dapat dihapus |
| Nama berkas | Dibersihkan dari karakter yang tidak aman untuk nama berkas |
| Seed | Teks atau bilangan yang dapat dimasukkan ulang secara persis |

Masukan di luar batas tidak boleh membuat aplikasi rusak. Gradfold dapat menolak nilai, membatasinya ke nilai terdekat, atau meminta koreksi, tetapi perilakunya harus konsisten dan terlihat oleh pengguna.

### 12.2 Kualitas warna

- Perhitungan interpolasi harus diuji dengan pasangan warna yang diketahui.
- Perpindahan sRGB dan OKLCH tidak boleh mengubah nilai stop asli.
- Warna di luar gamut harus ditandai.
- Pratinjau dan CSS harus menggunakan nilai yang sama.
- Ekspor PNG dan SVG harus dibandingkan secara visual dan numerik dengan pratinjau pada kasus uji utama.
- Gradient transparan harus diuji di atas latar terang, gelap, dan papan catur.

### 12.3 Kualitas interaksi

- Perubahan kontrol langsung terlihat pada pratinjau.
- Menyeret stop tidak boleh membuat panel bergeser atau mengubah tinggi area kerja secara tiba-tiba.
- Fokus keyboard tetap berada pada kontrol yang sedang dipakai setelah nilai berubah.
- Tombol salin dan unduh memberi umpan balik keberhasilan atau kegagalan.
- Pengguna dapat membatalkan preset, acak, impor, dan penghapusan stop.

### 12.4 Kualitas keluaran

- CSS hasil salinan harus valid.
- JSON hasil ekspor harus dapat diimpor kembali.
- SVG harus dapat dibuka tanpa berkas pendamping.
- PNG harus memiliki dimensi sesuai pilihan pengguna.
- Token harus mempertahankan urutan dan nilai stop.
- Nama berkas bawaan harus jelas, misalnya `gradfold-gradient.png`.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas

Target V1 adalah memenuhi WCAG 2.2 AA untuk antarmuka Gradfold. Target ini adalah kebutuhan produk yang harus diuji, bukan klaim bahwa hasil akhir otomatis lulus.

Kebutuhan:

- Semua fungsi inti dapat digunakan dengan keyboard.
- Urutan fokus mengikuti urutan visual dan alur kerja.
- Fokus terlihat jelas pada mode terang dan gelap.
- Setiap slider memiliki label dan nilai numerik yang dapat dibaca.
- Color stop dapat dipilih dan dipindah tanpa seret.
- Pemilih warna tidak menjadi satu-satunya cara memasukkan warna.
- Peringatan kontras disampaikan dengan teks dan ikon, bukan hanya warna.
- Perubahan penting, seperti salin berhasil atau impor gagal, diumumkan melalui live region yang sesuai.
- Animasi menghormati preferensi reduced motion.
- Target sentuh cukup besar untuk ponsel.
- Teks antarmuka tetap terbaca ketika diperbesar.
- Pratinjau gradient memiliki label teks yang menjelaskan jenis dan warna utamanya untuk pengguna yang tidak dapat melihat pratinjau.

### 13.2 Responsif

Gradfold harus bekerja pada:

- ponsel kecil;
- ponsel besar;
- tablet;
- laptop;
- desktop lebar.

Pada ponsel:

- pratinjau utama tetap terlihat saat kontrol penting diubah;
- panel kontrol dapat digulir tanpa menyembunyikan tombol salin dan ekspor;
- rel color stops tetap dapat dipakai dengan sentuhan;
- masukan numerik tidak tertutup keyboard virtual;
- pratinjau konteks dapat digeser atau dipilih melalui tab yang jelas.

Pada desktop:

- pratinjau dan kontrol dapat berdampingan;
- panel keluaran tidak menutupi gradient yang sedang dinilai;
- pengguna dapat membandingkan pratinjau konteks tanpa berpindah halaman.

Tata letak final mengikuti desain produk, tetapi perubahan ukuran layar tidak boleh menghilangkan fungsi inti.

## 14. Privasi dan keamanan

### 14.1 Privasi

- Fungsi inti berjalan lokal di browser.
- Gradfold tidak mewajibkan akun, nama, atau email.
- Warna, seed, berkas JSON, dan state tidak diunggah untuk membuat gradient.
- Tautan berbagi memuat state di URL. Pengguna yang menerima tautan dapat melihat nilai gradient tersebut.
- Riwayat 20 gradient terakhir dan state terakhir disimpan lokal di browser dan masuk V1, diputuskan Naufal pada 19 Desember 2026. Tautan berbagi menang atas simpanan lokal. Riwayat hanya ada di perangkat pengguna, dapat dihapus seluruhnya oleh pengguna, dan tidak dikirim ke server.
- Analitik hanya memakai hitungan agregat tanpa cookie. Data yang boleh dicatat terbatas pada kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Analitik tidak boleh mencatat isi gradient, nama berkas, state URL, alamat IP tersimpan, atau sidik jari browser.
- Sinyal Do Not Track harus dihormati. Ketika sinyal tersebut aktif, peristiwa analitik tidak dikirim.

### 14.2 Keamanan

- Input JSON dan URL harus divalidasi sebelum dipakai.
- Nama gradient dan nama berkas tidak boleh disisipkan ke HTML tanpa sanitasi.
- Ekspor SVG tidak boleh memuat skrip.
- Berkas impor dibatasi ukuran dan strukturnya.
- Gradfold tidak menjalankan kode dari berkas atau tautan pengguna.
- Header keamanan dan kebijakan konten mengikuti standar keluarga produk dan diuji sebelum rilis.
- Ketergantungan pihak ketiga harus dibatasi dan ditinjau, terutama pustaka warna, ekspor, dan kompresi state.

### 14.3 Lisensi dan hak hasil pengguna

- Kode Gradfold berlisensi AGPL-3.0.
- Gradient dan berkas hasil yang dibuat pengguna bebas dipakai untuk keperluan komersial tanpa atribusi.
- Kebebasan hasil pengguna tidak mengubah hak atas aset yang diunggah pengguna atau font pihak ketiga. Aset dan font tersebut tetap mengikuti hak serta lisensi aslinya.
- Penjelasan lisensi kode dan hak hasil pengguna harus tersedia di bawah alat kerja dalam bahasa Indonesia dan Inggris.

## 15. Arahan teknis

Bagian ini menerapkan kerangka bersama di §1.3. Hal yang belum diputuskan hanya nama dan domain halaman pusat.

### 15.1 Bentuk aplikasi

- Gradfold dibangun dalam satu monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript, Vite, dan adapter-static, lalu dideploy di Vercel sebagai satu proyek untuk subdomain Gradfold di bawah satu domain halaman pusat. Nama dan domain halaman pusat belum diputuskan.
- Tema terang dan gelap mengikuti perangkat dengan pilihan manual yang disimpan lokal. Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide bersifat self-hosted.
- Gerbang kualitas sebelum rilis: check, lint, tests, dan build lulus, ditambah Pengecekan menyeluruh pada desktop, tablet, dan ponsel, termasuk gerbang pembuktian PNG ponsel di §11.4.
- Alat kerja langsung terbuka pada tampilan pertama. Penjelasan produk berada di bawah alat.
- Rute bahasa memakai `/id/` dan `/en/`. Bahasa awal mengikuti bahasa browser.
- Tidak ada backend untuk fungsi inti V1.
- State gradient menjadi sumber kebenaran tunggal untuk pratinjau, CSS, ekspor, token, dan tautan.
- Rendering pratinjau menggunakan CSS gradient bila memungkinkan agar hasil dekat dengan keluaran web.
- Canvas dipakai untuk PNG dan pengambilan sampel kontras. Mesh tidak dibangun di V1 karena ditunda setelah V1.
- Perhitungan warna dipisahkan dari komponen antarmuka agar dapat diuji.

### 15.2 Model state

State minimal:

```text
version
type: linear | radial | conic
stops[]:
  id
  color
  position
  opacity
  locked
angle
center:
  x
  y
radialShape
radialSize
colorSpace: srgb | oklch
hueInterpolation
seed
name
```

Nilai warna asli dan nilai hasil pemetaan gamut harus dibedakan. Antarmuka boleh menampilkan warna terpetakan, tetapi tidak boleh menimpa nilai asli tanpa tindakan pengguna.

### 15.3 Pengujian teknis

Pengujian mencakup:

- unit test perhitungan warna dan interpolasi;
- unit test validasi state dan migrasi versi state;
- snapshot atau perbandingan keluaran CSS, JSON, dan token;
- pengujian ekspor SVG dan PNG;
- pengujian keyboard dan fokus;
- pengujian responsif pada lebar ponsel, tablet, dan desktop;
- pengujian tautan state lama dan tautan rusak;
- pengujian impor JSON valid dan tidak valid;
- pengujian performa pratinjau saat stop diseret;
- pengujian ekspor PNG 7680×4320 dan jalur gagal memori pada ponsel nyata kelas menengah ke bawah (§11.4);
- pengujian riwayat lokal 20 entri, penggantian entri paling lama, penghapusan riwayat, dan keunggulan tautan berbagi atas simpanan lokal;
- pengujian dithering PNG bawaan aktif dan keadaan dimatikan.

### 15.4 Performa

Target awal yang perlu dibuktikan melalui pengujian:

- alat kerja dapat dipakai tanpa menunggu unggahan atau proses server;
- perubahan stop terasa seketika pada perangkat kelas menengah;
- pratinjau tidak berkedip atau bergeser saat nilai berubah;
- ekspor PNG ukuran umum selesai tanpa membekukan antarmuka terlalu lama;
- penjelasan di bawah alat tidak memuat seluruh kode ekspor berat sebelum dibutuhkan bila pemisahan kode memungkinkan.

Angka target performa final ditetapkan setelah prototipe diukur pada perangkat nyata.

## 16. Integrasi keluarga produk

### 16.1 Halaman pusat

Halaman pusat berada pada satu domain keluarga produk dan menghubungkan Gradfold dengan produk lain yang setara. Gradfold memakai subdomainnya sendiri. Nama dan domain halaman pusat belum diputuskan. Integrasi minimal:

- nama dan deskripsi singkat Gradfold;
- tautan langsung ke alat kerja Gradfold pada bahasa yang sedang dipakai;
- penanda kategori gradient generator;
- jalan kembali ke halaman pusat dari Gradfold;
- bahasa Indonesia dan Inggris, tema terang/gelap mengikuti perangkat dengan pilihan manual tersimpan, serta font Manrope/JetBrains Mono dan ikon Lucide self-hosted sesuai kerangka bersama.

Gradfold tidak boleh terlihat sebagai fitur kecil Valchora. Ia adalah produk mandiri dalam keluarga yang sama.

### 16.2 Paletheia

Paletheia adalah palette generator dalam keluarga produk yang sama.

Integrasi yang direncanakan:

1. Pengguna mengirim palet dari Paletheia ke Gradfold.
2. Gradfold memperlihatkan warna palet dan membiarkan pengguna memilih urutan serta warna yang menjadi stop.
3. Pengguna dapat memakai seluruh palet atau sebagian.
4. Gradfold dapat mengirim warna stop kembali sebagai palet ke Paletheia.
5. Pertukaran data mendukung kedua jalur yang diputuskan untuk V1: tautan state dan berkas JSON terstruktur, bukan salin manual hex. Kedua jalur menghasilkan pilihan warna stop yang sama.

Jika palet memiliki lebih dari dua belas warna, Gradfold meminta pengguna memilih maksimal dua belas warna atau menawarkan penyederhanaan yang terlihat jelas. Warna tidak boleh dibuang diam-diam.

### 16.3 Praximorph

Praximorph adalah design system generator untuk keperluan AI dalam pembuatan website, mobile apps, dan game. Pada V1, Praximorph hanya memakai aturan lokal dan tidak bergantung pada API AI eksternal.

Integrasi yang direncanakan:

1. Gradfold mengekspor gradient sebagai token DTCG JSON 2025.10.
2. Praximorph membaca token tersebut sebagai bagian dari design system.
3. Token mempertahankan jenis gradient, stop, posisi, opacity, sudut atau pusat, dan ruang interpolasi.
4. CSS variables dan Tailwind v4 diturunkan dari DTCG JSON 2025.10 yang sama untuk target web.
5. Untuk mobile apps dan game, data stop terstruktur dalam DTCG JSON 2025.10 menjadi sumber utama karena sintaks CSS tidak selalu dapat dipakai langsung.
6. Nama token dapat diatur pengguna agar sesuai dengan bahasa design system mereka.

Skema token mengikuti spesifikasi DTCG 2025.10 dan harus divalidasi serta diuji bersama PRD Praximorph sebelum integrasi dinyatakan selesai.

### 16.4 Produk lain

Gradfold dapat terhubung secara ringan dengan produk lain bila alurnya masuk akal, misalnya memakai gradient sebagai latar contoh atau mengirim warna ke alat lain. Integrasi tambahan tidak boleh memperbesar MVP tanpa kebutuhan yang jelas.

## 17. Metrik sukses

Tidak ada baseline pengguna atau pasar yang dikarang dalam PRD ini. Metrik awal dipakai untuk belajar setelah rilis, bukan untuk mengklaim keberhasilan sebelum data tersedia.

### 17.1 Metrik produk (agregat saja)

Metrik produk hanya berasal dari analitik agregat tanpa cookie dengan lima medan yang diizinkan: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Karena itu metrik yang tersedia hanya:

- jumlah kunjungan Gradfold, dipecah menurut bahasa dan domain asal kunjungan;
- jumlah ekspor menurut jenis ekspor;
- rasio turunan dari hitungan agregat tersebut, misalnya jumlah ekspor per kunjungan, yang harus dilabeli sebagai rasio hitungan agregat, bukan tingkat konversi sesi atau pengguna.

Metrik per sesi, per pengguna, atau per perilaku tidak dikumpulkan dan tidak boleh dituntut dari analitik V1: tidak ada persentase sesi yang mengekspor, persentase pengguna yang mengubah gradient awal, pemakaian preset atau acak sebelum keluaran, jenis gradient atau ruang warna yang dipilih, maupun tindak lanjut tautan state. Hal-hal tersebut hanya dinilai melalui pengujian pengguna dan umpan balik kualitatif. Isi gradient, state URL, alamat IP tersimpan, dan sidik jari browser tidak dikumpulkan, dan Do Not Track dihormati: ketika sinyal tersebut aktif, peristiwa analitik tidak dikirim.

### 17.2 Metrik kualitas

- Kegagalan ekspor per format, tautan state yang gagal dibaca, dan impor JSON yang gagal karena skema, diukur dari pengujian dan laporan pengguna, bukan dari analitik perilaku; analitik agregat tidak mencatat kegagalan per pengguna.
- Waktu respons pratinjau saat stop diubah.
- Hasil pengujian aksesibilitas manual dan otomatis.
- Perbedaan visual antara pratinjau, CSS, SVG, dan PNG pada kasus uji.

### 17.3 Tanda keberhasilan kualitatif

Gradfold dianggap berguna bila pengguna dapat:

- membuat gradient yang diinginkan tanpa membuka alat lain untuk memperbaiki nilai warnanya;
- memahami mengapa hasil sRGB dan OKLCH berbeda;
- memindahkan gradient ke proyek tanpa menyalin ulang stop satu per satu;
- menilai keterbacaan teks sebelum gradient dipakai;
- membagikan hasil yang sama kepada orang lain melalui tautan.

Target angka ditetapkan setelah ada data awal dari analitik agregat dan umpan balik pengguna.

## 18. Risiko

| Risiko | Dampak | Penanganan |
| --- | --- | --- |
| Warna OKLCH berada di luar gamut sRGB | Pratinjau dan ekspor berbeda antarperangkat | Tandai warna, pertahankan nilai asli, jelaskan pemetaan |
| CSS interpolasi tidak didukung target pengguna | Gradient tampil berbeda di browser lama | Sediakan fallback dan jelaskan kebutuhan browser modern |
| SVG tidak mempertahankan conic secara persis | Pengguna menerima hasil yang berbeda dari pratinjau | Beri label pendekatan dan tawarkan PNG untuk hasil visual |
| PNG mengalami banding | Gradient halus terlihat bergaris | Dithering PNG pilihan dengan bawaan aktif masuk V1; uji keadaan aktif dan mati pada gradient halus |
| PNG 7680×4320 kehabisan memori di ponsel | Ekspor gagal atau berkas rusak di perangkat pengguna | Definisi batas dan jalur gagal di §11.4; gerbang pembuktian pada ponsel nyata sebelum rilis; tawarkan ukuran lebih kecil tanpa mengubah gradient |
| Terlalu banyak kontrol | Pengguna baru kewalahan | Kelompokkan kontrol, tampilkan nilai penting, sembunyikan pengaturan lanjutan tanpa menghilangkannya |
| Preset terasa generik | Produk kehilangan karakter | Kurasi tepat 48 preset katalog dari kebutuhan pemakaian nyata dengan arah warna beragam, semuanya dapat diubah penuh |
| Acak menghasilkan kombinasi buruk | Pengguna menganggap alat tidak membantu | Gunakan batasan warna, seed, kunci stop, dan peringatan kontras |
| Tautan state terlalu panjang | Sulit dibagikan | Kompresi state dan batasi data yang disimpan |
| State lama tidak terbaca setelah pembaruan | Tautan pengguna rusak | Versi skema dan migrasi yang diuji |
| Skema DTCG 2025.10 tidak menyatakan seluruh data gradient | Praximorph kehilangan nilai saat membaca token | Validasi skema, dokumentasikan ekstensi yang diperlukan, dan uji kontrak antarproduk |
| Nama atau domain halaman pusat belum diputuskan | Alamat publik final belum dapat dikunci | Gunakan subdomain Gradfold sebagai pola alamat dan putuskan nama serta domain pusat sebelum pengumuman publik |
| Nama atau merek Gradfold bermasalah | Rilis tertunda atau perlu ganti nama | Periksa registrar dan merek dagang sebelum pengumuman publik |
| Lisensi kode dan hak hasil pengguna tercampur | Pengguna salah memahami hak atas gradient yang dibuat | Tulis AGPL-3.0 untuk kode dan kebebasan komersial tanpa atribusi untuk hasil pengguna secara terpisah |

## 19. Di luar ruang lingkup V1

Hal berikut tidak termasuk V1:

- akun dan login;
- sinkronisasi cloud;
- kolaborasi real-time;
- komentar dan persetujuan tim;
- galeri publik dan unggahan komunitas;
- marketplace preset;
- riwayat versi di server;
- editor foto;
- animasi gradient dan ekspor video;
- shader WebGL yang dapat disunting pengguna;
- mesh gradient, yang ditunda setelah V1 dan tidak dijanjikan sebagai fitur rilis V1;
- pembuatan seluruh design system dari gradient;
- rekomendasi warna berbasis AI;
- analitik pengguna yang mengumpulkan isi gradient;
- aplikasi native iOS, Android, Windows, macOS, atau Linux.

Item di luar ruang lingkup dapat dipertimbangkan setelah V1 terbukti berguna dan keputusan produk berikutnya dibuat.

## 20. Pertanyaan terbuka untuk Naufal

Tidak ada pertanyaan khusus Gradfold yang tersisa. Nama dan domain halaman pusat dibahas terpisah dan harus diputuskan sebelum rilis pertama.

## 21. Kriteria penerimaan

Kriteria berikut harus dapat diuji sebelum V1 dinyatakan siap rilis.

### 21.1 Pembuatan gradient

1. Pengguna dapat membuka alat kerja tanpa akun dan melihat gradient awal dengan dua stop.
2. Pengguna dapat berpindah antara linear, radial, dan conic tanpa kehilangan color stops.
3. Pengguna dapat menambah stop sampai dua belas dan tidak dapat menambah stop ketiga belas.
4. Pengguna dapat menghapus stop sampai tersisa dua dan tidak dapat menghapus stop hingga kurang dari dua.
5. Pengguna dapat mengubah warna, posisi, dan opacity setiap stop melalui kontrol visual dan masukan nilai.
6. Dua stop pada posisi yang sama menghasilkan batas warna tegas pada pratinjau dan CSS.
7. Sudut linear dan conic dapat diatur dari 0 sampai 360 derajat.
8. Pusat radial dan conic dapat dipindah melalui masukan numerik dan penanda visual.
9. Bentuk radial lingkaran dan elips menghasilkan pratinjau yang berbeda sesuai nilai yang dipilih.

### 21.2 Ruang warna

10. Pengguna dapat berpindah antara sRGB dan OKLCH tanpa nilai stop asli berubah.
11. Arah interpolasi hue OKLCH mengubah peralihan sesuai pilihan pengguna.
12. Warna di luar gamut sRGB diberi tanda dan penjelasan.
13. CSS yang disalin menyatakan ruang interpolasi yang dipilih atau fallback yang dipilih pengguna.

### 21.3 Pratinjau dan kontras

14. Pratinjau bidang besar berubah seketika ketika stop, sudut, pusat, atau ruang warna diubah.
15. Pratinjau kartu, tombol, teks, dan latar memakai gradient yang sama dengan pratinjau utama.
16. Gradient transparan dapat dinilai di atas latar papan catur, terang, dan gelap.
17. Peringatan kontras muncul ketika teks contoh berada di bawah ambang yang dipilih.
18. Peringatan kontras menyebut rasio terendah dan tidak hanya mengandalkan warna ikon.
19. Mengubah stop yang menyebabkan kontras rendah memperbarui hasil pemeriksaan.

### 21.4 Preset, acak, dan riwayat

20. Katalog preset berisi tepat 48 preset; memilih preset mengganti state dan seluruh nilainya tetap dapat diubah penuh.
21. Pengguna dapat membatalkan pemilihan preset dan pengacakan gradient.
22. Seed dan batasan yang sama menghasilkan gradient acak yang sama.
23. Stop yang dikunci tidak berubah ketika gradient diacak.
24. Jenis gradient dan ruang warna yang dikunci tidak berubah ketika gradient diacak.

### 21.5 Keluaran

25. CSS yang disalin valid dan menghasilkan gradient yang sesuai dengan state.
26. SVG yang diunduh dapat dibuka sebagai berkas mandiri dan memuat stop yang benar.
27. PNG yang diunduh memiliki dimensi sesuai pilihan pengguna.
28. JSON yang diekspor dapat diimpor kembali dan memulihkan state yang sama.
29. Token DTCG JSON 2025.10 memuat jenis gradient, stop, posisi, opacity, sudut atau pusat, dan ruang interpolasi. CSS variables dan Tailwind v4 yang diekspor berasal dari token yang sama.
30. Tautan state membuka gradient yang sama pada sesi browser baru.
31. Tautan state yang rusak membuka gradient awal dan menampilkan penjelasan, bukan halaman kosong.
32. Kegagalan clipboard menyediakan teks keluaran yang dapat dipilih manual.

### 21.6 Integrasi

33. Palet dari Paletheia dapat masuk ke Gradfold melalui tautan state dan melalui berkas JSON, keduanya tanpa menyalin hex manual.
34. Jika palet Paletheia berisi lebih dari dua belas warna, pengguna diminta memilih warna yang dipakai.
35. Token DTCG JSON 2025.10 Gradfold dapat dibaca oleh Praximorph V1 yang hanya memakai aturan lokal, tanpa panggilan API AI eksternal.
36. Halaman pusat memiliki tautan langsung ke alat Gradfold pada subdomainnya, dan Gradfold memiliki jalan kembali ke halaman pusat.

### 21.7 Aksesibilitas, responsif, dan privasi

37. Seluruh fungsi inti dapat diselesaikan hanya dengan keyboard.
38. Fokus keyboard terlihat dan tidak hilang setelah stop ditambah, dipindah, atau dihapus.
39. Setiap kontrol memiliki label yang dapat dibaca teknologi bantu.
40. Alat kerja dapat dipakai pada lebar ponsel, tablet, dan desktop tanpa kehilangan fungsi inti.
41. Mode terang dan gelap tidak mengubah nilai gradient.
42. Bahasa Indonesia dan Inggris tersedia sejak V1 untuk label, peringatan, dan pesan kesalahan. Bahasa awal mengikuti bahasa browser, dan alamatnya memakai `/id/` atau `/en/`.
43. Pembuatan dan ekspor gradient inti bekerja tanpa mengunggah state ke server.
44. Berkas JSON yang tidak valid ditolak tanpa menghapus gradient saat ini.
45. SVG hasil ekspor tidak memuat skrip.

### 21.8 Keputusan bersama

46. Gradfold berada pada subdomainnya sendiri di bawah satu domain halaman pusat. Nama dan domain halaman pusat dapat diganti sebelum rilis tanpa mengubah pola alamat produk.
47. Membuka subdomain Gradfold langsung menampilkan alat kerja. Penjelasan produk berada di bawah alat dan tidak menghalangi pembuatan gradient.
48. Lisensi kode AGPL-3.0 dinyatakan terpisah dari hak hasil pengguna.
49. Gradient hasil pengguna dinyatakan bebas dipakai untuk keperluan komersial tanpa atribusi. Aset unggahan dan font pihak ketiga dinyatakan tetap mengikuti hak serta lisensi aslinya.
50. Analitik tidak memakai cookie dan hanya mengirim hitungan agregat kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
51. Analitik tidak mengirim isi gradient, state URL, alamat IP tersimpan, atau sidik jari browser. Ketika Do Not Track aktif, peristiwa analitik tidak dikirim.
52. DTCG JSON 2025.10 adalah sumber utama token dan skemanya mengikuti spesifikasi DTCG 2025.10. CSS variables dan Tailwind v4 yang diekspor mempertahankan nilai gradient yang sama dengan token tersebut.
53. Integrasi Praximorph V1 bekerja dengan aturan lokal dan tidak membutuhkan API AI eksternal.

### 21.9 Keputusan khusus Gradfold (delapan keputusan, diuji satu per satu)

54. **Keputusan 1 — mesh ditunda setelah V1:** antarmuka V1 hanya menawarkan linear, radial, dan conic; tidak ada pilihan, ekspor, atau token mesh di V1.
55. **Keputusan 2 — OKLCH bawaan, sRGB pilihan:** gradient baru dibuka dengan interpolasi OKLCH; pengguna dapat berpindah ke sRGB dan kembali tanpa nilai color stop asli berubah.
56. **Keputusan 3 — 48 preset katalog dapat diubah penuh:** katalog menampilkan tepat 48 preset dengan gradient sebenarnya; sesudah dipilih, setiap nilai preset dapat diubah manual dan tidak ada yang terkunci.
57. **Keputusan 4 — PNG bawaan 1920×1080 maksimum 7680×4320:** panel ekspor PNG membuka dengan 1920×1080; ukuran sampai lebar 7680, tinggi 4320, dan 33.177.600 piksel diterima; ukuran yang melanggar salah satu batas ditolak dengan pesan batas dan tidak diunduh dalam dimensi lain; kegagalan memori mempertahankan state, tidak menghasilkan unduhan rusak yang dinyatakan berhasil, dan menawarkan ukuran lebih kecil; gerbang pembuktian ponsel nyata di §11.4 lulus sebelum rilis.
58. **Keputusan 5 — integrasi Paletheia tautan state + JSON:** palet yang sama dapat masuk melalui tautan state dan melalui berkas JSON, keduanya tanpa salin hex manual dan menghasilkan pilihan stop yang sama.
59. **Keputusan 6 — riwayat 20 terakhir lokal masuk V1:** sesudah lebih dari 20 gradient, riwayat berisi tepat 20 yang paling baru; entri dapat dibuka kembali dan riwayat dapat dihapus; riwayat tidak dikirim ke server; tautan berbagi yang dibuka menang atas simpanan lokal.
60. **Keputusan 7 — label Indonesia campuran yang dijelaskan:** label bahasa Indonesia mempertahankan istilah teknis seperti linear, radial, conic, OKLCH, sRGB, color stop, opacity, dithering, dan preset, masing-masing dengan penjelasan singkat bahasa Indonesia saat pertama muncul di layar atau panel terkait.
61. **Keputusan 8 — dithering PNG pilihan bawaan aktif masuk V1:** panel ekspor PNG menampilkan pilihan dithering dalam keadaan aktif secara bawaan; pengguna dapat mematikannya, dan kedua keadaan menghasilkan PNG berdimensi sesuai pilihan.

### 21.10 Kerangka bersama

62. Gradfold dibangun dalam monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript, Vite, dan adapter-static, dan dideploy di Vercel sebagai proyek untuk subdomainnya sendiri.
63. Tema terang dan gelap mengikuti perangkat, pilihan manual tersimpan lokal, dan pergantian tema tidak mengubah nilai gradient.
64. Font Manrope dan JetBrains Mono serta ikon Lucide dimuat self-hosted tanpa permintaan aset tersebut ke pihak ketiga.
65. Metrik produk hanya memakai hitungan agregat kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan; tidak ada metrik per sesi, per pengguna, atau per perilaku yang dikumpulkan.
66. Gerbang kualitas rilis lulus: check, lint, tests, dan build, ditambah Pengecekan menyeluruh pada desktop, tablet, dan ponsel.

## 22. Milestone rilis

### Milestone 0 — Keputusan dasar

- PRD v0.3 disetujui Naufal pada 19 Desember 2026 dan disinkronkan pada 20 Desember 2026; tidak ada pertanyaan khusus Gradfold yang tersisa.
- Delapan keputusan khusus Gradfold diterapkan: mesh ditunda setelah V1; OKLCH bawaan dengan sRGB pilihan; katalog 48 preset dapat diubah penuh; PNG bawaan 1920×1080 maksimum 7680×4320 dengan jalur gagal memori ponsel; integrasi Paletheia melalui tautan state dan JSON; riwayat lokal 20 gradient terakhir; label Indonesia campuran yang dijelaskan; dithering PNG pilihan dengan bawaan aktif.
- Kerangka bersama diterapkan: monorepo, SvelteKit 3/Svelte 5/TypeScript/Vite/adapter-static, tema mengikuti perangkat dengan pilihan manual tersimpan, Manrope/JetBrains Mono/Lucide self-hosted, Vercel satu proyek per subdomain, dan gerbang kualitas check/lint/tests/build plus Pengecekan menyeluruh.
- Delapan keputusan bersama diterapkan: subdomain produk, bahasa Indonesia dan Inggris sejak V1, alat langsung terbuka, AGPL-3.0, hasil pengguna bebas komersial tanpa atribusi, analitik agregat tanpa cookie, token DTCG JSON 2025.10 dengan ekspor CSS variables dan Tailwind v4, serta Praximorph V1 berbasis aturan lokal.
- Nama dan domain halaman pusat diputuskan sebelum alamat publik dikunci.
- Skema DTCG 2025.10 awal divalidasi bersama Praximorph.
- Pola pertukaran palet diselaraskan dengan Paletheia.

Hasil milestone: PRD V1 disetujui atau direvisi.

### Milestone 1 — Mesin gradient inti

- Model state gradient selesai.
- Linear, radial, dan conic bekerja.
- Color stops, posisi, opacity, sudut, dan pusat bekerja.
- Interpolasi OKLCH sebagai bawaan dan sRGB sebagai pilihan bekerja.
- Perhitungan warna memiliki pengujian unit.
- Tautan state versi pertama bekerja.

Hasil milestone: gradient dapat dibuat dan dipulihkan dari tautan.

### Milestone 2 — Alat kerja dan pratinjau

- Antarmuka desktop, tablet, dan ponsel selesai.
- Pratinjau bidang besar, kartu, tombol, teks, dan latar selesai.
- Peringatan kontras selesai.
- Katalog 48 preset yang dapat diubah penuh, acak terkendali, dan riwayat lokal 20 gradient terakhir selesai.
- Undo dan redo selesai.
- Bahasa Indonesia dan Inggris selesai.
- Pemeriksaan aksesibilitas manual dilakukan.

Hasil milestone: pengguna dapat membuat dan menilai gradient secara lengkap di browser.

### Milestone 3 — Keluaran dan integrasi

- Salin CSS selesai.
- Ekspor SVG, PNG bawaan 1920×1080 maksimum 7680×4320 dengan dithering bawaan aktif, JSON, DTCG JSON 2025.10, CSS variables, dan Tailwind v4 selesai.
- Integrasi Paletheia melalui tautan state dan berkas JSON selesai.
- Impor JSON selesai.
- Token DTCG JSON 2025.10 diuji terhadap Praximorph V1 yang berbasis aturan lokal.
- Tautan halaman pusat selesai.
- Peringatan keterbatasan format selesai.

Hasil milestone: gradient dapat dipindahkan ke proyek dan produk keluarga lain.

### Milestone 4 — Pengujian rilis

- Kriteria penerimaan diuji, termasuk delapan keputusan khusus satu per satu (§21.9) dan kerangka bersama (§21.10).
- Gerbang pembuktian PNG ponsel (§11.4) dan gerbang kualitas check/lint/tests/build plus Pengecekan menyeluruh lulus.
- Pengujian responsif dan aksesibilitas dilakukan pada perangkat nyata atau emulasi yang mewakili.
- Ekspor diuji pada browser utama yang didukung.
- Tautan state lama dan rusak diuji.
- Privasi dan keamanan ditinjau, termasuk batas analitik agregat tanpa cookie dan penghormatan Do Not Track.
- Nama Gradfold, nama dan domain halaman pusat, serta subdomain Gradfold dipastikan.
- AGPL-3.0 untuk kode dan kebebasan komersial tanpa atribusi untuk hasil pengguna ditampilkan dengan benar.
- Alat yang langsung terbuka serta penjelasan di bawah alat ditinjau dalam bahasa Indonesia dan Inggris.

Hasil milestone: Gradfold siap dirilis sebagai V1 atau daftar perbaikan rilis disepakati.

### Milestone 5 — Setelah rilis

- Umpan balik pengguna dikumpulkan.
- Kegagalan ekspor dan tautan state dipantau sesuai keputusan privasi.
- Kebutuhan mesh gradient, yang ditunda setelah V1, dinilai dari pemakaian nyata sebelum dipertimbangkan.
- Preset di luar 48 preset V1 dipertimbangkan berdasarkan kualitas, bukan jumlah.
- Integrasi Paletheia dan Praximorph diperbaiki berdasarkan alur yang benar-benar dipakai.

Hasil milestone: keputusan V1.1 dibuat berdasarkan bukti pemakaian, bukan tambahan fitur yang belum dibutuhkan.
