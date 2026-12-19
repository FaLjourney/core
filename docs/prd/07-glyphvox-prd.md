# PRD Glyphvox — Font Pairing Generator

## Status dokumen

- **Produk:** Glyphvox
- **Kategori:** Font pairing generator
- **Versi dokumen:** 0.3
- **Status:** Disetujui Naufal pada 19 Desember 2026; disinkronkan pada 20 Desember 2026
- **Tanggal:** 19 Desember 2026
- **Pemilik produk:** Naufal
- **Ruang lingkup dokumen:** Produk Glyphvox sebagai bagian dari keluarga alat desain Naufal

Sinkronisasi 20 Desember 2026 menaikkan dokumen ini dari v0.2 ke v0.3: delapan keputusan khusus Glyphvox dan keputusan bersama serta kerangka bersama keluarga produk kini berlaku utuh di seluruh isi dokumen — ruang lingkup MVP, fitur, ekspor, metrik, kriteria penerimaan, dan milestone. Teks lama yang bertentangan dengan keputusan tersebut sudah dibuang, bukan ditambal.

## 1. Ringkasan

Glyphvox membantu pengguna menemukan set font untuk tiga peran — heading, body, dan mono — melihatnya dalam konteks pemakaian yang nyata, memahami alasan set tersebut bekerja, lalu menyalin atau mengirim hasilnya sebagai CSS atau token desain.

Produk ini bukan katalog font umum dan bukan editor tipografi lengkap. Fokusnya sempit: membantu pengguna mengambil keputusan font dengan cepat tanpa harus membuka banyak tab, menebak lisensi, atau menyusun sendiri skala tipografinya dari nol.

Glyphvox adalah satu dari keluarga alat desain gratis tanpa akun yang berjalan di browser. Semua produk dalam keluarga ini setara dan terhubung melalui halaman pusat. Valchora adalah produk wallpaper yang sudah ada dan live; ia tidak dibahas sebagai bagian dari PRD ini, kecuali sebagai konteks keluarga produk.

### 1.1 Delapan keputusan khusus Glyphvox

Delapan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku utuh untuk V1. Tidak ada satu pun yang bersifat opsional, kondisional, atau menunggu persetujuan ulang:

1. **Sumber katalog dan pemuatan font.** Katalog berasal dari Google Fonts, tetapi berkas font di-host sendiri (self-hosted) dalam format WOFF2 di origin Glyphvox dan dimuat seperlunya. Halaman Glyphvox tidak melakukan permintaan font apa pun ke server Google.
2. **Jumlah font.** Katalog V1 berisi tepat 100 keluarga font terkurasi.
3. **Tiga peran penuh sejak V1.** Heading, body, dan mono adalah tiga peran penuh sejak V1. Setiap rekomendasi selalu terdiri dari ketiganya; mono tidak dikeluarkan, tidak dijadikan tambahan opsional, dan ikut dikunci, diacak, diatur, dan diekspor sama seperti heading dan body.
4. **Integrasi Praximorph dua jalur.** Hasil Glyphvox dapat dikirim langsung ke Praximorph dengan tombol kirim langsung, dan juga dapat disalin atau diunduh sebagai token DTCG JSON. Kedua jalur tersedia di V1; jalur salin/unduh selalu ada sebagai cadangan bila pengiriman langsung gagal.
5. **Favorit lokal di V1.** Pengguna dapat menandai set font sebagai favorit dan membukanya kembali di browser yang sama, tanpa akun.
6. **Prioritas kurasi digital dan editorial.** Kurasi katalog dan set pasangan memprioritaskan pemakaian digital (antarmuka aplikasi, produk web, landing page) dan editorial (artikel, blog, publikasi). Konteks lain memakai katalog yang sama dan tidak menggeser prioritas ini.
7. **Semua font aman komersial, lisensi ditampilkan tegas.** Setiap font yang masuk katalog wajib terverifikasi aman untuk pemakaian komersial menurut lisensi aslinya, dan nama lisensi, tautan lisensi, serta ringkasan izinnya ditampilkan secara tegas di panel detail dan ikut pada ekspor. Font yang status lisensinya belum jelas tidak masuk katalog.
8. **Kurasi manual memimpin, otomatis hanya menyaring, tanpa skor angka.** Set pasangan dan metadata disusun dan ditinjau secara manual. Aturan otomatis hanya menyaring kandidat yang tidak memenuhi syarat (kunci, konteks, karakter, aksara, bobot, pengulangan). Tidak ada skor angka untuk pasangan, font, atau rekomendasi — tidak ditampilkan ke pengguna, tidak dipakai untuk mengurutkan, dan tidak dicantumkan pada ekspor.

### 1.2 Keputusan bersama dan kerangka bersama

Keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Glyphvox sama seperti produk keluarga lainnya:

- **Langsung membuka alat.** Subdomain Glyphvox langsung membuka alat kerja. Penjelasan produk, contoh, dan pertanyaan umum berada di bawah alat, bukan pada halaman produk terpisah.
- **Subdomain di bawah satu domain pusat.** Glyphvox berada pada subdomain produk di bawah satu domain halaman pusat keluarga produk. Nama dan domain halaman pusat belum diputuskan dan harus diputuskan sebelum rilis pertama keluarga produk.
- **Dua bahasa sejak V1.** Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
- **Lisensi kode AGPL-3.0.**
- **Hasil bebas dipakai.** Hasil yang dibuat pengguna — set font terpilih, pengaturan tipografi, CSS, dan token — bebas dipakai untuk pekerjaan komersial tanpa atribusi. Font pihak ketiga tetap mengikuti lisensi aslinya; kebebasan hasil tidak mengubah lisensi font itu sendiri.
- **Analitik agregat tanpa cookie, menghormati Do Not Track.** Analitik buatan sendiri hanya mencatat hitungan agregat lima medan: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Teks contoh, hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati. Tidak ada layanan analitik pihak ketiga.
- **Token DTCG 2025.10.** Format token bersama memakai DTCG JSON versi stabil 2025.10, dipatok untuk semua produk, sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4 yang diturunkan dari token yang sama.
- **Praximorph aturan lokal.** Praximorph V1 menghasilkan design system dengan aturan lokal saja, tanpa API AI. AI adalah pemakai hasil Praximorph untuk membangun website, mobile app, dan game.
- **Satu monorepo.** Semua produk berada dalam satu monorepo `FaLjourney/core`, agar komponen, tema, dan ekspor token ditulis sekali dan dipakai bersama.
- **Stack.** SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, adapter-static, tanpa server dan tanpa database.
- **Struktur seragam, karakter sendiri.** Navigasi, komponen, dan pola halaman alat seragam; warna, tipografi, dan material Glyphvox lahir dari bahan tipografinya sendiri.
- **Tema terang dan gelap.** Kedua tema tersedia, mengikuti pengaturan perangkat, dengan pilihan manual yang tersimpan.
- **Font antarmuka dan ikon.** Antarmuka memakai Manrope, mono antarmuka memakai JetBrains Mono, ikon memakai Lucide, semuanya self-hosted. Font antarmuka ini berbeda dari font katalog yang sedang dinilai pengguna; pratinjau selalu memakai font katalog terpilih.
- **Deploy Vercel.** Semua produk di-deploy di Vercel, satu proyek per subdomain dari monorepo yang sama.
- **Gerbang kualitas penuh.** Sebelum tiap rilis: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel.

Pengguna tidak perlu membuat akun untuk memakai fungsi inti. Pengaturan dapat disimpan secara lokal di browser dan dibagikan melalui URL, tanpa basis data akun.

Satu hal implementasi yang belum diputuskan: mekanisme kirim langsung antar-subdomain (Glyphvox ke Praximorph). Itu bukan pertanyaan produk — fiturnya sudah diputuskan masuk V1 — melainkan bahan spike teknis yang wajib selesai sebelum fitur itu dibangun (lihat bagian 15.2 dan 19).

## 2. Masalah

Memilih set font terlihat sederhana, tetapi dalam praktiknya pengguna sering menghadapi beberapa masalah sekaligus:

- Terlalu banyak pilihan font membuat proses membandingkan pasangan menjadi lambat.
- Font yang terlihat bagus pada contoh satu kata belum tentu nyaman dibaca sebagai paragraf.
- Pasangan yang cocok untuk landing page belum tentu cocok untuk artikel panjang atau antarmuka aplikasi.
- Peran mono sering dilupakan sampai akhir, lalu kode, angka tabel, dan label teknis tampil dengan font seadanya yang bertabrakan dengan heading dan body.
- Pengguna sering tidak tahu apakah font-font yang dipilih terlalu mirip, terlalu bertabrakan, atau justru saling melengkapi.
- Ukuran, bobot, line-height, dan letter-spacing ikut menentukan hasil akhir, tetapi sering baru dipikirkan setelah font dipilih.
- Informasi lisensi font sering tersembunyi atau sulit dipahami, sehingga pengguna ragu memakai hasilnya untuk proyek komersial.
- Setelah menemukan set yang cocok, pengguna masih harus menulis ulang CSS dan token secara manual — dan CSS hasil salinan sering tidak bekerja karena tidak ada jalur berkas font yang benar.
- Dukungan karakter untuk bahasa Indonesia dan aksara Latin yang lebih luas tidak selalu jelas sejak awal.

Glyphvox harus mengurangi keraguan tersebut dengan pratinjau yang relevan, penjelasan yang jujur, lisensi yang tegas, dan keluaran yang siap dipakai dan benar-benar bekerja saat ditempel.

## 3. Target pengguna

### Pengguna utama

1. **Desainer web dan produk**
   - Membutuhkan set heading, body, dan mono untuk website, aplikasi, atau design system.
   - Ingin membandingkan karakter visual dan keterbacaan dengan cepat.
   - Membutuhkan CSS dan token yang dapat langsung dipindahkan ke proyek.

2. **Pengembang frontend dan pembuat website**
   - Mungkin tidak memiliki latar belakang tipografi yang dalam.
   - Membutuhkan rekomendasi yang masuk akal dan contoh penerapan yang jelas, termasuk mono untuk kode dan data.
   - Ingin menyalin CSS yang langsung bekerja tanpa menyusun konfigurasi dan jalur font dari awal.

3. **Pembuat konten, penulis, dan pemilik usaha kecil**
   - Membutuhkan tampilan yang rapi untuk blog, landing page, portofolio, atau materi promosi.
   - Lebih peduli pada kesan dan keterbacaan daripada istilah tipografi teknis.

4. **Pengguna AI dan pembuat design system**
   - Membutuhkan keputusan tipografi yang dapat diteruskan ke Praximorph atau alat lain, langsung maupun lewat berkas token.
   - Membutuhkan token terstruktur, alasan pemilihan, dan batas pemakaian yang jelas.

### Pengguna yang bukan fokus V1

- Type designer yang membutuhkan alat menggambar atau mengedit glyph.
- Pengguna yang membutuhkan pengelolaan lisensi font untuk tim besar.
- Pengguna yang ingin mengunggah dan mengonversi file font sendiri.
- Pengguna yang membutuhkan tata letak dokumen lengkap seperti perangkat lunak desktop publishing.

## 4. Tujuan dan non-tujuan

### Tujuan produk

1. Membantu pengguna menemukan set heading, body, dan mono yang sesuai dengan karakter dan konteks proyeknya, dengan prioritas konteks digital dan editorial.
2. Menampilkan set font dalam contoh antarmuka, landing page, dan artikel, bukan hanya alfabet atau satu baris teks.
3. Memberikan alasan set tersebut bekerja yang dapat dipahami, termasuk kekuatan dan risiko pemakaiannya, tanpa skor angka.
4. Menyediakan skala tipe dan pengaturan dasar yang siap dipakai untuk ketiga peran.
5. Menampilkan sumber dan lisensi setiap font secara tegas; semua font katalog aman untuk pemakaian komersial menurut lisensi aslinya.
6. Menghasilkan CSS dengan jalur font yang bekerja, token DTCG 2025.10, dan ekspor Tailwind v4 yang dapat disalin, diunduh, atau dikirim langsung ke Praximorph.
7. Menjaga pengalaman tetap cepat meskipun katalog berisi 100 font, dengan anggaran ukuran dan strategi pemuatan seperlunya yang dibuktikan sebelum rilis.
8. Menghubungkan hasil Glyphvox dengan halaman pusat keluarga produk dan Praximorph.

