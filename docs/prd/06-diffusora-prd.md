# PRD Diffusora — Shadow Generator

## Status dokumen

| Item | Keterangan |
| --- | --- |
| Produk | Diffusora |
| Kategori | Shadow generator |
| Status | v0.3 disetujui Naufal pada 19 Desember 2026 |
| Versi dokumen | 0.3 |
| Tanggal keputusan | 19 Desember 2026 |
| Sinkronisasi dokumen | 20 Desember 2026 — keputusan khusus, kerangka bersama, model state, precedence URL/simpanan/reset, dan patokan DTCG 2025.10 dirambatkan ke ruang lingkup, fitur, dan kriteria penerimaan |
| Penanggung jawab keputusan produk | Naufal |
| Cakupan rilis yang dibahas | V1 atau MVP |

PRD v0.3 ini disetujui Naufal pada 19 Desember 2026 dan disinkronkan pada 20 Desember 2026. Keputusan bersama, lima keputusan khusus Diffusora, dan kerangka bersama keluarga produk di bawah ini adalah ketentuan V1, bukan asumsi. Satu-satunya pertanyaan terbuka adalah nama dan domain halaman pusat (hub); pertanyaan itu menghalangi penetapan alamat produksi final, bukan pembangunan alat, format ekspor, atau pengujian kriteria penerimaan. Dokumen ini tidak menyatakan bahwa Diffusora sudah dibangun, sudah memiliki pengguna, atau sudah siap dirilis.

## Keputusan bersama

Delapan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Diffusora:

1. Diffusora berada pada subdomain produk di bawah satu domain halaman pusat. Nama dan domain halaman pusat belum diputuskan, jadi PRD ini tidak menetapkan alamat finalnya.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat bahasa memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. Diffusora langsung membuka alat kerja. Penjelasan fungsi, contoh, dan bantuan berada di bawah alat, bukan pada halaman produk terpisah yang harus dilewati lebih dulu.
4. Lisensi kode Diffusora adalah AGPL-3.0.
5. Hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset unggahan pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya; Diffusora tidak memberi hak atas aset atau font tersebut.
6. Analitik memakai hitungan agregat buatan sendiri tanpa cookie dan tanpa pelacak pihak ketiga. Yang dicatat hanya kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Isi hasil pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati: kunjungan dengan Do Not Track tidak mengirim hitungan apa pun.
7. Token memakai DTCG JSON versi **2025.10** (Design Tokens Format Module 2025.10) sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4 yang dihasilkan dari model token yang sama.
8. Praximorph V1 menghasilkan design system dengan aturan lokal saja, tanpa API AI. Diffusora menyiapkan token bayangannya dalam DTCG JSON 2025.10 yang siap dikonsumsi Praximorph. Kesiapan format itu adalah syarat Diffusora; keberadaan Praximorph atau halaman pusat bukan syarat penerimaan Diffusora V1.

## Keputusan khusus Diffusora

Lima keputusan berikut ditetapkan Naufal pada 19 Desember 2026 khusus untuk Diffusora:

1. **V1 hanya `box-shadow`.** `text-shadow` dan `filter: drop-shadow()` berada di luar ruang lingkup V1 dan baru dinilai setelah V1.
2. **Skala elevasi bawaan lima level** — `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` — dan jumlah level dapat diubah menjadi 3 sampai 8. Nama token setiap level dapat diganti pengguna sebelum ekspor.
3. **Preset netral adalah bawaan; preset ekspresif terbatas berada dalam kelompok terpisah.** Kelompok netral tampil lebih dulu dan menjadi wajah utama Diffusora. Preset ekspresif berwarna hanya sedikit, terpisah jelas, dan ditujukan untuk elemen yang memang perlu menonjol.
4. **Keadaan desain dibagikan melalui hash URL berversi sejak V1**, tanpa akun dan tanpa mengirim keadaan ke server.
5. **Keadaan terakhir disimpan otomatis secara lokal di browser.** Keadaan dari URL berbagi yang valid menang atas simpanan lokal. Reset menghapus simpanan lokal dan mengembalikan keadaan awal. Aturan precedence lengkapnya ada pada bagian “Undo, redo, reset, URL keadaan, dan simpanan lokal”.

## Kerangka bersama keluarga produk

Ketentuan berikut berlaku untuk Diffusora sebagai bagian dari keluarga produk, ditetapkan bersama keputusan keluarga produk pada 19 Desember 2026:

- **Langsung alat:** membuka Diffusora langsung menampilkan alat kerja; penjelasan fungsi, contoh, dan bantuan berada di bawah alat.
- **Subdomain produk:** Diffusora berada pada subdomain produk di bawah satu domain halaman pusat. Nama dan domain halaman pusat belum diputuskan, jadi alamat produksi final belum ditetapkan dan tidak dikunci di dalam kode alat.
- **Bahasa Indonesia dan Inggris sejak V1**, dengan alamat `/id/` dan `/en/`; bahasa awal mengikuti bahasa browser dan pengguna dapat mengganti bahasa.
- **Lisensi kode AGPL-3.0.**
- **Hasil pengguna bebas** dipakai untuk pekerjaan komersial tanpa atribusi; aset unggahan dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
- **Analitik agregat saja, tanpa cookie, menghormati Do Not Track** — hanya kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- **Token DTCG JSON 2025.10** sebagai sumber utama, dengan ekspor CSS variables dan tema Tailwind v4 dari model token yang sama.
- **Satu monorepo** untuk seluruh keluarga produk, dengan struktur bersama dan karakter visual masing-masing produk.
- **Stack yang sudah diputuskan:** SvelteKit 3, Svelte 5, TypeScript 6 mode strict, Vite 8, dan `adapter-static`. Situs produk statis tanpa server aplikasi dan tanpa database; proses inti berjalan lokal di browser.
- **Tema antarmuka** mengikuti tema perangkat secara bawaan, dengan pilihan manual terang/gelap yang disimpan di browser. Tema antarmuka berbeda dari pilihan latar pratinjau dan tidak mengubah nilai bayangan.
- **Font dan ikon self-hosted:** Manrope untuk antarmuka, JetBrains Mono untuk teks teknis dan kode, dan Lucide untuk ikon. Tidak ada permintaan font atau ikon ke pihak ketiga.
- **Deploy di Vercel**, satu proyek Vercel per subdomain produk.
- **Gerbang kualitas penuh sebelum rilis:** `check`, `lint`, pengujian, dan `build` harus lulus, ditambah Pengecekan menyeluruh di browser sungguhan pada lebar desktop, tablet 768, dan ponsel 390/360 — menggulir seluruh halaman, memperbaiki temuan, dan memeriksa ulang hasil deploy. Gestur jari pada ponsel fisik tetap membutuhkan vonis Naufal dan tidak boleh diklaim sudah teruji oleh pemeriksaan otomatis.

## Ketentuan ruang lingkup lain

1. Diffusora adalah alat desain gratis yang dapat dipakai tanpa akun di browser. Pembuatan, pratinjau, dan ekspor bayangan diproses secara lokal di browser pengguna.
2. Diffusora adalah produk yang setara dengan produk lain dalam keluarga alat desain Naufal. Valchora adalah produk wallpaper yang sudah ada dan tidak dibahas sebagai bagian dari PRD ini.
3. Batas nilai numerik pada bagian “Batas awal yang diusulkan untuk MVP” (jumlah lapisan, rentang offset/blur/spread, dan sejenisnya) adalah usulan teknis yang masih dapat diubah setelah pengujian. Batas itu berbeda statusnya dari keputusan di atas: jumlah level skala 3–8 dan lima nama bawaan adalah keputusan, bukan usulan.

## Ringkasan

Diffusora membantu pengguna membuat bayangan CSS yang terasa disengaja, konsisten, dan siap dipakai dalam antarmuka nyata. Pengguna dapat menyusun satu atau beberapa lapisan `box-shadow`, mengatur offset, blur, spread, inset, warna, dan opacity, lalu melihat hasilnya pada kartu, tombol, modal, dan blok teks di atas latar terang, gelap, atau berwarna.

Diffusora memiliki dua mode kerja yang berbagi editor lapisan yang sama: mode **bayangan tunggal** untuk satu token bayangan, dan mode **skala elevasi** untuk rangkaian token berurutan. Model state kedua mode didefinisikan pada bagian “Model state: bayangan tunggal dan skala”. Selain editor satu bayangan, Diffusora menyediakan pembuat skala elevasi. Skala ini menghasilkan rangkaian bayangan dari permukaan yang hampir rata sampai elemen yang tampak melayang tinggi. Tujuannya bukan sekadar memberi preset yang terlihat bagus, melainkan membantu pengguna menjaga hubungan antarlevel elevasi ketika bayangan dipakai berulang kali dalam satu produk.

Hasil akhir dapat disalin sebagai CSS atau diekspor sebagai token DTCG JSON, CSS variables, dan tema Tailwind v4. Semua proses inti dirancang berjalan lokal di browser, tanpa akun dan tanpa mengunggah desain pengguna ke server.

## Masalah

Membuat bayangan CSS yang baik terlihat sederhana, tetapi hasil akhirnya sering tidak konsisten karena beberapa hal:

- Pengguna harus menebak hubungan antara offset, blur, spread, warna, dan opacity melalui percobaan berulang.
- Satu bayangan yang terlihat baik pada kartu putih dapat terlihat terlalu keras, terlalu pudar, atau berubah karakter pada latar gelap dan berwarna.
- Bayangan berlapis memberi hasil yang lebih halus, tetapi sintaksnya lebih sulit dibaca dan diubah secara manual.
- Produk digital membutuhkan beberapa level elevasi, misalnya untuk kartu, dropdown, popover, dan modal. Jika setiap level dibuat terpisah tanpa aturan, jarak visual antarlevel mudah menjadi tidak teratur.
- Warna bayangan hitam murni dengan opacity tinggi sering terasa berat. Pengguna membutuhkan cara cepat untuk mencoba warna bayangan yang selaras dengan permukaan dan latar.
- Hasil dari alat generator sering harus disalin, diubah nama tokennya, lalu disesuaikan lagi dengan sistem desain yang dipakai.
- Bayangan besar, blur besar, dan banyak lapisan dapat menimbulkan biaya render. Pengguna jarang diberi tahu kapan bayangan mulai berisiko mengganggu performa, terutama bila dianimasikan.
- Bayangan kadang dipakai sebagai satu-satunya penanda batas komponen. Cara ini dapat membuat batas sulit dikenali pada kondisi kontras tertentu dan tidak boleh menggantikan indikator fokus yang jelas.

Diffusora menyelesaikan masalah tersebut dengan editor visual yang tetap memperlihatkan nilai CSS sebenarnya, pratinjau pada komponen yang menyerupai pemakaian nyata, skala elevasi yang dapat diedit, dan ekspor yang siap masuk ke kode atau design token.

## Target pengguna

### Pengguna utama

1. **Desainer antarmuka** yang sedang menyusun bahasa visual, komponen, atau design system dan membutuhkan skala elevasi yang konsisten.
2. **Pengembang frontend** yang membutuhkan `box-shadow` siap pakai tanpa menebak nilai satu per satu.
3. **Pembuat website, aplikasi mobile, dan game** yang bekerja dengan CSS atau token desain dan ingin mencoba arah cahaya serta kedalaman permukaan dengan cepat.
4. **Pengguna AI coding agent** yang membutuhkan token bayangan terstruktur untuk diberikan kepada agent sebagai bagian dari instruksi desain, terutama melalui token DTCG 2025.10 yang kelak dikonsumsi Praximorph.

