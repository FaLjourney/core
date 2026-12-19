# PRD Lygopix — Image Compressor

## Status dokumen

- **Produk:** Lygopix
- **Kategori:** Image compressor berbasis browser
- **Versi dokumen:** 0.3
- **Status:** Disetujui Naufal pada 19 Desember 2026; disinkronkan pada 20 Desember 2026
- **Tanggal:** 19 Desember 2026 (sinkronisasi 20 Desember 2026)
- **Pemilik keputusan produk:** Naufal
- **Ruang lingkup dokumen:** Produk versi pertama (V1)

Dokumen ini memuat keputusan bersama keluarga produk, kerangka bersama, dan sembilan keputusan khusus Lygopix yang ditetapkan Naufal pada 19 Desember 2026. Sinkronisasi 20 Desember 2026 merambatkan keputusan itu ke ruang lingkup, fitur, batas, metrik, dan kriteria penerimaan, serta menghapus sisa teks v0.2 yang bertentangan dengannya. Hal yang kelayakannya belum terbukti tidak ditulis sebagai janji: hal itu menjadi SPIKE/gerbang sebelum bangun di §15.1, dan hasil spike menentukan format serta batas yang boleh diiklankan.

## 1. Ringkasan

Lygopix adalah alat untuk memperkecil ukuran berkas gambar langsung di browser. Pengguna dapat memasukkan satu atau banyak gambar, mengatur format keluaran, kualitas, ukuran piksel, dan target ukuran berkas, lalu membandingkan hasil sebelum mengunduhnya.

Lygopix menjadi salah satu produk dalam keluarga alat desain Naufal. Semua produk dalam keluarga ini setara, gratis, dan terhubung melalui halaman pusat. Lygopix berada di subdomain `lygopix.[domain-pusat]`; nama dan domain halaman pusat belum diputuskan. Valchora adalah produk wallpaper yang sudah ada dan tidak termasuk ruang lingkup PRD ini.

Nilai utama Lygopix adalah proses yang cepat, jujur, dan tidak meminta akun. Gambar diproses secara lokal penuh di perangkat pengguna dan tidak diunggah ke server (keputusan khusus 1, §2.3). Pengguna tetap memegang kendali atas hasil akhir: Lygopix harus menunjukkan ukuran sebelum dan sesudah, perubahan dimensi, format keluaran, serta memberi peringatan bila hasil kompresi justru lebih besar daripada berkas asli.

## 2. Keputusan bersama, kerangka bersama, dan keputusan khusus Lygopix

### 2.1 Keputusan bersama keluarga produk

Keputusan bersama berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Lygopix:

1. Keluarga produk memakai satu domain halaman pusat dengan subdomain untuk tiap produk. Alamat Lygopix adalah `lygopix.[domain-pusat]`; nama dan domain halaman pusat belum diputuskan dan harus diputuskan sebelum rilis pertama.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. Lygopix langsung membuka alat kerja. Penjelasan produk, contoh, dan pertanyaan umum berada di bawah alat, bukan sebagai halaman pemasaran terpisah yang harus dilewati pengguna.
4. Lisensi kode Lygopix adalah AGPL-3.0.
5. Hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. Analitik hanya memakai hitungan agregat tanpa cookie dan tanpa pihak ketiga: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Analitik tidak menerima nama berkas, gambar, isi hasil pengguna, alamat IP yang disimpan, atau sidik jari browser. Sinyal Do Not Track dihormati.
7. Token desain keluarga produk memakai DTCG JSON sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4. Ketentuan ini mengatur token antarmuka dan integrasi keluarga produk; ekspor pengguna Lygopix tetap berkas gambar dan ZIP.
8. Praximorph V1 hanya memakai aturan lokal. Lygopix tidak bergantung pada API AI untuk fungsi intinya, dan integrasi keluarga produk tidak boleh mengandaikan layanan AI eksternal.

### 2.2 Kerangka bersama

Kerangka berikut berlaku untuk Lygopix sebagai bagian dari keluarga produk:

- Satu monorepo untuk semua produk, dengan struktur bersama dan karakter tiap produk sendiri.
- Stack: SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static. Tidak ada server aplikasi dan tidak ada database; halaman diterbitkan sebagai berkas statis dan seluruh pemrosesan gambar berjalan di browser pengguna.
- Tema terang dan gelap mengikuti perangkat, dengan pilihan manual pengguna yang disimpan.
- Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide di-host sendiri; halaman tidak meminta font atau ikon ke pihak ketiga.
- Penerbitan di Vercel, satu proyek untuk tiap subdomain produk.
- Gerbang kualitas sebelum tiap rilis: `check`, lint, tes, dan build lulus, ditambah Pengecekan menyeluruh pada tampilan desktop, tablet, dan ponsel.

### 2.3 Sembilan keputusan khusus Lygopix

Sembilan keputusan berikut ditetapkan Naufal pada 19 Desember 2026. Keputusan ini adalah isi V1, bukan asumsi dan bukan pilihan kondisional:

1. **Proses lokal penuh.** Semua gambar diproses lokal di browser dan tidak diunggah ke server. Tidak ada pemrosesan server-side, akun, atau penyimpanan hasil di server.
2. **Batas teknis.** Maksimum 50 MB per berkas, 100 megapiksel per gambar, 50 berkas per batch, dan 500 MB total batch. Berkas diproses satu per satu. Berkas yang melewati batas ditolak per berkas dengan penjelasan batas mana yang dilewati dan tindakan yang dapat dilakukan pengguna; berkas lain dalam batch tetap diproses. Batas yang diiklankan kepada pengguna mengikuti hasil SPIKE memori ponsel di §15.1.
3. **Metadata.** Metadata dihapus secara bawaan. Pengguna boleh memilih mempertahankannya secara eksplisit, disertai peringatan privasi. Orientasi EXIF diterapkan ke piksel sebelum metadata dihapus, agar foto tidak miring atau terbalik.
4. **Kualitas.** Tiga preset kualitas — Tinggi, Seimbang, dan Kecil — ditambah slider untuk mengatur sendiri. Nilai kualitas yang sedang berlaku selalu terlihat, termasuk nilai di balik preset yang dipilih.
5. **Resize tidak otomatis.** Resize ditawarkan, tidak diterapkan otomatis. Saat mengejar target ukuran berkas, Lygopix menyesuaikan kualitas lebih dulu; bila target belum tercapai, Lygopix menawarkan resize dengan dimensi yang disarankan dan hanya menerapkannya setelah pengguna menyetujui. Dimensi tidak diubah diam-diam.
6. **Format keluaran.** Format keluaran bawaan adalah format asli berkas. WebP dan AVIF tersedia sebagai pilihan keluaran. Lygopix tidak mengganti format keluaran diam-diam. Pengecualian satu-satunya adalah masukan HEIC: keluaran HEIC berada di luar V1 (keputusan 9), jadi pengguna memilih format keluaran yang didukung secara eksplisit.
7. **Nama keluaran.** Pola nama bawaan adalah `nama-asli-lygopix` dengan ekstensi mengikuti format keluaran.
8. **Browser target.** Dua versi besar terakhir Chrome, Edge, Firefox, dan Safari, di desktop dan ponsel.
9. **HEIC masukan saja.** HEIC diterima sebagai masukan saja di V1 dan dikeluarkan sebagai format lain pilihan pengguna. Decoder HEIC dimuat hanya saat berkas HEIC dimasukkan, bukan pada muat halaman awal.

Kelayakan teknis sebagian keputusan di atas — encoder WASM untuk keluaran AVIF/WebP di Safari, decoder HEIC beserta lisensi/paten HEVC, dan batas memori ponsel terhadap angka 100 megapiksel/500 MB — belum diputuskan dan tidak dijanjikan di dokumen ini. Ketiganya adalah SPIKE/gerbang sebelum bangun (§15.1); hasil spike menentukan format dan batas yang diiklankan, dan copy halaman tidak boleh mendahului hasil itu.

## 3. Masalah yang diselesaikan

Gambar sering terlalu besar untuk diunggah, dikirim, disimpan, atau dipakai di website. Pengguna biasanya menghadapi beberapa masalah berikut:

