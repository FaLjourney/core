# PRD Praximorph

## Informasi dokumen

| Item | Isi |
| --- | --- |
| Produk | Praximorph |
| Kategori | Design system generator untuk AI |
| Status | Disetujui Naufal pada 19 Desember 2026; disinkronisasi 20 Desember 2026 |
| Versi dokumen | 0.4 |
| Tanggal | 20 Desember 2026 (sinkronisasi v0.4) |
| Pemilik produk | Naufal |
| Cakupan rilis | V1 |
| Platform sasaran hasil | Website, mobile apps, dan game |
| Platform Praximorph | Browser |

Dokumen ini adalah PRD yang disetujui Naufal pada 19 Desember 2026 dan disinkronisasi pada 20 Desember 2026. Keputusan bersama, kerangka bersama, keputusan donasi, dan sembilan keputusan khusus Praximorph yang ditetapkan Naufal pada 19 Desember 2026 dicatat pada bagian 6 dan menjadi dasar seluruh PRD ini: MVP, fitur, ekspor, metrik, dan kriteria penerimaan mengikuti keputusan tersebut, bukan sebaliknya. Yang masih terbuka hanya yang disebut pada bagian 21.

## 1. Ringkasan

Praximorph membantu pengguna menyusun design system yang cukup jelas untuk diterapkan oleh AI agent saat membangun website, mobile app, atau game. Pengguna mengisi brief produk, memilih platform, menentukan arah visual, lalu menyesuaikan token dan aturan komponen. Praximorph menghasilkan paket spesifikasi yang dapat dibaca manusia dan mesin.

Hasil ekspor V1 tepat lima format, tidak lebih:

1. `DESIGN.md` — dokumen design system yang lengkap.
2. `tokens.json` — token terstruktur dalam format DTCG JSON versi stabil 2025.10, sumber utama token.
3. `tokens.css` — CSS variables yang dihasilkan dari token DTCG.
4. `tailwind.css` — tema Tailwind v4 yang dihasilkan dari token DTCG.
5. `AI-INSTRUCTIONS.md` — instruksi ringkas untuk AI agent, termasuk instruksi penerapan token generik untuk Godot dan Unity bila platform game dipilih.

Di luar lima format itu hanya ada berkas pendamping di dalam paket ZIP: `validation-report.md` dan contoh HTML/CSS netral pada folder `examples/` (lihat bagian 12.2). Berkas pendamping bukan format ekspor keenam dan tidak ditawarkan sebagai pilihan ekspor tersendiri; ZIP sendiri adalah wadah unduhan, bukan format. Spesifikasi komponen adalah isi `DESIGN.md`, dan contoh penerapannya adalah berkas pendamping tersebut.

Praximorph V1 menghasilkan design system dengan aturan lokal di browser, tanpa API AI. AI adalah pemakai hasil, bukan mesin yang menghasilkan design system di dalam Praximorph. Praximorph tidak membangun seluruh website, aplikasi, atau game pada V1. Produk ini menghasilkan aturan, token, komponen, contoh, dan instruksi penerapan. AI agent atau pengembang kemudian memakai hasil tersebut untuk membangun produk sasaran.

Praximorph adalah salah satu produk dalam keluarga alat desain Naufal. Semua produk setara dan terhubung melalui halaman pusat. Valchora adalah produk wallpaper yang sudah ada dan tidak termasuk ruang lingkup PRD ini. Hasil dari Paletheia, Gradfold, Glyphvox, Diffusora, Iconietta, dan Pattix dapat menjadi bahan token atau aset bagi Praximorph.

Nama Praximorph berasal dari *praxis*, praktik menerapkan, dan *morphē*, bentuk. Makna itu menjadi janji produknya: design system tidak berhenti sebagai dokumen, tetapi cukup konkret untuk diterapkan menjadi bentuk nyata oleh AI agent.

## 2. Latar belakang dan masalah

AI agent dapat membuat antarmuka dengan cepat, tetapi hasil visualnya sering berubah dari satu layar ke layar lain. Warna, jarak, radius, bayangan, tipografi, dan pola komponen dipilih ulang setiap kali agent menerima tugas baru. Hasilnya dapat terlihat generik, tidak konsisten, atau tidak berhubungan dengan subjek produk.

Masalah yang sama muncul pada tiga platform:

- Pada website, halaman pemasaran, dashboard, formulir, dan halaman kosong dapat memakai bahasa visual yang berbeda.
- Pada mobile app, ukuran sentuh, safe area, navigasi, dan state komponen sering tidak konsisten.
- Pada game, menu, HUD, inventaris, dialog, dan layar pengaturan dapat terasa berasal dari produk yang berbeda.

Dokumen design system biasa sering terlalu panjang untuk dibaca agent secara utuh, tetapi terlalu kabur jika hanya berisi daftar warna dan font. Agent membutuhkan keputusan yang eksplisit: token apa yang dipakai, kapan komponen digunakan, state apa yang wajib ada, pola apa yang dilarang, dan bagaimana aturan berubah di tiap platform.

Pengguna manusia juga menghadapi masalah lain. Menyusun design system dari awal memakan waktu, sedangkan memilih template siap pakai sering menghasilkan tampilan yang tidak khas. Pengguna membutuhkan alat yang menanyakan hal yang menentukan karakter produk, memberi hasil awal yang masuk akal, lalu membiarkan setiap keputusan diubah dan diperiksa.

Praximorph menjawab kebutuhan itu dengan mengubah brief produk menjadi sistem yang dapat ditinjau, diuji, dan diekspor.

## 3. Target pengguna

### 3.1 Pengguna manusia utama

1. **Pembuat produk mandiri** yang memakai AI agent untuk membangun website, mobile app, atau game dan ingin hasil visualnya konsisten.
2. **Desainer atau pengembang** yang membutuhkan titik awal design system tanpa menyusun seluruh token dan aturan komponen secara manual.
3. **Tim kecil** yang ingin memberi agent satu sumber aturan visual yang sama untuk beberapa platform.
4. **Pembuat game independen** yang membutuhkan aturan menu, HUD, dialog, dan komponen antarmuka yang selaras dengan dunia gamenya.

Pengguna tidak diasumsikan ahli design system. Istilah teknis harus dijelaskan dengan bahasa sederhana saat pertama kali muncul. Pengguna yang sudah berpengalaman tetap harus dapat mengubah nilai token secara langsung.

### 3.2 Pengguna mesin

AI agent adalah pembaca utama hasil ekspor. Agent harus dapat:

- menemukan keputusan penting tanpa membaca seluruh dokumen dari awal;
- membedakan token primitif, token semantik, dan token komponen;
- mengetahui komponen yang tersedia beserta state wajibnya;
- mengikuti aturan layout dan responsivitas;
- menghindari pola visual yang dilarang;
- menerapkan perbedaan web, mobile, dan game tanpa mengubah identitas inti;
- memeriksa hasil pekerjaannya terhadap daftar validasi.

Format untuk agent harus eksplisit, stabil, dan tidak bergantung pada tafsir bebas terhadap kata sifat seperti “modern”, “bersih”, atau “premium”.

### 3.3 Bukan target V1

Praximorph V1 tidak ditujukan untuk:

- perusahaan besar yang membutuhkan tata kelola design system multi-tim;
- pengguna yang membutuhkan editor desain bebas seperti alat desain vektor;
- pengguna yang ingin Praximorph menulis dan men-deploy seluruh aplikasi;
- pengguna yang membutuhkan kolaborasi real-time, komentar, dan riwayat versi bersama.

## 4. Tujuan produk

### 4.1 Tujuan V1

1. Mengubah brief produk menjadi design system awal dalam satu alur kerja di browser.
2. Menghasilkan token warna, tipografi, spacing, radius, shadow, motion, ikon, dan layout yang saling terhubung.
3. Menyediakan aturan komponen dan state yang cukup untuk kebutuhan antarmuka umum.
4. Menyesuaikan sistem inti untuk website, mobile app, dan game.
5. Menghasilkan ekspor yang dapat langsung diberikan kepada AI agent atau dipakai pengembang.
6. Membantu pengguna menghindari tampilan generik dengan mengaitkan keputusan visual pada subjek, material, audiens, dan tugas utama produk.
7. Memvalidasi kontras, kelengkapan token, referensi token, target sentuh, dan konsistensi dasar sebelum ekspor.
8. Menjaga seluruh fitur V1 tetap gratis, tanpa akun, dan lokal di browser, dengan generasi berbasis aturan lokal dan tanpa API AI. Dukungan pengembangan hanya melalui donasi sukarela yang tidak membuka atau membatasi fitur.

### 4.2 Ukuran keberhasilan kualitatif

V1 dianggap berguna apabila pengguna dapat menyelesaikan brief, memahami alasan di balik sistem yang dihasilkan, mengubah keputusan yang tidak disukai, lalu mengekspor paket yang dapat diterapkan agent tanpa harus menjelaskan ulang seluruh arah visual di setiap tugas.

## 5. Non-tujuan

Praximorph V1 tidak akan:

- membangun, mengompilasi, atau men-deploy website, mobile app, atau game;
- menghasilkan seluruh kode aplikasi dari brief;
- menjadi editor gambar, editor ikon, atau editor font;
- menggantikan Paletheia, Gradfold, Glyphvox, Diffusora, atau Iconietta;
- menyediakan akun, sinkronisasi cloud, atau ruang kerja tim;
- menjual langganan, paket Pro, atau kunci lisensi pada V1;
- menjalankan model AI di server atau menghubungkan API AI milik pengguna pada V1;
- menjanjikan bahwa hasil visual pasti bagus hanya karena tokennya konsisten;
- menghasilkan aset gambar, ilustrasi, model 3D, atau audio;
- mengelola komponen produksi dalam repositori pengguna.

Batas ini penting. Nilai Praximorph terletak pada kualitas keputusan dan kejelasan instruksinya, bukan pada jumlah kode yang dihasilkan.

## 6. Keputusan yang sudah ditetapkan

Keputusan bersama berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Praximorph sebagai bagian dari keluarga produknya:

1. **Alamat produk.** Semua produk berada di bawah satu domain halaman pusat dengan subdomain untuk tiap produk. Praximorph memakai subdomainnya sendiri pada domain tersebut. Nama dan domain halaman pusat belum diputuskan.
2. **Bahasa.** Antarmuka tersedia dalam Bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, alamat memakai `/id/` dan `/en/`, dan pengguna dapat mengganti bahasa.
3. **Bentuk halaman.** Praximorph mempunyai halaman produk dan halaman kerja yang terpisah. Halaman produk menjelaskan fungsi dan contoh hasil; halaman kerja adalah tempat brief, editor, validasi, dan ekspor.
4. **Lisensi kode.** Kode Praximorph memakai lisensi AGPL-3.0.
5. **Hak hasil pengguna.** Design system dan hasil lain yang dibuat pengguna bebas dipakai, termasuk untuk keperluan komersial, tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
6. **Analitik.** Analitik hanya berupa hitungan agregat tanpa cookie: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Brief dan hasil pengguna, alamat IP tersimpan, serta sidik jari browser tidak dikumpulkan. Sinyal Do Not Track dihormati.
7. **Format token.** DTCG JSON versi stabil 2025.10 dipatok untuk semua produk dan menjadi sumber utama token. CSS variables dan tema Tailwind v4 dihasilkan dari token DTCG tersebut.
8. **Cara generasi V1.** Praximorph V1 menghasilkan design system dengan aturan lokal saja, tanpa API AI. AI adalah pemakai hasil untuk membangun website, mobile app, dan game. API AI milik pengguna hanya menjadi kemungkinan setelah V1, bukan bagian dari ruang lingkup V1.
9. **Kerangka bersama.** Satu monorepo untuk semua produk; stack SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static, tanpa server dan database; struktur seragam dengan karakter tiap produk sendiri; tema terang dan gelap mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan; font antarmuka Manrope, mono JetBrains Mono, dan ikon Lucide, semuanya self-hosted; deploy di Vercel dengan satu proyek per subdomain dari monorepo yang sama; analitik hitungan agregat buatan sendiri tanpa layanan pihak ketiga; gerbang kualitas penuh sebelum tiap rilis (check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel). Rinciannya pada bagian 16.

