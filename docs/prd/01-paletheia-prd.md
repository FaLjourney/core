# PRD Paletheia — Palette Generator

## 1. Status dokumen

| Item | Keterangan |
|---|---|
| Produk | Paletheia |
| Jenis produk | Palette generator berbasis browser |
| Versi dokumen | 0.3 |
| Status | Disetujui Naufal pada 19 Desember 2026 |
| Tanggal | 19 Desember 2026 |
| Sinkronisasi | 20 Desember 2026 — diselaraskan dengan audit PRD 2026-12-20 tanpa membuka ulang keputusan Naufal 19 Desember 2026; versi tetap 0.3 dan status tetap disetujui |
| Revisi | 26 Desember 2026 — Naufal menambah harmoni Persegi sebagai harmoni ke-8 ("Tambah Persegi, jadi 8 harmoni") saat menyetujui desain; daftar harmoni di 8.1 dan 9.3 diperbarui, keputusan lain tidak berubah |
| Pemilik produk | Naufal |
| Cakupan rilis yang dibahas | V1 / MVP |

Dokumen ini adalah kebutuhan produk Paletheia yang disetujui. Keputusan khusus Paletheia dan keputusan bersama keluarga produk yang ditetapkan Naufal pada 19 Desember 2026 berlaku sebagai keputusan final dalam PRD ini. Tidak ada pertanyaan khusus Paletheia yang tersisa (bagian 20); satu-satunya hal bersama yang masih terbuka adalah nama dan domain halaman pusat.

Paletheia adalah salah satu produk dalam keluarga alat desain Naufal. Semua produk dalam keluarga ini setara dan terhubung melalui halaman pusat. Valchora adalah produk wallpaper yang sudah ada dan tidak dibahas sebagai bagian dari PRD ini, kecuali sebagai konteks keluarga produk dan kemungkinan acuan teknis.

## 2. Ringkasan produk

Paletheia membantu pengguna membuat, menilai, dan mengekspor palet warna yang siap dipakai dalam website, aplikasi mobile, game, presentasi, dan materi visual lain.

Pengguna dapat memulai dari satu warna dasar, memilih aturan harmoni, mengacak warna secara terkendali, mengunci warna yang ingin dipertahankan, menyunting warna satu per satu, membuat skala terang-gelap, memeriksa kontras WCAG, mensimulasikan tampilan bagi pengguna dengan perbedaan penglihatan warna, dan mengekspor hasilnya ke format yang langsung dapat dipakai dalam proses desain atau pengembangan.

Paletheia dirancang sebagai alat kerja yang cepat dibuka dan langsung dapat digunakan. Pengguna tidak perlu membuat akun untuk membuat atau mengekspor palet.

### 2.1 Keputusan bersama keluarga produk

Keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Paletheia:

1. **Alamat produk.** Keluarga produk memakai satu domain halaman pusat dengan subdomain untuk tiap produk. Paletheia berada pada subdomainnya sendiri di bawah domain pusat tersebut. Nama dan domain halaman pusat belum diputuskan.
2. **Bahasa.** Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser. Alamat bahasa memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. **Bentuk halaman.** Paletheia langsung membuka alat kerja. Penjelasan produk, contoh, privasi, hak pakai hasil, dan pertanyaan umum berada di bawah alat, bukan menghalangi pengguna sebelum bekerja.
4. **Lisensi kode.** Kode Paletheia memakai lisensi AGPL-3.0.
5. **Hak pakai hasil.** Palet dan keluaran lain yang dibuat pengguna bebas dipakai untuk keperluan komersial tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya; Paletheia tidak memberi hak atas aset tersebut.
6. **Analitik.** Analitik hanya berupa hitungan agregat tanpa cookie. Data yang boleh dicatat adalah kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi palet atau hasil pengguna lain, nama berkas, gambar, teks pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati.
7. **Format token.** DTCG JSON adalah sumber utama token bersama keluarga produk, dipatok pada spesifikasi stabil DTCG 2025.10. Ekspor token Paletheia menyediakan DTCG JSON 2025.10, CSS variables, dan Tailwind v4.
8. **Praximorph V1.** Praximorph V1 menghasilkan design system dengan aturan lokal saja. AI adalah pemakai hasil Praximorph, bukan layanan yang dipanggil Paletheia atau Praximorph untuk menghasilkan token pada V1. Paletheia menyediakan token dalam format yang siap dikonsumsi Praximorph; keberadaan Praximorph bukan syarat rilis Paletheia (lihat 16.2).
9. **Kerangka bersama.** Semua produk keluarga berada dalam satu monorepo dengan struktur bersama dan karakter tiap produk sendiri. Stack: SvelteKit 3, Svelte 5, TypeScript strict, Vite, adapter-static, tanpa server dan tanpa basis data. Tema terang/gelap mengikuti perangkat dengan pilihan manual yang disimpan. Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide di-self-host. Deploy di Vercel, satu proyek per subdomain. Setiap rilis melewati gerbang kualitas penuh: pemeriksaan tipe, lint, tes, build, dan pemeriksaan visual menyeluruh.

Dokumen ini tidak menyatakan ukuran pasar, posisi pesaing, ketersediaan domain, atau status merek Paletheia. Nama dan domain halaman pusat, ketersediaan subdomain, serta status merek tetap memerlukan pemeriksaan tersendiri sebelum alamat produk dikunci.

## 3. Masalah yang ingin diselesaikan

Membuat palet warna yang terlihat baik belum tentu menghasilkan palet yang siap dipakai. Pengguna sering menghadapi masalah berikut:

- Warna yang dipilih satu per satu terlihat bagus sebagai contoh kecil, tetapi tidak harmonis ketika dipakai bersama.
- Pengguna kesulitan membuat variasi terang dan gelap yang tetap terasa berasal dari warna yang sama.
- Palet yang menarik dapat gagal memenuhi kebutuhan kontras teks dan elemen antarmuka.
- Warna yang berbeda bagi pengguna umum dapat terlihat terlalu mirip bagi pengguna dengan perbedaan penglihatan warna.
- Hasil akhir harus disalin manual ke CSS, Tailwind v4, token DTCG, atau dokumen lain. Proses ini lambat dan rawan salah ketik.
- Alat acak sering mengganti seluruh palet, termasuk warna yang sudah disukai pengguna.
- Pengguna yang menemukan warna dari gambar harus mengambil sampel warna secara manual dan kemudian menyusunnya menjadi palet yang seimbang.
- Palet sulit dibagikan secara persis kepada orang lain atau kepada AI apabila hanya dikirim sebagai tangkapan layar.

Paletheia menyelesaikan masalah tersebut dalam satu alur: buat, kunci yang sudah tepat, uji, lalu ekspor.

## 4. Target pengguna

### 4.1 Pengguna utama

1. **Pengembang web dan aplikasi independen**  
   Membutuhkan palet yang dapat langsung diubah menjadi CSS variables, token, atau konfigurasi Tailwind.

2. **Desainer UI/UX dan desainer visual**  
   Membutuhkan eksplorasi harmoni, skala warna, pemeriksaan kontras, dan ekspor visual untuk presentasi atau dokumentasi.

3. **Pembuat website, aplikasi, dan game dengan bantuan AI**  
   Membutuhkan palet dalam format terstruktur yang dapat diberikan kepada AI atau dimasukkan ke Praximorph tanpa penafsiran ulang dari gambar.

4. **Pembuat konten dan pemilik usaha kecil**  
   Membutuhkan palet yang konsisten untuk media sosial, materi promosi, dan identitas visual sederhana tanpa mempelajari teori warna secara mendalam.

### 4.2 Pengguna sekunder

- Mahasiswa dan pelajar yang mempelajari teori warna.
- Pengembang game yang membutuhkan warna antarmuka, HUD, dan elemen visual yang tetap terbaca.
- Pengguna yang memeriksa aksesibilitas warna pada desain yang sudah ada.

### 4.3 Kebutuhan bersama

Semua kelompok pengguna membutuhkan hasil yang:

- dapat dibuat dengan cepat;
- dapat disunting tanpa kehilangan warna yang sudah dipilih;
- memiliki informasi kontras yang jujur;
- dapat disalin dalam format teknis yang umum;
- dapat dibagikan sebagai tautan;
- tidak mengharuskan akun atau unggahan berkas ke server.

## 5. Tujuan dan non-tujuan

### 5.1 Tujuan V1