- Ukuran berkas melewati batas unggahan suatu layanan.
- Gambar dari kamera atau tangkapan layar memiliki dimensi dan ukuran yang jauh lebih besar daripada kebutuhan.
- Pengguna tidak tahu pengaturan kualitas mana yang masih menghasilkan gambar yang layak.
- Alat kompresi meminta akun, membatasi jumlah berkas, atau mengunggah gambar ke server tanpa penjelasan yang jelas.
- Metadata seperti lokasi, waktu, dan informasi perangkat dapat ikut terbawa tanpa disadari.
- Hasil kompresi kadang lebih besar daripada berkas asli, tetapi alat tidak memberi tahu pengguna.
- Mengompresi banyak gambar satu per satu memakan waktu dan menghasilkan nama berkas yang sulit diatur.

Lygopix menyelesaikan masalah tersebut dengan alur lokal, batch, pratinjau perbandingan, dan informasi hasil yang terbuka.

## 4. Target pengguna

### 4.1 Pengguna utama

- Desainer dan pengembang website yang perlu memperkecil aset gambar sebelum diterbitkan.
- Pembuat konten, penjual daring, dan pengelola media sosial yang mengunggah banyak gambar.
- Pengguna umum yang perlu mengirim gambar melalui formulir, email, atau aplikasi pesan dengan batas ukuran tertentu.
- Pengguna yang peduli privasi dan tidak ingin gambarnya diunggah ke server pihak ketiga.

### 4.2 Kebutuhan pengguna

Pengguna perlu dapat:

- memasukkan gambar dengan cepat;
- mengompresi banyak berkas sekaligus;
- memilih format dan kualitas keluaran;
- mengejar target ukuran berkas tertentu;
- mengubah dimensi gambar tanpa menghitung rasio secara manual;
- melihat apakah kualitas visual masih dapat diterima;
- mengetahui penghematan ukuran yang sebenarnya;
- mengunduh hasil dengan nama yang rapi;
- memahami alasan suatu berkas gagal diproses.

## 5. Tujuan dan non-tujuan

### 5.1 Tujuan V1

1. Menyediakan kompresi gambar satu berkas dan batch yang bekerja langsung di browser.
2. Mendukung masukan dan keluaran JPEG dan PNG, keluaran WebP dan AVIF sebagai pilihan, serta masukan HEIC saja (§2.3 keputusan 6 dan 9). Format keluaran bawaan adalah format asli berkas. Ketersediaan keluaran WebP/AVIF di Safari bergantung pada hasil SPIKE codec WASM (§15.1) dan tidak diiklankan sebelum spike lulus.
3. Memberi kendali atas kualitas, dimensi, format, dan target ukuran berkas.
4. Menampilkan perbandingan sebelum dan sesudah secara visual dan numerik.
5. Menghapus metadata secara bawaan untuk mengurangi risiko kebocoran informasi pribadi, dengan pilihan eksplisit untuk mempertahankannya disertai peringatan privasi, dan orientasi EXIF diterapkan sebelum metadata dihapus.
6. Menyediakan unduhan individual dan ZIP.
7. Menangani kegagalan per berkas tanpa menggagalkan seluruh batch.
8. Menjaga pengalaman tetap usable di desktop, tablet, dan ponsel pada dua versi besar terakhir Chrome, Edge, Firefox, dan Safari.
9. Menghubungkan Lygopix dengan halaman pusat keluarga produk tanpa membuatnya tampak sebagai fitur tambahan dari produk lain.

### 5.2 Non-tujuan V1

Lygopix V1 bukan:

- editor foto lengkap;
- alat peningkatan resolusi atau perbaikan gambar berbasis AI;
- layanan penyimpanan, galeri, atau berbagi gambar;
- alat penghapus latar;
- konverter video, audio, dokumen, atau arsip;
- layanan kompresi di server;
- pengganti alur kerja profesional yang membutuhkan color management tingkat lanjut;
- alat untuk memulihkan metadata yang sudah dihapus.

## 6. Prinsip produk

### 6.1 Lokal dan privat

Berkas tidak meninggalkan perangkat pengguna. Ini keputusan produk (§2.3 keputusan 1), bukan asumsi: tidak ada unggahan ke server, tidak ada pemrosesan server-side, dan tidak ada penyimpanan hasil di server. Antarmuka harus menyatakan hal ini dengan bahasa yang jelas, dan klaim itu harus terbukti pada pemeriksaan jaringan (§21).

### 6.2 Jujur tentang hasil

Lygopix tidak boleh mengklaim berhasil menghemat ruang bila hasil akhir sama besar atau lebih besar. Selisih ukuran harus ditampilkan apa adanya, termasuk hasil negatif.

### 6.3 Kendali tetap di pengguna

Pengaturan otomatis boleh membantu, tetapi pengguna harus dapat mengubah kualitas, format, dimensi, dan nama keluaran. Lygopix tidak boleh menimpa berkas asli.

### 6.4 Cepat untuk tugas sederhana

Pengguna yang hanya ingin memperkecil satu gambar tidak boleh dipaksa melewati halaman pemasaran, pendaftaran, atau pengaturan lanjutan.

### 6.5 Gagal secara terpisah

Satu berkas rusak, terlalu besar, atau tidak didukung tidak boleh membatalkan berkas lain dalam batch.

### 6.6 Tidak ada batas tersembunyi

Batas teknis V1 adalah 50 MB per berkas, 100 megapiksel per gambar, 50 berkas per batch, dan 500 MB total batch (§2.3 keputusan 2). Berkas diproses satu per satu, bukan bersamaan. Berkas yang melewati batas ditolak per berkas dengan penjelasan batas mana yang dilewati; berkas lain tetap diproses. Batas dijelaskan sebelum atau saat pengguna menemuinya dan tidak boleh disamarkan sebagai batas paket berbayar. Angka yang diiklankan mengikuti hasil SPIKE memori ponsel (§15.1): bila perangkat tertentu tidak sanggup, batas yang diiklankan untuk perangkat itu diturunkan dan penolakan mengikuti angka yang diiklankan, bukan angka awal.

### 6.7 Setara dalam keluarga produk

Lygopix memiliki identitas dan subdomainnya sendiri di bawah domain halaman pusat. Tautan ke halaman pusat dan produk lain bersifat navigasi keluarga, bukan upsell. Token antarmukanya mengikuti DTCG JSON sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4 untuk kebutuhan keluarga produk.

## 7. User story

1. Sebagai pengguna umum, saya ingin menyeret gambar ke halaman agar saya dapat mulai mengompresi tanpa mencari tombol unggah.
2. Sebagai penjual daring, saya ingin memasukkan banyak foto produk sekaligus agar saya tidak mengulangi proses yang sama berkali-kali.
3. Sebagai pengembang website, saya ingin mengubah gambar menjadi WebP atau AVIF agar aset website lebih ringan.
4. Sebagai pengguna formulir unggahan, saya ingin menetapkan target ukuran maksimum agar hasil tidak ditolak layanan tujuan.
5. Sebagai desainer, saya ingin membandingkan gambar asli dan hasil kompresi agar saya dapat menilai penurunan kualitas sebelum mengunduh.
6. Sebagai pengguna yang peduli privasi, saya ingin metadata lokasi dan perangkat dihapus secara bawaan agar informasi pribadi tidak ikut terkirim.
7. Sebagai pengguna ponsel, saya ingin memilih gambar dari galeri dan mengunduh hasilnya tanpa antarmuka yang terpotong atau sulit disentuh.
8. Sebagai pengguna batch, saya ingin tahu berkas mana yang gagal dan alasannya agar saya dapat memperbaiki berkas itu tanpa mengulang seluruh batch.
9. Sebagai pengguna yang mengunduh banyak hasil, saya ingin menerima satu ZIP dengan nama berkas yang dapat dibedakan.
10. Sebagai pengguna, saya ingin diperingatkan bila hasil lebih besar daripada aslinya agar saya dapat memilih berkas asli atau mengubah pengaturan.

## 8. Ruang lingkup MVP

### 8.1 Termasuk dalam V1