### Keputusan donasi

Praximorph V1 gratis penuh dan menyediakan donasi sukarela. Semua fitur yang termasuk ruang lingkup V1 dapat dipakai tanpa membayar, tanpa akun, dan tanpa kunci lisensi. Tautan donasi hanya menjadi jalan bagi pengguna yang ingin mendukung pengembangan; Praximorph tidak memeriksa status donasi dan tidak memberi fitur tambahan kepada pendonor. Langganan, paket Pro, dan kunci lisensi yang kedaluwarsa atau berganti secara berkala tidak termasuk V1. Model berbayar hanya dibahas lagi bila Praximorph kelak mempunyai biaya berjalan yang nyata, misalnya API AI, sinkronisasi cloud, atau kerja tim. Jalur donasi yang dipilih adalah Trakteer untuk pendukung Indonesia dan Ko-fi untuk pendukung internasional. Tombol dukungan membuka pilihan kedua jalur itu. Akun donasi Trakteer dan Ko-fi belum dibuat; pembuatan akun dan tautan resminya tetap pertanyaan terbuka yang harus selesai sebelum rilis (bagian 21), dan PRD ini tidak mengarang tautannya.

### Sembilan keputusan khusus Praximorph

Sembilan keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan masuk utuh ke V1:

1. **Lima format ekspor saja.** Ekspor design system tepat lima format: `DESIGN.md`, DTCG JSON (`tokens.json`), CSS variables (`tokens.css`), tema Tailwind v4 (`tailwind.css`), dan instruksi AI (`AI-INSTRUCTIONS.md`). Berkas pendamping dan ZIP didefinisikan tidak ambigu pada bagian 12.2 dan tidak menambah format keenam.
2. **Spesifikasi komponen plus contoh HTML/CSS netral.** Komponen diekspor sebagai spesifikasi tertulis di `DESIGN.md` disertai contoh HTML/CSS netral (vanilla, memakai CSS variables hasil ekspor), bukan pustaka komponen untuk framework tertentu.
3. **Game menu/HUD umum yang mendalam, tanpa genre.** Aturan antarmuka game mencakup menu dan HUD secara mendalam untuk kebutuhan umum game, tanpa modul khusus genre tertentu.
4. **Instruksi Godot dan Unity dengan token generik.** `AI-INSTRUCTIONS.md` dan `DESIGN.md` memuat instruksi penerapan token generik untuk Godot dan Unity; ini instruksi tertulis, bukan plugin mesin game dan bukan format ekspor tambahan.
5. **Impor bahan produk saudara lewat tiga jalur.** Bahan dari produk saudara dapat diimpor melalui berkas, clipboard (tempel), dan tautan berparameter yang disetujui pengguna; ketiganya masuk V1.
6. **Draf tersimpan otomatis secara lokal.** Draf disimpan otomatis di browser pengguna, dapat dipulihkan, dan dapat dihapus pengguna; draf tidak dikirim ke server.
7. **Contoh mengikuti jenis produk pengguna.** Contoh penerapan memakai jenis produk, subjek, dan tugas utama dari brief pengguna, bukan konten contoh generik yang sama untuk semua produk.
8. **Anti-generik: peringatan beralasan plus larangan pola tertentu yang teruji.** Validasi anti-generik memberi peringatan yang menyebut alasan dan bukti pada sistem yang dihasilkan, dan pola tertentu dilarang dalam hasil generasi serta instruksi AI dengan aturan yang dapat diuji (bagian 13.6).
9. **Varian sebanding dari satu brief.** Dari satu brief yang sama, Praximorph menawarkan varian arah visual yang sebanding (brief, konten contoh, dan set komponen pratinjau yang sama) dan berbeda lebih dari sekadar warna aksen (bagian 10.2).

## 7. Prinsip produk

### 7.1 Bentuk lahir dari subjek

Arah visual harus berangkat dari subjek produk, materialnya, artefaknya, audiensnya, dan tugas utamanya. Praximorph tidak boleh hanya mengganti warna pada satu kostum visual yang sama untuk semua produk.

Contohnya, aplikasi arsip foto, permainan strategi luar angkasa, dan layanan perawatan tanaman tidak cukup dibedakan oleh warna aksen. Perbedaan harus muncul pada tipografi, kepadatan layout, bentuk komponen, ikon, gerak, suara copy, dan contoh penerapannya.

### 7.2 Keputusan harus dapat diterapkan

Setiap aturan penting harus mempunyai nilai, batas, atau contoh. Kata seperti “lapang”, “tegas”, dan “hangat” boleh dipakai sebagai arah, tetapi harus diterjemahkan menjadi token dan aturan yang dapat diperiksa.

### 7.3 Satu identitas, adaptasi platform yang jelas

Web, mobile, dan game berbagi token inti yang sama. Perbedaan platform dinyatakan sebagai override yang eksplisit, bukan sistem terpisah yang tidak berhubungan.

### 7.4 Manusia tetap memegang keputusan

Hasil generasi adalah titik awal. Pengguna dapat mengunci keputusan yang disukai, mengubah token, mengganti arah, dan melihat dampak perubahan sebelum ekspor.

### 7.5 Jujur tentang batas hasil

Praximorph tidak boleh mengklaim sistemnya “sempurna”, “kelas dunia”, atau “siap produksi” tanpa bukti. Peringatan validasi harus menyebut masalah yang ditemukan dan cara memperbaikinya.

### 7.6 Tenang dan tidak berisik

Antarmuka Praximorph harus memprioritaskan brief, pratinjau, dan keputusan yang sedang diubah. Dekorasi tidak boleh bersaing dengan contoh design system yang sedang dinilai pengguna.

### 7.7 Lokal dan tanpa akun

Sesuai keputusan bersama, generasi V1 berjalan dengan aturan lokal di browser dan brief serta hasil pengguna tidak dikirim ke server. Pengguna dapat memakai alat tanpa membuat akun dan tanpa menyerahkan data produknya. Analitik agregat tanpa cookie tidak boleh membawa brief atau hasil pengguna.

## 8. User story

### 8.1 Menyusun sistem dari brief

Sebagai pembuat produk, saya ingin menjawab pertanyaan tentang produk, audiens, platform, dan karakter visual agar Praximorph menghasilkan design system awal yang relevan.

Kriteria utama:

- Brief dapat diisi bertahap.
- Pertanyaan yang belum dijawab ditandai dengan jelas.
- Pengguna dapat kembali dan mengubah jawaban.
- Hasil awal menunjukkan hubungan antara jawaban brief dan keputusan visual.

### 8.2 Meninjau dan mengubah token

Sebagai pengguna, saya ingin mengubah warna, font, spacing, radius, shadow, dan motion agar sistem sesuai dengan selera dan kebutuhan produk saya.

Kriteria utama:

- Perubahan token langsung terlihat pada pratinjau.
- Token yang dikunci tidak berubah saat arah visual digenerasi ulang.
- Pengguna dapat membatalkan perubahan terakhir.
- Nilai yang tidak valid tidak dapat diekspor tanpa peringatan.

### 8.3 Menyesuaikan platform

Sebagai pembuat produk lintas platform, saya ingin satu identitas visual yang sama dengan aturan khusus untuk web, mobile, dan game.

Kriteria utama:

- Platform dapat dipilih satu atau lebih.
- Token inti dibagikan ke semua platform.
- Override platform terlihat dan dapat diubah.
- Ekspor memisahkan aturan bersama dan aturan khusus platform.

### 8.4 Memberi instruksi kepada AI agent

Sebagai pengguna AI agent, saya ingin mengekspor instruksi ringkas dan dokumen lengkap agar agent menerapkan sistem secara konsisten.

Kriteria utama:

- Instruksi ringkas menyebut token dan komponen yang wajib dipakai.
- Dokumen lengkap menjelaskan alasan, pengecualian, dan larangan.
- Agent dapat memeriksa pekerjaannya dengan daftar validasi.
- Nama token stabil dan tidak berubah tanpa alasan.

### 8.5 Memakai hasil produk saudara

Sebagai pengguna keluarga produk Naufal, saya ingin memakai palet, gradien, pasangan font, shadow, atau ikon dari produk saudara agar tidak memasukkan ulang nilai yang sama.

Kriteria utama:

- Pengguna dapat mengimpor hasil dari produk saudara melalui berkas, clipboard (tempel), atau tautan berparameter yang disetujuinya; ketiga jalur tersedia di V1.
- Sumber nilai dan jalur impornya ditampilkan.
- Nilai impor tetap dapat diubah di Praximorph.
- Praximorph tidak mengklaim nilai impor sebagai hasil generasinya sendiri.

### 8.6 Memeriksa aksesibilitas

Sebagai pembuat produk, saya ingin mengetahui pasangan warna yang gagal kontras dan target sentuh yang terlalu kecil sebelum sistem diberikan kepada agent.

Kriteria utama:

- Kegagalan kontras ditampilkan pada pasangan warna yang relevan.
- Peringatan membedakan masalah wajib perbaiki dan saran.
- Pengguna dapat memilih warna pengganti dari token yang ada.
- Hasil validasi ikut dicatat dalam ekspor.

## 9. Ruang lingkup MVP

### 9.1 Termasuk dalam MVP

MVP Praximorph mencakup:

1. Halaman produk yang menjelaskan fungsi, contoh hasil, dan tautan ke alat kerja.
2. Alur brief terstruktur untuk satu produk.
3. Pemilihan platform web, mobile, game, atau kombinasinya.
4. Pilihan arah visual berdasarkan subjek dan material produk.
5. Generasi token inti:
   - warna;
   - tipografi;
   - spacing;
   - radius;
   - border;
   - shadow dan elevasi;
   - motion;
   - ikon;
   - layout dan breakpoint.
6. Editor token dengan pratinjau langsung.
7. Aturan komponen dasar dan state.
8. Aturan layout untuk tiap platform.
9. Suara copy dan contoh teks antarmuka.
10. Daftar pola yang dianjurkan dan dilarang.
11. Contoh penerapan pada komponen dan layar contoh yang mengikuti jenis produk pengguna, berupa pratinjau di alat dan contoh HTML/CSS netral sebagai berkas pendamping paket ZIP.
12. Validasi kontras, kelengkapan, referensi, dan aturan platform.
13. Ekspor tepat lima format: `DESIGN.md`, DTCG JSON 2025.10, CSS variables, tema Tailwind v4, dan instruksi AI (termasuk instruksi token generik Godot dan Unity untuk platform game), dengan berkas pendamping dan ZIP sesuai definisi bagian 12.2.
14. Impor bahan produk saudara melalui berkas, clipboard, dan tautan berparameter yang disetujui pengguna, termasuk berkas JSON token.
15. Penyimpanan draf otomatis secara lokal di browser, dengan pemulihan dan penghapusan oleh pengguna.
16. Antarmuka Bahasa Indonesia dan Inggris sejak V1, dengan alamat `/id/` dan `/en/` serta bahasa awal mengikuti browser.
17. Halaman produk dan halaman kerja terpisah di subdomain Praximorph pada domain halaman pusat.
18. Analitik agregat tanpa cookie sesuai batas privasi pada bagian 15.
19. Tautan ke halaman pusat dan produk saudara.
20. Varian arah visual yang sebanding dari satu brief, berbeda lebih dari sekadar warna aksen.
21. Spesifikasi komponen di `DESIGN.md` beserta contoh HTML/CSS netral, bukan pustaka komponen framework.
22. Aturan menu dan HUD game umum yang mendalam tanpa modul genre, beserta instruksi penerapan token generik untuk Godot dan Unity.
23. Validasi anti-generik berupa peringatan beralasan dan larangan pola tertentu yang teruji.
24. Donasi sukarela Trakteer dan Ko-fi yang tidak membuka fitur, tanpa langganan, paket Pro, atau kunci lisensi.

