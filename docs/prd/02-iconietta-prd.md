# PRD Iconietta — Icon dan Favicon Generator

## Status dokumen

- **Produk:** Iconietta
- **Jenis produk:** Icon generator dan favicon generator dalam satu alat
- **Versi dokumen:** 0.3
- **Status:** Disetujui Naufal pada 19 Desember 2026
- **Tanggal:** 19 Desember 2026; disinkronkan 20 Desember 2026 (v0.2 → v0.3) agar sembilan keputusan khusus Iconietta dan kerangka bersama keluarga produk masuk utuh ke seluruh isi PRD
- **Pemilik keputusan produk:** Naufal
- **Konteks:** Iconietta adalah salah satu produk dalam keluarga alat desain Naufal. Semua produk setara dan terhubung melalui halaman pusat. Valchora adalah produk wallpaper yang sudah ada dan tidak dibahas sebagai bagian dari PRD ini.

Keputusan bersama, kerangka bersama, dan sembilan keputusan khusus Iconietta yang ditetapkan Naufal pada 19 Desember 2026 dicatat pada bagian 5 dan berlaku sebagai kepastian V1 di seluruh PRD ini. Yang masih terbuka hanya nama/domain halaman pusat dan mekanisme teknis kirim langsung antar-subdomain (spike sebelum bangun, bagian 5.3 dan 16.2) — keduanya bukan pertanyaan produk Iconietta.

## 1. Ringkasan

Iconietta membantu pengguna membuat ikon sederhana dan mengubahnya menjadi favicon siap pakai tanpa membuat akun. Pengguna dapat mulai dari bentuk geometri, teks atau inisial, atau berkas SVG/PNG miliknya. Alat ini menyediakan pratinjau pada ukuran kecil, pengaturan padding dan safe area, varian terang dan gelap, serta ekspor untuk kebutuhan web dan aplikasi.

Hasil utama Iconietta bukan hanya satu gambar. Produk ini harus menghasilkan paket aset yang benar secara teknis: SVG, PNG dalam beberapa ukuran, ICO, favicon package, web manifest, dan potongan HTML yang dapat langsung dipasang. Pengguna harus dapat memeriksa apakah ikon tetap terbaca pada ukuran 16×16 piksel sebelum mengunduhnya.

Iconietta tidak dimaksudkan menjadi editor ilustrasi lengkap atau perpustakaan ikon pihak ketiga. Fokus V1 adalah membuat tanda visual sederhana yang bersih, konsisten, dan siap digunakan sebagai ikon produk, favicon situs, ikon aplikasi web, atau identitas kecil lainnya.

## 2. Masalah yang diselesaikan

Membuat favicon sering terlihat mudah, tetapi hasil akhirnya mudah bermasalah:

1. Ikon yang terlihat bagus pada ukuran besar menjadi tidak terbaca pada tab browser.
2. Pengguna harus membuat banyak ukuran berkas secara manual.
3. Padding, safe area, dan bentuk maskable sulit diperkirakan tanpa pratinjau khusus.
4. Favicon untuk mode terang dan gelap membutuhkan varian yang berbeda.
5. Potongan HTML, nama berkas, dan web manifest mudah salah ditulis.
6. Mengunggah logo ke layanan pihak ketiga menimbulkan pertanyaan privasi dan hak penggunaan.
7. SVG dari sumber luar dapat membawa font, tautan eksternal, skrip, atau struktur yang tidak aman dan tidak konsisten.
8. Pengguna pemula tidak selalu tahu ukuran apa saja yang benar-benar dibutuhkan.

Iconietta menyelesaikan masalah tersebut dalam satu alur: buat atau unggah tanda, periksa pada ukuran nyata, atur ruang aman, lalu unduh paket yang siap dipasang.

## 3. Target pengguna

### 3.1 Pengguna utama

- Pembuat situs dan aplikasi web yang membutuhkan favicon dan ikon aplikasi.
- Pengembang indie yang membuat produk kecil, alat internal, atau proyek sampingan.
- Desainer yang membutuhkan varian ikon sederhana tanpa membuka editor vektor lengkap.
- Pemilik usaha kecil atau komunitas yang membutuhkan tanda sederhana dari inisial, bentuk, atau logo yang sudah dimiliki.
- Pengguna AI atau pembuat produk digital yang membutuhkan aset ikon konsisten untuk website, aplikasi mobile, dan game.

### 3.2 Pengguna sekunder

- Pengguna yang hanya ingin mengubah logo PNG atau SVG menjadi favicon package.
- Pengguna yang membutuhkan ikon sementara untuk prototipe, staging, dokumentasi, atau halaman pusat produk.
- Pengguna yang sedang menyusun design system dan membutuhkan token serta aset ikon yang konsisten.

### 3.3 Kebutuhan bersama

Pengguna sasaran umumnya ingin hasil cepat, dapat dipahami, dan tidak mengharuskan akun. Mereka mungkin tidak memahami seluruh standar favicon, tetapi tetap membutuhkan berkas yang benar. Antarmuka karena itu harus menjelaskan pilihan teknis dengan bahasa sederhana tanpa menyembunyikan kendali penting.

## 4. Tujuan dan non-tujuan

### 4.1 Tujuan V1

1. Pengguna dapat membuat ikon dari bentuk geometri, teks, atau inisial tanpa aset eksternal.
2. Pengguna dapat mengunggah SVG atau PNG dan mengolahnya secara lokal di browser.
3. Pengguna dapat melihat ikon pada ukuran kecil dan konteks penggunaan nyata sebelum ekspor.
4. Pengguna dapat mengatur padding, safe area, latar, warna, dan varian terang-gelap.
5. Pengguna dapat mengunduh SVG, PNG multi-ukuran, ICO, favicon package, web manifest, dan potongan HTML.
6. Hasil ekspor memiliki nama berkas, dimensi, transparansi, dan struktur paket yang konsisten.
7. Alat dapat digunakan dengan nyaman di desktop, tablet, dan ponsel.
8. Pengguna memahami batas lisensi atas aset yang ia unggah dan font yang ia pilih.

### 4.2 Non-tujuan V1

- Menjadi editor ilustrasi vektor lengkap.
- Menyediakan perpustakaan ikon pihak ketiga.
- Menggambar ikon kompleks dengan pena, node, atau boolean operation tingkat lanjut.
- Menghasilkan logo merek lengkap beserta panduan identitas.
- Menyimpan proyek di server atau menyinkronkan proyek antarperangkat.
- Menyediakan akun, kolaborasi, komentar, atau riwayat versi.
- Menjamin hasil unggahan pengguna bebas dari pelanggaran hak cipta atau merek.
- Menggantikan pemeriksaan manual pada semua browser, sistem operasi, dan perangkat.

## 5. Keputusan produk V1

### 5.1 Keputusan bersama dan kerangka bersama

Keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Iconietta:

1. **Struktur alamat:** keluarga produk memakai satu domain halaman pusat (hub) dengan subdomain untuk tiap produk. Iconietta berada pada subdomainnya sendiri, `iconietta.[domain-pusat]`. Nama dan domain halaman pusat belum diputuskan dan harus diputuskan sebelum rilis pertama.
2. **Halaman:** Iconietta mempunyai halaman produk dan halaman kerja yang terpisah.
3. **Bahasa:** antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
4. **Lisensi kode:** kode Iconietta memakai AGPL-3.0.
5. **Hak hasil:** hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. **Analitik:** analitik buatan sendiri, hanya hitungan agregat tanpa cookie. Data yang boleh dicatat adalah kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi hasil pengguna, alamat IP yang disimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati: bila aktif, tidak ada data analitik yang dikirim.
7. **Format token:** DTCG JSON versi 2025.10 adalah sumber utama token bersama, dengan ekspor CSS variables dan Tailwind v4 yang diturunkan dari token yang sama.
8. **Praximorph V1:** Praximorph menghasilkan design system dengan aturan lokal saja pada V1. Integrasi Iconietta tidak bergantung pada API AI atau akun pengguna.
9. **Kerangka teknis bersama:** satu monorepo untuk semua produk keluarga; stack SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static, tanpa server dan tanpa basis data untuk fungsi produk; tema terang dan gelap mengikuti perangkat dengan pilihan manual yang disimpan; font antarmuka Manrope dan JetBrains Mono serta ikon Lucide, semuanya self-hosted tanpa permintaan ke pihak ketiga; penerbitan di Vercel, satu proyek per subdomain; gerbang kualitas penuh sebelum tiap rilis (check, lint, tests, build, dan Pengecekan menyeluruh).