1. Pengguna dapat membuat palet yang layak pakai dalam satu sesi singkat.
2. Pengguna dapat mengendalikan hasil acak dengan mengunci warna tertentu.
3. Pengguna dapat menilai hubungan antarwarna melalui harmoni, skala terang-gelap, kontras WCAG, dan simulasi perbedaan penglihatan warna.
4. Pengguna dapat menyalin warna dalam format HEX, RGB, HSL, dan OKLCH.
5. Pengguna dapat mengekspor palet sebagai DTCG JSON, CSS variables, Tailwind v4, SVG, dan PNG.
6. Pengguna dapat membagikan state palet melalui tautan state URL saja, tanpa tautan pendek berbasis server.
7. Pengguna dapat mengekstrak warna dominan dari gambar lokal tanpa mengunggah gambar ke server.
8. Pengguna dapat mengimpor palet dari daftar HEX, DTCG JSON, dan CSS variables.
9. Paletheia dapat dihubungkan dari halaman pusat dan menyediakan keluaran token DTCG 2025.10 yang siap dikonsumsi Praximorph.
10. Antarmuka mempunyai mode terang dan gelap yang mengikuti perangkat dengan pilihan manual yang disimpan, dan membuka satu palet kurasi tetap yang sama sebagai palet awal.

### 5.2 Non-tujuan V1

Paletheia V1 tidak bertujuan menjadi:

- aplikasi desain grafis lengkap;
- editor gambar;
- perpustakaan komunitas palet;
- layanan penyimpanan palet berbasis akun;
- marketplace palet atau aset desain;
- alat audit aksesibilitas menyeluruh untuk website;
- pengganti pengujian dengan pengguna nyata;
- generator identitas merek lengkap;
- alat kolaborasi real-time;
- layanan API publik.

## 6. Prinsip produk

### 6.1 Langsung bekerja

Alat utama harus dapat digunakan segera setelah halaman dimuat. Pengguna tidak boleh dipaksa melewati pendaftaran, tur panjang, atau formulir sebelum melihat palet pertama.

### 6.2 Pengguna memegang kendali

Hasil acak adalah bahan eksplorasi, bukan keputusan yang memaksa. Warna dapat dikunci, diganti, diurutkan, dan disunting secara manual.

### 6.3 Jujur soal aksesibilitas

Paletheia menampilkan rasio kontras dan status WCAG berdasarkan pasangan warna yang dipilih. Produk tidak boleh mengklaim seluruh desain pengguna pasti aksesibel hanya karena satu pasangan warna lulus.

### 6.4 Lokal dan privat

Gambar dan palet pengguna diproses di perangkat pengguna pada V1. Analitik hanya mencatat hitungan agregat tanpa cookie sesuai keputusan bersama dan tidak mencatat isi hasil pengguna. Jika di masa depan ada fitur server, perubahan itu harus dijelaskan secara eksplisit sebelum pengguna menggunakannya.

### 6.5 Keluaran siap pakai

Setiap ekspor harus dapat langsung ditempel atau diunduh dan digunakan. Nama token harus stabil, terbaca, dan tidak berubah secara acak setiap ekspor.

### 6.6 Setara dalam keluarga produk

Paletheia berdiri sebagai produk sendiri, bukan fitur bawahan Valchora. Halaman pusat menghubungkan produk-produk yang setara. Identitas visual Paletheia dapat berbagi prinsip keluarga produk, tetapi bentuknya harus lahir dari materi warna dan kebutuhan palette generator.

### 6.7 Tidak mengarang kepastian

Simulasi buta warna, ekstraksi warna, dan rekomendasi harmoni adalah bantuan pengambilan keputusan. Antarmuka harus menghindari bahasa yang menyatakan hasil tersebut sebagai kebenaran mutlak. Antarmuka Paletheia V1 mempunyai mode terang dan gelap, diputuskan Naufal pada 19 Desember 2026, mengikuti pengaturan perangkat dengan pilihan manual. Area palet tetap bersih dan netral di kedua mode agar warna dinilai tanpa gangguan.

## 7. User story

### 7.1 Membuat palet dari warna dasar

Sebagai pengembang, saya ingin memasukkan satu warna merek dan memilih harmoni agar saya memperoleh palet awal yang berhubungan secara visual.

### 7.2 Mengacak tanpa kehilangan warna favorit

Sebagai desainer, saya ingin mengunci dua warna dan mengacak warna lain agar eksplorasi tidak menghapus keputusan yang sudah saya sukai.

### 7.3 Membuat skala warna

Sebagai desainer UI, saya ingin membuat skala terang-gelap dari setiap warna agar saya memiliki pilihan untuk latar, batas, teks, dan keadaan interaktif.

### 7.4 Memeriksa kontras

Sebagai pengembang, saya ingin membandingkan setiap warna teks dengan warna latar agar saya tahu pasangan mana yang memenuhi WCAG AA atau AAA.

### 7.5 Memeriksa perbedaan penglihatan warna

Sebagai desainer, saya ingin melihat simulasi protanopia, deuteranopia, tritanopia, dan akromatopsia agar saya dapat menemukan warna yang menjadi terlalu mirip.

### 7.6 Mengambil warna dari gambar

Sebagai pembuat konten, saya ingin memilih gambar dari perangkat saya dan memperoleh warna dominannya agar palet saya mengikuti suasana gambar tersebut.

### 7.7 Menyalin dan mengekspor

Sebagai pengembang, saya ingin menyalin HEX atau mengekspor DTCG JSON dan CSS variables agar palet dapat langsung masuk ke proyek saya.

### 7.8 Membagikan palet

Sebagai pengguna, saya ingin menyalin tautan palet agar orang lain membuka susunan warna yang sama persis.

### 7.9 Memberikan palet kepada AI atau Praximorph

Sebagai pembuat produk dengan bantuan AI, saya ingin mengekspor token warna terstruktur agar AI tidak perlu menebak warna dari tangkapan layar.

## 8. Ruang lingkup MVP

### 8.1 Termasuk dalam MVP

- Pembuatan palet 3 sampai 8 warna, bawaan 5 warna, dibuka dari satu palet kurasi tetap yang sama.
- Nama token bawaan berupa peran semantik (pemetaan pada 9.11).
- Mode terang dan gelap mengikuti perangkat dengan pilihan manual yang disimpan.
- Impor palet dari daftar HEX, DTCG JSON 2025.10, dan CSS variables.
- Input warna dasar melalui pemilih warna dan nilai HEX.
- Harmoni analog, komplementer, split-complementary, triadik, tetradik, persegi, monokromatik, dan shades (8 harmoni; Persegi ditambah Naufal 26 Desember 2026).
- Acak palet dengan pengendalian warna terkunci.
- Kunci dan buka kunci setiap warna.
- Sunting warna individual.
- Tambah, hapus, dan urutkan warna.
- Skala terang-gelap 11 tingkat (50–950) untuk setiap warna, termasuk ekspor skalanya.
- Matriks atau pemeriksa pasangan kontras WCAG.
- Simulasi perbedaan penglihatan warna.
- Ekstraksi warna dominan dari satu gambar lokal.
- Salin HEX, RGB, HSL, dan OKLCH.
- Ekspor CSS variables.
- Ekspor Tailwind v4.
- Ekspor DTCG JSON sebagai token sumber utama.
- Ekspor lembar palet SVG dan PNG.
- Tautan berbagi yang memuat state palet.
- Antarmuka responsif dan dapat dioperasikan dengan keyboard.
- Tautan kembali ke halaman pusat dan tautan ke produk keluarga lain yang relevan.

### 8.2 Batas MVP

- Ekstraksi gambar hanya untuk satu gambar dalam satu waktu.
- Tidak ada akun, sinkronisasi, komentar, atau riwayat server.
- Tidak ada galeri publik dan penilaian komunitas.
- Tidak ada rekomendasi berbasis AI generatif.
- Tidak ada jaminan bahwa palet hasil acak selalu memenuhi kontras tertentu. Pengguna diberi alat untuk memeriksa dan memperbaikinya.
- Token bersama memakai DTCG JSON sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4. Pemetaan field Paletheia ke DTCG dipatok pada spesifikasi stabil 2025.10 (9.15) dan dibuktikan dengan validator serta uji bolak-balik ekspor–impor Paletheia sendiri, tanpa menunggu Praximorph ada.

## 9. Fitur rinci

### 9.1 Kanvas palet

Kanvas palet adalah area kerja utama. Setiap warna ditampilkan sebagai bidang warna dengan informasi berikut:

- nilai HEX;
- nama peran atau nama token yang dapat disunting;
- tombol kunci;
- tombol salin;
- tombol sunting;
- tindakan tambah, hapus, dan pindahkan urutan;
- indikator apabila warna terlalu dekat dengan warna lain dalam palet.

Pengguna dapat memilih jumlah warna dari 3 sampai 8, dengan bawaan 5, diputuskan Naufal pada 19 Desember 2026. Mengurangi jumlah warna tidak boleh menghapus warna terkunci tanpa peringatan. Menambah warna harus menghasilkan warna baru yang mempertimbangkan harmoni aktif dan warna yang sudah ada.

Urutan warna adalah bagian dari state. Urutan ini dipertahankan dalam tautan berbagi dan ekspor.

### 9.2 Warna dasar

Pengguna dapat menentukan warna dasar melalui:

- pemilih warna visual;
- input HEX 3 atau 6 digit;
- input RGB, HSL, atau OKLCH apabila panel sunting dibuka;
- memilih salah satu warna dalam palet sebagai warna dasar.

