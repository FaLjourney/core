# Design System Keluarga Sembilan Produk

Berlaku untuk Paletheia, Iconietta, Lygopix, Gradfold, Quadpix, Diffusora,
Glyphvox, Praximorph, Pattix, dan halaman pusatnya, **Falverse** (nama diputuskan
Naufal 20 Desember 2026; domain belum dibeli, tiap produk nanti di subdomain
di bawah domain Falverse). Valchora sudah live dengan bahasanya sendiri
dan tidak diubah dokumen ini. Keputusan kerangka bersama Naufal 19 Desember 2026
di `docs/prd/00-index-prd.md` adalah dasarnya; dokumen ini merincinya, bukan
menggantinya.

Satu sumber kebenaran token adalah `packages/theme`. Dokumen ini menjelaskan
token itu; bila keduanya berbeda, perbaiki salah satunya di perubahan yang
sama, jangan biarkan aplikasi menulis warna sendiri. Temuan awalnya nyata:
layout Diffusora pernah menulis `--color-bg` dan aksen indigo sendiri yang
beda dari package. Itu dilarang sejak dokumen ini ada.

## 1. Prinsip

1. **Struktur sama, karakter sendiri.** Navigasi, pola halaman alat, komponen
   kontrol, dan token dasar seragam. Warna aksen, material pratinjau, dan
   susunan alat lahir dari bahan tiap produk.
2. **Materialnya alat itu sendiri.** Pratinjau adalah hasil nyata alat
   (palet, bayangan, QR, ubin pola), bukan foto stok, bukan ilustrasi suasana.
   Produk ini pengecualian aturan material-foto: bahannya hasil generate
   pengguna sendiri.
3. **Tenang.** Satu layar alat tanpa kebisingan: tanpa kapsul/pill dekoratif
   sebagai label, tanpa gradien latar sistemik, tanpa bayangan keras
   dekoratif, tanpa kartu identik berulang sebagai pengisi halaman.
4. **Alat dulu.** Tujuh produk langsung membuka alat, penjelasan di bawahnya.
   Iconietta dan Praximorph halaman produk dan kerja terpisah. Tidak ada
   halaman pemasaran panjang sebelum alat bisa dipakai.
5. **Jujur.** Angka, batas, dan klaim di antarmuka harus benar dan terukur.
   Tanpa skor tanpa dasar, tanpa testimoni karangan, tanpa hitung mundur.
6. **Satu bahasa visual per halaman.** Jangan mencampur token dua bahasa
   (misalnya panel siku gaya lama dengan frame membulat gaya lain).

## 2. Token warna

Nama token sama di terang dan gelap; komponen hanya memakai nama, tidak
pernah nilai hex langsung. CSS variable-nya `--color-<nama>` dari
`cssVariables()` di `@core/theme`.

| Token | Terang | Gelap | Pakai untuk |
|---|---|---|---|
| `background` | `#ffffff` | `#0a0a0a` | latar halaman |
| `surface` | `#f5f5f5` | `#171717` | panel, kartu alat |
| `surfaceMuted` | `#fafafa` | `#111111` | bidang pratinjau, isian lembut |
| `text` | `#171717` | `#fafafa` | teks utama |
| `muted` | `#525252` | `#a3a3a3` | teks sekunder, label |
| `border` | `#e5e5e5` | `#262626` | garis panel |
| `borderStrong` | `#a3a3a3` | `#525252` | garis kontrol, fokus sekunder |
| `accent` | `#4f46e5` | `#818cf8` | aksi utama, item terpilih |
| `onAccent` | `#ffffff` | `#171717` | teks di atas aksen |
| `danger` | `#b91c1c` | `#f87171` | galat, validasi pemblokir |
| `success` | `#15803d` | `#4ade80` | lolos uji, tersimpan |
| `warning` | `#b45309` | `#fbbf24` | peringatan tidak memblokir |

Tema mengikuti perangkat, pilihan manual tersimpan dan berlaku lintas
keluarga produk (`getStoredThemeMode`/`setStoredThemeMode`).

**Warna tiap produk berbeda, itu ciri khasnya** (keputusan Naufal
20 Desember 2026). Struktur, nama token, dan komponen tetap sama; yang
berbeda `accent`/`onAccent` dan nuansa `surface`/`surfaceMuted`, lahir dari
bahan produknya. Token lain tidak diganti per produk. Aksen ditetapkan di
`productAccents` pada `@core/theme`, dipakai lewat
`productTokens(produk, tema)`, kontras teks di atas aksen minimal 4.5:1 di
kedua mode dan diuji otomatis.

| Produk | Aksen terang | Aksen gelap | Alasan |
|---|---|---|---|
| Diffusora | `#4f46e5` | `#818cf8` | indigo senja, bayangan di atas permukaan |
| Quadpix | `#171717` | `#fafafa` | monokrom modul QR hitam-putih |
| Gradfold | `#a21caf` | `#e879f9` | magenta lipatan gradasi |
| Lygopix | `#15803d` | `#4ade80` | hijau hemat, berkas mengecil |
| Paletheia | `#c2410c` | `#fb923c` | oranye pigmen palet |
| Pattix | `#9f1239` | `#fb7185` | burgundy kain ubin tekstil |
| Glyphvox | `#1d4ed8` | `#93c5fd` | biru tinta huruf |
| Iconietta | `#b45309` | `#fbbf24` | amber lencana ikon |
| Praximorph | `#0f766e` | `#2dd4bf` | teal sirkuit, sistem untuk AI |