### 5.2 Sembilan keputusan khusus Iconietta

Sembilan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan merupakan kepastian ruang lingkup V1, bukan opsi:

1. **Font kurasi aman komersial, teks menjadi path:** teks dan inisial memakai font kurasi yang aman untuk penggunaan komersial, dengan nama dan lisensi font dapat dilihat pengguna. Saat ekspor SVG, teks selalu diubah menjadi path, sehingga SVG hasil tidak bergantung pada font di perangkat penerima.
2. **Gradien linear dua warna:** V1 mendukung gradien linear dua warna untuk ikon dan/atau latar, disertai peringatan keterbacaan pada ukuran kecil.
3. **Konfigurasi proyek JSON:** pengguna dapat menyimpan konfigurasi proyek sebagai berkas JSON dan memuatnya kembali pada V1.
4. **URL berbagi state:** pengguna dapat membagikan konfigurasi melalui URL state pada V1. Gambar unggahan tidak ikut dalam URL tersebut, dan batas itu dijelaskan secara eksplisit di antarmuka sebelum pengguna menyalin tautan.
5. **Nama berkas paket:** berkas di dalam paket ZIP memakai nama standar yang tetap (bagian 11.5), sedangkan berkas ZIP itu sendiri dinamai menurut nama produk pengguna.
6. **Varian gelap favicon bawaan aktif:** varian gelap favicon adalah pilihan yang aktif secara bawaan pada V1; pengguna dapat mematikannya secara eksplisit.
7. **Integrasi Praximorph dua jalur:** Iconietta terhubung ke Praximorph melalui tombol kirim langsung dan melalui berkas terstruktur (impor/ekspor), keduanya masuk V1.
8. **Matriks browser:** dukungan resmi V1 adalah dua versi besar terakhir Chrome, Edge, Firefox, dan Safari, di desktop dan ponsel.
9. **Contoh ikon bawaan kurasi:** V1 menyediakan contoh ikon bawaan hasil kurasi yang dapat langsung diubah pengguna, dengan hak pakai yang jelas.

### 5.3 Yang belum diputuskan (bukan pertanyaan produk)

- Nama dan domain halaman pusat: diputuskan sebelum rilis pertama; sampai saat itu alamat memakai pola `iconietta.[domain-pusat]`.
- Mekanisme kirim langsung antar-subdomain (keputusan 5.2 nomor 7): belum diputuskan dan wajib dibuktikan lewat spike teknis sebelum pembangunan integrasi dimulai. PRD ini tidak menjanjikan mekanisme tertentu (misalnya parameter URL, postMessage, atau penyimpanan bersama); spike menentukan mekanismenya, termasuk batas ukuran data dan perilaku bila Praximorph belum tersedia. Jalur berkas terstruktur tidak bergantung pada hasil spike tersebut.
- Mekanisme pengiriman hitungan analitik agregat yang cocok dengan arsitektur tanpa server: dibuktikan lewat spike sebelum bangun, tanpa melanggar batas bagian 5.1 nomor 6. Bila spike tidak menemukan mekanisme yang memenuhi batas itu, analitik tidak dipasang daripada melanggarnya.

## 6. Prinsip produk

### 6.1 Terbaca pada ukuran kecil

Keputusan desain dinilai dari tampilan 16×16 dan 32×32 piksel, bukan hanya dari kanvas besar. Detail yang hilang pada ukuran kecil harus terlihat sejak awal melalui pratinjau.

### 6.2 Satu sumber, banyak keluaran

Pengguna mengedit satu ikon sumber. Iconietta menurunkan ukuran, varian, dan paket berkas dari sumber tersebut agar hasilnya konsisten.

### 6.3 Lokal dan tanpa akun

Pengguna dapat langsung bekerja. Berkas yang diunggah tidak perlu meninggalkan perangkatnya. Tidak ada hambatan pendaftaran untuk fungsi inti.

### 6.4 Pilihan teknis dijelaskan seperlunya

Istilah seperti maskable, safe area, ICO, dan web manifest tetap ditampilkan karena pengguna membutuhkannya, tetapi setiap istilah penting diberi penjelasan singkat dan contoh visual.

### 6.5 Tidak mengarang hak pakai

Iconietta tidak menyatakan logo, font, atau aset unggahan pengguna bebas digunakan. Produk memberi peringatan yang jelas dan membiarkan tanggung jawab hak berada pada pengguna.

### 6.6 Tenang dan langsung

Antarmuka berpusat pada kanvas, pratinjau ukuran kecil, dan ekspor. Dekorasi tidak boleh mengganggu penilaian bentuk, warna, dan keterbacaan ikon.

## 7. User story

1. Sebagai pembuat situs, saya ingin membuat favicon dari inisial produk agar situs saya memiliki identitas pada tab browser.
2. Sebagai pengembang, saya ingin mengunggah logo SVG dan mengunduh favicon package agar tidak perlu membuat setiap ukuran secara manual.
3. Sebagai desainer, saya ingin melihat ikon pada 16×16 piksel agar saya tahu apakah detailnya masih terbaca.
4. Sebagai pemilik produk, saya ingin membuat varian terang dan gelap agar favicon tetap terlihat pada tema browser yang berbeda.
5. Sebagai pembuat aplikasi web, saya ingin menghasilkan ikon maskable dengan safe area yang benar agar ikon tidak terpotong pada layar utama.
6. Sebagai pengguna pemula, saya ingin menerima potongan HTML siap salin agar saya tidak salah menuliskan tautan favicon.
7. Sebagai pengguna yang peduli privasi, saya ingin logo saya diproses lokal agar berkas tidak diunggah ke server.
8. Sebagai pengguna ponsel, saya ingin mengatur ikon dan mengunduh hasilnya tanpa antarmuka yang terpotong atau sulit disentuh.
9. Sebagai pengguna design system, saya ingin membawa warna dan token ikon ke Praximorph agar aset tetap konsisten dengan produk lain.
10. Sebagai pengguna aset pihak ketiga, saya ingin diperingatkan soal lisensi agar saya tidak menganggap semua bahan yang dapat diunggah otomatis bebas dipakai.

## 8. Ruang lingkup MVP

MVP Iconietta mencakup:

- Halaman produk yang menjelaskan fungsi, contoh hasil, privasi lokal, dan tautan ke alat kerja.
- Halaman kerja terpisah dengan kanvas, panel pengaturan, pratinjau konteks, dan panel ekspor.
- Antarmuka bahasa Indonesia dan Inggris sejak V1, dengan alamat `/id/` dan `/en/` serta bahasa awal mengikuti browser.
- Pembuatan ikon dari bentuk geometri dasar.
- Pembuatan ikon dari teks pendek atau inisial.
- Unggah SVG dan PNG lokal.
- Pengaturan warna ikon, warna latar, transparansi, padding, skala, posisi, dan radius sudut latar.
- Safe area untuk ikon biasa dan maskable.
- Varian terang, gelap (aktif secara bawaan), dan maskable.
- Simpan/muat konfigurasi proyek JSON dan URL berbagi state tanpa gambar unggahan.
- Pratinjau ukuran 16, 32, 48, 180, 192, dan 512 piksel.
- Pratinjau konteks tab browser, layar utama, dan ikon aplikasi.
- Ekspor SVG.
- Ekspor PNG dalam ukuran yang dipilih.
- Ekspor ICO multi-ukuran.
- Favicon package dalam ZIP.
- Web manifest.
- Potongan HTML siap salin.
- Gradien linear dua warna untuk ikon dan/atau latar, dengan peringatan keterbacaan ukuran kecil.
- Contoh ikon bawaan kurasi yang dapat langsung diubah.
- Font teks/inisial dari kurasi aman komersial; teks diubah menjadi path saat ekspor SVG.
- Varian gelap favicon yang aktif secara bawaan dan dapat dimatikan pengguna.
- Simpan dan muat konfigurasi proyek sebagai berkas JSON.
- URL berbagi state (gambar unggahan tidak ikut, dan hal itu dijelaskan di antarmuka).
- Nama berkas standar di dalam paket ZIP; berkas ZIP dinamai menurut nama produk pengguna.
- Integrasi Praximorph melalui tombol kirim langsung dan berkas terstruktur.
- Token ikon dalam DTCG JSON 2025.10 sebagai sumber utama, beserta ekspor CSS variables dan Tailwind v4.
- Dukungan resmi dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel.
- Peringatan lisensi untuk aset dan font.
- Antarmuka responsif dan dapat dioperasikan dengan keyboard untuk fungsi inti.