Nilai yang tidak valid tidak boleh merusak palet. Antarmuka menampilkan pesan kesalahan yang dekat dengan kolom input dan mempertahankan warna sebelumnya.

### 9.3 Harmoni warna

Mode harmoni MVP:

1. **Analog** — warna berdekatan pada roda warna.
2. **Komplementer** — warna dasar dan lawan hue-nya, dilengkapi variasi terang-gelap atau saturasi.
3. **Split-complementary** — warna dasar dan dua warna di sisi warna komplementer.
4. **Triadik** — tiga hue yang tersebar merata.
5. **Tetradik** — dua pasangan komplementer (persegi panjang pada roda warna).
6. **Persegi** — empat hue berjarak 90° merata; ditambah Naufal 26 Desember 2026 sebagai harmoni ke-8, berbeda dari tetradik.
7. **Monokromatik** — satu hue dengan variasi lightness dan chroma.
8. **Shades** — turunan gelap dan terang dari warna dasar.

Ketika jumlah warna lebih besar daripada jumlah hue utama dalam harmoni, warna tambahan dibuat sebagai variasi lightness/chroma yang tetap berhubungan dengan harmoni. Algoritma tidak boleh menghasilkan duplikat persis kecuali pengguna memasukkannya secara manual.

Pengguna dapat mengubah harmoni tanpa kehilangan warna terkunci. Warna yang tidak terkunci dihitung ulang dari warna dasar dan harmoni baru.

### 9.4 Acak terkendali

Tombol acak memiliki dua perilaku yang jelas:

- **Acak palet** mengganti warna yang tidak terkunci berdasarkan harmoni aktif.
- **Acak warna dasar** memilih warna dasar baru, lalu menghitung ulang warna yang tidak terkunci.

Apabila semua warna terkunci, tombol acak dinonaktifkan atau menampilkan penjelasan bahwa tidak ada warna yang dapat diganti.

Hasil acak harus menghindari:

- duplikat persis;
- warna yang hampir tidak dapat dibedakan dari warna lain, kecuali mode monokromatik atau shades memang membutuhkannya;
- seluruh palet berada pada tingkat lightness yang sama apabila harmoni membutuhkan variasi peran;
- nilai di luar gamut sRGB tanpa penyesuaian atau peringatan.

Pengguna dapat mengembalikan hasil sebelum acak terakhir melalui tombol urungkan selama sesi berjalan. Riwayat urungkan tidak perlu disimpan setelah halaman ditutup pada V1.

### 9.5 Kunci warna

Setiap warna dapat dikunci secara individual. Warna terkunci:

- tidak berubah saat palet diacak;
- tidak berubah saat harmoni diganti;
- tidak berubah saat warna dasar diganti;
- tetap dapat disunting manual oleh pengguna;
- tetap dapat dipindahkan urutannya;
- memerlukan konfirmasi sebelum dihapus.

Status kunci disimpan dalam tautan berbagi.

### 9.6 Sunting warna individual

Panel sunting warna menyediakan:

- pemilih warna;
- input HEX;
- input RGB;
- input HSL;
- input OKLCH;
- penggeser lightness dan chroma apabila memungkinkan;
- pratinjau warna sebelum dan sesudah;
- tombol terapkan dan batal.

Perubahan manual tidak otomatis mengubah warna lain. Jika pengguna ingin menghitung ulang palet dari warna tersebut, tersedia tindakan **Jadikan warna dasar**.

### 9.7 Skala terang-gelap

Setiap warna dapat dibuka menjadi skala terang-gelap 11 tingkat, 50 sampai 950, diputuskan Naufal pada 19 Desember 2026:

`50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950`

Warna asal ditempatkan pada tingkat terdekat atau ditandai secara khusus apabila tidak tepat berada pada salah satu tingkat. Skala dibuat dengan perubahan lightness yang teratur dan penyesuaian chroma agar warna tidak menjadi kusam atau keluar gamut secara tiba-tiba.

Pengguna dapat:

- menyalin satu tingkat warna;
- mengganti warna palet dengan satu tingkat skala;
- mengekspor seluruh skala dalam DTCG JSON, CSS variables, dan Tailwind v4;
- melihat nilai HEX setiap tingkat;
- melihat indikator kontras terhadap hitam dan putih.

Jumlah dan nama tingkat di atas final untuk V1. Ekspor skala memakai nama `<peran>-<tingkat>` pada CSS variables dan Tailwind v4 (misalnya `--color-primary-500`), dan grup `<peran>-scale` pada DTCG JSON (9.15), sementara token warna dasar `<peran>` tetap diekspor apa adanya.

### 9.8 Kontras WCAG

Paletheia menyediakan pemeriksa kontras untuk pasangan warna dalam palet.

Fitur yang dibutuhkan:

- pilihan warna teks dan warna latar;
- rasio kontras dengan dua angka desimal;
- status lulus atau gagal untuk:
  - teks normal AA, minimum 4.5:1;
  - teks besar AA, minimum 3:1;
  - teks normal AAA, minimum 7:1;
  - teks besar AAA, minimum 4.5:1;
  - komponen UI dan objek grafis, minimum 3:1;
- matriks semua pasangan warna dalam palet;
- pratinjau teks contoh pada pasangan terpilih;
- saran perbaikan berupa tingkat skala terdekat yang lulus, apabila tersedia.

Perhitungan kontras mengikuti definisi luminansi relatif WCAG 2.x. Antarmuka harus menyebut standar yang dipakai agar pengguna tidak mengira hasil tersebut adalah penilaian aksesibilitas menyeluruh.

### 9.9 Simulasi perbedaan penglihatan warna

Mode simulasi MVP:

- protanopia;
- deuteranopia;
- tritanopia;
- akromatopsia.

Simulasi diterapkan pada seluruh palet dan, apabila memungkinkan, pada pratinjau antarmuka sederhana. Pengguna dapat membandingkan tampilan asli dan hasil simulasi tanpa mengubah nilai warna asal.

Paletheia memberi peringatan apabila dua warna menjadi sangat mirip dalam salah satu simulasi. Peringatan bersifat bantuan dan tidak memblokir ekspor.

Nama kondisi harus disertai penjelasan singkat dalam bahasa yang mudah dipahami, misalnya “kesulitan membedakan merah dan hijau”, tanpa menyederhanakan kondisi medis secara berlebihan.

### 9.10 Ekstraksi warna dari gambar lokal

Ekstraksi warna dari gambar masuk V1, diputuskan Naufal pada 19 Desember 2026. Pengguna dapat memilih atau menjatuhkan satu gambar ke area ekstraksi. Gambar diproses lokal di browser dan tidak diunggah ke server.

Alur ekstraksi:

1. Pengguna memilih gambar.
2. Paletheia menampilkan pratinjau gambar.
3. Gambar diperkecil untuk analisis agar proses tetap cepat.
4. Sistem mengambil warna dominan dan warna aksen yang cukup berbeda.
5. Pengguna memilih jumlah warna hasil, 3 sampai 8.
6. Pengguna dapat menerapkan hasil sebagai palet baru atau mengganti hanya warna yang tidak terkunci.
7. Pengguna dapat memilih titik pada gambar untuk mengambil warna tertentu secara manual.

Format gambar yang didukung mengikuti kemampuan browser, minimal PNG, JPEG, dan WebP. Berkas yang tidak dapat dibaca menghasilkan pesan kesalahan yang jelas.

Ekstraksi harus menghindari hasil yang seluruhnya didominasi warna latar gambar apabila masih ada warna aksen yang berarti. Namun, hasil ekstraksi tetap merupakan usulan dan dapat disunting.

Gambar selalu diperkecil sebelum analisis dan prosesnya memberi umpan balik; tab browser tidak boleh berhenti merespons tanpa umpan balik. Angka batas ukuran berkas dan dimensi analisis adalah parameter implementasi yang ditetapkan dari pengujian kinerja pada perangkat nyata sebelum rilis, bukan keputusan produk yang terbuka.

### 9.11 Nama warna dan token

Setiap warna memiliki nama token bawaan berupa peran semantik, diputuskan Naufal pada 19 Desember 2026, misalnya:

- `primary`
- `secondary`
- `accent`
- `surface`
- `text`
- `muted`
- `success`
- `warning`
- `danger`

Daftar di atas adalah kolam peran; palet berisi paling banyak 8 warna, jadi tidak semua peran terpakai sekaligus. Pemetaan bawaan mengikuti urutan warna dalam palet:

| Jumlah warna | Peran bawaan menurut urutan |
|---|---|
| 3 | `primary`, `secondary`, `accent` |
| 4 | `primary`, `secondary`, `accent`, `surface` |
| 5 (bawaan) | `primary`, `secondary`, `accent`, `surface`, `text` |
| 6 | …ditambah `muted` |
| 7 | …ditambah `success` |
| 8 | …ditambah `warning` |