### Non-tujuan V1

- Menjadi perpustakaan font terbesar; katalog V1 tepat 100 font terkurasi.
- Menjual lisensi font.
- Mengedit bentuk huruf.
- Mengunggah font pribadi pengguna.
- Membuat logo atau identitas merek lengkap.
- Menggantikan penilaian desainer dengan klaim bahwa satu set adalah yang paling benar, termasuk lewat skor angka.
- Menyediakan akun, kolaborasi tim, atau penyimpanan cloud.
- Menghasilkan seluruh design system. Itu adalah wilayah Praximorph.

## 5. Prinsip produk

### 5.1 Keputusan sebelum katalog

Pengguna datang untuk memilih set font, bukan untuk menelusuri katalog tanpa arah. Antarmuka harus menonjolkan set yang sedang dinilai, konteksnya, dan tindakan berikutnya. Pemilih font tersedia untuk mengganti satu peran, tetapi bukan pusat pengalaman.

### 5.2 Tiga peran adalah satu keputusan

Heading, body, dan mono dinilai bersama sejak awal. Mono bukan pelengkap yang ditambahkan belakangan: ia tampil di pratinjau (kode, angka, label teknis), dapat dikunci dan diacak, dan selalu ikut pada ekspor.

### 5.3 Prioritas digital dan editorial

Kurasi katalog, set pasangan awal, dan contoh pratinjau memprioritaskan pemakaian digital (antarmuka aplikasi, produk web, landing page) dan editorial (artikel, blog, publikasi). Konteks presentasi dan portofolio dilayani dari katalog yang sama sebagai konteks sekunder.

### 5.4 Kurasi manual memimpin, otomatis hanya menyaring

Set pasangan disusun dan ditinjau manusia; metadata karakter dan konteks juga hasil peninjauan manual. Aturan otomatis hanya membuang kandidat yang melanggar syarat aktif — font terkunci, konteks, karakter, dukungan aksara, ketersediaan bobot, dan pengulangan yang baru tampil. Di antara kandidat yang lolos saringan, pilihan diambil dari set kurasi; tidak ada skor angka yang mengurutkan atau menilai pasangan, di antarmuka maupun di dalam sistem.

### 5.5 Pratinjau harus menyerupai pemakaian nyata

Contoh utama harus berupa heading, paragraf, tombol, label, angka, kode, dan teks antarmuka. Alfabet lengkap boleh tersedia sebagai detail, tetapi tidak menjadi pratinjau utama.

### 5.6 Alasan harus spesifik dan jujur sumbernya

Penjelasan seperti “terlihat modern dan elegan” tidak cukup. Glyphvox harus menjelaskan hubungan yang dapat diamati, misalnya perbedaan lebar huruf, tinggi x-height, kontras goresan, bentuk terminal, tingkat formalitas, atau kesesuaian untuk teks panjang dan kode. Penjelasan tidak boleh dibuat seolah berasal dari pengukuran yang tidak benar-benar dilakukan: alasan dari metadata kurasi ditampilkan sebagai penilaian kurasi, alasan dari aturan saringan ditampilkan sebagai hasil aturan tersebut.

### 5.7 Lisensi tegas, bukan tersembunyi

Semua font katalog terverifikasi aman komersial menurut lisensi aslinya. Nama lisensi, tautan teks lisensi, ringkasan izin, sumber, dan tanggal pemeriksaan tampil di panel detail setiap font tanpa harus hover, dan ikut tercantum pada ekspor. Font yang lisensinya belum jelas tidak masuk katalog — tidak ada kategori “mungkin aman”.

### 5.8 Acak harus tetap terkendali

Fitur acak membantu menemukan arah baru, tetapi pengguna harus dapat mengunci peran yang sudah disukai, membatasi karakter, dan kembali ke set sebelumnya.

### 5.9 Cepat adalah bagian dari kualitas

Memuat 100 font penuh hanya untuk menampilkan daftar akan merusak pengalaman. Anggaran ukuran font dan strategi pemilih serta pemuatan seperlunya pada bagian 14.3 adalah kebutuhan produk dengan gerbang pembuktian, bukan perbaikan belakangan.

### 5.10 Tidak ada klaim berlebihan

Glyphvox tidak boleh menyebut set sebagai “terbaik”, “sempurna”, atau “paling profesional” tanpa dasar yang dapat dijelaskan, dan tidak boleh menyamarkan penilaian sebagai skor angka. Produk ini memberi rekomendasi kurasi dan alasan, bukan vonis mutlak.

## 6. User story

### Penemuan set font

- Sebagai desainer produk digital, saya ingin memilih konteks antarmuka dan karakter agar rekomendasi set heading, body, dan mono relevan sejak awal.
- Sebagai penulis atau editor, saya ingin melihat contoh artikel agar dapat menilai pasangan heading dan body untuk teks panjang.
- Sebagai pengembang, saya ingin mengunci font yang sudah dipakai proyek saya pada satu peran dan mencari pengisi dua peran lainnya, termasuk mono untuk kode.

### Penilaian

- Sebagai pengguna, saya ingin mengganti teks contoh dengan nama produk dan isi saya sendiri agar pratinjau terasa dekat dengan hasil akhir.
- Sebagai pengguna bahasa Indonesia, saya ingin memastikan karakter dan tanda baca yang saya butuhkan tampil dengan benar pada ketiga peran.
- Sebagai desainer, saya ingin membaca alasan set font dan risikonya agar dapat mempertahankan keputusan tersebut di depan tim atau klien.

### Penyesuaian dan favorit

- Sebagai pengguna, saya ingin mengatur skala tipe, bobot, line-height, dan letter-spacing ketiga peran agar set font dapat dinilai dalam susunan yang realistis.
- Sebagai pengguna, saya ingin mengacak set dalam batas karakter tertentu agar menemukan alternatif tanpa kehilangan arah visual.
- Sebagai pengguna, saya ingin menandai set sebagai favorit dan membukanya kembali nanti di browser yang sama tanpa akun.

### Ekspor dan pengiriman

- Sebagai pengembang, saya ingin menyalin CSS yang langsung bekerja — termasuk `@font-face` dengan jalur berkas yang benar — agar hasil dapat langsung dipakai.
- Sebagai pengguna Praximorph, saya ingin mengirim keputusan tipografi langsung ke Praximorph, atau menyalin/mengunduh token DTCG bila pengiriman langsung tidak tersedia.
- Sebagai pengguna komersial, saya ingin melihat lisensi dan sumber setiap font secara tegas sebelum memakai hasil di proyek berbayar.

## 7. Ruang lingkup MVP

MVP Glyphvox mencakup:

1. Alat kerja set font heading, body, dan mono yang langsung terbuka pada subdomain Glyphvox, dengan penjelasan produk, contoh, dan pertanyaan umum di bawah alat.
2. Tautan ke halaman pusat keluarga produk.
3. Katalog tepat 100 keluarga font terkurasi dari Google Fonts, berkas WOFF2 self-hosted di origin Glyphvox, tanpa permintaan font ke server Google, dengan metadata peran, karakter, konteks, bobot, dukungan aksara, sumber, dan lisensi. Semua font terverifikasi aman komersial menurut lisensi aslinya.
4. Kurasi yang memprioritaskan konteks digital dan editorial; set pasangan disusun manual, aturan otomatis hanya menyaring, tanpa skor angka.
5. Filter berdasarkan konteks, karakter, kategori font, peran, dan dukungan bahasa atau aksara.
6. Pratinjau antarmuka, landing page, dan artikel, semuanya menampilkan ketiga peran termasuk mono pada kode, angka, atau label teknis.
7. Teks contoh yang dapat diubah pengguna.
8. Pengaturan skala tipe, ukuran dasar, bobot heading, bobot body, bobot mono, line-height, dan letter-spacing untuk peran yang relevan.
9. Kunci font heading, body, dan/atau mono secara terpisah.
10. Acak terkendali berdasarkan filter dan kunci yang aktif, mengambil dari set kurasi yang lolos saringan.
11. Pemilih font per peran untuk 100 font katalog dengan pencarian dan filter, memuat contoh huruf (specimen) hanya untuk baris yang terlihat.
12. Riwayat set selama sesi, termasuk kembali ke set sebelumnya.
13. Favorit lokal: tandai, lihat daftar, buka kembali, dan hapus favorit di browser yang sama.
14. Penjelasan alasan set font, kekuatan, dan risiko.
15. Detail sumber dan lisensi setiap font yang ditampilkan tegas.
16. Salin CSS variables lengkap dengan blok `@font-face` self-hosted yang jalurnya bekerja saat ditempel ke proyek pengguna.
17. Salin atau unduh token DTCG JSON versi 2025.10 sebagai sumber utama.
18. Salin ekspor Tailwind v4 yang menyertakan blok `@font-face` yang sama.
19. Kirim langsung ke Praximorph, dengan salin/unduh DTCG sebagai cadangan yang selalu tersedia.
20. Ekspor ringkasan set font dalam format Markdown.
21. Tautan berbagi melalui URL yang memuat keadaan set dan pengaturan utama.
22. Antarmuka responsif untuk desktop, tablet, dan ponsel, tema terang dan gelap mengikuti perangkat dengan pilihan manual tersimpan.
23. Antarmuka bahasa Indonesia dan Inggris sejak V1, dengan bahasa awal mengikuti bahasa browser dan alamat `/id/` serta `/en/`.
24. Analitik agregat tanpa cookie sesuai batas keputusan bersama, menghormati Do Not Track.

MVP tidak mencakup akun, unggahan font, kolaborasi, pembayaran, atau pembuatan design system lengkap.

## 8. Fitur rinci

### 8.1 Pemilihan konteks dan karakter

Pengguna dapat memilih satu konteks utama. Urutan dan penekanan konteks mengikuti prioritas digital dan editorial:

- Antarmuka aplikasi (digital, prioritas)
- Landing page dan produk web (digital, prioritas)
- Artikel, blog, dan publikasi (editorial, prioritas)
- Portofolio (sekunder)
- Presentasi atau materi promosi (sekunder)

Pengguna juga dapat memilih karakter yang dicari, misalnya:

- Netral
- Editorial
- Formal
- Hangat
- Teknis
- Playful
- Tegas
- Klasik
- Minimal

Karakter adalah alat bantu penyaringan, bukan label mutlak dan bukan skor. Satu font dapat memiliki lebih dari satu karakter, dan metadata karakter ditinjau secara manual agar tidak menyesatkan. Mayoritas dari 100 font katalog dan set pasangan kurasi harus melayani konteks prioritas digital dan editorial; konteks sekunder tidak boleh menghabiskan jatah katalog sampai konteks prioritas kekurangan pilihan yang layak.

### 8.2 Set heading, body, dan mono

Setiap rekomendasi selalu terdiri dari tiga peran penuh:

- Satu font heading.
- Satu font body.
- Satu font mono.
- Bobot awal yang disarankan untuk masing-masing peran.
- Skala tipe awal.
- Alasan set tersebut bekerja, termasuk hubungan mono dengan heading dan body.
- Konteks yang paling sesuai.
- Risiko atau batas pemakaian.

Satu keluarga font boleh mengisi lebih dari satu peran bila kurasi menilai itu tepat (misalnya keluarga yang sama untuk heading dan body dengan bobot berbeda), tetapi ketiga peran tetap selalu ada dan selalu diekspor. Pengguna dapat mengganti heading, body, atau mono secara terpisah tanpa kehilangan pengaturan lain yang masih relevan.

### 8.3 Kunci per peran

Pengguna dapat mengunci masing-masing peran secara terpisah:

- Font heading saja.
- Font body saja.
- Font mono saja.
- Kombinasi dua peran, atau ketiganya untuk menilai pengaturan tanpa risiko set berubah saat mengacak.

