# PRD Pattix — Pattern Generator

## 1. Status dokumen

| Item | Keterangan |
| --- | --- |
| Produk | Pattix |
| Kategori | Pattern generator (generator pola berulang seamless) |
| Versi dokumen | 0.2 |
| Tanggal | 19 Desember 2026 |
| Status | Disetujui Naufal pada 19 Desember 2026 |
| Sinkronisasi | 20 Desember 2026 — menutup temuan Critical audit PRD 2026-12-20 (geometri seamless, kontrak motif unggahan, fallback konfigurasi/riwayat, aturan PNG, skema token) tanpa mengubah sembilan keputusan khusus; versi tetap 0.2 |
| Pemilik keputusan produk | Naufal |
| Cakupan rilis yang dibahas | V1 |

Nama **Pattix** diusulkan sendiri oleh Naufal dan diputuskan pada 19 Desember 2026, setelah beberapa putaran calon nama lain tidak dipilih. Pemeriksaan yang sudah dilakukan tidak menemukan produk pattern atau alat desain bernama persis Pattix. Domain `pattix.com` sudah terdaftar, sedangkan `pattix.app` tidak ada catatan RDAP-nya pada saat pemeriksaan. Pattix direncanakan hidup di subdomain halaman pusat keluarga produk, sehingga domain `.com` sendiri tidak wajib. Dokumen ini tidak menyatakan ketersediaan domain, merek dagang, atau nama usaha. Pemeriksaan nama yang sudah dilakukan tidak menggantikan pemeriksaan registrar dan merek dagang resmi sebelum nama dikunci untuk publik.

Dokumen ini adalah PRD kesembilan dalam keluarga alat desain Naufal. Delapan PRD sebelumnya — Paletheia, Iconietta, Lygopix, Gradfold, Quadpix, Diffusora, Glyphvox, dan Praximorph — sudah disetujui Naufal pada 19 Desember 2026. Pattix menyusul karena namanya baru diputuskan pada hari yang sama, setelah kedelapan PRD itu selesai. Dokumen ini disetujui Naufal pada 19 Desember 2026 sesudah sembilan keputusan khusus Pattix diputuskan pada hari yang sama. Sinkronisasi 20 Desember 2026 hanya memperjelas kontrak yang belum terdefinisi dari keputusan itu; aturan produk yang baru ditegaskan di sinkronisasi ini (aturan PNG §11.3, batas motif unggahan §10.1, skema token §11.5) ditandai sebagai aturan sinkronisasi, bukan vonis baru Naufal, dan tetap dapat diubahnya.

### 1.1 Keputusan yang sudah terkunci

Keputusan berikut ditetapkan Naufal pada 19 Desember 2026 dan berlaku untuk Pattix. Keputusan ini tidak ditanyakan ulang dalam dokumen ini:

1. Keluarga produk memakai satu domain halaman pusat dengan subdomain untuk tiap produk, misalnya `pattix.[domain-pusat]`. Nama dan domain halaman pusat belum diputuskan dan harus selesai sebelum rilis pertama.
2. Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1. Bahasa awal mengikuti bahasa browser, pengguna dapat menggantinya, dan alamat memakai `/id/` serta `/en/`.
3. Lisensi kode Pattix adalah AGPL-3.0, sama seperti Valchora dan produk saudara lainnya.
4. Hasil yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi. Aset yang diunggah pengguna dan font pihak ketiga tetap mengikuti hak serta lisensi aslinya.
5. Analitik hanya memakai hitungan agregat tanpa cookie, dibuat sendiri tanpa layanan pihak ketiga. Yang dicatat hanya kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan. Motif, gambar, hasil desain, teks pengguna, alamat IP tersimpan, dan sidik jari browser tidak dicatat. Sinyal Do Not Track dihormati.
6. Token desain memakai DTCG JSON versi **2025.10** (dipatok; bentuk objek untuk warna dan dimensi, bukan string draf lama) sebagai sumber utama, dengan ekspor CSS variables dan Tailwind v4.
7. Praximorph V1 menghasilkan design system dengan aturan lokal saja, tanpa API AI. AI adalah pemakai hasil Praximorph untuk membangun website, mobile app, dan game. Integrasi Pattix ke Praximorph tidak bergantung pada API AI eksternal.
8. Kerangka bersama keluarga produk: satu monorepo untuk semua produk; stack sama seperti Valchora (SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, adapter-static, tanpa server dan database); struktur sama dengan karakter tiap produk sendiri; tema terang dan gelap mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan; font antarmuka Manrope, mono JetBrains Mono, dan ikon Lucide, semuanya self-hosted; deploy di Vercel dengan satu proyek per subdomain dari monorepo yang sama; gerbang kualitas penuh sebelum tiap rilis (check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh di lebar desktop, tablet, dan ponsel).
9. Urutan bangun keluarga produk adalah produk kecil lebih dulu: kerangka bersama minimum, Diffusora, Quadpix, Gradfold, Lygopix, Paletheia, Pattix, Glyphvox, Iconietta, lalu Praximorph terakhir. Pattix dibangun sesudah Paletheia dan sebelum Glyphvox.
10. Motif unggahan sendiri (SVG/PNG milik pengguna) masuk V1, diproses lokal tanpa unggahan ke server, dengan batas ukuran berkas yang ditetapkan dan penjelasan bahwa hak aset tetap milik pengguna. Motif unggahan tidak ikut masuk tautan berbagi; berkas konfigurasi adalah jalan lengkapnya.
11. Pola dari gambar (foto utuh dibuat seamless) ditunda setelah V1.
12. Pustaka V1 berisi 60 motif bawaan dan 48 preset; preset dapat diubah penuh sesudah dipilih.
13. Ubin bawaan 512×512 piksel, dapat diubah 64–2048 piksel. Ekspor permukaan penuh PNG masuk V1 di samping ekspor ubin, dengan maksimum 7680×4320.
14. Simetri V1 adalah susunan dasar saja: grid, half-drop, half-brick, dan miring, ditambah cermin dan putar motif. Kelompok simetri wallpaper formal (17 kelompok) menyusul sebagai mode lanjutan setelah V1.
15. Pattix langsung membuka alat, dengan penjelasan, contoh, dan FAQ di bawah alat.
16. Riwayat 20 pola terakhir disimpan lokal di browser. Keadaan terakhir dipulihkan otomatis, tautan berbagi menang atas simpanan lokal, riwayat dapat dihapus, dan motif unggahan tidak disimpan dalam riwayat — yang disimpan pengaturannya saja.
17. Token pola ke Praximorph disediakan dalam kedua bentuk: ubin disematkan sebagai data di dalam token dan dirujuk sebagai berkas terpisah.

### 1.2 Asumsi yang belum menjadi keputusan final

Asumsi berikut dipakai agar PRD dapat ditulis secara konkret. Semuanya masih dapat diubah oleh Naufal, dan sembilan pertanyaan khusus Pattix sudah diputuskan dan masuk ke keputusan terkunci di atas; yang tersisa hanya nama dan domain halaman pusat:

1. Pattix adalah alat desain gratis yang berjalan di browser dan tidak mewajibkan akun, setara dengan produk lain dalam keluarga alat desain Naufal dan terhubung melalui halaman pusat.
2. Pembuatan, pratinjau, dan ekspor pola diproses lokal di browser pengguna. Pattix tidak mengunggah motif, gambar, atau state pengguna ke server untuk fungsi inti V1.
3. Pattix langsung membuka alat kerja, dengan penjelasan, contoh, dan FAQ di bawah alat, sesuai keputusan khusus Pattix.
4. Pattix menghasilkan pola dari 60 motif vektor bawaan yang digambar oleh mesin pola Pattix sendiri dan dari motif unggahan pengguna, bukan dari pustaka gambar stok.
5. Tidak ada statistik pasar, klaim jumlah pengguna, daftar pesaing, atau baseline metrik dalam dokumen ini karena data tersebut belum tersedia.

Jika salah satu asumsi berubah, bagian terkait dalam PRD harus diperbarui sebelum implementasi dimulai.

## 2. Ringkasan produk

Pattix membantu pengguna membuat pola berulang yang seamless — pola yang tepinya menyambung tanpa putus ketika ubin (tile) pola disusun berdampingan ke segala arah. Pengguna memilih atau menyusun motif, mengatur cara motif itu diulang (jarak, geseran, putaran, pencerminan, dan simetri), memberi warna, lalu melihat hasilnya sebagai permukaan penuh sebelum mengekspornya.

Hasil Pattix ditujukan untuk latar website dan aplikasi, tekstil dan kemasan, wallpaper, serta bahan design system yang diserahkan ke Praximorph. Karena itu keluaran utamanya bukan satu gambar besar, melainkan satu ubin pola yang benar secara geometris, disertai cara memakainya: berkas SVG dan PNG dari ubin, potongan CSS yang mengulang ubin itu sebagai latar, dan token desain yang mencatat pola beserta warnanya.

Produk ini tidak berhenti pada pilihan preset. Preset dan fitur acak membantu pengguna memulai, tetapi kontrol manual harus cukup jelas untuk menghasilkan pola yang disengaja, dapat diulang persis, dan dapat dipindahkan ke proyek lain tanpa kehilangan ketepatan sambungan tepinya.

Pattix dirancang sebagai alat kerja yang tenang dan langsung. Subdomain Pattix membuka alat kerja pada tampilan pertama, dengan penjelasan produk di bawah alat. Layar utama harus memperlihatkan permukaan pola dalam ukuran yang cukup besar untuk menilai ritme dan sambungannya, kontrol yang relevan, dan keluaran yang siap disalin atau diunduh tanpa memaksa pengguna melewati halaman pemasaran.

### 2.1 Bedanya Pattix dari produk saudara

Keluarga produk ini mempunyai beberapa alat yang sama-sama menghasilkan permukaan visual. Perbedaan tugasnya harus tegas agar pengguna tidak salah masuk dan agar tiap produk tidak melebar ke wilayah saudaranya:

- **Valchora** menghasilkan satu wallpaper utuh pada ukuran layar tertentu. Hasilnya adalah komposisi akhir yang dilihat sebagai satu gambar. Pattix menghasilkan satu ubin kecil yang dimaksudkan untuk diulang tanpa batas; komposisi akhirnya adalah permukaan, bukan satu bingkai.
- **Gradfold** menghasilkan peralihan warna yang mulus. Gradfold tidak mempunyai motif dan tidak mengurus pengulangan. Pattix mempunyai motif yang diskret dan berulang; warna di dalam Pattix adalah warna bidang dan garis motif, bukan peralihan.
- **Paletheia** memasok warna. Pattix memakai warna dari Paletheia, bukan menggantikan pembuatan palet.
- **Iconietta** menghasilkan satu tanda yang dibaca pada ukuran kecil. Motif Pattix sebaliknya memang dirancang untuk hilang sebagai individu dan terbaca sebagai tekstur atau ritme permukaan.
- **Praximorph** menerima pola Pattix sebagai salah satu bahan design system, bersama warna dari Paletheia, gradien dari Gradfold, bayangan dari Diffusora, dan huruf dari Glyphvox.

Batas ini juga berarti Pattix tidak perlu menjadi editor wallpaper, editor gradien, atau editor ikon. Bila pengguna membutuhkan hasil akhir berupa wallpaper, alur yang benar adalah membuat pola di Pattix lalu memakainya sebagai bahan di tempat lain, atau langsung memakai Valchora.

## 3. Masalah yang diselesaikan

Membuat pola berulang yang benar terlihat sederhana sampai pengguna mencobanya sendiri:

- Motif yang dipotong di tepi ubin tidak menyambung dengan pasangannya di tepi seberang, sehingga muncul garis putus atau motif setengah yang tidak disengaja.
- Pola yang terlihat baik sebagai satu ubin dapat terasa terlalu ramai, terlalu kosong, atau membentuk garis dan gumpalan yang tidak diinginkan ketika diulang menjadi permukaan penuh.
- Jarak antar motif, geseran baris, dan putaran motif sulit dinilai tanpa pratinjau permukaan yang sebenarnya.
- Warna pola sulit dinilai terpisah dari latarnya; pola yang sama dapat terbaca lembut di atas latar terang dan berisik di atas latar gelap.
- Hasil pola sering hanya tersedia sebagai gambar besar. Pengguna yang membutuhkan ubin kecil untuk CSS, tekstil, atau cetak harus memotong dan memeriksa sambungannya sendiri.
- Potongan CSS untuk latar berulang harus ditulis manual, termasuk ukuran ubin dan pengulangannya, dan mudah tidak cocok dengan berkas ubinnya.
- Pola acak dari alat lain sering tidak dapat diulang persis karena tidak ada seed atau state yang dapat dibagikan.
- Motif dari sumber lain dapat membawa lisensi yang tidak jelas, sehingga pengguna ragu memakainya untuk pekerjaan komersial.

Pattix menyelesaikan masalah tersebut dengan mesin pola yang menjamin sambungan tepi secara geometris, pratinjau permukaan penuh yang jujur, kontrol pengulangan yang eksplisit, warna yang dapat diambil dari Paletheia, state yang dapat dibagikan dan diulang, serta keluaran ubin dan CSS yang saling cocok.

## 4. Target pengguna

### 4.1 Pengguna utama

1. **Desainer antarmuka** yang membutuhkan tekstur atau pola latar untuk website, aplikasi, hero, kartu, dan bagian kosong antarmuka.
2. **Pengembang web dan aplikasi** yang membutuhkan ubin pola kecil beserta CSS yang dapat langsung ditempel ke proyek, tanpa berkas gambar besar.
3. **Desainer grafis dan pembuat konten** yang membutuhkan pola untuk kemasan, sampul, poster, dan aset media sosial.
4. **Perajin dan desainer tekstil skala kecil** yang membutuhkan pola berulang untuk kain, kertas kado, dan cetakan, dalam bentuk berkas yang dapat dicetak berulang.
5. **Pengguna AI untuk membangun website, mobile apps, dan game** yang membutuhkan pola terstruktur untuk dimasukkan ke design system melalui Praximorph.
6. **Pengguna umum** yang ingin membuat latar atau wallpaper berpola tanpa mempelajari teori simetri secara mendalam.

### 4.2 Kebutuhan bersama

Semua pengguna utama membutuhkan:

- kepastian bahwa pola benar-benar menyambung di semua tepi sebelum diekspor;
- pratinjau permukaan penuh, bukan hanya satu ubin;
- kontrol yang tidak menyembunyikan nilai penting seperti ukuran ubin dan jarak motif;
- keluaran yang dapat dipakai ulang di proyek lain;
- proses cepat tanpa akun;
- kepastian bahwa berkas dan state tidak diunggah tanpa kebutuhan;
- kejelasan hak pakai hasil, terutama untuk pekerjaan komersial;
- bahasa yang menjelaskan akibat pilihan pengulangan tanpa jargon berlebihan.

### 4.3 Bukan target utama V1

Pattix V1 tidak ditujukan untuk:

- editor gambar raster atau editor vektor lengkap;
- perangkat lunak CAD tekstil dan pola pakaian profesional;
- alat kolaborasi tim dengan komentar dan riwayat versi bersama;
- pustaka aset publik dengan unggahan komunitas;
- generator identitas merek lengkap;
- alat animasi pola yang kompleks;
- pengganti perangkat lunak desain profesional.

## 5. Tujuan dan non-tujuan

### 5.1 Tujuan V1

1. Pengguna dapat membuat pola berulang seamless dari awal tanpa akun.
2. Setiap pola yang dihasilkan Pattix menyambung dengan benar di keempat tepi ubinnya, pada semua pengaturan pengulangan yang disediakan.
3. Pengguna dapat memilih motif dari pustaka motif bawaan dan mengatur ukuran, jarak, geseran, putaran, dan pencerminan pengulangannya.
4. Pengguna dapat mengatur warna motif dan warna latar, termasuk mengambil palet dari Paletheia.
5. Pengguna dapat melihat pola sebagai permukaan penuh pada beberapa konteks pemakaian sebelum mengekspor.
6. Pengguna dapat mengekspor ubin pola sebagai SVG dan PNG, menyalin CSS latar berulang yang cocok dengan ubin itu, dan mengekspor token DTCG JSON, CSS variables, dan Tailwind v4.
7. Pengguna dapat membagikan tautan yang memulihkan state pola yang sama persis.
8. Pengguna dapat memakai fitur acak terkendali dengan seed, tanpa kehilangan kemampuan mengunci bagian yang sudah disukai.
9. Pattix dapat menerima palet dari Paletheia dan mengirim pola terstruktur ke Praximorph melalui DTCG JSON 2025.10.
10. Seluruh fungsi inti bekerja lokal di browser dan dapat digunakan pada desktop, tablet, dan ponsel.

### 5.2 Non-tujuan V1

V1 tidak bertujuan untuk:

- menyediakan akun, sinkronisasi cloud, atau ruang kerja tim;
- menyimpan riwayat pola di server;
- menyediakan marketplace atau galeri publik;
- menghasilkan seluruh identitas visual dari satu pola;
- mengedit foto atau mengubah foto utuh menjadi pola seamless secara otomatis; pola dari gambar ditunda setelah V1;
- menyediakan animasi, video, atau shader interaktif sebagai keluaran utama;
- menjamin kesamaan warna mutlak pada semua layar, printer, kain, dan perangkat;
- menggantikan pemeriksaan cetak dan produksi manual pada produk akhir pengguna.

## 6. Prinsip produk

### 6.1 Sambungan tepi adalah janji utama

Nilai Pattix berdiri atau runtuh pada satu hal: pola harus menyambung. Mesin pola harus menjamin sambungan itu secara geometris untuk setiap kombinasi pengaturan yang disediakan, bukan mengandalkan pengguna memeriksa dan menggeser motif sendiri. Bila suatu pengaturan tidak dapat dijamin menyambung, pengaturan itu tidak disediakan, atau diberi peringatan yang jelas sebelum ekspor.

### 6.2 Permukaan, bukan ubin, yang dinilai

Pengguna menilai ritme, keramaian, dan garis-garis yang terbentuk pada permukaan penuh. Pratinjau utama karena itu menampilkan pengulangan dalam jumlah yang cukup, dan ubin tunggal hanya menjadi tampilan pendamping untuk memeriksa tepi. Keputusan desain tidak boleh diambil hanya dari tampilan satu ubin.

### 6.3 Motif adalah bahan utama

Tampilan Pattix harus lahir dari pola yang sedang dibuat. Warna dan dekorasi antarmuka tidak boleh bersaing dengan motif pengguna. Antarmuka yang tenang membuat warna dan ritme pola dapat dinilai apa adanya, di mode terang maupun gelap.

### 6.4 Kontrol terlihat, nilai tidak disembunyikan

Ukuran ubin, ukuran motif, jarak, geseran, sudut, dan warna adalah nilai yang menentukan hasil akhir di proyek pengguna. Nilai itu harus terlihat sebagai angka yang dapat diubah, bukan hanya sebagai posisi slider. Keluaran CSS dan token harus memuat nilai yang sama dengan yang terlihat di editor.

### 6.5 Acak boleh membantu, bukan mengambil alih

Fitur acak dan preset adalah titik awal. Setiap hasil acak harus dapat diulang dari seed-nya, diedit manual sesudahnya, dan dibagikan sebagai state. Pengguna harus dapat mengunci motif, warna, atau pengulangan yang sudah disukai sebelum mengacak sisanya.

### 6.6 Keluaran harus jujur

Berkas ubin, potongan CSS, dan token yang diekspor harus menghasilkan permukaan yang sama dengan pratinjau. Pattix tidak boleh mengekspor gambar besar yang menyembunyikan ubin yang sebenarnya rusak, dan tidak boleh mengklaim pola seamless bila sambungannya belum terbukti oleh pengujian mesin pola.

### 6.7 Lokal dan tanpa akun

Pembuatan, pratinjau, dan ekspor pola berjalan di perangkat pengguna. Tidak ada akun, tidak ada unggahan motif atau gambar ke server untuk fungsi inti, dan tidak ada pelacakan per orang.

### 6.8 Aksesibilitas bukan lapisan tambahan

Editor pola adalah alat visual, tetapi pengoperasiannya tidak boleh hanya bergantung pada penglihatan dan gerakan tetikus yang presisi. Setiap pengaturan harus dapat dicapai dan diubah dengan keyboard, dengan nilai angka yang terbaca teknologi bantu.

## 7. User story

### 7.1 Membuat pola dasar

Sebagai desainer antarmuka, saya ingin memilih motif dan melihatnya berulang menjadi permukaan penuh, agar saya dapat menilai apakah pola itu cocok sebagai latar sebelum mengekspornya.

### 7.2 Mengatur pengulangan

Sebagai desainer grafis, saya ingin mengatur jarak, geseran baris, dan putaran motif, agar ritme pola dapat dibuat rapat, renggang, lurus, atau miring sesuai kebutuhan.

### 7.3 Memastikan sambungan tepi

Sebagai pengembang web, saya ingin yakin bahwa ubin yang saya unduh menyambung tanpa garis putus, agar latar website saya tidak memperlihatkan jahitan yang tidak disengaja.

### 7.4 Memberi warna dari palet yang sudah ada

Sebagai desainer produk, saya ingin mengambil palet dari Paletheia dan menerapkannya ke motif dan latar, agar pola saya sejalan dengan warna produk yang sedang saya bangun.

### 7.5 Menilai konteks pemakaian

Sebagai pembuat konten, saya ingin melihat pola pada bidang besar, kartu, kemasan, dan layar ponsel, agar saya tahu pola itu tetap terbaca baik pada ukuran pemakaian sebenarnya.

### 7.6 Menyalin CSS

Sebagai pengembang web, saya ingin menyalin CSS latar berulang yang sudah cocok dengan ubin pola saya, agar saya tidak perlu menulis dan memeriksa `background-size` dan `background-repeat` sendiri.

### 7.7 Mengekspor aset

Sebagai perajin tekstil, saya ingin mengekspor ubin pola sebagai PNG dan SVG pada ukuran yang saya tentukan, agar pola dapat dicetak berulang tanpa sambungan yang rusak.

### 7.8 Mengacak dengan kendali

Sebagai pengguna umum, saya ingin mengacak pola sampai menemukan yang saya sukai, mengunci warnanya, lalu mengacak motifnya saja, agar saya tidak kehilangan bagian yang sudah cocok.

### 7.9 Mengirim ke design system

Sebagai pengguna Praximorph, saya ingin mengirim pola beserta warnanya sebagai token terstruktur, agar AI yang membangun website saya memakai pola yang sama dengan yang saya buat.

### 7.10 Membagikan hasil

Sebagai desainer, saya ingin membagikan tautan yang membuka pola yang sama persis di perangkat orang lain, agar rekan saya dapat melihat dan melanjutkan pola itu tanpa berkas tambahan.

## 8. Ruang lingkup V1

### 8.1 Termasuk dalam V1

