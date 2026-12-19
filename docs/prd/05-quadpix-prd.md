# PRD Quadpix — QR Generator

## Status dokumen

| Item | Keterangan |
|---|---|
| Produk | Quadpix |
| Jenis produk | QR generator |
| Status | v0.3 disetujui Naufal pada 19 Desember 2026 |
| Versi dokumen | 0.3 |
| Tanggal | 19 Desember 2026 |
| Sinkronisasi terakhir | 20 Desember 2026 — diselaraskan dengan audit PRD 2026-12-20: kriteria validasi dua tingkat ditegaskan, dekoder uji pindai menjadi wajib, rumus/kriteria logo, QR terbalik, panduan cetak dinamis, dan simpan-tampilan ditambahkan, kerangka bersama keluarga produk dimasukkan |
| Bahasa dokumen | Bahasa Indonesia |
| Cakupan rilis yang dibahas | V1 |

Delapan keputusan bersama, kerangka bersama, dan sembilan keputusan khusus Quadpix yang ditetapkan Naufal pada 19 Desember 2026 sudah dimasukkan sebagai keputusan, bukan asumsi, dan dirambatkan ke ruang lingkup, fitur rinci, dan kriteria penerimaan pada sinkronisasi 20 Desember 2026.

## 1. Ringkasan

Quadpix adalah alat untuk membuat QR code statis langsung di browser. Pengguna memilih jenis isi, mengisi data, menyesuaikan tampilan dalam batas yang tetap mudah dipindai, memeriksa hasil, lalu mengunduhnya sebagai SVG, PNG, atau PDF.

Quadpix merupakan bagian dari keluarga alat desain Naufal. Semua produk dalam keluarga ini setara dan terhubung melalui halaman pusat. Valchora adalah produk wallpaper yang sudah ada dan bukan bagian dari PRD ini.

Fokus V1 adalah QR yang benar, terbaca, dan siap dipakai untuk kebutuhan digital maupun cetak. Quadpix tidak menyediakan QR dinamis, pengalihan tautan, pelacakan pemindaian atau analitik pemindaian QR pada V1 karena fitur tersebut membutuhkan server, penyimpanan data, dan pengelolaan akun.

## 2. Keputusan bersama dan dasar produk

### 2.1 Keputusan bersama keluarga produk

Delapan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Quadpix:

1. Keluarga produk memakai satu domain halaman pusat dengan subdomain untuk tiap produk. Quadpix akan berada pada subdomainnya sendiri, misalnya `quadpix.[domain-pusat]`. Nama dan domain halaman pusat belum diputuskan.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. Quadpix langsung membuka alat kerja. Penjelasan fungsi, batas QR statis, privasi, format ekspor, dan pertanyaan umum berada di bawah alat, bukan pada halaman produk terpisah yang menghalangi pemakaian.
4. Lisensi kode Quadpix adalah AGPL-3.0.
5. Hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset yang diunggah pengguna, termasuk logo, dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. Analitik memakai hitungan agregat tanpa cookie. Yang boleh dicatat hanya hitungan kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi QR, hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati.
7. Format token bersama keluarga produk memakai DTCG JSON versi 2025.10 sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4. Keputusan ini menjadi standar bila Quadpix memakai atau menyerahkan token desain ke produk keluarga lain; keputusan ini tidak menambah fitur ekspor token ke V1 Quadpix.
8. Praximorph V1 menghasilkan design system dengan aturan lokal saja. Quadpix tidak bergantung pada API AI dan tidak mengirim isi QR ke Praximorph.

### 2.2 Sembilan keputusan khusus Quadpix

Sembilan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku utuh di seluruh dokumen ini, termasuk kriteria penerimaan pada bagian 21:

1. Logo di tengah masuk V1 dengan batas ukuran aman dan wajib lolos uji pindai dekoder (bagian 9.14 dan 9.16).
2. Bentuk modul V1 hanya tiga: persegi standar, membulat ringan, dan titik (bagian 9.13).
3. QR terbalik (modul terang di atas latar gelap) adalah pilihan pengguna, bukan nilai bawaan, dengan peringatan kompatibilitas dan wajib lolos uji pindai dekoder (bagian 9.12 dan 9.16).
4. Delapan jenis isi masuk V1: URL, teks, Wi-Fi, email, telepon, SMS, vCard, dan lokasi (bagian 9.1).
5. Template pembayaran khusus ditunda dari V1 (bagian 8.2).
6. Panduan ukuran cetak dan jarak pindai bersifat dinamis per QR, dihitung dengan rumus pada bagian 11.5.
7. PDF V1 berisi satu QR pada satu halaman (bagian 11.4).
8. Yang disimpan di browser hanya pengaturan tampilan dan ekspor; isi QR tidak pernah disimpan (bagian 14.1).
9. Validasi bekerja dalam dua tingkat: unduhan diblokir untuk QR yang rusak atau gagal uji pindai, dan peringatan untuk QR yang masih terbaca tetapi berisiko (bagian 9.16).

### 2.3 Kerangka bersama keluarga produk

Kerangka berikut diputuskan Naufal pada 19 Desember 2026 untuk seluruh keluarga produk, termasuk Quadpix:

- Satu monorepo untuk semua produk keluarga.
- Stack: SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static. Tidak ada server dan tidak ada database untuk fungsi produk; pembuatan, validasi, dan ekspor QR berjalan sepenuhnya di browser pengguna.
- Tema terang dan gelap mengikuti perangkat, dengan pilihan manual pengguna yang disimpan di browser.
- Font antarmuka Manrope, font teknis JetBrains Mono, dan ikon Lucide, semuanya self-hosted.
- Hosting di Vercel, satu proyek per subdomain produk.
- Gerbang kualitas sebelum setiap rilis: `check`, `lint`, tests, dan build harus lolos, ditambah Pengecekan menyeluruh pada lebar desktop, tablet, dan ponsel.
- Token desain bersama, bila dipakai atau diserahkan ke produk keluarga lain, mengikuti DTCG JSON versi 2025.10 sebagai sumber utama dengan ekspor CSS variables dan Tailwind v4.

### 2.4 Dasar produk Quadpix

- Quadpix gratis dan dapat digunakan tanpa akun.
- Pembuatan QR, pratinjau, validasi, dan ekspor diproses lokal di browser pengguna.
- Quadpix terhubung dengan produk lain melalui halaman pusat keluarga produk.
- V1 hanya membuat QR statis. Isi QR tidak dapat diubah setelah QR dicetak atau dibagikan.

## 3. Masalah

Pengguna yang ingin membuat QR sering menghadapi masalah berikut:

- Alat yang tersedia meminta akun, pembayaran, atau pemasangan aplikasi untuk kebutuhan sederhana.
- Pengguna tidak tahu apakah QR yang dibuat akan tetap terbaca setelah warna, bentuk modul, ukuran, atau logo diubah.
- QR untuk Wi-Fi, kontak, email, telepon, SMS, dan lokasi membutuhkan format isi khusus. Kesalahan kecil pada format dapat membuat QR tidak bekerja seperti yang diharapkan.
- Hasil ekspor untuk layar dan cetak mempunyai kebutuhan berbeda. PNG kecil dapat pecah saat dicetak, sedangkan SVG dan PDF perlu ukuran fisik serta area kosong di sekitar QR yang benar.
- QR yang memuat kata sandi Wi-Fi, nomor telepon, alamat email, atau data kontak bersifat sensitif. Pengguna perlu yakin data tersebut tidak dikirim ke server.
- Banyak alat mencampurkan QR statis dengan layanan QR dinamis dan pelacakan. Pengguna dapat mengira QR akan terus bekerja tanpa memahami ketergantungan pada server penyedia.

Quadpix menyelesaikan masalah tersebut dengan alat lokal yang sederhana, validasi yang jelas, peringatan keterbacaan, dan ekspor yang siap dipakai.

## 4. Target pengguna

### 4.1 Pengguna utama

- Pemilik usaha kecil yang membuat QR untuk menu, katalog, tautan pemesanan, lokasi toko, atau Wi-Fi pelanggan.
- Desainer dan pembuat konten yang membutuhkan QR dalam format vektor untuk materi digital dan cetak.
- Penyelenggara acara yang membuat QR untuk pendaftaran, jadwal, lokasi, atau informasi peserta.
- Guru, siswa, dan pekerja kantor yang membutuhkan QR untuk tautan, teks, kontak, email, atau nomor telepon.
- Pengguna umum yang ingin membagikan Wi-Fi, kontak, atau lokasi tanpa mengetik ulang data tersebut.

### 4.2 Pengguna sekunder

- Pengembang yang membutuhkan QR statis untuk dokumentasi, paket perangkat lunak, atau materi pendukung.
- Tim pemasaran yang membuat QR untuk poster, kemasan, kartu nama, dan brosur.

### 4.3 Kebutuhan bersama

Semua kelompok pengguna membutuhkan hasil yang cepat dibuat, mudah diperiksa, tidak mengharuskan akun, dan dapat diunduh dalam format yang sesuai dengan tujuan pemakaian.

## 5. Tujuan dan non-tujuan

### 5.1 Tujuan V1

1. Memungkinkan pengguna membuat QR statis tanpa akun dan tanpa mengirim isi QR ke server.
2. Mendukung jenis isi yang paling umum: URL, teks, Wi-Fi, email, telepon, SMS, vCard, dan lokasi.
3. Membantu pengguna menjaga QR tetap mudah dipindai melalui batas warna, kontras, area kosong, ukuran, koreksi error, dan logo.
4. Menyediakan ekspor SVG, PNG, dan PDF yang sesuai untuk penggunaan digital dan cetak.
5. Memberi validasi dan peringatan yang dapat dipahami sebelum pengguna mengunduh hasil.
6. Menjadi produk yang setara dengan produk lain dalam keluarga alat desain dan mudah ditemukan melalui halaman pusat.

### 5.2 Non-tujuan V1

- Membuat QR dinamis yang isinya dapat diubah setelah QR dibagikan.
- Mengalihkan pemindaian melalui server Quadpix.
- Mencatat jumlah pemindaian, lokasi pemindai, perangkat pemindai, atau analitik lain.
- Menyimpan riwayat QR di akun atau server.
- Menyediakan pemendek URL.
- Menjamin QR pembayaran untuk standar atau penyedia tertentu sebelum format target diputuskan dan diuji.
- Menjadi alat desain poster, kartu nama, atau kemasan secara menyeluruh.
- Memindai QR dari kamera atau gambar sebagai fitur pengguna. Dekoder QR internal wajib dipakai untuk uji pindai validasi (bagian 9.16), tetapi tidak menjadi fitur pemindai untuk pengguna pada V1.