Permukaan tiap produk berembun warna aksennya sangat tipis, cukup untuk
terasa beda tanpa mengotori material hasil pengguna. `onAccent` putih di
terang dan `#171717` di gelap, kecuali Quadpix yang membaliknya mengikuti
monokromnya.

## 3. Tipografi

Manrope untuk antarmuka, JetBrains Mono untuk angka, kode, dan nilai teknis,
keduanya self-hosted, tanpa permintaan ke Google. Keluarga produk disamakan
ke Manrope seperti Valchora atas keputusan Naufal 20 Desember 2026,
menggantikan Inter; app yang sudah dibangun dengan Inter menyusul diganti
saat app itu disentuh berikutnya. Skala rem, basis 16px:

| Peran | Ukuran | Bobot | Catatan |
|---|---|---|---|
| Judul halaman | 1.75 | 700 | satu per halaman |
| Judul panel | 0.8125 | 600 | huruf besar, spasi huruf 0.04em |
| Isi | 1 | 400 | tinggi baris 1.5 |
| Label kontrol | 0.875 | 500 | |
| Keterangan | 0.8125 | 400 | warna `muted` |
| Nilai teknis | 0.875 mono | 400 | tabular, rata kanan di baris kontrol |
| Kode ekspor | 0.8125 mono | 400 | tinggi baris 1.6 |

Input teks dan angka minimal 16px di ponsel agar iOS tidak auto-zoom.
Glyphvox adalah pengecualian yang disengaja: font yang sedang dinilai tampil
sebagai materialnya, antarmukanya tetap Manrope.

## 4. Spasi, radius, border, shadow

- Spasi kelipatan 4px: 4, 8, 12, 16, 24, 32, 48. Padding panel 16, jarak
  antarbaris kontrol 12, padding sisi halaman 16 di ponsel.
- Radius: kontrol 8px, panel 12px, bidang pratinjau 12px. Tanpa radius
  kapsul penuh kecuali toggle dan slider thumb.
- Border 1px `border` untuk panel, `borderStrong` untuk kontrol yang harus
  terbaca sebagai dapat disentuh.
- Shadow antarmuka hemat: hanya untuk lapisan melayang (dialog, dropdown,
  sheet) `0 8px 24px rgb(0 0 0 / 0.16)`. Bayangan sebagai material hanya di
  Diffusora, di pratinjaunya. Item terpilih ditandai aksen, bukan bayangan.

## 5. Komponen kontrol alat

Semua di `packages/ui`, dipakai apa adanya; aplikasi tidak membuat varian
sendiri tanpa menambahkannya ke package.

- **Button**: aksi utama aksen, aksi sekunder permukaan berborder. Label kata
  kerja. Unduh/ekspor selalu tombol utama di panel ekspor.
- **Panel**: wadah kelompok kontrol, judul panel di atas, isi baris kontrol.
- **Slider** (`Slider.svelte`): label kiri, nilai mono kanan, rel di bawah
  atau sebaris; nilai selalu terlihat, tidak hanya saat digeser.
- **NumberInput** (`NumberInput.svelte`): angka mono, satuan sesudahnya,
  min/max/step dari skema, nilai di luar rentang tidak diterapkan dan
  ditandai `danger` dengan penjelasan, bukan diam-diam dijepit.
- **Pemilih warna**: swatch kotak radius 8 dengan nilai HEX mono di samping;
  swatch terpilih berborder aksen 2px. Bidang warna hasil pengguna tidak
  pernah ditimpa token antarmuka.
- **Bilah ringkasan ponsel** (≤1023px): ringkasan pilihan + Acak/Unduh
  menempel di bawah, padding 16px + safe-area, tiap kotak ringkasan membuka
  bottom sheet kelompoknya. Sheet: focus trap, Escape menutup, fokus kembali
  ke pemicu, tertutup saat resize ke desktop.
- **Dialog pemilih** (pola, motif, font, preset): grid thumbnail material
  nyata, pencarian, item terpakai bertanda; thumbnail lazy dengan placeholder
  `surfaceMuted`, kegagalan chunk memicu pemulihan, bukan placeholder abadi.

## 6. Keadaan

- Hover: hanya perangkat penunjuk halus; perubahan kecerahan atau border,
  tanpa geser layout.
- Fokus: `:focus-visible` outline 2px `accent`, offset 2px, kontras ≥3:1
  terhadap latar di kedua mode. Fokus tidak pernah dihilangkan.
- Terpilih: border aksen 2px dan/atau isian aksen; tidak hanya beda warna,
  tambah tanda teks atau ikon bila maknanya penting.