Ketika satu peran dikunci, fitur acak dan rekomendasi berikutnya hanya mengganti peran yang tidak dikunci. Keadaan kunci harus terlihat jelas, dapat diakses keyboard, dan mudah dilepas.

### 8.4 Acak terkendali dari set kurasi

Fitur acak mengambil dari set pasangan hasil kurasi manual dan harus menghormati saringan berikut:

- Peran yang dikunci tidak berubah.
- Konteks yang dipilih.
- Karakter yang dipilih.
- Kategori font yang diizinkan atau dikecualikan.
- Dukungan aksara yang diminta.
- Bobot minimum atau rentang bobot yang dibutuhkan per peran.
- Penghindaran set yang baru saja ditampilkan.

Aturan otomatis berhenti pada penyaringan itu. Ia tidak memberi skor, tidak mengurutkan kandidat dengan angka, dan tidak mengklaim satu kandidat lebih baik dari kandidat lain yang sama-sama lolos saringan dan sama-sama hasil kurasi.

Pengguna dapat kembali ke set sebelumnya dan maju lagi selama riwayat sesi masih tersedia. Jika tidak ada set yang memenuhi filter, Glyphvox harus menjelaskan filter mana yang membuat hasil kosong dan menawarkan cara melonggarkannya.

### 8.5 Teks contoh yang dapat diubah

Pengguna dapat mengubah:

- Judul utama.
- Subjudul atau ringkasan.
- Paragraf.
- Teks tombol.
- Label antarmuka.
- Nama merek atau produk contoh.
- Cuplikan kode atau data contoh untuk peran mono.

Glyphvox menyediakan teks contoh bawaan dalam bahasa Indonesia dan Inggris. Teks bawaan harus mencakup huruf besar, huruf kecil, angka, tanda baca, dan karakter Latin berdiakritik yang relevan untuk pengujian.

Perubahan teks contoh tidak boleh mengubah pilihan font secara diam-diam. Jika karakter tertentu tidak tersedia pada font terpilih, Glyphvox harus memberi peringatan yang jelas per peran.

### 8.6 Pratinjau antarmuka

Pratinjau antarmuka menampilkan:

- Judul halaman.
- Label formulir.
- Teks bantuan.
- Tombol.
- Item daftar atau tabel sederhana dengan angka yang perlu dibaca cepat.
- Status atau badge.
- Cuplikan kode, perintah, atau nilai teknis dengan font mono.

Pratinjau ini menilai ukuran kecil, kejelasan label, keterbacaan angka, dan kesesuaian body serta mono untuk produk digital. Jika heading dan body sama-sama dekoratif, Glyphvox harus memberi peringatan bahwa set tersebut mungkin kurang cocok untuk antarmuka padat.

### 8.7 Pratinjau landing page

Pratinjau landing page menampilkan:

- Nama produk.
- Judul hero.
- Penjelasan singkat.
- Tombol utama dan sekunder.
- Judul fitur.
- Teks fitur.
- Angka atau statistik contoh, dengan label teknis memakai mono bila relevan.

Pratinjau ini menilai kesan pertama, hierarki, dan apakah heading cukup kuat tanpa mengorbankan keterbacaan body.

### 8.8 Pratinjau artikel

Pratinjau artikel menampilkan:

- Judul artikel.
- Ringkasan atau lead paragraph.
- Paragraf panjang.
- Subjudul.
- Kutipan.
- Daftar.
- Keterangan gambar atau teks kecil.
- Angka, tanda baca, dan istilah teknis atau kode sebaris (inline code) dengan font mono dalam kalimat.

Tujuannya adalah menilai keterbacaan jangka panjang, ritme paragraf, dan hubungan heading, body, dan mono dalam konteks editorial.

### 8.9 Skala tipe dan pengaturan per peran

Pengguna dapat mengatur:

- Ukuran dasar body.
- Rasio skala tipe.
- Jumlah tingkat heading yang ditampilkan.
- Bobot heading, bobot body, dan bobot mono.
- Line-height heading, body, dan mono.
- Letter-spacing heading dan body; letter-spacing mono hanya bila tidak merusak keterbacaan kode, dengan peringatan bila diubah dari nilai aman.
- Ukuran mono relatif terhadap body, karena mono sering perlu sedikit lebih kecil atau lebih besar agar sejajar secara visual.

Glyphvox menyediakan beberapa preset skala yang masuk akal, tetapi pengguna tetap dapat menyesuaikan nilai secara manual. Setiap perubahan harus langsung terlihat pada pratinjau dan tercermin pada CSS serta token ekspor.

Untuk pemakaian web, ekspor harus dapat menghasilkan ukuran responsif dengan `clamp()` bila pengguna memilih mode responsif. Nilai minimum, nilai ideal, dan nilai maksimum harus ditampilkan secara transparan, bukan disembunyikan di balik preset.

### 8.10 Alasan set font

Setiap set memiliki penjelasan yang mencakup:

- Hubungan karakter antara heading, body, dan mono.
- Perbedaan atau kesamaan bentuk yang penting.
- Alasan set cocok untuk konteks terpilih, terutama konteks digital dan editorial yang menjadi prioritas.
- Situasi ketika set tersebut sebaiknya dihindari.
- Saran bobot dan ukuran awal per peran.

Contoh arah penjelasan yang diharapkan:

- Heading memiliki kontras goresan tinggi sehingga terasa editorial, body memiliki x-height besar dan bentuk terbuka sehingga tetap nyaman untuk paragraf, dan mono-nya cukup sempit untuk kode sebaris tanpa mendominasi baris.
- Ketiga font sama-sama geometris, tetapi heading lebih sempit dan tegas; set ini cocok untuk landing page, namun body perlu diuji pada ukuran kecil untuk antarmuka padat dan mono-nya perlu diperiksa pada angka tabel.
- Heading dan body terlalu mirip dalam lebar dan ritme, sehingga hierarki lebih bergantung pada bobot dan ukuran daripada karakter huruf.

Penjelasan berasal dari penilaian kurasi manual dan aturan saringan, dan ditampilkan sebagai itu. Tidak ada skor angka yang menyertai penjelasan, di antarmuka maupun ekspor.

### 8.11 Detail font dan lisensi yang tegas

Setiap font memiliki panel detail yang menampilkan, tanpa bergantung pada hover:

- Nama keluarga font.
- Peran saat ini: heading, body, atau mono.
- Kategori font.
- Karakter utama.
- Bobot yang tersedia.
- Ketersediaan italic, bila ada.
- Dukungan aksara dan bahasa yang telah diverifikasi.
- Nama desainer atau foundry, bila metadata sumber menyediakannya.
- Sumber resmi atau halaman distribusi font di Google Fonts.
- Nama lisensi, ditampilkan tegas.
- Tautan ke teks lisensi.
- Ringkasan pemakaian yang diizinkan berdasarkan lisensi, termasuk pernyataan bahwa font aman dipakai untuk pekerjaan komersial menurut lisensi tersebut dan batasan pentingnya, misalnya ketentuan nama terdaftar (reserved font name) atau larangan menjual berkas font itu sendiri bila lisensinya memuat ketentuan itu.
- Tanggal terakhir metadata lisensi diperiksa.

Glyphvox tidak boleh menyimpulkan izin komersial hanya dari fakta bahwa font dapat diunduh gratis. Status aman komersial harus mengikuti teks lisensi sumbernya dan sudah diverifikasi sebelum font masuk katalog. Font yang belum terverifikasi tidak tampil sebagai pilihan sama sekali.

### 8.12 Favorit lokal

Pengguna dapat menandai set font beserta pengaturan utamanya sebagai favorit, melihat daftar favorit, membuka kembali satu favorit ke alat kerja, dan menghapus favorit. Fitur ini tersedia sejak V1 dan tidak memerlukan akun.

Data favorit disimpan secara lokal di browser. Glyphvox harus menjelaskan bahwa data dapat hilang jika penyimpanan browser dibersihkan dan tidak berpindah otomatis ke perangkat lain. Teks contoh pribadi tidak ikut disimpan dalam favorit kecuali pengguna secara eksplisit memilih menyimpannya.

### 8.13 Berbagi melalui URL

Keadaan penting set dapat dimuat dalam URL, termasuk:

- Font heading, body, dan mono.
- Bobot terpilih per peran.
- Konteks dan karakter.
- Skala tipe.
- Line-height dan letter-spacing.
- Mode pratinjau.

Teks contoh pribadi pengguna tidak dimasukkan ke URL secara bawaan, untuk menghindari URL yang sangat panjang dan kebocoran isi yang tidak disadari. Jika kelak teks contoh ikut dibagikan, pengguna harus memilihnya secara eksplisit.

### 8.14 Pemilih font untuk 100 font katalog

Pengguna dapat mengganti satu peran lewat pemilih font yang memuat seluruh 100 font katalog:

- Pencarian berdasarkan nama keluarga.
- Filter berdasarkan peran yang cocok, kategori, karakter, konteks, dukungan aksara, dan ketersediaan bobot atau italic.
- Setiap baris menampilkan nama font, kategori, karakter, bobot tersedia, dan nama lisensi; contoh huruf singkat (specimen) hanya dimuat untuk baris yang sedang terlihat, sesuai strategi pemuatan pada bagian 14.3.
- Font yang tidak cocok untuk peran yang sedang diganti tetap dapat dipilih hanya bila kurasi mengizinkannya untuk peran itu; bila tidak, barisnya ditandai tidak cocok beserta alasannya, bukan disembunyikan diam-diam.
- Pemilih dapat dipakai penuh dengan keyboard, dan memilih font tidak mengubah dua peran lainnya.

## 9. Alur UX

### 9.1 Alur utama

1. Pengguna membuka subdomain Glyphvox dari halaman pusat atau langsung dari alamat produk, dalam bahasa Indonesia atau Inggris sesuai bahasa browser atau alamat `/id/` dan `/en/`.
2. Alat kerja langsung terbuka dengan set awal heading, body, dan mono; penjelasan produk berada di bawah alat.
3. Pengguna memilih konteks dan karakter, atau langsung menilai set awal.
4. Glyphvox menampilkan pratinjau sesuai konteks, dengan mono terlihat pada kode, angka, atau label teknis.
5. Pengguna mengubah teks contoh bila perlu.
6. Pengguna mengunci peran yang disukai.
7. Pengguna mengacak atau mengganti peran yang belum dikunci, termasuk lewat pemilih font.
8. Pengguna membaca alasan set font dan memeriksa lisensi ketiga font.
9. Pengguna menyesuaikan skala tipe dan pengaturan dasar.
10. Pengguna menandai favorit, menyalin CSS atau ekspor Tailwind v4, menyalin/mengunduh token DTCG JSON, mengirim langsung ke Praximorph, atau membagikan URL.

### 9.2 Alur pengguna yang sudah memiliki satu font

1. Pengguna mencari font yang sudah dimiliki atau sudah diputuskan di pemilih font.
2. Pengguna menetapkannya pada satu peran: heading, body, atau mono.
3. Pengguna mengunci peran tersebut.
4. Glyphvox menyarankan pengisi dua peran lainnya dari set kurasi yang lolos saringan.
5. Pengguna menilai beberapa alternatif tanpa kehilangan font awal.

### 9.3 Alur pengguna yang hanya ingin hasil cepat

1. Pengguna memilih konteks.
2. Glyphvox menampilkan satu set kurasi yang siap dinilai.
3. Pengguna menekan acak bila belum cocok.
4. Pengguna menyalin CSS yang langsung bekerja setelah menemukan set yang diterima.

Alur cepat ini tidak boleh memaksa pengguna mengisi formulir panjang sebelum melihat hasil.

### 9.4 Keadaan kosong dan kesalahan

Glyphvox harus menangani:

- Tidak ada set yang memenuhi filter.
- Font gagal dimuat pada satu atau lebih peran.
- Karakter contoh tidak tersedia pada font satu peran.
- Bobot yang diminta tidak tersedia.
- URL berbagi berisi font yang sudah tidak ada di katalog.
- Ekspor gagal dibuat.
- Pengiriman langsung ke Praximorph gagal atau Praximorph tidak dapat dijangkau; pengguna diarahkan ke salin/unduh DTCG tanpa kehilangan keadaan set.
- Koneksi lambat atau terputus setelah halaman terbuka.