1. Pustaka 60 motif bawaan yang digambar oleh mesin pola Pattix, terkelompok menurut karakter motif, misalnya geometris, garis, titik, organik, dan ornamen sederhana, ditambah motif unggahan sendiri (SVG/PNG milik pengguna) yang diproses lokal.
2. Editor motif dengan pengaturan ukuran motif, ketebalan garis bila motif bergaris, dan varian bentuk bila motif menyediakannya.
3. Pengaturan pengulangan: jarak horizontal dan vertikal, geseran baris dan kolom, putaran motif, pencerminan, dan jenis susunan pengulangan.
4. Susunan pengulangan dasar: grid lurus, half-drop, half-brick, dan miring, ditambah cermin dan putar motif. Kelompok simetri wallpaper formal tidak termasuk V1.
5. Warna motif dan warna latar, dengan dukungan lebih dari satu warna motif bila motif mempunyai lebih dari satu bidang warna.
6. Impor palet dari Paletheia melalui tautan state dan berkas JSON, mengikuti pola integrasi yang sudah diputuskan untuk Gradfold.
7. Pratinjau permukaan penuh dengan pengaturan jumlah pengulangan dan perbesaran, ditambah tampilan satu ubin untuk memeriksa tepi.
8. Pratinjau kontekstual pada beberapa permukaan contoh.
9. 48 preset pola yang dapat diubah penuh sesudah dipilih.
10. Fitur acak terkendali dengan seed dan penguncian bagian.
11. Undo dan redo untuk perubahan editor.
12. Ekspor ubin (bawaan 512×512, dapat diubah 64–2048) sebagai SVG dan PNG, ekspor permukaan penuh PNG maksimum 7680×4320, salin CSS latar berulang, dan ekspor token DTCG JSON, CSS variables, serta Tailwind v4.
13. Berbagi state melalui URL berversi (motif unggahan tidak ikut tautan; berkas konfigurasi jalan lengkapnya), penyimpanan lokal keadaan terakhir, dan riwayat 20 pola terakhir di browser.
14. Pengiriman pola terstruktur ke Praximorph.
15. Antarmuka bahasa Indonesia dan Inggris, tema terang dan gelap, dan pemakaian pada desktop, tablet, dan ponsel.

### 8.2 Prioritas fitur

Prioritas berikut adalah urutan kepentingan untuk V1, bukan janji tanggal:

1. **Mesin pola dan jaminan sambungan tepi.** Tanpa ini Pattix tidak mempunyai alasan untuk ada.
2. **Pratinjau permukaan penuh.** Pengguna harus dapat menilai pola sebagaimana pola itu akan dipakai.
3. **Ekspor ubin SVG/PNG dan CSS.** Keluaran adalah tujuan akhir pemakaian alat.
4. **Editor motif, pengulangan, dan warna.** Kontrol inti yang membuat pola dapat disengaja.
5. **Preset dan acak terkendali.** Membantu memulai, tetapi tidak menggantikan kontrol manual.
6. **Berbagi state dan simpan lokal.** Membuat hasil dapat diulang dan dilanjutkan.
7. **Integrasi Paletheia dan Praximorph.** Menghubungkan Pattix ke keluarga produk.
8. **Pratinjau kontekstual lanjutan.** Membantu penilaian, setelah permukaan dasar terbukti benar.

### 8.3 Di luar ruang lingkup V1

- Akun pengguna, penyimpanan proyek di cloud, kolaborasi, dan komentar.
- Marketplace, galeri publik, dan pustaka motif komunitas.
- Editor vektor lengkap untuk menggambar motif bebas dari nol. Motif unggahan sendiri masuk V1, tetapi menggambar motif bebas di dalam Pattix tidak.
- Pengubahan foto utuh menjadi pola seamless secara otomatis; ditunda setelah V1.
- Animasi pola, video, dan shader interaktif sebagai keluaran.
- Ekspor ke format CAD tekstil dan pola pakaian.
- Plugin untuk alat desain lain dan API publik.
- Rekomendasi pola berbasis AI.
- Pembuatan design system lengkap; itu tugas Praximorph.
- Jaminan hasil cetak, hasil sablon, atau hasil produksi tekstil.

Fitur di luar ruang lingkup dapat dipertimbangkan setelah V1 terbukti berguna dan setelah keputusan produk berikutnya dibuat.

## 9. Alur UX

### 9.1 Masuk ke Pattix

Pengguna yang membuka subdomain Pattix langsung melihat alat kerja: permukaan pola yang sudah terisi pola awal yang layak, kontrol motif, pengulangan, dan warna, serta tindakan salin dan ekspor. Penjelasan produk, contoh pemakaian, dan FAQ berada di bawah alat. Pengguna tidak diwajibkan membaca penjelasan itu untuk mulai bekerja, dan tidak ada gerbang akun atau langganan.

Pola awal yang tampil saat pertama dibuka harus memperlihatkan kemampuan Pattix dengan jujur: motif yang terbaca, pengulangan yang menyambung, dan warna yang tenang. Pola awal itu adalah contoh yang dapat diubah, bukan hasil yang diklaim sebagai karya pengguna.

### 9.2 Membuat pola

Alur dasar pembuatan pola adalah:

1. Pengguna memilih motif dari pustaka atau preset.
2. Pengguna mengatur ukuran motif dan jarak pengulangan sambil melihat permukaan berubah.
3. Pengguna memilih susunan pengulangan dan mengatur geseran, putaran, atau pencerminan bila diperlukan.
4. Pengguna mengatur warna motif dan latar, atau menerapkan palet dari Paletheia.
5. Pengguna memeriksa permukaan pada perbesaran dan konteks yang berbeda, termasuk tampilan satu ubin untuk memastikan tepi.
6. Pengguna menyalin CSS atau mengekspor ubin dan token.

Setiap perubahan kontrol harus langsung terlihat pada pratinjau permukaan. Tidak ada tombol terapkan yang memisahkan pengaturan dari hasilnya.

### 9.3 Menggunakan preset

Preset ditampilkan sebagai permukaan pola kecil yang sebenarnya, bukan ikon atau nama saja, agar pengguna menilai ritme dan warnanya sebelum memilih. Memilih preset menerapkan seluruh pengaturannya ke editor; sesudah itu semua nilai preset tampil dan dapat diubah seperti pola buatan sendiri. Undo harus dapat mengembalikan keadaan sebelum preset diterapkan.

### 9.4 Mengacak pola

Tombol acak menghasilkan kombinasi motif, pengulangan, dan warna baru dari seed yang terlihat dan dapat diubah. Pengguna dapat mengunci motif, warna, atau pengulangan sebelum mengacak, sehingga hanya bagian yang tidak terkunci yang berubah. Hasil acak yang sama harus dapat diulang dari seed dan state yang sama.

### 9.5 Menyalin dan mengekspor

Tindakan salin dan ekspor harus dapat ditemukan tanpa membuka menu yang dalam. Pengguna memilih format keluaran, melihat ringkasan nilai yang akan keluar (ukuran ubin, format, dan nama berkas), lalu menyalin atau mengunduh. Bila clipboard ditolak browser, teks keluaran tetap ditampilkan agar dapat disalin manual.

### 9.6 Membagikan state

Pengguna dapat menyalin tautan yang memuat state pola. Membuka tautan itu memulihkan motif, pengulangan, warna, dan seed yang sama. State dari tautan menang atas simpanan lokal, mengikuti pola yang sudah diputuskan untuk Diffusora dan Gradfold.

### 9.7 Keadaan kosong dan kesalahan

Pattix tidak mempunyai keadaan kosong yang menghalangi pekerjaan: alat selalu membuka dengan pola yang dapat diubah. Kesalahan yang mungkin terjadi adalah state URL yang rusak, berkas impor palet yang tidak valid, dan nilai pengaturan di luar rentang. Setiap kesalahan harus dijelaskan dengan bahasa sederhana, menyebut penyebabnya, dan tidak menghapus pola yang sedang dikerjakan pengguna.

## 10. Fitur rinci

### 10.1 Jenis motif

Motif adalah unsur gambar yang diulang. Pustaka motif bawaan Pattix digambar oleh mesin pola sendiri sebagai bentuk vektor, sehingga setiap motif dapat diskalakan, diwarnai, dan dipotong di tepi ubin secara tepat. Kelompok motif yang diusulkan untuk V1:

- **Geometris:** lingkaran, cincin, belah ketupat, segitiga, segi enam, kotak, dan variannya.
- **Garis:** garis lurus, garis bergelombang, lengkung, dan arsiran.
- **Titik:** titik tunggal, gugus titik, dan titik dengan ukuran bertingkat.
- **Organik:** daun sederhana, kelopak, tetes, dan bentuk melengkung bebas yang tetap digambar sebagai vektor terkendali.
- **Ornamen sederhana:** bintang, salib, plus, dan motif simetris kecil lainnya.

Setiap motif harus menyatakan dengan jelas bidang warnanya: motif satu warna, motif dua warna, dan motif bergaris dengan warna garis dan warna isi yang terpisah. Motif yang tidak dapat dijamin menyambung pada semua susunan pengulangan yang disediakan tidak boleh masuk pustaka V1.

Jumlah motif bawaan V1 adalah 60. Pengelompokan finalnya mengikuti karakter motif di atas.

Selain motif bawaan, pengguna dapat memakai motif unggahan sendiri berupa berkas SVG atau PNG miliknya sebagai motif yang diulang. Berkas itu diproses lokal di browser dan tidak diunggah ke server. Antarmuka menjelaskan bahwa hak atas aset unggahan tetap milik pengguna dan Pattix tidak menjamin aset itu bebas dipakai. Motif unggahan tidak ikut masuk tautan berbagi dan tidak disimpan dalam riwayat lokal; berkas konfigurasi adalah jalan lengkap untuk memindahkan pola bermotif unggahan (lihat §11.6).

Kontrak motif unggahan V1 (batas ditegaskan pada sinkronisasi 2026-12-20 dan dinyatakan di antarmuka sebelum berkas dipilih):

- **Batas:** SVG maksimum 2 MB dan 5.000 elemen; PNG maksimum 10 MB, maksimum 4096×4096 piksel dan 16 megapiksel. Berkas di luar batas, berkas yang gagal didekode, dan berkas yang isinya tidak cocok dengan ekstensinya ditolak dengan pesan yang menyebut batas atau penyebabnya; pola yang sedang dikerjakan tidak berubah. Batas ini juga batas memori: dekode PNG unggahan dihitung dalam gerbang pembuktian memori ponsel (§11.3, §15).
- **Warna:** warna asli motif unggahan dipertahankan apa adanya secara bawaan. Pewarnaan ulang hanya tersedia bila SVG satu warna atau memakai `currentColor`, dan saat itu bidang warna motif di editor mengendalikan warna tersebut; SVG banyak warna dan PNG tidak diwarnai ulang di V1 — kontrol warna motif untuknya dinonaktifkan dengan penjelasan, sedangkan warna latar dan opacity motif tetap dapat diatur. Alfa PNG dan SVG dipertahankan; latar pola adalah bidang terpisah di belakang motif.
- **Geometri:** kotak motif diambil dari `viewBox` SVG (wajib ada, atau `width`/`height` yang dapat dibaca) atau dimensi piksel PNG, rasio aspek dipertahankan, dan motif diperlakukan sebagai cap (*stamp*) pada kisi pengulangan §10.3: bagian yang melewati tepi ubin dibungkus ke tepi seberang sama seperti motif bawaan. Motif unggahan tidak pernah diubah bentuknya agar "jadi seamless" — yang dijamin Pattix adalah pengulangannya, bukan isi motifnya.
- **Sanitasi SVG:** SVG unggahan adalah masukan tidak tepercaya dan tidak pernah disisipkan mentah ke DOM. Berkas diurai sebagai XML lalu disaring dengan daftar-izin elemen dan atribut gambar statis; yang ditolak (berkas ditolak utuh dengan pesan, bukan dibersihkan diam-diam sampai berubah rupa) antara lain: `script`, `foreignObject`, `animate`/`set` dan animasi SMIL lain, atribut peristiwa (`on*`), `href`/`xlink:href` selain rujukan fragmen internal (`#id`), `style` atau CSS yang memuat `url(...)` eksternal atau `@import`, gambar dan font eksternal, serta URL `javascript:` dan `data:` selain tidak ada pengecualian di V1. Salinan hasil saringan itulah yang dipakai untuk pratinjau dan ekspor; berkas asli pengguna tidak diubah. Muatan uji sanitasi (skrip, `foreignObject`, rujukan eksternal, CSS `url`) adalah bagian dari tes rilis §12.