- Alat kerja Lygopix yang langsung terbuka, dengan penjelasan produk di bawah alat.
- Masukan melalui drag-and-drop, pemilih berkas, dan tempel dari clipboard bila browser mendukung.
- Pemrosesan satu berkas dan batch.
- Masukan dan keluaran JPEG dan PNG; WebP dan AVIF sebagai pilihan format keluaran; HEIC sebagai masukan saja, dikeluarkan sebagai format lain pilihan pengguna. Decoder HEIC dimuat hanya saat berkas HEIC dimasukkan. Format keluaran bawaan adalah format asli berkas, kecuali masukan HEIC yang format keluarannya dipilih pengguna secara eksplisit. Keluaran WebP/AVIF di Safari bergantung pada SPIKE codec WASM (§15.1).
- Tiga preset kualitas (Tinggi, Seimbang, Kecil) dan slider kualitas, dengan nilai yang berlaku selalu terlihat.
- Pengaturan dimensi maksimum dan resize proporsional.
- Target ukuran berkas maksimum.
- Pratinjau dan perbandingan sebelum-sesudah.
- Penghapusan metadata secara bawaan, pilihan eksplisit mempertahankannya dengan peringatan privasi, dan orientasi EXIF diterapkan sebelum metadata dihapus.
- Nama berkas keluaran berpola bawaan `nama-asli-lygopix`.
- Unduhan individual dan ZIP.
- Status, kemajuan, kesalahan, dan ringkasan hasil per berkas.
- Antarmuka responsif dan dapat diakses dengan keyboard.
- Bahasa Indonesia dan Inggris sejak V1, dengan bahasa awal mengikuti browser dan alamat `/id/` serta `/en/`.
- Tautan kembali ke halaman pusat keluarga produk.

### 8.2 Tidak termasuk dalam V1

- Akun pengguna dan sinkronisasi antarperangkat.
- Riwayat kompresi yang tersimpan di server.
- Pemrosesan server-side.
- Editor gambar seperti crop bebas, filter, teks, watermark, dan retouch.
- Penghapusan latar.
- Peningkatan resolusi.
- Format RAW kamera.
- GIF animasi, TIFF, format RAW kamera, dan format lain di luar JPEG, PNG, WebP, AVIF, dan masukan HEIC.
- Keluaran HEIC. HEIC hanya diterima sebagai masukan di V1 (§2.3 keputusan 9).
- API publik.
- Integrasi langsung ke layanan penyimpanan atau CMS.

## 9. Fitur rinci

### 9.1 Memasukkan berkas

Pengguna dapat memasukkan gambar melalui:

- drag-and-drop ke area alat kerja;
- tombol pilih berkas;
- tempel gambar dari clipboard, bila browser dan izin sistem mendukung;
- pemilih berkas sistem pada ponsel dan tablet.

Perilaku yang diharapkan:

- Area drop terlihat jelas dan berubah keadaan saat berkas diseret di atasnya.
- Pengguna dapat menambahkan berkas lagi setelah batch pertama masuk.
- Berkas duplikat tidak otomatis ditolak. Sistem memberi nama keluaran yang berbeda agar tidak saling menimpa di dalam ZIP.
- Berkas yang bukan gambar ditandai sebagai tidak didukung dan tidak menghentikan berkas lain.
- Pengguna dapat menghapus satu berkas dari antrean sebelum atau sesudah pemrosesan.
- Pengguna dapat membersihkan seluruh antrean dengan konfirmasi bila hasil belum diunduh.

### 9.2 Batch processing

Batch adalah kemampuan inti, bukan tambahan.

- Setiap berkas memiliki status sendiri: menunggu, memproses, selesai, gagal, atau dilewati.
- Pengaturan global berlaku untuk semua berkas, kecuali pengguna mengubah pengaturan berkas tertentu bila kemampuan itu disediakan.
- Berkas diproses satu per satu agar antarmuka tidak membeku dan memori tidak habis. Hasil antara berkas yang selesai dilepas dari memori setelah tidak diperlukan.
- Pengguna dapat membatalkan pemrosesan yang sedang berjalan. Hasil yang sudah selesai tetap dapat diunduh.
- Ringkasan batch menampilkan jumlah berkas, total ukuran asli, total ukuran hasil, dan total penghematan.
- Berkas gagal tetap terlihat dengan alasan yang dapat dipahami.
- Pengguna dapat mencoba lagi berkas yang gagal setelah mengubah pengaturan.

Batas batch adalah keputusan produk, bukan hasil menunggu pengujian dan bukan kebijakan monetisasi: 50 MB per berkas, 100 megapiksel per gambar, 50 berkas per batch, 500 MB total batch, diproses satu per satu (§2.3 keputusan 2). Berkas yang melewati salah satu batas ditolak per berkas dengan penjelasan batas mana yang dilewati dan apa yang dapat dilakukan pengguna (misalnya memproses berkas itu terpisah atau memperkecil dimensinya lebih dulu); berkas lain dalam batch tetap diproses. Batas yang diiklankan per perangkat/browser mengikuti hasil SPIKE memori ponsel (§15.1).

### 9.3 Format gambar

Format V1:

- Masukan: JPEG, PNG, WebP, AVIF, dan HEIC (masukan saja).
- Keluaran: JPEG, PNG, WebP, dan AVIF. Keluaran HEIC berada di luar V1.

Aturan format:

- Format keluaran bawaan adalah format asli berkas (§2.3 keputusan 6). WebP dan AVIF tersedia sebagai pilihan keluaran. Lygopix tidak boleh diam-diam mengganti format keluaran yang dipilih pengguna.
- Untuk masukan HEIC, bawaan format asli tidak berlaku karena keluaran HEIC di luar V1: pengguna memilih format keluaran yang didukung secara eksplisit, dan pilihan itu terlihat sebelum pemrosesan.
- Decoder HEIC dimuat hanya saat berkas HEIC dimasukkan, bukan pada muat halaman awal, agar pengguna format lain tidak menanggung ukuran decoder (§2.3 keputusan 9).
- Kemampuan baca dan tulis tiap format diperiksa saat runtime karena dukungan browser berbeda. Pilihan format keluaran yang tidak tersedia di browser pengguna dinonaktifkan atau disembunyikan dengan penjelasan singkat, bukan diganti diam-diam.
- Keluaran AVIF dan WebP di Safari tidak tersedia lewat encoder bawaan browser dan memerlukan codec WASM. Kelayakan codec WASM itu — ukuran unduhan, kinerja, dan lisensi — adalah SPIKE/gerbang sebelum bangun (§15.1), bukan janji V1. Format keluaran yang diiklankan untuk Safari mengikuti hasil spike.
- Bila format masukan tidak dapat dibaca, berkas ditandai gagal dengan pesan yang menyebut format atau penyebab yang diketahui, dan berkas lain tetap diproses.
- Transparansi harus dipertahankan pada format keluaran yang mendukungnya. Bila pengguna memilih JPEG untuk gambar transparan, Lygopix harus menjelaskan bahwa latar akan diisi warna tertentu dan menyediakan pilihan warna latar bila memungkinkan.

### 9.4 Kualitas kompresi

Untuk format lossy, pengguna dapat mengatur kualitas dengan slider dan masukan angka.

- Rentang kualitas yang ditampilkan harus konsisten, misalnya 1–100.
- Preset Seimbang adalah bawaan dan harus menghasilkan keseimbangan yang masuk akal antara ukuran dan kualitas visual pada gambar uji nyata; nilai angka tiap preset ditetapkan dari pengujian itu dan ditampilkan apa adanya.
- Perubahan kualitas memperbarui pratinjau dan estimasi atau hasil ukuran.
- Untuk PNG, kontrol kualitas lossy tidak boleh menyesatkan. Bila hanya tersedia kompresi lossless atau kuantisasi warna, label dan penjelasannya harus sesuai dengan perilaku sebenarnya.
- Pengguna memakai tiga preset kualitas — Tinggi, Seimbang, dan Kecil — dan slider untuk mengatur sendiri (§2.3 keputusan 4). Nilai kualitas yang sedang berlaku selalu terlihat, termasuk nilai di balik preset yang dipilih; menggeser slider menunjukkan nilai baru dan menandai bahwa pengaturan sudah bukan preset murni.

### 9.5 Target ukuran berkas

Pengguna dapat menetapkan ukuran maksimum hasil, misalnya dalam KB atau MB.