Pesan kesalahan harus menjelaskan apa yang terjadi dan tindakan yang dapat dilakukan pengguna. Font cadangan boleh ditampilkan sementara, tetapi Glyphvox tidak boleh berpura-pura bahwa font pilihan berhasil dimuat.

## 10. Input, output, dan ekspor

### 10.1 Input pengguna

Input utama:

- Konteks pemakaian.
- Karakter yang dicari.
- Font heading, body, dan mono.
- Kunci heading, body, dan/atau mono.
- Filter kategori, peran, dan dukungan aksara.
- Teks contoh, termasuk cuplikan kode contoh.
- Ukuran dasar dan rasio skala.
- Bobot heading, body, dan mono.
- Line-height dan letter-spacing per peran.
- Ukuran mono relatif.
- Mode pratinjau.
- Tanda favorit.

### 10.2 Output di layar

Output utama:

- Pratinjau antarmuka, landing page, dan artikel dengan ketiga peran.
- Nama dan detail ketiga font, termasuk lisensi yang tegas.
- Alasan set font, kekuatan, dan risiko, tanpa skor angka.
- Skala tipe yang dihasilkan.
- Peringatan keterbacaan, glyph, bobot, atau lisensi.
- CSS, token, dan ekspor lain yang siap disalin, diunduh, atau dikirim langsung.

### 10.3 Salin CSS dengan jalur font yang bekerja

Ekspor CSS wajib bekerja saat ditempel ke halaman kosong di origin lain, tanpa pengguna harus mencari berkas font sendiri terlebih dahulu. Karena itu ekspor CSS selalu menyertakan blok `@font-face` untuk setiap keluarga, bobot, dan gaya yang dipakai ketiga peran, dengan `src` berupa URL absolut ke berkas WOFF2 self-hosted di origin Glyphvox.

Syarat jalur font yang bekerja:

- URL pada ekspor nyata memakai origin Glyphvox yang benar-benar ter-deploy, bukan placeholder dan bukan jalur relatif yang hanya bekerja di situs Glyphvox. Placeholder `[domain-pusat]` pada contoh di PRD ini hanya karena nama domain pusat belum diputuskan.
- Berkas WOFF2 di origin Glyphvox disajikan dengan header `Access-Control-Allow-Origin: *` agar `@font-face` lintas origin dari proyek pengguna tidak diblokir browser, dan dengan cache immutable berbasis hash nama berkas agar kunjungan berikutnya tidak mengunduh ulang.
- Setiap `@font-face` memuat `font-family`, `src` WOFF2, `font-weight` (atau rentang bobot untuk variable font), `font-style`, `font-display: swap`, dan `unicode-range` subset yang dipakai (Latin, dan Latin Extended bila teks atau pengaturan membutuhkannya).
- Hanya bobot dan gaya yang benar-benar dipakai set terpilih yang diekspor, bukan seluruh keluarga.
- Komentar kepala ekspor mencantumkan nama ketiga font, nama lisensi dan tautan lisensinya, pernyataan hasil bebas dipakai komersial tanpa atribusi, dan catatan bahwa font tetap mengikuti lisensi aslinya. Komentar yang sama menjelaskan bahwa URL font menunjuk ke origin Glyphvox sehingga halaman pengguna akan meminta berkas font dari sana, dan bahwa pengguna dapat meng-host sendiri berkas font yang diperoleh dari sumber resminya sesuai lisensi lalu mengganti jalur `src` bila tidak menginginkan permintaan itu.
- Tidak ada URL Google Fonts pada ekspor; tidak ada permintaan ke server Google dari CSS hasil ekspor.

Ekspor CSS minimal mencakup variabel dan aturan untuk ketiga peran:

- Variabel font heading, body, dan mono beserta font stack cadangannya.
- Ukuran dasar dan skala heading serta teks kecil.
- Bobot heading, body, dan mono.
- Line-height heading, body, dan mono.
- Letter-spacing heading dan body, serta mono bila diatur.
- Ukuran mono relatif.
- Aturan dasar untuk heading, body, dan elemen mono (`code`, `pre`, `kbd`, `samp`).

Contoh bentuk keluaran yang diharapkan:

```css
/* Glyphvox — set font heading, body, dan mono.
   Heading: Nama Heading — lisensi: <nama lisensi> <tautan lisensi>
   Body: Nama Body — lisensi: <nama lisensi> <tautan lisensi>
   Mono: Nama Mono — lisensi: <nama lisensi> <tautan lisensi>
   Hasil ini bebas dipakai komersial tanpa atribusi.
   Font tetap mengikuti lisensi aslinya.
   Berkas font dimuat dari origin Glyphvox; ganti jalur src bila
   meng-host sendiri berkas dari sumber resmi sesuai lisensi. */

@font-face {
  font-family: "Nama Heading";
  src: url("https://glyphvox.[domain-pusat]/fonts/nama-heading/nama-heading-700-latin.<hash>.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+2000-206F;
}

@font-face {
  font-family: "Nama Body";
  src: url("https://glyphvox.[domain-pusat]/fonts/nama-body/nama-body-400-latin.<hash>.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+2000-206F;
}

@font-face {
  font-family: "Nama Mono";
  src: url("https://glyphvox.[domain-pusat]/fonts/nama-mono/nama-mono-400-latin.<hash>.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+2000-206F;
}

:root {
  --font-heading: "Nama Heading", serif;
  --font-body: "Nama Body", sans-serif;
  --font-mono: "Nama Mono", ui-monospace, monospace;
  --font-size-base: 1rem;
  --font-size-h1: clamp(2.5rem, 6vw, 4.5rem);
  --font-size-h2: clamp(2rem, 4vw, 3rem);
  --font-size-h3: 1.5rem;
  --font-size-mono: 0.92em;
  --font-weight-heading: 700;
  --font-weight-body: 400;
  --font-weight-mono: 400;
  --line-height-heading: 1.05;
  --line-height-body: 1.65;
  --line-height-mono: 1.55;
  --letter-spacing-heading: -0.02em;
  --letter-spacing-body: 0;
}

body {
  font-family: var(--font-body);
  font-size: var(--font-size-base);
  line-height: var(--line-height-body);
  letter-spacing: var(--letter-spacing-body);
}

h1,
h2,
h3 {
  font-family: var(--font-heading);
  font-weight: var(--font-weight-heading);
  line-height: var(--line-height-heading);
  letter-spacing: var(--letter-spacing-heading);
}

code,
pre,
kbd,
samp {
  font-family: var(--font-mono);
  font-size: var(--font-size-mono);
  font-weight: var(--font-weight-mono);
  line-height: var(--line-height-mono);
}
```

Bila satu peran memakai italic atau bobot tambahan pada pratinjau dan pengaturan, blok `@font-face` untuk gaya dan bobot itu ikut diekspor. Bila font adalah variable font, satu blok `@font-face` dengan rentang `font-weight` menggantikan blok per bobot.

### 10.4 Token DTCG JSON 2025.10 dan Tailwind v4

DTCG JSON versi stabil 2025.10 adalah sumber utama token Glyphvox dan dipatok untuk semua produk keluarga. Token minimal mencakup:

- Nama font heading, body, dan mono beserta font stack cadangan, sebagai token `fontFamily`.
- Bobot terpilih per peran, sebagai token `fontWeight`.
- Ukuran dasar dan skala tipe, sebagai token `dimension` dengan `$value` berbentuk objek `{ "value": ..., "unit": "rem" }` sesuai spesifikasi 2025.10, bukan string bentuk draf lama.
- Line-height per peran, sebagai token `number`.
- Letter-spacing dan ukuran mono relatif, dengan satuan dinyatakan eksplisit agar tidak ditebak penerima.
- Token komposit `typography` per peran yang merangkai keluarga, bobot, ukuran, line-height, dan letter-spacing.
- Konteks, karakter, dan alasan set font.
- Sumber, nama lisensi, tautan lisensi, dan tanggal pemeriksaan lisensi masing-masing font.
- Versi skema token Glyphvox dan versi DTCG 2025.10 yang dipakai.
- Jalur berkas WOFF2 self-hosted per keluarga, bobot, dan gaya yang dipakai, agar penerima token dapat menyusun `@font-face` yang sama dengan ekspor CSS.

Contoh potongan bentuk token:

```json
{
  "$extensions": {
    "glyphvox": {
      "dtcgVersion": "2025.10",
      "schemaVersion": "1.0.0",
      "context": "interface",
      "character": ["netral", "teknis"]
    }
  },
  "font": {
    "family": {
      "heading": { "$type": "fontFamily", "$value": ["Nama Heading", "serif"] },
      "body": { "$type": "fontFamily", "$value": ["Nama Body", "sans-serif"] },
      "mono": { "$type": "fontFamily", "$value": ["Nama Mono", "ui-monospace", "monospace"] }
    },
    "weight": {
      "heading": { "$type": "fontWeight", "$value": 700 },
      "body": { "$type": "fontWeight", "$value": 400 },
      "mono": { "$type": "fontWeight", "$value": 400 }
    },
    "size": {
      "base": { "$type": "dimension", "$value": { "value": 1, "unit": "rem" } },
      "h1": { "$type": "dimension", "$value": { "value": 4.5, "unit": "rem" } }
    },
    "lineHeight": {
      "heading": { "$type": "number", "$value": 1.05 },
      "body": { "$type": "number", "$value": 1.65 },
      "mono": { "$type": "number", "$value": 1.55 }
    }
  }
}
```

Ukuran responsif `clamp()` tidak dipaksakan menjadi token `dimension` tunggal: nilai minimum dan maksimumnya dicatat pada ekstensi token, dan bentuk `clamp()`-nya dihasilkan pada ekspor CSS dan Tailwind v4 dari nilai yang sama.

Token harus cukup terstruktur untuk dipakai Praximorph tanpa menebak makna setiap nilai. Dari token DTCG yang sama, Glyphvox menghasilkan CSS variables dan ekspor Tailwind v4 agar ketiga keluaran tidak saling bertentangan. Ekspor Tailwind v4 memakai `@theme` dengan `--font-heading`, `--font-body`, dan `--font-mono` serta token ukuran dan line-height yang setara, dan menyertakan blok `@font-face` yang sama dengan ekspor CSS agar jalur fontnya juga bekerja; ekspor Tailwind tidak boleh mengandaikan font sudah terpasang di proyek pengguna.

Validasi token terhadap spesifikasi DTCG 2025.10 menjadi bagian dari pengujian otomatis.

### 10.5 Kirim langsung ke Praximorph, salin, dan unduh

Pengguna mempunyai tiga jalur meneruskan keputusan tipografi ke Praximorph, semuanya tersedia di V1:

1. **Kirim langsung.** Tombol kirim langsung membuka Praximorph dan menyerahkan token DTCG set aktif beserta konteks, karakter, alasan, sumber, dan lisensi ketiga font, tanpa pengguna menyalin atau mengunduh berkas secara manual.
2. **Salin DTCG.** Token yang sama disalin ke clipboard untuk ditempel ke Praximorph atau alat lain.
3. **Unduh DTCG.** Token yang sama diunduh sebagai berkas `.json`.

Isi muatan ketiga jalur identik dan berversi skema. Teks contoh pribadi pengguna tidak ikut terkirim. Bila pengiriman langsung gagal, ditolak penerima, atau Praximorph tidak dapat dijangkau, keadaan set pengguna tidak hilang dan Glyphvox menawarkan jalur salin/unduh pada saat itu juga.

Mekanisme teknis pengiriman langsung antar-subdomain belum diputuskan dan wajib dibuktikan lewat spike sebelum fitur ini dibangun (bagian 15.2). Keputusan produknya tidak berubah oleh hasil spike: tombol kirim langsung ada di V1, dan salin/unduh selalu menjadi cadangan.

Karena urutan bangun keluarga produk menempatkan Glyphvox sebelum Praximorph, pengiriman langsung pada rilis Glyphvox diuji terhadap kontrak muatan dan penerima uji (stub) Praximorph; integrasi ujung-ke-ujung dengan Praximorph yang sudah live diverifikasi ulang saat Praximorph dirilis, tanpa mengubah format muatan.