MVP tidak mencakup akun, penyimpanan cloud, kolaborasi, perpustakaan ikon, editor vektor lengkap, atau pembuatan logo berbasis AI.

## 9. Fitur rinci

### 9.1 Memulai ikon

Pengguna dapat memilih salah satu titik awal:

- Kanvas kosong dengan satu bentuk dasar.
- Teks atau inisial.
- Unggah SVG.
- Unggah PNG.
- Contoh ikon bawaan kurasi yang dapat langsung diubah, dibuat khusus untuk Iconietta dengan hak pakai yang jelas.

Pilihan awal tidak boleh mengunci pengguna. Setelah ikon dibuat, pengguna tetap dapat mengganti bentuk, teks, warna, latar, dan sumber aset.

### 9.2 Bentuk dan geometri

V1 menyediakan bentuk dasar yang cukup untuk tanda sederhana:

- Persegi dan persegi membulat.
- Lingkaran dan cincin.
- Segitiga.
- Belah ketupat.
- Garis, palang, dan tanda tambah.
- Bintang sederhana.
- Busur atau potongan lingkaran.
- Bentuk gabungan sederhana dari dua elemen, misalnya lingkaran dengan titik atau persegi dengan potongan.

Pengaturan bentuk meliputi:

- Warna isi.
- Warna dan ketebalan garis tepi bila bentuk mendukungnya.
- Ukuran relatif terhadap kanvas.
- Rotasi.
- Radius sudut untuk bentuk yang relevan.
- Posisi horizontal dan vertikal.
- Pembalikan horizontal dan vertikal bila berguna.

Jumlah elemen dibatasi agar alat tetap sederhana. Batas pastinya perlu diuji melalui prototipe, tetapi V1 tidak diarahkan menjadi editor banyak lapisan.

### 9.3 Teks dan inisial

Pengguna dapat memasukkan satu sampai empat karakter untuk inisial atau monogram. Teks yang lebih panjang dapat diberi peringatan karena cenderung tidak terbaca sebagai favicon.

Pengaturan teks meliputi:

- Isi teks.
- Pilihan font dari kurasi Iconietta yang aman untuk penggunaan komersial, disediakan produk secara self-hosted.
- Ketebalan font.
- Ukuran relatif.
- Jarak antarhuruf.
- Warna teks.
- Penjajaran tengah secara bawaan.
- Penyesuaian posisi vertikal dan horizontal.

Saat ekspor SVG, teks selalu diubah menjadi path. SVG hasil tidak mengandung elemen teks yang bergantung pada font di perangkat penerima, dan bentuk huruf pada hasil sama dengan pratinjau.

Semua font yang ditawarkan adalah font kurasi yang aman untuk penggunaan komersial. Nama font dan lisensinya dapat dilihat pengguna sebelum memilih. Iconietta tidak menawarkan font yang hak penggunaan komersialnya tidak jelas.

### 9.4 Unggah SVG

Pengguna dapat memilih atau menyeret berkas SVG ke alat. Setelah dipilih, Iconietta menampilkan:

- Pratinjau asli.
- Dimensi dan viewBox bila tersedia.
- Peringatan bila SVG mengandung teks yang bergantung pada font.
- Peringatan bila SVG mengandung gambar tertanam, tautan eksternal, skrip, atau elemen yang akan dibuang saat sanitasi.
- Pilihan mempertahankan warna asli atau mengganti warna utama bila struktur SVG memungkinkan.

SVG harus disanitasi sebelum ditampilkan atau diekspor. Sanitasi wajib membuang atau menolak: elemen `script`; event handler (atribut `on*`); `foreignObject`; elemen `use` yang merujuk ke sumber eksternal atau di luar dokumen; elemen animasi SMIL (`animate`, `animateTransform`, `animateMotion`, `set`); CSS yang memuat sumber luar, termasuk `url(...)` eksternal pada elemen `style` maupun atribut `style`, `@import`, dan `expression(...)`; tautan eksternal (`href`/`xlink:href` ke `http:`, `https:`, `data:` non-gambar, atau `javascript:`); serta referensi lain yang dapat memuat sumber luar. Tidak satu pun dari hal tersebut boleh diteruskan ke tampilan maupun hasil ekspor, dan pengguna diberi tahu elemen apa saja yang dibuang.

Apabila SVG tidak valid, alat menjelaskan masalahnya dan tidak mengganti ikon yang sedang dikerjakan.

### 9.5 Unggah PNG

Pengguna dapat memilih atau menyeret berkas PNG. Iconietta menampilkan dimensi asli, transparansi, dan peringatan bila resolusi sumber terlalu kecil untuk ukuran ekspor terbesar.

Pengaturan PNG meliputi:

- Skala dan posisi.
- Padding.
- Latar transparan atau berwarna.
- Pemotongan tengah bila rasio gambar tidak persegi.
- Pilihan mempertahankan rasio asli.

Iconietta tidak boleh menjanjikan peningkatan kualitas gambar raster. PNG kecil yang diperbesar ke 512×512 piksel harus diberi peringatan bahwa hasilnya dapat terlihat pecah.

### 9.6 Kanvas dan safe area

Kanvas kerja berbentuk persegi. Pengguna dapat melihat:

- Batas kanvas.
- Area aman ikon biasa.
- Area aman maskable.
- Panduan tengah.
- Kisi ringan yang dapat dimatikan.
- Latar terang, gelap, dan pola transparansi untuk pemeriksaan.

Padding dapat diatur dengan slider dan masukan angka. Perubahan padding harus langsung terlihat pada semua pratinjau.

Safe area maskable ditampilkan sebagai panduan visual. Pengguna diberi peringatan bila bagian penting ikon berada di luar area aman, tetapi alat tidak memblokir ekspor hanya karena peringatan tersebut.

### 9.7 Latar dan warna

Pengguna dapat memilih:

- Latar transparan.
- Latar warna solid.
- Gradien linear dua warna untuk ikon dan/atau latar, dengan arah gradien yang dapat diatur.
- Warna latar dari pemilih warna dan masukan hex.
- Radius sudut latar.
- Latar penuh atau latar berbentuk bidang membulat di dalam kanvas.

Gradien linear dua warna masuk V1. Gradien harus konsisten antara pratinjau, SVG, PNG, dan ICO. Karena gradien mudah kehilangan kontras pada ukuran favicon, alat menampilkan peringatan keterbacaan ukuran kecil setiap kali gradien dipakai, dan pratinjau 16×16 serta 32×32 menjadi acuan penilaian pengguna.

Warna ikon dan latar dapat ditukar dengan satu tindakan. Alat menampilkan peringatan kontras rendah bila ikon dan latar terlalu mirip, terutama untuk varian terang dan gelap.

### 9.8 Varian terang, gelap, dan maskable

Iconietta mendukung tiga keluaran yang berasal dari ikon sumber yang sama:

1. **Varian utama:** ikon standar untuk penggunaan umum.
2. **Varian gelap:** penyesuaian warna untuk latar atau tema gelap.
3. **Varian maskable:** ikon dengan padding dan latar yang aman untuk pemotongan bentuk oleh sistem.

Varian gelap favicon aktif secara bawaan: sejak ikon dibuat, varian gelap ikut disiapkan dan ikut diekspor kecuali pengguna mematikannya secara eksplisit. Pengaturan awal varian gelap diturunkan dari varian utama agar tetap terbaca pada tema gelap, lalu dapat diubah terpisah.

Pengguna dapat menyalin pengaturan varian utama ke varian lain, lalu mengubah warna atau padding secara terpisah. Perubahan bentuk sumber harus tercermin pada semua varian, sedangkan warna dan padding dapat berbeda.

Antarmuka harus menunjukkan varian mana yang sedang diedit dan varian mana yang akan ikut diekspor.

### 9.9 Pratinjau ukuran dan konteks