### 9.2 Batas MVP

MVP hanya menangani satu design system dalam satu sesi kerja. Pengguna dapat mengunduh hasil dan memulai sistem baru, tetapi tidak mengelola perpustakaan design system di cloud.

Komponen MVP adalah spesifikasi tertulis di `DESIGN.md`, pratinjau di alat, dan contoh HTML/CSS netral sebagai berkas pendamping paket ZIP — bukan pustaka komponen produksi untuk framework apa pun. Ekspor kode dibatasi pada token, tema, dan contoh netral tersebut. Aturan game bersifat umum untuk menu dan HUD tanpa modul genre, dan instruksi Godot serta Unity adalah instruksi penerapan token generik, bukan plugin atau ekspor kode mesin game.

## 10. Fitur rinci

### 10.1 Brief produk

Brief adalah sumber keputusan visual. Formulir brief harus menanyakan:

- nama produk;
- jenis produk;
- subjek utama;
- masalah yang diselesaikan;
- audiens utama;
- tugas terpenting pengguna;
- platform sasaran;
- material atau artefak yang dekat dengan subjek;
- suasana yang diinginkan;
- suasana yang harus dihindari;
- tingkat kepadatan informasi;
- kebutuhan aksesibilitas khusus;
- merek, warna, font, atau aset yang sudah dimiliki;
- bahasa produk sasaran;
- batasan teknis yang diketahui.

Pertanyaan harus dikelompokkan agar tidak terasa seperti formulir panjang tanpa konteks. Setiap kelompok menjelaskan mengapa jawaban tersebut memengaruhi design system.

Pengguna dapat:

- mengisi brief dari awal;
- menempel brief teks yang sudah ada lalu memetakannya ke kolom terstruktur;
- memakai contoh brief untuk melihat cara kerja alat;
- melewati pertanyaan opsional;
- mengubah jawaban setelah hasil dihasilkan.

V1 tidak memahami teks bebas dengan model AI dan tidak memakai API AI. Jika pengguna menempel brief, Praximorph hanya dapat membantu memisahkan teks ke kolom dengan aturan lokal, dan pengguna tetap memeriksa hasil pemetaan.

### 10.2 Arah visual

Setelah brief diisi, Praximorph menawarkan beberapa arah visual yang berbeda secara nyata. Perbedaan arah tidak boleh hanya berupa warna aksen.

Setiap arah harus menunjukkan:

- gagasan visual dalam satu kalimat;
- hubungan gagasan dengan subjek produk;
- contoh warna dan tipografi;
- kepadatan layout;
- karakter bentuk dan radius;
- karakter shadow;
- karakter ikon;
- karakter motion;
- contoh komponen;
- pola yang dihindari.

Varian-varian itu sebanding: semuanya dihasilkan dari brief yang sama, ditampilkan dengan konten contoh yang sama dan set komponen pratinjau yang sama, berdampingan atau bergantian pada tempat yang sama, sehingga perbedaan yang dinilai pengguna adalah keputusan visualnya, bukan perbedaan isi contoh. Varian harus berbeda lebih dari sekadar warna aksen: minimal tiga dimensi non-warna harus berbeda nyata antarvarian, dipilih dari tipografi, kepadatan dan layout, karakter bentuk dan radius, karakter shadow dan elevasi, karakter ikon, dan karakter motion; struktur warna (peran dan proporsi warna, bukan hanya nilai aksen) juga harus berbeda. Dua varian yang hanya berbeda nilai warna aksen adalah kegagalan generasi dan harus digenerasi ulang oleh aturan lokal, bukan ditampilkan sebagai pilihan.

Pengguna memilih satu varian sebagai dasar. Varian lain tetap dapat dilihat untuk perbandingan sebelum keputusan dikunci, dan berpindah varian sebelum dikunci tidak menghapus jawaban brief atau token yang dikunci pengguna.

Praximorph harus menghindari kostum generik yang dipakai tanpa alasan, misalnya:

- gradien ungu-biru sebagai penanda “AI” tanpa hubungan dengan subjek;
- kartu identik untuk semua jenis informasi;
- kapsul dekoratif pada setiap label;
- bayangan keras dan border tebal untuk semua produk;
- tipografi yang sama untuk semua karakter merek;
- ikon generik yang tidak membantu pengenalan tugas;
- copy pemasaran yang melebih-lebihkan kemampuan produk.

Larangan ini bukan larangan mutlak terhadap satu gaya. Gaya tersebut boleh dipakai jika brief dan subjek memang membutuhkannya, dan alasannya dicatat.

### 10.3 Token warna

Token warna dibagi menjadi tiga lapisan:

1. **Token primitif**: nilai warna dasar, misalnya skala netral dan warna merek.
2. **Token semantik**: peran warna, misalnya latar, permukaan, teks utama, teks sekunder, aksen, sukses, peringatan, dan bahaya.
3. **Token komponen**: nilai khusus komponen bila berbeda dari token semantik.

Fitur warna mencakup:

- mode terang dan gelap;
- warna merek utama dan pendukung;
- skala netral;
- warna status;
- warna data atau kategori bila dibutuhkan;
- pasangan teks dan latar yang diizinkan;
- aturan penggunaan gradien;
- peringatan kontras;
- impor palet dari Paletheia;
- impor gradien dari Gradfold.

Setiap warna semantik harus mempunyai peran yang jelas. Praximorph tidak boleh menghasilkan banyak warna yang terlihat berbeda tetapi tidak mempunyai kegunaan.

### 10.4 Token tipografi

Token tipografi mencakup:

- font tampilan;
- font antarmuka;
- font mono bila dibutuhkan;
- skala ukuran;
- berat font;
- tinggi baris;
- jarak huruf;
- aturan judul, isi, label, keterangan, dan angka;
- batas panjang baris;
- aturan pemotongan teks;
- fallback font.

Pengguna dapat memakai pasangan font dari Glyphvox. Hasil Praximorph bebas dipakai komersial tanpa atribusi, tetapi font pihak ketiga tetap mengikuti lisensi aslinya. Praximorph harus menampilkan pengingat lisensi dan cara pemuatan font sebelum font dipakai dalam produk sasaran.

Untuk game, tipografi juga mencakup keterbacaan HUD, angka sumber daya, dialog, dan teks pada jarak pandang yang berbeda.

### 10.5 Spacing, radius, dan border

Token spacing memakai skala yang konsisten. Pengguna dapat memilih kepadatan ringkas, normal, atau lapang, lalu mengubah nilai dasar bila diperlukan.

Token bentuk mencakup:

- radius kecil, sedang, besar, dan penuh bila relevan;
- ketebalan border;
- warna border semantik;
- aturan pemisah;
- aturan fokus yang terlihat;
- perbedaan bentuk untuk elemen interaktif dan noninteraktif.

Radius penuh tidak boleh menjadi jawaban untuk semua elemen. Bentuk harus mengikuti karakter produk dan fungsi elemen.

### 10.6 Shadow dan elevasi

Token shadow mencakup tingkat elevasi untuk permukaan, menu, dialog, dan elemen melayang. Pengguna dapat mengimpor arah shadow dari Diffusora.

Aturan shadow harus menjelaskan:

- kapan shadow dipakai;
- kapan border lebih tepat daripada shadow;
- perbedaan mode terang dan gelap;
- shadow untuk elemen interaktif;
- larangan memakai shadow sebagai dekorasi tanpa fungsi.

### 10.7 Motion

Token motion mencakup:

- durasi cepat, normal, dan lambat;
- kurva easing;
- jarak gerak;
- aturan masuk dan keluar;
- umpan balik tekan, hover, dan fokus;
- transisi halaman atau panel;
- animasi pemuatan;
- aturan reduced motion.

Motion harus membantu pengguna memahami perubahan. Animasi yang hanya menjadi dekorasi harus dapat dimatikan dan tidak boleh menghalangi tugas utama.

Untuk game, motion antarmuka harus dibedakan dari animasi gameplay. Praximorph V1 hanya mengatur motion antarmuka, bukan animasi karakter atau dunia game.

### 10.8 Ikon

Aturan ikon mencakup:

- gaya garis atau isi;
- ketebalan garis;
- ukuran dasar;
- grid dan padding;
- radius sudut ikon;
- warna dan state;
- jarak ikon dengan label;
- aturan ikon tanpa label;
- kebutuhan teks alternatif atau label aksesibilitas.

Pengguna dapat memakai hasil Iconietta sebagai bahan ikon atau favicon. Praximorph tidak menggambar ikon baru pada V1, tetapi menentukan aturan agar ikon yang dipilih agent tetap konsisten.

### 10.9 Layout

Aturan layout mencakup:

- lebar kontainer;
- jumlah kolom;
- gutter dan margin;
- breakpoint;
- kepadatan informasi;
- urutan prioritas konten;
- aturan sidebar, panel, dan area kerja;
- aturan tabel dan daftar panjang;
- aturan formulir;
- aturan halaman kosong, pemuatan, dan kesalahan.

Untuk mobile, aturan tambahan mencakup safe area, navigasi bawah atau atas, target sentuh, dan perilaku keyboard.

Untuk game, aturan tambahan mencakup area HUD, skala antarmuka, jarak dari tepi layar, fokus kontroler, dan keterbacaan saat latar berubah.

### 10.10 Komponen dan state

Komponen dasar MVP:

- tombol utama, sekunder, teks, dan bahaya;
- tautan;
- input teks;
- textarea;
- select;
- checkbox;
- radio;
- switch;
- slider bila relevan;
- kartu;
- daftar;
- tab;
- navigasi utama;
- breadcrumb bila relevan;
- dialog;
- bottom sheet untuk mobile;
- menu;
- tooltip;
- toast atau pemberitahuan;
- badge dan label status;
- tabel;
- pagination atau pemuatan lanjutan;
- keadaan kosong;
- keadaan memuat;
- keadaan kesalahan;
- keadaan berhasil.

Komponen khusus game pada MVP:

- bilah kesehatan atau sumber daya;
- slot inventaris;
- panel dialog;
- menu jeda;
- tombol aksi;
- indikator tujuan;
- panel statistik;
- notifikasi pencapaian atau perolehan item.

Setiap komponen harus mempunyai:

- tujuan;
- anatomi;
- varian;
- ukuran;
- state default, hover, fokus, aktif, terpilih, nonaktif, memuat, dan kesalahan bila relevan;
- aturan label;
- aturan ikon;
- perilaku responsif;
- contoh penggunaan yang benar;
- contoh penggunaan yang salah.

Tidak semua komponen harus tampil pada semua platform. Praximorph menandai komponen sebagai bersama, khusus web, khusus mobile, atau khusus game.

#### Spesifikasi komponen dan contoh HTML/CSS netral