### 10.2 Editor motif

Editor motif mengatur unsur yang diulang sebelum pengulangan diterapkan:

- pilihan motif;
- ukuran motif relatif terhadap ubin;
- ketebalan garis untuk motif bergaris;
- putaran motif;
- pencerminan motif;
- varian bentuk bila motif menyediakannya.

Nilai ukuran motif harus ditampilkan sebagai angka dan slider yang saling mengikuti. Mengubah ukuran motif tidak boleh diam-diam mengubah ukuran ubin atau jarak pengulangan; akibat setiap kontrol harus dapat diramalkan pengguna.

### 10.3 Pengulangan dan simetri

Pengulangan menentukan bagaimana motif disusun menjadi permukaan. Pengaturan yang disediakan V1:

- **Susunan dasar:** grid lurus, geser setengah baris (half-drop), geser setengah kolom (half-brick), dan susunan miring (diagonal).
- **Jarak:** jarak horizontal dan vertikal antar motif, dapat dikunci bersama atau diatur terpisah.
- **Geseran:** besar geseran baris atau kolom pada susunan bergeser, dinyatakan sebagai pecahan dari jarak pengulangan.
- **Putaran dan pencerminan pengulangan:** motif pada posisi berselang-seling dapat diputar atau dicerminkan mengikuti susunan yang dipilih.
- **Ukuran ubin:** lebar dan tinggi ubin hasil dalam piksel, bawaan 512×512 dan dapat diubah 64–2048.

Mesin pola bertanggung jawab membungkus (wrap) setiap bagian motif yang melewati tepi ubin ke tepi seberangnya, termasuk pada susunan bergeser dan miring. Pengguna tidak pernah diminta menggambar pasangan potongan motif sendiri.

#### Geometri seamless: kisi (lattice) dan unit repeat

"Seamless" di Pattix didefinisikan secara geometris, bukan sebagai kesan visual. Pola adalah fungsi periodik: menggeser permukaan sejauh lebar ubin `W` atau tinggi ubin `H` menghasilkan permukaan yang sama persis. Ubin ekspor adalah satu **unit repeat** persegi panjang `W×H` (bawaan 512×512, tiap sisi 64–2048) yang tepi berhadapannya teridentifikasi oleh translasi `(W, 0)` dan `(0, H)`. Posisi motif membentuk kisi yang dibangkitkan vektor basis susunan terpilih, dengan jarak antar-motif `dx` (horizontal) dan `dy` (vertikal) serta jumlah pengulangan utuh `nx`, `ny` di dalam satu unit repeat:

| Susunan | Posisi motif | Syarat unit repeat |
| --- | --- | --- |
| Grid | `(i·dx, j·dy)` | `W = nx·dx`, `H = ny·dy` |
| Half-drop | kolom `i` digeser vertikal `(i mod 2)·dy/2` | `nx` genap, `H = ny·dy` |
| Half-brick | baris `j` digeser horizontal `(j mod 2)·dx/2` | `ny` genap, `W = nx·dx` |
| Miring | kisi diagonal dari basis `(dx, dy)` dan `(dx, −dy)` | `W` kelipatan `2·dx`, `H` kelipatan `2·dy` |

Konsekuensi yang mengikat editor dan ekspor:

- Jarak yang benar-benar dipakai selalu `dx = W/nx` dan `dy = H/ny` dengan `nx`, `ny` bilangan bulat ≥ 1 (dan genap bila tabel di atas mensyaratkannya). Kontrol jarak mengubah `nx`/`ny` dan menampilkan jarak sebenarnya sebagai angka; jarak tidak pernah dibiarkan tidak membagi ubin, karena itu merusak ritme di sambungan walaupun potongan motifnya terbungkus.
- Cermin dan putar berselang-seling adalah pola transformasi di atas kisi dan harus ikut periodik terhadap unit repeat. Bila paritasnya menuntut, mesin memperbesar unit repeat (menggandakan jumlah pengulangan pada sumbu terkait) atau menonaktifkan kombinasi itu dengan penjelasan, dan ukuran ubin hasil selalu ditampilkan sebelum ekspor. Kombinasi yang tidak periodik tidak pernah diekspor diam-diam.
- Setiap motif — bawaan maupun unggahan — digambar pada semua posisi kisi yang kotaknya memotong ubin, ditambah salinan terbungkus bergeser kelipatan `(W, 0)` dan `(0, H)` termasuk keempat sudut, lalu dipotong tepat pada batas ubin. Motif yang lebih besar dari satu sel atau dari ubin tetap mengikuti aturan yang sama.
- Koordinat SVG dipertahankan sebagai bilangan rasional dari `W`, `H`, `nx`, `ny` dengan presisi yang tidak menggeser tepi; pembulatan yang memutus sambungan adalah cacat, bukan toleransi.
- **Gerbang tes 3×3:** sebelum rilis, dan setiap kali motif atau susunan ditambah, tes otomatis menyusun ubin ekspor 3×3 dan membandingkannya dengan permukaan yang digambar langsung dari kisi pada bidang `3W×3H`. Keduanya harus sama (SVG secara geometris; PNG per piksel dalam toleransi rasterisasi yang dinyatakan di tes) untuk seluruh 60 motif × 4 susunan × kombinasi cermin/putar yang disediakan, termasuk kasus motif memotong satu tepi, dua tepi, dan sudut. Tes ini adalah gerbang rilis: gagal berarti motif atau susunan itu tidak dirilis, bukan diberi peringatan.

Simetri V1 adalah susunan dasar di atas saja, ditambah cermin dan putar motif. Kelompok simetri wallpaper formal (17 kelompok) menyusul sebagai mode lanjutan setelah V1 dan tidak dijanjikan di V1.

### 10.4 Warna

Warna pola terdiri dari warna latar dan satu atau lebih warna motif. Pengaturan warna V1:

- pemilih warna untuk latar dan setiap bidang warna motif, dengan nilai HEX yang terlihat dan dapat diketik;
- opacity untuk warna motif, dengan pratinjau yang memperlihatkan akibatnya di atas latar;
- penerapan palet dari Paletheia melalui tautan state dan berkas JSON, dengan pemetaan warna palet ke bidang warna pola yang dapat diubah pengguna;
- pertukaran cepat antara warna motif dan warna latar;
- peringatan bila warna motif dan latar terlalu mirip sehingga pola sulit dibedakan, tanpa menghalangi ekspor.

Warna yang dipilih pengguna tidak boleh berubah hanya karena tema antarmuka diganti. Area pratinjau pola harus netral di mode terang dan gelap agar warna dinilai apa adanya.

### 10.5 Pratinjau seamless

Pratinjau adalah alat bukti utama Pattix. Ketentuan pratinjau V1:

- Pratinjau utama menampilkan permukaan pola dengan pengulangan yang cukup banyak untuk menilai ritme, keramaian, dan garis yang terbentuk.
- Pengguna dapat mengatur perbesaran pratinjau dan jumlah pengulangan yang terlihat tanpa mengubah pola itu sendiri.
- Tampilan satu ubin tersedia untuk memeriksa tepi, lengkap dengan penanda batas ubin yang dapat dinyalakan dan dimatikan.
- Pratinjau harus digambar dari ubin yang sama dengan yang akan diekspor, bukan dari gambar terpisah yang dapat berbeda.
- Pratinjau kontekstual menampilkan pola pada beberapa permukaan contoh, misalnya bidang latar besar, kartu antarmuka, kemasan sederhana, dan layar ponsel. Jumlah dan jenis konteksnya mengikuti keputusan implementasi, dengan syarat konteks itu tidak mengklaim hasil produksi nyata.

### 10.6 Preset

Preset adalah pola utuh yang siap diubah: motif, pengulangan, dan warna dalam satu pilihan. Ketentuan preset V1:

- preset ditampilkan sebagai permukaan pola sebenarnya dalam ukuran kecil;
- preset menyatakan motif dan susunan pengulangannya;
- memilih preset menerapkan seluruh nilainya ke editor dan semua nilai itu dapat diubah;
- preset harus menjaga keberagaman karakter — rapat dan renggang, geometris dan organik, terang dan gelap — bukan sekadar variasi warna dari pola yang sama;
- jumlah preset V1 adalah 48.

### 10.7 Acak terkendali

Fitur acak menghasilkan pola baru dari seed. Ketentuannya:

- seed terlihat, dapat diketik, dan menghasilkan pola yang sama setiap kali dipakai dengan pengaturan kunci yang sama;
- pengguna dapat mengunci motif, pengulangan, dan warna secara terpisah;
- hasil acak selalu menyambung; keacakan tidak boleh menghasilkan pola yang rusak tepinya;
- hasil acak masuk ke riwayat undo seperti perubahan manual.

### 10.8 Undo, redo, dan reset

Setiap perubahan editor, preset, dan hasil acak masuk ke riwayat undo dan redo dalam sesi yang sama. Reset mengembalikan pola ke keadaan awal dan menghapus simpanan lokal, mengikuti pola yang sudah diputuskan untuk Diffusora. Reset harus dapat dibatalkan dengan undo bila memungkinkan, atau diberi konfirmasi bila tidak.

### 10.9 Bahasa dan tema antarmuka

Antarmuka tersedia dalam bahasa Indonesia dan Inggris sejak V1, dengan alamat `/id/` dan `/en/`, bahasa awal mengikuti browser, dan pilihan bahasa yang tersimpan. Istilah teknis yang dipertahankan — misalnya *seamless*, *tile*, dan nama susunan pengulangan — diberi penjelasan singkat dalam bahasa Indonesia saat pertama muncul, mengikuti keputusan label yang sudah dibuat untuk Gradfold.

Tema terang dan gelap mengikuti pengaturan perangkat dengan pilihan manual yang tersimpan dan berlaku di seluruh keluarga produk. Mengganti tema tidak mengubah warna pola pengguna.

## 11. Input, output, dan ekspor

### 11.1 Input

Input V1 berasal dari:

- pilihan motif, preset, dan pengaturan editor;
- nilai angka dan warna yang diketik pengguna;
- seed untuk fitur acak;
- palet dari Paletheia melalui tautan state atau berkas JSON;
- state pola dari URL berbagi;
- simpanan lokal keadaan terakhir dan riwayat 20 pola terakhir di browser;
- motif unggahan sendiri berupa berkas SVG atau PNG milik pengguna, diproses lokal dengan batas ukuran berkas yang ditetapkan; hak atas berkas itu tetap milik pengguna.

Pola dari gambar (foto utuh dibuat seamless) tidak termasuk input V1 dan ditunda setelah V1.

### 11.2 Ekspor SVG

Ekspor SVG menghasilkan satu ubin pola sebagai berkas vektor. Ketentuannya:

- ubin SVG menyambung dengan benar ketika diulang ke segala arah;
- ukuran ubin dinyatakan eksplisit dalam berkas;
- warna motif dan latar dipertahankan sebagai nilai yang sama dengan editor;
- berkas tidak bergantung pada font atau aset eksternal;
- nama berkas bawaan menyatakan bahwa berkas itu adalah ubin pola, misalnya `pattix-tile.svg`, dan dapat diubah pengguna.

### 11.3 Ekspor PNG

Ekspor PNG mempunyai dua mode yang dibedakan tegas di antarmuka. Aturan berikut adalah aturan produk yang ditegaskan pada sinkronisasi 2026-12-20 agar konsisten dengan geometri §10.3, bukan vonis baru Naufal:

- **Mode ubin:** PNG tepat `W×H` piksel mengikuti ukuran ubin terpilih (tiap sisi 64–2048, bawaan 512×512). Inilah berkas yang diulang tanpa batas. Mengubah ukuran ubin menskalakan motif dan jarak secara proporsional dengan `nx`, `ny` tetap, dan nilai barunya ditampilkan sebelum ekspor.
- **Mode permukaan penuh:** PNG bidang utuh, misalnya untuk wallpaper atau sampul, maksimum 7680×4320, digambar langsung dari kisi pada resolusi tujuan (bukan memperbesar bitmap ubin). Ukuran permukaan **tidak wajib kelipatan ubin**: bidang itu adalah potongan permukaan periodik, sambungan di dalamnya tetap tepat pada ukuran berapa pun. Yang berbeda hanyalah apakah gambar utuh itu sendiri dapat diulang sebagai ubin — hanya bila lebarnya kelipatan `W` dan tingginya kelipatan `H`. Antarmuka menyatakan status itu ("dapat diulang sebagai ubin" atau "potongan permukaan") dan menyediakan tindakan membulatkan ukuran ke kelipatan ubin terdekat di dalam batas maksimum. Tidak ada peringatan "sambungan rusak" untuk ukuran bukan kelipatan, karena peringatan itu tidak benar untuk potongan permukaan.
- Rasterisasi sadar-bungkus: piksel di tepi ubin dihitung dengan salinan motif terbungkus dari tepi seberang, sehingga tidak ada garis antialias terang atau gelap di batas ubin saat diulang. Latar transparan tersedia sebagai pilihan bila pengguna hanya membutuhkan motifnya. Motif unggahan PNG yang diperbesar melewati resolusi aslinya diberi keterangan bahwa hasilnya melunak; Pattix tidak mengklaim ketajaman yang tidak ada.
- Penolakan ukuran di luar batas dijelaskan sebelum proses dimulai, bukan gagal diam-diam di tengah jalan.

**Gerbang pembuktian memori ponsel:** permukaan 7680×4320 adalah ±33 megapiksel (±133 MB untuk satu buffer RGBA, sebelum buffer kerja dan enkode), dan batas canvas serta memori ponsel — terutama Safari iOS — dapat berada di bawah itu. Maksimum produk tetap 7680×4320, tetapi klaim bahwa ukuran itu dapat diekspor di ponsel hanya boleh dibuat setelah terbukti pada perangkat ponsel kelas menengah dan Safari iOS nyata, dengan render per jalur (*strip*) atau cara lain yang menjaga puncak memori. Sampai bukti itu ada, dan pada perangkat yang terbukti tidak sanggup, antarmuka menampilkan maksimum yang terbukti untuk perangkat tersebut sebelum ekspor dimulai dan menawarkan ukuran terbesar yang aman; ekspor tidak boleh membekukan atau menutup alat dan tidak boleh menghilangkan pola pengguna. Hasil pembuktian ini menentukan batas tampil per perangkat; mengubah maksimum produknya sendiri adalah keputusan Naufal.

### 11.4 Salin CSS

Salin CSS menghasilkan potongan CSS latar berulang yang siap ditempel. Bentuknya mengikuti kebutuhan pengguna:

- deklarasi `background-image` yang menunjuk berkas ubin atau menyematkan ubin SVG sebagai data URI, sesuai pilihan pengguna;
- `background-size` yang sama dengan ukuran ubin;
- `background-repeat: repeat` dan `background-color` latar yang sama dengan editor;
- pilihan bentuk kelas CSS dengan nama kelas yang dapat diganti.

CSS yang disalin harus menghasilkan permukaan yang sama dengan pratinjau ketika dipakai dengan ubin yang diekspor. Bila ubin disematkan sebagai data URI, ukuran potongan CSS harus ditampilkan agar pengguna tahu akibatnya bagi berkas gaya mereka.

### 11.5 Ekspor token desain

Ekspor token mengikuti format bersama keluarga produk: **DTCG JSON 2025.10** sebagai sumber utama, dengan CSS variables dan Tailwind v4 dihasilkan dari model token yang sama. Versi DTCG dipatok pada 2025.10: nilai warna adalah objek `colorSpace`/`components`/`alpha`/`hex`, nilai dimensi adalah objek `value`/`unit`, dan bentuk string draf lama (`"$value": "#1a7f5a"`, `"$value": "512px"`) tidak pernah dikeluarkan.

DTCG 2025.10 tidak mempunyai tipe token pola atau gambar. Karena itu token Pattix terdiri dari dua lapisan yang dinyatakan apa adanya:

1. **Token standar** yang dapat dibaca alat DTCG mana pun: warna latar dan warna tiap bidang motif (`$type: "color"`), lebar dan tinggi ubin (`$type: "dimension"`), dan jumlah pengulangan (`$type: "number"`).
2. **Ekstensi vendor** `$extensions["pattix.pattern"]` (skema versi 1) yang membawa hal yang tidak punya tipe standar: susunan pengulangan, jarak sebenarnya, cermin/putar, motif asal, aturan pemakaian, dan ubin itu sendiri dalam **kedua bentuk** sesuai keputusan — disematkan sebagai data dan dirujuk sebagai berkas. Kedua bentuk membawa metadata yang sama (jenis media, dimensi, hash SHA-256 isi ubin) sehingga penerima dapat memeriksa bahwa keduanya ubin yang sama:

```json
{
  "pattern": {
    "$description": "Pola Pattix: <nama pola pengguna>",
    "background": {
      "$type": "color",
      "$value": { "colorSpace": "srgb", "components": [0.9686, 0.9529, 0.9176], "hex": "#f7f3ea" }
    },
    "motif-1": {
      "$type": "color",
      "$value": { "colorSpace": "srgb", "components": [0.102, 0.498, 0.353], "hex": "#1a7f5a" }
    },
    "tile-width":  { "$type": "dimension", "$value": { "value": 512, "unit": "px" } },
    "tile-height": { "$type": "dimension", "$value": { "value": 512, "unit": "px" } },
    "repeat-x": { "$type": "number", "$value": 4 },
    "repeat-y": { "$type": "number", "$value": 4 },
    "$extensions": {
      "pattix.pattern": {
        "schemaVersion": 1,
        "dtcgVersion": "2025.10",
        "arrangement": "half-brick",
        "spacing": { "x": 128, "y": 128 },
        "mirror": false,
        "rotate": 0,
        "motif": { "kind": "builtin", "id": "<id-motif>" },
        "usage": "background-only",
        "tile": {
          "embedded": {
            "kind": "embedded",
            "mediaType": "image/svg+xml",
            "dataUri": "data:image/svg+xml;base64,<isi-ubin>",
            "width": 512, "height": 512,
            "sha256": "<hash-isi-ubin>"
          },
          "file": {
            "kind": "file",
            "path": "pattix-tile.svg",
            "mediaType": "image/svg+xml",
            "width": 512, "height": 512,
            "sha256": "<hash-isi-ubin-yang-sama>"
          }
        }
      }
    }
  }
}
```

Aturan bentuk dan penerima:

- **Bentuk semat** adalah satu berkas `*.tokens.json` utuh (lapisan standar + `tile.embedded`); inilah bentuk yang dapat disalin ke clipboard dan dikirim langsung ke Praximorph. **Bentuk berkas** adalah paket unduhan berisi `*.tokens.json` (dengan `tile.file`) beserta berkas ubin yang dirujuknya pada jalur relatif yang sama, sehingga rujukannya tidak menggantung; menyalin bentuk berkas sebagai teks saja tidak ditawarkan, karena rujukan tanpa berkasnya akan rusak di tangan penerima. Kirim langsung ke Praximorph membawa kedua bentuk.
- Motif unggahan dinyatakan `"kind": "uploaded"` beserta keterangan bahwa hak aset tetap milik pengguna; token tidak mengklaim motif itu bebas dipakai.
- Penerima (termasuk Praximorph) memvalidasi sebelum memakai: versi skema dikenal, dimensi token sama dengan dimensi ubin, dan hash cocok dengan isi semat maupun berkas. Bila satu bentuk hilang atau rusak tetapi bentuk lain utuh dan hashnya cocok, penerima memakai bentuk yang utuh dan menyatakannya. Bila keduanya rusak atau hashnya tidak cocok, penerima menolak dengan pesan — tidak mengganti pola diam-diam dan tidak menghasilkan permukaan berbeda tanpa keterangan.
- CSS variables dan Tailwind v4 dihasilkan dari model yang sama: variabel warna dan ukuran ubin selalu ada; deklarasi `background-image` hanya dikeluarkan bila ubin semat tersedia atau jalur berkasnya diketahui, selain itu variabelnya saja disertai komentar cara memasang ubinnya.
- Uji perjalanan pulang-pergi token memakai berkas contoh (*fixture*) skema ini sebelum Praximorph ada, lalu diulang terhadap Praximorph V1 saat produk itu dibangun (Pattix dibangun jauh sebelum Praximorph; kriteria integrasinya tidak boleh menuntut Praximorph sudah ada).

### 11.6 Berbagi state dan simpan lokal

State pola dibagikan melalui hash URL berversi, tanpa akun dan tanpa mengirim data ke server, mengikuti pola Diffusora dan Gradfold. State memuat motif bawaan, pengulangan, warna, dan seed. Motif unggahan tidak ikut masuk tautan berbagi; bila pola memakai motif unggahan, antarmuka menjelaskannya sebelum tautan disalin dan berkas konfigurasi menjadi jalan lengkapnya.

**Berkas konfigurasi** adalah JSON berversi (`schemaVersion`, versi Pattix) berisi seluruh pengaturan pola dan, untuk motif unggahan, berkas motifnya disematkan sebagai data URI beserta jenis media, dimensi, dan hash SHA-256-nya, plus keterangan hak aset. Mengimpor konfigurasi memvalidasi bentuk, rentang nilai, dan hash sebelum apa pun diterapkan. Fallback-nya tegas:

- Konfigurasi rusak, versi tidak dikenal, nilai di luar rentang, atau motif semat hilang/rusak/hash tidak cocok: impor ditolak utuh dengan pesan yang menyebut penyebabnya dan pola yang sedang dikerjakan tidak berubah. Tidak ada penerapan sebagian dan tidak ada motif pengganti yang dipasang diam-diam.
- Konfigurasi dari versi lebih baru yang tidak dikenal tidak ditebak isinya; pengguna diminta memperbarui Pattix atau meminta berkas dari versi yang dikenal.

**Simpanan lokal dan riwayat.** Keadaan terakhir disimpan otomatis di browser, disertai riwayat 20 pola terakhir (yang tertua terbuang) yang dapat dibuka kembali dan dihapus, seluruhnya hanya di perangkat pengguna. Urutan pemulihan saat alat dibuka: state URL yang valid menang atas simpanan lokal; URL yang rusak atau versinya tidak dikenal menampilkan pesan kesalahan lalu memulihkan simpanan lokal terakhir bila ada, selain itu pola awal yang aman — URL rusak tidak pernah menghapus simpanan lokal dan tidak pernah menghasilkan layar kosong. Reset menghapus simpanan lokal dan riwayat sesudah konfirmasi, dan mengembalikan pola awal.