Pratinjau wajib mencakup:

- 16×16 piksel untuk tab browser kecil.
- 32×32 piksel untuk favicon retina dan pintasan.
- 48×48 piksel untuk konteks sistem.
- 180×180 piksel untuk Apple touch icon.
- 192×192 piksel untuk ikon aplikasi web.
- 512×512 piksel untuk ikon besar dan maskable.

Pratinjau ukuran kecil harus ditampilkan pada ukuran piksel sebenarnya, dengan pilihan pembesaran pixel-perfect untuk pemeriksaan. Pembesaran tidak boleh mengaburkan hasil melalui interpolasi yang menyesatkan.

Pratinjau konteks meliputi:

- Tab browser terang.
- Tab browser gelap.
- Bilah alamat atau penanda situs sederhana.
- Layar utama ponsel.
- Ikon aplikasi dengan mask lingkaran, squircle, dan persegi membulat.

Pratinjau konteks adalah simulasi. Produk tidak boleh mengklaim tampilan tersebut identik dengan semua browser atau perangkat.

### 9.10 Pemeriksaan kualitas

Sebelum ekspor, Iconietta menampilkan pemeriksaan ringkas:

- Ikon terlalu dekat dengan tepi.
- Bagian penting berada di luar safe area maskable.
- Kontras ikon dan latar rendah.
- Teks terlalu panjang untuk favicon.
- PNG sumber beresolusi rendah.
- SVG mengandung font atau elemen yang dibuang.
- Latar transparan dipilih untuk keluaran yang biasanya membutuhkan latar.
- Varian gelap dimatikan pengguna, atau sama persis dengan varian utama sehingga kemungkinan tidak terbaca pada tema gelap.

Pemeriksaan bersifat membantu. Hanya kesalahan yang membuat berkas tidak valid yang boleh memblokir ekspor.

## 10. Alur UX

### 10.1 Alur utama

1. Pengguna membuka halaman produk Iconietta pada subdomannya, dalam bahasa Indonesia atau Inggris, lalu masuk ke halaman kerja yang terpisah. Tautan langsung ke halaman kerja dari halaman pusat juga dapat disediakan.
2. Pengguna memilih mulai dari bentuk, inisial, SVG, atau PNG.
3. Ikon muncul di kanvas dengan pengaturan awal yang aman.
4. Pengguna mengubah bentuk, warna, teks, skala, posisi, dan padding.
5. Pratinjau ukuran kecil dan konteks diperbarui secara langsung.
6. Pengguna memeriksa varian terang, gelap, dan maskable.
7. Pengguna memilih format ekspor atau favicon package.
8. Iconietta menampilkan ringkasan berkas dan peringatan terakhir.
9. Pengguna mengunduh berkas atau menyalin potongan HTML dan web manifest.

### 10.2 Alur unggah aset

1. Pengguna memilih atau menyeret SVG/PNG.
2. Alat membaca berkas secara lokal.
3. Alat menampilkan pratinjau, dimensi, dan masalah yang ditemukan.
4. Pengguna menyetujui penggunaan aset dan memahami peringatan lisensi.
5. Aset ditempatkan di kanvas dengan padding awal.
6. Pengguna menyesuaikan skala, posisi, latar, dan varian.
7. Pengguna mengekspor hasil.

Berkas yang gagal dibaca tidak boleh menghapus pekerjaan sebelumnya.

### 10.3 Alur ekspor paket

1. Pengguna memilih favicon package.
2. Alat menampilkan daftar berkas yang akan dibuat.
3. Varian gelap sudah aktif secara bawaan; pengguna memilih menyertakan maskable, web manifest, dan potongan HTML, dan dapat mematikan varian gelap secara eksplisit.
4. Pengguna mengisi nama aplikasi, nama pendek, warna tema, dan warna latar bila manifest disertakan.
5. Alat membuat ZIP secara lokal. Berkas di dalam ZIP memakai nama standar (bagian 11.5); berkas ZIP dinamai menurut nama produk pengguna.
6. Pengguna mengunduh ZIP dan dapat menyalin petunjuk pemasangan.

### 10.4 Keadaan kosong dan kesalahan

- Keadaan awal harus langsung dapat dicoba, bukan halaman kosong tanpa arah.
- Kesalahan berkas dijelaskan dengan bahasa sederhana.
- Tindakan yang dapat membuang pekerjaan meminta konfirmasi.
- Pengguna dapat mengatur ulang ikon ke keadaan awal.
- Undo dan redo untuk perubahan utama sangat dianjurkan, terutama perubahan bentuk, warna, teks, dan padding.

## 11. Input, output, dan ekspor

### 11.1 Input yang didukung

- Bentuk geometri dari alat.
- Teks pendek dan inisial.
- SVG lokal.
- PNG lokal.
- Warna hex.
- Nama aplikasi dan metadata manifest.
- Token DTCG JSON 2025.10 dari Praximorph atau produk keluarga lain (impor token masuk V1).
- Berkas konfigurasi proyek JSON Iconietta yang sebelumnya disimpan pengguna.
- URL berbagi state Iconietta (tanpa gambar unggahan, lihat bagian 11.10).

Batas ukuran berkas unggahan perlu ditetapkan setelah pengujian kinerja. Batas tersebut harus ditampilkan sebelum atau saat pengguna memilih berkas.

### 11.2 Ekspor SVG

Ekspor SVG harus:

- Memiliki viewBox persegi yang jelas.
- Tidak mengandung skrip atau tautan eksternal.
- Mempertahankan transparansi bila dipilih.
- Menggunakan warna dan bentuk yang sama dengan pratinjau.
- Teks selalu sudah diubah menjadi path; tidak ada ketergantungan font.
- Gradien linear dua warna dipertahankan sama seperti pratinjau.
- Memiliki nama berkas standar `favicon.svg` di dalam paket; unduhan SVG tunggal memakai nama standar yang sama.

### 11.3 Ekspor PNG

Ukuran PNG yang disediakan pada V1:

- 16×16
- 32×32
- 48×48
- 180×180
- 192×192
- 512×512

Pengguna dapat mengunduh satu ukuran atau beberapa ukuran dalam ZIP. Nama berkas mencantumkan ukuran, misalnya `icon-192.png` dan `icon-maskable-512.png`.

PNG harus mempertahankan kanal alfa bila latar transparan dipilih. Untuk ikon maskable, latar penuh lebih dianjurkan agar hasil pemotongan tidak menghasilkan tepi transparan yang tidak diinginkan.

### 11.4 Ekspor ICO

Iconietta menghasilkan berkas `favicon.ico` yang berisi beberapa ukuran gambar. Ukuran V1 adalah 16×16, 32×32, dan 48×48 piksel.

Hasil ICO harus dapat dibuka sebagai ikon yang valid dan tidak hanya berupa PNG yang diganti ekstensinya.

### 11.5 Favicon package

Paket ZIP V1 berisi berkas dengan nama standar berikut:

- `favicon.ico`
- `favicon.svg`
- `favicon-16x16.png`
- `favicon-32x32.png`
- `apple-touch-icon.png`
- `icon-192.png`
- `icon-512.png`
- `icon-maskable-512.png`
- `site.webmanifest`
- `README.txt` atau berkas petunjuk pemasangan singkat

Varian gelap aktif secara bawaan, sehingga paket secara bawaan juga berisi `favicon-dark.svg` dan `favicon-dark-32x32.png`; berkas tersebut hanya hilang bila pengguna mematikan varian gelap secara eksplisit.

Nama berkas di dalam ZIP selalu nama standar di atas dan tidak berubah mengikuti nama produk. Sebaliknya, berkas ZIP itu sendiri dinamai menurut nama produk pengguna, misalnya `<nama-produk>-favicon.zip`, dengan nama produk dibersihkan dari karakter path dan karakter yang tidak aman untuk nama berkas.

Struktur paket harus tetap sederhana. Pengguna tidak boleh dipaksa menebak berkas mana yang harus dipasang.

### 11.6 Web manifest

Pengguna dapat mengisi:

- Nama aplikasi.
- Nama pendek.
- Warna tema.
- Warna latar.
- Mode tampilan dasar bila diperlukan.

Manifest yang dihasilkan mencantumkan ikon 192×192, 512×512, dan maskable 512×512 dengan tujuan penggunaan yang benar. Nilai bawaan harus masuk akal dan dapat diubah sebelum unduh.