### Pengguna sekunder

- Pelajar desain dan pengembangan web yang ingin memahami pengaruh offset, blur, spread, inset, warna, dan opacity.
- Pembuat prototipe yang membutuhkan bayangan sementara yang terlihat layak tanpa membangun design system lengkap.
- Tim kecil yang belum memiliki design system formal, tetapi ingin menyepakati beberapa level elevasi yang sama.

### Kebutuhan bersama

Pengguna target membutuhkan alat yang langsung dapat dibuka, tidak meminta akun, memperlihatkan hasil secara real time, dan menghasilkan keluaran yang dapat diperiksa. Mereka tidak membutuhkan editor grafis umum. Nilai Diffusora terletak pada ketepatan kontrol bayangan dan kemudahan membawa hasilnya ke produk lain.

## Tujuan dan non-tujuan

### Tujuan V1

1. Memungkinkan pengguna membuat `box-shadow` satu lapis atau berlapis tanpa menulis sintaksnya dari awal.
2. Memungkinkan pengguna mengatur offset horizontal, offset vertikal, blur, spread, inset, warna, dan opacity untuk setiap lapisan.
3. Menyediakan kontrol arah cahaya agar beberapa lapisan dapat digerakkan secara konsisten.
4. Menyediakan skala elevasi yang urut, dapat diedit, dan dapat diekspor sebagai token.
5. Menampilkan pratinjau pada kartu, tombol, modal, dan blok teks.
6. Memungkinkan pengujian pada latar terang, gelap, berwarna, dan warna khusus.
7. Menyediakan preset sebagai titik awal yang seluruh nilainya tetap dapat diubah.
8. Menyediakan salin CSS serta ekspor token DTCG JSON, CSS variables, dan tema Tailwind v4.
9. Memberi peringatan yang dapat dipahami ketika bayangan berisiko terhadap performa atau ketika bayangan menjadi satu-satunya penanda batas.
10. Menjaga proses inti tetap lokal, cepat, dan dapat digunakan tanpa akun.

### Non-tujuan V1

- Menjadi editor desain, editor gambar, atau alat prototyping umum.
- Menghasilkan seluruh design system. Tugas itu berada pada Praximorph.
- Menyimpan proyek pengguna di cloud atau menyediakan kolaborasi real time.
- Mengelola akun, tim, izin, komentar, atau riwayat versi bersama.
- Membuat bayangan untuk gambar raster dengan menghapus latar atau mengenali bentuk objek.
- Menggantikan pengujian visual pada produk akhir pengguna.
- Menjamin bayangan yang dihasilkan selalu sesuai dengan merek, aksesibilitas, atau kebutuhan performa produk pengguna.
- Menyediakan pustaka komponen lengkap. Komponen dalam Diffusora hanya dipakai untuk pratinjau.

## Prinsip produk

### 1. Hasil CSS tidak disembunyikan

Pengguna harus dapat melihat nilai yang sedang dibuat. Editor visual tidak boleh menjadi kotak hitam. Setiap perubahan kontrol harus tercermin pada pratinjau dan keluaran CSS.

### 2. Preset adalah titik awal

Preset membantu pengguna mulai, bukan mengunci hasil. Setelah preset dipilih, semua lapisan dan nilai di dalamnya dapat diubah, ditambah, dihapus, atau diurutkan ulang.

### 3. Elevasi adalah sistem, bukan efek tunggal

Diffusora harus membantu pengguna memikirkan hubungan antarlevel. Skala elevasi perlu naik secara masuk akal, memiliki nama yang jelas, dan tetap dapat disesuaikan dengan karakter produk.

### 4. Pratinjau harus menyerupai pemakaian nyata

Bayangan tidak dinilai hanya dari kotak kosong. Kartu, tombol, modal, dan blok teks memberi konteks ukuran, permukaan, dan jarak yang berbeda.

### 5. Latar adalah bagian dari keputusan

Pengguna harus mudah berpindah antara latar terang, gelap, berwarna, dan warna khusus. Warna permukaan komponen juga perlu dapat diubah agar hubungan antara latar, permukaan, dan bayangan terlihat.

### 6. Peringatan harus menjelaskan akibatnya

Peringatan performa atau aksesibilitas tidak cukup berbunyi “tidak disarankan”. Diffusora harus menyebut penyebabnya, misalnya blur sangat besar pada banyak lapisan, dan memberi tindakan yang dapat dipilih pengguna.

### 7. Lokal dan tanpa akun

Pengguna dapat membuka alat, membuat bayangan, menyalin hasil, dan pergi. Tidak ada gerbang akun untuk fungsi inti. Data desain tidak dikirim ke server untuk diproses.

### 8. Tenang dan tidak bising

Antarmuka harus memusatkan perhatian pada pratinjau dan kontrol yang relevan. Dekorasi tidak boleh bersaing dengan bayangan yang sedang dinilai pengguna.

## User story

### Membuat satu bayangan

Sebagai pengembang frontend, saya ingin mengatur offset, blur, spread, warna, dan opacity melalui kontrol visual agar saya dapat memperoleh `box-shadow` yang sesuai tanpa menebak sintaks CSS.

### Menyusun bayangan berlapis

Sebagai desainer antarmuka, saya ingin menggabungkan lapisan bayangan dekat yang lebih tegas dengan lapisan jauh yang lebih lembut agar permukaan terasa terangkat tanpa terlihat keras.

### Mengubah arah cahaya

Sebagai desainer, saya ingin mengubah arah dan jarak cahaya satu kali agar offset semua lapisan berubah secara konsisten dan saya tidak perlu menggeser setiap lapisan sendiri.

### Membuat skala elevasi

Sebagai penyusun design system, saya ingin menghasilkan beberapa level bayangan yang berurutan agar kartu, dropdown, popover, dan modal memiliki hubungan kedalaman yang jelas.

### Menguji pada beberapa latar

Sebagai desainer, saya ingin melihat bayangan yang sama pada latar terang, gelap, dan berwarna agar saya dapat menilai apakah warna dan opacity bayangan tetap bekerja.

### Memeriksa komponen nyata

Sebagai pengembang, saya ingin melihat bayangan pada kartu, tombol, modal, dan blok teks agar saya dapat menilai hasil pada ukuran dan konteks yang mendekati produk saya.

### Memulai dari preset

Sebagai pengguna baru, saya ingin memilih preset lalu mengubah nilainya agar saya tidak mulai dari halaman kosong, tetapi tetap memiliki kendali penuh.

### Menyalin CSS

Sebagai pengembang, saya ingin menyalin deklarasi `box-shadow` atau kelas CSS lengkap agar hasil Diffusora dapat langsung ditempel ke proyek saya.

### Mengekspor token

Sebagai penyusun design system, saya ingin mengekspor skala elevasi sebagai DTCG JSON, CSS variables, atau tema Tailwind v4 agar nama dan nilai bayangan konsisten di seluruh produk.

### Memberi konteks kepada AI

Sebagai pengguna Praximorph kelak, saya ingin membawa token elevasi Diffusora ke design system untuk AI agar agent yang membangun website, aplikasi mobile, atau game memakai aturan bayangan yang sama. Pada V1 Diffusora, kebutuhan itu dipenuhi oleh ekspor DTCG JSON 2025.10 yang siap dikonsumsi, tanpa menunggu Praximorph tersedia.

### Memahami risiko

Sebagai pengembang, saya ingin diberi tahu bila bayangan terlalu mahal untuk dianimasikan atau bila batas komponen hanya bergantung pada bayangan agar saya dapat memperbaikinya sebelum rilis.

## Ruang lingkup MVP

### Termasuk dalam MVP

- Alat kerja Diffusora yang langsung terbuka pada subdomain produk, dengan penjelasan fungsi, contoh, dan bantuan di bawah alat.
- Editor `box-shadow` berlapis.
- Tambah, duplikasi, hapus, aktifkan atau nonaktifkan, dan urutkan lapisan.
- Kontrol offset X, offset Y, blur, spread, inset, warna, dan opacity per lapisan.
- Kontrol arah cahaya dan jarak cahaya untuk mengubah offset lapisan secara bersama.
- Pembuat skala elevasi dengan lima level bawaan `shadow-xs` sampai `shadow-xl`, dapat diubah menjadi 3 sampai 8 level, dan nama token setiap level dapat diganti.
- Pratinjau kartu, tombol, modal, dan blok teks.
- Latar terang, gelap, berwarna, dan warna khusus.
- Warna permukaan pratinjau yang dapat diubah.
- Preset netral sebagai bawaan serta preset ekspresif terbatas dalam kelompok terpisah; preset bayangan dan preset skala elevasi sama-sama dapat diedit setelah dipilih.
- Salin deklarasi CSS, kelas CSS, dan CSS variables.
- Ekspor token DTCG JSON, CSS variables, dan tema Tailwind v4.
- Peringatan performa dan aksesibilitas berbasis aturan yang transparan.
- Undo, redo, dan reset.
- Keadaan desain yang dapat dibagikan melalui hash URL berversi tanpa akun sejak V1, diputuskan Naufal pada 19 Desember 2026.
- Penyimpanan otomatis keadaan terakhir secara lokal di browser, dengan precedence URL berbagi di atas simpanan lokal dan reset yang menghapus simpanan, diputuskan Naufal pada 19 Desember 2026.
- Antarmuka responsif dan dapat dioperasikan dengan keyboard.
- Tempat tautan ke halaman pusat dan produk terkait yang alamatnya diisi dari konfigurasi deploy; keberadaan halaman pusat dan Praximorph bukan syarat penerimaan Diffusora V1 (lihat bagian integrasi).

### Batas awal yang diusulkan untuk MVP

Batas berikut adalah usulan teknis untuk menjaga performa dan kejelasan antarmuka. Nilai akhirnya masih dapat diubah setelah pengujian:

- Maksimal 8 lapisan untuk satu bayangan.
- Offset X dan Y dari -200 px sampai 200 px.
- Blur dari 0 px sampai 200 px.
- Spread dari -100 px sampai 100 px.
- Opacity dari 0% sampai 100%.
- Arah cahaya dari 0 sampai 359 derajat.
- Jarak cahaya dari 0 px sampai 200 px.
- Skala elevasi bawaan terdiri dari 5 level dan dapat diubah menjadi 3 sampai 8 level. Baris ini adalah keputusan Naufal, bukan usulan teknis seperti batas lain di daftar ini.

Pengguna tetap dapat mengetik nilai numerik secara presisi. Slider tidak boleh menjadi satu-satunya cara memasukkan nilai.

## Model state: bayangan tunggal dan skala

State desain Diffusora adalah satu dokumen berversi dengan dua mode kerja. Definisi ini mengikat editor, preset, ekspor, hash URL, simpanan lokal, serta undo/redo:

```text
DesignState (berversi)
├─ mode: "single" | "scale"          ← mode aktif saat ini
├─ single: { name, layers[] }         ← satu token bayangan
├─ scale:  { levels[3..8] }           ← tiap level { name, layers[] }
├─ light:  { enabled, angle, distance } per mode
└─ preview: { component, background, surface, radius }
```

Aturan model state:

1. **Kedua mode selalu ada dan tersimpan bersama.** Berpindah mode tidak menyalin, menimpa, atau menghapus isi mode lain. Bayangan tunggal dan skala adalah dua hasil yang berbeda, bukan dua tampilan dari data yang sama.
2. **Editor lapisan selalu mengedit satu target:** pada mode tunggal targetnya `single`; pada mode skala targetnya level yang sedang dipilih. Mengedit satu level tidak mengubah level lain dan tidak mengubah `single`, kecuali pengguna secara eksplisit memilih menghasilkan ulang seluruh skala.
3. **Preset hanya menerapkan ke mode aktif.** Preset bayangan tunggal mengganti isi `single`; preset skala mengganti isi `scale`. Preset tidak menyentuh mode yang tidak aktif.
4. **Ekspor mengikuti mode aktif.** Mode tunggal mengekspor satu token; mode skala mengekspor seluruh level dalam urutan elevasi. Salin deklarasi/kelas CSS pada mode skala berlaku untuk level yang dipilih, sedangkan CSS variables, Tailwind v4, dan DTCG JSON pada mode skala memuat seluruh level.
5. **Nama token** pada `single` bawaan adalah `shadow-md` dan dapat diganti; nama level skala mengikuti aturan pada fitur skala elevasi. Nama harus unik di dalam set yang diekspor setelah normalisasi.
6. **Arah cahaya adalah pengaturan alat, bukan bagian token.** Pengaturan cahaya disimpan terpisah untuk mode tunggal dan mode skala agar berpindah mode tidak menggeser offset mode lain. Hasil akhir yang diekspor selalu nilai lapisan, bukan parameter cahaya.
7. **`preview` hanya untuk penilaian visual.** Komponen, latar, permukaan, dan radius pratinjau ikut tersimpan dalam hash URL dan simpanan lokal agar tampilan yang dibagikan sama, tetapi tidak pernah masuk ke token atau CSS yang diekspor.
8. **Bahasa dan tema antarmuka bukan bagian `DesignState`.** Bahasa ditentukan alamat `/id/` atau `/en/`; tema mengikuti perangkat atau pilihan manual yang disimpan terpisah. Mengganti bahasa atau tema tidak mengubah state desain, hash, atau simpanan desain.
9. **Undo/redo bekerja atas potret `DesignState` utuh** (mode, `single`, `scale`, cahaya, pratinjau), sehingga satu undo mengembalikan tepat keadaan sebelum tindakan terakhir, termasuk sebelum preset diterapkan atau mode diganti. Pengecualian reset diatur pada bagian precedence.

## Fitur rinci

### 1. Editor lapisan bayangan

Setiap lapisan memiliki:

- Nama otomatis, misalnya “Lapisan 1”, yang dapat diganti pengguna.
- Status aktif atau nonaktif.
- Offset X dalam px.
- Offset Y dalam px.
- Blur dalam px.
- Spread dalam px.
- Pilihan inset atau outset. Outset adalah keadaan tanpa kata kunci `inset`.
- Warna bayangan.
- Opacity warna.
- Tombol duplikasi.
- Tombol hapus.
- Kontrol urutan naik dan turun, selain drag and drop bila tersedia.

Urutan lapisan dalam daftar harus sama dengan urutan lapisan dalam keluaran CSS. Antarmuka perlu menjelaskan bahwa lapisan yang ditulis lebih awal berada di atas lapisan berikutnya dalam hasil render `box-shadow`.

Lapisan nonaktif tidak ikut dalam pratinjau dan ekspor. Pengguna harus dapat mengaktifkannya lagi tanpa kehilangan nilai.

### 2. Kontrol nilai

Setiap nilai numerik menyediakan:

- Slider untuk penyesuaian cepat.
- Input angka untuk nilai presisi.
- Satuan yang terlihat jelas.
- Batas minimum dan maksimum.
- Kemampuan memakai tombol panah keyboard.
- Perubahan pratinjau secara langsung.

Nilai blur tidak boleh negatif karena CSS tidak menerima blur negatif untuk `box-shadow`. Jika pengguna mengetik nilai di luar batas, Diffusora harus menahan nilai pada batas terdekat atau menampilkan pesan yang jelas. Perilaku ini harus konsisten di semua kontrol.

### 3. Warna dan opacity

Pengguna dapat memilih warna melalui:

- Color picker.
- Input HEX.
- Input RGB atau HSL bila ruang antarmuka memungkinkan.
- Swatch warna netral dan warna yang selaras dengan latar atau permukaan.

Opacity diatur terpisah dari warna dasar agar pengguna mudah mengubah kekuatan bayangan tanpa mengganti rona. Keluaran CSS harus mempertahankan alpha secara akurat. Format warna keluaran dapat dipilih antara `rgb()` dengan alpha, `hsl()` dengan alpha, atau HEX alpha bila dukungan dan keterbacaan dinilai cukup.

Diffusora perlu memperlihatkan warna efektif bayangan di atas latar yang sedang dipilih. Hal ini membantu pengguna memahami bahwa warna semi-transparan akan berubah tampilan ketika latar berubah.

### 4. Inset dan outset

Setiap lapisan dapat diubah menjadi inset. Pratinjau harus segera menunjukkan perbedaan antara bayangan luar dan bayangan dalam.

Preset inset dapat dipakai untuk permukaan yang tampak tertekan, bidang input, atau panel yang masuk ke dalam. Diffusora tidak boleh mencampuradukkan inset dengan efek bevel atau neumorphism sebagai janji produk. Fokusnya tetap nilai `box-shadow` yang dapat diperiksa.

### 5. Arah cahaya

Mode arah cahaya memungkinkan pengguna mengatur:

- Sudut cahaya.
- Jarak cahaya.
- Kekuatan hubungan antarlapisan, bila diperlukan untuk membedakan bayangan kontak dan bayangan ambient.

Ketika arah cahaya berubah, offset setiap lapisan dihitung ulang dari sudut dan jarak yang sama, dengan faktor jarak per lapisan. Lapisan yang lebih jauh dari permukaan dapat memiliki offset dan blur lebih besar daripada lapisan kontak.

Pengguna harus dapat:

- Mengaktifkan atau mematikan hubungan arah cahaya.
- Mengubah offset satu lapisan secara manual setelah memakai arah cahaya.
- Mengunci lapisan tertentu agar tidak ikut berubah.
- Melihat penanda arah cahaya pada pratinjau atau kontrol sudut.

Perubahan manual tidak boleh diam-diam mengaktifkan kembali hubungan arah cahaya. Jika pengguna mengaktifkan mode arah cahaya lagi, Diffusora perlu menjelaskan bahwa offset lapisan yang tidak terkunci akan dihitung ulang.

### 6. Skala elevasi

Pembuat skala elevasi menghasilkan rangkaian bayangan berdasarkan:

- Jumlah level.
- Arah cahaya.
- Jarak cahaya awal.
- Kenaikan offset antarlevel.
- Kenaikan blur antarlevel.
- Spread awal dan perubahan spread.
- Warna dan opacity awal.
- Penurunan atau kenaikan opacity antarlevel.
- Karakter bayangan, misalnya lembut, tegas, atau melayang.

Keputusan Naufal pada 19 Desember 2026: skala bawaan terdiri dari lima level bernama `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, dan `shadow-xl`; jumlah level dapat diubah menjadi 3 sampai 8; nama token setiap level dapat diganti pengguna sebelum ekspor.

Nama bawaan menurut jumlah level:

| Jumlah level | Nama bawaan berurutan |
| --- | --- |
| 3 | `shadow-sm`, `shadow-md`, `shadow-lg` |
| 4 | `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` |
| 5 | `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` |
| 6 | `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl` |
| 7 | `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`, `shadow-3xl` |
| 8 | `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`, `shadow-3xl`, `shadow-4xl` |

Aturan perubahan jumlah level dan nama:

- Level yang belum diganti namanya mengikuti nama bawaan untuk jumlah level yang baru.
- Nama kustom tetap melekat pada posisi levelnya selama posisi itu masih ada; level baru yang muncul mendapat nama bawaan berikutnya yang belum terpakai.
- Mengurangi jumlah level membuang level tertinggi yang berlebih. Tindakan itu masuk undo, sehingga level yang terbuang dapat dikembalikan.
- Menghasilkan ulang skala mempertahankan jumlah level dan nama yang ada, kecuali pengguna secara eksplisit memilih mengembalikan nama bawaan.
- Nama ganda setelah normalisasi tidak boleh diekspor; Diffusora menandai nama yang bertabrakan dan meminta pengguna menggantinya.

Setiap level dapat dibuka dan diedit sebagai bayangan berlapis biasa sesuai model state. Mengedit satu level tidak boleh mengubah level lain kecuali pengguna memilih untuk menghasilkan ulang seluruh skala.

Diffusora perlu memberi tanda bila urutan elevasi tidak lagi monoton, misalnya level yang seharusnya lebih tinggi justru memiliki offset dan blur jauh lebih kecil daripada level sebelumnya. Tanda ini bersifat peringatan, bukan larangan, karena ada kasus desain yang sengaja tidak mengikuti pola umum.

### 7. Pratinjau komponen

Pratinjau MVP mencakup:

- **Kartu:** permukaan persegi dengan judul dan teks pendek.
- **Tombol:** tombol utama dengan label dan keadaan normal. Keadaan hover dan fokus dapat ditampilkan sebagai pilihan pratinjau.
- **Modal:** panel yang lebih besar di atas lapisan latar redup sederhana.
- **Blok teks:** paragraf atau judul di dalam permukaan. Bayangan yang dinilai adalah `box-shadow` pada wadah teks, bukan `text-shadow`.

Pengguna dapat memilih satu komponen utama untuk dilihat besar atau melihat beberapa komponen sekaligus dalam galeri pratinjau. Ukuran komponen dapat diubah dalam batas wajar agar pengguna dapat menilai bayangan pada permukaan kecil dan besar.

Radius sudut permukaan pratinjau dapat diatur karena radius memengaruhi cara bayangan terlihat. Pengaturan radius hanya untuk pratinjau dan tidak ikut diekspor sebagai bagian dari token bayangan, kecuali pengguna memilih menyalin kelas contoh secara terpisah.

### 8. Latar dan permukaan

Pilihan latar MVP:

- Terang.
- Gelap.
- Berwarna.
- Warna khusus.

Pengguna juga dapat mengubah warna permukaan komponen. Kombinasi latar dan permukaan yang terlalu mirip perlu diberi tanda karena batas komponen mungkin hanya terlihat dari bayangan.

Diffusora dapat menyediakan pasangan latar dan permukaan yang sudah disiapkan, tetapi pengguna tetap bebas mengubah keduanya. Pilihan latar tidak boleh mengubah nilai bayangan secara diam-diam.

### 9. Preset

Karakter preset diputuskan Naufal pada 19 Desember 2026: netral sebagai bawaan, ditambah preset ekspresif yang terbatas dalam kelompok terpisah. Kelompok netral tampil lebih dulu, terbuka secara bawaan, dan memuat preset yang menjadi wajah utama Diffusora. Kelompok ekspresif tampil sesudahnya dengan label kelompok yang jelas, jumlahnya terbatas, dan tidak ada preset ekspresif yang menjadi keadaan awal alat. Keadaan awal Diffusora selalu bayangan netral yang tenang.

Preset netral utama mencakup lembut, tegas, melayang, dekat permukaan, inset, skala elevasi lembut, dan skala elevasi tegas. Preset ekspresif berwarna hanya sedikit dan ditujukan untuk elemen yang memang perlu menonjol; preset itu tidak menjadi wajah utama Diffusora.

Nama dan isi preset final masih perlu dirancang dan diuji secara visual. Preset tidak boleh diklaim sebagai standar industri atau hasil riset pasar tanpa bukti.

Setelah preset dipilih:

- Preset hanya menerapkan ke mode aktif (tunggal atau skala) dan tidak mengubah mode lain.
- Semua lapisan tampil di editor.
- Semua nilai dapat diubah.
- Pengguna dapat menambah atau menghapus lapisan.
- Pengguna dapat kembali ke keadaan sebelum preset melalui undo.
- Nama preset tidak mengunci nama token ekspor.

### 10. Salin CSS

Pilihan salin MVP:

1. Deklarasi `box-shadow` saja.
2. Kelas CSS lengkap dengan nama kelas yang dapat diubah.
3. CSS variables untuk satu bayangan atau seluruh skala.
4. Nilai token tunggal tanpa nama properti, untuk ditempel ke sistem lain.

Contoh deklarasi:

```css
box-shadow:
  0 1px 2px rgb(15 23 42 / 0.08),
  0 8px 24px rgb(15 23 42 / 0.12);