`danger` tidak terpasang otomatis karena palet maksimum 8 warna; pengguna dapat memasangnya dengan mengganti nama token mana pun. Peran di luar jumlah warna tidak diekspor sebagai token kosong. Menambah warna memberi warna baru peran berikutnya yang belum terpakai dalam urutan di atas; menghapus atau mengurutkan ulang warna tidak mengganti nama token warna lain. Nama hasil suntingan pengguna dipertahankan saat jumlah warna berubah.

Pengguna dapat mengubah nama token. Nama harus divalidasi agar aman dipakai dalam DTCG JSON, CSS variables, dan Tailwind v4. Spasi diubah atau ditolak dengan penjelasan. Nama duplikat tidak boleh diekspor tanpa peringatan karena dapat menimpa token lain.

Penamaan otomatis berdasarkan peran warna adalah usulan. Paletheia tidak boleh mengklaim mengetahui fungsi semantik warna hanya dari nilai warnanya.

### 9.12 Salin warna

Setiap warna dapat disalin dalam format:

- HEX, contoh `#2563EB`;
- RGB, contoh `rgb(37 99 235)`;
- HSL, contoh `hsl(221 83% 53%)`;
- OKLCH, contoh `oklch(0.546 0.215 262.9)`.

Format RGB, HSL, dan OKLCH memakai sintaks CSS modern dengan pemisah spasi, konsisten di seluruh produk dan dokumentasi ekspor.

Setelah menyalin, antarmuka menampilkan konfirmasi singkat yang dapat dibaca teknologi bantu.

### 9.13 Ekspor CSS variables

Ekspor CSS variables minimal menghasilkan:

```css
:root {
  --color-primary: #2563eb;
  --color-secondary: #f59e0b;
  --color-accent: #10b981;
}
```

Pilihan ekspor:

- hanya warna palet;
- palet beserta skala terang-gelap;
- format HEX atau OKLCH;
- awalan nama variabel yang dapat diubah.

Pengguna dapat menyalin hasil atau mengunduhnya sebagai berkas `.css`.

### 9.14 Ekspor Tailwind v4

Paletheia mengekspor variabel tema Tailwind v4 yang dapat disalin ke berkas CSS proyek pengguna. Antarmuka harus menyebut Tailwind v4 secara eksplisit agar pengguna tidak mengira hasilnya adalah konfigurasi Tailwind v3.

Ekspor dapat mencakup warna dasar saja atau beserta skala 50 sampai 950. Nilai warna berasal dari token DTCG yang sama dengan ekspor lain, sehingga nama dan nilai warna tidak berbeda antarformat.

### 9.15 Ekspor DTCG JSON

DTCG JSON adalah sumber utama token bersama keluarga produk dan format pertukaran Paletheia dengan Praximorph, dipatok pada spesifikasi stabil DTCG 2025.10. Pada versi itu `$value` token warna adalah objek — bukan string hex bentuk draf lama — berisi `colorSpace`, `components`, `alpha` opsional, dan `hex` 6 digit opsional sebagai fallback. Paletheia menulis `colorSpace: "srgb"` dengan komponen 0–1 dan selalu menyertakan `hex` fallback agar alat yang hanya membaca hex tetap dapat memakai tokennya.

Ekspor memuat token warna dasar di bawah grup `color` dengan nama peran semantiknya. Apabila pilihan ekspor skala diaktifkan, skala tiap warna ditulis sebagai grup saudara `<peran>-scale` berisi token `50` sampai `950`, sehingga token dasar dan skalanya tidak saling menimpa. Metadata khusus Paletheia yang tidak termasuk token desain, seperti status kunci, urutan, warna dasar, dan harmoni aktif, tidak dicampur ke dalam token; metadata itu hidup di state URL, dan apabila perlu disertakan dalam berkas, ditempatkan di `$extensions` agar tidak mengubah arti token DTCG dan tidak menjadi syarat bagi pemakai token.

Contoh bentuk dasarnya (skala dipersingkat, hanya dua tingkat ditampilkan):

```json
{
  "color": {
    "primary": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.1451, 0.3882, 0.9216],
        "hex": "#2563eb"
      }
    },
    "primary-scale": {
      "50": {
        "$type": "color",
        "$value": {
          "colorSpace": "srgb",
          "components": [0.9333, 0.9529, 1],
          "hex": "#eef3ff"
        }
      },
      "950": {
        "$type": "color",
        "$value": {
          "colorSpace": "srgb",
          "components": [0.0667, 0.1137, 0.298],
          "hex": "#111d4c"
        }
      }
    },
    "secondary": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.9608, 0.6196, 0.0431],
        "hex": "#f59e0b"
      }
    }
  }
}
```

Kebenaran ekspor dibuktikan di sisi Paletheia: berkas harus lulus validator DTCG 2025.10 dan uji bolak-balik ekspor–impor Paletheia sendiri tanpa kehilangan nama token, nilai warna, dan skala. Praximorph mengonsumsi format yang sama ketika tersedia; rilis Paletheia tidak menunggu Praximorph. Perubahan pemetaan yang merusak kompatibilitas harus dicatat sebagai perubahan versi format pertukaran, bukan mengubah arti token lama secara diam-diam.

Pengguna dapat menyalin DTCG JSON atau mengunduhnya sebagai berkas `.json`.

### 9.16 Ekspor SVG dan PNG

Lembar palet visual dapat diekspor sebagai SVG dan PNG. Isi minimal:

- bidang setiap warna;
- nama token;
- nilai HEX;
- nama Paletheia sebagai penanda sumber yang tidak mengganggu isi.

Pengguna dapat memilih orientasi mendatar atau tegak apabila implementasinya layak dalam MVP. SVG harus tetap berupa vektor untuk bidang dan teks. PNG harus cukup tajam untuk dibagikan dan dimasukkan ke dokumen.

Ekspor visual tidak menggantikan ekspor token karena warna dalam gambar tidak cukup terstruktur untuk pengembangan.

### 9.17 Tautan berbagi state

Tombol bagikan menghasilkan tautan yang memuat:

- warna palet;
- urutan warna;
- nama token;
- status kunci;
- harmoni aktif;
- warna dasar;
- bahasa antarmuka apabila relevan.

State disimpan dalam URL, diutamakan pada fragment agar tidak dikirim ke server sebagai bagian dari permintaan halaman. Format state diberi versi agar tautan lama tetap dapat dibaca atau ditolak dengan pesan yang jelas.

Berbagi memakai state URL saja tanpa tautan pendek berbasis server, diputuskan Naufal pada 19 Desember 2026. Tautan tidak memuat gambar hasil ekstraksi. Apabila palet berasal dari gambar, yang dibagikan hanya warna hasil ekstraksi.

Pengguna harus diberi tahu bahwa siapa pun yang memiliki tautan dapat melihat palet tersebut.

### 9.18 Impor palet

Impor masuk V1, diputuskan Naufal pada 19 Desember 2026. Pengguna dapat mengimpor:

- daftar HEX yang dipisahkan koma, spasi, atau baris baru;
- DTCG JSON 2025.10 dari Paletheia, Praximorph, atau alat lain yang mengikuti spesifikasi yang sama;
- CSS variables sederhana.

Aturan impor:

- Pratinjau dan kesalahan ditunjukkan sebelum palet saat ini diganti; palet saat ini tidak berubah sampai pengguna menerapkan hasil impor.
- Hasil impor harus berisi 3 sampai 8 warna. Kurang dari 3 warna ditolak dengan penjelasan; lebih dari 8 warna tidak diterapkan otomatis — pengguna memilih paling banyak 8 warna dari pratinjau.
- Token skala (`<peran>-scale` pada DTCG, `--color-<peran>-<tingkat>` pada CSS variables) dikenali sebagai skala warna peran tersebut, bukan dihitung sebagai warna palet tersendiri, dan dipertahankan untuk ekspor berikutnya.
- Nama token dari berkas dipertahankan; nama duplikat atau tidak aman ditandai di pratinjau dan harus diperbaiki sebelum diterapkan.
- Nilai yang tidak valid dilaporkan per baris atau per token tanpa membatalkan nilai lain yang valid di pratinjau.
- Berkas hasil ekspor Paletheia sendiri harus dapat diimpor kembali tanpa kehilangan nama token, nilai warna, dan skala (uji bolak-balik).

## 10. Alur UX

### 10.1 Alur utama

1. Pengguna membuka Paletheia dari halaman pusat, tautan langsung, atau hasil pencarian.
2. Palet awal langsung terlihat dan dapat disunting.
3. Pengguna memilih warna dasar atau menekan acak.
4. Pengguna memilih harmoni dan jumlah warna.
5. Pengguna mengunci warna yang disukai dan mengacak ulang warna lain.
6. Pengguna menyunting warna, memeriksa skala, kontras, dan simulasi penglihatan warna.
7. Pengguna menyalin warna, mengekspor berkas, atau menyalin tautan berbagi.

Tidak ada langkah wajib sebelum palet pertama terlihat.

### 10.2 Alat langsung terbuka

