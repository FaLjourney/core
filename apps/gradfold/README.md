# Gradfold

Gradient generator: linear, radial, dan conic dengan interpolasi OKLCH
sebagai bawaan dan sRGB sebagai pilihan.

Status: UI/UX disetujui Naufal 20 Desember 2026, fungsi V1 terbangun, dan
ter-deploy untuk pengecekan di https://gradfold.vercel.app. Belum rilis
resmi, menunggu domain Falverse.

Isinya: rel titik henti warna yang dapat diseret, katalog 48 preset (36 dari
palet Valchora, 12 preset Gradfold), pratinjau konteks, peringatan kontras,
pratinjau shader lipatan buatan sendiri dari warna titik henti (izin Naufal
20 Desember 2026; keluaran CSS tetap gradient biasa), acak ber-seed, riwayat
lokal 20 gradient, tautan berbagi state, impor palet dan JSON Gradfold,
ekspor CSS/CSS variables/Tailwind v4/DTCG JSON, unduh SVG, PNG sampai
7680×4320 dengan dithering bawaan aktif, alamat `/id/` `/en/`, alat satu
layar di desktop, dan analitik agregat tanpa cookie (diam sampai endpoint
dikonfigurasi saat deploy). Logo G piksel buatan Naufal. Acuan:
`docs/prd/04-gradfold-prd.md` v0.3 dan `docs/design-system.md` (aksen
magenta `#a21caf`/`#e879f9`).

Posisi urutan bangun: 4 dari 10, sesudah Quadpix.