```

Contoh kelas:

```css
.card-shadow {
  box-shadow:
    0 1px 2px rgb(15 23 42 / 0.08),
    0 8px 24px rgb(15 23 42 / 0.12);
}
```

Format keluaran harus stabil, mudah dibaca, dan tidak menambahkan properti lain tanpa diminta.

### 11. Ekspor token DTCG JSON

DTCG JSON adalah sumber utama token Diffusora dan format pertukaran dengan Praximorph kelak. Versi yang dipatok adalah **DTCG 2025.10** (Design Tokens Format Module 2025.10); Diffusora tidak membuat format JSON bayangan sendiri dan tidak memakai bentuk draf lama. Setiap token bayangan memakai `$type: "shadow"` — dinyatakan pada grup `shadow` dan diwarisi token di dalamnya — dan `$value` berupa larik objek lapisan yang mempertahankan warna, alpha, offset, blur, spread, inset, serta urutan lapisan. Warna ditulis sebagai objek warna 2025.10 (`colorSpace`, `components`, `alpha`), dan ukuran sebagai objek dimensi (`value`, `unit: "px"`).

Contoh berikut adalah bentuk ekspor skala yang sebenarnya, dengan token yang tidak kosong:

```json
{
  "shadow": {
    "$type": "shadow",
    "xs": {
      "$value": [
        {
          "color": {
            "colorSpace": "srgb",
            "components": [0.0588, 0.0902, 0.1647],
            "alpha": 0.08
          },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 1, "unit": "px" },
          "blur": { "value": 2, "unit": "px" },
          "spread": { "value": 0, "unit": "px" },
          "inset": false
        }
      ]
    },
    "md": {
      "$value": [
        {
          "color": {
            "colorSpace": "srgb",
            "components": [0.0588, 0.0902, 0.1647],
            "alpha": 0.08
          },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 1, "unit": "px" },
          "blur": { "value": 2, "unit": "px" },
          "spread": { "value": 0, "unit": "px" },
          "inset": false
        },
        {
          "color": {
            "colorSpace": "srgb",
            "components": [0.0588, 0.0902, 0.1647],
            "alpha": 0.12
          },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 8, "unit": "px" },
          "blur": { "value": 24, "unit": "px" },
          "spread": { "value": 0, "unit": "px" },
          "inset": false
        }
      ]
    }
  }
}
```

Aturan ekspor DTCG:

- Pengguna dapat menyalin DTCG JSON atau mengunduhnya sebagai berkas `.tokens.json`. Isi salinan dan unduhan sama.
- Kunci token di dalam grup `shadow` adalah nama token tanpa awalan `shadow-` bila awalan itu ada (misalnya `shadow-md` menjadi `md`); nama kustom tanpa awalan itu dipakai utuh sebagai kunci. Nama yang dipilih pengguna dipertahankan dan tidak diganti diam-diam.
- **Token kosong tidak diekspor sebagai DTCG.** Token yang tidak memiliki lapisan aktif tidak ditulis sebagai string `"none"`, larik kosong, atau lapisan karangan. Ekspor DTCG yang memuat token seperti itu ditahan dengan pesan yang menyebut nama tokennya; pengguna mengaktifkan atau menambah lapisan, atau menghapus level itu dari skala, lalu mengekspor lagi. Keadaan tanpa lapisan aktif tetap dapat disalin sebagai CSS `box-shadow: none;` serta CSS variables dan Tailwind v4 bernilai `none`, karena ketiga format itu memang mengenal nilai `none`.
- Lapisan nonaktif tidak masuk `$value`; urutan lapisan aktif dipertahankan persis seperti editor.
- Keluaran harus lulus validasi terhadap skema DTCG 2025.10 dan perjalanan pulang-pergi (ekspor lalu baca kembali) harus menghasilkan lapisan, alpha, inset, dan urutan yang sama. Pengujian itu dilakukan terhadap skema dan fixture konsumen, bukan menunggu Praximorph tersedia.

### 12. Ekspor CSS variables

Contoh keluaran:

```css
:root {
  --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.08);
  --shadow-md: 0 4px 12px rgb(15 23 42 / 0.12);
}
```

Pengguna dapat mengubah awalan nama variabel. Nama yang tidak valid harus diperbaiki dengan penjelasan atau ditolak dengan pesan yang jelas.

### 13. Ekspor Tailwind v4

Diffusora menyediakan tema Tailwind v4 berbasis CSS. Token bayangan ditulis sebagai variabel `--shadow-*` di dalam `@theme`, sehingga dapat dipakai sebagai utilitas bayangan Tailwind v4:

```css
@theme {
  --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.08);
  --shadow-md: 0 4px 12px rgb(15 23 42 / 0.12);
}
```

Antarmuka menyebut keluaran ini sebagai Tailwind v4. Diffusora tidak menghasilkan konfigurasi JavaScript Tailwind v3 pada V1 dan tidak boleh menampilkan keluaran yang tampak seperti Tailwind tetapi tidak dapat dipakai pada Tailwind v4.

### 14. Undo, redo, reset, URL keadaan, dan simpanan lokal

Keputusan Naufal pada 19 Desember 2026: keadaan dibagikan melalui hash URL berversi sejak V1; keadaan terakhir disimpan otomatis secara lokal di browser; URL berbagi yang valid menang atas simpanan lokal; reset menghapus simpanan dan mengembalikan keadaan awal. Aturan berikut menutup celah precedence di antara ketiganya.

**Isi dan versi state.** Hash URL dan simpanan lokal menyimpan `DesignState` yang sama (lihat model state) dalam skema berversi. Hash tidak memuat data pribadi, bahasa, tema, atau data analitik. Bahasa ditentukan alamat `/id/` atau `/en/`, dan tautan berbagi mempertahankan bahasa halaman tempat tautan dibuat.

**Precedence saat alat dibuka**, dari yang tertinggi:

| Keadaan saat dibuka | State yang dipakai | Akibat pada simpanan lokal |
| --- | --- | --- |
| Hash URL valid dan versi dikenal | State dari hash, utuh | Simpanan lokal **tidak** ditimpa hanya karena tautan dibuka; simpanan lama penerima tetap ada sampai penerima mengubah desain |
| Hash URL rusak, tidak dikenal versinya, atau gagal validasi | Simpanan lokal yang valid bila ada; bila tidak ada, keadaan awal | Simpanan lokal tidak dihapus dan tidak ditimpa; Diffusora menampilkan pesan bahwa tautan tidak dapat dibaca |
| Tidak ada hash (termasuk hash kosong) | Simpanan lokal yang valid bila ada; bila tidak ada, keadaan awal | Tidak berubah sampai pengguna mengubah desain |
| Simpanan lokal rusak atau versi tidak dikenal | Keadaan awal | Simpanan yang rusak dibuang; alat tetap terbuka dan memberi tahu pengguna |

Aturan precedence tambahan:

- **Validasi hash bersifat semua-atau-tidak-sama-sekali.** Hash yang sebagian valid tidak dicampur dengan simpanan lokal atau keadaan awal; tidak ada penggabungan sebagian antar-sumber.
- Versi hash lama yang dikenal dimigrasikan secara deterministik ke skema terbaru. Versi yang lebih baru dari yang dikenal alat diperlakukan sebagai tidak dapat dibaca, bukan ditebak isinya.
- **Perubahan pengguna** — nilai, lapisan, preset, arah cahaya, skala, mode, dan pratinjau — memicu penyimpanan otomatis lokal dan pembaruan hash di bilah alamat dengan `replaceState` yang di-debounce, tanpa menambah entri riwayat browser. Dengan begitu alamat yang disalin manual selalu memuat keadaan terakhir, dan tombol kembali browser tidak dipenuhi langkah slider.
- Perubahan pertama setelah membuka tautan berbagi menjadikan state hasil perubahan itu simpanan lokal yang baru. Sebelum perubahan pertama itu, membuka dan menutup tautan tidak mengubah simpanan penerima.
- Mengganti bahasa atau tema antarmuka tidak memicu penyimpanan desain dan tidak mengubah hash; state desain yang sama tetap tampil.
- Jika penyimpanan lokal tidak tersedia (mode privat, kuota penuh, atau diblokir browser), alat tetap berfungsi penuh, hash URL tetap dapat dibagikan, dan Diffusora menampilkan pemberitahuan tidak menghalangi bahwa penyimpanan otomatis tidak tersedia di browser itu.
- Tidak ada sinkronisasi langsung antar-tab pada V1. Bila dua tab mengubah desain, simpanan terakhir yang ditulis yang menang; hash pada masing-masing tab tetap mencerminkan tab itu.
- Antarmuka menjelaskan bahwa simpanan hanya ada di perangkat pengguna, bukan di cloud, dan siapa pun yang menerima URL keadaan dapat melihat parameter desain di dalamnya.

**Undo dan redo** mencakup perubahan nilai, lapisan, preset, arah cahaya, skala, mode, dan pratinjau, sebagai potret `DesignState` utuh. Undo atau redo adalah perubahan pengguna: hasil undo/redo disimpan otomatis dan hash diperbarui seperti perubahan biasa.

**Reset:**

- Reset meminta konfirmasi bila pengguna sudah mengubah keadaan awal.
- Reset yang dikonfirmasi mengembalikan keadaan awal, **menghapus simpanan lokal**, dan **menghapus hash dari bilah alamat** dengan `replaceState` tanpa memuat ulang halaman.
- Keadaan awal hasil reset **tidak** langsung disimpan otomatis; simpanan tetap kosong sampai pengguna membuat perubahan berikutnya. Dengan begitu reset benar-benar menghapus simpanan, bukan menggantinya dengan simpanan keadaan awal.
- Reset mengosongkan tumpukan undo dan redo, sehingga keadaan sebelum reset tidak dapat dihidupkan kembali dan diam-diam tersimpan lagi.
- Reset tidak mengubah bahasa halaman dan tidak menghapus pilihan tema manual, karena keduanya bukan bagian state desain.

### 15. Peringatan performa

Diffusora memberi peringatan bila kombinasi berikut terdeteksi:

- Banyak lapisan aktif.
- Blur sangat besar.
- Offset atau spread sangat besar.
- Bayangan dipakai pada permukaan pratinjau yang besar.
- Pengguna memilih pratinjau animasi atau keadaan hover yang mengubah bayangan.

Peringatan harus menjelaskan bahwa `box-shadow` besar dan berlapis dapat menambah biaya paint, terutama pada perangkat lemah dan ketika dianimasikan. Saran perbaikan dapat berupa mengurangi lapisan, menurunkan blur, memakai bayangan yang lebih kecil untuk keadaan bergerak, atau menganimasikan transform dan opacity pada elemen terpisah bila sesuai dengan kebutuhan produk pengguna.

Ambang peringatan adalah aturan produk yang perlu diuji, bukan jaminan performa. Diffusora tidak boleh menampilkan skor performa tanpa pengukuran nyata.

### 16. Peringatan aksesibilitas

Diffusora memberi peringatan bila:

- Warna permukaan dan latar terlalu mirip sehingga batas komponen terutama bergantung pada bayangan.
- Bayangan sangat pudar pada latar yang dipilih.
- Pengguna memakai bayangan untuk menggantikan garis batas atau indikator fokus.
- Warna teks pratinjau dan permukaan tidak cukup berbeda.

Peringatan harus menyarankan tindakan nyata, misalnya menambahkan border yang terlihat, memperkuat perbedaan permukaan dan latar, atau mempertahankan outline fokus yang jelas. Diffusora tidak boleh menyatakan suatu bayangan “aksesibel” hanya karena lolos aturan internal.

## Alur UX

### Alur pertama kali membuka alat

1. Pengguna membuka Diffusora dari tautan langsung, atau dari halaman pusat bila sudah tersedia, dan langsung tiba di alat kerja.
2. Alat menampilkan pratinjau kartu dengan bayangan awal yang tenang.
3. Kontrol lapisan dan nilai utama terlihat tanpa pengguna harus mencari menu tersembunyi.
4. Pengguna dapat langsung mengubah slider, memilih preset, atau membuka pembuat skala elevasi.
5. Keluaran CSS terlihat atau dapat dibuka dengan satu tindakan yang jelas.

Pengguna tidak diminta membuat akun, mengisi formulir, atau melewati tur wajib sebelum memakai alat.

### Alur membuat satu bayangan

1. Pengguna memilih komponen pratinjau dan latar.
2. Pengguna memilih preset atau mulai dari bayangan awal.
3. Pengguna mengubah offset, blur, spread, warna, opacity, dan inset.
4. Pengguna menambah lapisan bila membutuhkan bayangan kontak dan bayangan ambient yang terpisah.
5. Pengguna memeriksa hasil pada latar lain.
6. Pengguna menyalin CSS atau mengekspor token.

### Alur memakai arah cahaya

1. Pengguna mengaktifkan mode arah cahaya.
2. Pengguna mengubah sudut dan jarak cahaya.
3. Offset lapisan yang tidak terkunci berubah bersama.
4. Pengguna mengunci lapisan yang tidak boleh berubah atau mematikan mode arah cahaya untuk penyuntingan manual.
5. Hasil akhir tetap dapat disalin sebagai CSS biasa.

### Alur membuat skala elevasi

1. Pengguna membuka mode skala elevasi.
2. Pengguna memilih jumlah level dan karakter bayangan.
3. Diffusora menghasilkan rangkaian level.
4. Pengguna melihat semua level pada komponen yang sama agar urutannya mudah dibandingkan.
5. Pengguna mengedit level tertentu, mengganti nama token, atau menghasilkan ulang skala.
6. Pengguna mengekspor seluruh skala sebagai DTCG JSON, CSS variables, atau tema Tailwind v4.

### Alur ekspor

1. Pengguna memilih format keluaran.
2. Diffusora menampilkan pratinjau teks yang akan disalin atau diunduh.
3. Pengguna dapat mengubah nama token, nama kelas, atau awalan variabel.
4. Pengguna menyalin atau mengunduh hasil.
5. Diffusora memberi konfirmasi singkat bahwa salinan atau unduhan berhasil.

### Keadaan kosong dan kesalahan

- Jika semua lapisan nonaktif, pratinjau menampilkan permukaan tanpa bayangan. Salin CSS menghasilkan `box-shadow: none;`, dan CSS variables serta Tailwind v4 menghasilkan nilai `none`. Ekspor DTCG JSON ditahan dengan pesan yang menyebut token kosong itu, karena DTCG 2025.10 tidak mengenal token bayangan bernilai `none` dan Diffusora tidak mengarang lapisan pengganti.
- Jika nama token kosong, Diffusora memakai nama bawaan atau meminta pengguna mengisinya sebelum ekspor.
- Jika warna tidak valid, nilai terakhir yang valid tetap dipakai dan input ditandai.
- Jika clipboard ditolak browser, Diffusora menampilkan teks keluaran agar pengguna dapat menyalinnya manual.
- Jika URL keadaan rusak, alat tetap terbuka dengan simpanan lokal yang valid bila ada, atau keadaan awal bila tidak ada, disertai pesan bahwa tautan tidak dapat dibaca.

## Input, output, dan ekspor

### Input

| Input | Bentuk | Keterangan |
| --- | --- | --- |
| Lapisan bayangan | Daftar terurut | Maksimal 8 lapisan pada usulan MVP |
| Offset X | Angka px | Positif ke kanan, negatif ke kiri |
| Offset Y | Angka px | Positif ke bawah, negatif ke atas |
| Blur | Angka px | Tidak boleh negatif |
| Spread | Angka px | Dapat positif atau negatif |
| Inset | Boolean | Menentukan bayangan dalam atau luar |
| Warna | HEX, RGB, HSL, atau color picker | Disimpan sebagai warna dasar dan alpha |
| Opacity | Persentase | Mengatur alpha warna bayangan |
| Arah cahaya | Derajat | Menghitung offset lapisan yang terhubung |
| Jarak cahaya | Angka px | Menentukan besar offset dasar |
| Skala elevasi | Jumlah level dan parameter kenaikan | Menghasilkan beberapa token bayangan |
| Latar pratinjau | Terang, gelap, berwarna, khusus | Hanya untuk penilaian visual |
| Permukaan pratinjau | Warna | Hanya untuk penilaian visual |
| Nama token | Teks | Dipakai pada ekspor |
| Nama kelas | Teks | Dipakai pada salin kelas CSS |
| Awalan variabel | Teks | Dipakai pada CSS variables |

### Output

| Output | Bentuk | Keterangan |
| --- | --- | --- |
| Pratinjau visual | Komponen di browser | Berubah secara real time |
| Deklarasi CSS | Teks | `box-shadow: ...;` |
| Kelas CSS | Teks | Nama kelas dapat diubah |
| CSS variables | Teks atau berkas `.css` | Satu bayangan atau skala |
| Token DTCG JSON 2025.10 | Teks atau berkas `.tokens.json` | Sumber utama token bayangan untuk pertukaran antarproduk; token tanpa lapisan aktif menahan ekspor DTCG |
| Tema Tailwind v4 | Teks CSS | Variabel `--shadow-*` di dalam `@theme` |
| URL keadaan | Tautan | Menyimpan parameter desain tanpa akun |

### Aturan keluaran

- Lapisan nonaktif tidak dimasukkan.
- Urutan lapisan dipertahankan.
- Nilai nol ditulis secara konsisten.
- Alpha tidak dibulatkan sampai mengubah tampilan secara berarti.
- Nama token yang sama tidak boleh diekspor dua kali tanpa peringatan.
- Keluaran yang disalin harus sama dengan nilai yang terlihat pada pratinjau.
- Berkas unduhan harus memakai nama yang jelas, misalnya `diffusora-shadows.json` atau `diffusora-shadows.css`.

## Aturan kualitas dan validasi

### Validasi nilai

- Offset, blur, spread, dan jarak cahaya harus berupa angka yang valid.
- Blur tidak boleh negatif.
- Opacity harus berada antara 0% dan 100%.
- Sudut cahaya dinormalisasi ke rentang 0 sampai 359 derajat.
- Warna harus dapat diuraikan menjadi komponen warna dan alpha yang valid.
- Nama token dan nama kelas harus mengikuti aturan penamaan format tujuan.
- Jumlah lapisan tidak boleh melewati batas MVP tanpa pesan yang jelas.

### Kualitas visual

- Bayangan awal harus terlihat tenang dan tidak menutupi isi komponen.
- Preset harus diuji pada latar terang, gelap, dan berwarna.
- Skala elevasi harus terlihat berurutan ketika ditampilkan berdampingan.
- Perubahan kecil pada slider tidak boleh membuat pratinjau melompat secara tidak wajar.
- Warna bayangan tidak boleh berubah hanya karena pengguna mengganti latar pratinjau.
- Radius pratinjau tidak boleh mengubah nilai bayangan yang diekspor.

### Kualitas keluaran

- CSS yang dihasilkan harus valid untuk `box-shadow`.
- DTCG JSON yang dihasilkan harus valid terhadap DTCG 2025.10, dapat diuraikan oleh parser JSON standar, dan mempertahankan setiap lapisan bayangan, alpha, inset, dan urutan.
- CSS variables harus memiliki nama yang valid.
- Keluaran Tailwind harus memakai bentuk tema Tailwind v4 dan dapat dipakai tanpa konfigurasi JavaScript lama.
- Salin dan unduh harus menghasilkan isi yang sama untuk format yang sama.
- Keadaan dari URL harus menghasilkan pratinjau dan keluaran yang sama dengan keadaan saat URL dibuat, selama versi formatnya didukung. Hash yang rusak tidak menghasilkan campuran sebagian dengan simpanan lokal.

### Pengujian kualitas

Pengujian MVP perlu mencakup:

- Perhitungan offset dari arah cahaya.
- Urutan dan status aktif lapisan.
- Pembuatan CSS dari satu dan banyak lapisan.
- Warna dengan alpha.
- Inset dan outset.
- Skala elevasi dan nama token.
- Ekspor DTCG JSON, CSS variables, dan Tailwind v4.
- URL keadaan yang valid, rusak, berasal dari versi lama yang dikenal, dan berasal dari versi yang tidak dikenal; precedence hash melawan simpanan lokal; reset yang menghapus simpanan dan hash tanpa menyimpan keadaan awal.
- Peringatan performa dan aksesibilitas.
- Operasi keyboard dan tampilan responsif.

## Aksesibilitas dan responsif

### Aksesibilitas antarmuka

- Semua kontrol memiliki label yang terlihat atau label aksesibel yang jelas.
- Slider selalu didampingi input angka.
- Fokus keyboard terlihat jelas dan tidak hanya ditandai oleh bayangan.
- Urutan tab mengikuti urutan kerja yang masuk akal.
- Tombol ikon memiliki nama aksesibel.
- Perubahan status salin, unduh, dan kesalahan diumumkan dengan cara yang dapat dibaca teknologi bantu.
- Warna tidak menjadi satu-satunya penanda lapisan aktif, peringatan, atau kesalahan.
- Teks antarmuka harus memiliki kontras yang cukup pada mode terang dan gelap.
- Animasi antarmuka menghormati preferensi pengurangan gerak.
- Target sentuh harus cukup besar untuk dipakai pada ponsel.

### Responsif

- Pada layar lebar, pratinjau dan kontrol dapat tampil berdampingan.
- Pada tablet, pratinjau tetap terlihat ketika pengguna mengubah kontrol utama.
- Pada ponsel, pratinjau berada di bagian atas atau dapat ditempel secara ringkas, sedangkan kontrol disusun vertikal.
- Daftar lapisan tidak boleh memaksa gulir horizontal.
- Keluaran CSS dapat dibuka sebagai panel atau bagian terpisah yang mudah disalin.
- Modal pratinjau harus tetap dapat dinilai tanpa menutupi seluruh kontrol pada layar kecil.
- Pengguna harus dapat menyelesaikan alur utama pada lebar ponsel umum tanpa kehilangan tombol ekspor.

### Bahasa dan tema

- Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1.
- Bahasa awal mengikuti bahasa browser. Bila bahasa browser bukan Indonesia atau Inggris, Diffusora memakai bahasa Inggris sebagai bawaan.
- Alamat bahasa memakai `/id/` untuk Indonesia dan `/en/` untuk Inggris pada subdomain Diffusora.
- Pengguna dapat mengganti bahasa tanpa kehilangan nilai desain, lapisan, skala, atau pilihan ekspor.
- Semua label, pesan kesalahan, peringatan, bantuan, dan penjelasan di bawah alat tersedia dalam kedua bahasa.
- Nama token bawaan tetap memakai istilah teknis yang stabil, misalnya `shadow-md`.
- Istilah CSS seperti `box-shadow`, `inset`, `blur`, dan `spread` tidak diterjemahkan secara paksa bila terjemahannya membuat pengguna bingung.
- Tema antarmuka mengikuti tema perangkat secara bawaan; pilihan manual terang/gelap disimpan terpisah dari state desain dan tidak mengubah nilai bayangan, hash URL, atau pilihan latar pratinjau.

## Privasi dan keamanan

- Fungsi inti berjalan lokal di browser.
- Diffusora tidak meminta akun untuk membuat atau mengekspor bayangan.
- Nilai desain tidak dikirim ke server untuk diproses.
- URL keadaan hanya memuat parameter bayangan dan pilihan pratinjau yang diperlukan.
- Pengguna perlu diberi tahu bahwa siapa pun yang menerima URL keadaan dapat melihat parameter desain di dalamnya.
- Penyimpanan lokal menyimpan keadaan desain terakhir secara otomatis dan pilihan tema manual, masing-masing terpisah. Reset menghapus simpanan desain; pilihan tema tidak ikut terhapus oleh reset desain.
- Diffusora tidak boleh memuat pelacak pihak ketiga untuk fungsi inti tanpa keputusan privasi yang jelas.
- Input nama token, nama kelas, dan warna harus divalidasi sebelum dimasukkan ke keluaran.
- Jika fitur impor CSS ditambahkan nanti, teks impor harus diuraikan sebagai data, bukan dijalankan sebagai kode.
- Unduhan dibuat dari data lokal dan tidak memerlukan unggahan berkas.
- Alat kerja dan penjelasan di bawahnya harus memakai header keamanan yang sesuai dengan pola produk keluarga.

Analitik memakai hitungan agregat buatan sendiri tanpa cookie dan tanpa pelacak pihak ketiga. Data yang boleh dicatat hanya kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Nilai bayangan, nama token buatan pengguna, isi URL keadaan, aset unggahan, alamat IP tersimpan, dan sidik jari browser tidak boleh dicatat. Sinyal Do Not Track harus dihormati dengan tidak mengirim hitungan analitik untuk kunjungan tersebut.

## Arahan teknis

Stack dan kerangka berikut sudah diputuskan untuk keluarga produk dan berlaku untuk Diffusora; bagian ini bukan rekomendasi yang menunggu keputusan:

1. Diffusora dibangun di dalam **satu monorepo** keluarga produk, sebagai situs statis **SvelteKit 3 + Svelte 5 + TypeScript 6 mode strict + Vite 8 + `adapter-static`**, tanpa server aplikasi dan tanpa database. Proses utama berjalan di sisi klien.
2. Deploy di **Vercel**, satu proyek Vercel per subdomain produk. Alamat produksi final menunggu nama dan domain halaman pusat diputuskan; pembangunan dan pengujian berjalan pada alamat pratinjau tanpa mengunci nama domain pusat di dalam kode.
3. Tema antarmuka mengikuti tema perangkat secara bawaan, dengan pilihan manual terang/gelap yang disimpan terpisah dari state desain. **Manrope** (antarmuka), **JetBrains Mono** (teks teknis dan kode), dan ikon **Lucide** semuanya self-hosted; tidak ada permintaan font atau ikon ke pihak ketiga.
4. Model data bayangan dipisahkan dari antarmuka agar perhitungan arah cahaya, skala elevasi, dan ekspor dapat diuji sebagai fungsi murni. `DesignState` tunggal vs skala mengikuti definisi model state di PRD ini.
5. Setiap lapisan disimpan sebagai objek terstruktur, bukan sebagai string CSS. String CSS dibuat dari model data pada saat pratinjau dan ekspor.
6. Warna disimpan dalam representasi yang mempertahankan komponen warna dan alpha secara akurat.
7. Keadaan alat memiliki skema berversi yang sama untuk hash URL dan penyimpanan lokal, dengan precedence dan aturan reset sesuai bagian fitur terkait.
8. DTCG JSON **2025.10** menjadi sumber utama token. CSS variables dan tema Tailwind v4 dibuat dari model token yang sama agar nilainya tidak berbeda antarformat.
9. Pratinjau memakai CSS `box-shadow` asli, bukan gambar atau canvas, agar hasil yang dilihat pengguna sesuai dengan keluaran.
10. Komponen pratinjau dibuat ringan dan tidak membawa pustaka komponen besar hanya untuk contoh visual.
11. Analitik adalah penghitung agregat buatan sendiri yang terpisah dari alat: situs statis mengirim hitungan tanpa cookie hanya untuk kunjungan, produk, bahasa, jenis ekspor, dan domain asal, dan tidak mengirim apa pun bila Do Not Track aktif. Penghitung hanya menyimpan total agregat, bukan baris peristiwa per pengguna, alamat IP, atau sidik jari browser. Kegagalan atau ketiadaan penghitung tidak boleh menghalangi fungsi alat, dan alat tidak bergantung pada server untuk membuat atau mengekspor bayangan.
12. Pengujian unit mencakup perhitungan dan ekspor. Pengujian browser mencakup alur utama, keyboard, dan lebar layar penting.
13. **Gerbang kualitas penuh sebelum rilis:** `check`, `lint`, pengujian, dan `build` lulus, ditambah Pengecekan menyeluruh di browser sungguhan pada desktop, tablet 768, dan ponsel 390/360 dengan gulir seluruh halaman dan pemeriksaan ulang hasil deploy.

## Integrasi halaman pusat dan Praximorph

Prinsip integrasi V1: **format siap konsumsi, bukan syarat keberadaan pihak lain.** Diffusora V1 diterima berdasarkan kesiapan format dan tempat tautannya, bukan berdasarkan sudah tersedianya halaman pusat atau Praximorph. Keduanya boleh menyusul tanpa mengubah format yang dihasilkan Diffusora.

### Halaman pusat

- Diffusora tampil sebagai produk yang setara dengan produk keluarga lain ketika halaman pusat tersedia, dengan kartu atau tautan yang menjelaskan bahwa alat ini membuat bayangan dan skala elevasi CSS.
- Halaman pusat mengarah langsung ke alat Diffusora pada subdomain produknya, dengan bahasa yang mengikuti pilihan pengguna.
- Diffusora menyediakan tempat tautan kembali ke halaman pusat yang alamatnya diisi dari konfigurasi deploy. Selama nama dan domain halaman pusat belum diputuskan, tautan itu tidak ditampilkan sebagai tautan mati dan ketiadaannya tidak menghalangi penerimaan Diffusora V1.
- Nama, deskripsi singkat, dan bahasa visual Diffusora harus konsisten dengan keluarga produk tanpa membuat semua produk terlihat sama persis.

### Praximorph

Praximorph adalah design system generator untuk keperluan AI dalam pembuatan website, mobile apps, dan game, dengan aturan lokal saja pada V1 dan tanpa API AI. Diffusora berhubungan dengan Praximorph melalui token elevasi:

- Diffusora menghasilkan token bayangan DTCG JSON 2025.10 yang siap dikonsumsi Praximorph melalui salin token atau unduh berkas `.tokens.json`, tanpa akun. Kesiapan itu dibuktikan dengan validasi skema DTCG 2025.10 dan uji perjalanan pulang-pergi terhadap fixture konsumen, bukan dengan menunggu Praximorph tersedia.
- Nama token Diffusora cukup semantik agar AI memahami urutan elevasi, misalnya `shadow-sm`, `shadow-md`, dan `shadow-lg`, dan urutan level dipertahankan dalam ekspor.
- Tindakan langsung “Gunakan di Praximorph” dan tautan keadaan antar-subdomain adalah pengembangan setelah Praximorph tersedia, bukan syarat V1 Diffusora. Bila kelak ditambahkan, tindakan itu tidak boleh mengubah token tanpa persetujuan pengguna.
- Diffusora tidak mengambil alih keputusan warna, tipografi, spacing, radius, atau komponen dalam Praximorph. Diffusora hanya menyediakan bagian bayangan dan elevasi.

### Produk keluarga lain

Diffusora dapat menerima warna awal dari Paletheia atau Gradfold pada pengembangan berikutnya, tetapi integrasi itu tidak wajib untuk MVP. Tautan antarproduk harus membantu alur kerja dan tidak mengubah nilai desain tanpa persetujuan pengguna.

## Metrik sukses

PRD ini tidak menetapkan baseline atau target angka karena belum ada data pemakaian Diffusora. Metrik V1 **hanya** berasal dari hitungan agregat yang diizinkan: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan, tanpa cookie dan dengan Do Not Track dihormati. Tidak ada metrik sesi, perilaku per orang, atau pelacakan perjalanan pengguna pada V1.

### Metrik pemakaian (agregat saja)

- Jumlah kunjungan Diffusora menurut bahasa.
- Jumlah kunjungan menurut domain asal, termasuk halaman pusat bila sudah tersedia.
- Jumlah ekspor menurut jenisnya: CSS, DTCG JSON, CSS variables, dan Tailwind v4.
- Perbandingan jumlah peristiwa ekspor terhadap jumlah kunjungan. Angka ini adalah perbandingan peristiwa agregat, bukan persentase pengguna atau sesi.

Waktu penyelesaian, pemakaian preset, kunjungan ulang per orang, dan keberhasilan sesi tidak diukur pada V1 karena data itu berada di luar batas analitik yang diputuskan. Cacat kualitas — misalnya keluaran tidak valid atau pratinjau yang berbeda dari hasil tempel — ditangani sebagai laporan dan isu perbaikan, bukan sebagai metrik pemakaian. Target angka baru boleh ditetapkan setelah ada baseline nyata atau setelah Naufal menyetujui target sebagai hipotesis yang akan diuji.

## Risiko

| Risiko | Dampak | Mitigasi awal |
| --- | --- | --- |
| Diffusora terasa seperti generator bayangan biasa | Pengguna tidak melihat alasan untuk kembali | Fokus pada skala elevasi, pratinjau komponen, latar beragam, dan ekspor token |
| Preset terlihat bagus hanya pada satu latar | Hasil mengecewakan saat dipakai | Uji semua preset pada latar terang, gelap, dan berwarna |
| Kontrol terlalu banyak | Pengguna baru kewalahan | Tampilkan kontrol utama lebih dulu dan kelompokkan kontrol lanjutan dengan jelas |
| Skala elevasi menjadi tidak berurutan setelah diedit | Token sulit dipercaya | Beri tanda ketidakmonotonan dan sediakan hasilkan ulang |
| Arah cahaya mengubah offset secara mengejutkan | Pengguna kehilangan hasil manual | Sediakan kunci lapisan, undo, dan penjelasan sebelum perhitungan ulang |
| Warna alpha berubah tampilan antar latar | Pengguna salah menilai kekuatan bayangan | Tampilkan warna efektif dan uji beberapa latar |
| Bayangan besar mengganggu performa | Produk pengguna terasa lambat | Beri peringatan berbasis lapisan, blur, ukuran, dan animasi |
| Bayangan menggantikan batas atau fokus | Komponen sulit dikenali | Beri peringatan aksesibilitas dan sarankan border serta outline fokus |
| Keluaran Tailwind v4 tidak sesuai bentuk tema | Ekspor tidak dapat dipakai | Uji variabel `--shadow-*` di dalam `@theme` pada proyek Tailwind v4 |
| Token DTCG kehilangan lapisan, alpha, atau inset | Konsumen token, termasuk Praximorph kelak, menerima bayangan yang berbeda | Patok DTCG 2025.10, validasi skema, dan uji perjalanan pulang-pergi terhadap model bayangan Diffusora serta fixture konsumen |
| Token tanpa lapisan aktif diekspor sebagai DTCG | Berkas token tidak valid atau konsumen menebak nilai `none` | Ekspor DTCG ditahan dengan pesan yang menyebut token kosong; `none` hanya untuk CSS, CSS variables, dan Tailwind v4 |
| Membuka tautan berbagi menimpa simpanan penerima | Desain lokal penerima hilang tanpa ia mengubah apa pun | Hash valid menang untuk sesi itu, tetapi simpanan lokal hanya ditimpa setelah penerima mengubah desain |
| Halaman pusat atau Praximorph belum tersedia saat Diffusora siap | Rilis Diffusora tertahan pihak lain | Penerimaan V1 berbasis format DTCG 2025.10 siap konsumsi dan tempat tautan dari konfigurasi, bukan keberadaan keduanya |
| URL keadaan terlalu panjang atau rusak | Tautan gagal dibagikan | Gunakan skema ringkas berversi dan tangani kesalahan dengan aman |
| Nama halaman pusat atau domainnya belum diputuskan | Alamat produksi final Diffusora belum dapat ditetapkan | Bangun dan uji pada alamat pratinjau tanpa mengunci nama domain pusat; tetapkan subdomain produksi setelah domain pusat dipilih dan diperiksa, sebelum rilis publik pertama |
| Lisensi kode dan hak hasil disalahpahami | Pengguna mengira hasil bayangannya ikut terikat AGPL-3.0 | Nyatakan di alat dan repo bahwa kode berlisensi AGPL-3.0, sedangkan hasil pengguna bebas komersial tanpa atribusi |

## Di luar ruang lingkup V1

- Akun pengguna.
- Penyimpanan proyek di cloud.
- Kolaborasi dan komentar.
- Riwayat versi bersama.
- `text-shadow`.
- `filter: drop-shadow()`.
- Editor gambar atau penghapus latar.
- Pembuatan bayangan dari foto atau objek 3D.
- Pustaka preset komunitas.
- Impor design system lengkap.
- Ekspor ke semua framework CSS.
- Plugin Figma atau alat desain lain.
- API publik.
- Pembuatan design system lengkap.
- Rekomendasi bayangan berbasis AI.
- Pengujian performa otomatis pada proyek pengguna.
- Jaminan kepatuhan aksesibilitas untuk produk pengguna.

Fitur di luar ruang lingkup dapat dipertimbangkan setelah MVP terbukti berguna dan setelah keputusan produk berikutnya dibuat.

## Pertanyaan terbuka untuk Naufal

1. Apa nama dan domain halaman pusat yang akan menjadi induk subdomain Diffusora? Pertanyaan ini menghalangi penetapan alamat produksi final dan rilis publik pertama, tetapi tidak menghalangi pembangunan alat, format ekspor DTCG 2025.10, atau pengujian kriteria penerimaan pada alamat pratinjau.

Tidak ada pertanyaan produk Diffusora lain yang terbuka pada v0.3: cakupan `box-shadow`, lima level bawaan dan rentang 3–8, karakter preset, hash URL berversi, dan penyimpanan lokal otomatis sudah diputuskan pada 19 Desember 2026.

## Kriteria penerimaan

### Keputusan bersama

- [ ] Diffusora dapat dijalankan pada subdomain produk di bawah domain halaman pusat tanpa mengunci nama domain pusat di dalam kode alat; pengujian penerimaan dapat berjalan pada alamat pratinjau selama domain pusat belum diputuskan.
- [ ] Bahasa Indonesia dan Inggris tersedia sejak V1, bahasa awal mengikuti browser, dan alamat `/id/` serta `/en/` membuka alat yang sama dalam bahasa yang benar.
- [ ] Membuka Diffusora langsung menampilkan alat kerja, dengan penjelasan fungsi dan bantuan di bawah alat.
- [ ] Repo dan rilis publik menyatakan kode Diffusora berlisensi AGPL-3.0.
- [ ] Alat menyatakan hasil pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi, dengan pengecualian aset unggahan dan font pihak ketiga yang tetap mengikuti hak aslinya.
- [ ] Analitik buatan sendiri tidak memakai cookie dan hanya mencatat hitungan agregat kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- [ ] Analitik tidak mencatat isi hasil pengguna, alamat IP tersimpan, atau sidik jari browser, dan kunjungan dengan Do Not Track tidak mengirim hitungan analitik.
- [ ] DTCG JSON 2025.10 menjadi sumber utama token, sedangkan CSS variables dan Tailwind v4 dihasilkan dari model token yang sama.
- [ ] Token Diffusora siap dikonsumsi Praximorph V1 yang berbasis aturan lokal tanpa API AI, dibuktikan dengan validasi DTCG 2025.10 dan fixture konsumen — bukan dengan keberadaan Praximorph.

### Keputusan khusus Diffusora

Satu kriteria atau lebih untuk setiap keputusan khusus Naufal pada 19 Desember 2026:

1. **V1 hanya `box-shadow`.**
   - [ ] Editor, pratinjau, dan semua ekspor V1 hanya menghasilkan `box-shadow`; tidak ada kontrol atau keluaran `text-shadow` dan `filter: drop-shadow()` pada V1.
2. **Lima level bawaan, 3–8 level, nama dapat diganti.**
   - [ ] Skala awal terdiri dari tepat lima level bernama `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, dan `shadow-xl` dalam urutan itu.
   - [ ] Jumlah level dapat diubah menjadi setiap nilai dari 3 sampai 8 dan tidak dapat keluar dari rentang itu; nama bawaan mengikuti tabel jumlah level pada PRD ini.
   - [ ] Nama token setiap level dapat diganti sebelum ekspor, nama kustom bertahan saat jumlah level berubah selama posisinya masih ada, dan nama ganda terdeteksi sebelum ekspor.