### 10.6 Ringkasan Markdown

Ekspor Markdown berisi:

- Nama set font ketiga peran.
- Konteks dan karakter.
- Alasan set font, kekuatan, dan risiko, tanpa skor angka.
- Pengaturan tipografi per peran.
- Sumber, nama lisensi, tautan lisensi, dan tanggal pemeriksaan ketiga font.
- Catatan risiko atau batas pemakaian.
- Tautan kembali ke set di Glyphvox, bila tersedia.

Format ini berguna untuk brief desain, dokumentasi proyek, atau masukan bagi AI.

### 10.7 Unduhan berkas font

V1 tidak menjanjikan unduhan paket berkas font dari Glyphvox. Jalur font yang bekerja disediakan lewat `@font-face` yang menunjuk ke berkas WOFF2 self-hosted di origin Glyphvox. Pengguna yang ingin meng-host sendiri diarahkan memperoleh berkas dari sumber resmi font sesuai lisensinya, lalu mengganti jalur `src` pada CSS hasil ekspor.

## 11. Aturan kualitas dan validasi

### 11.1 Kualitas katalog 100 font

Setiap font yang masuk katalog 100 font harus memiliki metadata minimum:

- Nama keluarga.
- Peran yang cocok: heading, body, dan/atau mono.
- Kategori.
- Karakter.
- Konteks yang sesuai, dengan penanda prioritas digital dan editorial.
- Bobot dan gaya yang tersedia.
- Dukungan aksara yang diverifikasi.
- Sumber resmi di Google Fonts.
- Nama lisensi, tautan lisensi, ringkasan izin komersial, dan batasan penting lisensi.
- Tanggal pemeriksaan lisensi.
- Berkas WOFF2 self-hosted per bobot, gaya, dan subset yang dikirim, beserta ukurannya.
- Status aktif atau tidak aktif.

Font dengan metadata lisensi yang belum jelas, atau yang lisensinya tidak mengizinkan pemakaian komersial dan penyematan web sesuai cara Glyphvox menyajikannya, tidak masuk katalog. Tidak ada pengecualian dan tidak ada label “sebaiknya aman”: katalog hanya berisi font yang terverifikasi aman komersial menurut lisensi aslinya.

Katalog harus memiliki cukup pilihan layak untuk masing-masing dari tiga peran pada konteks prioritas digital dan editorial. Jatah 100 font tidak boleh habis oleh font dekoratif yang hanya cocok untuk konteks sekunder.

### 11.2 Dukungan aksara Indonesia dan Latin

Glyphvox harus menguji dukungan untuk:

- Huruf Latin dasar A sampai Z dan a sampai z.
- Angka 0 sampai 9, termasuk angka tabular untuk tabel dan data bila font menyediakannya.
- Tanda baca umum.
- Tanda kutip dan apostrof tipografis.
- Tanda hubung, en dash, dan em dash.
- Karakter berdiakritik yang umum dalam nama dan kata serapan, misalnya é, è, ê, á, à, í, ó, ú, ñ, dan ç.
- Simbol mata uang dan persen yang relevan untuk antarmuka.
- Karakter kode umum untuk peran mono, misalnya kurung kurawal, kurung siku, garis miring terbalik, dan tanda sama dengan, serta keterbedaan karakter mirip seperti `0` dan `O`, `1`, `l`, dan `I`.

Bahasa Indonesia umumnya memakai aksara Latin dasar, tetapi nama orang, nama tempat, istilah asing, dan kata serapan dapat membutuhkan karakter tambahan. Karena itu, dukungan Latin yang lebih luas tetap perlu ditampilkan secara jujur dan tidak boleh diklaim hanya berdasarkan kategori font.

Jika glyph tertentu tidak tersedia, pratinjau harus menandai masalah tersebut per peran dan ekspor harus menyertakan peringatan.

### 11.3 Validasi set font

Sistem rekomendasi dan acak harus memeriksa sebagai saringan, bukan sebagai skor:

- Heading, body, dan mono tidak tertukar perannya tanpa alasan kurasi yang jelas.
- Font body cukup terbaca pada ukuran dasar yang dipilih.
- Font mono cukup terbaca pada ukuran relatif yang dipilih dan karakter miripnya dapat dibedakan.
- Bobot yang disarankan benar-benar tersedia untuk ketiga peran.
- Italic tidak dijanjikan bila font tidak memilikinya.
- Browser tidak dipaksa membuat faux bold atau faux italic secara diam-diam.
- Perbedaan heading dan body cukup terasa, kecuali kurasi memang memilih set satu keluarga atau gaya yang sangat dekat dan alasannya dinyatakan.
- Set tidak hanya dibedakan oleh warna atau ukuran pada pratinjau.

### 11.4 Validasi pengaturan

Glyphvox harus memberi peringatan bila:

- Ukuran body terlalu kecil untuk konteks antarmuka atau artikel.
- Line-height body terlalu rapat untuk paragraf panjang.
- Letter-spacing body terlalu lebar sehingga kata sulit dibaca.
- Heading memakai letter-spacing yang merusak bentuk huruf bersambung atau ligatur penting.
- Ukuran mono relatif membuat kode jauh lebih besar atau lebih kecil dari teks di sekitarnya sampai mengganggu baris.
- Rasio skala menghasilkan lompatan ukuran yang terlalu ekstrem untuk konteks terpilih.
- Panjang baris pratinjau terlalu panjang atau terlalu pendek untuk menilai keterbacaan.

Peringatan tidak selalu berarti pengguna dilarang melanjutkan. Pengguna tetap dapat memakai pengaturan ekstrem untuk kebutuhan khusus, tetapi risikonya harus terlihat.

### 11.5 Validasi ekspor

Sebelum CSS, token, atau pengiriman langsung dibuat, sistem harus memastikan:

- Nama font dan font stack valid untuk ketiga peran.
- Bobot dan gaya yang diekspor tersedia, dan blok `@font-face`-nya menunjuk ke berkas WOFF2 self-hosted yang benar-benar ada.
- Nilai ukuran, line-height, dan letter-spacing berada dalam rentang yang masuk akal.
- Informasi lisensi ketiga font ikut tercantum pada ekspor CSS, Markdown, token, dan muatan kirim langsung.
- Tidak ada URL Google Fonts dan tidak ada skor angka pada keluaran apa pun.
- Muatan kirim langsung, salin, dan unduh DTCG identik isinya dan lolos validasi skema berversi.

## 12. Aksesibilitas, tema, dan responsif

### 12.1 Aksesibilitas

Glyphvox harus memenuhi kebutuhan berikut:

- Semua fungsi inti, termasuk pemilih font, kunci per peran, favorit, dan kirim langsung, dapat digunakan dengan keyboard.
- Urutan fokus mengikuti alur visual.
- Indikator fokus terlihat jelas.
- Setiap kontrol memiliki label yang dapat dibaca teknologi bantu.
- Keadaan terkunci, terpilih, favorit, dan aktif tidak hanya ditunjukkan dengan warna.
- Teks antarmuka memenuhi kontras yang memadai pada tema terang dan gelap.
- Pratinjau tetap dapat dibaca saat halaman diperbesar sampai 200 persen.
- Animasi pergantian set menghormati preferensi reduced motion.
- Teks contoh yang dapat diubah tetap memiliki label dan petunjuk yang jelas.
- Peringatan lisensi, glyph, dan keterbacaan dapat diakses tanpa bergantung pada hover.
- Nama font tidak hanya disampaikan sebagai gambar teks.

### 12.2 Tema

Tema terang dan gelap keduanya tersedia sejak V1, mengikuti pengaturan perangkat sebagai bawaan, dengan pilihan manual yang tersimpan di browser. Pratinjau set font harus tetap dapat dinilai pada kedua tema; tema antarmuka tidak boleh mengubah font katalog yang sedang dinilai.

### 12.3 Responsif

Pada desktop, pratinjau dan kontrol dapat tampil berdampingan agar pengguna dapat menilai hasil sambil mengubah pengaturan.

Pada tablet dan ponsel:

- Pratinjau tetap menjadi elemen utama.
- Kontrol penting seperti acak, kunci per peran, ganti mode pratinjau, favorit, dan ekspor mudah dijangkau.
- Panel pengaturan lanjutan dan pemilih font dapat dibuka dan ditutup tanpa menutupi seluruh konteks.
- Teks contoh tidak boleh terpotong secara tidak wajar.
- Pengguna tetap dapat membaca alasan set font dan lisensi ketiga font tanpa harus membuka banyak lapisan menu.

Glyphvox tidak boleh mengorbankan keterbacaan pratinjau hanya untuk memasukkan semua kontrol ke satu layar ponsel.

## 13. Privasi dan keamanan

### Privasi

- Fungsi inti tidak memerlukan akun.
- Teks contoh pengguna diproses di browser dan tidak dikirim ke server secara bawaan, termasuk tidak ikut pada URL berbagi, favorit, ekspor, dan muatan kirim langsung ke Praximorph.
- Favorit dan riwayat sesi disimpan secara lokal di browser.
- URL berbagi tidak memuat teks contoh pribadi secara bawaan.
- Analitik hanya mencatat hitungan agregat tanpa cookie: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Teks contoh, hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati, dan batas ini dijelaskan kepada pengguna.
- Font katalog dimuat dari origin Glyphvox sendiri. Tidak ada permintaan font ke Google atau layanan pihak ketiga dari halaman Glyphvox, sehingga kunjungan pengguna tidak diteruskan ke peladen font pihak ketiga.
- CSS hasil ekspor menunjuk ke berkas font di origin Glyphvox; komentar ekspor menyatakan hal itu dan cara mengganti jalurnya bila pengguna meng-host sendiri.

### Keamanan

- Teks contoh pengguna harus ditampilkan sebagai teks, bukan HTML yang dapat menjalankan skrip.
- Parameter URL harus divalidasi sebelum dipakai untuk memilih font atau pengaturan.
- Ekspor CSS, token, dan Markdown harus menghindari penyisipan kode berbahaya dari nama font atau teks pengguna.
- Tautan sumber dan lisensi font harus mengarah ke alamat yang telah diverifikasi.
- Berkas WOFF2 disajikan dengan `Access-Control-Allow-Origin: *` dan cache immutable berbasis hash; header ini hanya untuk berkas font publik, bukan untuk data pengguna.
- Pengiriman langsung ke Praximorph harus memvalidasi asal dan tujuan sesuai mekanisme hasil spike, membatasi ukuran muatan, dan memvalidasi skema muatan di sisi penerima; muatan tidak memuat teks contoh pribadi.
- Header keamanan dan kebijakan konten mengikuti standar keluarga produk yang berlaku saat produk dibangun, tanpa membuka permintaan ke origin font pihak ketiga.

## 14. Arahan teknis

Kerangka bersama pada bagian 1.2 sudah diputuskan dan bukan bahan pertimbangan ulang di bagian ini. Bagian ini mengatur hal teknis khas Glyphvox di dalam kerangka tersebut.

### 14.1 Bentuk aplikasi

- Aplikasi berada dalam monorepo `FaLjourney/core` dengan SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static; tanpa server dan tanpa database.
- Di-deploy di Vercel sebagai satu proyek untuk subdomain Glyphvox dari monorepo yang sama.
- Tidak memerlukan akun untuk fungsi inti.
- Keadaan set dapat disimpan dalam URL dan penyimpanan lokal; favorit disimpan lokal.
- Katalog 100 font dan metadata set kurasi disiapkan sebagai data statis; berkas WOFF2 self-hosted disajikan sebagai aset statis dari origin Glyphvox.
- Subdomain Glyphvox langsung membuka alat kerja. Penjelasan di bawah alat harus dapat ditemukan mesin pencari dalam bahasa Indonesia dan Inggris, sedangkan alat kerja harus tetap cepat dan interaktif.
- Antarmuka memakai Manrope dan JetBrains Mono self-hosted serta ikon Lucide; font antarmuka tidak ikut dihitung sebagai font katalog dan tidak menggantikan font pratinjau.

