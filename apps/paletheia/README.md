# Paletheia

Generator palet warna di browser: mulai dari satu warna dasar, kunci warna
yang sudah pas, lalu ekspor tokennya.

Status: desain disetujui Naufal 26 Desember 2026, fungsi V1 terbangun lokal
di clone ini. Belum di-push dan belum ter-deploy, menunggu domain halaman
pusat. Logo masih placeholder dari favicon scaffold (kotak dengan tiga
batang warna), bukan logo buatan Naufal.

Isinya: palet kurasi awal 5 warna berperan semantik
(primary/secondary/accent/surface/text), 8 harmoni (analog, komplementer,
split-complementary, triadik, tetradik, persegi, monokromatik, shades),
acak terkendali dengan kunci per warna dan urungkan, sunting warna via
HEX/RGB/HSL/OKLCH dengan tanda luar gamut sRGB, skala 50–950, matriks
kontras WCAG dengan saran tingkat skala, simulasi protanopia/deuteranopia/
tritanopia/akromatopsia, pratinjau antarmuka dari peran palet, ekstraksi
warna dari gambar lokal (termasuk klik titik), impor HEX/DTCG JSON/CSS
variables dengan pratinjau dan pilihan maksimal 8 warna, ekspor DTCG JSON
2025.10 (sumber token utama, skala sebagai grup `<peran>-scale`), CSS
variables, Tailwind v4, daftar HEX, lembar SVG dan PNG, tautan berbagi
state URL berversi, alamat `/id/` `/en/`, generator pas satu layar di
desktop dan tablet (ponsel menggulir), penjelasan di popover ikon info,
tema terang/gelap mengikuti perangkat dengan pilihan manual tersimpan, dan
analitik agregat tanpa cookie (diam sampai endpoint dikonfigurasi saat
deploy, Do Not Track dihormati). Acuan: `docs/prd/01-paletheia-prd.md`
v0.3 (revisi harmoni Persegi 26 Desember 2026) dan `docs/design-system.md`
(aksen oranye pigmen `#c2410c`/`#fb923c`).

Posisi urutan bangun: 6 dari 10, sesudah Lygopix.