3. **Preset netral bawaan, ekspresif terbatas terpisah.**
   - [ ] Keadaan awal alat adalah bayangan netral, dan kelompok preset netral tampil lebih dulu serta terbuka secara bawaan.
   - [ ] Preset ekspresif berada dalam kelompok terpisah berlabel jelas, jumlahnya terbatas, dan tidak ada preset ekspresif yang menjadi keadaan awal.
   - [ ] Preset hanya menerapkan ke mode aktif dan seluruh nilainya tetap dapat diubah setelah dipilih.
4. **Hash URL berversi sejak V1.**
   - [ ] Keadaan desain dapat dibagikan melalui hash URL berversi tanpa akun, dan membuka tautan itu memulihkan mode, bayangan tunggal, skala, cahaya, dan pratinjau yang sama.
   - [ ] Hash versi lama yang dikenal dimigrasikan dengan benar; hash rusak atau versi tidak dikenal tidak dicampur sebagian dengan simpanan lokal dan menampilkan pesan bahwa tautan tidak dapat dibaca.
5. **Simpan otomatis lokal, URL menang, reset menghapus simpanan.**
   - [ ] Perubahan desain tersimpan otomatis secara lokal dan muncul kembali saat alat dibuka tanpa hash.
   - [ ] Hash URL valid menang atas simpanan lokal untuk sesi itu, dan membuka tautan berbagi tanpa mengubah desain tidak menimpa simpanan penerima.
   - [ ] Reset yang dikonfirmasi mengembalikan keadaan awal, menghapus simpanan lokal dan hash, tidak langsung menyimpan keadaan awal, dan mengosongkan undo/redo.
   - [ ] Antarmuka menyatakan simpanan hanya ada di perangkat pengguna, bukan di cloud.