## 6. Prinsip produk

### 6.1 Terbaca lebih penting daripada dekorasi

Setiap pilihan visual harus dibatasi agar QR tetap dapat dipindai. Pilihan yang membuat QR rusak atau gagal uji pindai dekoder memblokir unduhan; pilihan yang masih terbaca tetapi berisiko diberi peringatan spesifik dan tawaran perbaikan yang aman (bagian 9.16).

### 6.2 Lokal dan tanpa akun

Isi QR diproses di perangkat pengguna. Pengguna tidak perlu masuk, membuat akun, atau mengunggah data untuk membuat dan mengunduh QR.

### 6.3 Jujur tentang QR statis

Antarmuka harus menjelaskan bahwa QR V1 bersifat statis. Setelah dicetak atau dibagikan, isi QR tidak dapat diubah dari Quadpix. Bila isi berubah, pengguna harus membuat QR baru.

### 6.4 Sedikit pilihan, tetapi pilihan yang berarti

Pengguna tidak dibebani pengaturan teknis yang tidak perlu. Pengaturan lanjutan tersedia untuk ukuran, koreksi error, warna, bentuk modul, sudut, logo, dan ekspor, tetapi nilai bawaan harus aman untuk pemakaian umum.

### 6.5 Hasil siap pakai

Ekspor harus menyertakan area kosong yang cukup, ukuran yang jelas, dan format yang sesuai. Pengguna tidak boleh dipaksa menebak apakah berkas hasil unduhan cukup besar untuk dicetak.

### 6.6 Tidak mengklaim lebih dari yang dapat dibuktikan

Quadpix tidak boleh menyatakan QR pasti terbaca oleh semua pemindai dalam semua keadaan. Validasi hanya dapat menunjukkan hasil pemeriksaan pada kondisi yang diuji. Pengguna tetap dianjurkan menguji QR akhir pada ukuran dan media pemakaian sebenarnya.

## 7. User story

### 7.1 Membuat QR URL

Sebagai pemilik usaha, saya ingin memasukkan alamat situs atau halaman pemesanan agar pelanggan dapat membukanya dengan memindai QR.

Kriteria utama:

- URL yang tidak lengkap atau tidak valid diberi pesan kesalahan.
- Pengguna dapat melihat pratinjau sebelum mengunduh.
- Hasil dapat diunduh sebagai SVG, PNG, atau PDF.

### 7.2 Membuat QR Wi-Fi

Sebagai pemilik kafe, saya ingin membuat QR Wi-Fi agar pelanggan dapat terhubung tanpa mengetik kata sandi.

Kriteria utama:

- Pengguna dapat mengisi nama jaringan, jenis keamanan, kata sandi, dan status jaringan tersembunyi.
- Kata sandi dapat ditampilkan atau disembunyikan saat diketik.
- Antarmuka mengingatkan bahwa siapa pun yang memindai QR dapat memperoleh akses sesuai isi QR.
- Data Wi-Fi tidak dikirim ke server.

### 7.3 Membuat QR kontak

Sebagai profesional, saya ingin membuat QR vCard agar orang lain dapat menyimpan nama, nomor telepon, email, organisasi, dan situs saya.

Kriteria utama:

- Bidang yang kosong tidak dimasukkan ke isi QR.
- Format vCard yang dihasilkan valid.
- Pengguna diperingatkan bila isi terlalu panjang sehingga QR menjadi sangat padat.

### 7.4 Menyesuaikan tampilan dengan aman

Sebagai desainer, saya ingin mengubah warna, bentuk modul, sudut, dan menambahkan logo agar QR sesuai dengan identitas visual tanpa membuatnya sulit dipindai.

Kriteria utama:

- Kontras di bawah batas minimum memblokir unduhan; kontras di atas batas minimum tetapi di bawah batas aman diberi peringatan (bagian 9.12).
- Logo dibatasi ukurannya dan ditempatkan di tengah dengan latar yang jelas.
- Tingkat koreksi error disesuaikan atau pengguna diberi saran untuk menaikkannya saat logo digunakan.
- Pola penemu posisi QR tidak diubah menjadi bentuk yang merusak fungsi pemindaian.

### 7.5 Menyiapkan QR untuk cetak

Sebagai penyelenggara acara, saya ingin menentukan ukuran cetak dalam milimeter dan mengunduh PDF atau SVG agar QR pada poster tetap tajam dan terbaca.

Kriteria utama:

- Ukuran fisik dapat diatur dalam milimeter.
- Area kosong di sekitar QR ikut dihitung dan tidak terpotong.
- Panduan ukuran minimum dan perkiraan jarak pindai dihitung dinamis dari QR yang dibuat dengan rumus bagian 11.5; ukuran di bawah panduan dinamis diberi peringatan.
- PDF dan SVG mempertahankan ketajaman vektor.

### 7.6 Memeriksa sebelum mengunduh

Sebagai pengguna umum, saya ingin mengetahui apakah QR saya bermasalah sebelum mencetaknya agar saya tidak membuang biaya cetak.

Kriteria utama:

- Quadpix memeriksa format isi, kepadatan QR, kontras, area kosong, ukuran keluaran, dan keberadaan logo, lalu wajib menguji hasil render akhir dengan dekoder QR internal; hasil yang gagal dipindai dekoder atau payload-nya tidak sama persis memblokir unduhan.
- Peringatan menjelaskan masalah dan cara memperbaikinya.
- Pengguna dapat mengunduh hasil yang aman tanpa langkah tambahan yang tidak perlu.

## 8. Ruang lingkup MVP

### 8.1 Termasuk dalam V1

- Halaman Quadpix yang langsung membuka alat kerja QR generator.
- Penjelasan fungsi, batas QR statis, privasi, format ekspor, dan pertanyaan umum di bawah alat.
- Jenis isi:
  - URL.
  - Teks bebas.
  - Wi-Fi.
  - Email.
  - Telepon.
  - SMS.
  - vCard.
  - Lokasi berdasarkan koordinat dan label opsional.
- Pratinjau QR secara langsung.
- Pilihan tingkat koreksi error L, M, Q, dan H.
- Pengaturan warna modul dan warna latar.
- Pengaturan bentuk modul dan sudut dalam batas aman.
- Logo di tengah dengan batas ukuran dan latar pelindung.
- Pengaturan area kosong atau quiet zone.
- Pengaturan ukuran ekspor piksel untuk PNG.
- Pengaturan ukuran fisik milimeter untuk SVG dan PDF.
- Validasi dua tingkat: blokir unduhan untuk QR rusak atau gagal uji pindai, peringatan untuk QR terbaca tetapi berisiko.
- Uji pindai wajib dengan dekoder QR lokal atas hasil render akhir sebelum unduhan diizinkan.
- QR terbalik sebagai pilihan dengan peringatan kompatibilitas.
- Panduan ukuran cetak minimum dan jarak pindai dinamis per QR dengan rumus bagian 11.5.
- Penyimpanan pengaturan tampilan dan ekspor saja di browser; isi QR tidak disimpan.
- Ekspor SVG, PNG, dan PDF (PDF satu QR per halaman).
- Antarmuka Indonesia dan Inggris sejak V1, dengan bahasa awal mengikuti browser dan alamat `/id/` serta `/en/`.
- Analitik agregat tanpa cookie sesuai batas pada bagian 14 dan 17.
- Pernyataan hak hasil pengguna dan lisensi kode AGPL-3.0 yang mudah ditemukan.
- Tautan ke halaman pusat dan produk lain dalam keluarga alat desain.
- Penjelasan privasi bahwa isi QR diproses lokal.

### 8.2 Pembayaran

Template pembayaran khusus ditunda dari V1, diputuskan Naufal pada 19 Desember 2026.

Alasannya, format QR pembayaran dapat berbeda menurut standar dan wilayah. Membuat template pembayaran tanpa target yang jelas berisiko menghasilkan QR yang tampak benar tetapi tidak dapat dipakai untuk membayar.

Pengguna tetap dapat memasukkan teks bebas, tetapi Quadpix tidak boleh memberi label atau janji bahwa teks tersebut adalah QR pembayaran yang valid.

### 8.3 Tidak termasuk dalam V1

- QR dinamis.
- Pelacakan dan analitik pemindaian.
- Akun pengguna.
- Penyimpanan QR di server.
- Riwayat lintas perangkat.
- Pemendek URL.
- Pembuatan QR secara massal dari spreadsheet atau daftar data.
- API publik.
- Template pembayaran khusus.
- Pemindai QR untuk pengguna.
- Editor poster atau tata letak cetak lengkap.
- Kolaborasi tim.
- Folder, label, dan pengelolaan kampanye.

## 9. Fitur rinci

### 9.1 Pemilihan jenis isi

Pengguna memilih satu jenis isi sebelum mengisi formulir. Semua delapan jenis isi masuk V1, diputuskan Naufal pada 19 Desember 2026:

1. URL.
2. Teks.
3. Wi-Fi.
4. Email.
5. Telepon.
6. SMS.
7. vCard.
8. Lokasi.

Perubahan jenis isi tidak boleh menghapus data jenis lain secara diam-diam selama sesi yang sama, kecuali pengguna mengosongkan formulir secara sadar. Perilaku ini perlu diuji agar pengguna tidak kehilangan data saat berpindah tab atau pilihan.

### 9.2 URL

Bidang:

- Alamat URL.

Aturan:

- URL harus mempunyai skema yang jelas, terutama `http://` atau `https://`.
- Bila pengguna memasukkan alamat tanpa skema, Quadpix dapat menawarkan perbaikan menjadi `https://` dan menunjukkan perubahan tersebut sebelum QR dibuat.
- Spasi di awal dan akhir alamat dibersihkan.
- URL yang mengandung spasi di tengah harus diberi kesalahan atau dikodekan dengan cara yang jelas.
- Skema selain `http://` dan `https://` ditolak dan memblokir pembuatan QR. Skema berbahaya tidak boleh diteruskan, dan penolakan ini tidak dapat dilewati dengan peringatan.
- Pengguna harus dapat melihat isi akhir yang akan dimasukkan ke QR bila Quadpix melakukan normalisasi.

### 9.3 Teks bebas

Bidang:

- Teks multi-baris.

Aturan:

- Teks Unicode harus didukung.
- Penghitung karakter dan perkiraan kapasitas QR harus ditampilkan.
- Pengguna diberi peringatan saat teks membuat QR sangat padat.
- Teks tidak boleh diubah isinya oleh Quadpix, kecuali pemotongan spasi tepi bila perilaku itu dinyatakan dengan jelas.