### 11.7 Potongan HTML

Iconietta menyediakan potongan HTML siap salin untuk:

- Favicon ICO.
- Favicon SVG.
- PNG 32×32.
- Apple touch icon.
- Web manifest.
- Warna tema.
- Varian gelap melalui media query, disertakan secara bawaan karena varian gelap aktif secara bawaan; baris ini hilang hanya bila pengguna mematikan varian gelap.

Potongan HTML harus sesuai dengan nama berkas dalam paket. Pengguna dapat mengubah path dasar, misalnya `/`, `/assets/`, atau path relatif, sebelum menyalin.

### 11.8 Token desain

Token ikon yang relevan, seperti warna utama, warna latar, warna tema, radius latar, dan padding, diekspor dalam DTCG JSON versi 2025.10 sebagai sumber utama. Dari token yang sama, Iconietta menyediakan ekspor CSS variables dan Tailwind v4.

Ekspor token tidak menggantikan berkas ikon dan favicon package. Token berfungsi membawa nilai desain Iconietta ke Praximorph dan proyek pengguna tanpa mengubah nilai tersebut secara diam-diam di tiap format.

### 11.9 Konfigurasi proyek JSON

Pengguna dapat menyimpan konfigurasi proyek sebagai berkas JSON dan memuatnya kembali pada V1, untuk revisi di sesi berikutnya. Berkas konfigurasi diberi versi skema agar berkas lama tetap dapat dibaca atau ditolak dengan pesan yang jelas. Bila ikon berasal dari gambar unggahan, antarmuka menjelaskan apakah gambar tersebut ikut tersimpan di dalam berkas konfigurasi; gambar tidak pernah ikut secara diam-diam.

### 11.10 URL berbagi state

Pengguna dapat menyalin URL berbagi yang memuat state konfigurasi ikon (bentuk/teks, warna termasuk gradien, latar, padding, varian, dan metadata ekspor) dan membukanya kembali pada V1. Gambar unggahan (SVG/PNG) tidak ikut dalam URL berbagi. Batasan itu dijelaskan secara eksplisit di antarmuka pada saat pengguna menyalin tautan, termasuk bila ikon yang sedang dikerjakan berasal dari gambar unggahan sehingga penerima tautan tidak akan melihat gambar tersebut. URL state diberi versi skema; URL yang rusak atau versinya tidak dikenal menghasilkan pesan yang jelas tanpa menghapus pekerjaan yang sedang terbuka.

## 12. Aturan kualitas dan validasi

### 12.1 Validasi ikon

- Kanvas dan semua ekspor utama berbentuk persegi.
- Ikon tidak boleh kosong saat ekspor.
- Padding tidak boleh membuat ikon hilang atau berukuran nol.
- Teks kosong tidak dapat diekspor sebagai ikon teks.
- Warna hex harus valid.
- Nama aplikasi pada manifest tidak boleh kosong bila manifest diaktifkan.
- Path dasar HTML tidak boleh menghasilkan tautan yang rusak secara nyata.

### 12.2 Validasi SVG

- SVG harus dapat diurai sebagai XML/SVG yang valid.
- Skrip (`script`) dan event handler (atribut `on*`) dibuang.
- `foreignObject` dibuang.
- `use` yang merujuk ke sumber eksternal atau di luar dokumen dibuang; rujukan internal yang aman boleh dipertahankan.
- Elemen animasi SMIL (`animate`, `animateTransform`, `animateMotion`, `set`) dibuang.
- CSS yang memuat sumber luar dibuang, termasuk `url(...)` eksternal pada elemen `style` dan atribut `style`, `@import`, dan `expression(...)`.
- Referensi eksternal lain (`href`/`xlink:href` ke `http:`, `https:`, `data:` non-gambar, `javascript:`) tidak diteruskan.
- Pengguna diberi tahu elemen apa saja yang dibuang saat sanitasi.
- Gambar tertanam diberi peringatan dan dapat ditolak bila membuat hasil tidak aman atau terlalu besar.
- Teks dalam SVG diberi peringatan ketergantungan font.
- ViewBox yang hilang atau tidak persegi ditangani dengan penyesuaian yang dijelaskan kepada pengguna.

### 12.3 Validasi PNG

- Berkas harus benar-benar PNG yang dapat dibaca.
- Dimensi sumber ditampilkan.
- Sumber yang terlalu kecil untuk ekspor besar diberi peringatan.
- Gambar tidak persegi tidak dipotong diam-diam; pengguna memilih pemotongan atau penyesuaian rasio.

### 12.4 Validasi hasil ekspor

Sebelum rilis, hasil ekspor harus diuji untuk memastikan:

- Dimensi PNG sesuai nama berkas.
- Transparansi dipertahankan bila dipilih.
- ICO berisi ukuran yang dijanjikan.
- SVG dapat dibuka tanpa sumber eksternal.
- Manifest adalah JSON valid.
- DTCG JSON 2025.10 valid, dan nilai pada ekspor CSS variables serta Tailwind v4 sama dengan token sumbernya.
- Nama berkas dalam HTML sama dengan nama berkas dalam ZIP.
- Ikon maskable memiliki latar dan safe area sesuai pratinjau.
- Varian gelap benar-benar menggunakan pengaturan varian gelap.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas

- Semua fungsi inti dapat dijangkau dengan keyboard.
- Fokus keyboard terlihat jelas.
- Slider memiliki label dan nilai yang dapat dibaca.
- Masukan angka tersedia sebagai alternatif slider.
- Pemilih warna tidak menjadi satu-satunya cara memasukkan warna; masukan hex juga tersedia.
- Peringatan tidak hanya disampaikan melalui warna.
- Pratinjau memiliki label teks yang menjelaskan ukuran dan konteks.
- Kontras antarmuka memenuhi kebutuhan keterbacaan umum.
- Animasi menghormati preferensi pengurangan gerak.
- Area sentuh cukup besar pada ponsel.
- Pesan kesalahan terhubung dengan kontrol yang relevan.

### 13.2 Responsif

Pada desktop, kanvas, panel pengaturan, dan pratinjau dapat tampil berdampingan. Pada tablet dan ponsel, urutan tampil harus tetap masuk akal: kanvas, pratinjau ukuran kecil, pengaturan, lalu ekspor.

Alat tidak boleh mengharuskan gulir horizontal. Panel bawah atau lembar pengaturan dapat digunakan pada ponsel, tetapi tombol ekspor dan pratinjau 16×16 harus tetap mudah ditemukan.

Pengguna harus dapat menyelesaikan alur utama pada lebar ponsel umum tanpa teks terpotong, kontrol bertumpuk, atau kanvas yang terlalu kecil untuk dinilai.

## 14. Privasi dan keamanan

### 14.1 Privasi

Pemrosesan lokal adalah kepastian V1:

- SVG dan PNG yang diunggah diproses di browser.
- Berkas tidak dikirim ke server untuk konversi atau pembuatan ZIP.
- Tidak ada akun yang diperlukan.
- Nama berkas pengguna tidak dikirim sebagai data analitik.
- Penyimpanan lokal hanya menyimpan pengaturan yang dijelaskan kepada pengguna (misalnya pilihan tema dan bahasa) dan dapat dihapus.

Analitik hanya mencatat hitungan agregat tanpa cookie: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi ikon, teks, nama berkas, aset unggahan, dan hasil pengguna lainnya tidak dicatat. Alamat IP tidak disimpan, sidik jari browser tidak dibuat, dan sinyal Do Not Track dihormati.

Halaman produk dan alat menyatakan batas privasi secara jujur, dan audit jaringan sebelum rilis membuktikan berkas unggahan tidak dikirim ke server.

### 14.2 Keamanan berkas

- SVG diperlakukan sebagai masukan tidak tepercaya.
- Sanitasi membuang skrip, event handler, `foreignObject`, `use` eksternal, elemen animasi SMIL, CSS `url(...)` eksternal/`@import`, dan referensi eksternal berbahaya lainnya (rincian pada bagian 9.4 dan 12.2), sebelum SVG ditampilkan maupun diekspor.
- Batas ukuran dan kompleksitas berkas diterapkan untuk mencegah browser berhenti merespons.
- Nama berkas hasil dibersihkan dari karakter path yang berbahaya.
- ZIP dibuat dari daftar berkas yang dikendalikan produk.
- Potongan HTML tidak memasukkan teks pengguna tanpa escaping yang benar.
- Metadata manifest di-escape sebagai JSON yang valid.