### Kerangka bersama

- [ ] Diffusora berada di dalam satu monorepo keluarga produk dengan struktur bersama dan karakter visualnya sendiri.
- [ ] Stack terpasang adalah SvelteKit 3, Svelte 5, TypeScript 6 mode strict, Vite 8, dan `adapter-static`; situs statis tanpa server aplikasi dan tanpa database, dan fungsi inti berjalan lokal di browser.
- [ ] Tema antarmuka mengikuti tema perangkat secara bawaan dan pilihan manual terang/gelap tersimpan terpisah dari state desain; mengganti tema tidak mengubah nilai bayangan atau hash.
- [ ] Manrope, JetBrains Mono, dan ikon Lucide self-hosted; tidak ada permintaan font atau ikon ke pihak ketiga saat alat dibuka.
- [ ] Deploy berjalan di Vercel sebagai satu proyek per subdomain produk, pada alamat pratinjau selama domain pusat belum diputuskan.
- [ ] Gerbang kualitas penuh lulus sebelum rilis: `check`, `lint`, pengujian, dan `build`, ditambah Pengecekan menyeluruh di browser sungguhan pada desktop, tablet 768, dan ponsel 390/360 dengan gulir seluruh halaman dan pemeriksaan ulang hasil deploy.

### Editor lapisan