Spesifikasi setiap komponen ditulis di `DESIGN.md` (tujuan, anatomi, varian, ukuran, state, aturan label dan ikon, perilaku responsif, contoh benar dan salah). Penerapannya ditunjukkan oleh contoh HTML/CSS netral: HTML semantik dan CSS vanilla yang memakai CSS variables dari `tokens.css` hasil ekspor yang sama, tanpa framework, tanpa pustaka komponen, tanpa CDN, dan tanpa JavaScript framework. Contoh itu adalah berkas pendamping di folder `examples/` paket ZIP (bagian 12.2), bukan format ekspor keenam dan bukan pustaka komponen produksi; tujuannya membuktikan token dan state bekerja, dan menjadi rujukan netral yang dapat diterjemahkan agent ke framework apa pun. Nama kelas contoh bersifat deskriptif dan tidak menjanjikan API komponen.

#### Menu dan HUD game umum yang mendalam, tanpa genre

Bila platform game dipilih, aturan antarmuka game mencakup secara mendalam kebutuhan umum berikut, tanpa mengasumsikan atau menyediakan modul genre tertentu (bukan khusus FPS, RPG, strategi, atau genre lain):

- **Menu utama dan menu jeda**: susunan pilihan, fokus awal, navigasi keyboard, kontroler, dan sentuh, keadaan terpilih dan nonaktif, serta jalan kembali yang selalu terlihat.
- **Pengaturan**: kelompok pengaturan tampilan, audio, dan kontrol; kontrol slider, pilihan, dan sakelar; pratinjau perubahan; dan pemulihan nilai bawaan.
- **HUD**: bilah kesehatan dan sumber daya, indikator tujuan, hotbar atau slot cepat, cooldown atau keadaan siap pakai, notifikasi perolehan dan pencapaian, dan penanda yang tidak hanya dibedakan oleh warna.
- **Inventaris dan panel statistik**: grid slot, keadaan terpilih dan terkunci, panel rincian, penyortiran dan penyaringan bila relevan, serta kepadatan yang tetap terbaca.
- **Dialog dan subtitle**: panel dialog, nama pembicara, pilihan jawaban, ukuran teks subtitle, latar peredam di belakang teks, dan kecepatan tampil yang dapat diatur.
- **Keadaan permainan**: memuat, jeda, gagal atau kalah, berhasil, dan konfirmasi keluar, masing-masing dengan fokus awal dan tindakan utama yang jelas.
- **Keterbacaan di atas dunia game**: lapisan peredam atau bayangan teks agar HUD terbaca di atas latar terang maupun gelap, area aman dari tepi layar, skala antarmuka yang dapat disesuaikan pengguna, ukuran teks minimum, dan dukungan buta warna untuk penanda penting.
- **Fokus dan masukan**: fokus kontroler dan keyboard yang selalu terlihat, urutan fokus yang masuk akal, target sentuh untuk permainan layar sentuh, dan tidak ada tindakan penting yang hanya dapat dicapai dengan hover.

Aturan genre-spesifik, animasi gameplay, dan plugin mesin game berada di luar V1; yang diatur Praximorph adalah bahasa visual dan perilaku antarmuka umumnya.

### 10.11 Suara copy

Praximorph menghasilkan aturan copy berdasarkan brief:

- nada bahasa;
- tingkat formalitas;
- panjang kalimat;
- cara menyebut pengguna;
- istilah yang dipakai secara konsisten;
- istilah yang dilarang;
- gaya judul;
- gaya tombol;
- pesan kesalahan;
- keadaan kosong;
- konfirmasi tindakan berbahaya;
- contoh copy yang sesuai dan tidak sesuai.

Copy harus jujur dan spesifik. Praximorph tidak boleh menghasilkan klaim kemampuan yang tidak disebut dalam brief.

### 10.12 Contoh penerapan

Pengguna harus dapat melihat sistem bekerja sebelum mengekspor. Contoh penerapan minimal mencakup:

- galeri komponen;
- satu layar web contoh;
- satu layar mobile contoh bila platform mobile dipilih;
- satu layar menu atau HUD game contoh bila platform game dipilih;
- contoh mode terang dan gelap;
- contoh keadaan kosong, memuat, dan kesalahan;
- contoh copy yang mengikuti aturan suara.

Contoh penerapan mengikuti jenis produk pengguna: nama, subjek, tugas utama, label, dan isi contoh diturunkan dari brief, sehingga aplikasi arsip foto, layanan perawatan tanaman, dashboard keuangan, dan game strategi luar angkasa masing-masing melihat contoh dengan konten dan tugas produknya sendiri, bukan satu konten generik yang sama dengan warna berbeda. Jenis produk menentukan layar contoh yang ditampilkan (misalnya halaman pemasaran dan formulir untuk website layanan, daftar dan rincian untuk aplikasi mobile, menu dan HUD untuk game) dan suara copy pada contoh mengikuti aturan copy hasil generasi. Bila brief belum cukup spesifik untuk menurunkan isi contoh, Praximorph memakai isi penanda yang diberi label jelas sebagai contoh dan memberi peringatan risiko generik, bukan mengarang data produk pengguna.

Contoh penerapan memakai konten contoh yang diberi label jelas. Contoh tersebut bukan hasil akhir produk pengguna dan tidak boleh menyamar sebagai data nyata.

### 10.13 Editor dan penguncian keputusan

Pengguna dapat mengubah token melalui editor terstruktur. Setiap perubahan menunjukkan:

- nilai sebelum dan sesudah;
- komponen yang terdampak;
- peringatan validasi baru;
- platform yang terdampak.

Pengguna dapat mengunci token atau kelompok keputusan. Generasi ulang tidak boleh mengubah bagian yang dikunci tanpa persetujuan.

Draf tersimpan otomatis secara lokal: setiap perubahan brief, pilihan varian, dan token disimpan ke penyimpanan lokal browser tanpa tindakan simpan manual, pengguna diberi tahu bahwa draf tersimpan di perangkatnya, dan draf dipulihkan saat halaman kerja dibuka kembali. Penyimpanan otomatis tidak mengirim brief atau hasil ke server. Pengguna dapat menghapus draf beserta data lokalnya kapan pun; penghapusan meminta konfirmasi dan tidak dapat dibatalkan. Bila penyimpanan lokal tidak tersedia atau penuh, Praximorph memberi tahu pengguna bahwa draf tidak tersimpan dan menawarkan unduhan berkas proyek sebagai jalan keluar, bukan berpura-pura tersimpan.

Praximorph menyediakan:

- urungkan dan ulangi;
- kembali ke arah visual awal;
- duplikasi draf lokal;
- hapus draf;
- simpan dan muat berkas proyek Praximorph.

Berkas proyek adalah berkas JSON berversi untuk memindahkan atau mencadangkan draf; berkas ini bukan format ekspor design system dan tidak termasuk lima format ekspor. Draf lama dari versi skema sebelumnya dimigrasi bila memungkinkan atau ditolak dengan pesan yang jelas tanpa merusak draf aktif.


## 11. Alur pengalaman pengguna

### 11.1 Masuk ke produk

Halaman produk menjelaskan Praximorph dalam bahasa sederhana, menunjukkan contoh paket hasil, dan menyediakan tombol untuk mulai membuat design system. Pengguna tidak diminta membuat akun sebelum mencoba alat.

Halaman produk harus membedakan tiga hal:

1. Praximorph menghasilkan spesifikasi design system.
2. AI agent atau pengembang menerapkan spesifikasi tersebut.
3. Praximorph tidak membangun seluruh aplikasi atau game pada V1.

### 11.2 Mengisi brief

Alur brief dibagi menjadi kelompok pendek:

1. Produk dan audiens.
2. Platform sasaran.
3. Subjek, material, dan suasana.
4. Batasan yang sudah dimiliki.
5. Tinjauan brief.

Pengguna dapat bergerak maju dan mundur tanpa kehilangan jawaban. Kolom wajib ditandai. Contoh jawaban diberikan tanpa memaksa pengguna meniru contoh tersebut.

### 11.3 Memilih arah visual

Praximorph menampilkan beberapa arah visual beserta alasan dan contoh komponen. Pengguna memilih satu arah, membandingkan arah lain, lalu melanjutkan ke editor.

Jika brief terlalu umum, Praximorph harus mengatakan bahwa arah visual berisiko generik dan meminta detail subjek yang lebih spesifik. Alat tidak boleh menutupi brief yang lemah dengan dekorasi.

### 11.4 Menyesuaikan sistem

Editor dibagi berdasarkan kelompok keputusan:

- warna;
- tipografi;
- spacing dan bentuk;
- shadow;
- motion;
- ikon;
- layout;
- komponen;
- copy;
- platform.

Pratinjau selalu terlihat atau mudah diakses. Pada layar kecil, editor dan pratinjau bergantian melalui tab yang jelas, bukan ditumpuk hingga sulit dibaca.

### 11.5 Memeriksa validasi

Sebelum ekspor, pengguna melihat ringkasan validasi:

- masalah yang harus diperbaiki;
- peringatan yang boleh diterima;
- keputusan yang belum lengkap;
- platform yang belum diperiksa;
- ekspor yang siap dibuat.

Pengguna dapat membuka masalah dan langsung menuju token atau komponen terkait.

### 11.6 Mengekspor

Pengguna memilih format ekspor dan mengunduh berkas. Praximorph menjelaskan kegunaan setiap format sebelum unduhan dimulai.

Setelah ekspor, pengguna dapat kembali mengedit. Ekspor baru tidak menghapus draf yang sedang dikerjakan.

## 12. Input, output, dan ekspor

### 12.1 Input

Praximorph menerima input berikut:

- jawaban brief terstruktur;
- brief teks yang ditempel pengguna;
- pilihan platform;
- pilihan arah visual;
- perubahan token manual;
- berkas JSON token;
- nilai warna, gradien, font, shadow, atau ikon dari produk saudara, yang masuk melalui tiga jalur V1: berkas yang diunggah pengguna, clipboard (tempel nilai atau JSON), dan tautan berparameter dari produk saudara yang dibuka atas persetujuan pengguna;
- berkas proyek Praximorph yang pernah diekspor.

Ketiga jalur impor produk saudara diperlakukan sama: nilai diperiksa bentuk, rentang, dan versi skemanya sebelum diterapkan; sumber dan jalur impor ditampilkan; nilai impor dapat diubah atau dilepas tanpa kehilangan seluruh design system. Tautan berparameter hanya membawa bahan yang dipilih pengguna di produk saudara, tidak pernah membawa brief Praximorph keluar, dan parameter yang tidak dikenal atau tidak valid diabaikan dengan pemberitahuan, bukan diterapkan diam-diam. Input berkas harus diperiksa ukuran, format, dan versi skemanya. Berkas yang tidak valid ditolak dengan pesan yang menyebut bagian yang bermasalah dan tidak merusak draf aktif.

### 12.2 Lima format ekspor, berkas pendamping, dan ZIP

Ekspor design system tepat lima format. Setiap format dapat diunduh sebagai berkas tunggal:

1. `DESIGN.md`
2. `tokens.json` (DTCG JSON 2025.10)
3. `tokens.css` (CSS variables)
4. `tailwind.css` (tema Tailwind v4)
5. `AI-INSTRUCTIONS.md` (instruksi AI)

Selain unduhan tunggal, pengguna dapat mengunduh satu paket ZIP. ZIP adalah wadah, bukan format ekspor keenam. Isi ZIP ditetapkan persis sebagai berikut dan tidak berubah diam-diam antarunduhan:

```text
praximorph/
  DESIGN.md              (format 1)
  tokens.json            (format 2)
  tokens.css             (format 3)
  tailwind.css           (format 4)
  AI-INSTRUCTIONS.md     (format 5)
  validation-report.md   (berkas pendamping)
  examples/              (berkas pendamping)
    components.html
    examples.css
    web.html             (hanya bila platform web dipilih)
    mobile.html          (hanya bila platform mobile dipilih)
    game.html            (hanya bila platform game dipilih)
```