### 9.4 Wi-Fi

Bidang:

- Nama jaringan atau SSID.
- Jenis keamanan: WPA/WPA2/WPA3 bila format mendukung, WEP, atau tanpa kata sandi.
- Kata sandi, kecuali untuk jaringan terbuka.
- Jaringan tersembunyi: ya atau tidak.

Aturan:

- SSID wajib diisi.
- Kata sandi wajib diisi untuk jaringan yang dilindungi.
- Karakter khusus dalam SSID dan kata sandi harus di-escape sesuai format QR Wi-Fi.
- Kata sandi mempunyai tombol tampilkan dan sembunyikan.
- Antarmuka harus mengingatkan bahwa QR Wi-Fi dapat dibagikan ulang oleh siapa pun yang memperoleh gambarnya.
- Quadpix tidak boleh menyimpan kata sandi Wi-Fi ke server atau analitik.

Catatan teknis: dukungan WPA3 dan perilaku setiap sistem operasi perlu diuji sebelum klaim dukungan ditampilkan. Bila format atau pemindai tidak konsisten, antarmuka harus memakai label keamanan yang jujur dan tidak menjanjikan semua perangkat akan terhubung otomatis.

### 9.5 Email

Bidang:

- Alamat email tujuan.
- Subjek opsional.
- Isi pesan opsional.

Aturan:

- Alamat email harus lolos validasi format dasar.
- Subjek dan isi pesan harus dikodekan dengan benar dalam format `mailto:`.
- Baris baru dalam isi pesan harus dipertahankan sejauh didukung format.
- Pengguna diberi tahu bahwa aplikasi email pemindai akan membuka draf, bukan mengirim email secara otomatis.

### 9.6 Telepon

Bidang:

- Nomor telepon.

Aturan:

- Format internasional dengan tanda `+` dan kode negara dianjurkan.
- Spasi, tanda hubung, dan tanda kurung dapat dibersihkan untuk isi QR, tetapi nomor yang ditampilkan kepada pengguna harus tetap mudah diperiksa.
- Huruf dan karakter yang tidak valid harus ditolak.
- Isi QR memakai format `tel:`.

### 9.7 SMS

Bidang:

- Nomor telepon tujuan.
- Isi pesan opsional.

Aturan:

- Nomor telepon mengikuti aturan validasi yang sama dengan QR telepon.
- Isi pesan harus dikodekan dengan benar.
- Format SMS harus diuji pada perangkat dan aplikasi pesan yang umum karena dukungan format dapat berbeda.
- Antarmuka harus menjelaskan bahwa pemindaian membuka aplikasi pesan dengan draf, bukan mengirim SMS secara otomatis.

### 9.8 vCard

Bidang minimum:

- Nama lengkap.
- Nama organisasi opsional.
- Jabatan opsional.
- Nomor telepon opsional.
- Alamat email opsional.
- Situs web opsional.
- Alamat opsional.
- Catatan opsional.

Aturan:

- Nama lengkap wajib diisi.
- Bidang kosong tidak ditulis ke vCard.
- Karakter khusus dan baris baru harus di-escape sesuai format vCard.
- Versi vCard yang dipakai harus dipilih berdasarkan kompatibilitas pemindai dan dinyatakan dalam dokumentasi teknis.
- Pengguna diberi peringatan bila data kontak membuat QR terlalu padat.
- Foto kontak tidak termasuk dalam V1 karena dapat membuat isi QR terlalu besar dan menimbulkan masalah privasi.

### 9.9 Lokasi

Bidang:

- Garis lintang.
- Garis bujur.
- Label tempat opsional.

Aturan:

- Garis lintang harus berada pada rentang -90 sampai 90.
- Garis bujur harus berada pada rentang -180 sampai 180.
- Format koordinat yang diterima harus jelas, termasuk pemisah desimal.
- Isi QR memakai format lokasi yang umum didukung, seperti skema `geo:`.
- Label tempat hanya dimasukkan bila format akhir mendukungnya tanpa merusak kompatibilitas.
- Pengguna harus dapat memeriksa koordinat akhir sebelum mengunduh.

Pemilihan titik melalui peta tidak termasuk dalam kebutuhan minimum V1. Fitur itu dapat dipertimbangkan kemudian bila tidak mengorbankan privasi dan kesederhanaan alat.

### 9.10 Tingkat koreksi error

Pengguna dapat memilih tingkat koreksi error:

| Tingkat | Perkiraan kemampuan pemulihan | Kegunaan umum |
|---|---:|---|
| L | Sekitar 7% | QR bersih, isi panjang, tanpa logo |
| M | Sekitar 15% | Nilai bawaan untuk pemakaian umum |
| Q | Sekitar 25% | QR cetak atau logo kecil |
| H | Sekitar 30% | Logo tengah atau risiko kerusakan lebih tinggi |

Aturan:

- Nilai bawaan V1 adalah M untuk QR tanpa logo.
- Saat logo ditambahkan, Quadpix menyarankan Q atau H.
- Kenaikan tingkat koreksi error dapat membuat QR lebih padat. Antarmuka harus menjelaskan pertukaran tersebut secara singkat.
- Bila isi terlalu panjang untuk tingkat yang dipilih, Quadpix harus memberi pilihan untuk memperpendek isi atau menurunkan tingkat koreksi error.
- Persentase kemampuan pemulihan adalah perkiraan kapasitas koreksi, bukan jaminan bahwa bagian QR sebesar itu selalu boleh ditutup logo.

### 9.11 Quiet zone

Quiet zone adalah area kosong di sekeliling QR yang membantu pemindai mengenali batas kode.

Aturan:

- Nilai bawaan adalah 4 modul di setiap sisi.
- Pengguna dapat memilih nilai yang lebih besar untuk kebutuhan tata letak.
- Nilai di bawah 4 modul tidak disediakan pada V1, kecuali ada keputusan produk dan bukti pengujian yang kuat.
- Quiet zone harus ikut dalam pratinjau, SVG, PNG, dan PDF.
- Warna quiet zone mengikuti warna latar QR.
- Antarmuka harus mengingatkan pengguna agar tidak memotong quiet zone saat menempatkan QR pada desain lain.

### 9.12 Warna dan kontras

Pengaturan:

- Warna modul.
- Warna latar.
- Pilihan warna siap pakai yang aman.
- Masukan kode warna heksadesimal.

Aturan:

- Nilai bawaan adalah modul gelap di atas latar terang.
- Kontras luminansi antara modul dan latar dihitung sebagai rasio kontras luminansi relatif warna modul terhadap warna latar, dan diperiksa setiap kali warna berubah.
- Batas V1: rasio kontras di bawah 3:1 memblokir unduhan; rasio 3:1 sampai di bawah 4,5:1 diberi peringatan risiko; rasio 4,5:1 atau lebih dianggap aman dari sisi kontras. Warna modul dan latar yang sama atau hampir sama selalu berada di bawah batas blokir. Batas ini adalah batas awal V1 yang wajib dibuktikan pada uji pemindaian Milestone 3; hasil uji hanya boleh memperketat batas, bukan melonggarkannya tanpa keputusan baru.
- QR terbalik, yaitu modul terang di atas latar gelap (luminansi modul lebih tinggi daripada luminansi latar), adalah pilihan pengguna dan bukan nilai bawaan, diputuskan Naufal pada 19 Desember 2026. Aturannya: (a) hanya aktif bila pengguna memilihnya secara sadar; (b) peringatan kompatibilitas tampil selama mode terbalik aktif, karena sebagian pemindai tidak mendukung QR terbalik; (c) batas rasio kontras yang sama berlaku; (d) quiet zone memakai warna latar gelap; (e) unduhan hanya diizinkan bila dekoder uji pindai berhasil membaca payload yang sama persis dari hasil render terbalik (bagian 9.16) — gagal berarti unduhan diblokir, bukan sekadar diperingatkan.
- Gradien pada modul tidak termasuk dalam V1 karena dapat menurunkan kontras pada sebagian area QR.
- Warna transparan untuk latar tidak menjadi nilai bawaan. Bila kelak disediakan, pengguna harus diperingatkan bahwa hasil akhir bergantung pada warna permukaan di belakang QR.

Rasio kontras adalah saringan awal, bukan bukti keterbacaan: keputusan akhir tetap uji pindai dekoder atas hasil render (bagian 9.16), dan batas rasio di atas wajib dibuktikan terhadap hasil uji pemindaian perangkat serta cetak pada Milestone 3.

### 9.13 Bentuk modul dan sudut

Bentuk modul V1 diputuskan Naufal pada 19 Desember 2026: persegi standar, membulat ringan, dan titik. Sudut pola penemu dapat dipilih persegi atau membulat ringan. Bentuk dekoratif lain tidak termasuk V1.

Pilihan bentuk V1 ditetapkan hanya tiga, tanpa bentuk dekoratif lain:

- Modul persegi standar (nilai bawaan).
- Modul membulat ringan.
- Modul titik atau lingkaran dengan diameter yang tetap menjaga kepadatan visual, tidak lebih kecil dari 80% lebar modul.
- Sudut pola penemu dapat dipilih persegi atau membulat ringan.

Aturan:

- Bentuk modul tidak boleh membuat modul yang berdekatan tampak hilang atau menyatu secara tidak terkendali.
- Pola penemu posisi, pola penyelarasan, dan area fungsi lain harus tetap dikenali pemindai.
- Setiap gaya visual harus lolos uji pindai dekoder pada hasil render akhir (bagian 9.16) dan diuji dengan beberapa pemindai dan ukuran sebelum rilis.
- Gaya yang gagal uji pindai memblokir unduhan untuk QR yang memakainya, dan gaya yang gagal dalam pengujian rilis tidak boleh dirilis hanya karena tampak menarik.
- Nilai bawaan tetap modul persegi standar.

### 9.14 Logo tengah

Logo tengah termasuk V1 dan dibatasi aman, diputuskan Naufal pada 19 Desember 2026. Pengguna dapat menambahkan logo atau gambar kecil di tengah QR.

Aturan:

- Format masukan minimum: PNG, JPG, dan SVG bila dapat diproses dengan aman di browser.
- Logo ditempatkan di tengah QR.
- Logo mempunyai latar pelindung berwarna latar QR agar modul di belakangnya tidak mengganggu bentuk logo.
- Ukuran logo dibatasi dengan rumus berikut. Misalkan `N` adalah jumlah modul per sisi QR tanpa quiet zone, dan `f` adalah fraksi maksimum menurut tingkat koreksi error: L = 0,10; M = 0,14; Q = 0,18; H = 0,20. Sisi area terlindung maksimum (logo beserta latar pelindungnya) adalah `floor(N × f)` modul, dan latar pelindung wajib menyisakan sekurang-kurangnya 1 modul warna latar di setiap sisi logo, sehingga sisi gambar logo maksimum adalah `floor(N × f) − 2` modul. Contoh: QR 41 modul pada tingkat H memberi area terlindung maksimum 8 modul dan logo maksimum 6 modul; QR yang sama pada tingkat M memberi area terlindung maksimum 5 modul dan logo maksimum 3 modul.
- Batas fraksi di atas adalah batas awal V1 yang wajib dibuktikan pada uji pemindaian Milestone 3 pada ukuran logo maksimum tiap tingkat; hasil uji hanya boleh memperketat batas, bukan melonggarkannya tanpa keputusan baru. Persentase kemampuan pemulihan koreksi error bukan izin menutup area sebesar itu.
- Kontrol ukuran logo tidak dapat melewati batas rumus: logo yang diunggah atau diperbesar melewati batas otomatis diskalakan turun ke batas maksimum dengan pemberitahuan yang terlihat, dan keadaan logo di atas batas tidak pernah dapat diunduh.
- Logo yang ukurannya mencapai 80% atau lebih dari batas maksimum diberi peringatan risiko, dan logo pada ukuran berapa pun hanya dapat diunduh bila hasil render akhir lolos uji pindai dekoder (bagian 9.16); gagal berarti unduhan diblokir.
- Logo selalu di tengah dan dengan batas rumus di atas tidak dapat menutup pola penemu posisi, pola penyelarasan di sudut, atau area format.
- Berkas logo diproses lokal dan tidak diunggah ke server.
- SVG dari pengguna harus disanitasi atau dirasterisasi dengan aman sebelum dipakai untuk mencegah skrip berbahaya berjalan di halaman.
- Pengguna dapat menghapus atau mengganti logo tanpa mengulang isi QR.

### 9.15 Pratinjau

Pratinjau harus:

- Berubah segera setelah isi atau pengaturan berubah.
- Menampilkan quiet zone.
- Menampilkan perkiraan ukuran fisik atau piksel sesuai mode ekspor yang dipilih.
- Menunjukkan status validasi dengan bahasa yang mudah dipahami.
- Tetap tajam pada layar beresolusi tinggi.
- Tidak berubah ukuran secara mengganggu saat pengguna mengetik.

Pratinjau dapat dilengkapi simulasi ukuran kecil untuk membantu pengguna melihat kepadatan QR. Simulasi tidak boleh diklaim sebagai bukti pasti bahwa QR akan terbaca pada semua perangkat.

### 9.16 Validasi keterbacaan

Validasi V1 mencakup:

1. Format isi sesuai jenis QR.
2. Kapasitas isi terhadap versi QR dan tingkat koreksi error.
3. Kepadatan modul.
4. Kontras modul dan latar.
5. Quiet zone.
6. Ukuran keluaran piksel atau fisik.
7. Ukuran dan posisi logo.
8. Uji pindai wajib: hasil render akhir diperiksa dengan dekoder QR lokal di browser. Langkah ini bukan opsional dan tidak boleh dilewati karena alasan ukuran pustaka atau kinerja; pilihan dekoder dipatok lewat spike sebelum pembangunan fitur yang bergantung padanya (bagian 15.4 dan Milestone 0).

Validasi bekerja dalam dua tingkat, diputuskan Naufal pada 19 Desember 2026, dan kedua tingkat ini tidak boleh dicampur dalam antarmuka maupun kriteria penerimaan:

**Tingkat blokir — unduhan dinonaktifkan, tidak ada jalan pintas peringatan:**

- Isi tidak valid, tidak lengkap, atau melebihi kapasitas tingkat koreksi error terpilih.
- Skema URL selain `http://` dan `https://`.
- Rasio kontras di bawah 3:1 (bagian 9.12).
- Quiet zone di bawah 4 modul.
- Logo di atas batas rumus bagian 9.14.
- Hasil render akhir gagal dipindai dekoder, atau payload hasil dekode tidak sama persis dengan payload yang dimaksud.
- Dekoder uji pindai gagal dimuat atau gagal berjalan: unduhan tetap diblokir dengan pesan kesalahan dan pilihan mencoba lagi, karena tanpa uji pindai Quadpix tidak dapat menyatakan QR terbaca.

**Tingkat peringatan — QR tetap dapat diunduh setelah peringatan spesifik ditampilkan:**

- Rasio kontras 3:1 sampai di bawah 4,5:1.
- QR terbalik yang lolos uji pindai dekoder.
- Logo mencapai 80% atau lebih dari batas maksimumnya.
- Bentuk modul membulat ringan atau titik.
- QR sangat padat untuk ukuran keluaran yang dipilih.
- Ukuran cetak di bawah panduan dinamis bagian 11.5.

Prosedur uji pindai dekoder: setiap kali isi atau pengaturan tampilan berubah (dengan jeda singkat agar pengetikan tidak terganggu) dan sekali lagi tepat sebelum unduhan, Quadpix merender QR akhir persis seperti hasil ekspor — termasuk quiet zone, warna, bentuk modul, sudut, mode terbalik, dan logo — menjadi raster persegi dengan sekurang-kurangnya 8 piksel per modul, lalu mendekodenya secara lokal. Unduhan hanya diizinkan bila payload hasil dekode sama persis dengan payload yang dimaksud. Lolos dekoder bukan jaminan semua pemindai berhasil, dan antarmuka tidak boleh mengklaim sebaliknya.

Hasil validasi dibagi menjadi:

- **Siap diunduh:** tidak ada masalah yang ditemukan.
- **Perlu perhatian:** QR dapat diunduh, tetapi ada risiko yang harus dipahami pengguna.
- **Tidak dapat dibuat:** salah satu kondisi tingkat blokir di atas terpenuhi; tombol unduh nonaktif sampai penyebabnya diperbaiki.

Pesan validasi harus menyebutkan penyebab dan tindakan perbaikan. Contoh: “Kontras terlalu rendah. Gelapkan warna modul atau terangkan latar.” Pesan umum seperti “QR tidak valid” saja tidak cukup.

## 10. Alur UX

### 10.1 Alur utama

1. Pengguna membuka Quadpix dan langsung melihat alat kerja; penjelasan produk tersedia di bawah alat.
2. Pengguna memilih jenis isi.
3. Pengguna mengisi formulir.
4. Quadpix menampilkan pratinjau dan status validasi secara langsung.
5. Pengguna menyesuaikan tampilan bila diperlukan.
6. Pengguna memilih format ekspor dan ukuran.
7. Pengguna mengunduh hasil.
8. Quadpix menampilkan pengingat singkat untuk menguji QR pada ukuran dan media akhir.

### 10.2 Keadaan awal

Saat alat pertama dibuka:

- Jenis isi bawaan adalah URL.
- Contoh isi dapat ditampilkan sebagai placeholder, bukan data yang sudah terisi tanpa persetujuan.
- Pratinjau menampilkan keadaan kosong yang jelas atau QR contoh yang diberi label contoh.
- Tombol unduh nonaktif sampai isi valid.
- Pengaturan tampilan memakai nilai aman: koreksi error M, modul gelap, latar terang, quiet zone 4 modul, dan modul persegi.

### 10.3 Kesalahan formulir

- Kesalahan ditampilkan di dekat bidang terkait.
- Fokus dapat dipindahkan ke bidang pertama yang bermasalah saat pengguna mencoba mengunduh.
- Data yang sudah diketik tidak hilang karena kesalahan validasi.
- Pesan kesalahan tersedia dalam bahasa antarmuka yang dipilih.

### 10.4 Pengaturan lanjutan

Pengaturan dibagi menjadi kelompok yang mudah dipindai:

- Isi.
- Tampilan.
- Logo.
- Ukuran dan ekspor.
- Pemeriksaan.

Pada layar kecil, kelompok dapat dibuka satu per satu. Pratinjau dan status validasi harus tetap mudah ditemukan tanpa memaksa pengguna menggulir terlalu jauh.

### 10.5 Setelah unduhan

Setelah berkas diunduh, Quadpix dapat menampilkan:

- Nama berkas yang diunduh.
- Format dan ukuran hasil.
- Pengingat untuk menguji QR sebelum dicetak atau dibagikan.
- Pilihan membuat QR lain atau mengubah QR yang sama.

Quadpix tidak boleh mengklaim unduhan berhasil bila browser gagal menyimpan berkas dan kegagalan itu dapat diketahui oleh aplikasi.

## 11. Input, output, dan ekspor

### 11.1 Input

Input pengguna terdiri dari:

- Jenis isi.
- Data sesuai jenis isi.
- Warna modul dan latar.
- Bentuk modul dan sudut.
- Logo opsional.
- Tingkat koreksi error.
- Quiet zone.
- Format dan ukuran ekspor.

Semua input diproses lokal. Tidak ada kebutuhan akun atau unggahan ke server untuk fungsi V1.

### 11.2 SVG

SVG adalah format utama untuk desain dan cetak vektor.

Kebutuhan:

- Ukuran fisik dapat diatur dalam milimeter.
- Quiet zone termasuk dalam area gambar.
- Modul digambar sebagai bentuk vektor yang tajam.
- Logo yang dirasterisasi harus mempunyai resolusi cukup; logo SVG yang aman dapat dipertahankan sebagai vektor bila memungkinkan.
- Berkas tidak mengandung skrip.
- Nama berkas jelas, misalnya `quadpix-qr.svg`.
- SVG harus tetap terbaca saat dibuka di peramban dan aplikasi desain umum.

### 11.3 PNG

PNG adalah format utama untuk penggunaan digital dan aplikasi yang tidak mendukung SVG.

Kebutuhan:

- Ukuran dapat dipilih dalam piksel, misalnya 512, 1024, 2048, atau ukuran khusus dalam batas yang ditetapkan.
- Quiet zone termasuk dalam ukuran akhir.
- Tepi modul harus tajam dan tidak buram karena penskalaan pecahan.
- Latar mengikuti warna latar yang dipilih.
- Nama berkas jelas, misalnya `quadpix-qr.png`.
- Pengguna diberi peringatan bila ukuran PNG terlalu kecil untuk kebutuhan cetak yang dinyatakan.

Ukuran khusus harus mempunyai batas minimum dan maksimum agar browser tidak kehabisan memori. Batas tersebut perlu ditetapkan melalui pengujian perangkat.

### 11.4 PDF

PDF adalah format untuk cetak dan pengiriman dokumen.

Kebutuhan:

- Ukuran QR dapat diatur dalam milimeter.
- Halaman PDF mempunyai ukuran yang jelas dan tidak memotong quiet zone.
- QR digambar sebagai vektor bila memungkinkan.
- Logo raster harus cukup tajam untuk ukuran cetak yang dipilih.
- PDF tidak mengandung tautan pelacakan atau metadata pribadi dari isi QR.
- Nama berkas jelas, misalnya `quadpix-qr.pdf`.

PDF V1 berisi satu QR dalam satu halaman, diputuskan Naufal pada 19 Desember 2026. Tata letak banyak QR, label, atau lembar stiker tidak termasuk dalam V1.

### 11.5 Ukuran cetak

Pengguna dapat memilih ukuran fisik QR, termasuk quiet zone atau dengan penjelasan apakah ukuran yang dimasukkan mencakup quiet zone. Definisi ini harus konsisten di antarmuka, pratinjau, SVG, dan PDF.

Ukuran yang dimasukkan pengguna adalah ukuran total termasuk quiet zone, dan definisi ini sama di antarmuka, pratinjau, SVG, dan PDF.

Panduan ukuran cetak dan jarak pindai bersifat dinamis mengikuti QR yang dibuat, diputuskan Naufal pada 19 Desember 2026, dan dihitung dengan rumus berikut setiap kali isi atau tampilan berubah:

- `N` = jumlah modul per sisi tanpa quiet zone; `T = N + 8` = jumlah modul per sisi termasuk quiet zone 4 modul di setiap sisi.
- Ukuran modul minimum dasar `m = 0,40 mm` untuk modul persegi tanpa logo dan tidak terbalik.
- Faktor risiko: bentuk membulat ringan atau titik ×1,25; logo terpasang ×1,15; QR terbalik ×1,15. Faktor yang berlaku dikalikan.
- Ukuran cetak minimum yang disarankan, termasuk quiet zone: `S_min = max(20 mm, ceil(T × m × faktor))`, dibulatkan ke atas ke milimeter utuh.
- Perkiraan jarak pindai maksimum untuk ukuran terpilih `S`: `D ≈ 10 × S`. Sebaliknya, untuk jarak pindai sasaran `D`, ukuran yang disarankan adalah sekurang-kurangnya `max(S_min, D ÷ 10)`.
- Contoh: QR 41 modul (`T = 49`), persegi, tanpa logo, normal: `S_min = max(20, ceil(49 × 0,40)) = 20 mm`, perkiraan jarak pindai maksimum pada 20 mm sekitar 200 mm. QR yang sama dengan modul titik dan logo: `S_min = ceil(49 × 0,40 × 1,25 × 1,15) = 29 mm`.

Antarmuka menampilkan `S_min`, ukuran modul hasil pilihan pengguna (`S ÷ T` mm), dan perkiraan jarak pindai untuk ukuran terpilih, dan memperbaruinya secara langsung. Memilih ukuran di bawah `S_min` memicu peringatan tingkat risiko (bagian 9.16), bukan blokir, selama uji pindai dekoder lolos. Konstanta 0,40 mm dan faktor risiko adalah nilai awal V1 yang wajib dibuktikan pada uji cetak Milestone 3 dan hanya boleh diperketat dari hasil uji. Angka panduan bukan janji keterbacaan; hasil akhir bergantung pada kualitas cetak, pencahayaan, dan kamera pemindai.

### 11.6 Nama berkas

Nama berkas bawaan harus:

- Mudah dikenali.
- Tidak memuat kata sandi Wi-Fi, nomor telepon, alamat email, atau data sensitif lain.
- Dapat dibedakan menurut format.
- Tidak memakai nama yang menyesatkan tentang isi QR.

Contoh:

- `quadpix-url.svg`
- `quadpix-wifi.png`
- `quadpix-contact.pdf`

Nama berkas tidak boleh memuat SSID, nama kontak, atau label lokasi secara bawaan karena nama berkas dapat terlihat saat berkas dibagikan.

## 12. Aturan kualitas dan validasi

### 12.1 Kualitas isi

- Setiap jenis isi harus menghasilkan payload yang sesuai formatnya.
- Karakter khusus harus di-escape atau dikodekan dengan benar.
- Isi akhir harus dapat diperiksa pengguna untuk jenis yang sensitif atau mengalami normalisasi.
- Quadpix tidak boleh menambahkan parameter pelacakan ke URL pengguna.
- Quadpix tidak boleh mengubah tujuan URL, nomor telepon, alamat email, atau koordinat tanpa menunjukkan perubahan tersebut.

### 12.2 Kapasitas dan kepadatan

- Quadpix harus menghitung apakah isi muat pada tingkat koreksi error yang dipilih.
- Bila isi terlalu panjang, pengguna diberi tahu bagian yang perlu dipersingkat.
- QR yang sangat padat diberi peringatan, terutama untuk ukuran cetak kecil dan penggunaan logo.
- Pengguna dapat menurunkan tingkat koreksi error, memperpendek isi, memperbesar ukuran, atau menghapus logo untuk mengurangi risiko.

### 12.3 Keterbacaan visual

- Quiet zone minimum 4 modul.
- Kontras di bawah 3:1 memblokir unduhan; 3:1 sampai di bawah 4,5:1 diberi peringatan (bagian 9.12).
- Bentuk modul dan sudut harus lolos uji pindai dekoder pada hasil render akhir.
- Logo harus berada dalam batas rumus bagian 9.14 dan lolos uji pindai dekoder.
- Warna latar dan modul tidak boleh sama atau hampir sama.
- Pratinjau tidak boleh menampilkan QR yang berbeda dari hasil ekspor.

### 12.4 Kualitas ekspor

- SVG dan PDF harus tajam pada ukuran cetak yang dipilih.
- PNG harus mempunyai resolusi sesuai pilihan pengguna.
- Quiet zone tidak boleh terpotong pada format apa pun.
- Warna hasil ekspor harus sesuai pilihan pengguna dalam batas kemampuan format.
- Logo tidak boleh pecah secara berlebihan pada ukuran ekspor.
- Berkas hasil tidak boleh mengandung skrip atau metadata pribadi yang tidak perlu.

### 12.5 Pengujian pemindaian

Sebelum rilis, Quadpix harus diuji dengan:

- Beberapa aplikasi pemindai dan kamera bawaan perangkat.
- QR sederhana dan QR padat.
- Semua jenis isi V1.
- Semua tingkat koreksi error.
- Warna aman dan warna pada batas kontras.
- Semua bentuk modul dan sudut yang dirilis.
- Logo pada ukuran maksimum yang diizinkan.
- Ukuran layar kecil dan ukuran cetak minimum yang direkomendasikan.
- Hasil cetak hitam-putih dan berwarna.
- Pencahayaan terang, redup, dan permukaan yang sedikit memantulkan cahaya.

Hasil pengujian harus dicatat sebagai dasar batas produk, termasuk pembuktian batas kontras, fraksi logo maksimum, dan konstanta panduan cetak dinamis. Batas yang belum diuji tidak boleh dipasarkan sebagai aman, dan batas yang gagal uji diperketat sebelum rilis.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas

- Semua fungsi utama dapat digunakan dengan keyboard.
- Urutan fokus mengikuti alur pengisian formulir.
- Setiap bidang mempunyai label yang terhubung secara programatis.
- Kesalahan formulir diumumkan kepada teknologi bantu.
- Status validasi tidak hanya disampaikan melalui warna.
- Tombol ikon mempunyai nama yang dapat dibaca teknologi bantu.
- Kontras teks dan kontrol antarmuka memenuhi standar aksesibilitas yang dipilih untuk keluarga produk.
- Area sentuh cukup besar untuk penggunaan di ponsel.
- Animasi menghormati preferensi pengurangan gerak.
- Pratinjau QR mempunyai teks alternatif yang menjelaskan jenis isi tanpa membocorkan data sensitif. Contoh: “Pratinjau QR Wi-Fi”, bukan kata sandi jaringan.
- Pengguna dapat memperbesar tampilan tanpa kehilangan fungsi utama.

### 13.2 Responsif

Quadpix harus dapat digunakan pada:

- Ponsel kecil.
- Ponsel besar.
- Tablet.
- Laptop dan desktop.

Pada layar kecil:

- Formulir dan pratinjau tersusun vertikal.
- Pratinjau tetap terlihat atau mudah diakses saat pengguna mengubah pengaturan penting.
- Tombol unduh mudah ditemukan.
- Pengaturan lanjutan tidak menutupi seluruh layar tanpa cara kembali yang jelas.
- Tidak ada gulir horizontal untuk fungsi utama.

Pada layar besar:

- Formulir dan pratinjau dapat tampil berdampingan.
- Status validasi dan pilihan ekspor terlihat tanpa gulir berlebihan.
- Ruang kosong tidak membuat alat terasa terpisah dari penjelasan di bawahnya.

### 13.3 Bahasa

Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1.

Kebutuhan:

- Bahasa awal mengikuti bahasa browser. Bila bahasa browser bukan Indonesia atau Inggris, Quadpix memakai bahasa Inggris sebagai bawaan.
- Alamat bahasa Indonesia memakai `/id/` dan bahasa Inggris memakai `/en/`.
- Pengguna dapat mengganti bahasa tanpa kehilangan isi formulir yang belum sensitif atau pengaturan yang sedang dikerjakan, selama pergantian bahasa tidak memuat ulang alat dengan cara yang menghapus pekerjaan pengguna.
- Semua label, pesan kesalahan, peringatan, bantuan, penjelasan di bawah alat, pernyataan privasi, hak hasil, dan tautan lisensi diterjemahkan.
- Istilah teknis seperti quiet zone dan koreksi error dijelaskan dengan bahasa sederhana.
- Format angka, koordinat, dan ukuran mengikuti bahasa yang dipilih tanpa mengubah isi QR secara diam-diam.
- Nama produk tetap Quadpix pada kedua bahasa.

## 14. Privasi dan keamanan

### 14.1 Privasi