Paletheia langsung membuka alat kerja pada subdomain produknya. Alamat bahasa Indonesia memakai `/id/` dan bahasa Inggris memakai `/en/`; bahasa awal mengikuti bahasa browser, lalu pengguna dapat menggantinya.

Penjelasan produk berada di bawah alat. Bagian tersebut memuat cara kerja, contoh hasil, pemrosesan lokal, analitik agregat tanpa cookie, hak pakai hasil, lisensi kode AGPL-3.0, hubungan dengan keluarga produk, dan pertanyaan umum. Penjelasan tidak boleh menghalangi pengguna yang datang untuk langsung bekerja, dan contoh palet di bagian penjelasan dapat dibuka kembali di alat apabila implementasinya layak.

### 10.3 Tata letak desktop

Usulan tata letak desktop:

- bilah atas berisi identitas Paletheia, tautan halaman pusat, pilihan bahasa, dan tindakan bagikan;
- area utama menampilkan palet sebagai bidang warna besar;
- panel kendali berisi harmoni, jumlah warna, acak, dan ekstraksi gambar;
- panel bawah atau panel samping berisi skala, kontras, simulasi, dan ekspor;
- tindakan ekspor mudah ditemukan tanpa menutupi palet.

Palet adalah materi utama halaman. Warna antarmuka tidak boleh bersaing dengan warna yang sedang dinilai pengguna.

### 10.4 Tata letak ponsel

Pada layar sempit:

- palet ditampilkan sebagai daftar atau kolom warna yang tetap mudah disentuh;
- tindakan utama acak, kunci, salin, dan ekspor berada dalam jangkauan ibu jari;
- panel harmoni, kontras, simulasi, dan ekspor dibuka sebagai bagian yang dapat dilipat atau lembar bawah;
- matriks kontras dapat digulir mendatar atau diubah menjadi daftar pasangan;
- pengguna tidak kehilangan state saat berpindah panel.

### 10.5 Keadaan kosong dan kesalahan

- Palet awal selalu tersedia, sehingga alat tidak mulai dari keadaan kosong.
- Input warna tidak valid mempertahankan warna lama.
- Gambar tidak valid tidak menghapus palet saat ini.
- Kegagalan menyalin ke clipboard menyediakan teks yang dapat dipilih dan disalin manual.
- Tautan state yang rusak membuka palet awal dan menampilkan penjelasan bahwa tautan tidak dapat dibaca.

## 11. Input, output, dan ekspor

### 11.1 Input

| Input | Bentuk | Catatan |
|---|---|---|
| Warna dasar | Pemilih warna, HEX, RGB, HSL, OKLCH | Divalidasi sebelum diterapkan |
| Harmoni | Pilihan mode | Menghitung ulang warna tidak terkunci |
| Jumlah warna | 3 sampai 8 | Warna terkunci dilindungi |
| Gambar | PNG, JPEG, WebP sesuai dukungan browser | Diproses lokal |
| Impor palet | HEX, DTCG JSON, CSS variables | Pratinjau sebelum diterapkan |
| Tautan state | URL berversi | Dibaca saat halaman dibuka |

### 11.2 Output

| Output | Bentuk | Kegunaan |
|---|---|---|
| Warna tunggal | HEX, RGB, HSL, OKLCH | Salin cepat |
| CSS variables | Teks atau berkas `.css` | Website dan aplikasi web |
| Tailwind v4 | Variabel tema CSS | Proyek Tailwind v4 |
| DTCG JSON | Teks atau berkas `.json` | Sumber token utama untuk alat lain, AI, dan Praximorph |
| Lembar palet | SVG dan PNG | Presentasi dan dokumentasi |
| Tautan berbagi | URL | Membuka state yang sama |

### 11.3 Konsistensi output

Nilai warna yang ditampilkan, disalin, dan diekspor harus berasal dari sumber state yang sama. Perbedaan pembulatan antara HEX, RGB, HSL, dan OKLCH harus dijelaskan apabila pengguna membandingkan hasil konversi bolak-balik.

## 12. Aturan kualitas dan validasi

### 12.1 Validasi warna

- HEX menerima 3 dan 6 digit, dengan atau tanpa tanda `#` pada input.
- RGB berada dalam rentang 0 sampai 255.
- HSL memakai hue 0 sampai 360 serta saturation dan lightness 0 sampai 100 persen.
- OKLCH divalidasi terhadap rentang lightness, chroma, dan hue yang masuk akal.
- Warna OKLCH di luar gamut sRGB harus dipetakan ke warna yang dapat ditampilkan dan diberi tanda apabila hasil tampil berbeda dari nilai asal.

### 12.2 Kualitas palet

Sistem harus memeriksa:

- duplikat persis;
- pasangan warna yang sangat mirip;
- nama token duplikat;
- pasangan teks/latar yang gagal kontras;
- warna yang menjadi mirip dalam simulasi perbedaan penglihatan warna.

Peringatan tidak memblokir ekspor, kecuali nama token duplikat atau format ekspor yang benar-benar tidak valid.

### 12.3 Kualitas skala

Skala terang-gelap harus:

- bergerak monoton dari terang ke gelap;
- mempertahankan hue secara visual sejauh gamut memungkinkan;
- tidak menghasilkan lompatan lightness yang tidak teratur;
- tetap dapat dibedakan antar tingkat yang berurutan;
- menghasilkan nilai sRGB yang valid untuk ekspor HEX.

### 12.4 Kualitas ekstraksi gambar

Ekstraksi gambar harus:

- mengabaikan piksel transparan atau menanganinya secara eksplisit;
- memperkecil gambar sebelum analisis;
- mengelompokkan warna yang mirip;
- memilih warna yang cukup berbeda satu sama lain;
- tidak membekukan antarmuka pada gambar besar;
- memberi tahu pengguna apabila gambar terlalu kecil, rusak, atau tidak didukung.

### 12.5 Kualitas ekspor

- CSS yang dihasilkan harus valid secara sintaks.
- DTCG JSON harus valid menurut spesifikasi stabil DTCG 2025.10 (`$value` objek), lulus validator versi itu, dan dapat diimpor kembali oleh Paletheia tanpa kehilangan nama token, nilai warna, dan skala — bentuk yang sama yang siap dikonsumsi Praximorph.
- SVG harus dapat dibuka sebagai berkas mandiri.
- PNG harus memuat seluruh warna dan label tanpa terpotong.
- Nama berkas ekspor harus jelas, misalnya `paletheia-palette.json`.
- Ekspor tidak boleh menyertakan data gambar asal.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas antarmuka

Paletheia sendiri harus dapat digunakan oleh pengguna dengan kebutuhan aksesibilitas yang berbeda.

Kebutuhan minimum:

- seluruh tindakan utama dapat dicapai dan dijalankan dengan keyboard;
- fokus keyboard terlihat jelas;
- urutan fokus mengikuti urutan visual dan logika tugas;
- tombol ikon memiliki label teks yang dapat dibaca teknologi bantu;
- status kunci tidak hanya ditunjukkan oleh warna atau ikon tanpa label;
- hasil salin, kesalahan input, dan perubahan palet diumumkan secara sopan kepada teknologi bantu;
- teks antarmuka memenuhi kontras WCAG AA;
- target sentuh cukup besar pada ponsel;
- animasi menghormati pengaturan pengurangan gerak;
- pengguna dapat mengurutkan warna tanpa menyeret, misalnya dengan tombol pindah kiri/kanan atau atas/bawah.

### 13.2 Informasi warna tidak hanya visual

Setiap warna harus memiliki nilai teks HEX dan nama token. Pengguna tidak boleh dipaksa membedakan warna hanya dari bidang warnanya.

### 13.3 Responsif

Antarmuka harus bekerja pada lebar ponsel, tablet, dan desktop. Pengujian visual minimum dilakukan pada lebar sekitar 360 piksel, 390 piksel, 768 piksel, dan desktop lebar.

Tidak boleh ada teks penting yang terpotong, tombol yang tumpang tindih, atau panel yang membuat tindakan utama tidak dapat dicapai.

## 14. Privasi dan keamanan

### 14.1 Privasi dan analitik

- Tidak ada akun.
- Gambar tidak diunggah ke server.
- Palet tidak disimpan di server.
- Tautan berbagi memuat state palet dalam URL.
- Tidak ada pelacakan iklan.
- Analitik hanya berupa hitungan agregat tanpa cookie: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Analitik tidak mencatat isi palet atau hasil pengguna lain, nama berkas, gambar, teks pengguna, alamat IP tersimpan, atau sidik jari browser.
- Sinyal Do Not Track dihormati; apabila sinyal tersebut aktif, peristiwa analitik tidak dikirim.
- Penjelasan di bawah alat menyebut data analitik yang dicatat dan yang tidak dicatat dengan bahasa yang mudah diperiksa pengguna.

### 14.2 Keamanan