- Sistem mencoba mencapai target dengan menyesuaikan kualitas terlebih dahulu.
- Bila target belum tercapai pada kualitas minimum yang masih wajar, sistem menawarkan resize dengan dimensi yang disarankan dan hanya menerapkannya setelah pengguna menyetujui (§2.3 keputusan 5). Resize tidak pernah diterapkan otomatis untuk mengejar target, dan dimensi tidak diubah diam-diam.
- Hasil akhir tidak boleh diklaim memenuhi target bila ukuran sebenarnya masih melewati batas.
- Bila target tidak tercapai, pengguna melihat ukuran hasil terdekat dan alasan yang diketahui, misalnya dimensi terlalu besar atau format tidak cukup efisien.
- Target ukuran dapat diterapkan secara global pada batch.

Algoritme pencarian kualitas harus dibatasi jumlah percobaannya agar tidak membuat browser lambat atau menghabiskan memori.

### 9.6 Resize

Pengguna dapat mengubah dimensi gambar dengan cara berikut:

- menetapkan lebar maksimum;
- menetapkan tinggi maksimum;
- menetapkan lebar dan tinggi tertentu;
- memilih persentase skala;
- mempertahankan rasio aspek secara bawaan.

Aturan resize:

- Gambar tidak diperbesar secara bawaan.
- Perbesaran hanya dilakukan bila pengguna secara eksplisit memilih dimensi yang lebih besar, dan antarmuka harus memberi tahu bahwa perbesaran tidak menambah detail.
- Dimensi hasil ditampilkan sebelum unduhan.
- Nilai nol, negatif, bukan angka, atau terlalu besar ditolak dengan pesan yang jelas.
- Orientasi gambar dari EXIF harus diterapkan sebelum metadata dihapus, agar foto potret tidak menjadi miring atau terbalik.

### 9.7 Perbandingan sebelum dan sesudah

Setiap hasil perlu dapat diperiksa sebelum diunduh.

- Tampilan berdampingan atau slider geser untuk membandingkan gambar asli dan hasil.
- Zoom untuk memeriksa detail, terutama pada teks, tepi, dan area gradasi.
- Informasi ukuran berkas, dimensi, dan format untuk kedua versi.
- Persentase perubahan ukuran.
- Peringatan visual bila hasil lebih besar.
- Pada ponsel, perbandingan tetap dapat digunakan dengan sentuhan tanpa menggeser halaman secara tidak sengaja.

Pratinjau tidak boleh mengklaim kualitas piksel yang tidak sebenarnya. Bila pratinjau diperkecil oleh layar, pengguna tetap dapat memperbesar tampilan untuk memeriksa detail.

### 9.8 Metadata dan EXIF

Metadata EXIF dihapus secara bawaan dari hasil.

Metadata yang termasuk dalam penghapusan antara lain:

- lokasi GPS;
- waktu pengambilan;
- merek dan model perangkat;
- nomor seri perangkat bila ada;
- komentar dan data pribadi lain yang tertanam.

Aturan tambahan:

- Orientasi EXIF diterapkan ke piksel sebelum metadata dibuang.
- Profil warna dan informasi yang diperlukan untuk tampilan yang benar perlu ditinjau secara teknis. Penghapusan metadata tidak boleh diam-diam mengubah warna secara drastis.
- Pengguna boleh memilih mempertahankan metadata; pilihan itu harus eksplisit (tidak pernah menjadi bawaan) dan disertai peringatan privasi yang menyebut risiko lokasi dan informasi perangkat ikut terkirim.
- Antarmuka harus membedakan antara metadata yang berhasil dihapus dan metadata yang tidak dapat diperiksa.
- Lygopix tidak boleh menjanjikan penghapusan semua metadata bila format atau browser tidak memungkinkan verifikasi tersebut.

Aturan ini adalah keputusan khusus 3 (§2.3): hapus secara bawaan, pertahankan hanya atas pilihan eksplisit dengan peringatan, dan orientasi EXIF diterapkan ke piksel sebelum metadata dihapus.

### 9.9 Nama berkas keluaran

Pengguna dapat mengatur pola nama hasil.

Pola bawaan adalah `nama-asli-lygopix` (§2.3 keputusan 7):

- nama asli dipertahankan;
- akhiran `-lygopix` ditambahkan;
- ekstensi mengikuti format keluaran.

Contoh: `foto-produk.jpg` yang dikeluarkan sebagai WebP menjadi `foto-produk-lygopix.webp`.

Kemampuan yang diharapkan:

- pratinjau nama hasil sebelum unduh;
- penanganan nama duplikat dengan nomor urut;
- pembersihan karakter yang tidak aman untuk nama berkas;
- pilihan mempertahankan nama asli tanpa akhiran;
- nama di dalam ZIP sama dengan nama yang ditampilkan di antarmuka.

### 9.10 Unduhan

Pengguna dapat:

- mengunduh satu hasil;
- mengunduh semua hasil yang selesai sebagai ZIP;
- mengunduh berkas asli bila hasil kompresi lebih besar dan pengguna memilihnya;
- mengunduh ulang tanpa memproses ulang selama hasil masih tersedia di sesi halaman.

Aturan unduhan:

- Berkas gagal tidak dimasukkan ke ZIP.
- ZIP tidak boleh berisi nama duplikat yang saling menimpa.
- Bila pembuatan ZIP gagal karena memori, pengguna tetap dapat mengunduh hasil satu per satu.
- Nama ZIP harus jelas, misalnya `lygopix-results.zip`, kecuali Naufal menentukan pola lain.
- Lygopix tidak boleh memulai unduhan otomatis tanpa tindakan pengguna.

### 9.11 Hasil yang lebih besar

Kompresi tidak selalu menghasilkan berkas yang lebih kecil, terutama pada PNG yang sudah teroptimasi, gambar kecil, atau perubahan format yang tidak cocok.

Dalam keadaan tersebut Lygopix harus:

- menampilkan ukuran asli dan hasil secara berdampingan;
- menandai hasil sebagai lebih besar, bukan sebagai penghematan;
- menawarkan unduhan berkas asli;
- menyarankan perubahan pengaturan yang relevan, misalnya format lain, kualitas lebih rendah, atau resize;
- tidak memasukkan hasil yang lebih besar ke ringkasan penghematan seolah-olah itu keberhasilan.

Pengguna tetap boleh mengunduh hasil yang lebih besar bila memang menginginkan format atau dimensi tersebut.

## 10. Alur UX

### 10.1 Alur utama satu berkas

1. Pengguna membuka Lygopix dan langsung melihat alat kerja; penjelasan produk tersedia di bawah alat.
2. Pengguna menyeret, menempel, atau memilih gambar.
3. Lygopix menampilkan pratinjau, nama, format, dimensi, dan ukuran asli.
4. Pengguna memilih format keluaran, kualitas, resize, atau target ukuran.
5. Lygopix memproses gambar dan menampilkan hasil serta perbandingan.
6. Pengguna memeriksa kualitas dan ukuran.
7. Pengguna mengunduh hasil atau mengubah pengaturan.

### 10.2 Alur batch

1. Pengguna memasukkan banyak gambar.
2. Lygopix menampilkan daftar berkas dan menandai berkas yang tidak didukung.
3. Pengguna mengatur pilihan global.
4. Pengguna memulai kompresi.
5. Status setiap berkas diperbarui selama pemrosesan.
6. Pengguna memeriksa ringkasan dan berkas yang gagal atau membesar.
7. Pengguna mengunduh hasil individual atau ZIP.

### 10.3 Keadaan antarmuka

Antarmuka harus memiliki keadaan yang jelas untuk:

- belum ada berkas;
- berkas sedang diseret di atas area drop;
- berkas menunggu;
- pemrosesan berjalan;
- pemrosesan dibatalkan;
- semua berkas selesai;
- sebagian berkas gagal;
- hasil lebih besar;
- target ukuran tidak tercapai;
- format keluaran tidak didukung browser;
- memori atau ukuran berkas melewati batas teknis.

Pesan kesalahan harus menyebut tindakan berikutnya yang dapat dilakukan pengguna, bukan hanya kode kesalahan.

## 11. Input, output, dan ekspor

### 11.1 Input

- Berkas gambar JPEG, PNG, WebP, AVIF, dan HEIC (masukan saja; decoder dimuat saat berkas HEIC dimasukkan).
- Satu atau banyak berkas.
- Gambar dari pemilih berkas, drag-and-drop, dan clipboard bila tersedia.
- Pengaturan format, kualitas, dimensi, target ukuran, metadata, dan nama keluaran.