- Isi QR diproses lokal di browser.
- Kata sandi Wi-Fi, data vCard, nomor telepon, alamat email, isi SMS, dan lokasi tidak dikirim ke server untuk membuat QR.
- Logo pengguna diproses lokal.
- Analitik agregat tanpa cookie hanya mencatat hitungan kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Analitik tidak boleh mencatat isi QR, hasil pengguna, nama berkas, kata sandi, data kontak, alamat IP tersimpan, atau sidik jari browser, dan harus menghormati sinyal Do Not Track.
- Riwayat formulir tidak disimpan secara permanen tanpa persetujuan yang jelas.
- Pengaturan tampilan dan ekspor disimpan di browser, diputuskan Naufal pada 19 Desember 2026, dengan daftar putih yang tertutup. Yang boleh disimpan hanya: warna modul, warna latar, mode terbalik, bentuk modul, sudut pola penemu, tingkat koreksi error, quiet zone, format ekspor terakhir, ukuran PNG terakhir, dan ukuran fisik terakhir. Isi QR dalam bentuk apa pun — URL, teks, SSID dan kata sandi Wi-Fi, email, nomor telepon, isi SMS, data vCard, koordinat dan label lokasi — serta berkas atau data logo tidak pernah disimpan, termasuk di penyimpanan lokal, URL, analitik, dan nama berkas.
- Penyimpanan memakai satu kunci berversi di penyimpanan lokal browser. Data tersimpan yang rusak, tidak dikenal versinya, atau di luar rentang aman diabaikan dan diganti nilai bawaan aman. Tombol atur ulang menghapus simpanan dan mengembalikan nilai bawaan. Pilihan tema manual keluarga produk disimpan terpisah dari pengaturan QR.
- Penjelasan di bawah alat harus menerangkan pemrosesan lokal, batas analitik agregat, hak hasil pengguna, dan lisensi kode dengan bahasa yang jujur dan tidak berlebihan.

### 14.2 Keamanan isi

- URL dengan skema selain `http://` dan `https://` ditolak dan memblokir pembuatan QR.
- Teks pengguna tidak boleh dijalankan sebagai HTML atau skrip di halaman.
- Berkas logo SVG harus disanitasi atau dirasterisasi dengan aman.
- Berkas gambar yang rusak atau terlalu besar harus ditolak dengan pesan yang jelas.
- Nama berkas ekspor tidak boleh memuat data sensitif.
- Metadata PDF dan PNG tidak boleh memuat isi QR atau data pribadi.
- Quadpix tidak boleh menambahkan pengalihan, parameter pelacakan, atau tujuan tersembunyi ke QR pengguna.

### 14.3 Peringatan kepada pengguna

Antarmuka harus mengingatkan bahwa:

- QR statis tidak dapat diubah setelah dibagikan.
- QR Wi-Fi memberi akses kepada siapa pun yang dapat memindainya.
- QR kontak, telepon, email, dan lokasi membagikan data yang dimasukkan pengguna.
- Pengguna harus menguji QR akhir sebelum mencetak dalam jumlah besar.
- Quadpix tidak dapat mengendalikan bagaimana pihak lain memakai atau membagikan ulang QR yang sudah dibuat.

## 15. Arahan teknis

Kerangka pada bagian 2.3 adalah keputusan keluarga produk, bukan arahan yang masih terbuka. Yang belum dipatok dan harus dipilih lewat evaluasi atau spike sebelum dibangun adalah pustaka QR, dekoder uji pindai, dan pustaka PDF.

### 15.1 Bentuk aplikasi

- Aplikasi web dalam monorepo keluarga produk: SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static.
- Tidak membutuhkan akun untuk fungsi utama.
- Tidak ada server dan tidak ada database; membuat, memvalidasi (termasuk uji pindai dekoder), dan mengekspor QR V1 berjalan sepenuhnya di browser pengguna. Analitik agregat buatan sendiri tanpa cookie berada di luar jalur pembuatan QR dan tidak pernah menerima isi QR.
- Alat langsung terbuka pada subdomain Quadpix dengan jalur `/id/` dan `/en/`, penjelasan di bawah alat; tema terang/gelap mengikuti perangkat dengan pilihan manual tersimpan; font Manrope dan JetBrains Mono serta ikon Lucide self-hosted; hosting Vercel satu proyek untuk subdomain Quadpix.
- Alat harus tetap berfungsi setelah halaman selesai dimuat, selama browser mendukung fitur yang dibutuhkan.

### 15.2 Mesin QR

Mesin QR harus:

- Mendukung mode pengkodean yang dibutuhkan untuk teks Unicode dan payload terstruktur.
- Mendukung tingkat koreksi error L, M, Q, dan H.
- Memberikan akses ke matriks modul agar bentuk modul, warna, logo, dan quiet zone dapat digambar secara konsisten.
- Menghasilkan hasil yang sama pada pratinjau dan ekspor.
- Mempunyai lisensi yang kompatibel dengan AGPL-3.0 dan kewajiban pemberitahuan lisensinya dapat dipenuhi.
- Terawat dan dapat diuji.

Pemilihan pustaka QR harus melalui evaluasi kompatibilitas lisensi dengan AGPL-3.0, ukuran berkas, dukungan Unicode, ketepatan hasil, dan kemampuan menggambar modul secara khusus. Token desain yang dipakai bersama keluarga produk, bila ada, mengikuti DTCG JSON versi 2025.10 sebagai sumber utama dengan ekspor CSS variables dan Tailwind v4.

### 15.3 Rendering dan ekspor

- Pratinjau dapat digambar dengan SVG atau Canvas, selama hasil akhirnya konsisten dengan ekspor.
- SVG dibuat dari matriks modul yang sama dengan pratinjau.
- PNG dibuat pada resolusi yang dipilih tanpa penskalaan buram.
- PDF dibuat lokal di browser dengan ukuran fisik yang benar.
- Logo diproses lokal dan dibatasi ukuran berkas serta dimensinya.
- Ekspor tidak boleh bergantung pada layanan pihak ketiga.

### 15.4 Validasi lokal dan dekoder uji pindai

- Validasi format dilakukan sebelum QR dibuat.
- Pemeriksaan kontras, kepadatan, batas logo, dan panduan dinamis dilakukan setiap kali pengaturan berubah.
- Dekoder QR lokal wajib memeriksa hasil render akhir sesuai prosedur bagian 9.16; unduhan diblokir bila dekode gagal, payload tidak sama persis, atau dekoder gagal dimuat/berjalan.
- Bila pilihan dekoder belum dipatok, spike pemilihan dekoder wajib selesai sebelum pembangunan fitur yang bergantung pada uji pindai (logo, QR terbalik, bentuk modul, dan gerbang unduhan). Spike menilai: lisensi yang kompatibel dengan AGPL-3.0, ukuran berkas, dukungan QR terbalik, modul membulat ringan dan titik, logo di tengah, ketepatan payload Unicode, dan kinerja di perangkat kelas bawah. Dekoder yang tidak dapat membaca QR terbalik atau bentuk modul V1 yang sah tidak boleh dipilih, karena itu akan memblokir fitur yang sudah diputuskan.
- Validasi tidak boleh membuat pengetikan terasa lambat pada perangkat kelas bawah; uji pindai dijalankan dengan jeda singkat setelah perubahan dan diulang tepat sebelum unduhan.

### 15.5 Kinerja

Target kinerja harus ditetapkan setelah prototipe diuji. Prinsip awal:

- Halaman alat kerja memuat hanya kode yang dibutuhkan untuk fungsi QR.
- Perubahan formulir memperbarui pratinjau tanpa jeda yang mengganggu.
- Ekspor PNG besar dan PDF tidak membekukan antarmuka terlalu lama.
- Berkas logo besar dikecilkan untuk pratinjau tanpa mengubah berkas asli pengguna.

### 15.6 Pengujian teknis

Pengujian minimum:

- Unit test untuk pembentukan payload setiap jenis isi.
- Unit test untuk escaping Wi-Fi dan vCard.
- Unit test untuk validasi URL, email, telepon, SMS, dan koordinat.
- Test kapasitas pada setiap tingkat koreksi error.
- Test quiet zone dan ukuran ekspor.
- Test kontras (blokir di bawah 3:1, peringatan 3:1–di bawah 4,5:1), batas logo menurut rumus bagian 9.14, dan panduan cetak dinamis menurut rumus bagian 11.5 termasuk contoh hitungnya.
- Test uji pindai dekoder: payload hasil dekode sama persis untuk QR normal, terbalik, berlogo maksimum, dan tiap bentuk modul; kegagalan dekode dan kegagalan memuat dekoder memblokir unduhan.
- Test penyimpanan: hanya daftar putih tampilan/ekspor yang tersimpan, isi QR dan logo tidak pernah tersimpan, data rusak diganti nilai bawaan, atur ulang menghapus simpanan.
- Test ekspor SVG, PNG, dan PDF.
- Test aksesibilitas keyboard dan label formulir.
- Test responsif pada lebar ponsel, tablet, dan desktop.
- Uji pemindaian manual pada perangkat dan media cetak.
- Gerbang kualitas keluarga produk sebelum rilis: `check`, `lint`, tests, dan build lolos, ditambah Pengecekan menyeluruh pada lebar desktop, tablet, dan ponsel.

## 16. Integrasi halaman pusat

Quadpix adalah salah satu produk setara dalam keluarga alat desain Naufal.

Kebutuhan integrasi:

- Halaman pusat menampilkan Quadpix dengan nama, fungsi singkat, dan tautan langsung ke alat pada subdomain Quadpix.
- Halaman Quadpix mempunyai tautan kembali ke halaman pusat.
- Navigasi keluarga produk tidak membuat Quadpix tampak sebagai fitur tambahan dari Valchora.
- Identitas visual Quadpix dapat mempunyai karakter sendiri, tetapi tetap terasa berasal dari keluarga produk yang sama.
- Tautan ke produk lain hanya ditampilkan bila relevan dan tidak mengganggu alur pembuatan QR.
- Pengguna yang datang dari halaman pusat harus langsung memahami bahwa Quadpix membuat QR statis tanpa akun.

Quadpix memakai subdomain di bawah satu domain halaman pusat, misalnya `quadpix.[domain-pusat]/id/` dan `quadpix.[domain-pusat]/en/`. Nama dan domain halaman pusat belum diputuskan, jadi contoh alamat tersebut belum merupakan alamat final.

## 17. Metrik sukses

Metrik berikut adalah usulan pengukuran setelah rilis. PRD ini tidak menetapkan baseline atau target angka karena belum ada data penggunaan Quadpix.

### 17.1 Metrik produk

Analitik V1 hanya menghasilkan hitungan agregat berikut:

- Jumlah kunjungan ke Quadpix.
- Jumlah kunjungan menurut bahasa antarmuka.
- Jumlah ekspor menurut jenisnya: SVG, PNG, dan PDF.
- Jumlah kunjungan menurut domain asal kunjungan.

Analitik tidak mengikuti pengguna atau sesi, jadi Quadpix tidak mengklaim tingkat penyelesaian, perilaku per pengguna, jenis isi QR, kesalahan validasi, atau peringatan yang muncul dari data analitik. Tidak ada metrik sesi, corong, atau perilaku per pengguna pada V1; semua metrik produk adalah hitungan agregat di atas. Isi QR tidak pernah dicatat dalam bentuk apa pun.