- [ ] Pengguna dapat menambah lapisan sampai batas MVP.
- [ ] Pengguna dapat menduplikasi, menghapus, menonaktifkan, mengaktifkan, dan mengurutkan lapisan.
- [ ] Setiap lapisan dapat mengatur offset X, offset Y, blur, spread, inset, warna, dan opacity.
- [ ] Perubahan setiap kontrol langsung terlihat pada pratinjau.
- [ ] Lapisan nonaktif tidak tampil pada pratinjau dan tidak masuk ekspor.
- [ ] Urutan lapisan pada keluaran CSS sama dengan urutan pada editor.
- [ ] Blur negatif tidak dapat menghasilkan CSS yang tidak valid.
- [ ] Input angka dan slider selalu menunjukkan nilai yang sama.

### Arah cahaya

- [ ] Pengguna dapat mengubah sudut dan jarak cahaya.
- [ ] Offset lapisan yang terhubung berubah secara konsisten mengikuti arah cahaya.
- [ ] Lapisan terkunci tidak berubah ketika arah cahaya digeser.
- [ ] Pengguna dapat mematikan mode arah cahaya dan mengedit offset secara manual.
- [ ] Mengaktifkan kembali mode arah cahaya tidak menghapus hasil tanpa undo yang tersedia.

### Skala elevasi