### 11.2 Output

- Berkas gambar hasil kompresi dalam format yang dipilih.
- Informasi ukuran, dimensi, format, dan selisih ukuran.
- ZIP untuk banyak hasil.
- Berkas asli sebagai pilihan unduhan bila hasil tidak lebih baik.

### 11.3 Ekspor

Ekspor V1 terbatas pada berkas gambar dan ZIP. Lygopix tidak mengekspor laporan, preset, atau riwayat ke layanan lain.

Pengaturan yang dipakai dapat ditampilkan di antarmuka, tetapi tidak perlu disimpan setelah halaman ditutup. Penyimpanan preferensi lokal hanya boleh dilakukan bila tidak menyimpan isi gambar atau metadata pribadi.

## 12. Aturan kualitas dan validasi

### 12.1 Validasi berkas

- Jenis berkas diperiksa dari isi berkas bila memungkinkan, bukan hanya ekstensi.
- Berkas kosong ditolak.
- Berkas rusak atau tidak dapat didekode ditandai gagal.
- Dimensi gambar yang sangat besar diperiksa sebelum pemrosesan penuh untuk mencegah browser kehabisan memori.
- Animasi pada format yang mendukungnya harus ditangani secara eksplisit. Bila hanya bingkai pertama yang diproses, pengguna harus diberi tahu sebelum mengunduh.

### 12.2 Batas ukuran dan memori

Batas V1 adalah keputusan produk (§2.3 keputusan 2), bukan angka yang menunggu pengujian:

- 50 MB per berkas;
- 100 megapiksel per gambar;
- 50 berkas per batch;
- 500 MB total batch;
- pemrosesan satu berkas pada satu waktu.

Perilaku saat batas dilewati:

- Berkas yang melewati batas per berkas atau per gambar ditolak per berkas dengan penjelasan batas mana yang dilewati, nilai berkas itu, dan tindakan yang dapat dilakukan pengguna. Berkas lain dalam batch tetap diproses.
- Berkas yang membuat batch melewati 50 berkas atau 500 MB ditolak dengan penjelasan yang sama; berkas yang sudah masuk tetap dapat diproses.
- Penolakan tidak boleh disamarkan sebagai batas paket berbayar dan tidak boleh menggagalkan seluruh batch.
- Bila memori perangkat habis di tengah pemrosesan, berkas terkait ditandai gagal dengan alasan memori, hasil berkas lain tetap tersedia, dan pengguna dapat mencoba lagi dengan berkas atau dimensi lebih kecil.

Angka di atas adalah batas yang dituju. Batas yang diiklankan kepada pengguna — terutama di ponsel, tempat batas canvas dan memori tab lebih rendah — ditentukan hasil SPIKE memori ponsel (§15.1). Bila spike menunjukkan angka penuh tidak sanggup di perangkat atau browser tertentu, batas yang diiklankan untuk perangkat/browser itu diturunkan, copy dan pesan penolakan mengikuti angka yang diiklankan, dan selisihnya dicatat di dokumen teknis. Copy tidak boleh mengiklankan 100 megapiksel atau 500 MB di perangkat yang belum terbukti sanggup.

### 12.3 Kualitas hasil

- Hasil tidak boleh berubah orientasi secara tidak sengaja.
- Transparansi tidak boleh hilang tanpa peringatan.
- Warna tidak boleh berubah secara mencolok tanpa penjelasan teknis yang dapat diterima.
- Teks kecil dan tepi tajam perlu menjadi bagian dari pengujian kualitas.
- Preset bawaan tidak boleh menghasilkan artefak berat pada foto umum.
- Estimasi ukuran harus dibedakan dari ukuran hasil sebenarnya.

### 12.4 Kegagalan per berkas

Setiap kegagalan dicatat pada berkas terkait dengan kategori yang dapat dipahami:

- format tidak didukung;
- berkas rusak;
- berkas terlalu besar;
- dimensi terlalu besar;
- memori tidak cukup;
- format keluaran tidak didukung;
- target ukuran tidak tercapai;
- pembuatan ZIP gagal.

Kegagalan satu berkas tidak menghapus hasil berkas lain.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas

- Semua tindakan utama dapat dilakukan dengan keyboard.
- Area drop memiliki alternatif tombol pilih berkas yang jelas.
- Fokus keyboard terlihat.
- Label kontrol terhubung dengan elemen formulir yang sesuai.
- Slider kualitas memiliki nilai numerik yang dapat dibaca dan diubah.
- Status pemrosesan dan kesalahan diumumkan secara sopan kepada teknologi bantu tanpa membanjiri pengguna.
- Informasi tidak disampaikan hanya melalui warna.
- Kontras teks dan kontrol memenuhi kebutuhan keterbacaan yang wajar.
- Target sentuh pada ponsel cukup besar.
- Animasi menghormati preferensi pengurangan gerak.
- Perbandingan sebelum-sesudah tetap dapat dipahami melalui informasi numerik, bukan hanya visual.

### 13.2 Responsif

- Desktop menampilkan daftar batch, pengaturan, dan pratinjau tanpa membuat pengguna kehilangan konteks.
- Tablet menyesuaikan panel pengaturan tanpa menutupi hasil.
- Ponsel memakai alur vertikal: masukkan berkas, atur, proses, periksa, unduh.
- Tombol unduh utama tetap mudah ditemukan setelah pemrosesan selesai.
- Nama berkas panjang tidak merusak tata letak.
- Tabel atau daftar batch tidak memaksa gulir horizontal untuk informasi penting.

## 14. Privasi dan keamanan

Berdasarkan keputusan proses lokal penuh (§2.3 keputusan 1):

- Gambar tidak diunggah ke server.
- Gambar tidak disimpan ke penyimpanan persisten browser secara bawaan.
- Hasil hanya hidup selama sesi halaman, kecuali pengguna mengunduhnya.
- Metadata dihapus secara bawaan; mempertahankannya hanya atas pilihan eksplisit pengguna dengan peringatan privasi, dan orientasi EXIF diterapkan sebelum metadata dihapus.
- Font, ikon, dan decoder dimuat dari aset sendiri; decoder HEIC hanya dimuat saat berkas HEIC dimasukkan.
- Analitik hanya mencatat hitungan agregat tanpa cookie: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Analitik tidak menerima nama berkas, gambar, metadata, isi hasil pengguna, alamat IP yang disimpan, atau sidik jari browser.
- Sinyal Do Not Track dihormati.
- Skrip pihak ketiga tidak boleh memiliki akses ke berkas pengguna.
- Kebijakan keamanan konten dan header keamanan perlu dirancang agar halaman tidak memuat sumber yang tidak diperlukan.

Keamanan berkas:

- Berkas gambar diperlakukan sebagai data tidak tepercaya.
- Dekode gambar tidak boleh menjalankan skrip yang tertanam.
- Nama berkas dibersihkan sebelum dipakai dalam unduhan dan ZIP.
- Batas dimensi dan ukuran diterapkan untuk mengurangi risiko kehabisan memori.
- Kesalahan dekode tidak boleh membuat halaman tidak dapat digunakan.

Klaim privasi pada halaman harus sesuai dengan implementasi dan hasil pemeriksaan jaringan. Lygopix tidak boleh menulis “100% privat” bila analitik agregat, font eksternal, atau permintaan jaringan lain belum dijelaskan dengan jujur.

## 15. Arahan teknis

Arahan berikut adalah kebutuhan produk dan batas implementasi dalam kerangka bersama (§2.2), bukan arsitektur yang masih terbuka:

- Satu monorepo keluarga produk; stack SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static. Tidak ada server aplikasi dan tidak ada database.
- Pemrosesan gambar dilakukan lokal penuh di browser; tidak ada unggahan berkas ke server dalam keadaan apa pun.
- Berkas batch diproses satu per satu. Pemrosesan berat sebaiknya tidak memblokir antarmuka utama, dan pengguna dapat membatalkan batch; hasil yang sudah selesai tetap dapat diunduh.
- Kemampuan baca dan tulis format diperiksa saat runtime karena dukungan browser berbeda. Decoder HEIC dimuat hanya saat berkas HEIC dimasukkan.
- Hasil antara yang besar dilepas dari memori setelah tidak diperlukan, termasuk antara berkas dalam batch.
- Pembuatan ZIP dilakukan lokal.
- Tema terang/gelap mengikuti perangkat dengan pilihan manual yang disimpan; Manrope, JetBrains Mono, dan Lucide di-host sendiri.
- Diterbitkan di Vercel sebagai proyek tersendiri untuk subdomain Lygopix.
- Aplikasi tetap berfungsi untuk tugas inti tanpa akun dan tanpa server aplikasi.
- Kegagalan satu codec tidak boleh membuat seluruh alat tidak dapat dibuka.
- Pengujian mencakup dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel.
- Keputusan library, codec, dan strategi fallback dicatat dalam dokumen teknis setelah SPIKE di §15.1 selesai.
- Gerbang kualitas sebelum rilis: `check`, lint, tes, dan build lulus, ditambah Pengecekan menyeluruh di desktop, tablet, dan ponsel.

Target kinerja awal yang perlu divalidasi:

- Halaman alat dapat digunakan tanpa menunggu aset pemasaran besar atau decoder HEIC.
- Antarmuka tetap merespons selama batch diproses satu per satu.
- Pengguna dapat membatalkan proses batch.
- Pratinjau hasil muncul tanpa mengunduh berkas terlebih dahulu.

Angka kinerja final tidak ditetapkan dalam PRD ini sebelum ada pengukuran pada perangkat dan berkas uji yang disepakati.

### 15.1 SPIKE kelayakan — gerbang sebelum bangun

Tiga hal berikut kelayakannya belum diputuskan. Ketiganya bukan janji V1 dan bukan pertanyaan produk yang menunggu jawaban baru; ketiganya adalah SPIKE yang harus selesai dan tercatat hasilnya sebelum fitur terkait dibangun dan sebelum copy apa pun mengiklankannya. Hasil spike menentukan format dan batas yang diiklankan. Bila spike gagal, pilihan tindak lanjutnya — menurunkan batas yang diiklankan, menunda format di browser tertentu, atau mengganti pendekatan — dibawa ke Naufal sebelum janji diterbitkan, bukan diputuskan diam-diam saat implementasi.

**SPIKE 1 — Codec WASM untuk keluaran AVIF dan WebP di Safari.**
Safari tidak menyediakan encoder AVIF/WebP bawaan yang dapat diandalkan untuk keluaran, jadi keluaran AVIF/WebP di Safari memerlukan codec WASM. Spike membuktikan: codec yang dipilih dan lisensinya; ukuran unduhan dan waktu muatnya; waktu encode gambar uji nyata di Safari desktop dan ponsel; kualitas dan ukuran hasil dibanding encoder bawaan browser lain; dan perilaku gagalnya. Gerbang: keluaran AVIF/WebP hanya diiklankan untuk Safari bila codec terbukti layak pada ukuran, kinerja, dan lisensi; bila tidak, pilihan format itu dinonaktifkan di Safari dengan penjelasan, dan copy tidak menyebutnya tersedia di semua browser.

**SPIKE 2 — Decoder HEIC dan lisensi/paten HEVC.**
HEIC memakai kompresi HEVC yang terkait paten dan lisensi. Spike membuktikan: decoder yang dipilih dan lisensinya, termasuk penilaian risiko paten HEVC untuk pemakaian dan distribusi decoder di browser; ukuran decoder dan pemuatan malasnya hanya saat berkas HEIC dimasukkan; keberhasilan dekode berkas HEIC nyata dari perangkat Apple, termasuk orientasi dan warna; dan kinerja di ponsel. Gerbang: masukan HEIC hanya diiklankan bila decoder terbukti bekerja dan penilaian lisensi/patennya tercatat dapat diterima; bila tidak, HEIC ditunda dari klaim V1 dan berkas HEIC ditolak dengan penjelasan, bukan gagal diam-diam.

**SPIKE 3 — Batas memori ponsel terhadap 100 megapiksel dan batch 500 MB.**
Batas canvas dan memori tab di ponsel — termasuk canvas iOS yang jauh di bawah 100 megapiksel — dapat membuat angka keputusan (§2.3 keputusan 2) tidak sanggup di perangkat nyata. Spike mengukur di ponsel kelas bawah dan menengah: gambar terbesar yang dapat didekode dan di-encode tanpa tab tertutup, perilaku batch 50 berkas/500 MB yang diproses satu per satu dengan pelepasan memori antarberkas, dan titik gagalnya. Gerbang: batas yang diiklankan per perangkat/browser mengikuti hasil pengukuran ini. Bila 100 megapiksel atau 500 MB tidak sanggup di ponsel tertentu, batas yang diiklankan untuk ponsel itu diturunkan dan penolakan per berkas mengikuti angka yang diiklankan; copy tidak mengiklankan angka penuh di perangkat yang belum terbukti sanggup.

## 16. Integrasi halaman pusat

- Lygopix diterbitkan di subdomain `lygopix.[domain-pusat]`; nama dan domain halaman pusat belum diputuskan.
- Halaman pusat menampilkan Lygopix sebagai produk yang setara dengan produk lain.
- Kartu atau tautan Lygopix menjelaskan fungsi image compressor secara singkat dan jujur.
- Halaman Lygopix menyediakan tautan kembali ke halaman pusat.
- Token antarmuka Lygopix bersumber dari DTCG JSON dan dapat diekspor menjadi CSS variables serta Tailwind v4 untuk konsistensi keluarga produk.
- Praximorph V1 yang berbasis aturan lokal tidak menjadi ketergantungan fungsi inti Lygopix.
- Navigasi keluarga produk tidak mengganggu alur kompresi.
- Nama, logo, dan bahasa visual Lygopix mengikuti identitas keluarga tanpa mengorbankan kejelasan alat.
- Tautan dari produk lain hanya ditampilkan bila relevan, misalnya dari alat yang menghasilkan gambar dan mungkin memerlukan kompresi lanjutan.
- Lygopix tidak mengimpor berkas pengguna dari produk lain tanpa tindakan dan persetujuan eksplisit pengguna.

## 17. Metrik sukses

Metrik Lygopix hanya berupa hitungan agregat yang diizinkan keputusan bersama (§2.1 butir 6): kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan, tanpa cookie, tanpa pihak ketiga, dan dengan Do Not Track dihormati. Tidak ada metrik sesi, perilaku per pengguna, atau isi berkas.

### 17.1 Metrik agregat yang dicatat

- Jumlah kunjungan ke Lygopix, dirinci menurut bahasa (`/id/` dan `/en/`).
- Jumlah ekspor menurut jenisnya: unduhan berkas tunggal dan unduhan ZIP.
- Domain asal kunjungan, dirinci sebagai domain saja tanpa alamat halaman penuh.
- Perbandingan jumlah kunjungan dan jumlah ekspor dari waktu ke waktu sebagai hitungan agregat kasar, bukan sebagai tingkat keberhasilan per sesi atau per pengguna.

### 17.2 Yang tidak diukur lewat analitik

Hal berikut tidak dapat dan tidak boleh diukur dari analitik agregat di atas, dan PRD ini tidak menuntutnya:

- persentase sesi atau pengguna yang berhasil mengunduh;
- persentase berkas yang selesai, gagal, membesar, atau mencapai target ukuran;
- median penghematan ukuran;
- waktu dari berkas dimasukkan sampai hasil siap;
- format, dimensi, atau nama berkas pengguna.

Kualitas kompresi, kegagalan per format, hasil yang membesar, pencapaian target, dan kegagalan memori dinilai lewat pengujian dengan berkas uji dan perangkat nyata sebelum rilis (§15.1, §22) serta laporan sukarela pengguna, bukan lewat pelacakan perilaku.

### 17.3 Batasan pengukuran

- Analitik tidak mengumpulkan isi gambar, metadata, nama berkas, isi hasil pengguna, alamat IP yang disimpan, atau sidik jari browser.
- Sinyal Do Not Track menghentikan pencatatan.
- Pengukuran tidak boleh mengubah janji proses lokal penuh menjadi pengunggahan tersembunyi. Bila suatu metrik memerlukan data di luar lima medan agregat di atas, metrik itu tidak dicatat.

## 18. Risiko