### 14.2 Data katalog

Setiap font dari 100 font katalog membutuhkan data terstruktur untuk:

- Identitas dan nama keluarga.
- Peran yang cocok, kategori, dan karakter.
- Konteks yang sesuai beserta penanda prioritas digital dan editorial.
- Bobot dan gaya yang tersedia.
- Dukungan aksara yang diverifikasi.
- Sumber resmi di Google Fonts dan lisensi lengkap beserta tanggal pemeriksaan.
- Berkas WOFF2 self-hosted per bobot, gaya, dan subset yang dikirim, beserta ukuran berkasnya.
- Status pemeriksaan metadata dan status aktif.

Set pasangan berasal dari kurasi manual. Aturan otomatis hanya menyaring set kurasi dan kandidat peran berdasarkan syarat aktif; tidak ada skor angka pada data katalog, set pasangan, atau hasil saringan.

Pembaruan katalog mengikuti proses manual: font baru atau pengganti hanya masuk setelah lisensi, dukungan aksara, berkas WOFF2, dan anggaran ukurannya terverifikasi, dan jumlah katalog V1 tetap 100.

### 14.3 Anggaran ukuran 100 font dan strategi pemilih serta pemuatan seperlunya

100 font self-hosted hanya layak bila ukuran dan pemuatannya dibuktikan, bukan diasumsikan. Anggaran berikut adalah gerbang pembuktian: ia wajib diukur dengan daftar 100 font yang sebenarnya (atau kandidat 100 font final) pada prototipe sebelum pembangunan MVP dilanjutkan, dan wajib dipenuhi sebelum rilis. Bila anggaran terlampaui, yang dikurangi adalah bobot, gaya, atau subset yang dikirim per font, atau strategi pemuatannya diperbaiki — bukan jumlah font diturunkan dari 100, bukan peran mono dibuang, dan bukan pemuatan dialihkan ke server Google.

Anggaran ukuran:

| Hal yang diukur | Anggaran |
| --- | --- |
| Jumlah keluarga font katalog | Tepat 100 |
| Total ukuran seluruh berkas WOFF2 katalog yang di-deploy (semua bobot, gaya, dan subset yang dikirim) | Maksimal 40 MB |
| Transfer metadata katalog terkompresi | Maksimal 150 KB |
| Transfer font pada muatan awal | Maksimal 360 KB terkompresi, hanya font heading, body, dan mono set awal pada bobot dan gaya yang tampil, subset Latin terlebih dahulu |
| Font katalog di luar set awal pada muatan awal | Nol berkas |
| Permintaan font ke server Google atau pihak ketiga | Nol, pada muatan awal maupun sesudahnya |
| Transfer font saat mengganti atau mengacak satu peran | Maksimal 120 KB terkompresi untuk peran yang berubah, termasuk subset Latin Extended bila teks membutuhkannya |
| Specimen pemilih font | Hanya baris yang terlihat; maksimal 12 keluarga specimen dimuat dalam satu gelombang tampilan, satu bobot dan gaya per keluarga, subset Latin, maksimal 60 KB per berkas specimen |

Strategi pemilih dan pemuatan seperlunya:

1. **Jangan memuat seluruh katalog di awal.** Halaman awal hanya memuat font yang benar-benar tampil pada pratinjau pertama: heading, body, dan mono set awal.
2. **Metadata dulu, berkas font kemudian.** Pencarian dan filter pemilih bekerja pada metadata katalog; berkas font tidak dimuat hanya karena font lolos filter.
3. **Specimen hanya untuk baris terlihat.** Pemilih memakai daftar berjendela (virtualized/windowed) dan pengamatan visibilitas baris; specimen dimuat saat baris mendekati area terlihat, dibatalkan atau ditinggalkan dari antrean bila filter berubah, dan nama font tetap terbaca dengan font antarmuka selama specimen belum termuat.
4. **Muat berdasarkan kebutuhan peran.** Font tambahan dimuat ketika pengguna memilihnya untuk satu peran, mengacak ke set yang memakainya, atau membuka detail yang membutuhkannya.
5. **Batasi bobot dan gaya.** Muat hanya bobot dan gaya heading, body, dan mono yang sedang dipakai atau benar-benar akan ditampilkan.
6. **Gunakan subset yang relevan.** Utamakan subset Latin; subset Latin Extended dimuat lewat `unicode-range` hanya bila teks contoh atau pratinjau memuat karakter yang membutuhkannya. Subsetting hanya dilakukan sejauh lisensi font mengizinkan dan cakupan glyph yang diklaim tetap teruji.
7. **Pilih bentuk berkas terkecil yang sah.** Variable font dipakai bila satu berkas rentang bobot lebih kecil daripada berkas statis per bobot yang dibutuhkan dan lisensinya mengizinkan; bila tidak, berkas statis per bobot yang dipakai saja.
8. **Tampilkan font cadangan yang masuk akal.** Selama font dimuat, teks tetap terbaca dan perubahan tata letak dijaga sekecil mungkin, termasuk penyesuaian metrik cadangan bila memungkinkan.
9. **Gunakan `font-display: swap` atau strategi setara.** Pengguna tidak boleh menatap teks kosong hanya karena font lambat dimuat.
10. **Manfaatkan cache browser.** Berkas WOFF2 memakai nama ber-hash dan cache immutable; font yang sudah pernah dimuat tidak diunduh ulang pada kunjungan berikutnya. Blok `@font-face` ekspor memakai berkas dan header cache serta CORS yang sama.
11. **Hindari pramuat berlebihan.** Hanya font pratinjau awal yang layak dipertimbangkan untuk preload; tidak ada prefetch katalog.
12. **Ukur dan catat buktinya.** Manifest katalog mencatat ukuran setiap berkas WOFF2 dan totalnya; pengukuran muatan awal, penggantian peran, dan gelombang specimen pemilih dicatat pada prototipe dan diulang sebelum rilis pada ponsel kelas menengah dan jaringan lambat yang disimulasikan.

### 14.4 Kinerja

Selain anggaran font pada bagian 14.3, hal berikut diukur sebelum rilis pada perangkat dan jaringan yang realistis:

- Waktu sampai pratinjau pertama terbaca.
- Waktu sampai ketiga font set awal selesai dimuat.
- Perubahan tata letak saat font dimuat atau diganti; target pergeseran tata letak kumulatif (CLS) maksimal 0,1 pada pengukuran laboratorium halaman alat.
- Responsivitas saat pengguna mengacak set dan saat membuka pemilih font berisi 100 font.
- Kinerja pada ponsel kelas menengah dan koneksi lambat.

Hasil pengukuran dicatat sebagai bukti gerbang kualitas; angka target tidak dinyatakan tercapai sebelum pengukuran itu benar-benar dijalankan.

### 14.5 Pengujian teknis

Pengujian minimal mencakup:

- Pemilihan, penguncian, dan penggantian ketiga peran.
- Acak terkendali, saringan filter, dan riwayat.
- Filter yang menghasilkan keadaan kosong.
- Perubahan teks contoh, termasuk cuplikan kode.
- Dukungan glyph dan peringatan karakter hilang per peran.
- Skala tipe dan ekspor CSS, termasuk menempel CSS hasil ekspor ke halaman kosong di origin lain dan memastikan ketiga font benar-benar tampil dari berkas self-hosted tanpa permintaan ke Google.
- Ekspor token DTCG JSON 2025.10 dengan validasi skema, ekspor Tailwind v4, dan Markdown.
- Kirim langsung ke Praximorph terhadap kontrak muatan dan penerima uji, jalur salin/unduh DTCG, dan keadaan gagal kirim.
- Favorit lokal: tambah, daftar, buka kembali, hapus, dan keadaan penyimpanan kosong.
- URL berbagi.
- Kegagalan memuat font per peran.
- Anggaran ukuran dan pemuatan seperlunya pada bagian 14.3, termasuk catatan jaringan yang membuktikan nol permintaan font ke Google dan nol font katalog di luar set awal pada muatan awal.
- Navigasi keyboard, termasuk pemilih font.
- Tampilan desktop, tablet, dan ponsel; tema terang dan gelap.
- Bahasa Indonesia dan Inggris pada `/id/` dan `/en/`.
- Analitik agregat lima medan dan penghormatan Do Not Track.

## 15. Integrasi halaman pusat dan Praximorph

### 15.1 Halaman pusat keluarga produk

Halaman pusat memperkenalkan Glyphvox setara dengan produk lain dalam keluarga alat desain Naufal. Integrasi minimal mencakup:

- Nama dan deskripsi singkat Glyphvox.
- Contoh visual set font heading, body, dan mono.
- Tautan masuk ke subdomain Glyphvox, yang langsung membuka alat kerja.
- Navigasi kembali ke halaman pusat.
- Tautan ke produk terkait, terutama Praximorph dan Paletheia, tanpa membuat Glyphvox terlihat sebagai fitur tambahan dari produk lain.

Glyphvox harus dapat dipahami dan dipakai sendiri, meskipun pengguna datang dari halaman pusat. Nama dan domain halaman pusat belum diputuskan dan harus diputuskan sebelum rilis pertama keluarga produk; placeholder domain pada contoh ekspor PRD ini diganti origin sebenarnya pada produk yang ter-deploy.

### 15.2 Praximorph dan spike mekanisme kirim langsung

Praximorph adalah design system generator untuk kebutuhan AI dalam pembuatan website, mobile apps, dan game. Pada V1 Praximorph bekerja dengan aturan lokal saja; AI menerapkan hasil design system tersebut. Glyphvox menyediakan keputusan tipografi yang dapat diteruskan ke Praximorph lewat tiga jalur pada bagian 10.5: kirim langsung, salin DTCG, dan unduh DTCG.

Integrasi yang wajib ada di V1:

- Tombol kirim langsung menyerahkan token DTCG 2025.10 set aktif ke Praximorph tanpa langkah berkas manual.
- Salin dan unduh DTCG tersedia selalu, dengan isi muatan yang identik dengan kirim langsung.
- Token menyertakan konteks, karakter, alasan set font, sumber, lisensi, dan tanggal pemeriksaan ketiga font.
- Praximorph dapat membaca token tersebut sebagai fondasi tipografi design system tanpa menebak makna nilai.
- Jika Praximorph mengubah konteks pemakaian, batas dan risiko set font dari Glyphvox tetap ikut terbawa.
- Kegagalan kirim langsung tidak menghilangkan keadaan set dan langsung menawarkan salin/unduh.

Mekanisme teknis kirim langsung antar-subdomain belum diputuskan. Ia adalah bahan spike yang wajib selesai dan dibuktikan sebelum fitur kirim langsung dibangun, bukan alasan menunda atau membatalkan fiturnya. Spike menilai sekurang-kurangnya:

- Batas ukuran muatan token dan apakah muatan muat pada mekanisme yang dipilih tanpa memotong alasan, lisensi, atau pengaturan.
- Validasi asal pengirim dan tujuan penerima, agar hanya subdomain keluarga produk yang dapat mengirim dan menerima.
- Perilaku bila Praximorph belum terbuka, sudah terbuka, menolak muatan, atau tidak dapat dijangkau.
- Kesesuaian dengan kerangka tanpa server dan tanpa database, serta dengan batas privasi: muatan tidak memuat teks contoh pribadi dan tidak dicatat analitik di luar hitungan agregat jenis ekspor.
- Pengujian terhadap kontrak muatan dan penerima uji selama Praximorph belum live, dan verifikasi ulang ujung-ke-ujung setelah Praximorph dirilis.

Hasil spike dicatat sebagai keputusan implementasi sebelum pembangunan fitur kirim langsung dimulai. Format muatan DTCG berversi tidak berubah oleh pilihan mekanisme.

Skema token DTCG Glyphvox diberi versi agar perubahan di masa depan tidak merusak ekspor lama secara diam-diam.

### 15.3 Hubungan dengan produk lain