### 14.3 Lisensi dan hak penggunaan

Saat pengguna mengunggah aset, Iconietta menampilkan peringatan singkat bahwa pengguna bertanggung jawab memastikan ia berhak memakai dan mengubah aset tersebut.

Peringatan juga diperlukan untuk:

- Logo perusahaan atau merek pihak ketiga.
- Ikon dari perpustakaan lain.
- Font yang dipilih untuk inisial.
- Gambar yang mengandung karya orang lain.

Kode Iconietta memakai lisensi AGPL-3.0. Lisensi kode tersebut tidak membatasi hasil yang dibuat pengguna: hasil pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi.

Iconietta tidak memberikan nasihat hukum dan tidak menyatakan hasil unggahan bebas lisensi. Kebebasan hasil tersebut tidak mengubah hak atas aset, logo, font, atau karya pihak ketiga yang dimasukkan pengguna; bahan tersebut tetap mengikuti hak dan lisensi aslinya.

## 15. Arahan teknis

Kerangka bersama keluarga produk (bagian 5.1 nomor 9) berlaku penuh untuk Iconietta:

- Satu monorepo untuk semua produk keluarga; Iconietta adalah salah satu paket/aplikasi di dalamnya.
- Stack SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static. Fungsi produk berjalan tanpa server dan tanpa basis data; seluruh pemrosesan berkas, pembuatan ZIP, dan ekspor terjadi lokal di browser.
- Tema terang dan gelap mengikuti perangkat, dengan pilihan manual yang disimpan.
- Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide, semuanya self-hosted tanpa permintaan ke pihak ketiga. Font kurasi untuk teks ikon juga self-hosted.
- Diterbitkan di Vercel sebagai satu proyek pada subdomain Iconietta di bawah domain halaman pusat, dengan halaman produk dan halaman kerja terpisah. Nama dan domain halaman pusat mengikuti keputusan sebelum rilis pertama.
- Rute bahasa memakai `/id/` dan `/en/`; bahasa awal mengikuti browser dan pilihan pengguna dapat menggantinya.
- Analitik buatan sendiri hanya mengirim hitungan agregat tanpa cookie sesuai batas pada bagian 14.1 dan menghormati Do Not Track; mekanisme pengirimannya dibuktikan lewat spike (bagian 5.3).
- Gerbang kualitas penuh sebelum rilis: check, lint, tests, build, dan Pengecekan menyeluruh.
- Dukungan resmi: dua versi besar terakhir Chrome, Edge, Firefox, dan Safari, di desktop dan ponsel. Fungsi inti tidak bergantung pada API yang hanya tersedia di satu browser dalam matriks tersebut bila alternatif yang wajar tersedia.

Arahan teknis khusus Iconietta:

- Pemrosesan gambar menggunakan kemampuan browser seperti Canvas, SVG DOM, dan Blob.
- Pembuatan ZIP dilakukan di browser.
- Ekspor PNG dihasilkan dari representasi sumber yang sama agar konsisten, termasuk gradien linear dua warna.
- ICO dibuat sebagai wadah multi-ukuran yang valid, bukan sekadar perubahan ekstensi.
- SVG hasil dibersihkan dan dinormalisasi sebelum ekspor; teks diubah menjadi path.
- Konfigurasi ikon disimpan dalam model data yang dapat diuji, diekspor/dimpor sebagai berkas JSON berversi skema, dan dibagikan melalui URL state berversi skema tanpa gambar unggahan.
- Token ikon memakai DTCG JSON 2025.10 sebagai sumber utama; ekspor CSS variables dan Tailwind v4 diturunkan dari token tersebut.
- Komponen pratinjau dan ekspor memakai perhitungan skala serta padding yang sama.
- Pengujian otomatis mencakup dimensi ekspor, transparansi, isi ICO, validitas manifest, sanitasi SVG (termasuk `foreignObject`, `use` eksternal, animasi SMIL, dan CSS `url(...)` eksternal), kesesuaian nama berkas standar dan nama ZIP, simpan/muat konfigurasi JSON, URL berbagi state, dan kesetaraan nilai token antarformat.
- Pengujian visual mencakup desktop, tablet, dan ponsel serta pratinjau ukuran kecil, pada matriks browser resmi.

Kinerja harus dijaga pada perangkat kelas menengah. Mengubah warna, padding, atau teks tidak boleh membuat antarmuka terasa tertunda. Berkas besar harus ditolak atau diperingatkan sebelum pemrosesan berat dimulai.

## 16. Integrasi halaman pusat dan Praximorph

### 16.1 Halaman pusat

Halaman pusat menampilkan Iconietta setara dengan produk lain. Kartu atau tautan Iconietta menjelaskan bahwa alat ini membuat ikon dan favicon, lalu mengarahkan pengguna ke halaman produk Iconietta pada subdomannya. Halaman kerja Iconietta terpisah dari halaman produk tersebut. Nama dan domain halaman pusat belum diputuskan, sehingga alamat final memakai pola `iconietta.[domain-pusat]`.

Iconietta juga menyediakan tautan kembali ke halaman pusat dan tautan ke produk terkait, misalnya Paletheia untuk warna, Gradfold untuk gradien, dan Praximorph untuk design system. Tautan terkait tidak boleh mengganggu alur ekspor.

### 16.2 Praximorph

Praximorph adalah design system generator untuk AI dalam pembuatan website, aplikasi mobile, dan game. Pada V1, Praximorph menghasilkan design system dengan aturan lokal saja; integrasi Iconietta tidak memerlukan API AI, akun, atau sinkronisasi server.

Iconietta terhubung dengan Praximorph melalui dua jalur yang keduanya masuk V1: tombol kirim langsung ke Praximorph, dan berkas terstruktur untuk impor/ekspor. Mekanisme kirim langsung antar-subdomain belum diputuskan dan wajib dibuktikan lewat spike teknis sebelum pembangunan integrasi dimulai (bagian 5.3); PRD ini tidak menjanjikan mekanisme tertentu. Jalur berkas terstruktur berlaku penuh terlepas dari hasil spike.

Data yang dipertukarkan melalui kedua jalur tersebut:

- Mengimpor warna utama, warna latar, dan warna tema dari token DTCG JSON 2025.10 Praximorph.
- Mengimpor nama produk dan nama pendek untuk manifest.
- Mengekspor daftar aset ikon, ukuran, path, dan varian sebagai berkas terstruktur, dan mengirim data yang sama melalui tombol kirim langsung.
- Menyediakan token ikon seperti radius latar, padding, warna utama, dan warna varian gelap dalam DTCG JSON 2025.10 sebagai sumber utama, beserta ekspor CSS variables dan Tailwind v4.
- Menyediakan potongan HTML dan manifest yang dapat dimasukkan ke hasil design system.

Integrasi akun, sinkronisasi otomatis, dan API server tidak termasuk ruang lingkup V1.

Format token DTCG JSON 2025.10 dan format berkas terstruktur Iconietta didokumentasikan dan diberi versi agar perubahan Iconietta tidak diam-diam merusak hasil Praximorph.

## 17. Metrik sukses

Tidak ada baseline pengguna yang tersedia dalam PRD ini. Angka target tidak boleh dikarang sebelum produk dirilis dan data awal terkumpul.

Metrik yang layak diamati setelah rilis dibatasi pada hitungan agregat tanpa cookie:

- Jumlah kunjungan halaman produk dan halaman kerja Iconietta.
- Jumlah kunjungan menurut bahasa Indonesia dan Inggris.
- Jumlah kunjungan menurut domain asal, termasuk halaman pusat.
- Jumlah ekspor menurut jenisnya, misalnya SVG, PNG, ICO, favicon package, DTCG JSON, CSS variables, dan Tailwind v4.

Analitik tidak mencatat isi ikon, teks, nama berkas, aset unggahan, atau hasil pengguna lainnya. Alamat IP tidak disimpan, sidik jari browser tidak dibuat, dan sinyal Do Not Track dihormati. Karena itu, analitik V1 tidak dipakai untuk mengukur sesi per pengguna, waktu sampai ekspor pertama, titik awal yang dipilih, peringatan kualitas, atau kegagalan berkas.