### 17.2 Metrik kualitas

- Laporan QR yang tidak terbaca.
- Laporan kesalahan format Wi-Fi, vCard, email, telepon, SMS, atau lokasi.
- Laporan hasil ekspor terpotong, buram, atau ukuran cetak tidak sesuai.
- Hasil uji pemindaian berkala pada perangkat dan gaya visual yang dirilis.

### 17.3 Batas pengukuran

- Analitik tidak memakai cookie dan hanya mencatat hitungan kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Isi QR, hasil pengguna, kata sandi, nomor telepon, alamat email, nama kontak, SSID, koordinat, nama berkas, alamat IP tersimpan, dan sidik jari browser tidak boleh masuk analitik.
- Sinyal Do Not Track dihormati: kunjungan dan ekspor dari browser yang mengirim sinyal tersebut tidak dicatat.
- Metrik tidak boleh dipakai untuk mengklaim keberhasilan sebelum ada data nyata.

## 18. Risiko

### 18.1 QR tidak terbaca

Penyebab dapat berupa kontras rendah, logo terlalu besar, bentuk modul yang buruk, quiet zone terpotong, ukuran cetak terlalu kecil, atau QR yang terlalu padat.

Mitigasi:

- Nilai bawaan yang aman.
- Batas visual yang diuji.
- Peringatan spesifik.
- Validasi hasil render.
- Anjuran menguji hasil akhir.

### 18.2 Format payload tidak kompatibel

Wi-Fi, SMS, vCard, dan lokasi dapat berperilaku berbeda menurut perangkat dan aplikasi pemindai.

Mitigasi:

- Memakai format yang umum.
- Menguji pada beberapa perangkat.
- Menjelaskan batas dukungan dengan jujur.
- Tidak menjanjikan tindakan otomatis bila pemindai hanya membuka draf atau aplikasi terkait.

### 18.3 Data sensitif tersebar

QR Wi-Fi dan vCard dapat dibagikan ulang oleh penerima.

Mitigasi:

- Peringatan sebelum unduhan.
- Nama berkas tanpa data sensitif.
- Pemrosesan lokal.
- Tidak menyimpan data sensitif secara bawaan.

### 18.4 Pengguna mengira QR dapat diubah

Pengguna dapat mencetak QR statis lalu berharap tujuannya dapat diganti kemudian.

Mitigasi:

- Penjelasan QR statis di dekat alat dan pada penjelasan di bawah alat.
- Pengingat setelah unduhan.
- Tidak memakai bahasa pemasaran yang menyiratkan QR dinamis.

### 18.5 Logo dan gaya visual merusak fungsi

Logo, warna, dan bentuk modul dapat membuat QR tampak menarik tetapi gagal dipindai.

Mitigasi:

- Batas ukuran logo.
- Koreksi error yang disarankan.
- Pengujian setiap gaya.
- Blokir unduhan untuk pengaturan yang melewati batas aman atau gagal uji pindai dekoder.

### 18.6 Ukuran cetak terlalu kecil

Pengguna dapat memilih ukuran fisik yang tidak sesuai dengan kepadatan QR dan jarak pindai.

Mitigasi:

- Panduan ukuran berdasarkan kepadatan.
- Peringatan ukuran kecil.
- Definisi ukuran termasuk quiet zone yang konsisten.
- Ekspor vektor untuk cetak.

### 18.7 Ketergantungan pustaka

Pustaka QR, PDF, atau dekoder dapat mempunyai masalah lisensi, ukuran, keamanan, atau ketepatan.

Mitigasi:

- Evaluasi lisensi sebelum dipakai.
- Pengujian payload dan hasil render.
- Batas ukuran berkas masukan.
- Sanitasi SVG pengguna.
- Rencana penggantian pustaka bila hasil uji tidak memadai.

### 18.8 Nama dan domain

Struktur subdomain sudah diputuskan, tetapi nama dan domain halaman pusat belum diputuskan. PRD ini tidak menyatakan ketersediaan domain pusat, merek dagang, atau hak penggunaan nama Quadpix. Pemeriksaan nama, domain pusat, dan merek harus dilakukan terpisah sebelum peluncuran publik.

## 19. Di luar ruang lingkup V1

Fitur berikut tidak dibuat pada V1:

- QR dinamis.
- Pengalihan tautan melalui server.
- Pelacakan pemindaian dan analitik QR.
- Akun dan penyimpanan riwayat di server.
- Pemendek URL.
- Template pembayaran khusus.
- Pembuatan QR massal.
- API publik.
- Pemindai QR untuk pengguna.
- Editor poster dan lembar label.
- Kolaborasi tim.
- Folder kampanye.
- Foto dalam vCard.
- Pemilihan lokasi melalui peta, kecuali diputuskan sebagai kebutuhan tambahan setelah MVP.
- Gradien warna modul.
- Latar transparan sebagai pilihan utama.
- Bentuk modul bebas yang belum lolos uji pemindaian.

## 20. Pertanyaan terbuka untuk Naufal

Tidak ada pertanyaan khusus Quadpix yang tersisa. Nama dan domain halaman pusat dibahas terpisah dan harus diputuskan sebelum rilis pertama.

## 21. Kriteria penerimaan

Kriteria berikut harus dapat diuji sebelum V1 dinyatakan siap rilis.

### 21.1 Akses dan privasi

- [ ] Pengguna dapat membuka alat kerja dan membuat QR tanpa akun.
- [ ] Pembuatan QR tidak mengirim isi formulir ke server.
- [ ] Logo pengguna tidak diunggah ke server.
- [ ] Nama berkas ekspor tidak memuat kata sandi, nomor telepon, alamat email, SSID, nama kontak, atau koordinat.
- [ ] Metadata ekspor tidak memuat isi QR atau data pribadi pengguna.
- [ ] Quadpix langsung membuka alat kerja, dengan penjelasan QR statis, privasi lokal, format ekspor, dan pertanyaan umum di bawah alat.
- [ ] Penjelasan di bawah alat menyatakan QR V1 bersifat statis dan tidak dapat diubah setelah dibagikan.
- [ ] Antarmuka menyatakan hasil pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi, sedangkan aset unggahan dan font pihak ketiga tetap mengikuti hak aslinya.
- [ ] Lisensi kode AGPL-3.0 dan pemberitahuan lisensi pustaka yang wajib dicantumkan mudah ditemukan.
- [ ] Analitik tidak memakai cookie dan hanya mencatat hitungan kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- [ ] Analitik hanya hitungan agregat dan tidak pernah mencatat isi QR, hasil pengguna, alamat IP tersimpan, atau sidik jari browser, dan tidak mencatat kunjungan atau ekspor saat sinyal Do Not Track aktif; tidak ada metrik sesi atau perilaku per pengguna.

### 21.2 Jenis isi

- [ ] URL valid menghasilkan QR yang membuka alamat tujuan yang benar.
- [ ] URL tanpa skema ditangani dengan perbaikan yang terlihat oleh pengguna atau pesan kesalahan yang jelas.
- [ ] URL dengan skema selain `http://` dan `https://` ditolak dan memblokir pembuatan QR; tidak ada jalur peringatan untuk melewatinya.
- [ ] Teks Unicode menghasilkan QR dengan isi yang sama saat dipindai.
- [ ] QR Wi-Fi dengan SSID dan kata sandi yang mengandung karakter khusus menghasilkan payload yang benar.
- [ ] QR Wi-Fi jaringan terbuka tidak meminta kata sandi.
- [ ] QR email membuka draf dengan tujuan, subjek, dan isi yang benar pada aplikasi yang diuji.
- [ ] QR telepon membuka nomor yang benar pada perangkat yang diuji.
- [ ] QR SMS membuka draf pesan dengan nomor dan isi yang benar pada perangkat yang diuji.
- [ ] QR vCard menyimpan bidang kontak yang diisi dan tidak menulis bidang kosong.
- [ ] QR lokasi membuka koordinat yang benar pada aplikasi yang diuji.
- [ ] Koordinat di luar rentang valid ditolak dengan pesan yang jelas.
- [ ] Template pembayaran khusus tidak ditampilkan sebagai fitur V1; teks bebas tidak diberi label atau janji sebagai QR pembayaran yang valid.

### 21.3 Koreksi error dan kapasitas

- [ ] Pengguna dapat memilih tingkat L, M, Q, dan H.
- [ ] Nilai bawaan tanpa logo adalah M.
- [ ] Penambahan logo memunculkan saran Q atau H.
- [ ] Isi yang melebihi kapasitas tingkat terpilih menghasilkan pesan kesalahan dan pilihan perbaikan.
- [ ] QR yang sangat padat memunculkan peringatan keterbacaan.

### 21.4 Tampilan dan keterbacaan

- [ ] Quiet zone bawaan adalah 4 modul di setiap sisi.
- [ ] Quiet zone tidak dapat dikurangi di bawah batas aman V1.
- [ ] Rasio kontras di bawah 3:1, termasuk warna modul dan latar yang sama atau hampir sama, memblokir unduhan; rasio 3:1 sampai di bawah 4,5:1 menampilkan peringatan risiko dan tetap dapat diunduh bila uji pindai lolos.
- [ ] Bentuk modul V1 hanya persegi standar, membulat ringan, dan titik; setiap bentuk dan sudut yang dirilis lolos uji pindai dekoder pada hasil render akhir dan uji pemindaian perangkat pada ukuran yang direkomendasikan.
- [ ] QR terbalik bukan nilai bawaan, hanya aktif atas pilihan pengguna, menampilkan peringatan kompatibilitas selama aktif, memakai quiet zone berwarna latar, dan hanya dapat diunduh bila dekoder membaca payload yang sama persis dari hasil render terbalik.
- [ ] Logo tidak dapat menutup pola penemu posisi, pola penyelarasan di sudut, atau area format.
- [ ] Sisi area terlindung logo tidak pernah melebihi `floor(N × f)` modul (f: L 0,10; M 0,14; Q 0,18; H 0,20) dengan sekurang-kurangnya 1 modul latar pelindung di setiap sisi logo; logo yang melewati batas otomatis diskalakan turun ke batas maksimum dengan pemberitahuan, dan logo di atas batas tidak pernah dapat diunduh.
- [ ] Logo yang mencapai 80% atau lebih dari batas maksimumnya memunculkan peringatan risiko.
- [ ] Uji pindai dekoder wajib berjalan atas hasil render akhir sebelum unduhan diizinkan: payload hasil dekode harus sama persis dengan payload yang dimaksud; dekode yang gagal, payload yang berbeda, atau dekoder yang gagal dimuat/berjalan memblokir unduhan untuk semua format.
- [ ] Kondisi tingkat peringatan (kontras 3:1–di bawah 4,5:1, QR terbalik lolos dekoder, logo ≥80% batas, modul membulat/titik, QR sangat padat, ukuran cetak di bawah panduan dinamis) menampilkan peringatan spesifik dan tetap dapat diunduh; kondisi tingkat blokir tidak dapat dilewati dengan menerima peringatan.
- [ ] Pratinjau dan hasil ekspor mempunyai isi, warna, quiet zone, dan posisi logo yang sama.