- Disabled: opacity 0.55, kursor not-allowed, alasan tersedia di dekatnya
  bila bukan hal yang jelas.
- Galat/peringatan: `danger` memblokir, `warning` tidak; keduanya dengan
  teks penjelasan dan jalan keluar, bukan hanya warna.

## 7. Gerak

Transisi 120–200ms ease-out untuk keadaan kontrol dan sheet. Tanpa animasi
latar, tanpa pinned scroll kecuali satu section yang memang membutuhkannya
dan disetujui. `prefers-reduced-motion` mematikan transisi dan animasi
non-esensial. Pratinjau alat berubah seketika mengikuti kontrol, tanpa
animasi perantara yang menunda hasil.

## 8. Aksesibilitas

- Kontras teks ≥4.5:1, teks besar dan ikon bermakna ≥3:1, di terang dan gelap.
- Target sentuh ≥40px, baris kontrol ponsel ≥44px.
- Semua kontrol berlabel terhubung (`for`/`id` atau `aria-label`), slider
  punya nilai terbaca pembaca layar, perubahan hasil diumumkan lewat live
  region seperlunya tanpa membanjiri.
- Urutan Tab mengikuti urutan visual; dialog dan sheet memerangkap fokus.
- `forced-colors` dasar dihormati: border dan outline tetap terlihat.
- Alat muat satu layar di desktop; di ponsel bilah ringkasan tidak menutupi
  isi terakhir (padding bawah = tinggi bilah + safe-area).

## 9. Ikon

Lucide inline SVG self-hosted, lisensi ISC, ukuran 16/20, stroke 1.75.
Ikon mendampingi label, bukan menggantikannya, kecuali kontrol yang sudah
universal (unduh, acak, tutup) dan tetap ber-`aria-label`. Tanpa ikon font,
tanpa CDN, tanpa emoji sebagai ikon antarmuka.

## 10. Dwibahasa

Indonesia dan Inggris sejak V1, alamat `/id/` dan `/en/`, bahasa ditentukan
URL, pemilih bahasa menavigasi ke padanannya dan mempertahankan state hash.
Istilah teknis yang memang dipakai apa adanya (shadow, gradient, QR) boleh
tetap, dijelaskan dengan bahasa sederhana saat pertama muncul. Label kontrol
tidak boleh terpotong di bahasa mana pun; uji di lebar 360px kedua bahasa.

## 11. Karakter per produk

Bahan visual masing-masing dari PRD-nya; struktur dan kontrol tetap sama,
warna aksen dan nuansa permukaan berbeda sebagai ciri khas (§2).

- **Paletheia** — warna itu sendiri: swatch besar, skala 50–950 sebagai pita,
  peran semantik; antarmuka netral supaya palet pengguna yang bicara.
- **Iconietta** — ikon pada ukuran nyata: pratinjau 16px sampai 512px,
  safe area terlihat, varian terang/gelap berdampingan.
- **Lygopix** — perbandingan sebelum/sesudah dan angka ukuran berkas;
  daftar batch sebagai tabel kerja, bukan galeri.
- **Gradfold** — bidang gradasi memenuhi pratinjau, katalog 48 preset
  sebagai pita warna; titik henti warna di atas relnya.
- **Quadpix** — modul QR tajam tanpa anti-alias dekoratif, panduan ukuran
  cetak dan jarak pindai, hasil uji pindai tampil sebagai keadaan.
- **Diffusora** — bayangan di atas permukaan netral, lima level elevasi
  berdampingan; satu-satunya produk yang bayangannya adalah material.
- **Glyphvox** — huruf sebagai material: contoh teks nyata tiga peran,
  katalog font terkurasi, lisensi tiap font terlihat.
- **Praximorph** — dokumen hasil: DESIGN.md dan token sebagai keluaran
  utama, contoh per jenis produk, larangan anti-generik sebagai peringatan.
- **Pattix** — ubin seamless dan tes susunan 3×3 selalu terlihat; motif
  sebagai ubin, bukan dekorasi latar halaman.

## 12. Yang dilarang

- Warna, radius, atau font ditulis langsung di aplikasi di luar token.
- Kapsul/pill dekoratif sebagai label section, hero, kartu, atau pemilih.
- Foto stok atau foto generate menyamar sebagai hasil alat, arsip, atau
  testimoni. Material produk ini hasil alatnya sendiri.
- Skor, peringkat, atau statistik tanpa dasar terukur.
- Gradien, bayangan keras, atau pola latar sistemik sebagai kostum keluarga.
- Mengubah karakter produk saudara demi keseragaman; keseragaman ada di
  struktur dan kontrol, bukan di material.
- Menambah komponen di aplikasi yang seharusnya masuk `packages/ui`.

## 13. Gerbang

Sebelum rilis tiap produk: check, lint, tes, build hijau, Pengecekan
menyeluruh desktop 1280, tablet 768, ponsel 390/360, kedua bahasa, terang
dan gelap. Token baru masuk `packages/theme` beserta tesnya dan baris di
dokumen ini pada perubahan yang sama.