- Paletheia dapat membantu pengguna memilih warna yang kemudian diuji bersama set font, tetapi integrasi langsung bukan kebutuhan V1 Glyphvox.
- Gradfold dan Diffusora dapat menjadi rujukan visual untuk landing page, tetapi tidak boleh mengganggu fokus Glyphvox pada tipografi.
- Iconietta dapat membantu kebutuhan ikon dan favicon, tetapi tidak menjadi bagian dari alur utama Glyphvox.

## 16. Metrik sukses

Metrik hanya memakai hitungan agregat yang diizinkan keputusan bersama, ditambah pengukuran laboratorium dan catatan kualitas manual. Dokumen ini tidak mengarang angka awal atau target pertumbuhan, dan tidak menuntut metrik sesi atau perilaku per pengguna yang tidak dapat dikumpulkan dalam batas analitik tersebut.

### Metrik agregat dari analitik

Analitik buatan sendiri tanpa cookie hanya mencatat lima medan agregat: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Dari hitungan itu, metrik yang sah adalah:

- Jumlah kunjungan halaman Glyphvox per bahasa (`/id/` dan `/en/`).
- Jumlah kunjungan menurut domain asal, untuk melihat peran halaman pusat dan rujukan luar secara agregat.
- Jumlah tindakan ekspor menurut jenis ekspor: salin CSS, salin DTCG, unduh DTCG, kirim langsung ke Praximorph, salin Tailwind v4, unduh Markdown, dan salin URL berbagi.
- Rasio agregat jumlah tindakan ekspor terhadap jumlah kunjungan halaman pada periode yang sama. Rasio ini adalah perbandingan dua hitungan agregat, bukan persentase sesi atau pengguna yang berhasil, dan harus diberi label sebagai itu.

Tidak ada metrik per sesi, per pengguna, waktu sampai ekspor, jumlah pengacakan sebelum ekspor, pemakaian teks contoh, pemakaian kunci, pembukaan detail lisensi, atau penandaan favorit yang dikumpulkan dari pengguna, karena semuanya berada di luar lima medan agregat yang diizinkan. Sinyal Do Not Track dihormati: kunjungan dan ekspor dari browser yang mengaktifkannya tidak dicatat.

### Metrik kualitas dari pengujian dan laporan

- Hasil uji kegunaan manual: apakah peserta uji dapat menemukan set font dan mengekspornya tanpa bantuan.
- Hasil uji keterbacaan pratinjau pada ukuran dan konteks digital serta editorial yang berbeda.
- Jumlah laporan font gagal dimuat dan glyph hilang yang tidak terdeteksi sistem.
- Jumlah koreksi metadata lisensi, dan hasil audit berkala bahwa 100 font katalog tetap terverifikasi aman komersial.
- Jumlah kegagalan kirim langsung yang dilaporkan dan hasil pengujian kontrak muatan Praximorph.

### Metrik teknis dari pengukuran laboratorium

- Ukuran dan jumlah berkas font pada muatan awal, penggantian peran, dan gelombang specimen pemilih, dibandingkan dengan anggaran bagian 14.3.
- Total ukuran berkas WOFF2 katalog dan ukuran metadata katalog dari manifest.
- Waktu pratinjau pertama terbaca dan perubahan tata letak saat font dimuat atau diganti.
- Tingkat kesalahan ekspor pada pengujian otomatis dan manual.
- Kinerja pada ponsel kelas menengah dan koneksi lambat yang disimulasikan.
- Bukti catatan jaringan: nol permintaan font ke Google dan nol font katalog di luar set awal pada muatan awal.

## 17. Risiko

### Risiko lisensi

Lisensi font dapat berubah, metadata sumber dapat tidak lengkap, atau ringkasan lisensi dapat disalahartikan. Mitigasinya adalah memeriksa sumber resmi sebelum font masuk katalog, mencatat tanggal pemeriksaan, menampilkan nama dan tautan lisensi secara tegas, mengaudit ulang katalog secara berkala, dan tidak mengklaim izin yang tidak tertulis jelas. Font yang statusnya menjadi tidak jelas dikeluarkan dari katalog sampai jelas kembali.

### Risiko katalog 100 font membebani halaman

100 font self-hosted dapat membuat deploy besar dan halaman lambat bila bobot, gaya, dan subset tidak dikendalikan. Mitigasinya adalah anggaran ukuran dan strategi pemilih serta pemuatan seperlunya pada bagian 14.3 sebagai gerbang pembuktian, manifest ukuran per berkas, dan pengurangan bobot/gaya/subset yang dikirim — bukan pengurangan jumlah font atau peran.

### Risiko rekomendasi terasa generik

Alasan set font yang dibuat dari templat longgar akan terdengar seperti teks pemasaran. Mitigasinya adalah kurasi manual yang memimpin, aturan saringan yang spesifik, peninjauan contoh set sebelum rilis, dan larangan menyamarkan penilaian sebagai skor angka.

### Risiko subjektivitas

Selera tipografi berbeda menurut budaya, industri, dan konteks. Glyphvox harus memberi pilihan dan alasan, bukan memaksa satu selera sebagai standar. Prioritas digital dan editorial adalah arah kurasi, bukan vonis bahwa konteks lain tidak penting.

### Risiko dukungan aksara

Font dapat terlihat mendukung Latin, tetapi kekurangan karakter tertentu. Mitigasinya adalah pengujian glyph per peran, peringatan yang jelas, dan metadata dukungan aksara yang diverifikasi.

### Risiko kinerja font

Font dekoratif dan banyak bobot dapat membebani halaman. Mitigasinya adalah subset, pembatasan bobot, pemuatan bertahap, cache immutable, dan pengukuran kinerja sebelum rilis.

### Risiko jalur font ekspor bergantung pada origin Glyphvox

CSS hasil ekspor menunjuk ke berkas WOFF2 di origin Glyphvox. Bila origin itu berubah atau tidak terjangkau, halaman pengguna kehilangan fontnya. Mitigasinya adalah nama berkas ber-hash yang stabil, header CORS dan cache yang benar, komentar ekspor yang menjelaskan ketergantungan ini, dan jalur meng-host sendiri berkas dari sumber resmi sesuai lisensi.

### Risiko mekanisme kirim langsung belum terbukti

Pengiriman langsung antar-subdomain belum memiliki mekanisme yang diputuskan, dan Praximorph dibangun sesudah Glyphvox. Mitigasinya adalah spike wajib sebelum fitur dibangun, kontrak muatan DTCG berversi yang tidak bergantung pada mekanisme, pengujian terhadap penerima uji, dan jalur salin/unduh yang selalu tersedia.

### Risiko ruang lingkup membesar

Glyphvox dapat tergoda menjadi katalog font, editor tipografi, pengelola lisensi, dan design system sekaligus. Batas V1 harus dijaga agar produk selesai sebagai alat set font yang baik.

## 18. Di luar ruang lingkup V1

Hal berikut tidak termasuk V1:

- Akun pengguna.
- Kolaborasi tim.
- Unggah font sendiri.
- Konversi format font.
- Penjualan atau pengelolaan lisensi font.
- Pengeditan glyph.
- Pembuatan variable font.
- Rekomendasi berbasis AI generatif.
- Skor angka untuk font, pasangan, atau rekomendasi.
- Integrasi langsung ke perangkat lunak desain pihak ketiga.
- Sinkronisasi favorit antarperangkat.
- Peran font keempat atau set lebih dari tiga peran sebagai fitur utama; tiga peran heading, body, dan mono adalah ruang lingkup V1.
- Unduhan paket berkas font dari Glyphvox.
- Pembuatan design system lengkap.
- Pengujian A/B tipografi.
- Analitik pemakaian font pada website pengguna, dan analitik perilaku per sesi atau per pengguna di Glyphvox sendiri.

Beberapa hal di atas dapat dipertimbangkan untuk versi berikutnya setelah kebutuhan pengguna dan batas lisensi lebih jelas, tanpa membuka kembali delapan keputusan khusus V1.

## 19. Yang belum diputuskan

Tidak ada pertanyaan produk khusus Glyphvox yang tersisa; delapan keputusan khusus pada bagian 1.1 sudah ditetapkan dan berlaku utuh. Yang belum diputuskan adalah hal implementasi dan keluarga produk berikut:

- **Mekanisme kirim langsung antar-subdomain** dari Glyphvox ke Praximorph: bahan spike wajib yang selesai dan dibuktikan sebelum fitur kirim langsung dibangun (bagian 15.2). Fiturnya sendiri sudah diputuskan masuk V1.
- **Nama dan domain halaman pusat** keluarga produk: harus diputuskan sebelum rilis pertama; origin ekspor font memakai domain sebenarnya setelah diputuskan.
- **Identitas visual Glyphvox**: diturunkan dari bahan tipografinya saat produk dibangun, di dalam struktur dan kerangka bersama keluarga produk.

## 20. Kriteria penerimaan yang dapat diuji

### 20.1 Satu kriteria per keputusan khusus

Delapan kriteria berikut menguji delapan keputusan khusus bagian 1.1 satu per satu:

- [ ] **Keputusan 1 — Google Fonts self-hosted WOFF2 tanpa permintaan ke Google:** catatan jaringan saat membuka alat, mengacak set, membuka pemilih font, dan mengekspor CSS menunjukkan berkas font hanya dimuat sebagai WOFF2 dari origin Glyphvox dan nol permintaan ke server Google atau peladen font pihak ketiga.
- [ ] **Keputusan 2 — 100 font kurasi:** manifest katalog berisi tepat 100 keluarga font, masing-masing dengan metadata lengkap bagian 11.1 dan berkas WOFF2 self-hosted beserta ukurannya.
- [ ] **Keputusan 3 — heading, body, dan mono peran penuh V1:** setiap rekomendasi, acakan, dan ekspor selalu memuat ketiga peran; mono tampil di pratinjau, dapat dikunci dan diganti terpisah, diatur bobot dan ukuran relatifnya, dan ikut pada CSS, DTCG, Tailwind v4, Markdown, URL berbagi, favorit, dan muatan Praximorph.
- [ ] **Keputusan 4 — kirim langsung Praximorph plus salin/unduh DTCG:** tombol kirim langsung menyerahkan muatan DTCG set aktif ke penerima uji Praximorph sesuai kontrak berversi, dan salin serta unduh DTCG menghasilkan isi yang identik; kegagalan kirim langsung menawarkan salin/unduh tanpa menghilangkan keadaan set.
- [ ] **Keputusan 5 — favorit lokal V1:** pengguna dapat menandai set sebagai favorit, melihat daftarnya, membuka kembali favorit ke alat kerja dengan pengaturan utamanya, dan menghapus favorit, semuanya tanpa akun dan hanya tersimpan di browser yang sama.
- [ ] **Keputusan 6 — prioritas digital dan editorial:** audit katalog dan set kurasi menunjukkan mayoritas font dan set melayani konteks antarmuka, landing page/produk web, dan artikel/blog/publikasi, dan ketiga konteks prioritas itu memiliki pilihan layak untuk heading, body, dan mono; konteks sekunder tidak menghabiskan jatah katalog.
- [ ] **Keputusan 7 — semua font aman komersial, lisensi tegas:** audit katalog membuktikan 100 dari 100 font terverifikasi aman komersial menurut lisensi aslinya dengan tanggal pemeriksaan tercatat, dan panel detail serta setiap ekspor menampilkan nama lisensi, tautan lisensi, dan ringkasan izin ketiga font tanpa bergantung pada hover.
- [ ] **Keputusan 8 — kurasi manual memimpin, otomatis hanya menyaring, tanpa skor:** set yang ditampilkan berasal dari set kurasi manual yang lolos saringan kunci, konteks, karakter, aksara, bobot, dan pengulangan; tidak ada skor angka pada antarmuka, data set, urutan kandidat, atau ekspor apa pun.

### 20.2 Keputusan bersama dan kerangka bersama