Definisi yang mengikat:

- Berkas pendamping hanya dua kelompok: `validation-report.md` dan folder `examples/` berisi contoh HTML/CSS netral. Berkas pendamping bukan format ekspor, tidak ditawarkan sebagai pilihan ekspor tersendiri di antarmuka, dan hanya disertakan di dalam ZIP (pratinjaunya tetap dapat dilihat di alat sebelum ekspor).
- Tidak ada berkas lain di dalam ZIP selain daftar di atas; berkas contoh platform hanya disertakan untuk platform yang dipilih.
- Contoh HTML memakai `../tokens.css` dan `examples.css` dari paket yang sama, tanpa framework dan tanpa permintaan jaringan, sehingga paket dapat dibuka luring dan token yang dibuktikan adalah token hasil ekspor itu sendiri.
- Berkas proyek Praximorph (bagian 10.13) adalah berkas simpan/muat draf, bukan bagian paket ekspor dan bukan format keenam.
- Struktur paket stabil dan berversi; perubahan isi paket menaikkan versi skema paket dan dicatat di `DESIGN.md`.

### 12.3 `DESIGN.md`

`DESIGN.md` adalah dokumen utama untuk manusia dan AI agent. Isinya mencakup:

- ringkasan produk dan brief;
- prinsip visual;
- alasan arah visual;
- token inti;
- aturan warna dan tipografi;
- spacing, radius, border, shadow, motion, dan ikon;
- layout dan breakpoint;
- komponen dan state;
- aturan khusus platform;
- suara copy;
- pola yang dianjurkan;
- pola yang dilarang;
- contoh penerapan;
- aturan aksesibilitas;
- daftar pemeriksaan sebelum selesai;
- versi skema dan tanggal generasi.

Dokumen harus dapat dibaca tanpa membuka Praximorph kembali.

### 12.4 DTCG JSON

`tokens.json` adalah sumber utama token dan memakai format DTCG JSON versi stabil 2025.10 yang dipatok untuk semua produk keluarga ini. Token dikelompokkan menurut perannya, misalnya warna, tipografi, spacing, radius, shadow, motion, ikon, dan layout. Setiap token mempunyai nilai dan tipe sesuai format DTCG. Referensi ke token lain memakai mekanisme referensi DTCG, bukan menyalin nilai secara diam-diam.

Metadata khusus Praximorph, seperti nama produk sasaran, platform yang dipilih, dan versi skema Praximorph, disimpan sebagai ekstensi yang jelas agar tidak dicampur dengan token desain. Contoh bentuk ringkasnya:

```json
{
  "$extensions": {
    "praximorph": {
      "schemaVersion": "1.0",
      "productName": "Nama Produk",
      "platforms": ["web", "mobile", "game"]
    }
  },
  "color": {
    "background": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [1, 1, 1],
        "hex": "#ffffff"
      }
    },
    "textPrimary": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.09, 0.09, 0.09],
        "hex": "#171717"
      }
    }
  },
  "spacing": {
    "4": {
      "$type": "dimension",
      "$value": {
        "value": 1,
        "unit": "rem"
      }
    }
  }
}
```

Contoh di atas menunjukkan struktur, bukan keputusan visual. Implementasi wajib mengikuti spesifikasi DTCG 2025.10 dan menguji bahwa berkas hasil ekspor dapat diurai sebagai DTCG JSON 2025.10, termasuk bentuk objek `$value` untuk warna dan dimensi sesuai spesifikasi stabil tersebut. Referensi token yang hilang atau melingkar adalah kesalahan validasi.

Aturan komponen, override platform, suara copy, dan larangan pola yang bukan token murni tetap dicatat dalam `DESIGN.md` dan `AI-INSTRUCTIONS.md`. Jika aturan tersebut merujuk token, nama tokennya harus sama dengan nama pada `tokens.json`.

### 12.5 CSS variables

`tokens.css` dihasilkan dari `tokens.json` dan berisi CSS variables untuk token yang relevan dengan web. Nama variabel mengikuti nama token dan mudah dicari.

Contoh pola nama:

```css
:root {
  --color-background: #ffffff;
  --color-text-primary: #171717;
  --space-4: 1rem;
  --radius-md: 0.75rem;
}
```

Nilai contoh di atas hanya menunjukkan pola, bukan keputusan visual Praximorph. CSS variables adalah hasil turunan; bila ada perbedaan nilai, DTCG JSON menjadi sumber kebenaran.

### 12.6 Tailwind v4

Ekspor Tailwind V1 hanya menyasar Tailwind v4. `tailwind.css` dihasilkan dari `tokens.json` dan berisi definisi tema Tailwind v4 untuk warna, font, spacing, radius, shadow, dan breakpoint yang relevan.

Praximorph tidak menyediakan pilihan versi Tailwind pada V1 dan tidak menjanjikan konfigurasi Tailwind v3. Berkas ekspor harus menyebut Tailwind v4 dengan jelas agar pengguna tidak memasukkannya ke proyek versi lain tanpa penyesuaian.

### 12.7 Instruksi ringkas untuk AI agent

`AI-INSTRUCTIONS.md` adalah versi pendek yang dapat ditempel ke tugas agent atau disimpan dalam repositori proyek sasaran. Isinya harus langsung dapat dipakai:

- baca `DESIGN.md` dan `tokens.json` sebelum membuat antarmuka;
- gunakan token semantik, bukan nilai acak;
- pakai komponen dan state yang ditentukan;
- ikuti aturan platform;
- hindari pola terlarang;
- periksa kontras, fokus, target sentuh, dan reduced motion;
- laporkan penyimpangan dari design system beserta alasannya;
- jangan mengubah token inti tanpa persetujuan pengguna.

Instruksi ringkas tidak boleh bertentangan dengan `DESIGN.md`. Jika ada perbedaan, dokumen lengkap dan JSON token menjadi sumber kebenaran.

Bila platform game dipilih, `AI-INSTRUCTIONS.md` dan bagian platform game `DESIGN.md` wajib memuat instruksi penerapan token generik untuk Godot dan Unity. Instruksi ini adalah teks penerapan, bukan plugin, bukan ekspor kode mesin, dan bukan format tambahan; token yang dirujuk adalah token generik yang sama dari `tokens.json`, diterjemahkan ke mekanisme tema masing-masing mesin:

- **Godot**: petakan token warna, tipografi, spacing, radius, dan shadow ke Theme dan override tema per kontrol (misalnya StyleBoxFlat untuk permukaan dan keadaan tombol, LabelSettings atau pengaturan font untuk teks), gunakan container dan anchor untuk layout menu dan HUD, jaga area aman dan skala antarmuka, dan pastikan fokus keyboard serta kontroler terlihat pada semua kontrol menu.
- **Unity**: petakan token yang sama ke variabel USS pada UI Toolkit atau ke nilai komponen uGUI bila proyek memakai uGUI, gunakan token semantik yang sama untuk menu, HUD, dialog, dan pengaturan, jaga area aman dan penskalaan Canvas atau panel, dan pastikan navigasi kontroler serta keyboard mempunyai keadaan fokus yang terlihat.
- Untuk kedua mesin: jangan mengarang nilai di luar token, jangan mengubah token inti tanpa persetujuan pengguna, terapkan aturan menu/HUD umum bagian 10.10, dan laporkan token yang tidak mempunyai padanan langsung di mesin beserta pendekatan penggantinya.

### 12.8 Laporan validasi

`validation-report.md` mencatat:

- pemeriksaan yang lulus;
- peringatan yang diterima pengguna;
- masalah yang belum diperbaiki;
- platform yang diperiksa;
- versi aturan validasi.

Laporan ini membantu agent dan pengguna mengetahui batas hasil ekspor. `validation-report.md` adalah berkas pendamping di dalam ZIP (bagian 12.2), bukan format ekspor tersendiri; ringkasan validasi yang sama juga tampil di alat sebelum ekspor.

## 13. Aturan kualitas dan validasi

### 13.1 Validasi brief

Praximorph memeriksa:

- nama produk terisi;
- subjek dan audiens cukup spesifik;
- minimal satu platform dipilih;
- tugas utama pengguna terisi;
- suasana yang diinginkan dan dihindari tidak bertentangan secara langsung;
- aset yang sudah dimiliki dicatat bila ada.

Brief yang terlalu umum menghasilkan peringatan risiko generik, bukan penolakan mutlak.

### 13.2 Validasi token

Pemeriksaan token mencakup:

- semua token wajib tersedia;
- nama token unik;
- referensi token dapat diselesaikan;
- tidak ada referensi melingkar;
- skala spacing dan tipografi berurutan;
- nilai radius dan shadow valid;
- token mode gelap tersedia bila mode gelap diaktifkan;
- override platform tidak menghapus token wajib.

### 13.3 Validasi warna dan aksesibilitas

Pasangan teks dan latar diperiksa kontrasnya. Praximorph harus menunjukkan:

- pasangan yang lulus;
- pasangan yang gagal;
- peran teks pada pasangan tersebut;
- saran token pengganti yang lebih aman.

Warna tidak boleh menjadi satu-satunya penanda status. Komponen status harus mempunyai label, ikon, atau pola tambahan.

### 13.4 Validasi komponen

Setiap komponen wajib mempunyai state yang relevan. Tombol dan kontrol interaktif harus mempunyai keadaan fokus yang terlihat. Elemen nonaktif harus tetap dapat dikenali sebagai nonaktif tanpa hanya mengandalkan warna pudar.

### 13.5 Validasi platform

Untuk web:

- layout bekerja pada lebar ponsel, tablet, dan desktop;
- teks tidak terpotong pada zoom yang wajar;
- fokus keyboard terlihat;
- target klik cukup besar.

Untuk mobile:

- target sentuh memenuhi ukuran minimum yang ditetapkan dalam aturan produk;
- safe area diperhitungkan;
- teks dapat membesar tanpa merusak layout utama;
- navigasi tidak tertutup keyboard.

Untuk game:

- HUD terbaca di atas latar terang dan gelap;
- fokus kontroler terlihat;
- skala antarmuka dapat disesuaikan;
- informasi penting tidak hanya dibedakan oleh warna;
- area aman layar diperhitungkan.

### 13.6 Validasi anti-generik: peringatan beralasan dan larangan teruji

Validasi anti-generik mempunyai dua tingkat yang berbeda dan tidak boleh dicampur:

**Peringatan beralasan.** Peringatan muncul bila keputusan visual berisiko generik, dan setiap peringatan wajib menyebut alasan, bukti pada sistem yang dihasilkan, dan cara memperbaikinya — bukan sekadar label "terlalu generik". Peringatan muncul antara lain bila:

- varian arah visual hanya dibedakan oleh warna aksen (ini juga kegagalan generasi menurut bagian 10.2);
- semua komponen memakai bentuk, radius, dan shadow yang sama tanpa alasan yang terhubung ke brief;
- copy contoh memakai klaim kosong yang tidak disebut dalam brief;
- ikon tidak berhubungan dengan tugas atau subjek produk;
- contoh layar memakai kartu identik untuk semua jenis informasi;
- brief terlalu umum sehingga contoh tidak dapat mengikuti jenis produk pengguna;
- arah visual tidak mempunyai hubungan yang dapat ditunjuk ke subjek, material, audiens, atau tugas utama produk.

Pengguna dapat menerima peringatan setelah membaca alasannya; penerimaan itu dicatat di `validation-report.md`. Peringatan adalah bantuan penilaian, bukan vonis otomatis bahwa desain pasti buruk.