### 18.1 Dukungan format tidak merata

Browser target resmi V1 adalah dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel (§2.3 keputusan 8). Keluaran AVIF dan WebP di Safari memerlukan codec WASM yang kelayakannya belum terbukti. Mitigasi: SPIKE 1 sebagai gerbang sebelum bangun (§15.1), deteksi kemampuan saat runtime, label yang jelas, format yang diiklankan mengikuti hasil spike, dan tidak ada penggantian format diam-diam.

### 18.2 Memori perangkat terbatas

Gambar 100 megapiksel dan batch 500 MB dapat membuat tab ponsel lambat atau tertutup; batas canvas iOS berada jauh di bawah 100 megapiksel. Mitigasi: SPIKE 3 sebagai gerbang sebelum bangun (§15.1), pemrosesan satu per satu dengan pelepasan memori antarberkas, penolakan per berkas dengan penjelasan, pembatalan, dan batas yang diiklankan mengikuti hasil spike per perangkat/browser.

### 18.3 Kualitas visual menurun

Kompresi agresif dapat merusak teks, wajah, gradasi, dan detail produk. Mitigasi: preset yang diuji, perbandingan visual, zoom, dan kendali kualitas.

### 18.4 Hasil lebih besar

Sebagian gambar sudah teroptimasi. Mitigasi: peringatan jujur, pilihan berkas asli, dan saran pengaturan lain.

### 18.5 Metadata tidak sepenuhnya terhapus

Format dan codec dapat mempertahankan sebagian metadata. Mitigasi: pengujian keluaran per format dan bahasa antarmuka yang tidak melebih-lebihkan.

### 18.6 Warna dan orientasi berubah

Penghapusan metadata dan konversi format dapat memengaruhi orientasi atau profil warna. Mitigasi: terapkan orientasi sebelum metadata dibuang dan uji foto dari berbagai perangkat.

### 18.7 ZIP besar gagal dibuat

Mengumpulkan banyak hasil dalam memori dapat gagal. Mitigasi: unduhan individual tetap tersedia dan kegagalan ZIP tidak menghapus hasil.

### 18.8 Klaim privasi tidak sesuai implementasi

Analitik agregat, font, atau skrip eksternal dapat melemahkan klaim lokal bila tidak dijelaskan. Mitigasi: batasi analitik pada hitungan agregat yang telah diputuskan, audit permintaan jaringan, dan samakan copy dengan perilaku sebenarnya.

### 18.9 Decoder HEIC dan paten HEVC

Masukan HEIC bergantung pada decoder pihak ketiga dan kompresi HEVC yang terkait paten/lisensi; decoder yang bekerja belum tentu aman didistribusikan. Mitigasi: SPIKE 2 sebagai gerbang sebelum bangun (§15.1) yang mencatat pilihan decoder, lisensinya, dan penilaian risiko paten; HEIC hanya diiklankan bila gerbang itu lulus, dan decoder dimuat hanya saat berkas HEIC dimasukkan.

## 19. Di luar ruang lingkup V1

- Akun dan penyimpanan cloud.
- Pemrosesan server-side.
- Editor foto dan penghapus latar.
- Peningkatan resolusi berbasis AI.
- Format RAW, TIFF, dan GIF animasi.
- Keluaran HEIC (HEIC hanya masukan di V1).
- API publik dan integrasi CMS.
- Preset yang dibagikan antarperangkat.
- Riwayat hasil setelah halaman ditutup.
- Watermark dan penambahan teks.
- Kompresi video.
- Pengoptimalan khusus untuk platform tertentu di luar target ukuran dan dimensi umum.

Item di atas dapat dipertimbangkan kembali setelah V1 terbukti berguna dan batas teknisnya dipahami.

## 20. Pertanyaan terbuka untuk Naufal

Tidak ada pertanyaan produk khusus Lygopix yang tersisa; sembilan keputusan di §2.3 sudah final. Yang masih terbuka bukan keputusan produk, melainkan bukti kelayakan: tiga SPIKE di §15.1 (codec WASM AVIF/WebP di Safari, decoder HEIC dan paten HEVC, batas memori ponsel) adalah gerbang sebelum bangun, dan hasilnyalah yang menentukan format serta batas yang diiklankan. Nama dan domain halaman pusat dibahas terpisah dan harus diputuskan sebelum rilis pertama.

## 21. Kriteria penerimaan

### 21.1 Masukan dan batch

- Pengguna dapat memasukkan satu gambar melalui drag-and-drop dan tombol pilih berkas.
- Pengguna dapat memasukkan banyak gambar dalam satu batch.
- Berkas yang tidak didukung ditandai gagal tanpa menghentikan berkas lain.
- Pengguna dapat menghapus berkas dari antrean dan menambahkan berkas lain.
- Pengguna dapat membatalkan pemrosesan batch dan tetap mengunduh hasil yang sudah selesai.

### 21.2 Format dan pengaturan

- JPEG dan PNG dapat dimasukkan dan dikeluarkan; WebP dan AVIF tersedia sebagai pilihan keluaran di browser yang lulus SPIKE 1 (§15.1), dan HEIC diterima sebagai masukan saja.
- Format keluaran bawaan adalah format asli berkas, kecuali masukan HEIC yang format keluarannya dipilih pengguna secara eksplisit.
- Format keluaran yang tidak tersedia di browser pengguna dinonaktifkan atau disembunyikan dengan penjelasan dan tidak diganti diam-diam.
- Pengguna dapat memilih preset Tinggi, Seimbang, atau Kecil dan mengatur slider kualitas, dengan nilai yang berlaku selalu terlihat, dan melihat perubahan hasil.
- Pengguna dapat mengubah dimensi dengan rasio aspek yang dipertahankan secara bawaan.
- Pengguna dapat menetapkan target ukuran dan melihat apakah target tercapai.
- Gambar transparan yang diubah ke JPEG menampilkan peringatan atau pilihan latar yang jelas.

### 21.3 Hasil dan kejujuran ukuran

- Setiap hasil menampilkan ukuran asli, ukuran hasil, dimensi asli, dimensi hasil, format, dan persentase perubahan.
- Hasil yang lebih besar ditandai secara jelas dan tidak dihitung sebagai penghematan.
- Pengguna dapat mengunduh berkas asli bila hasil lebih besar.
- Ringkasan batch hanya menghitung penghematan dari hasil yang benar-benar lebih kecil, atau menjelaskan metode hitungnya secara terbuka.

### 21.4 Metadata

- Secara bawaan, metadata termasuk GPS dan informasi perangkat tidak ditemukan pada hasil uji untuk format yang dinyatakan mendukung penghapusan metadata.
- Mempertahankan metadata hanya terjadi atas pilihan eksplisit pengguna, dan pilihan itu menampilkan peringatan privasi sebelum pemrosesan.
- Foto dengan orientasi EXIF tampil dan terunduh dengan orientasi yang benar, baik metadata dihapus maupun dipertahankan.
- Antarmuka tidak mengklaim metadata terhapus bila hasil tidak dapat diverifikasi.

### 21.5 Unduhan

- Pengguna dapat mengunduh hasil satu per satu.
- Pengguna dapat mengunduh semua hasil selesai dalam ZIP.
- Nama berkas di ZIP tidak saling menimpa.
- Kegagalan ZIP tidak menghapus hasil dan tidak menghalangi unduhan individual.

### 21.6 Privasi dan keamanan

- Pemeriksaan jaringan menunjukkan gambar pengguna tidak diunggah ke server dan tidak ada pemrosesan server-side, sesuai keputusan proses lokal penuh.
- Analitik hanya mengirim hitungan agregat tanpa cookie untuk kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Nama berkas, gambar, metadata, isi hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dikirim ke analitik.
- Sinyal Do Not Track menghentikan pencatatan analitik.
- Berkas rusak atau bukan gambar tidak membuat halaman berhenti bekerja.
- Berkas di atas 50 MB, gambar di atas 100 megapiksel, berkas ke-51, dan berkas yang membuat batch melewati 500 MB masing-masing ditolak per berkas dengan penjelasan batas yang dilewati, sementara berkas lain tetap diproses; batas yang diiklankan di ponsel mengikuti hasil SPIKE 3.

### 21.7 Aksesibilitas dan responsif