- Input warna, nama token, JSON impor, dan state URL harus divalidasi sebelum dipakai.
- Nama token dan teks impor tidak boleh disisipkan ke DOM sebagai HTML mentah.
- Berkas gambar hanya dibaca sebagai gambar dan tidak dijalankan sebagai kode.
- Ekspor SVG harus menghindari skrip dan referensi eksternal.
- Header keamanan mengikuti praktik situs statis keluarga produk, termasuk Content Security Policy yang ketat apabila kompatibel dengan fitur.
- Tautan berbagi tidak boleh memuat data pribadi selain state palet yang memang dibuat pengguna.

### 14.3 Lisensi kode dan kepemilikan hasil

Kode Paletheia memakai lisensi AGPL-3.0. Lisensi tersebut mengatur kode alatnya, bukan palet yang dibuat pengguna.

Pengguna bebas memakai palet dan keluaran lain hasil Paletheia untuk keperluan pribadi dan komersial tanpa atribusi. Aset yang diunggah pengguna, termasuk gambar sumber ekstraksi warna, dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya. Paletheia harus menyatakan batas ini di bawah alat dan pada konteks ekspor yang relevan.

## 15. Arahan teknis

Kerangka bersama keluarga produk pada bagian ini final, diputuskan Naufal pada 19 Desember 2026. Yang masih dipilih saat implementasi hanyalah rincian di dalam kerangka itu, misalnya pustaka warna.

### 15.1 Bentuk aplikasi

Paletheia adalah aplikasi web statis yang berjalan di browser, tanpa server dan tanpa basis data. Ia dibangun dalam monorepo keluarga produk dengan struktur bersama dan karakter produknya sendiri, memakai SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static. Deploy di Vercel, satu proyek untuk subdomain Paletheia. Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide di-self-host, tidak dimuat dari layanan pihak ketiga. Tema terang/gelap mengikuti perangkat dengan pilihan manual yang disimpan. Setiap rilis melewati gerbang kualitas penuh: pemeriksaan tipe, lint, tes, build, dan pemeriksaan visual menyeluruh.

### 15.2 Mesin warna

Mesin warna harus menangani:

- konversi HEX, RGB, HSL, dan OKLCH;
- perhitungan harmoni;
- pembuatan skala;
- luminansi relatif dan rasio kontras WCAG;
- simulasi perbedaan penglihatan warna;
- pemetaan gamut ke sRGB;
- pengelompokan warna hasil ekstraksi gambar.

Penggunaan pustaka warna yang sudah teruji lebih diutamakan daripada menulis seluruh matematika warna sendiri, selama lisensi dan ukuran bundelnya sesuai. Pemilihan pustaka dicatat saat implementasi; pilihan itu tidak mengubah perilaku produk yang ditetapkan PRD ini.

### 15.3 State dan tautan

State palet disimpan dalam model data berversi. Token warna diekspor sebagai DTCG JSON sebagai sumber utama, lalu CSS variables dan Tailwind v4 diturunkan dari token yang sama. Model state yang sama dipakai untuk:

- tampilan;
- tautan berbagi;
- ekspor DTCG JSON;
- impor;
- ekspor token DTCG 2025.10 yang siap dikonsumsi Praximorph.

State URL harus cukup ringkas untuk dibagikan dan tetap dapat dibaca apabila format berubah pada versi berikutnya.

### 15.4 Kinerja

- Palet awal harus tampil tanpa menunggu layanan eksternal.
- Ekstraksi gambar besar dilakukan setelah gambar diperkecil.
- Proses berat dapat dipindahkan ke Web Worker apabila pengujian menunjukkan antarmuka tersendat.
- Ekspor PNG dan SVG dibuat lokal.
- Font dan aset penting tidak boleh membuat alat terasa lambat pada koneksi dan perangkat kelas bawah.

Target angka kinerja final ditetapkan setelah prototipe diukur pada perangkat nyata. PRD ini tidak mengarang baseline kinerja.

### 15.5 Pengujian teknis

Pengujian minimum:

- unit test konversi warna;
- unit test harmoni dan penguncian warna;
- unit test skala terang-gelap;
- unit test rasio kontras;
- unit test serialisasi dan pembacaan state URL;
- unit test ekspor DTCG JSON 2025.10 (termasuk bentuk objek `$value` dan grup skala), CSS variables, dan Tailwind v4;
- uji validasi berkas DTCG hasil ekspor terhadap validator DTCG 2025.10 dan uji bolak-balik ekspor–impor (HEX, DTCG JSON, CSS variables);
- pengujian ekstraksi gambar dengan gambar contoh yang dibuat khusus;
- pengujian keyboard dan teknologi bantu;
- pemeriksaan visual pada lebar ponsel, tablet, dan desktop;
- pengujian tautan lama setelah perubahan format state.

## 16. Integrasi halaman pusat dan Praximorph

### 16.1 Halaman pusat

Halaman pusat keluarga produk menampilkan Paletheia sebagai produk yang setara dengan produk lain. Kartu atau tautan Paletheia minimal memuat:

- nama produk;
- penjelasan satu kalimat;
- contoh visual palet;
- tautan membuka Paletheia.

Paletheia menyediakan tautan kembali ke halaman pusat dan, apabila relevan, tautan ke produk lain seperti Gradfold, Diffusora, Glyphvox, dan Praximorph. Tautan antarproduk tidak boleh mengganggu area kerja utama.

Paletheia berada pada subdomainnya sendiri di bawah satu domain halaman pusat. Nama dan domain halaman pusat belum diputuskan, sehingga PRD ini belum mengunci alamat lengkapnya. Alamat bahasa Paletheia memakai `/id/` dan `/en/` pada subdomain tersebut.

### 16.2 Praximorph

Praximorph adalah design system generator untuk AI dalam pembuatan website, aplikasi mobile, dan game. Pada V1 Praximorph bekerja dengan aturan lokal saja; AI menerapkan hasil design system yang dihasilkan. Paletheia dapat menjadi sumber token warna bagi Praximorph.

Integrasi V1 berbentuk format token yang siap dikonsumsi, bukan ketergantungan rilis:

1. Paletheia mengekspor token warna sebagai DTCG JSON 2025.10, termasuk skala apabila dipilih pengguna.
2. Ketika Praximorph tersedia, pengguna mengimpor DTCG JSON tersebut ke Praximorph; sebelum itu berkas yang sama tetap berguna untuk alat lain dan AI.
3. Praximorph memakai nama token, nilai warna, dan skala dari DTCG JSON yang sama, tanpa Paletheia perlu berubah.
4. CSS variables dan Tailwind v4 adalah ekspor turunan dari token DTCG, bukan sumber token yang berdiri sendiri.
5. Perubahan palet di Paletheia tidak otomatis mengubah proyek Praximorph yang sudah dibuat, kecuali pengguna mengekspor dan mengimpor ulang.

Sisi Paletheia dinyatakan selesai apabila berkas DTCG JSON hasil ekspornya lulus validator DTCG 2025.10 dan uji bolak-balik ekspor–impor Paletheia sendiri tanpa kehilangan nama token, nilai warna, dan skala yang diekspor. Kriteria itu tidak mensyaratkan Praximorph sudah ada.

### 16.3 Produk keluarga lain

Paletheia dapat menerima atau mengirim warna ke produk lain pada masa depan, misalnya gradien dari Gradfold atau bayangan dari Diffusora. Integrasi tersebut tidak termasuk MVP kecuali format token bersama sudah tersedia dan usaha tambahannya kecil.

## 17. Metrik sukses

Metrik berikut dipakai untuk menilai apakah Paletheia berguna. Dokumen ini tidak menetapkan baseline atau target angka karena belum ada data penggunaan.

### 17.1 Metrik hasil pengguna

Analitik agregat tanpa cookie membatasi metrik publik pada hitungan yang memang diizinkan:

- jumlah kunjungan halaman, dicatat bersama produknya (Paletheia);
- perbandingan kunjungan bahasa Indonesia dan Inggris;
- jumlah ekspor menurut jenisnya, termasuk DTCG JSON, CSS variables, Tailwind v4, SVG, dan PNG;
- domain asal kunjungan yang membawa pengguna ke Paletheia.

Kelima medan itulah seluruh data produksi yang diukur: kunjungan, produk, bahasa, jenis ekspor, dan domain asal. Tidak ada metrik sesi, corong, retensi, atau perilaku per pengguna, karena analitik yang diizinkan tidak dapat mengukurnya.

Analitik tidak dipakai untuk mengikuti sesi atau pengguna, dan tidak mencatat apakah seseorang mengunci warna, membuka pemeriksa kontras, atau mengekstrak gambar. Pertanyaan tersebut dijawab melalui pengujian kegunaan dan umpan balik langsung, bukan dengan memperluas data analitik.

### 17.2 Metrik kualitas

Metrik berikut diukur di pengujian dan laboratorium, bukan dari analitik produksi, karena analitik agregat yang diizinkan tidak mencatat kegagalan per sesi:

- hasil unit test dan uji bolak-balik ekspor–impor, termasuk validasi DTCG 2025.10;
- hasil pengujian membaca tautan state, termasuk tautan rusak dan tautan versi lama;
- hasil pengujian ekstraksi gambar pada berkas contoh, termasuk berkas besar dan tidak valid;
- laporan pengguna mengenai warna hasil ekspor yang berbeda dari tampilan;
- waktu muat alat dan waktu proses ekstraksi pada perangkat dan jaringan yang diuji.