**Larangan pola tertentu yang teruji.** Pola berikut dilarang muncul dalam hasil generasi, contoh HTML/CSS, dan instruksi AI, kecuali pengguna secara eksplisit mengizinkannya dengan alasan yang dicatat di `DESIGN.md` dan laporan validasi. Setiap larangan mempunyai cara uji yang dapat diperiksa pada hasil ekspor:

1. Gradien ungu-biru sebagai penanda "AI" tanpa hubungan dengan subjek — teruji: token gradien dan contoh tidak memakai pasangan ungu-biru tersebut tanpa catatan alasan dari brief.
2. Kapsul atau pill dekoratif pada setiap label dan judul bagian — teruji: contoh komponen tidak memakai radius penuh pada label noninteraktif.
3. Kartu identik untuk semua jenis informasi dalam contoh layar — teruji: contoh layar membedakan perlakuan visual menurut jenis informasi dan tugasnya.
4. Bayangan keras dan border tebal pada semua permukaan tanpa alasan subjek — teruji: token shadow dan border contoh tidak menerapkan perlakuan yang sama ke semua tingkat elevasi.
5. Satu tipografi yang sama untuk semua karakter merek dan peran teks — teruji: token tipografi membedakan peran tampilan, antarmuka, dan mono bila peran itu dipakai, dengan alasan pilihan yang terhubung ke brief.
6. Nilai visual acak di luar token dalam contoh dan instruksi — teruji: contoh HTML/CSS hanya memakai CSS variables dari `tokens.css` untuk warna, spacing, radius, dan shadow.
7. Klaim kemampuan produk yang tidak disebut dalam brief pada copy contoh dan `DESIGN.md` — teruji: copy contoh tidak menjanjikan kemampuan di luar brief.
8. Pola yang dinyatakan pengguna harus dihindari dalam brief — teruji: pola tersebut tidak muncul dalam token, contoh, maupun instruksi AI.

Pelanggaran larangan tanpa izin eksplisit pengguna adalah masalah tingkat "harus ditinjau" (bagian 13.7) dan dicatat dalam laporan validasi; larangan yang diizinkan pengguna dicatat beserta alasannya agar agent tidak menafsirkannya sebagai kelalaian.

### 13.7 Tingkat masalah

Validasi dibagi menjadi:

- **Penghalang ekspor**: berkas tidak valid, referensi token hilang, atau data wajib belum ada.
- **Harus ditinjau**: kontras gagal, target sentuh terlalu kecil, atau state penting hilang.
- **Saran**: keputusan berisiko generik, token jarang dipakai, atau contoh belum lengkap.

Pengguna dapat mengekspor dengan peringatan, tetapi tidak dapat mengekspor paket yang rusak secara struktur.

## 14. Aksesibilitas dan responsivitas Praximorph

Antarmuka Praximorph sendiri harus memenuhi standar yang diajarkannya.

Kebutuhan minimal:

- dapat dipakai dengan keyboard;
- fokus terlihat jelas;
- label formulir terhubung dengan kontrolnya;
- pesan kesalahan dapat dibaca pembaca layar;
- kontras teks memenuhi standar aksesibilitas yang ditetapkan;
- tidak bergantung hanya pada warna untuk menunjukkan status;
- menghormati reduced motion;
- teks dapat diperbesar tanpa kehilangan fungsi utama;
- target sentuh cukup besar pada ponsel;
- pratinjau komponen mempunyai nama dan deskripsi yang dapat diakses.

Layout responsif:

- Desktop menampilkan editor dan pratinjau berdampingan bila ruang cukup.
- Tablet dapat memakai panel yang dapat dibuka dan ditutup.
- Ponsel memakai alur bertahap dengan tab Editor, Pratinjau, Validasi, dan Ekspor.
- Tinggi panel tidak berubah secara mengganggu saat pengguna berpindah opsi.
- Tidak ada scroll horizontal pada halaman utama alat.

Praximorph harus diuji pada lebar ponsel kecil, ponsel umum, tablet, dan desktop. Pengujian visual dilakukan pada halaman live, bukan hanya berdasarkan kode.

## 15. Privasi dan keamanan

Sesuai keputusan bersama:

- brief, token, hasil design system, dan berkas impor diproses lokal di browser;
- generasi V1 memakai aturan lokal dan tidak mengirim brief atau hasil pengguna ke API AI atau server Praximorph;
- draf tersimpan otomatis secara lokal di browser setelah pengguna diberi tahu bahwa penyimpanan itu lokal di perangkatnya; draf dapat dipulihkan dan dihapus pengguna;
- pengguna dapat menghapus draf dan data lokal;
- ekspor hanya terjadi saat pengguna meminta unduhan;
- tautan ke produk saudara tidak membawa isi brief atau hasil pengguna tanpa persetujuan pengguna.

Analitik hanya berupa hitungan agregat tanpa cookie. Data yang boleh dicatat terbatas pada:

- jumlah kunjungan;
- produk yang dikunjungi;
- bahasa antarmuka;
- jenis ekspor;
- domain asal kunjungan.

Analitik tidak boleh mencatat brief, token, hasil design system, nama produk sasaran, teks pengguna, nama berkas, alamat IP tersimpan, atau sidik jari browser. Sinyal Do Not Track harus dihormati dengan tidak mengirim peristiwa analitik.

Keamanan berkas impor:

- batasi ukuran berkas;
- periksa tipe dan struktur berkas;
- jangan menjalankan kode dari berkas impor;
- bersihkan teks yang ditampilkan kembali ke antarmuka;
- tolak referensi token yang mengarah ke sumber eksternal;
- tampilkan kesalahan tanpa membocorkan data lain.

## 16. Kerangka teknis bersama

Bagian ini mencatat kerangka bersama yang sudah diputuskan Naufal pada 19 Desember 2026, bukan arahan awal yang masih menunggu keputusan.

### 16.1 Bentuk aplikasi dan kerangka bersama

Praximorph dibangun di dalam satu monorepo keluarga produk, pada folder aplikasinya sendiri, memakai kerangka bersama: SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static, tanpa server dan database. Navigasi, komponen dasar, tema, bahasa, dan ekspor token memakai paket bersama; karakter visual Praximorph lahir dari brief, token, dan contoh design system yang sedang dinilai pengguna. Praximorph berjalan di browser pada subdomainnya sendiri di domain halaman pusat, dengan rute bahasa `/id/` dan `/en/` serta halaman produk dan halaman kerja terpisah. Tidak ada akun, basis data server, atau API AI untuk V1. Nama dan domain halaman pusat masih menunggu keputusan (bagian 21).

Tema terang dan gelap mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan. Font antarmuka Manrope, mono JetBrains Mono, dan ikon Lucide, semuanya self-hosted; tidak ada permintaan ke layanan font atau pelacak pihak ketiga. Deploy dilakukan di Vercel sebagai satu proyek untuk subdomain Praximorph, dari monorepo yang sama dengan produk saudara. Analitik adalah hitungan agregat buatan sendiri tanpa layanan pihak ketiga dan tanpa cookie, dengan batas medan pada bagian 15; mekanisme hitungan agregat itu tidak boleh menambah server atau database untuk fungsi produk, tidak boleh mencatat brief atau hasil pengguna, dan harus menghormati Do Not Track.

Gerbang kualitas penuh berlaku sebelum tiap rilis: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel pada halaman live.

### 16.2 Mesin generasi

Mesin generasi V1 harus berupa modul aturan lokal murni yang menerima brief terstruktur dan menghasilkan model design system tanpa panggilan API AI. Mesin tidak boleh bergantung langsung pada komponen antarmuka agar aturan dapat diuji secara terpisah. API AI milik pengguna hanya boleh dipertimbangkan setelah V1 dan tidak boleh menjadi ketergantungan arsitektur V1.

Mesin bertanggung jawab atas:

- memilih token awal;
- menghubungkan token primitif, semantik, dan komponen;
- membuat override platform;
- menghasilkan aturan komponen;
- menghasilkan contoh copy;
- menjalankan validasi;
- menyiapkan model ekspor.

Aturan generasi harus deterministik untuk input yang sama, kecuali pengguna secara eksplisit meminta variasi baru.

### 16.3 Skema data

Model design system harus mempunyai skema berversi. Skema mencakup:

- metadata produk;
- brief;
- arah visual;
- token;
- komponen;
- aturan platform;
- copy;
- validasi;
- riwayat keputusan yang dikunci.

Perubahan skema harus mempunyai jalur migrasi atau pesan penolakan yang jelas untuk berkas lama.

### 16.4 Ekspor

DTCG JSON adalah sumber utama token. `DESIGN.md`, CSS variables, tema Tailwind v4, dan instruksi AI dibuat dari model yang sama dan tidak boleh mempunyai nilai yang berbeda untuk token yang sama.

Pengujian ekspor harus memastikan:

- DTCG JSON valid dan dapat diurai;
- CSS variables valid dan sesuai token DTCG;
- tema Tailwind v4 dapat dibaca;
- Markdown tidak mempunyai tautan atau tabel rusak;
- nama berkas aman;
- paket ZIP berisi persis lima format ekspor dan berkas pendamping sesuai daftar bagian 12.2, tanpa berkas tambahan;
- contoh HTML/CSS netral hanya memakai CSS variables dari `tokens.css` paket yang sama dan tidak memuat framework atau permintaan jaringan;
- instruksi Godot dan Unity merujuk nama token yang sama dengan `tokens.json`.

### 16.5 Kinerja

Alat harus tetap responsif saat token diubah. Pratinjau komponen tidak boleh memuat seluruh pustaka contoh sekaligus bila hal itu membuat halaman lambat.

Target kinerja rinci perlu ditetapkan setelah prototipe tersedia. PRD ini tidak mengarang angka kinerja sebelum ada pengukuran.

### 16.6 Pengujian

Pengujian minimal mencakup, sebagai bagian dari gerbang kualitas bersama:

- unit test mesin generasi;
- unit test validasi token dan kontras;
- snapshot atau fixture untuk ekspor;
- pengujian impor berkas valid dan tidak valid;
- pengujian keyboard dan fokus;
- pengujian responsif;
- pengujian mode terang dan gelap;
- pengujian reduced motion;
- pengujian alur brief sampai ekspor;
- pengujian bahwa varian dari satu brief sebanding dan berbeda pada minimal tiga dimensi non-warna;
- pengujian larangan anti-generik bagian 13.6 pada hasil ekspor;
- pengujian impor produk saudara melalui berkas, clipboard, dan tautan berparameter;
- pengujian penyimpanan draf otomatis, pemulihan, dan penghapusan lokal.

## 17. Integrasi halaman pusat dan produk saudara

### 17.1 Halaman pusat

Halaman pusat keluarga produk menampilkan Praximorph setara dengan produk lain dan menautkannya ke subdomain Praximorph. Nama dan domain halaman pusat belum diputuskan, jadi PRD ini tidak menetapkan alamat final. Tautan Praximorph harus menjelaskan bahwa produk ini menghasilkan design system untuk diterapkan AI agent pada web, mobile, dan game. Halaman produk dan halaman kerja Praximorph terpisah, masing-masing tersedia dalam Bahasa Indonesia dan Inggris melalui `/id/` dan `/en/`.

Halaman pusat tidak boleh membuat Valchora terlihat sebagai produk utama yang membawahi produk lain.

### 17.2 Produk saudara sebagai sumber bahan

Integrasi V1 menyediakan tiga jalur impor yang semuanya wajib ada: berkas, clipboard (tempel nilai), dan tautan dengan parameter yang disetujui pengguna. Ketiganya tunduk pada pemeriksaan dan penandaan sumber yang sama (bagian 12.1).