Kriteria keberhasilan kualitatif V1 adalah pengguna dapat menyelesaikan favicon package tanpa bantuan, memahami berkas yang diunduh, dan memasangnya tanpa memperbaiki nama berkas atau potongan HTML secara manual.

## 18. Risiko

### 18.1 Ikon tidak terbaca

Bentuk dan teks yang terlalu rinci akan gagal sebagai favicon. Mitigasinya adalah pratinjau ukuran sebenarnya, peringatan detail, dan pilihan awal yang sederhana.

### 18.2 Hasil ekspor tidak konsisten

SVG, PNG, ICO, dan pratinjau dapat berbeda bila memakai perhitungan terpisah. Mitigasinya adalah satu model sumber dan pengujian hasil ekspor.

### 18.3 SVG berbahaya atau rusak

SVG unggahan dapat mengandung skrip, `foreignObject`, `use` eksternal, animasi SMIL, CSS `url(...)` eksternal, referensi eksternal lain, atau struktur yang membuat browser lambat. Mitigasinya adalah sanitasi, batas ukuran, dan pesan kesalahan yang jelas.

### 18.4 Font dan lisensi

Teks dapat berubah bentuk di perangkat lain atau font tidak boleh dipakai untuk tujuan tertentu. Mitigasinya adalah font kurasi aman komersial dengan lisensi yang dapat dilihat, konversi teks menjadi path pada setiap ekspor SVG, dan peringatan lisensi untuk aset unggahan.

### 18.5 Ruang lingkup melebar

Permintaan editor vektor, perpustakaan ikon, dan penyimpanan proyek dapat mengubah Iconietta menjadi produk yang jauh lebih besar. Mitigasinya adalah batas MVP yang tegas dan daftar di luar ruang lingkup.

### 18.6 Standar platform berubah

Kebutuhan ukuran dan manifest dapat berubah mengikuti browser dan sistem operasi. Mitigasinya adalah daftar ekspor yang dapat diperbarui tanpa mengubah model ikon inti.

### 18.7 Klaim privasi tidak sesuai implementasi

Klaim proses lokal akan merusak kepercayaan bila ada berkas yang ternyata dikirim ke server. Mitigasinya adalah audit jaringan sebelum rilis dan bahasa privasi yang sesuai perilaku nyata.

## 19. Di luar ruang lingkup V1

- Akun dan masuk pengguna.
- Penyimpanan proyek di cloud.
- Kolaborasi dan komentar.
- Perpustakaan ikon pihak ketiga.
- Editor vektor lengkap.
- Menggambar bebas dengan pena.
- Boolean operation dan pengeditan node tingkat lanjut.
- Pembuatan ikon atau logo dengan AI.
- Penghapusan latar otomatis.
- Peningkatan resolusi PNG dengan AI.
- Animasi ikon.
- Ekspor format khusus semua platform desktop dan mobile.
- Integrasi langsung ke repositori pengguna.
- Penerbitan otomatis ke situs pengguna.
- Pemeriksaan merek dagang atau lisensi secara otomatis.

Item tersebut dapat dipertimbangkan pada versi berikutnya hanya setelah kebutuhan pengguna dan biaya pemeliharaannya jelas.

## 20. Pertanyaan terbuka untuk Naufal

Tidak ada pertanyaan khusus Iconietta yang tersisa; sembilan keputusan khusus pada bagian 5.2 adalah kepastian V1. Yang masih terbuka hanya nama/domain halaman pusat (diputuskan sebelum rilis pertama) dan dua spike teknis pada bagian 5.3: mekanisme kirim langsung antar-subdomain dan mekanisme pengiriman analitik agregat tanpa server.

## 21. Kriteria penerimaan

### 21.1 Keputusan bersama

- Iconietta diterbitkan pada subdomainnya di bawah domain halaman pusat, dengan pola `iconietta.[domain-pusat]` sampai nama dan domain pusat diputuskan.
- Halaman produk dan halaman kerja Iconietta terpisah dan saling terhubung dengan tautan yang berfungsi.
- Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1 pada alamat `/id/` dan `/en/`; bahasa awal mengikuti browser dan dapat diganti pengguna.
- Dokumentasi produk menyatakan kode Iconietta berlisensi AGPL-3.0.
- Dokumentasi produk menyatakan hasil pengguna bebas dipakai komersial tanpa atribusi, dengan pengecualian aset unggahan dan font pihak ketiga yang tetap mengikuti hak aslinya.
- Analitik tidak memakai cookie dan hanya mencatat hitungan kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Analitik tidak mencatat isi hasil pengguna, tidak menyimpan alamat IP, tidak membuat sidik jari browser, dan tidak mengirim data bila Do Not Track aktif.
- Token ikon tersedia dalam DTCG JSON 2025.10 sebagai sumber utama, beserta ekspor CSS variables dan Tailwind v4 dengan nilai yang sama.
- Integrasi Praximorph V1 tidak memerlukan API AI, akun, atau sinkronisasi server.
- Iconietta dibangun dalam monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static, tanpa server dan tanpa basis data untuk fungsi produk.
- Tema terang dan gelap mengikuti perangkat dan dapat diganti manual dengan pilihan yang disimpan.
- Font antarmuka Manrope dan JetBrains Mono serta ikon Lucide self-hosted; tidak ada permintaan font/ikon ke pihak ketiga.
- Iconietta diterbitkan di Vercel sebagai satu proyek pada subdomannya.
- Gerbang kualitas penuh (check, lint, tests, build, Pengecekan menyeluruh) lulus sebelum rilis.

### 21.2 Sembilan keputusan khusus Iconietta

Satu kriteria penerimaan untuk setiap keputusan pada bagian 5.2:

1. **Font kurasi + path:** setiap font teks/inisial yang ditawarkan adalah font kurasi aman komersial dengan nama dan lisensi yang dapat dilihat pengguna; SVG hasil ekspor dari ikon teks tidak mengandung elemen teks dan tidak bergantung pada font apa pun, dan bentuk hurufnya sama dengan pratinjau.
2. **Gradien linear dua warna:** pengguna dapat menerapkan gradien linear dua warna pada ikon dan/atau latar; hasil pratinjau, SVG, PNG, dan ICO konsisten; peringatan keterbacaan ukuran kecil tampil saat gradien dipakai.
3. **Konfigurasi proyek JSON:** pengguna dapat menyimpan konfigurasi sebagai berkas JSON dan memuatnya kembali hingga ikon yang sama persis terbentuk; berkas dengan versi skema tidak dikenal ditolak dengan pesan yang jelas.
4. **URL berbagi state:** pengguna dapat menyalin URL berbagi dan membukanya untuk mendapatkan konfigurasi yang sama; gambar unggahan tidak ikut dalam URL, dan batas itu dijelaskan di antarmuka saat menyalin, termasuk peringatan khusus bila ikon berasal dari gambar unggahan.
5. **Nama berkas paket:** berkas di dalam ZIP selalu memakai nama standar bagian 11.5 apa pun nama produknya, dan berkas ZIP dinamai menurut nama produk pengguna yang sudah dibersihkan.
6. **Varian gelap bawaan aktif:** ikon baru secara bawaan memiliki varian gelap aktif yang ikut diekspor (berkas `favicon-dark.*` dan baris media query pada potongan HTML) tanpa tindakan tambahan; varian gelap hanya hilang bila pengguna mematikannya secara eksplisit.
7. **Integrasi Praximorph dua jalur:** tombol kirim langsung mengirim data ikon/token ke Praximorph dengan mekanisme hasil spike bagian 5.3, dan berkas terstruktur yang sama dapat diekspor dari Iconietta serta diimpor kembali; kegagalan kirim langsung tidak menghilangkan jalur berkas.
8. **Matriks browser:** alur utama (buat, unggah, pratinjau, ekspor) teruji berfungsi pada dua versi besar terakhir Chrome, Edge, Firefox, dan Safari, di desktop dan ponsel.
9. **Contoh ikon bawaan kurasi:** halaman kerja menyediakan contoh ikon bawaan kurasi yang dapat dipilih dan langsung diubah, dengan hak pakai yang jelas.

### 21.3 Pembuatan ikon