### 21.5 Ekspor

- [ ] SVG dapat diunduh dan dibuka tanpa skrip berbahaya.
- [ ] SVG mempertahankan ukuran fisik yang dipilih dalam milimeter.
- [ ] PNG dapat diunduh pada ukuran piksel yang dipilih.
- [ ] PNG tidak buram karena penskalaan pecahan.
- [ ] PDF dapat diunduh dan berisi satu QR pada satu halaman.
- [ ] PDF mempertahankan ukuran fisik yang dipilih dalam milimeter.
- [ ] Quiet zone tidak terpotong pada SVG, PNG, dan PDF.
- [ ] Ukuran yang ditampilkan di antarmuka mempunyai definisi yang sama dengan ukuran berkas hasil ekspor.
- [ ] Berkas hasil tidak mengandung parameter pelacakan yang ditambahkan Quadpix.
- [ ] Panduan cetak dinamis mengikuti rumus bagian 11.5 dan diperbarui langsung saat isi/tampilan berubah, termasuk contoh teruji: QR 41 modul persegi tanpa logo normal menghasilkan `S_min` 20 mm, dan QR yang sama dengan modul titik berlogo menghasilkan `S_min` 29 mm; antarmuka menampilkan `S_min`, ukuran modul pilihan pengguna, dan perkiraan jarak pindai `10 × S`.
- [ ] Ukuran cetak di bawah `S_min` memunculkan peringatan risiko dan tetap dapat diunduh bila uji pindai dekoder lolos.

### 21.6 UX, aksesibilitas, dan responsif

- [ ] Pengguna dapat menyelesaikan alur utama hanya dengan keyboard.
- [ ] Setiap bidang formulir mempunyai label yang jelas.
- [ ] Kesalahan formulir muncul di dekat bidang terkait dan dapat diketahui teknologi bantu.
- [ ] Status validasi tidak hanya dibedakan dengan warna.
- [ ] Alat dapat digunakan pada lebar ponsel, tablet, dan desktop tanpa gulir horizontal untuk fungsi utama.
- [ ] Tombol unduh dan status validasi mudah ditemukan pada layar kecil.
- [ ] Antarmuka bahasa Indonesia dan Inggris tersedia sejak V1 dan tidak mempunyai teks yang belum diterjemahkan pada alur utama maupun penjelasan di bawah alat.
- [ ] Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` untuk Indonesia dan `/en/` untuk Inggris, dan pengguna dapat mengganti bahasa.
- [ ] Preferensi pengurangan gerak dihormati.

### 21.7 Integrasi keluarga produk

- [ ] Halaman pusat menautkan Quadpix sebagai produk yang setara, langsung ke alat pada subdomain Quadpix.
- [ ] Quadpix memakai subdomain di bawah domain halaman pusat; nama dan domain pusat yang belum diputuskan tidak ditulis seolah-olah sudah final.
- [ ] Halaman Quadpix mempunyai tautan kembali ke halaman pusat.
- [ ] Quadpix tidak digambarkan sebagai fitur Valchora.
- [ ] Tautan produk lain tidak mengganggu alur pembuatan QR.
- [ ] Token desain bersama yang dipakai Quadpix, bila ada, bersumber dari DTCG JSON versi 2025.10 dan dapat diekspor sebagai CSS variables serta Tailwind v4.
- [ ] Quadpix dibangun dalam monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript strict, Vite, dan adapter-static, tanpa server dan tanpa database untuk fungsi produk, dan diterbitkan di Vercel sebagai satu proyek untuk subdomain Quadpix.
- [ ] Tema terang/gelap mengikuti perangkat dengan pilihan manual tersimpan; font Manrope dan JetBrains Mono serta ikon Lucide self-hosted.
- [ ] Gerbang kualitas lolos sebelum rilis: `check`, `lint`, tests, dan build, ditambah Pengecekan menyeluruh pada lebar desktop, tablet, dan ponsel.
- [ ] Pengaturan yang tersimpan di browser hanya daftar putih tampilan/ekspor bagian 14.1 dan dipulihkan saat halaman dibuka kembali; isi QR, kata sandi, data kontak, koordinat, dan berkas/data logo tidak ditemukan di penyimpanan lokal, URL, analitik, maupun nama berkas.
- [ ] Data simpanan yang rusak atau versinya tidak dikenal diganti nilai bawaan aman, dan atur ulang menghapus simpanan pengaturan.
- [ ] Quadpix tidak bergantung pada API AI atau Praximorph untuk membuat QR.

### 21.8 Larangan V1

- [ ] Tidak ada QR dinamis pada V1.
- [ ] Tidak ada pengalihan pemindaian melalui server Quadpix.
- [ ] Tidak ada pelacakan jumlah, lokasi, atau perangkat pemindaian.
- [ ] Tidak ada akun yang dibutuhkan untuk membuat atau mengunduh QR.
- [ ] Tidak ada riwayat QR yang disimpan di server.

## 22. Milestone rilis

Milestone berikut adalah urutan kerja yang diusulkan. Tanggal rilis tidak ditetapkan dalam PRD ini.

### Milestone 0 — Keputusan produk

Hasil:

- Delapan keputusan bersama keluarga produk dicatat dalam PRD ini.
- Ruang lingkup jenis isi V1 diputuskan.
- Sembilan keputusan khusus Quadpix dicatat pada bagian 2.2 dan kerangka bersama pada bagian 2.3.
- Spike pemilihan dekoder uji pindai selesai dan dekoder dipatok sebelum pembangunan fitur yang bergantung pada uji pindai, bila belum dipatok: lisensi kompatibel AGPL-3.0, ukuran, dukungan QR terbalik, modul membulat ringan dan titik, logo tengah, payload Unicode, dan kinerja perangkat kelas bawah terbukti pada prototipe.
- Nama dan domain halaman pusat diputuskan sebelum alamat publik dikunci.

Syarat lanjut:

- Tidak ada pertanyaan terbuka yang mengubah ruang lingkup utama V1, dan dekoder uji pindai sudah dipatok.

### Milestone 1 — Prototipe mesin QR

Hasil:

- Payload URL, teks, Wi-Fi, email, telepon, SMS, vCard, dan lokasi dapat dibuat.
- Matriks QR dapat digambar dengan quiet zone dan tingkat koreksi error.
- Pratinjau dasar bekerja lokal di browser.
- Unit test payload dan validasi awal tersedia.

Syarat lanjut:

- Payload setiap jenis isi lolos pengujian awal pada pemindai yang dipilih.

### Milestone 2 — Alat kerja MVP

Hasil:

- Formulir semua jenis isi V1 selesai.
- Warna, bentuk modul, sudut, logo, dan quiet zone dapat diatur dalam batas aman.
- Validasi dua tingkat bekerja, termasuk uji pindai dekoder wajib atas hasil render akhir yang memblokir unduhan saat gagal, batas logo menurut rumus, QR terbalik dengan peringatan, panduan cetak dinamis menurut rumus, dan penyimpanan tampilan/ekspor saja.
- Ekspor SVG, PNG, dan PDF bekerja.
- Antarmuka responsif dan dapat digunakan dengan keyboard.

Syarat lanjut:

- Alur utama dapat diselesaikan tanpa akun dan tanpa pengiriman isi QR ke server.

### Milestone 3 — Pengujian keterbacaan

Hasil:

- Uji pemindaian pada beberapa perangkat dan aplikasi.
- Uji ukuran layar dan cetak.
- Uji warna batas, bentuk modul, sudut, dan logo maksimum.
- Batas kontras 3:1/4,5:1, fraksi logo maksimum per tingkat koreksi error, dan konstanta panduan cetak dinamis dibuktikan berdasarkan hasil uji; batas yang gagal diperketat sebelum rilis.
- Peringatan produk disesuaikan dengan temuan pengujian.

Syarat lanjut:

- Semua gaya visual yang akan dirilis lolos kriteria pemindaian yang ditetapkan.
- Gaya atau batas yang gagal dihapus, diperketat, atau ditunda.

### Milestone 4 — Penjelasan, bahasa, dan integrasi

Hasil:

- Quadpix langsung membuka alat, dengan penjelasan di bawah alat.
- Penjelasan QR statis, privasi lokal, batas analitik agregat, hak hasil, lisensi kode, format ekspor, dan batas V1 tersedia.
- Tautan halaman pusat dan produk keluarga lain terpasang pada subdomain Quadpix.
- Teks Indonesia dan Inggris selesai, bahasa awal mengikuti browser, dan alamat `/id/` serta `/en/` bekerja.

Syarat lanjut:

- Pengguna baru dapat langsung memakai alat dan memahami fungsi serta batas Quadpix dari penjelasan di bawahnya.

### Milestone 5 — Pemeriksaan rilis

Hasil:

- Kriteria penerimaan diperiksa satu per satu.
- Pengujian aksesibilitas dan responsif selesai.
- Pemeriksaan privasi dan keamanan selesai.
- Nama, domain halaman pusat, dan merek diperiksa melalui proses terpisah.
- Lisensi kode AGPL-3.0, pemberitahuan lisensi pustaka, dan pernyataan izin pemakaian hasil diperiksa.

Syarat lanjut:

- Tidak ada masalah kritis pada format payload, keterbacaan, ekspor, privasi, atau keamanan, dan gerbang kualitas keluarga produk lolos: `check`, `lint`, tests, build, serta Pengecekan menyeluruh desktop, tablet, dan ponsel.

### Milestone 6 — Rilis V1

Hasil:

- Quadpix diterbitkan sebagai produk setara dalam keluarga alat desain.
- Halaman pusat menampilkan Quadpix.
- Batasan QR statis dan ketiadaan pelacakan dinyatakan dengan jelas.
- Kanal laporan masalah tersedia sesuai keputusan keluarga produk.

Setelah rilis, perbaikan diprioritaskan berdasarkan laporan keterbacaan, kesalahan format, dan masalah ekspor sebelum fitur baru ditambahkan.