| Produk | Bahan untuk Praximorph |
| --- | --- |
| Paletheia | Palet warna dan peran warna awal |
| Gradfold | Gradien untuk latar, aksen, atau data |
| Glyphvox | Pasangan font dan skala tipografi awal |
| Diffusora | Nilai shadow dan tingkat elevasi |
| Iconietta | Ikon, favicon, dan aturan bentuk ikon |
| Pattix | Pola dan motif untuk latar, permukaan, atau tekstur antarmuka |

Praximorph harus menampilkan sumber bahan yang diimpor. Pengguna dapat mengubah atau melepas bahan tersebut tanpa kehilangan seluruh design system.

### 17.3 Batas integrasi V1

V1 tidak membutuhkan akun bersama, sinkronisasi otomatis, atau basis data bersama. Integrasi berjalan melalui berkas, clipboard, dan parameter tautan yang disetujui pengguna; tautan tidak membawa brief, hasil pengguna, atau data sensitif lain keluar dari Praximorph.

## 18. Metrik sukses

Analitik yang diizinkan hanya hitungan agregat tanpa cookie atas lima medan: kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan, dengan Do Not Track dihormati dan tanpa brief, hasil pengguna, alamat IP tersimpan, atau sidik jari browser (bagian 15). Metrik V1 hanya boleh berasal dari hitungan agregat itu. Metrik yang mustahil diukur dengan analitik yang diizinkan — persentase penyelesaian brief per pengguna, waktu sampai ekspor, langkah yang ditinggalkan, perubahan token per pengguna, penguncian keputusan, kunjungan kembali, penghapusan draf, dan penilaian pengguna di dalam alat — dibuang dari PRD ini dan tidak boleh dikumpulkan dengan cara lain yang melanggar batas privasi tersebut. PRD ini tidak menetapkan baseline atau target angka karena belum ada data penggunaan.

### 18.1 Metrik agregat yang diizinkan

- Jumlah kunjungan halaman produk dan halaman kerja Praximorph.
- Bahasa antarmuka yang dipakai kunjungan (Indonesia atau Inggris).
- Jenis ekspor yang diunduh, dihitung per format dari lima format dan paket ZIP sebagai jenis unduhan.
- Domain asal kunjungan.
- Rasio turunan yang hanya membagi hitungan agregat dengan hitungan agregat lain, misalnya jumlah unduhan ekspor per kunjungan halaman kerja, tanpa mengklaimnya sebagai persentase pengguna yang menyelesaikan tugas.

### 18.2 Penilaian kualitas di luar analitik

Kualitas hasil dinilai di luar analitik pengguna, melalui pengujian berkala dengan brief contoh dan laporan sukarela:

- Pengujian penerapan oleh agent: brief contoh dipakai untuk menghasilkan paket Praximorph, lalu AI agent diminta menerapkannya pada layar web, mobile, dan game (termasuk menu dan HUD, serta instruksi Godot dan Unity). Hasil dinilai berdasarkan kepatuhan terhadap token, konsistensi komponen dan state, kepatuhan terhadap aturan platform, pelanggaran larangan anti-generik, aksesibilitas hasil, dan jumlah koreksi manusia yang dibutuhkan. Metode pengujian dan ambang kelulusan ditetapkan sebelum hasil pengujian dipakai sebagai klaim kualitas.
- Laporan kesalahan ekspor atau validasi dan keluhan privasi yang disampaikan pengguna secara sukarela di luar alat.

Penilaian ini tidak mencatat brief atau hasil pengguna nyata dan tidak menjadi alasan menambah medan analitik.

## 19. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Hasil terlihat generik | Praximorph kehilangan alasan untuk dipakai | Brief menanyakan subjek dan material; arah visual harus berbeda secara struktural; validasi anti-generik memberi peringatan |
| Dokumen terlalu panjang untuk agent | Agent melewatkan aturan penting | Sediakan instruksi ringkas, daftar isi, token terstruktur, dan daftar pemeriksaan |
| Token terlalu banyak | Pengguna dan agent bingung | Batasi token pada peran yang benar-benar dipakai; tandai token lanjutan |
| Aturan platform bertentangan | Identitas visual pecah | Gunakan token inti bersama dan override eksplisit |
| Aturan game terlalu umum | Menu dan HUD terasa tidak mendalam, atau sebaliknya mengandaikan genre tertentu | Aturan menu/HUD umum yang mendalam tanpa modul genre (bagian 10.10), instruksi token generik Godot dan Unity, dan batas V1 dinyatakan di halaman produk dan ekspor |
| Font tidak bebas dipakai | Pengguna melanggar lisensi font | Nyatakan hasil pengguna bebas komersial tanpa atribusi, tetapi font pihak ketiga tetap mengikuti lisensi aslinya; tampilkan pengingat dan sediakan fallback |
| Ekspor Tailwind cepat usang | Tema tidak cocok dengan versi pengguna | V1 hanya menyasar Tailwind v4, menyebut versinya dengan jelas, dan menguji format ekspor |
| Draf lokal hilang | Pengguna kehilangan pekerjaan | Draf tersimpan otomatis secara lokal dan dapat dipulihkan; sediakan berkas proyek; beri tahu bila penyimpanan lokal tidak tersedia; minta konfirmasi sebelum menghapus data |
| Pengguna mengira Praximorph membangun aplikasi | Harapan tidak sesuai hasil | Jelaskan batas produk di halaman produk, alur brief, dan halaman ekspor |
| Validasi memberi rasa aman palsu | Masalah visual tetap lolos | Bedakan pemeriksaan otomatis dan penilaian manusia; jangan mengklaim hasil pasti bagus |

## 20. Di luar ruang lingkup V1

Fitur berikut ditunda:

- akun dan sinkronisasi cloud;
- kolaborasi real-time;
- riwayat versi bersama;
- generasi dengan API AI eksternal atau API AI milik pengguna; kemungkinan ini hanya dibahas setelah V1;
- pembangunan kode aplikasi lengkap;
- pustaka komponen produksi untuk framework apa pun; komponen V1 adalah spesifikasi plus contoh HTML/CSS netral;
- format ekspor keenam di luar lima format yang ditetapkan;
- modul antarmuka game khusus genre tertentu;
- integrasi langsung ke Figma atau alat desain lain;
- plugin untuk mesin game tertentu;
- pembuatan ikon, ilustrasi, atau aset 3D;
- pengujian visual otomatis pada aplikasi pengguna;
- marketplace templat;
- langganan, paket berbayar, kunci lisensi, dan pemeriksaan status pembayaran; donasi sukarela melalui tautan eksternal tetap boleh disediakan dan tidak boleh membuka atau membatasi fitur;
- analitik isi brief atau hasil pengguna;
- dukungan design system multi-merek dalam satu proyek;
- migrasi otomatis dari design system perusahaan yang kompleks.

Penundaan ini menjaga V1 tetap fokus pada brief, token, aturan, validasi, dan ekspor.

## 21. Pertanyaan terbuka untuk Naufal

Pertanyaan yang sudah terjawab oleh keputusan bersama, kerangka bersama, keputusan donasi, dan sembilan keputusan khusus pada bagian 6 tidak diulang di sini. Yang masih terbuka khusus untuk Praximorph:

1. Nama dan domain halaman pusat apa yang akan dipakai, dan apakah identitas itu harus selesai sebelum Praximorph dirilis?
2. Domain dan merek Praximorph perlu dicek ulang di registrar dan sumber resmi sebelum nama dikunci. PRD ini tidak menyatakan domain atau merek tersedia.
3. Akun donasi Trakteer dan Ko-fi belum dibuat. Akun dan tautan resminya harus dibuat dan diverifikasi sebelum rilis; sampai itu selesai, tombol dukungan tidak boleh menautkan alamat yang belum resmi.

## 22. Kriteria penerimaan

Kriteria berikut harus dapat diuji sebelum V1 dinyatakan siap.

### 22.1 Brief dan generasi

1. Pengguna dapat menyelesaikan brief untuk produk web, mobile, game, atau kombinasi platform.
2. Brief yang belum lengkap menunjukkan kolom wajib yang masih kosong.
3. Dari satu brief yang sama, Praximorph menghasilkan minimal dua varian arah visual yang sebanding (brief, konten contoh, dan set komponen pratinjau yang sama) dan berbeda pada minimal tiga dimensi non-warna, bukan hanya warna aksen.
4. Setiap arah visual mempunyai alasan yang terhubung ke brief.
5. Pengguna dapat memilih satu arah dan melanjutkan ke editor.
6. Generasi ulang tidak mengubah token yang dikunci.

### 22.2 Token dan editor

7. Token warna, tipografi, spacing, radius, shadow, motion, ikon, dan layout tersedia dalam editor.
8. Perubahan token langsung terlihat pada pratinjau komponen.
9. Token primitif, semantik, dan komponen dapat dibedakan.
10. Mode terang dan gelap dapat ditinjau bila keduanya diaktifkan.
11. Nilai token yang tidak valid ditolak atau diberi pesan kesalahan yang jelas.
12. Pengguna dapat mengurungkan perubahan terakhir.

### 22.3 Komponen dan platform

13. Komponen dasar MVP tersedia dengan state yang relevan.
14. Komponen khusus game hanya muncul atau ditandai khusus saat platform game dipilih.
15. Aturan web, mobile, dan game dapat dibedakan dalam editor dan ekspor.
16. Contoh penerapan tersedia untuk setiap platform yang dipilih dan mengikuti jenis produk, subjek, dan tugas utama dari brief pengguna.
17. Keadaan kosong, memuat, kesalahan, dan berhasil ditampilkan dalam contoh.

### 22.4 Validasi

18. Pasangan warna yang gagal kontras terdeteksi dan ditampilkan.
19. Referensi token yang hilang menjadi penghalang ekspor.
20. Referensi token melingkar terdeteksi.
21. Target sentuh mobile yang terlalu kecil diberi peringatan.
22. Fokus keyboard yang tidak terlihat pada komponen contoh terdeteksi atau ditandai untuk ditinjau.
23. Pengguna dapat membuka masalah validasi dan menuju bagian yang perlu diperbaiki.
24. Laporan validasi mencatat peringatan yang diterima pengguna.

### 22.5 Ekspor

25. Pengguna dapat mengunduh `DESIGN.md` yang memuat spesifikasi komponen beserta state-nya.
26. Pengguna dapat mengunduh `tokens.json` dalam format DTCG JSON 2025.10 yang valid dan dapat diurai.
27. Pengguna dapat mengunduh `tokens.css` dengan CSS variables yang dihasilkan dari token DTCG.
28. Pengguna dapat mengunduh `tailwind.css` sebagai tema Tailwind v4 yang dihasilkan dari token DTCG.
29. Pengguna dapat mengunduh `AI-INSTRUCTIONS.md` sebagai instruksi ringkas untuk AI agent; bila platform game dipilih, instruksi itu memuat penerapan token generik untuk Godot dan Unity.
29a. Ekspor tepat lima format; paket ZIP berisi persis kelima format itu ditambah berkas pendamping `validation-report.md` dan contoh HTML/CSS netral `examples/`, tanpa berkas lain dan tanpa pilihan ekspor keenam di antarmuka.
29b. Contoh HTML/CSS pendamping bersifat netral (tanpa framework dan tanpa permintaan jaringan) dan hanya memakai CSS variables dari `tokens.css` paket yang sama.
30. Nilai token yang sama tidak berbeda antarformat ekspor.
31. Ekspor menyebut platform yang dipilih dan tidak menyertakan contoh platform yang tidak dipilih.
32. Ekspor menyatakan bahwa Praximorph menghasilkan spesifikasi, bukan aplikasi jadi.

