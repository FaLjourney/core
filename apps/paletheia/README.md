# Paletheia

Generator palet warna di browser: mulai dari satu warna dasar, kunci warna yang
sudah pas, lalu ekspor tokennya.

Versi ini dibuat ulang dari versi sebelumnya pada 26 Desember 2026, lalu dipasang
menggantikannya di `apps/paletheia` repo `core` pada 28 Desember 2026. Fungsi
dan isinya mengikuti versi itu, tampilannya dirancang dari nol. Kodenya tidak
memakai paket `@core/*`: bagian yang dipakai sudah masuk ke `src/lib`.

## Menjalankan

Butuh Node 24.

```sh
npm install
npm run dev
```

Sebelum deploy, jalankan `npm run check`, `npm run lint`, `npm test`, dan
`npm run build`. Hasilnya situs statis di folder `build/`; `vercel.json` sudah
berisi pengaturannya.

Analitik tidak mengirim apa pun sampai `VITE_ANALYTICS_ENDPOINT` diisi.

## Warna

Putih mendominasi, dan lima warna ini jadi aksennya. Kelimanya juga jadi palet
pembuka. Sisanya hitam, putih, dan abu-abu untuk garis dan teks sekunder.

| Warna  | HEX       | Garis untuk bagian         | Bidang                                      |
| ------ | --------- | -------------------------- | ------------------------------------------- |
| Pink   | `#ff70a6` | Skala                      | Tombol Acak palet                           |
| Koral  | `#ff9770` | Kontras, penglihatan warna | Pesan galat                                 |
| Kuning | `#ffd670` | Contoh antarmuka           | Peringatan, tombol acak saat semua terkunci |
| Lime   | `#e9ff70` | Gambar dan impor           | Pesan berhasil                              |
| Biru   | `#70d6ff` | Ekspor                     | Hanya di palet pembuka                      |

Teks di atas kelimanya hitam: kontrasnya 8,12:1 sampai 19:1, sedangkan teks putih
paling tinggi hanya 2,59:1. Karena alasan yang sama, warna-warna ini tidak dipakai
sebagai warna teks di latar putih. Satu pengecualian: tulisan tombol Acak palet
memakai `#6b0036`, tingkat 800 dari skala pink, dengan kontras 4,84:1.

Di palet pembuka, `text` di atas `surface` hanya 1,49:1, jadi tidak lulus AA.
Contoh antarmuka menggantinya dengan tingkat 600 dari skala `text` (`#006e8e`,
5,25:1), dan alatnya menyarankan tingkat yang sama.

Kalau warnanya diganti, ubah di `src/app.css`, `defaultState()` di
`src/lib/palette.ts` beserta tesnya, tanda merek dan tulisan tombol Acak palet
(`.go`) di `src/lib/Tool.svelte`, dan `static/favicon.svg`.

## Tata letak

Halamannya satu bagan. Kolomnya warna palet, dari generator sampai penglihatan
warna, dan kolom yang dipilih terbuka lebar di semua bagian. Barisnya apa yang
diukur.

Gambar, impor, dan ekspor terbuka sebagai pop-up dari bilah atas karena sekali
jalan: dibuka saat perlu, lalu ditutup. Skala, kontras, dan contoh antarmuka tetap
di halaman supaya hasilnya terlihat saat palet diubah. Gambar juga bisa dijatuhkan
di mana saja di halaman.

Penjelasan selalu di balik ikon info di sebelah judul atau labelnya, tidak ditulis
di halaman. Yang tampil langsung hanya hasil, pilihan, dan pesan yang butuh
tindakan.

| Layar                              | Susunan generator                                       |
| ---------------------------------- | ------------------------------------------------------- |
| Mendatar, lebar 960 px ke atas     | Kontrol di kiri, satu layar kalau tinggi minimal 540 px |
| Tegak atau lebar 700 sampai 959 px | Kolom di atas, satu layar kalau tinggi minimal 860 px   |
| Di bawah 700 px                    | Warna jadi baris, tombol Acak palet menempel di bawah   |

## Yang berubah dari versi di repo core

Perbaikan:

- Harmoni memberi warna yang selalu berbeda, juga dari warna yang dikunci. Di versi
  lama, Komplementer selalu menghasilkan dua warna kembar.
- Menambah warna membiarkan warna lain tetap seperti semula.
- `oklch(62% …)` terbaca, dan angka yang rusak ditolak.
- Ekspor OKLCH dan daftar HEX bisa diimpor lagi dengan warna dan nama yang sama.
- Palet bertahan saat ganti bahasa. Tautan berbagi di alamat bertahan saat pindah
  bagian.
- Kontrol muat di laptop pendek seperti 1366×650. Di versi lama, panelnya keluar
  layar 96 px.
- Pesan sesudah menyalin cukup satu baris. Dulu seluruh isi JSON ikut tampil.

Tampilan:

- Matriks kontras punya baris hitam dan putih.
- Semua simulasi penglihatan warna tampil sekaligus. Tombol gantinya pindah ke
  contoh antarmuka.
- Dialog sunting punya penggeser kecerahan dan chroma.
- Gambar, impor, dan ekspor pindah dari halaman ke pop-up.

## Yang masih sementara

- Logo lima pita di `static/favicon.svg` masih pengganti sampai ada logo jadi.
- Tautan ke halaman pusat belum ada karena domainnya belum diputuskan.

## Lisensi

Kode berlisensi AGPL-3.0 (lihat [LICENSE](LICENSE)). Palet yang dibuat dengan alat
ini bebas dipakai, termasuk untuk pekerjaan komersial, tanpa atribusi.