### 17.3 Metrik aksesibilitas

- Seluruh alur utama lulus pengujian keyboard.
- Tidak ada pelanggaran kontras antarmuka yang diketahui pada rilis.
- Label teknologi bantu tersedia untuk seluruh tindakan utama.

### 17.4 Cara membaca metrik

Metrik tidak boleh mendorong pola gelap. Misalnya, jumlah ekspor yang tinggi tidak otomatis berarti paletnya baik; pengguna mungkin mengekspor berulang kali karena format atau hasilnya belum sesuai. Metrik kuantitatif perlu dibaca bersama umpan balik pengguna dan pengamatan langsung.

Analitik agregat tanpa cookie hanya boleh mencatat kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi palet, gambar, nama berkas, teks pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat, dan Do Not Track dihormati.

## 18. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Hasil harmoni terasa generik | Pengguna tidak menemukan palet yang khas | Sediakan acak terkendali, sunting manual, ekstraksi gambar, dan variasi lightness/chroma |
| Warna OKLCH keluar gamut sRGB | Tampilan dan ekspor HEX berbeda dari nilai asal | Petakan gamut secara eksplisit dan beri tanda pada warna yang disesuaikan |
| Pengguna mengira lulus kontras berarti seluruh desain aksesibel | Klaim aksesibilitas berlebihan | Jelaskan cakupan WCAG dan tampilkan pasangan yang diuji |
| Simulasi buta warna dianggap diagnosis | Pemahaman yang salah | Sebut sebagai simulasi tampilan, bukan penilaian kondisi pengguna |
| Ekstraksi gambar menghasilkan warna latar yang membosankan | Palet tidak mewakili gambar | Kelompokkan warna, pertahankan aksen berbeda, izinkan pengambilan titik manual |
| Gambar besar membuat browser lambat | Antarmuka membeku | Perkecil gambar sebelum analisis dan beri umpan balik proses |
| Ruang lingkup membesar menjadi editor desain | MVP terlambat dan sulit dipelihara | Batasi V1 pada pembuatan, pengujian, dan ekspor palet |
| Pengguna memakai Tailwind v3 | Ekspor Tailwind v4 tidak sesuai proyeknya | Nyatakan Tailwind v4 secara eksplisit dan sediakan DTCG JSON serta CSS variables sebagai jalur lain |
| Pemetaan token DTCG berubah | Pemakai token, termasuk Praximorph kelak, membaca berkas secara keliru | Patok DTCG 2025.10, catat versi format pertukaran, dan buktikan dengan validator serta uji bolak-balik ekspor–impor |
| Nama atau domain ternyata bermasalah | Rebranding terlambat | Periksa domain dan merek sebelum peluncuran publik |
| Tautan state terlalu panjang | Sulit dibagikan | Gunakan pengodean ringkas dan batasi data yang disimpan |
| Analitik melampaui hitungan agregat | Kepercayaan pengguna menurun | Batasi peristiwa pada daftar yang diizinkan, tanpa cookie, dan hormati Do Not Track |

## 19. Di luar ruang lingkup V1

Fitur berikut tidak termasuk V1:

- akun pengguna;
- penyimpanan palet di server;
- sinkronisasi antarperangkat;
- galeri palet publik;
- suka, komentar, dan mengikuti pengguna lain;
- kolaborasi real-time;
- rekomendasi palet berbasis AI generatif;
- pembuatan logo atau identitas merek lengkap;
- editor gambar;
- audit aksesibilitas seluruh website;
- API publik;
- plugin Figma atau editor lain;
- aplikasi native iOS dan Android;
- pembayaran dan paket berbayar;
- riwayat versi palet berbasis server.

Fitur tersebut dapat dipertimbangkan setelah V1 terbukti berguna dan kebutuhan penggunanya jelas.

## 20. Pertanyaan terbuka untuk Naufal

Tidak ada pertanyaan khusus Paletheia yang tersisa. Nama dan domain halaman pusat dibahas terpisah dan harus diputuskan sebelum rilis pertama.

## 21. Kriteria penerimaan

Kriteria berikut harus dapat diuji sebelum V1 dinyatakan selesai.

### 21.1 Pembuatan palet

- Pengguna dapat membuka subdomain Paletheia tanpa akun dan langsung melihat alat kerja beserta satu palet kurasi tetap sebagai palet awal, diputuskan Naufal pada 19 Desember 2026; penjelasan produk berada di bawah alat.
- Bahasa awal mengikuti bahasa browser, alamat bahasa memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa tanpa kehilangan palet.
- Pengguna dapat memasukkan warna dasar yang valid dan melihat palet berubah.
- Input warna tidak valid menampilkan kesalahan dan tidak mengubah palet.
- Setiap mode harmoni menghasilkan jumlah warna yang diminta.
- Palet dapat berisi 3 sampai 8 warna dan terbuka dengan 5 warna sebagai bawaan.
- Palet awal adalah satu palet kurasi tetap yang sama pada setiap kunjungan pertama, bukan hasil acak.
- Mode terang dan gelap tersedia, mengikuti pengaturan perangkat, dan pilihan manual pengguna disimpan serta dipakai pada kunjungan berikutnya.
- Warna hasil harmoni tidak menghasilkan duplikat persis, kecuali duplikat dibuat manual oleh pengguna.

### 21.2 Acak dan kunci

- Mengacak palet hanya mengubah warna yang tidak terkunci.
- Mengganti harmoni hanya mengubah warna yang tidak terkunci.
- Mengganti warna dasar hanya mengubah warna yang tidak terkunci.
- Warna terkunci tetap sama setelah acak, ganti harmoni, dan ganti warna dasar.
- Pengguna dapat mengurungkan acak terakhir dalam sesi yang sama.
- Menghapus warna terkunci meminta konfirmasi.

### 21.3 Sunting dan urutan

- Pengguna dapat menyunting warna melalui HEX, RGB, HSL, dan OKLCH.
- Pengguna dapat menambah dan menghapus warna dalam batas yang ditetapkan.
- Pengguna dapat mengubah urutan warna dengan pointer dan keyboard.
- Urutan warna dipertahankan dalam ekspor dan tautan berbagi.

### 21.4 Skala terang-gelap

- Setiap warna menghasilkan skala tepat 11 tingkat: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950.
- Skala bergerak teratur dan monoton dari terang ke gelap, dan warna asal ditandai pada tingkat terdekatnya.
- Setiap tingkat dapat disalin sebagai HEX dan dapat mengganti warna paletnya.
- Apabila pilihan ekspor skala diaktifkan, seluruh 11 tingkat tiap warna diekspor: sebagai grup `<peran>-scale` pada DTCG JSON 2025.10, dan sebagai `--color-<peran>-<tingkat>` pada CSS variables dan Tailwind v4, dengan nilai yang sama antarformat.
- Ekspor skala tidak menimpa atau menghilangkan token warna dasar `<peran>`.
- Apabila pilihan ekspor skala tidak diaktifkan, tidak ada token skala yang ikut diekspor.

### 21.5 Kontras WCAG

- Pengguna dapat memilih pasangan warna teks dan latar.
- Rasio kontras ditampilkan dengan dua angka desimal.
- Status AA dan AAA untuk teks normal dan teks besar ditampilkan dengan benar.
- Matriks kontras mencakup seluruh pasangan warna dalam palet.
- Hasil perhitungan lulus unit test terhadap contoh pasangan warna yang diketahui.

### 21.6 Simulasi penglihatan warna

- Pengguna dapat melihat simulasi protanopia, deuteranopia, tritanopia, dan akromatopsia.
- Simulasi tidak mengubah nilai warna asal.
- Pengguna dapat kembali ke tampilan asli tanpa kehilangan state.

### 21.7 Ekstraksi gambar

- Pengguna dapat memilih gambar PNG, JPEG, atau WebP dari perangkatnya.
- Gambar diproses tanpa unggahan ke server.
- Hasil ekstraksi menghasilkan 3 sampai 8 warna sesuai pilihan pengguna.
- Pengguna dapat menerapkan hasil ekstraksi ke palet.
- Berkas yang tidak valid menampilkan kesalahan dan tidak menghapus palet saat ini.
- Pengguna dapat mengambil warna dari titik tertentu pada gambar.

### 21.8 Salin dan ekspor