- [ ] Pengguna dapat memilih jumlah level dari 3 sampai 8, dengan lima level bawaan `shadow-xs` sampai `shadow-xl`.
- [ ] Skala awal tampil berurutan dari elevasi rendah ke tinggi.
- [ ] Setiap level dapat diedit sebagai bayangan berlapis, dan mengedit satu level tidak mengubah level lain maupun bayangan tunggal.
- [ ] Berpindah antara mode tunggal dan mode skala tidak menyalin, menimpa, atau menghapus isi mode lain; ekspor mengikuti mode aktif.
- [ ] Nama token setiap level dapat diganti, nama kustom bertahan sesuai aturan perubahan jumlah level, dan nama ganda terdeteksi sebelum ekspor.
- [ ] Ketidakmonotonan skala ditandai sebagai peringatan, bukan menghalangi ekspor.

### Pratinjau

- [ ] Pengguna dapat melihat pratinjau kartu, tombol, modal, dan blok teks.
- [ ] Pengguna dapat mengganti latar terang, gelap, berwarna, dan warna khusus.
- [ ] Pengguna dapat mengganti warna permukaan pratinjau.
- [ ] Mengganti latar atau permukaan tidak mengubah nilai bayangan.
- [ ] Pratinjau memakai `box-shadow` asli yang sama dengan keluaran CSS.

### Preset

- [ ] Kelompok preset netral tampil lebih dulu dan terbuka secara bawaan; kelompok ekspresif terbatas tampil terpisah sesudahnya dengan label yang jelas.
- [ ] Pengguna dapat memilih preset bayangan dan preset skala, dan preset hanya menerapkan ke mode aktif.
- [ ] Semua nilai preset tampil di editor dan dapat diubah.
- [ ] Pengguna dapat menambah dan menghapus lapisan setelah memilih preset.
- [ ] Undo dapat mengembalikan keadaan sebelum preset diterapkan.

### Salin dan ekspor

- [ ] Pengguna dapat menyalin deklarasi `box-shadow`.
- [ ] Pengguna dapat menyalin kelas CSS dengan nama kelas yang dipilih.
- [ ] Pengguna dapat menyalin atau mengunduh CSS variables.
- [ ] Pengguna dapat menyalin atau mengunduh token DTCG JSON 2025.10 yang valid terhadap skema 2025.10, termasuk lapisan, alpha, inset, dan urutan; contoh dan keluaran token tidak kosong.
- [ ] Token tanpa lapisan aktif menahan ekspor DTCG dengan pesan yang menyebut nama tokennya, tanpa menulis string `none`, larik kosong, atau lapisan karangan.
- [ ] Pengguna dapat menyalin tema Tailwind v4 berupa variabel `--shadow-*` di dalam `@theme`.
- [ ] Isi salinan dan unduhan sama untuk format yang sama.
- [ ] Jika clipboard ditolak, pengguna tetap dapat melihat dan menyalin teks keluaran secara manual.
- [ ] Keadaan tanpa lapisan aktif menghasilkan `box-shadow: none;` pada salin CSS serta nilai `none` pada CSS variables dan Tailwind v4.

### Peringatan

- [ ] Kombinasi lapisan dan blur besar memicu peringatan performa yang menyebut penyebabnya.
- [ ] Pratinjau animasi atau hover dengan bayangan besar memberi konteks risiko paint.
- [ ] Permukaan dan latar yang terlalu mirip memicu peringatan batas komponen.
- [ ] Peringatan aksesibilitas menyarankan border atau indikator fokus yang jelas.
- [ ] Peringatan tidak mengklaim skor performa atau kepatuhan aksesibilitas tanpa pengukuran.

### Aksesibilitas dan responsif

- [ ] Alur utama dapat diselesaikan hanya dengan keyboard.
- [ ] Semua slider memiliki input angka pendamping.
- [ ] Fokus keyboard terlihat jelas pada semua kontrol interaktif.
- [ ] Pesan berhasil dan kesalahan dapat dibaca teknologi bantu.
- [ ] Alat dapat dipakai pada lebar ponsel, tablet, dan desktop tanpa gulir horizontal.
- [ ] Tombol salin dan ekspor tetap dapat ditemukan pada layar kecil.
- [ ] Preferensi pengurangan gerak dihormati.

### Privasi dan keadaan

- [ ] Fungsi inti dapat dipakai tanpa akun.
- [ ] Pembuatan dan ekspor bayangan tidak memerlukan pengiriman nilai desain ke server.
- [ ] URL keadaan yang valid memulihkan desain yang sama dan menang atas simpanan lokal untuk sesi itu.
- [ ] Membuka tautan berbagi tanpa mengubah desain tidak menimpa simpanan lokal penerima; perubahan pertama penerima menjadikan hasil perubahan itu simpanan barunya.
- [ ] URL keadaan yang rusak atau versinya tidak dikenal membuka simpanan lokal yang valid atau keadaan awal, tanpa campuran sebagian, dengan pesan kesalahan yang jelas dan tanpa menghapus simpanan.
- [ ] Tanpa hash, simpanan lokal yang valid dipulihkan; simpanan yang rusak dibuang dan alat tetap terbuka.
- [ ] Perubahan pengguna memperbarui simpanan lokal dan hash dengan `replaceState` tanpa menambah entri riwayat browser; mengganti bahasa atau tema tidak mengubah state desain.
- [ ] Bila penyimpanan lokal tidak tersedia, alat tetap berfungsi penuh dan memberi pemberitahuan tidak menghalangi.
- [ ] Reset yang dikonfirmasi menghapus simpanan lokal dan hash, tidak langsung menyimpan keadaan awal, dan mengosongkan undo/redo.
- [ ] Pengguna diberi tahu bahwa simpanan hanya ada di perangkatnya dan siapa pun yang menerima URL keadaan dapat melihat parameter desain di dalamnya.

### Integrasi

- [ ] Ekspor DTCG JSON 2025.10 Diffusora lulus validasi skema dan uji perjalanan pulang-pergi terhadap fixture konsumen tanpa kehilangan lapisan, alpha, inset, nama, atau urutan elevasi — tanpa mensyaratkan Praximorph sudah tersedia.
- [ ] Tempat tautan ke halaman pusat terisi dari konfigurasi deploy; selama domain pusat belum diputuskan tidak ada tautan mati yang ditampilkan, dan ketiadaan halaman pusat tidak menghalangi penerimaan Diffusora V1.
- [ ] Tindakan langsung menuju Praximorph bukan syarat V1; bila kelak ditambahkan setelah Praximorph tersedia, tindakan itu tidak mengubah token tanpa persetujuan pengguna.

## Milestone rilis

Milestone berikut adalah urutan gerbang kerja, bukan janji tanggal.

### Milestone 0 — Keputusan produk

- Menerapkan keputusan bersama, lima keputusan khusus Diffusora, dan kerangka bersama ke dalam rencana pembangunan. Cakupan `box-shadow`, lima level bawaan dan rentang 3–8, karakter preset, hash URL berversi, dan penyimpanan lokal otomatis sudah diputuskan pada 19 Desember 2026 dan tidak dibuka lagi di milestone ini.
- Menyiapkan kerangka bersama minimum di monorepo (stack, tema, font dan ikon self-hosted, analitik agregat, gerbang kualitas) sebagai fondasi Diffusora sebagai produk kecil pertama yang dibangun.
- Nama dan domain halaman pusat diputuskan sebelum rilis publik pertama untuk menetapkan subdomain produksi; keputusan itu tidak menghalangi pembangunan dan pengujian pada alamat pratinjau.

### Milestone 1 — Prototipe editor

- Editor satu bayangan berlapis bekerja.
- Pratinjau kartu dan latar terang, gelap, serta berwarna tersedia.
- Salin deklarasi CSS bekerja.
- Arah cahaya dan batas nilai diuji.

### Milestone 2 — Skala dan ekspor

- Pembuat skala elevasi bekerja.
- Pratinjau tombol, modal, dan blok teks tersedia.
- Preset dapat diedit.
- Ekspor DTCG JSON, CSS variables, dan Tailwind v4 bekerja dari model token yang sama.
- Nama token dan validasi ekspor selesai.

### Milestone 3 — Kualitas dan integrasi

- Peringatan performa dan aksesibilitas bekerja.
- Undo, redo, reset, hash URL berversi, simpanan lokal, dan precedence di antara ketiganya diuji, termasuk tautan rusak dan reset yang menghapus simpanan.
- Tampilan ponsel, tablet, dan desktop diperiksa.
- Operasi keyboard dan pesan teknologi bantu diperiksa.
- Tempat tautan halaman pusat dari konfigurasi deploy dan kesiapan konsumsi token DTCG JSON 2025.10 diuji terhadap skema dan fixture konsumen, tanpa mensyaratkan halaman pusat atau Praximorph sudah tersedia.

### Milestone 4 — Rilis V1

- Alat kerja dan penjelasan di bawahnya siap dibuka publik pada subdomain Diffusora dalam bahasa Indonesia dan Inggris, setelah nama dan domain halaman pusat diputuskan dan subdomain produksi ditetapkan.
- Gerbang kualitas penuh lulus: `check`, `lint`, pengujian, `build`, dan Pengecekan menyeluruh pada desktop, tablet 768, dan ponsel 390/360 di hasil deploy.
- Contoh hasil dan penjelasan fungsi sesuai dengan kemampuan sebenarnya.
- Kriteria penerimaan MVP terpenuhi.
- Lisensi kode AGPL-3.0 dan hak hasil pengguna yang bebas komersial tanpa atribusi sudah dinyatakan dengan jelas.
- Tidak ada klaim statistik, performa, aksesibilitas, domain, atau merek yang belum terbukti.

### Setelah V1

- Menilai kebutuhan `text-shadow` dan `filter: drop-shadow()` dari permintaan pengguna nyata.
- Menilai impor CSS yang sudah ada.
- Menilai integrasi warna dari Paletheia dan Gradfold.
- Menilai preset tambahan berdasarkan pemakaian dan umpan balik.
- Menetapkan target metrik setelah baseline nyata tersedia.