- [ ] Pengguna dapat membuka subdomain Glyphvox tanpa akun dan langsung melihat alat kerja, dengan penjelasan produk di bawah alat.
- [ ] Bahasa awal mengikuti bahasa browser; alamat `/id/` menampilkan bahasa Indonesia dan `/en/` menampilkan bahasa Inggris, dan pengguna dapat mengganti bahasa.
- [ ] Dokumentasi produk mencantumkan lisensi kode AGPL-3.0.
- [ ] Hasil ekspor menyatakan bebas dipakai komersial tanpa atribusi, dengan catatan font pihak ketiga tetap mengikuti lisensi aslinya.
- [ ] Analitik hanya mencatat hitungan agregat kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal tanpa cookie dan tanpa layanan pihak ketiga.
- [ ] Analitik tidak mencatat teks contoh, hasil pengguna, alamat IP tersimpan, atau sidik jari browser, dan tidak berjalan saat Do Not Track aktif.
- [ ] Token ekspor lolos validasi DTCG JSON versi stabil 2025.10, dan CSS variables serta Tailwind v4 diturunkan dari token yang sama dengan nilai yang tidak bertentangan.
- [ ] Produk dibangun di monorepo `FaLjourney/core` dengan SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static, tanpa server dan tanpa database, dan di-deploy di Vercel sebagai proyek subdomain Glyphvox.
- [ ] Tema terang dan gelap mengikuti pengaturan perangkat sebagai bawaan dan pilihan manual tersimpan.
- [ ] Antarmuka memakai Manrope, JetBrains Mono, dan ikon Lucide yang self-hosted.
- [ ] Gerbang kualitas lolos sebelum rilis: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel.

### 20.3 Penemuan, set font, dan pemilih

- [ ] Pengguna dapat memilih konteks dan karakter, lalu melihat set yang berubah sesuai pilihan tersebut.
- [ ] Pengguna dapat mengganti heading, body, atau mono tanpa mengganti dua peran lainnya, termasuk lewat pemilih font berisi 100 font dengan pencarian dan filter.
- [ ] Pengguna dapat mengunci satu atau dua peran dan mengacak peran sisanya tanpa mengubah peran terkunci.
- [ ] Pengguna dapat kembali ke set sebelumnya setelah mengacak.
- [ ] Jika filter tidak menghasilkan set, Glyphvox menampilkan penjelasan dan cara melonggarkan filter.
- [ ] Pemilih font hanya memuat specimen baris yang terlihat, maksimal 12 keluarga dalam satu gelombang tampilan, dan pencarian serta filter bekerja tanpa memuat berkas font.

### 20.4 Pratinjau dan pengaturan tipografi

- [ ] Pengguna dapat berpindah antara pratinjau antarmuka, landing page, dan artikel, dan ketiganya menampilkan heading, body, dan mono.
- [ ] Pengguna dapat mengubah judul, paragraf, tombol, label, dan cuplikan kode contoh, dan perubahan langsung terlihat pada pratinjau aktif.
- [ ] Karakter yang tidak tersedia pada font satu peran memunculkan peringatan untuk peran itu.
- [ ] Pratinjau menampilkan angka, tanda baca, teks kecil, dan kode, bukan hanya judul besar.
- [ ] Pengguna dapat mengubah ukuran dasar, rasio skala, bobot ketiga peran hanya ke bobot yang tersedia, line-height ketiga peran, letter-spacing, dan ukuran mono relatif, dan perubahan langsung tercermin pada pratinjau.
- [ ] Pengaturan yang berisiko untuk keterbacaan memunculkan peringatan yang dapat dipahami.

### 20.5 Alasan, lisensi, dan ekspor

- [ ] Setiap set menampilkan alasan spesifik untuk konteks terpilih beserta risiko atau batas pemakaiannya, dinyatakan sebagai penilaian kurasi atau hasil aturan saringan.
- [ ] CSS hasil salinan yang ditempel ke halaman kosong di origin lain menampilkan ketiga font dari blok `@font-face` self-hosted tanpa permintaan ke Google, dan berkas fontnya disajikan dengan `Access-Control-Allow-Origin: *` serta cache immutable.
- [ ] CSS ekspor mencakup variabel heading, body, dan mono, skala, bobot, line-height, dan letter-spacing yang mencerminkan pengaturan aktif, hanya untuk bobot dan gaya yang dipakai.
- [ ] Pengguna dapat menyalin atau mengunduh token DTCG JSON 2025.10 yang valid, menyertakan versi skema, jalur berkas WOFF2, sumber, dan lisensi ketiga font.
- [ ] Ekspor Tailwind v4 menyertakan blok `@font-face` yang sama dan nilainya sama dengan token DTCG dan CSS variables.
- [ ] Pengguna dapat mengunduh ringkasan Markdown berisi ketiga peran, alasan, pengaturan, sumber, dan lisensi.
- [ ] URL berbagi membuka kembali set ketiga peran dan pengaturan utama yang sama, dan tidak memuat teks contoh pribadi secara bawaan.

### 20.6 Aksesibilitas, privasi, keamanan, dan kinerja

- [ ] Seluruh alur utama, termasuk pemilih font, favorit, dan kirim langsung, dapat diselesaikan dengan keyboard dan fokus terlihat pada semua kontrol interaktif.
- [ ] Keadaan terkunci, terpilih, dan favorit tidak hanya ditunjukkan dengan warna.
- [ ] Alat kerja dapat digunakan pada lebar ponsel tanpa teks pratinjau terpotong secara tidak wajar, dan pratinjau tetap terbaca saat halaman diperbesar sampai 200 persen.
- [ ] Animasi pergantian set menghormati preferensi reduced motion.
- [ ] Teks contoh pengguna tidak dikirim ke server oleh fungsi inti dan tidak ikut pada URL berbagi, favorit, ekspor, atau muatan Praximorph.
- [ ] Teks contoh yang berisi markup ditampilkan sebagai teks dan tidak menjalankan skrip.
- [ ] Parameter URL yang tidak valid tidak membuat aplikasi rusak.
- [ ] Anggaran bagian 14.3 terpenuhi dan tercatat buktinya: total WOFF2 katalog maksimal 40 MB, metadata terkompresi maksimal 150 KB, muatan awal maksimal 360 KB font hanya untuk set awal, penggantian satu peran maksimal 120 KB, specimen pemilih maksimal 12 keluarga per gelombang dan 60 KB per berkas.
- [ ] Muatan awal tidak mengunduh font katalog di luar heading, body, dan mono set awal.
- [ ] Font yang gagal dimuat pada satu peran memunculkan pesan dan font cadangan yang terbaca untuk peran itu.
- [ ] Pergantian set tidak menyebabkan perubahan tata letak yang mengganggu secara berlebihan; CLS pengukuran laboratorium halaman alat maksimal 0,1.

### 20.7 Integrasi

- [ ] Subdomain Glyphvox terhubung dari dan kembali ke halaman pusat keluarga produk.
- [ ] Spike mekanisme kirim langsung antar-subdomain selesai dan keputusannya tercatat sebelum fitur kirim langsung dibangun, mencakup batas ukuran muatan, validasi asal dan tujuan, perilaku gagal, dan kesesuaian kerangka tanpa server.
- [ ] Token DTCG Glyphvox dapat dibaca sebagai masukan tipografi Praximorph V1 yang bekerja dengan aturan lokal, diuji terhadap kontrak muatan dan penerima uji sebelum Praximorph live dan diverifikasi ulang sesudahnya.
- [ ] Alasan, konteks, karakter, sumber, lisensi, dan tanggal pemeriksaan ketiga font ikut terbawa pada muatan untuk Praximorph.

## 21. Milestone rilis

### Milestone 0 — Gerbang pembuktian sebelum membangun

- Menyusun kandidat final 100 font dan membuktikan anggaran ukuran serta strategi pemilih dan pemuatan seperlunya pada bagian 14.3 dengan berkas WOFF2 sebenarnya.
- Memverifikasi lisensi aman komersial, dukungan aksara, dan peran yang cocok untuk 100 font kandidat.
- Menyelesaikan spike mekanisme kirim langsung antar-subdomain ke Praximorph dan mencatat keputusan implementasinya.
- Menyiapkan kerangka bersama minimum di monorepo `FaLjourney/core` sesuai bagian 1.2.
- Nama dan domain halaman pusat diputuskan sebelum rilis pertama keluarga produk; identitas visual Glyphvox diturunkan dari bahan tipografinya.

Delapan keputusan khusus Glyphvox dan keputusan bersama serta kerangka bersama sudah ditetapkan dan tidak dibuka lagi pada milestone ini.

### Milestone 1 — Kurasi dan prototipe

- Mengunci katalog tepat 100 font dengan metadata lengkap dan manifest ukuran berkas.
- Menyusun set pasangan kurasi manual yang memprioritaskan konteks digital dan editorial untuk heading, body, dan mono.
- Meninjau alasan set font agar spesifik dan tidak generik, tanpa skor angka.
- Menguji strategi pemuatan font dan pemilih 100 font pada prototipe terhadap anggaran bagian 14.3.

### Milestone 2 — MVP alat kerja

- Membangun pemilihan konteks dan karakter.
- Membangun pratinjau antarmuka, landing page, dan artikel dengan ketiga peran.
- Membangun teks contoh yang dapat diubah, termasuk cuplikan kode.
- Membangun kunci per peran, acak terkendali dari set kurasi, riwayat sesi, dan pemilih font.
- Membangun pengaturan skala tipe, bobot, line-height, letter-spacing, dan ukuran mono relatif.
- Membangun detail sumber dan lisensi yang tegas serta favorit lokal.

### Milestone 3 — Ekspor dan integrasi

- Membangun salin CSS dengan blok `@font-face` self-hosted yang jalurnya bekerja lintas origin.
- Membangun token DTCG JSON 2025.10, ekspor Tailwind v4, dan ringkasan Markdown.
- Membangun kirim langsung ke Praximorph sesuai hasil spike, beserta salin dan unduh DTCG.
- Membangun URL berbagi.
- Menghubungkan Glyphvox dengan halaman pusat.
- Menguji token DTCG dan muatan kirim langsung terhadap kontrak serta penerima uji Praximorph V1 berbasis aturan lokal.

### Milestone 4 — Pengujian dan perbaikan

- Menguji alur utama pada desktop, tablet, dan ponsel, tema terang dan gelap, bahasa Indonesia dan Inggris.
- Menguji keyboard, fokus, perbesaran halaman, dan reduced motion.
- Menguji glyph Indonesia dan Latin Extended untuk ketiga peran.
- Menguji kegagalan memuat font, filter kosong, dan kegagalan kirim langsung.
- Mengukur ulang anggaran font, kinerja pemuatan, dan bukti nol permintaan ke Google.
- Memperbaiki metadata, alasan set font, dan peringatan berdasarkan hasil pengujian.
- Menjalankan gerbang kualitas penuh: check, lint, tes, build, dan Pengecekan menyeluruh.

### Milestone 5 — Rilis awal

- Menerbitkan subdomain Glyphvox yang langsung membuka alat kerja, dengan penjelasan di bawah alat dalam bahasa Indonesia dan Inggris.
- Memastikan tautan dari halaman pusat berfungsi dan origin ekspor font memakai domain sebenarnya.
- Memastikan sumber dan lisensi semua font katalog dapat diakses.
- Memantau hitungan agregat kunjungan dan jenis ekspor, serta laporan kesalahan font, glyph, lisensi, dan ekspor.
- Menentukan perbaikan berikutnya berdasarkan pemakaian nyata dan laporan kualitas, bukan menambah fitur hanya karena tersedia ruang.

## 22. Catatan penutup

PRD ini menetapkan Glyphvox sebagai alat set font heading, body, dan mono yang sempit, cepat, dan jujur soal lisensi: katalog tepat 100 font dari Google Fonts yang berkas WOFF2-nya di-host sendiri tanpa permintaan ke Google, kurasi manual yang memprioritaskan konteks digital dan editorial dengan aturan otomatis hanya menyaring dan tanpa skor angka, semua font terverifikasi aman komersial dengan lisensi ditampilkan tegas, favorit lokal, serta ekspor CSS yang jalurnya bekerja dan token DTCG 2025.10 yang dapat disalin, diunduh, atau dikirim langsung ke Praximorph.

Pengembangan dimulai dari gerbang pembuktian Milestone 0 — anggaran 100 font dan spike mekanisme kirim langsung — bukan dari penambahan fitur di luar ruang lingkup V1.