### 22.6 Privasi dan data lokal

33. Brief, token, dan hasil design system tidak dikirim ke server atau API AI selama proses generasi lokal.
34. Draf tersimpan otomatis secara lokal, dipulihkan saat halaman kerja dibuka kembali, dan pengguna dapat menghapus draf lokal beserta data lokalnya.
35. Berkas impor yang rusak ditolak tanpa merusak draf aktif.
36. Tautan ke produk saudara tidak membawa isi brief tanpa persetujuan pengguna.

### 22.7 Aksesibilitas dan responsivitas

37. Alur brief sampai ekspor dapat diselesaikan dengan keyboard.
38. Fokus terlihat pada semua kontrol interaktif utama.
39. Antarmuka dapat dipakai pada lebar ponsel kecil tanpa scroll horizontal.
40. Reduced motion dihormati oleh antarmuka Praximorph.
41. Pesan kesalahan formulir terhubung ke kolom terkait.
42. Tema terang dan gelap antarmuka mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan, dan keduanya memenuhi kontras teks.

### 22.8 Integrasi keluarga produk

43. Halaman Praximorph menautkan kembali ke halaman pusat.
44. Pengguna dapat mengimpor bahan dari produk saudara melalui berkas, clipboard, dan tautan berparameter yang disetujuinya; ketiga jalur bekerja dan tunduk pada pemeriksaan yang sama.
45. Sumber bahan impor ditampilkan dan dapat dilepas.
46. Praximorph tidak menampilkan Valchora sebagai produk induk.

### 22.9 Keputusan bersama

47. Praximorph dirancang untuk subdomainnya sendiri pada satu domain halaman pusat; alamat final menunggu nama dan domain pusat diputuskan.
48. Halaman produk dan halaman kerja tersedia terpisah dalam Bahasa Indonesia dan Inggris melalui `/id/` dan `/en/`.
49. Bahasa awal mengikuti bahasa browser dan pengguna dapat mengganti bahasa tanpa kehilangan draf.
50. Repositori dan halaman produk menyatakan lisensi kode AGPL-3.0.
51. Halaman produk dan paket ekspor menyatakan hasil pengguna bebas dipakai komersial tanpa atribusi, dengan pengecualian aset unggahan dan font pihak ketiga yang tetap mengikuti hak aslinya.
52. Generasi V1 selesai tanpa API AI, akun, atau pengiriman brief dan hasil pengguna ke server.
53. Seluruh fitur V1 dapat dipakai tanpa donasi, akun, langganan, paket Pro, atau kunci lisensi; tautan donasi Trakteer dan Ko-fi bersifat sukarela dan tidak membuka atau membatasi fitur.
54. Analitik tidak memakai cookie atau sidik jari browser, tidak menyimpan alamat IP, dan hanya mencatat hitungan kunjungan, produk, bahasa, jenis ekspor, serta domain asal kunjungan.
55. Saat Do Not Track aktif, tidak ada peristiwa analitik yang dikirim, dan brief serta hasil pengguna tidak pernah dicatat analitik.
56. Praximorph dibangun dalam monorepo keluarga produk dengan SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static tanpa server dan database, memakai Manrope, JetBrains Mono, dan Lucide yang self-hosted, dan di-deploy di Vercel sebagai satu proyek untuk subdomainnya.
57. Rilis hanya dilakukan setelah gerbang kualitas penuh hijau: check, lint, tes, dan build, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel.
58. Metrik yang dilaporkan hanya berasal dari hitungan agregat lima medan yang diizinkan; tidak ada metrik sesi atau perilaku per pengguna yang dikumpulkan.

### 22.10 Sembilan keputusan khusus Praximorph

Satu kriteria penerimaan untuk setiap keputusan khusus pada bagian 6:

59. **Lima format saja**: antarmuka ekspor menawarkan tepat `DESIGN.md`, `tokens.json`, `tokens.css`, `tailwind.css`, dan `AI-INSTRUCTIONS.md` sebagai berkas tunggal atau satu ZIP; ZIP berisi persis kelima format itu plus berkas pendamping `validation-report.md` dan `examples/`, dan tidak ada format keenam.
60. **Komponen plus HTML/CSS netral**: `DESIGN.md` memuat spesifikasi setiap komponen MVP beserta state-nya, dan `examples/components.html` membuktikan komponen itu dengan HTML/CSS vanilla tanpa framework memakai token hasil ekspor.
61. **Game menu/HUD umum mendalam tanpa genre**: dengan platform game dipilih, ekspor memuat aturan menu utama, menu jeda, pengaturan, HUD, inventaris, dialog dan subtitle, keadaan permainan, keterbacaan di atas latar berubah, area aman, skala antarmuka, dan fokus kontroler, tanpa modul atau asumsi genre tertentu.
62. **Godot dan Unity**: dengan platform game dipilih, `AI-INSTRUCTIONS.md` dan `DESIGN.md` memuat instruksi penerapan token generik untuk Godot dan Unity yang merujuk nama token yang sama dengan `tokens.json`, tanpa plugin atau format tambahan.
63. **Impor saudara tiga jalur**: bahan produk saudara yang sama dapat masuk melalui berkas, clipboard, dan tautan berparameter yang disetujui pengguna, dengan sumber ditampilkan dan nilai dapat diubah atau dilepas.
64. **Draf otomatis lokal**: perubahan brief dan token tersimpan otomatis di browser tanpa tindakan simpan manual, draf dipulihkan setelah halaman ditutup dan dibuka kembali, dan penghapusan draf benar-benar menghapus data lokalnya.
65. **Contoh per jenis produk**: dua brief dengan jenis produk berbeda menghasilkan contoh penerapan dengan konten, label, dan layar contoh yang mengikuti jenis produk masing-masing, bukan konten generik yang sama.
66. **Anti-generik teruji**: peringatan anti-generik menyebut alasan, bukti, dan cara perbaikan; kedelapan larangan pola bagian 13.6 diperiksa pada hasil ekspor, dan pelanggaran tanpa izin eksplisit pengguna tercatat di laporan validasi.
67. **Varian sebanding**: varian dari satu brief ditampilkan dengan konten dan set komponen pratinjau yang sama dan berbeda pada minimal tiga dimensi non-warna; pasangan varian yang hanya berbeda warna aksen tidak ditampilkan sebagai pilihan.

## 23. Milestone rilis

Milestone berikut berurutan berdasarkan ketergantungan. Tanggal rilis tidak ditetapkan dalam PRD ini.

### Milestone 1: Keputusan produk dan prototipe brief

- Gunakan keputusan bersama, kerangka bersama, dan sembilan keputusan khusus pada bagian 6 sebagai dasar prototipe, termasuk definisi lima format ekspor dan berkas pendamping bagian 12.2.
- Buat prototipe alur brief dan arah visual.
- Uji apakah pertanyaan brief menghasilkan arah yang berbeda secara nyata.

Hasil milestone: alur brief dapat dinilai Naufal sebelum mesin generasi dibangun penuh.

### Milestone 2: Skema dan mesin token

- Tetapkan skema model design system.
- Bangun mesin generasi berbasis aturan.
- Bangun token warna, tipografi, spacing, radius, shadow, motion, ikon, dan layout.
- Tambahkan pengujian unit untuk mesin dan skema.

Hasil milestone: brief contoh menghasilkan model token yang konsisten.

### Milestone 3: Editor dan pratinjau

- Bangun editor token.
- Bangun galeri komponen dan state.
- Bangun contoh web, mobile, dan game yang mengikuti jenis produk pengguna, termasuk menu dan HUD game umum serta contoh HTML/CSS netral.
- Tambahkan penguncian token, urungkan, dan ulangi.

Hasil milestone: pengguna dapat mengubah sistem dan melihat dampaknya.

### Milestone 4: Validasi

- Tambahkan validasi brief dan token.
- Tambahkan pemeriksaan kontras dan target sentuh.
- Tambahkan peringatan anti-generik beralasan dan pemeriksaan larangan pola teruji bagian 13.6.
- Hubungkan masalah validasi ke editor terkait.

Hasil milestone: pengguna mengetahui masalah sebelum ekspor.

### Milestone 5: Ekspor dan impor

- Hasilkan `DESIGN.md`.
- Hasilkan DTCG JSON sebagai sumber utama token dan CSS variables turunannya.
- Hasilkan tema Tailwind v4 dari token DTCG.
- Hasilkan instruksi ringkas AI (termasuk instruksi token generik Godot dan Unity untuk platform game), laporan validasi sebagai berkas pendamping, dan paket ZIP sesuai daftar persis bagian 12.2.
- Tambahkan impor bahan produk saudara melalui berkas, clipboard, dan tautan berparameter.

Hasil milestone: paket hasil dapat diberikan kepada AI agent dan pengembang.

### Milestone 6: Aksesibilitas, responsivitas, dan pengujian penerapan

- Uji keyboard, fokus, pembaca layar dasar, dan reduced motion.
- Uji lebar ponsel, tablet, dan desktop.
- Uji hasil ekspor dengan beberapa brief contoh.
- Minta AI agent menerapkan hasil pada layar web, mobile, dan game.
- Catat pelanggaran aturan dan perbaiki instruksi atau validasi.

Hasil milestone: V1 siap ditinjau sebagai calon rilis.

### Milestone 7: Rilis V1

- Hubungkan subdomain Praximorph ke halaman pusat setelah nama dan domain pusat diputuskan.
- Buat dan verifikasi akun donasi Trakteer dan Ko-fi beserta tautan resminya sebelum tombol dukungan diterbitkan.
- Terbitkan halaman produk dan halaman kerja terpisah dalam Bahasa Indonesia dan Inggris dari monorepo keluarga produk ke Vercel.
- Lewati gerbang kualitas penuh: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel.
- Aktifkan analitik agregat tanpa cookie dengan batas privasi pada bagian 15.
- Sediakan contoh hasil yang diberi label jelas.
- Pantau hitungan agregat yang diizinkan serta laporan sukarela kesalahan ekspor dan validasi.
- Kumpulkan pertanyaan pengguna untuk menentukan V1.1.

Hasil milestone: Praximorph tersedia sebagai produk setara dalam keluarga alat desain Naufal.

## 24. Definisi selesai V1

Praximorph V1 selesai apabila pengguna dapat:

1. mengisi brief produk;
2. memilih platform web, mobile, game, atau kombinasinya;
3. memilih arah visual yang berhubungan dengan subjek produk;
4. mengubah dan mengunci token penting;
5. meninjau komponen, state, dan contoh penerapan;
6. memperbaiki masalah validasi utama;
7. mengekspor paket design system yang konsisten;
8. memberikan paket tersebut kepada AI agent untuk diterapkan pada website, mobile app, atau game sasaran.

Seluruh alur tersedia dalam Bahasa Indonesia dan Inggris pada halaman produk dan halaman kerja terpisah di subdomain Praximorph, berjalan dengan aturan lokal tanpa API AI, gratis penuh dengan donasi sukarela yang tidak membuka fitur, dan hasil pengguna bebas dipakai komersial tanpa atribusi sesuai batas aset unggahan dan font pihak ketiga. Ekspor tepat lima format dengan berkas pendamping dan ZIP sesuai bagian 12.2, komponen berupa spesifikasi plus contoh HTML/CSS netral, aturan game berupa menu dan HUD umum yang mendalam tanpa genre beserta instruksi token generik Godot dan Unity, dan draf tersimpan otomatis secara lokal.

V1 tidak mensyaratkan Praximorph membangun aplikasi atau game hasil akhirnya. Keberhasilan V1 diukur dari kejelasan, konsistensi, dan kegunaan spesifikasi yang dihasilkan.
