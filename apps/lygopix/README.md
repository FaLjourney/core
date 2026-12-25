# Lygopix

Kompresor gambar di browser. Gambar diproses lokal penuh di perangkat
pengguna dan tidak diunggah ke server.

- Masukan JPEG, PNG, WebP, AVIF, dan HEIC (HEIC hanya masukan, dibaca
  hanya bila browser mendukungnya, misalnya Safari).
- Keluaran JPEG, PNG, WebP, AVIF mengikuti format asli sebagai bawaan;
  format yang tidak bisa ditulis browser dinonaktifkan dengan penjelasan.
- Preset kualitas Tinggi/Seimbang/Kecil plus slider, target ukuran
  maksimum, lebar maksimum, metadata dihapus sebagai bawaan.
- Batch sampai 50 berkas, diproses satu per satu, unduhan tunggal dan ZIP.

Status: V1 dibangun 26 Desember 2026 dari desain yang disetujui Naufal.
Gerbang spike PRD §15.1 masih berlaku untuk klaim: codec WASM AVIF/WebP
di Safari belum dibangun (format dinonaktifkan di browser yang tidak bisa
menulisnya), decoder HEIC pihak ketiga belum dipasang (HEIC dibaca hanya
lewat dukungan bawaan browser), dan batas memori ponsel belum diukur di
perangkat fisik.

PRD: `docs/prd/03-lygopix-prd.md`. Token desain dari `@core/theme`
(aksen hijau `#15803d`/`#4ade80`), struktur mengikuti
`docs/design-system.md`.

Gerbang rilis: `npm run check && npm run lint && npm test && npm run build`
di folder ini, lalu Pengecekan menyeluruh desktop/tablet/ponsel, kedua
bahasa, terang dan gelap.

Lisensi kode AGPL-3.0. Hasil kompresi bebas dipakai, termasuk komersial,
tanpa atribusi.