- Setiap warna dapat disalin sebagai HEX, RGB, HSL, dan OKLCH.
- DTCG JSON yang diekspor valid menurut spesifikasi stabil DTCG 2025.10: `$value` tiap token warna adalah objek `colorSpace`/`components`/`hex`, bukan string hex, dan berkas lulus validator versi itu.
- DTCG JSON memuat seluruh token warna dengan nama peran semantik sesuai pemetaan 9.11, tanpa token kosong untuk peran di luar jumlah warna, dan menjadi sumber yang sama untuk ekspor turunan.
- Nama token bawaan mengikuti pemetaan jumlah warna pada 9.11 (3 warna: `primary`/`secondary`/`accent`; 5 warna ditambah `surface`/`text`; 8 warna ditambah `muted`/`success`/`warning`), dan `danger` hanya muncul apabila dipasang pengguna.
- CSS variables yang diekspor valid dan memuat seluruh warna.
- Ekspor Tailwind dinyatakan sebagai Tailwind v4 dan menghasilkan variabel tema yang valid untuk versi tersebut.
- SVG dan PNG memuat seluruh warna, nama token, dan nilai HEX tanpa terpotong.
- Nama token duplikat terdeteksi sebelum ekspor.
- Kegagalan clipboard menyediakan cara salin manual.

### 21.9 Impor palet

- Pengguna dapat mengimpor daftar HEX, DTCG JSON 2025.10, dan CSS variables, masing-masing dengan pratinjau sebelum palet saat ini diganti.
- Impor berisi kurang dari 3 warna ditolak dengan penjelasan; impor berisi lebih dari 8 warna mengharuskan pengguna memilih paling banyak 8 warna dari pratinjau dan tidak diterapkan otomatis.
- Token skala pada berkas impor dikenali sebagai skala perannya, tidak dihitung sebagai warna palet, dan dipertahankan pada ekspor berikutnya.
- Nama token dari berkas dipertahankan; nama duplikat atau tidak aman ditandai dan menghalangi penerapan sampai diperbaiki.
- Nilai tidak valid dilaporkan per baris atau per token, dan palet saat ini tidak berubah sebelum pengguna menerapkan hasil impor.
- Berkas DTCG JSON, CSS variables, dan daftar HEX hasil ekspor Paletheia sendiri dapat diimpor kembali tanpa kehilangan nama token, nilai warna, dan skala.

### 21.10 Tautan berbagi

- Tautan berbagi membuka warna, urutan, nama token, status kunci, harmoni, dan warna dasar yang sama.
- Tautan tidak memuat gambar asal hasil ekstraksi.
- Tautan rusak tidak membuat aplikasi gagal dimuat.
- Format state memiliki versi.
- Berbagi hanya memakai state URL; tidak ada tautan pendek atau penyimpanan palet di server.

### 21.11 Aksesibilitas dan responsif

- Seluruh alur utama dapat diselesaikan hanya dengan keyboard.
- Fokus keyboard selalu terlihat.
- Tombol ikon memiliki label yang dapat dibaca teknologi bantu.
- Konfirmasi salin dan kesalahan input diumumkan kepada teknologi bantu.
- Antarmuka dapat digunakan pada lebar sekitar 360, 390, dan 768 piksel serta desktop lebar tanpa tumpang tindih yang menghalangi tugas.
- Animasi menghormati pengaturan pengurangan gerak.

### 21.12 Privasi dan keamanan

- Pembuatan palet dan ekstraksi gambar bekerja tanpa mengirim gambar ke server.
- Input impor dan state URL yang berbahaya tidak dijalankan sebagai HTML atau skrip.
- SVG hasil ekspor tidak memuat skrip atau referensi eksternal.
- Penjelasan di bawah alat menyebut pemrosesan lokal, lisensi kode AGPL-3.0, hasil pengguna yang bebas dipakai komersial tanpa atribusi, serta batas hak atas aset unggahan dan font pihak ketiga.
- Analitik hanya mengirim hitungan agregat tanpa cookie untuk kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal; tidak ada isi hasil pengguna, alamat IP tersimpan, atau sidik jari browser yang dicatat, dan Do Not Track menghentikan pengiriman peristiwa analitik.

### 21.13 Integrasi

- Halaman pusat dapat menautkan pengguna ke subdomain Paletheia.
- Paletheia menyediakan tautan kembali ke halaman pusat.
- DTCG JSON 2025.10 Paletheia lulus validator versi itu dan uji bolak-balik ekspor–impor, sehingga siap dikonsumsi Praximorph V1 berbasis aturan lokal ketika Praximorph tersedia; kriteria ini tidak mensyaratkan Praximorph sudah ada.
- CSS variables dan Tailwind v4 yang diekspor berasal dari token DTCG yang sama.
- Perubahan pemetaan token yang merusak kompatibilitas dicatat sebagai perubahan versi format pertukaran.
- Paletheia dibangun dalam monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static tanpa server; font Manrope dan JetBrains Mono serta ikon Lucide di-self-host; deploy berjalan di Vercel pada subdomainnya sendiri.
- Rilis melewati gerbang kualitas penuh: pemeriksaan tipe, lint, tes, build, dan pemeriksaan visual menyeluruh pada lebar ponsel, tablet, dan desktop.

## 22. Milestone rilis

### Milestone 0 — Keputusan dasar

Keputusan bersama sudah ditetapkan: subdomain di bawah satu domain halaman pusat, bahasa Indonesia dan Inggris sejak V1 dengan `/id/` dan `/en/`, Paletheia langsung membuka alat, lisensi kode AGPL-3.0, hasil pengguna bebas komersial tanpa atribusi, analitik agregat tanpa cookie, token DTCG JSON 2025.10 dengan ekspor CSS variables dan Tailwind v4, Praximorph V1 berbasis aturan lokal, serta kerangka bersama monorepo, stack SvelteKit 3/Svelte 5/TypeScript strict/Vite/adapter-static tanpa server, tema mengikuti perangkat dengan pilihan manual, Manrope/JetBrains Mono/Lucide self-hosted, Vercel per subdomain, dan gerbang kualitas penuh. Delapan keputusan khusus Paletheia juga sudah ditetapkan: palet 3–8 warna bawaan 5, ekstraksi warna gambar lokal, skala 11 tingkat 50–950, nama token peran semantik, impor HEX/DTCG JSON/CSS variables, mode terang dan gelap, satu palet kurasi tetap awal, dan berbagi state URL saja.

Hasil yang masih diharapkan:

- nama dan domain halaman pusat diputuskan;
- ketersediaan subdomain Paletheia dan status merek diperiksa sebelum alamat dikunci untuk publik;
- pemetaan field Paletheia ke DTCG JSON 2025.10 dibuktikan dengan validator dan uji bolak-balik ekspor–impor, tanpa menunggu Praximorph.

### Milestone 1 — Prototipe mesin warna

Hasil yang diharapkan:

- konversi warna bekerja;
- harmoni dan acak terkendali bekerja;
- kunci warna bekerja;
- skala terang-gelap dapat dibuat;
- perhitungan kontras teruji;
- state palet dapat diserialisasi ke URL.

### Milestone 2 — MVP alat kerja

Hasil yang diharapkan:

- antarmuka palet lengkap;
- sunting warna individual;
- simulasi perbedaan penglihatan warna;
- salin HEX, RGB, HSL, dan OKLCH;
- ekspor DTCG JSON, CSS variables, Tailwind v4, SVG, dan PNG;
- tautan berbagi bekerja;
- antarmuka responsif dan dapat dioperasikan dengan keyboard.

### Milestone 3 — Ekstraksi gambar

Hasil yang diharapkan:

- unggah dan pratinjau gambar lokal;
- ekstraksi warna dominan;
- pengambilan warna dari titik gambar;
- penanganan berkas besar dan tidak valid;
- pengujian kinerja pada gambar contoh.

Ekstraksi gambar masuk V1; milestone ini adalah urutan kerja di dalam V1, bukan fitur opsional, dan V1 tidak dirilis sebelum milestone ini selesai.

### Milestone 4 — Integrasi keluarga produk

Hasil yang diharapkan:

- Paletheia tampil di halaman pusat;
- tautan antarproduk bekerja;
- DTCG JSON 2025.10 siap dikonsumsi Praximorph V1 berbasis aturan lokal ketika tersedia, dibuktikan validator dan uji bolak-balik;
- bahasa Indonesia dan Inggris lengkap pada `/id/` dan `/en/`;
- penjelasan di bawah alat menyebut privasi, analitik agregat tanpa cookie, lisensi AGPL-3.0, dan hak pakai hasil.

### Milestone 5 — Rilis V1

Syarat rilis:

- seluruh kriteria penerimaan MVP lulus;
- tidak ada cacat yang menghalangi pembuatan, ekspor, atau pembagian palet;
- pemeriksaan visual ponsel, tablet, dan desktop selesai;
- pengujian keyboard selesai;
- nama dan domain halaman pusat, subdomain Paletheia, dan status merek sudah jelas;
- dokumentasi ekspor dan pemetaan token DTCG tersedia.

### Setelah V1

Pengembangan berikutnya ditentukan oleh penggunaan nyata dan keputusan Naufal. Calon pengembangan meliputi impor palet yang lebih lengkap, integrasi antarproduk yang lebih dalam, riwayat lokal, dan format ekspor tambahan. Fitur akun, komunitas, dan penyimpanan server tidak otomatis menjadi arah produk hanya karena tersedia secara teknis.