- Motif unggahan tidak disimpan dalam riwayat maupun simpanan keadaan terakhir; yang disimpan pengaturannya, hash motif, dan nama berkas aslinya (hanya lokal). Membuka kembali entri seperti itu memulihkan pengaturan dengan slot motif kosong yang ditandai jelas: ekspor, salin CSS, token, dan tautan berbagi nonaktif sampai pengguna mengunggah ulang berkas yang sama (hash cocok) atau secara sadar memilih motif bawaan. Antarmuka menyatakan keadaan ini, bukan menampilkan pola yang tampak utuh padahal motifnya hilang.
- Entri riwayat atau simpanan yang rusak atau skemanya tidak dikenal dilewati satu per satu tanpa menghapus entri lain yang masih valid dan tanpa menghalangi alat dibuka.
- Bila penyimpanan lokal tidak tersedia atau kuotanya habis (mode privat, ruang penuh), Pattix tetap bekerja penuh dalam sesi itu dengan riwayat di memori, menyatakan bahwa simpanan tidak akan bertahan sesudah tab ditutup, dan tidak pernah kehilangan pola yang sedang dikerjakan karena kegagalan menyimpan.
- Antarmuka menjelaskan simpanan hanya ada di perangkat pengguna, bukan di cloud, dan menyediakan cara menghapusnya.

### 11.7 Integrasi Paletheia dan Praximorph

Integrasi antarproduk mengikuti pola yang sudah diputuskan untuk produk saudara:

- **Paletheia ke Pattix:** palet masuk melalui tautan state dan berkas JSON. Pengguna memetakan warna palet ke latar dan bidang warna motif. Menerapkan palet tidak mengubah motif atau pengulangan.
- **Pattix ke Praximorph:** pola dikirim sebagai token DTCG JSON 2025.10, melalui tombol kirim langsung dan melalui salin atau unduh berkas, mengikuti pola integrasi Glyphvox dan Iconietta. Praximorph menerima pola beserta warna, ukuran ubin, dan aturan pemakaiannya, misalnya pola hanya untuk latar dan bukan untuk teks.
- **Halaman pusat:** Pattix terhubung ke halaman pusat dan produk saudara melalui navigasi keluarga yang sama. Tautan antarproduk tidak mengubah nilai desain pengguna tanpa persetujuannya.

## 12. Aturan kualitas dan validasi

### 12.1 Validasi nilai

- Ukuran motif, jarak, geseran, sudut, dan ukuran ubin mempunyai rentang yang dinyatakan di antarmuka. Nilai di luar rentang tidak menghasilkan keluaran yang rusak; nilai itu ditolak atau dibatasi dengan penjelasan.
- Nilai HEX yang tidak valid tidak diterapkan dan tidak menghapus warna sebelumnya.
- Nama token dan nama kelas CSS yang ganda atau tidak valid terdeteksi sebelum ekspor.
- Berkas impor palet yang tidak valid ditolak dengan pesan yang menyebut masalahnya, tanpa mengubah pola yang sedang dikerjakan.

### 12.2 Kualitas sambungan

- Gerbang 3×3 §10.3 adalah syarat rilis: setiap kombinasi motif (60 bawaan dan motif unggahan contoh), susunan, dan cermin/putar yang disediakan harus lulus perbandingan ubin 3×3 terhadap permukaan kisi langsung, tanpa putus motif, garis bocor, atau pergeseran ritme di sambungan.
- Pengujian sambungan mencakup motif yang melewati satu tepi, dua tepi, dan sudut ubin, pada susunan grid, bergeser, dan miring.
- Ekspor PNG diuji pada ukuran yang ditawarkan untuk memastikan tidak ada garis antialias di batas ubin, termasuk mode permukaan bukan kelipatan ubin yang status pengulangannya dinyatakan dengan benar (§11.3).
- Muatan uji sanitasi SVG unggahan (§10.1) dan berkas konfigurasi/riwayat rusak (§11.6) harus ditolak atau dilewati sesuai fallback-nya tanpa mengubah pola pengguna.
- Ekspor permukaan terbesar yang ditampilkan pada suatu perangkat harus sudah terbukti pada kelas perangkat itu (gerbang memori ponsel §11.3); ukuran yang belum terbukti tidak ditawarkan sebagai janji.
- Bila suatu pengaturan tidak dapat dijamin menyambung, pengaturan itu tidak disediakan atau ekspornya diberi peringatan yang menyebut penyebabnya.

### 12.3 Kualitas visual

- Preset dan pola awal diuji pada latar terang dan gelap serta pada perbesaran kecil dan besar.
- Pola yang membentuk garis, gumpalan, atau ritme yang mengganggu pada permukaan penuh harus terdeteksi pada peninjauan preset, bukan diserahkan kepada pengguna sebagai preset unggulan.
- Peringatan kontras motif terhadap latar menyebut akibatnya — pola sulit dibedakan — tanpa mengklaim skor aksesibilitas.

### 12.4 Kualitas keluaran

- Ubin SVG dan PNG, CSS, dan token yang diekspor dari state yang sama harus menghasilkan permukaan yang sama.
- Perjalanan pulang-pergi state URL harus memulihkan pola yang sama persis, termasuk seed.
- Token DTCG JSON 2025.10 harus dapat dibaca Praximorph tanpa kehilangan warna, ukuran ubin, dan rujukan ubin.
- Isi salinan dan unduhan untuk format yang sama harus identik.

## 13. Aksesibilitas dan responsif

### 13.1 Aksesibilitas

- Alur utama — memilih motif, mengatur pengulangan dan warna, menyalin, dan mengekspor — dapat diselesaikan hanya dengan keyboard.
- Setiap slider mempunyai input angka pendamping dengan label yang jelas.
- Fokus keyboard terlihat jelas pada semua kontrol interaktif, di tema terang dan gelap.
- Pesan berhasil, peringatan, dan kesalahan dapat dibaca teknologi bantu.
- Pilihan motif dan preset mempunyai nama teks, bukan hanya gambar, sehingga dapat dipilih tanpa melihat pratinjau.
- Warna tidak menjadi satu-satunya penanda keadaan; motif terpilih dan bagian terkunci ditandai juga dengan teks atau bentuk.
- Preferensi pengurangan gerak dihormati; pratinjau pola tidak bergerak sendiri.
- Peringatan kontras pola membantu pengguna, tetapi Pattix tidak mengklaim pola pengguna memenuhi standar aksesibilitas tertentu.

### 13.2 Responsif

- Alat dapat dipakai pada lebar ponsel, tablet, dan desktop tanpa gulir horizontal.
- Pada layar kecil, permukaan pratinjau tetap cukup besar untuk menilai ritme pola, dan kontrol tidak menutupi seluruh pratinjau secara permanen.
- Tombol salin dan ekspor tetap dapat ditemukan pada layar kecil tanpa menggulir melewati seluruh editor.
- Tinggi panel kontrol tidak berubah secara mengejutkan ketika pengguna berpindah kelompok pengaturan, mengikuti pelajaran dari Valchora Create.
- Pemeriksaan visual dilakukan dengan Pengecekan menyeluruh pada lebar desktop, tablet 768px, dan ponsel 390px serta 360px sebelum rilis.

## 14. Privasi, keamanan, dan lisensi

### 14.1 Privasi

- Fungsi inti Pattix bekerja tanpa akun dan tanpa mengunggah motif, gambar, warna, atau state pengguna ke server.
- Analitik hanya berupa hitungan agregat tanpa cookie buatan sendiri: kunjungan halaman, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- Analitik tidak mencatat motif, warna, seed, isi state, nama berkas, teks pengguna, alamat IP tersimpan, atau sidik jari browser.
- Sinyal Do Not Track dihormati; kunjungan dengan sinyal itu tidak mengirim hitungan analitik.
- Hitungan agregat dikirim ke mekanisme analitik bersama keluarga produk, bukan server Pattix sendiri dan bukan layanan pihak ketiga. Bila mekanisme bersama itu belum terbukti cocok dengan kerangka statis tanpa server, analitik Pattix dimatikan sampai terbukti — bukan diganti pelacak pihak ketiga atau cookie.
- Simpanan lokal hanya ada di browser pengguna dan dapat dihapus dari antarmuka.

### 14.2 Keamanan

- Pattix adalah aplikasi statis tanpa server dan database untuk fungsi inti, mengikuti stack keluarga produk.
- Header keamanan mengikuti pola Valchora di Vercel: CSP hanya aset sendiri, `nosniff`, `no-referrer`, Permissions-Policy, dan perlindungan framing, disesuaikan dengan kebutuhan ekspor dan clipboard.
- Berkas impor, termasuk palet JSON dan state URL, diperlakukan sebagai masukan tidak tepercaya: divalidasi bentuk dan rentangnya sebelum diterapkan, dan tidak pernah dijalankan sebagai kode.
- Font dan ikon disajikan dari domain sendiri; tidak ada permintaan ke layanan font atau pelacak pihak ketiga.

### 14.3 Lisensi dan hak hasil pengguna

- Kode Pattix berlisensi AGPL-3.0.
- Pola yang dibuat pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi, termasuk untuk tekstil, kemasan, dan produk yang dijual.
- Motif bawaan Pattix adalah bagian dari alat; hasil pola yang dibuat dengannya mengikuti kebebasan hasil pengguna di atas.
- Aset motif yang diunggah pengguna tetap mengikuti hak aslinya. Pattix tidak mengklaim hak atas aset pengguna dan tidak menjamin aset itu bebas dipakai.
- Antarmuka dan repo harus menyatakan perbedaan lisensi kode dan hak hasil dengan jelas, agar pengguna tidak mengira polanya ikut terikat AGPL-3.0.

## 15. Arahan teknis

Pattix dibangun di dalam monorepo keluarga produk, pada folder aplikasinya sendiri, memakai kerangka bersama: SvelteKit 3, Svelte 5, TypeScript 6 strict, Vite 8, dan adapter-static, tanpa server dan database. Navigasi, komponen dasar, tema, bahasa, dan ekspor token memakai paket bersama; karakter visual Pattix lahir dari motif dan permukaan polanya sendiri.

Mesin pola adalah inti teknis Pattix dan harus ditulis sebagai modul murni yang dapat diuji tanpa antarmuka: menerima motif, pengulangan, dan warna, lalu menghasilkan ubin dan permukaan. Pembungkusan tepi (wrap) adalah tanggung jawab mesin pola, bukan komponen pratinjau. Pratinjau, ekspor SVG, ekspor PNG, dan CSS harus berasal dari hasil mesin yang sama agar tidak saling berbeda.

Kinerja yang harus dijaga:

- perubahan kontrol terasa langsung pada pratinjau permukaan di perangkat kelas menengah;
- motif dan preset yang belum dipakai tidak membebani muatan awal halaman secara berlebihan; pemuatan seperlunya mengikuti pelajaran lazy loading per pola di Valchora;
- ekspor PNG pada ukuran terbesar yang ditawarkan tidak membekukan antarmuka tanpa penjelasan; proses yang lama menunjukkan keadaan sibuk dan dapat dibatalkan bila memungkinkan. Render permukaan besar dilakukan per jalur (*strip*) agar puncak memori tidak menampung beberapa buffer bidang penuh sekaligus, dan gerbang pembuktian memori ponsel §11.3 menentukan ukuran terbesar yang ditampilkan per perangkat;
- permukaan pratinjau digambar ulang hanya pada bagian yang berubah bila itu diperlukan untuk menjaga kelancaran, tanpa mengorbankan ketepatan sambungan.

Deploy dilakukan di Vercel sebagai satu proyek untuk subdomain Pattix, dari monorepo yang sama dengan produk saudara. Gerbang kualitas penuh berlaku sebelum rilis: check, lint, tes, dan build hijau, ditambah Pengecekan menyeluruh. Tes unit wajib mencakup mesin pola dan sambungan tepi; tes itu adalah bukti utama janji seamless Pattix.

## 16. SEO dan halaman di bawah alat

Karena Pattix langsung membuka alat, penjelasan di bawah alat memikul tugas penjelasan dan penemuan melalui mesin pencari. Isi di bawah alat sekurang-kurangnya:

- penjelasan singkat apa itu pola seamless dan untuk apa Pattix dipakai;
- contoh permukaan pola dengan keterangan jujur bahwa contoh itu dibuat dengan Pattix;
- cara memakai hasil Pattix di CSS, tekstil, dan kemasan;
- penjelasan hak pakai hasil dan lisensi kode;
- FAQ tentang sambungan tepi, ukuran ubin, dan perbedaan Pattix dari Valchora serta Gradfold;
- tautan ke halaman pusat dan produk saudara yang relevan.

Halaman tersedia dalam bahasa Indonesia dan Inggris dengan alamat `/id/` dan `/en/`, canonical dan metadata sosial yang menunjuk alamat resmi subdomain Pattix, serta sitemap dan robots yang mengikuti pola keluarga produk. Copy halaman harus jujur: tidak mengklaim jumlah motif, preset, atau kemampuan yang belum ada, dan tidak mengarang statistik pemakaian.

## 17. Metrik sukses

PRD ini tidak menetapkan baseline atau target angka karena belum ada data pemakaian Pattix. Analitik hanya menyediakan hitungan agregat kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan, tanpa cookie. Metrik berikut dibatasi pada data tersebut dan laporan kualitas yang masuk secara sukarela. Tidak ada metrik sesi, corong (*funnel*), kunjungan ulang per orang, pemakaian preset/motif/susunan, atau ukuran ekspor: data itu tidak dikumpulkan, jadi tidak dituntut sebagai metrik.

### 17.1 Metrik pemakaian

- Jumlah kunjungan Pattix menurut bahasa.
- Jumlah kunjungan menurut domain asal, termasuk halaman pusat.
- Jumlah ekspor menurut jenisnya: SVG, PNG, CSS, DTCG JSON, CSS variables, dan Tailwind v4.
- Perbandingan jumlah peristiwa ekspor terhadap jumlah kunjungan. Angka ini adalah perbandingan peristiwa, bukan persentase pengguna atau sesi.

### 17.2 Metrik kualitas

- Jumlah laporan pola yang tidak menyambung setelah diekspor.
- Jumlah laporan pratinjau yang berbeda dari hasil setelah dipakai di proyek pengguna.
- Jumlah masalah aksesibilitas yang ditemukan pada pengujian keyboard dan teknologi bantu.
- Hasil tes sambungan tepi mesin pola pada setiap rilis.

Waktu penyelesaian, pemakaian preset, kunjungan ulang per orang, dan keberhasilan sesi tidak diukur pada V1 karena data itu berada di luar batas analitik yang diputuskan. Target angka baru boleh ditetapkan setelah ada baseline nyata atau setelah Naufal menyetujui target sebagai hipotesis yang akan diuji.

## 18. Risiko

| Risiko | Dampak | Mitigasi awal |
| --- | --- | --- |
| Sambungan tepi rusak pada kombinasi pengaturan tertentu | Janji utama Pattix runtuh dan pengguna kehilangan kepercayaan | Mesin pola murni dengan pembungkusan tepi terpusat, tes sambungan otomatis untuk semua motif dan susunan, dan penolakan pengaturan yang tidak dapat dijamin |
| Garis antialias muncul di batas ubin PNG | Garis terang atau gelap terlihat pada permukaan hasil | Rasterisasi sadar-bungkus, pengujian ekspor PNG pada semua ukuran yang ditawarkan, dan aturan mode ubin vs permukaan §11.3 |
| Ekspor permukaan 7680×4320 kehabisan memori di ponsel | Alat membeku atau tertutup dan pola pengguna hilang | Gerbang pembuktian memori ponsel §11.3: render per jalur, maksimum terbukti per perangkat ditampilkan sebelum ekspor, pola tidak hilang saat gagal |
| SVG unggahan membawa muatan berbahaya | Skrip atau rujukan eksternal berjalan di browser pengguna | Sanitasi daftar-izin §10.1, penolakan utuh, dan muatan uji sebagai tes rilis |
| Pattix terasa seperti generator pola biasa | Pengguna tidak melihat alasan untuk kembali | Fokus pada jaminan seamless, pratinjau permukaan yang jujur, CSS yang cocok dengan ubin, dan integrasi Paletheia serta Praximorph |
| Pattix tertukar dengan Valchora atau Gradfold | Pengguna masuk ke alat yang salah dan mengira kemampuannya kurang | Penjelasan perbedaan tugas di halaman Pattix dan halaman pusat, serta tautan silang yang menyebut perbedaan itu |
| Kontrol pengulangan terlalu banyak | Pengguna baru kewalahan | Tampilkan kontrol utama lebih dulu, kelompokkan kontrol lanjutan dengan jelas, dan sediakan preset sebagai jalan masuk |
| Pola terlihat baik di pratinjau tetapi berisik pada pemakaian nyata | Hasil mengecewakan setelah diekspor | Pratinjau permukaan penuh, perbesaran yang dapat diatur, dan pratinjau kontekstual |
| Warna motif dan latar terlalu mirip | Pola sulit dibedakan dan terasa kotor | Peringatan kontras yang menyebut akibatnya tanpa menghalangi ekspor |
| Token DTCG kehilangan ubin, ukuran, atau susunan pengulangan | Praximorph dan AI pemakainya menghasilkan permukaan yang berbeda | Skema semat+berkas §11.5 dengan hash dan validasi penerima, fixture perjalanan pulang-pergi sebelum Praximorph ada, diulang terhadap Praximorph V1 |
| URL state terlalu panjang atau rusak | Tautan gagal dibagikan | Skema state ringkas berversi dan penanganan kesalahan yang aman |
| Motif bawaan terasa generik atau seperti kostum | Pattix kehilangan karakternya di antara produk saudara | Motif digambar dari bahan pola itu sendiri dan ditinjau sebagai permukaan, bukan sebagai ikon satuan |
| Nama halaman pusat atau domainnya belum diputuskan | Alamat final Pattix belum dapat ditetapkan | Bangun produk tanpa mengunci nama domain pusat; tetapkan subdomain setelah domain pusat dipilih dan diperiksa |
| `pattix.com` sudah terdaftar | Pengguna dapat salah alamat bila mengira Pattix berdiri di domain sendiri | Pattix hidup di subdomain halaman pusat; alamat resmi dinyatakan konsisten di halaman, metadata, dan tautan keluarga produk |
| Lisensi kode dan hak hasil disalahpahami | Pengguna mengira polanya ikut terikat AGPL-3.0 atau ragu memakainya secara komersial | Nyatakan di alat dan repo bahwa kode berlisensi AGPL-3.0, sedangkan hasil pengguna bebas komersial tanpa atribusi |
| Kinerja pratinjau permukaan berat di ponsel | Editor terasa lambat dan pengguna meninggalkan alat | Mesin pola yang efisien, pemuatan motif seperlunya, dan pengujian pada lebar serta perangkat kelas menengah |

## 19. Pertanyaan terbuka untuk Naufal

Sembilan pertanyaan khusus Pattix sudah diputuskan Naufal pada 19 Desember 2026 dan masuk ke keputusan terkunci serta bagian terkait dalam dokumen ini: motif unggahan masuk V1, pola dari gambar ditunda, 60 motif dan 48 preset, ubin 512×512 (64–2048) dengan ekspor permukaan penuh PNG maksimum 7680×4320, simetri susunan dasar saja, langsung membuka alat, posisi sesudah Paletheia dan sebelum Glyphvox, riwayat 20 pola terakhir, dan token pola dalam kedua bentuk (semat dan berkas).

Satu-satunya pertanyaan produk yang tersisa:

1. Apa nama dan domain halaman pusat yang akan menjadi induk subdomain Pattix?

Di luar pertanyaan produk, dua hal adalah gerbang pembuktian implementasi, bukan keputusan yang ditanyakan ulang: batas ekspor permukaan yang terbukti per perangkat ponsel (§11.3 — hasilnya menentukan batas tampil per perangkat; mengubah maksimum produk 7680×4320 tetap keputusan Naufal) dan mekanisme endpoint analitik agregat bersama yang cocok dengan kerangka statis (§14.1 — selama belum terbukti, analitik dimatikan).

## 20. Kriteria penerimaan

### 20.0 Sembilan keputusan khusus Pattix (satu kriteria per keputusan)

- [ ] **1. Motif unggahan V1:** pengguna dapat memakai motif unggahan SVG/PNG sendiri yang diproses lokal tanpa unggahan ke server, dalam batas dan kontrak warna/sanitasi §10.1, dengan penjelasan hak aset tetap milik pengguna; motif unggahan tidak ikut tautan berbagi dan berkas konfigurasi memindahkannya secara lengkap.
- [ ] **2. Pola dari gambar ditunda:** V1 tidak menawarkan pengubahan foto utuh menjadi pola seamless, dan copy produk tidak mengklaim kemampuan itu.
- [ ] **3. 60 motif + 48 preset:** pustaka V1 berisi tepat 60 motif bawaan dan 48 preset, dan setiap preset dapat diubah penuh sesudah dipilih.
- [ ] **4. Ubin dan permukaan:** ubin bawaan 512×512 dan dapat diubah 64–2048 per sisi; ekspor permukaan penuh PNG tersedia di samping ekspor ubin dengan maksimum produk 7680×4320 dan aturan mode §11.3.
- [ ] **5. Susunan dasar:** V1 menyediakan grid, half-drop, half-brick, dan miring ditambah cermin dan putar motif; 17 kelompok simetri wallpaper formal tidak ditawarkan atau diklaim di V1.
- [ ] **6. Langsung alat:** membuka subdomain Pattix langsung menampilkan alat kerja yang dapat dipakai, dengan penjelasan, contoh, dan FAQ di bawah alat.
- [ ] **7. Urutan bangun:** Pattix dibangun sesudah Paletheia dan sebelum Glyphvox dalam urutan keluarga produk.
- [ ] **8. Riwayat 20 lokal:** 20 pola terakhir tersimpan lokal dan dapat dihapus, keadaan terakhir dipulihkan otomatis dengan state URL menang atas simpanan, dan motif unggahan tidak disimpan dalam riwayat (hanya pengaturannya, dengan fallback §11.6).
- [ ] **9. Token dua bentuk:** token pola ke Praximorph tersedia disematkan sebagai data dan dirujuk sebagai berkas, keduanya dalam skema DTCG 2025.10 §11.5 dengan warna, ukuran ubin, dan susunan yang sama.

### 20.1 Keputusan yang sudah terkunci

- [ ] Pattix dapat dijalankan pada subdomain produk di bawah domain halaman pusat tanpa mengunci nama domain pusat di dalam kode alat.
- [ ] Bahasa Indonesia dan Inggris tersedia sejak V1, bahasa awal mengikuti browser, dan alamat `/id/` serta `/en/` membuka alat yang sama dalam bahasa yang benar.
- [ ] Repo dan rilis publik menyatakan kode Pattix berlisensi AGPL-3.0.
- [ ] Alat menyatakan hasil pengguna bebas dipakai untuk pekerjaan komersial tanpa atribusi, dengan pengecualian aset unggahan dan font pihak ketiga yang tetap mengikuti hak aslinya.
- [ ] Analitik tidak memakai cookie, dibuat sendiri tanpa layanan pihak ketiga, dan hanya mencatat hitungan kunjungan, produk, bahasa, jenis ekspor, dan domain asal kunjungan.
- [ ] Analitik tidak mencatat motif, warna, seed, isi state, nama berkas, teks pengguna, alamat IP tersimpan, atau sidik jari browser, dan kunjungan dengan Do Not Track tidak mengirim hitungan analitik.
- [ ] DTCG JSON 2025.10 menjadi sumber utama token (warna dan dimensi berbentuk objek, bukan string draf lama), sedangkan CSS variables dan Tailwind v4 dihasilkan dari model token yang sama.
- [ ] Pattix dibangun di monorepo keluarga produk dengan stack Valchora dan kerangka bersama, dan di-deploy di Vercel sebagai satu proyek untuk subdomainnya.

### 20.2 Mesin pola dan sambungan tepi