- Pengguna dapat membuat ikon dari minimal satu bentuk geometri tanpa mengunggah berkas.
- Pengguna dapat membuat ikon dari satu sampai empat karakter.
- Pengguna dapat mengubah warna ikon, warna latar, skala, posisi, dan padding.
- Perubahan pengaturan terlihat pada kanvas dan semua pratinjau tanpa memuat ulang halaman.
- Pengguna dapat memilih latar transparan, latar solid, dan gradien linear dua warna.

### 21.4 Unggahan

- Pengguna dapat mengunggah SVG valid dan melihatnya di kanvas.
- Pengguna dapat mengunggah PNG valid dan melihat dimensi aslinya.
- SVG yang mengandung skrip, event handler, `foreignObject`, `use` eksternal, animasi SMIL, atau CSS `url(...)` eksternal/`@import` tidak menjalankan/memuat satu pun di antaranya di alat atau hasil ekspor, dan pengguna diberi tahu elemen yang dibuang.
- Berkas tidak valid menghasilkan pesan kesalahan dan tidak menghapus ikon sebelumnya.
- PNG beresolusi rendah untuk ekspor besar menghasilkan peringatan yang jelas.
- Peringatan lisensi tampil saat pengguna memakai aset unggahan.

### 21.5 Pratinjau dan varian

- Pratinjau 16×16, 32×32, 48×48, 180×180, 192×192, dan 512×512 tersedia.
- Pratinjau ukuran kecil dapat diperiksa pada ukuran sebenarnya dan pembesaran pixel-perfect.
- Safe area maskable dapat ditampilkan dan disembunyikan.
- Pengguna dapat membuat varian terang, gelap, dan maskable dari sumber yang sama.
- Perubahan bentuk sumber tercermin pada semua varian.
- Warna dan padding setiap varian dapat berbeda.

### 21.6 Ekspor

- SVG hasil dapat dibuka tanpa memuat sumber eksternal.
- PNG hasil memiliki dimensi persis sesuai pilihan.
- PNG transparan mempertahankan kanal alfa.
- ICO hasil valid dan berisi ukuran 16×16, 32×32, dan 48×48.
- ZIP favicon package berisi berkas yang dijanjikan pada ringkasan ekspor.
- Web manifest hasil adalah JSON valid dan mencantumkan ikon yang benar.
- DTCG JSON 2025.10 hasil valid; ekspor CSS variables dan Tailwind v4 memuat nilai token yang sama.
- Potongan HTML memakai nama berkas dan path dasar yang sama dengan paket.
- Nama berkas dalam ZIP, manifest, dan HTML konsisten.
- Ekspor tidak dapat dilakukan bila ikon kosong atau metadata wajib tidak valid.

### 21.7 Pengalaman dan aksesibilitas

- Alur utama dapat diselesaikan pada desktop dan ponsel tanpa gulir horizontal.
- Fungsi inti dapat dijangkau dan dioperasikan dengan keyboard.
- Fokus keyboard terlihat.
- Slider memiliki label, nilai, dan alternatif masukan angka.
- Peringatan kualitas dapat dipahami tanpa mengandalkan warna saja.
- Teks antarmuka tidak terpotong pada lebar ponsel umum.

### 21.8 Privasi dan keamanan

- Berkas unggahan tidak dikirim ke server selama pembuatan dan ekspor; dibuktikan audit jaringan sebelum rilis.
- SVG hasil tidak mengandung skrip, event handler, `foreignObject`, `use` eksternal, animasi SMIL, CSS `url(...)` eksternal, atau referensi eksternal berbahaya lainnya.
- Nama aplikasi dan path pengguna di-escape dengan benar pada manifest dan HTML.
- Berkas yang terlalu besar atau terlalu kompleks ditolak dengan pesan yang dapat dipahami.

### 21.9 Integrasi

- Halaman pusat memiliki tautan yang berfungsi ke halaman produk Iconietta pada subdomannya.
- Iconietta memiliki tautan kembali ke halaman pusat.
- Token warna dan metadata dari Praximorph dapat diimpor melalui berkas terstruktur DTCG JSON 2025.10.
- Daftar aset dan token ikon dapat dikirim langsung ke Praximorph dan diekspor sebagai berkas terstruktur DTCG JSON 2025.10, dengan CSS variables dan Tailwind v4 sebagai ekspor turunan.
- Format token DTCG JSON 2025.10, berkas terstruktur, konfigurasi proyek JSON, dan URL state masing-masing memiliki nomor versi skema.

## 22. Milestone rilis

### Milestone 0 — Keputusan produk

- Keputusan bersama, kerangka bersama (bagian 5.1), dan sembilan keputusan khusus Iconietta (bagian 5.2) sudah ditetapkan Naufal pada 19 Desember 2026 dan tersinkron ke PRD v0.3 pada 20 Desember 2026.
- Spike mekanisme kirim langsung antar-subdomain dan spike mekanisme pengiriman analitik agregat tanpa server dijalankan dan hasilnya dicatat sebelum pembangunan integrasi/analitik dimulai.
- Nama dan domain halaman pusat diputuskan sebelum rilis pertama.

### Milestone 1 — Prototipe alat inti

- Kanvas persegi dan model ikon sumber.
- Bentuk geometri dasar.
- Teks dan inisial dengan font kurasi aman komersial dan konversi ke path saat ekspor SVG.
- Contoh ikon bawaan kurasi.
- Warna, latar, gradien linear dua warna dengan peringatan ukuran kecil, skala, posisi, dan padding.
- Pratinjau ukuran kecil.
- Ekspor SVG dan PNG dasar.

### Milestone 2 — Unggahan dan varian

- Unggah serta sanitasi SVG.
- Unggah PNG dan peringatan resolusi.
- Safe area maskable.
- Varian terang, gelap, dan maskable.
- Pemeriksaan kualitas sebelum ekspor.

### Milestone 3 — Paket favicon

- ICO multi-ukuran.
- ZIP favicon package.
- Web manifest.
- Potongan HTML.
- Petunjuk pemasangan.
- Pengujian konsistensi nama berkas standar di dalam paket dan nama ZIP menurut nama produk.

### Milestone 4 — Halaman produk dan integrasi

- Halaman produk dan halaman kerja Iconietta yang terpisah pada subdomannya, dalam bahasa Indonesia dan Inggris.
- Tautan dari dan ke halaman pusat.
- Tautan produk terkait.
- Integrasi Praximorph dua jalur: tombol kirim langsung (mekanisme hasil spike) dan berkas terstruktur DTCG JSON 2025.10, beserta ekspor CSS variables dan Tailwind v4.
- Analitik agregat tanpa cookie sesuai batas keputusan bersama.
- Penjelasan privasi, lisensi kode AGPL-3.0, dan hak hasil pengguna.

### Milestone 5 — Pemeriksaan rilis

- Pengujian desktop, tablet, dan ponsel.
- Pengujian keyboard dan aksesibilitas dasar.
- Pengujian berkas SVG/PNG valid, rusak, besar, dan berbahaya, termasuk sanitasi `foreignObject`, `use` eksternal, animasi SMIL, dan CSS `url(...)` eksternal.
- Pengujian alur utama pada dua versi besar terakhir Chrome, Edge, Firefox, dan Safari di desktop dan ponsel.
- Gerbang kualitas penuh: check, lint, tests, build, dan Pengecekan menyeluruh.
- Pengujian hasil ekspor pada browser dan konteks pemasangan nyata.
- Audit bahwa berkas unggahan tidak dikirim ke server.
- Audit analitik: tanpa cookie, hanya hitungan yang diizinkan, tanpa isi hasil pengguna, IP tersimpan, atau sidik jari browser, dan Do Not Track dihormati.
- Pengujian rute `/id/` dan `/en/`, bahasa awal browser, serta pergantian bahasa.
- Perbaikan masalah yang menghalangi alur utama.

### Milestone 6 — Rilis V1

- Iconietta diterbitkan sebagai produk setara dalam keluarga alat desain.
- Halaman pusat diperbarui.
- Dokumentasi penggunaan dan batas lisensi tersedia.
- Metrik awal diamati hanya dari hitungan analitik agregat tanpa cookie, tanpa target yang dikarang.
- Masukan pengguna dikumpulkan untuk menentukan prioritas versi berikutnya.