- Alur utama dapat diselesaikan dengan keyboard.
- Status dan kesalahan dapat dipahami tanpa mengandalkan warna saja.
- Alur utama dapat diselesaikan pada lebar ponsel tanpa gulir horizontal untuk kontrol penting.
- Perbandingan sebelum-sesudah dapat digunakan di desktop dan ponsel.

### 21.8 Bahasa, halaman, lisensi, dan integrasi keluarga produk

- Lygopix tersedia dalam bahasa Indonesia dan Inggris sejak V1; bahasa awal mengikuti browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
- Membuka Lygopix langsung menampilkan alat kerja, dengan penjelasan produk di bawah alat.
- Lygopix diterbitkan di subdomain `lygopix.[domain-pusat]` setelah nama dan domain halaman pusat diputuskan.
- Lygopix dapat dicapai dari halaman pusat dan menyediakan jalan kembali ke halaman pusat.
- Lisensi kode yang diterbitkan adalah AGPL-3.0.
- Copy hak pakai menyatakan hasil pengguna bebas dipakai komersial tanpa atribusi, dengan pengecualian aset unggahan dan font pihak ketiga yang tetap mengikuti hak aslinya.
- Token antarmuka bersumber dari DTCG JSON dan ekspor CSS variables serta Tailwind v4 yang dihasilkan sesuai token tersebut.
- Fungsi inti Lygopix tidak bergantung pada API AI; Praximorph V1 berbasis aturan lokal.
- Copy Lygopix tidak menyatakan produk ini sebagai fitur bawahan dari Valchora.
- Lygopix dibangun di monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static, tanpa server aplikasi dan tanpa database.
- Tema terang/gelap mengikuti perangkat dan pilihan manual pengguna tersimpan; Manrope, JetBrains Mono, dan Lucide di-host sendiri tanpa permintaan ke pihak ketiga.
- Lygopix diterbitkan di Vercel sebagai proyek tersendiri untuk subdomaannya.
- Gerbang kualitas lulus sebelum rilis: `check`, lint, tes, build, dan Pengecekan menyeluruh di desktop, tablet, dan ponsel.
- Alur utama lulus uji pada dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel, dengan format dan batas yang diiklankan sesuai hasil SPIKE §15.1 untuk tiap browser/perangkat.

### 21.9 Satu kriteria per keputusan khusus Lygopix

Setiap keputusan khusus di §2.3 memiliki kriteria penerimaan tersendiri:

1. **Proses lokal penuh:** pemeriksaan jaringan selama memasukkan, memproses, dan mengunduh berkas uji menunjukkan tidak ada unggahan gambar atau hasil ke server, dan alat tetap bekerja untuk tugas inti tanpa server aplikasi.
2. **Batas teknis:** berkas uji di atas 50 MB, gambar di atas 100 megapiksel, berkas ke-51 dalam batch, dan berkas yang membuat total batch melewati 500 MB masing-masing ditolak per berkas dengan penjelasan batas yang dilewati; berkas lain dalam batch tetap selesai, pemrosesan berjalan satu per satu, dan batas yang diiklankan di ponsel sama dengan hasil SPIKE 3.
3. **Metadata:** hasil bawaan dari berkas uji ber-GPS dan berinformasi perangkat tidak memuat metadata itu; mempertahankannya memerlukan pilihan eksplisit dengan peringatan privasi; dan foto berorientasi EXIF terunduh dengan orientasi benar pada kedua pilihan.
4. **Kualitas:** preset Tinggi, Seimbang, dan Kecil serta slider tersedia untuk format lossy, nilai kualitas yang berlaku selalu terlihat termasuk nilai di balik preset, dan mengubahnya memperbarui hasil.
5. **Resize tidak otomatis:** saat target ukuran tidak tercapai lewat kualitas, dimensi hasil tidak berubah sebelum pengguna menyetujui tawaran resize yang ditampilkan; menolak tawaran itu mempertahankan dimensi asli.
6. **Format keluaran:** berkas JPEG, PNG, WebP, dan AVIF masing-masing menghasilkan keluaran berformat sama secara bawaan; WebP dan AVIF dapat dipilih sebagai keluaran di browser yang lulus SPIKE 1; dan tidak ada penggantian format diam-diam.
7. **Nama keluaran:** berkas `foto-produk.jpg` menghasilkan `foto-produk-lygopix.jpg` secara bawaan, ekstensi mengikuti format keluaran yang dipilih, dan nama di ZIP sama dengan nama yang ditampilkan.
8. **Browser target:** alur utama (masukkan, atur, proses, bandingkan, unduh tunggal dan ZIP) lulus pada dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel.
9. **HEIC masukan saja:** berkas HEIC uji dapat dimasukkan dan dikeluarkan sebagai format lain pilihan pengguna, keluaran HEIC tidak ditawarkan, dan decoder HEIC tidak dimuat pada muat halaman awal melainkan hanya setelah berkas HEIC dimasukkan — semuanya hanya diiklankan bila SPIKE 2 lulus.

## 22. Milestone rilis

### Milestone 0 — Keputusan produk (selesai)

- Keputusan bersama, kerangka bersama, dan sembilan keputusan khusus Lygopix diterapkan pada PRD ini (§2).
- Tidak ada pertanyaan produk khusus Lygopix yang tersisa; nama dan domain halaman pusat diputuskan sebelum rilis pertama.

### Milestone 1 — SPIKE kelayakan (gerbang sebelum bangun)

- SPIKE 1: codec WASM untuk keluaran AVIF dan WebP di Safari — pilihan codec, lisensi, ukuran, kinerja, dan kualitas hasil.
- SPIKE 2: decoder HEIC — pilihan decoder, lisensi dan penilaian paten HEVC, pemuatan malas, dekode berkas HEIC nyata termasuk orientasi dan warna.
- SPIKE 3: batas memori ponsel terhadap 100 megapiksel dan batch 500 MB, termasuk batas canvas iOS dan pemrosesan satu per satu.
- Hasil ketiga spike dicatat dan menentukan format serta batas yang diiklankan per browser/perangkat. Fitur yang gerbangnya belum lulus tidak dibangun di atas janji dan tidak diiklankan; tindak lanjut spike yang gagal dibawa ke Naufal.
- Uji baca dan tulis JPEG, PNG, WebP, dan AVIF, masukan HEIC, batch, pembatalan, ZIP, metadata, orientasi, dan transparansi pada browser target.

### Milestone 2 — MVP alat kerja

- Masukan satu berkas dan batch.
- Pengaturan format, kualitas, resize, dan target ukuran.
- Perbandingan sebelum-sesudah.
- Unduhan individual dan ZIP.
- Penanganan kesalahan per berkas.

### Milestone 3 — Penjelasan, bahasa, dan integrasi

- Alat langsung terbuka, dengan penjelasan produk di bawah alat dalam bahasa Indonesia dan Inggris.
- Alamat `/id/` dan `/en/` bekerja, bahasa awal mengikuti browser, dan pengguna dapat mengganti bahasa.
- Subdomain Lygopix, tautan halaman pusat, dan navigasi keluarga produk disiapkan setelah domain pusat diputuskan.
- Token antarmuka DTCG JSON serta ekspor CSS variables dan Tailwind v4 diverifikasi.
- Pemeriksaan klaim proses lokal penuh dan privasi, analitik agregat tanpa cookie dengan Do Not Track, hak pakai hasil, dan lisensi AGPL-3.0.
- Copy format dan batas disamakan dengan hasil SPIKE §15.1; tidak ada format atau angka batas yang diiklankan melebihi bukti spike.
- Pemeriksaan aksesibilitas dan tampilan responsif.

### Milestone 4 — Uji penerimaan

- Uji kriteria penerimaan pada desktop, tablet, dan ponsel.
- Uji gambar foto, tangkapan layar, ilustrasi, gambar transparan, gambar kecil, dan gambar berdimensi besar.
- Perbaiki kegagalan format, memori, orientasi, warna, dan metadata.

### Milestone 5 — Rilis V1

- Lygopix diterbitkan sebagai produk setara dalam keluarga alat desain.
- Halaman pusat diperbarui.
- Batasan format dan teknis yang diketahui didokumentasikan secara jujur.
- Umpan balik pengguna dikumpulkan untuk menentukan prioritas versi berikutnya.