- [ ] Setiap motif bawaan menyambung dengan benar pada setiap susunan pengulangan yang disediakan, terbukti oleh tes otomatis susunan ubin 3×3.
- [ ] Motif yang melewati satu tepi, dua tepi, dan sudut ubin terbungkus ke tepi seberangnya tanpa putus dan tanpa garis bocor.
- [ ] Mengubah ukuran motif, jarak, geseran, putaran, dan pencerminan tidak pernah menghasilkan pola yang rusak tepinya.
- [ ] Pengaturan yang tidak dapat dijamin menyambung tidak disediakan, atau ekspornya diberi peringatan yang menyebut penyebabnya.
- [ ] Jarak sebenarnya selalu membagi ubin (`dx = W/nx`, `dy = H/ny`, genap bila susunan mensyaratkan) dan ditampilkan sebagai angka; kombinasi cermin/putar yang tidak periodik memperbesar unit repeat secara terlihat atau dinonaktifkan dengan penjelasan (§10.3).
- [ ] Gerbang 3×3 lulus untuk 60 motif × 4 susunan × kombinasi cermin/putar yang disediakan sebelum rilis.

### 20.3 Editor motif, pengulangan, dan warna

- [ ] Pengguna dapat memilih motif dari pustaka 60 motif bawaan dan melihat permukaan berubah seketika.
- [ ] Pengguna dapat memakai motif unggahan sendiri (SVG/PNG) yang diproses lokal tanpa unggahan ke server, dengan batas ukuran berkas yang dinyatakan dan penjelasan hak aset.
- [ ] Motif unggahan tidak ikut masuk tautan berbagi dan tidak disimpan dalam riwayat; berkas konfigurasi memindahkan pola bermotif unggahan secara lengkap.
- [ ] Berkas unggahan di luar batas §10.1 dan muatan SVG berbahaya (skrip, `foreignObject`, rujukan eksternal, CSS `url`, animasi) ditolak utuh dengan pesan, tanpa mengubah pola pengguna; warna asli motif banyak warna/PNG dipertahankan dan pewarnaan ulang hanya untuk SVG satu warna/`currentColor`.
- [ ] Pengguna dapat mengatur ukuran motif, ketebalan garis bila relevan, putaran, dan pencerminan motif.
- [ ] Pengguna dapat memilih susunan dasar (grid, half-drop, half-brick, miring) beserta cermin dan putar motif, dan mengatur jarak serta geseran.
- [ ] Input angka dan slider selalu menunjukkan nilai yang sama.
- [ ] Pengguna dapat mengatur warna latar dan setiap bidang warna motif dengan pemilih warna dan nilai HEX yang dapat diketik.
- [ ] Nilai HEX yang tidak valid tidak diterapkan dan tidak menghapus warna sebelumnya.
- [ ] Palet dari Paletheia dapat diterapkan melalui tautan state dan berkas JSON tanpa mengubah motif dan pengulangan.
- [ ] Warna motif dan latar yang terlalu mirip memicu peringatan yang menyebut akibatnya.
- [ ] Mengganti tema antarmuka tidak mengubah warna pola pengguna.

### 20.4 Pratinjau

- [ ] Pratinjau utama menampilkan permukaan pola dengan pengulangan yang cukup untuk menilai ritme dan keramaian.
- [ ] Pengguna dapat mengatur perbesaran dan jumlah pengulangan yang terlihat tanpa mengubah pola.
- [ ] Tampilan satu ubin tersedia dengan penanda batas ubin yang dapat dinyalakan dan dimatikan.
- [ ] Pratinjau digambar dari ubin yang sama dengan yang diekspor.
- [ ] Pratinjau kontekstual menampilkan pola pada permukaan contoh yang dinyatakan sebagai contoh, bukan hasil produksi nyata.

### 20.5 Preset dan acak

- [ ] 48 preset ditampilkan sebagai permukaan pola sebenarnya dan menyatakan motif serta susunan pengulangannya.
- [ ] Memilih preset menerapkan seluruh nilainya ke editor dan semua nilai itu dapat diubah.
- [ ] Undo dapat mengembalikan keadaan sebelum preset diterapkan.
- [ ] Fitur acak menghasilkan pola yang menyambung dari seed yang terlihat dan dapat diketik.
- [ ] Seed yang sama dengan kunci yang sama menghasilkan pola yang sama.
- [ ] Pengguna dapat mengunci motif, pengulangan, dan warna sebelum mengacak.

### 20.6 Salin dan ekspor

- [ ] Pengguna dapat mengekspor satu ubin pola sebagai SVG yang menyambung ketika diulang.
- [ ] Pengguna dapat mengekspor satu ubin pola sebagai PNG tanpa garis antialias di batas ubin, pada ukuran ubin 64–2048 piksel dengan bawaan 512×512.
- [ ] Pengguna dapat mengekspor permukaan penuh sebagai PNG maksimum 7680×4320, digambar dari ubin yang sama.
- [ ] Mode permukaan PNG bukan kelipatan ubin dinyatakan sebagai potongan permukaan (sambungan dalam tetap tepat) dengan tindakan membulatkan ke kelipatan ubin; hanya permukaan berkelipatan penuh yang dinyatakan dapat diulang sebagai ubin (§11.3).
- [ ] Ukuran permukaan terbesar yang ditampilkan pada ponsel dan Safari iOS sudah terbukti pada kelas perangkat itu; pada perangkat yang belum/tidak sanggup, maksimum terbukti ditampilkan sebelum ekspor dan kegagalan ekspor tidak menghilangkan pola.
- [ ] Pengguna dapat menyalin CSS latar berulang yang cocok dengan ubin yang diekspor.
- [ ] Pengguna dapat menyalin atau mengunduh token DTCG 2025.10 yang valid dalam kedua bentuk §11.5 — semat sebagai satu berkas, berkas sebagai paket token + ubin yang dirujuk — termasuk warna, ukuran ubin, susunan, dan hash yang cocok; bentuk rusak/hilang mengikuti fallback penerima tanpa mengganti pola diam-diam.
- [ ] Pengguna dapat menyalin atau mengunduh CSS variables dan tema Tailwind v4 dari model token yang sama.
- [ ] Isi salinan dan unduhan untuk format yang sama identik.
- [ ] Jika clipboard ditolak, pengguna tetap dapat melihat dan menyalin teks keluaran secara manual.

### 20.7 Berbagi, simpan lokal, dan integrasi

- [ ] URL state yang valid memulihkan motif, pengulangan, warna, dan seed yang sama persis.
- [ ] URL state yang rusak membuka alat dengan pesan kesalahan yang jelas, memulihkan simpanan lokal terakhir bila ada (selain itu pola awal yang aman), dan tidak menghapus simpanan lokal.
- [ ] Keadaan terakhir dipulihkan otomatis dari simpanan lokal, riwayat 20 pola terakhir tersedia dan dapat dihapus, dan state URL menang atas simpanan lokal.
- [ ] Reset menghapus simpanan lokal dan mengembalikan pola awal.
- [ ] Antarmuka menjelaskan simpanan hanya ada di perangkat pengguna dan menyediakan cara menghapusnya.
- [ ] Halaman pusat memiliki tautan langsung ke Pattix, dan Pattix memiliki tautan kembali ke halaman pusat.
- [ ] Token DTCG 2025.10 Pattix lulus uji perjalanan pulang-pergi terhadap fixture skema §11.5, dan terhadap Praximorph V1 saat produk itu ada, tanpa kehilangan warna, ukuran ubin, susunan pengulangan, dan rujukan ubin.
- [ ] Konfigurasi rusak/versi tak dikenal/motif semat tidak cocok ditolak utuh tanpa mengubah pola; entri riwayat bermotif unggahan memulihkan pengaturan dengan slot motif kosong dan ekspor nonaktif sampai berkas yang sama diunggah ulang atau motif bawaan dipilih sadar; penyimpanan lokal yang tidak tersedia menurunkan riwayat ke memori sesi dengan penjelasan (§11.6).
- [ ] Tindakan menuju Praximorph tidak mengubah pola tanpa persetujuan pengguna.

### 20.8 Aksesibilitas, responsif, dan privasi

- [ ] Alur utama dapat diselesaikan hanya dengan keyboard.
- [ ] Semua slider memiliki input angka pendamping berlabel jelas.
- [ ] Fokus keyboard terlihat jelas pada semua kontrol interaktif di tema terang dan gelap.
- [ ] Motif dan preset mempunyai nama teks dan dapat dipilih tanpa melihat pratinjau.
- [ ] Pesan berhasil, peringatan, dan kesalahan dapat dibaca teknologi bantu.
- [ ] Alat dapat dipakai pada lebar ponsel, tablet, dan desktop tanpa gulir horizontal.
- [ ] Tombol salin dan ekspor tetap dapat ditemukan pada layar kecil.
- [ ] Preferensi pengurangan gerak dihormati.
- [ ] Fungsi inti dapat dipakai tanpa akun dan tanpa mengirim motif, warna, atau state ke server.

## 21. Milestone rilis

Milestone berikut adalah urutan gerbang kerja, bukan janji tanggal. Pattix dibangun sesudah Paletheia dan sebelum Glyphvox dalam urutan bangun keluarga produk.

### Milestone 0 — Keputusan produk

- Naufal menyetujui PRD ini atau mengubahnya.
- Sembilan pertanyaan khusus Pattix sudah diputuskan pada 19 Desember 2026.
- Nama dan domain halaman pusat diputuskan sebelum rilis pertama, mengikuti keputusan keluarga produk.

### Milestone 1 — Mesin pola

- Modul mesin pola murni selesai: motif, pengulangan, pembungkusan tepi, dan warna.
- Gerbang tes 3×3 §10.3 hijau untuk semua motif, susunan, dan kombinasi cermin/putar yang disediakan; geometri kisi/unit repeat terdefinisi di mesin, bukan di komponen pratinjau.
- Pratinjau permukaan dan tampilan satu ubin terbukti berasal dari ubin yang sama.

### Milestone 2 — Editor dan ekspor

- Editor motif, pengulangan, dan warna selesai dengan undo dan redo.
- Preset dan acak terkendali dengan seed selesai.
- Ekspor SVG, PNG, CSS, DTCG JSON, CSS variables, dan Tailwind v4 selesai dan saling cocok.
- Berbagi state URL, berkas konfigurasi, simpan lokal, dan fallback riwayat §11.6 selesai, termasuk sanitasi motif unggahan §10.1.

### Milestone 3 — Kualitas dan integrasi

- Integrasi Paletheia terbukti melalui uji perjalanan pulang-pergi palet; token terbukti terhadap fixture skema DTCG 2025.10 §11.5 (uji terhadap Praximorph V1 menyusul saat produk itu dibangun).
- Gerbang pembuktian memori ponsel §11.3 selesai: maksimum permukaan terbukti per kelas perangkat tercatat dan ditampilkan alat.
- Aksesibilitas keyboard dan teknologi bantu diperiksa.
- Copy bahasa Indonesia dan Inggris selesai dan dibersihkan.
- Gerbang kualitas penuh hijau: check, lint, tes, dan build.

### Milestone 4 — Rilis V1

- Pengecekan menyeluruh pada lebar desktop, tablet 768px, dan ponsel 390px serta 360px selesai pada situs yang sudah ter-deploy.
- Pattix terhubung ke halaman pusat dan produk saudara.
- Analitik agregat tanpa cookie terbukti hanya mencatat hitungan yang diputuskan dan menghormati Do Not Track.

### Setelah V1

Kemampuan di luar ruang lingkup V1 — termasuk pola dari gambar dan 17 kelompok simetri wallpaper formal sebagai mode lanjutan — hanya dipertimbangkan setelah V1 terbukti berguna dan setelah keputusan produk berikutnya dibuat.
