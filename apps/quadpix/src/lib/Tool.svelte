<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import {
		cssVariables,
		getStoredThemeMode,
		productTokens,
		setStoredThemeMode,
		type ResolvedTheme
	} from '@core/theme';
	import { track } from '@core/analytics';
	import { Slider } from '@core/ui';
	import ShaderBackdrop from './ShaderBackdrop.svelte';
	import {
		buildPayload,
		buildPdf,
		contrastRatio,
		decodeCheck,
		emptyFields,
		logoMaxPercent,
		qrMatrix,
		printGuidance,
		qrPath,
		qrSvg,
		snapPngSize,
		validateFields,
		type ContentType,
		type CornerStyle,
		type ErrorLevel,
		type Fields,
		type ModuleShape,
		type RasterLogo,
		type ValidationError
	} from './qr';

	type Lang = 'id' | 'en';
	let { lang }: { lang: Lang } = $props();

	const copy = {
		id: {
			title: 'Quadpix — Generator QR',
			description:
				'Quadpix — generator QR di browser. Tanpa akun, isi QR diproses lokal dan tidak disimpan.',
			navTool: 'Alat',
			navHow: 'Cara pakai',
			navPrivacy: 'Privasi',
			navMain: 'Utama',
			themeLabel: 'Ganti tema terang atau gelap',
			themeLight: 'Terang',
			themeDark: 'Gelap',
			heading: 'Buat QR yang terbaca',
			introMeta: '8 jenis isi · SVG / PNG / PDF · uji pindai dekoder',
			marquee: 'QR yang terbaca — tanpa akun — isi tidak disimpan — ',
			intro:
				'Generator QR di browser, tanpa akun. Isi QR diproses di perangkatmu dan tidak disimpan, termasuk kata sandi Wi-Fi.',
			content: 'Isi konten',
			contentKind: 'Jenis isi QR',
			typeLabels: {
				url: 'URL',
				text: 'Teks',
				wifi: 'Wi-Fi',
				email: 'Email',
				phone: 'Telepon',
				sms: 'SMS',
				vcard: 'Kontak',
				geo: 'Lokasi'
			},
			urlLabel: 'Alamat URL',
			urlHint: 'Tanpa https:// juga bisa, kami tambahkan.',
			textLabel: 'Teks',
			textPlaceholder: 'Tulis teks yang muncul saat QR dipindai',
			ssidLabel: 'Nama jaringan (SSID)',
			ssidPlaceholder: 'Wi-Fi Kafe',
			wifiPasswordLabel: 'Kata sandi',
			wifiPasswordHint:
				'Kata sandi ini hanya masuk ke QR yang kamu unduh. Tidak dikirim ke mana pun.',
			securityLabel: 'Keamanan',
			noPassword: 'Tanpa kata sandi',
			hiddenNetwork: 'Jaringan tersembunyi',
			emailLabel: 'Alamat email',
			subjectLabel: 'Subjek (boleh kosong)',
			messageLabel: 'Isi pesan (boleh kosong)',
			phoneLabel: 'Nomor telepon',
			smsNumberLabel: 'Nomor tujuan',
			smsMessageLabel: 'Pesan (boleh kosong)',
			nameLabel: 'Nama',
			namePlaceholder: 'Nama lengkap',
			contactPhoneLabel: 'Telepon',
			contactEmailLabel: 'Email',
			orgLabel: 'Organisasi (boleh kosong)',
			latLabel: 'Lintang',
			lngLabel: 'Bujur',
			geoLabelLabel: 'Label tempat (boleh kosong)',
			geoLabelPlaceholder: 'Kafe Bandung',
			geoHint: 'Salin koordinat dari aplikasi peta, misalnya -6,9175 dan 107,6191 untuk Bandung.',
			appearance: 'Desain QR',
			moduleShape: 'Bentuk modul',
			shapeLabels: { square: 'Persegi', rounded: 'Membulat', dot: 'Titik' },
			cornerLabel: 'Sudut pencari',
			cornerLabels: { square: 'Persegi', rounded: 'Membulat' },
			quietZoneLabel: 'Zona tenang',
			quietZoneUnit: ' modul',
			quietZoneHint:
				'Ruang kosong di sekeliling QR. Standarnya minimal 4 modul, jadi tidak bisa kurang dari itu.',
			colorLabel: 'Warna',
			presetLabels: ['Hitam', 'Indigo', 'Hutan', 'Burgundy', 'Terbalik'],
			moduleColor: 'Modul',
			backgroundColor: 'Latar',
			contrast: 'Kontras',
			contrastSafe: '— di atas 4,5:1',
			contrastWarn: '— perlu perhatian',
			contrastLow: '— terlalu rendah',
			logoHeading: 'Logo di tengah',
			logoAlt: 'Logo yang akan ditaruh di tengah QR',
			removeLogo: 'Hapus logo',
			logoSizeLabel: 'Ukuran logo',
			logoHint:
				'Selama ada logo, koreksi error naik ke H supaya QR tetap terbaca. Ukuran logo dibatasi, dan hasil akhirnya harus lolos uji pindai dulu.',
			chooseLogo: 'Pilih berkas logo',
			chooseLogoHint:
				'PNG atau SVG berlatar transparan paling enak dipakai. Berkasnya tetap di perangkatmu, tidak disimpan.',
			exportHeading: 'Unduh',
			formatLabel: 'Format',
			pdfHint: 'PDF satu halaman seukuran cetak yang dipilih, modulnya vektor.',
			fileSizeLabel: 'Ukuran berkas',
			printSizeLabel: 'Ukuran cetak',
			errorLevelLabel: 'Koreksi error',
			errorLevelHint:
				'Makin tinggi koreksi error, makin padat QR-nya. Imbalannya, QR lebih tahan rusak dan tertutup logo.',
			previewContext: 'Konteks pratinjau',
			contextLabels: { qr: 'QR saja', kartu: 'Kartu meja', poster: 'Poster' },
			scanToOpen: 'Pindai untuk membuka',
			exampleNote: 'Pratinjau contoh. Isi formulir untuk membuat QR-mu.',
			artNote:
				'Karya contoh dari Valchora, Dithering × Bara. QR-mu sendiri tetap di bidang putih, biar terbaca.',
			qrPreviewLabel: 'Pratinjau QR',
			exampleSuffix: ' (contoh)',
			qrTooLong: 'Isi terlalu panjang untuk dibuat jadi QR pada koreksi error ini.',
			statusReady: 'Siap diunduh',
			statusWarn: 'Perlu perhatian',
			statusBlocked: 'Belum bisa diunduh',
			readyNote: 'Uji pindai dekoder lolos, tidak ada masalah lain.',
			scanPassed: 'Uji pindai dekoder lolos: QR terbaca persis seperti isinya.',
			scanTesting: 'Menguji pindai QR dengan dekoder lokal…',
			scanFailed:
				'Uji pindai dekoder gagal, QR ini belum terbaca. Kecilkan logo, naikkan kontras, pakai modul persegi, atau perlebar zona tenang.',
			blockerEmpty: 'Isi belum diisi, pratinjau masih contoh.',
			blockerTooLong:
				'Isi terlalu panjang untuk tingkat koreksi error ini. Pendekkan isi atau turunkan koreksi error.',
			blockerContrast: 'Kontras di bawah 3:1. Gelapkan modul atau terangkan latar.',
			validation: {
				email: 'Alamat email belum valid. Periksa formatnya, misalnya halo@contoh.id.',
				phone:
					'Nomor telepon belum valid. Pakai angka, boleh diawali +, spasi, tanda hubung, dan kurung.',
				sms: 'Nomor tujuan belum valid. Pakai angka, boleh diawali +, spasi, tanda hubung, dan kurung.',
				geoLat: 'Lintang harus angka antara -90 dan 90.',
				geoLng: 'Bujur harus angka antara -180 dan 180.',
				wifiPassword:
					'Kata sandi Wi-Fi belum diisi. Isi kata sandinya atau pilih Tanpa kata sandi.',
				contactEmail: 'Email kontak belum valid. Periksa formatnya, misalnya halo@contoh.id.',
				contactPhone:
					'Telepon kontak belum valid. Pakai angka, boleh diawali +, spasi, tanda hubung, dan kurung.'
			} as Record<ValidationError, string>,
			warnContrast:
				'Kontras 3:1 sampai 4,5:1, sebagian pemindai bisa kesulitan dan uji dekoder tetap menentukan.',
			warnInverted:
				'QR terbalik, modul lebih terang dari latar. Sebagian pemindai tidak mendukungnya.',
			warnShape: 'Modul membulat atau titik lebih sulit dibaca pada ukuran kecil.',
			warnPrint: (printMm: number, minMm: number) =>
				`Ukuran cetak ${printMm} mm di bawah panduan ${minMm} mm untuk kepadatan ini.`,
			warnLogo: 'Logo mendekati batas aman. Kecilkan bila uji pindai gagal.',
			warnQuiet:
				'Zona tenang di bawah 4 modul. Jangan potong ruang kosong di sekeliling QR saat mencetak.',
			factModules: 'Modul',
			factModulesUnit: 'modul',
			factPrintMin: 'Cetak min.',
			factScanDistance: 'Jarak pindai',
			factsHint:
				'Panduan ukuran bersifat perkiraan. Uji QR pada ukuran dan media akhir sebelum dicetak banyak.',
			download: 'Unduh',
			downloaded: (name: string) =>
				`Terunduh: ${name}. Coba pindai hasilnya sekali sebelum dibagikan.`,
			sceneAlt:
				'Kartu meja kafe dengan karya dither merah dan oranye di atas QR hitam-putih, ponsel siap memindai',
			sceneCaption: 'Ilustrasi suasana. QR pada foto ini bukan QR sungguhan.',
			sceneHeading: 'Dicetak, ditempel, dipindai.',
			sceneBody1:
				'QR di kartu meja atau kemasan cuma duduk diam sampai ada yang memindainya. Sebelum kamu mengunduh, Quadpix memeriksa zona tenang, kontras, dan ukuran cetaknya.',
			sceneBody2Before: 'Karya di kartu dan poster pratinjau berasal dari',
			sceneBody2After:
				', generator wallpaper dari keluarga yang sama. Di Quadpix karya itu dipakai sebagai bahan cetak.',
			howHeading: 'Cara pakai',
			howSteps: [
				['Pilih jenis isi.', 'URL, Wi-Fi, kontak, lokasi, dan empat jenis lain.'],
				[
					'Atur tampilannya.',
					'Warna dan logo bebas, asal kontrasnya cukup dan zona tenangnya tidak dipotong.'
				],
				[
					'Unduh lalu uji.',
					'Pindai hasil akhir pada ukuran sebenarnya sebelum dicetak atau dibagikan.'
				]
			],
			privacyHeading: 'Isi QR tetap di perangkatmu.',
			privacyBody:
				'Semua proses berjalan di browser-mu. Kata sandi Wi-Fi, nomor telepon, data kontak: tidak ada yang dikirim ke server, tidak ada yang disimpan. Yang tersimpan cuma pengaturan tampilan dan ekspor, di perangkatmu sendiri.',
			staticHeading: 'QR-nya statis.',
			staticBody:
				'Isi QR tertanam di gambarnya, jadi kalau alamat tujuan berubah, kamu perlu membuat QR baru. Quadpix juga tidak membuat QR pembayaran seperti QRIS. Dan soal terbaca: uji dekoder di sini bukti lokal, bukan jaminan untuk semua pemindai.',
			faqHeading: 'Pertanyaan umum',
			faq: [
				[
					'Apakah QR hasil Quadpix gratis untuk dipakai jualan?',
					'Ya. Hasil yang kamu buat bebas dipakai, termasuk untuk pekerjaan komersial, tanpa atribusi. Logo yang kamu unggah tetap mengikuti hak pemiliknya.'
				],
				[
					'Kenapa tombol unduh kadang tidak bisa ditekan?',
					'Biasanya karena isi belum valid, kontrasnya terlalu rendah, atau uji pindai dekoder gagal. Kotak status menuliskan alasannya dan cara memperbaikinya.'
				],
				[
					'Apakah QR bisa diubah setelah dicetak?',
					'Tidak. QR Quadpix statis, isinya tertanam di gambar. Kalau tujuan berubah, buat dan cetak QR baru.'
				],
				[
					'Format apa yang sebaiknya diunduh untuk cetak?',
					'Untuk cetak, PDF atau SVG. Modulnya vektor, jadi tetap tajam di ukuran berapa pun. PNG lebih cocok untuk layar dan dokumen.'
				]
			],
			validationUrlScheme: 'Skema URL itu tidak didukung. Pakai alamat http:// atau https://.',
			validationUrl: 'Alamat URL mengandung spasi. Periksa lagi alamatnya.',
			showPassword: 'Tampilkan',
			hidePassword: 'Sembunyikan',
			wifiAccessWarning: 'Siapa pun yang memindai QR ini mendapat akses ke jaringanmu.',
			payloadPreviewLabel: 'Isi akhir QR',
			textCounter: (n: number) => `${n} karakter`,
			warnDenseText:
				'Teks panjang membuat QR sangat padat dan lebih sulit dipindai. Pertimbangkan memendekkannya.',
			emailDraftHint:
				'Memindai QR membuka draf email di aplikasi email pemindai, tidak terkirim otomatis.',
			smsDraftHint: 'Memindai QR membuka draf SMS di ponsel pemindai, tidak terkirim otomatis.',
			titleLabel: 'Jabatan (boleh kosong)',
			websiteLabel: 'Situs web (boleh kosong)',
			addressLabel: 'Alamat (boleh kosong)',
			noteLabel: 'Catatan (boleh kosong)',
			logoTooLarge: 'Berkas logo lebih dari 5 MB. Pilih berkas yang lebih kecil.',
			logoTooBigDimensions: 'Ukuran gambar logo lebih dari 4096 piksel. Kecilkan dulu gambarnya.',
			logoScaledNotice: 'Logo diperkecil otomatis agar aman diproses.',
			logoClampNotice: 'Ukuran logo dibatasi rumus aman untuk kepadatan QR ini.',
			logoInvalid: 'Berkas itu tidak bisa dibaca sebagai gambar. Pilih PNG, JPG, atau SVG.',
			scanError: 'Dekoder uji pindai gagal berjalan, unduhan diblokir. Coba lagi.',
			scanRetry: 'Coba uji lagi',
			resetSettings: 'Atur ulang pengaturan',
			factModuleSize: 'Ukuran modul',
			warnPngSmall:
				'PNG ini kecil untuk kepadatan QR-nya. Naikkan ukuran berkas atau pakai SVG/PDF untuk cetak.',
			blockerTooLongLogo:
				'Isi terlalu panjang pada koreksi error H yang dipaksa logo. Pendekkan isi atau hapus logo.',
			hexLabel: 'Kode hex',
			footerFamily:
				'Bagian dari keluarga alat desain Falverse: Valchora, Diffusora, Gradfold, Lygopix, Paletheia, Pattix, Glyphvox, Iconietta, dan Praximorph.',
			footerRights:
				'Hasil QR bebas dipakai termasuk komersial tanpa atribusi. Kode Quadpix berlisensi AGPL-3.0.',
			features: [
				['Lokal dan privat', 'Isi QR diproses di browser dan tidak disimpan, tanpa akun.'],
				[
					'Teruji dekoder',
					'Sebelum unduhan dibuka, hasil akhirnya didekode ulang dan dicocokkan dengan isinya.'
				],
				['Panduan cetak', 'Ukuran minimum dan jarak pindai dihitung dari kepadatan QR-mu.'],
				['SVG, PNG, PDF', 'Vektor untuk cetak, PNG untuk layar, PDF satu halaman seukuran cetak.']
			],
			typesHeading: 'Delapan jenis QR',
			typesBody: 'Klik salah satu, formulir di alat di atas langsung menyesuaikan.',
			typeDescriptions: {
				url: 'Tautan ke menu, formulir, atau halaman apa pun.',
				text: 'Teks bebas yang muncul saat dipindai.',
				wifi: 'Tamu terhubung tanpa mengetik kata sandi.',
				email: 'Draf email siap kirim ke alamatmu.',
				phone: 'Nomor siap ditelepon sekali ketuk.',
				sms: 'Draf pesan ke nomor tujuan.',
				vcard: 'Kontak lengkap tersimpan di ponsel.',
				geo: 'Koordinat tempat dengan label opsional.'
			},
			footerDesc: 'Generator QR statis di browser, bagian dari keluarga alat desain Falverse.',
			footerTool: 'Alat',
			footerFamilyHeading: 'Keluarga Falverse',
			footerHelp: 'Bantuan',
			navTypes: 'Jenis QR',
			navFaq: 'Pertanyaan umum'
		},
		en: {
			title: 'Quadpix — QR Generator',
			description:
				'Quadpix — a QR generator in your browser. No account, QR content is processed locally and never stored.',
			navTool: 'Tool',
			navHow: 'How to use',
			navPrivacy: 'Privacy',
			navMain: 'Main',
			themeLabel: 'Switch between light and dark theme',
			themeLight: 'Light',
			themeDark: 'Dark',
			heading: 'Make a QR code that scans',
			introMeta: '8 content types · SVG / PNG / PDF · decoder scan test',
			marquee: 'A QR code that scans — no account — content never stored — ',
			intro:
				'A QR generator in your browser, no account needed. QR content is processed on your device and never stored, Wi-Fi passwords included.',
			content: 'Add your content',
			contentKind: 'QR content type',
			typeLabels: {
				url: 'URL',
				text: 'Text',
				wifi: 'Wi-Fi',
				email: 'Email',
				phone: 'Phone',
				sms: 'SMS',
				vcard: 'Contact',
				geo: 'Location'
			},
			urlLabel: 'URL address',
			urlHint: 'You can leave out https://, we add it for you.',
			textLabel: 'Text',
			textPlaceholder: 'Write the text shown when the QR code is scanned',
			ssidLabel: 'Network name (SSID)',
			ssidPlaceholder: 'Cafe Wi-Fi',
			wifiPasswordLabel: 'Password',
			wifiPasswordHint: 'The password goes into the QR code you download and nowhere else.',
			securityLabel: 'Security',
			noPassword: 'No password',
			hiddenNetwork: 'Hidden network',
			emailLabel: 'Email address',
			subjectLabel: 'Subject (optional)',
			messageLabel: 'Message (optional)',
			phoneLabel: 'Phone number',
			smsNumberLabel: 'Destination number',
			smsMessageLabel: 'Message (optional)',
			nameLabel: 'Name',
			namePlaceholder: 'Full name',
			contactPhoneLabel: 'Phone',
			contactEmailLabel: 'Email',
			orgLabel: 'Organisation (optional)',
			latLabel: 'Latitude',
			lngLabel: 'Longitude',
			geoLabelLabel: 'Place label (optional)',
			geoLabelPlaceholder: 'Bandung cafe',
			geoHint: 'Copy coordinates from a maps app, for example -6.9175 and 107.6191 for Bandung.',
			appearance: 'Design your QR',
			moduleShape: 'Module shape',
			shapeLabels: { square: 'Square', rounded: 'Rounded', dot: 'Dot' },
			cornerLabel: 'Finder corners',
			cornerLabels: { square: 'Square', rounded: 'Rounded' },
			quietZoneLabel: 'Quiet zone',
			quietZoneUnit: ' modules',
			quietZoneHint:
				'The empty space around the QR code. The standard minimum is 4 modules, so it cannot go lower.',
			colorLabel: 'Colour',
			presetLabels: ['Black', 'Indigo', 'Forest', 'Burgundy', 'Inverted'],
			moduleColor: 'Modules',
			backgroundColor: 'Background',
			contrast: 'Contrast',
			contrastSafe: '— above 4.5:1',
			contrastWarn: '— needs attention',
			contrastLow: '— too low',
			logoHeading: 'Centre logo',
			logoAlt: 'Logo that will sit in the centre of the QR code',
			removeLogo: 'Remove logo',
			logoSizeLabel: 'Logo size',
			logoHint:
				'While a logo is attached, error correction goes up to H so the code stays readable. Logo size is capped, and the result still has to pass the scan test.',
			chooseLogo: 'Choose a logo file',
			chooseLogoHint:
				'A PNG or SVG with a transparent background works best. The file stays on your device and is never stored.',
			exportHeading: 'Download',
			formatLabel: 'Format',
			pdfHint: 'A one-page PDF at your chosen print size, with vector modules.',
			fileSizeLabel: 'File size',
			printSizeLabel: 'Print size',
			errorLevelLabel: 'Error correction',
			errorLevelHint:
				'Higher error correction packs the code denser. In return it survives more damage and more of a logo over it.',
			previewContext: 'Preview context',
			contextLabels: { qr: 'QR only', kartu: 'Table card', poster: 'Poster' },
			scanToOpen: 'Scan to open',
			exampleNote: 'Example preview. Fill in the form to make your QR code.',
			artNote:
				'Example artwork from Valchora, Dithering × Bara. Your QR code stays on a white field so it remains readable.',
			qrPreviewLabel: 'QR preview',
			exampleSuffix: ' (example)',
			qrTooLong: 'This content is too long to become a QR code at this error correction level.',
			statusReady: 'Ready to download',
			statusWarn: 'Needs attention',
			statusBlocked: 'Cannot download yet',
			readyNote: 'The decoder scan test passed and no other problems were found.',
			scanPassed: 'Decoder scan test passed: the QR code reads back exactly as intended.',
			scanTesting: 'Testing the QR code with a local decoder…',
			scanFailed:
				'The decoder scan test failed, this QR code does not read back yet. Shrink the logo, raise the contrast, use square modules, or widen the quiet zone.',
			blockerEmpty: 'No content yet, the preview is still an example.',
			blockerTooLong:
				'Content is too long for this error correction level. Shorten it or lower the error correction.',
			blockerContrast: 'Contrast is below 3:1. Darken the modules or lighten the background.',
			validation: {
				email:
					'That email address is not valid yet. Check the format, for example hello@example.com.',
				phone:
					'That phone number is not valid yet. Use digits, optionally starting with +, plus spaces, dashes, and brackets.',
				sms: 'That destination number is not valid yet. Use digits, optionally starting with +, plus spaces, dashes, and brackets.',
				geoLat: 'Latitude must be a number between -90 and 90.',
				geoLng: 'Longitude must be a number between -180 and 180.',
				wifiPassword: 'The Wi-Fi password is empty. Fill it in or choose No password.',
				contactEmail:
					'The contact email is not valid yet. Check the format, for example hello@example.com.',
				contactPhone:
					'The contact phone is not valid yet. Use digits, optionally starting with +, plus spaces, dashes, and brackets.'
			} as Record<ValidationError, string>,
			warnContrast:
				'Contrast is between 3:1 and 4.5:1, some scanners may struggle and the decoder test still decides.',
			warnInverted:
				'Inverted QR code, modules lighter than the background. Some scanners do not support this.',
			warnShape: 'Rounded or dot modules are harder to read at small sizes.',
			warnPrint: (printMm: number, minMm: number) =>
				`Print size ${printMm} mm is below the ${minMm} mm guidance for this density.`,
			warnLogo: 'The logo is close to the safe limit. Shrink it if the scan test fails.',
			warnQuiet:
				'Quiet zone is below 4 modules. Do not trim the empty space around the QR code when printing.',
			factModules: 'Modules',
			factModulesUnit: 'modules',
			factPrintMin: 'Min. print',
			factScanDistance: 'Scan distance',
			factsHint:
				'Size guidance is an estimate. Test the QR code at its final size and material before printing many.',
			download: 'Download',
			downloaded: (name: string) =>
				`Downloaded: ${name}. Try scanning the result once before sharing it.`,
			sceneAlt:
				'Cafe table card with red and orange dither artwork above a black-and-white QR code, phone ready to scan',
			sceneCaption: 'Atmosphere illustration. The QR code in this photo is not a real one.',
			sceneHeading: 'Printed, stuck on, scanned.',
			sceneBody1:
				'A QR code on a table card or a box just sits there until someone scans it. Before you download, Quadpix checks the quiet zone, the contrast, and the print size.',
			sceneBody2Before: 'The artwork in the card and poster previews comes from',
			sceneBody2After:
				', the wallpaper generator from the same family. In Quadpix that artwork is print material.',
			howHeading: 'How to use',
			howSteps: [
				['Choose a content type.', 'URL, Wi-Fi, contact, location, and four more.'],
				[
					'Adjust the look.',
					'Colour and a logo are fine, as long as the contrast holds up and the quiet zone stays intact.'
				],
				[
					'Download, then test.',
					'Scan the final result at its real size before printing or sharing it.'
				]
			],
			privacyHeading: 'QR content stays on your device.',
			privacyBody:
				'Everything runs in your browser. Wi-Fi passwords, phone numbers, contact details: none of it is sent to a server, none of it is stored. The only thing saved is your appearance and export settings, on your own device.',
			staticHeading: 'The QR code is static.',
			staticBody:
				'The content is embedded in the image, so if the destination changes you need a new QR code. Quadpix does not make payment codes like QRIS either. And on scanning: the decoder test here is local proof, not a promise about every scanner.',
			faqHeading: 'Frequently asked questions',
			faq: [
				[
					'Can I use Quadpix QR codes for selling things?',
					'Yes. What you make is free to use, including commercial work, without attribution. A logo you upload stays under its owner\u2019s rights.'
				],
				[
					'Why is the download button sometimes disabled?',
					'Usually the content is invalid, the contrast is too low, or the decoder scan test failed. The status box says which, and how to fix it.'
				],
				[
					'Can a QR code be changed after printing?',
					'No. Quadpix QR codes are static, the content is embedded in the image. If the destination changes, make and print a new one.'
				],
				[
					'Which format should I download for print?',
					'For print, PDF or SVG. Their modules are vector, so they stay sharp at any size. PNG is better for screens and documents.'
				]
			],
			validationUrlScheme: 'That URL scheme is not supported. Use an http:// or https:// address.',
			validationUrl: 'The URL contains spaces. Check the address again.',
			showPassword: 'Show',
			hidePassword: 'Hide',
			wifiAccessWarning: 'Anyone who scans this QR code gets access to your network.',
			payloadPreviewLabel: 'Final QR content',
			textCounter: (n: number) => `${n} characters`,
			warnDenseText:
				'Long text makes a very dense QR code that is harder to scan. Consider shortening it.',
			emailDraftHint:
				'Scanning opens an email draft in the scanner’s mail app, nothing is sent automatically.',
			smsDraftHint:
				'Scanning opens an SMS draft on the scanner’s phone, nothing is sent automatically.',
			titleLabel: 'Job title (optional)',
			websiteLabel: 'Website (optional)',
			addressLabel: 'Address (optional)',
			noteLabel: 'Note (optional)',
			logoTooLarge: 'That logo file is over 5 MB. Choose a smaller file.',
			logoTooBigDimensions: 'That logo image is over 4096 pixels. Shrink the image first.',
			logoScaledNotice: 'The logo was scaled down automatically for safe processing.',
			logoClampNotice: 'Logo size is limited by the safe formula for this QR density.',
			logoInvalid: 'That file cannot be read as an image. Choose a PNG, JPG, or SVG.',
			scanError: 'The scan-test decoder failed to run, download is blocked. Try again.',
			scanRetry: 'Run the test again',
			resetSettings: 'Reset settings',
			factModuleSize: 'Module size',
			warnPngSmall:
				'This PNG is small for the QR density. Raise the file size or use SVG/PDF for print.',
			blockerTooLongLogo:
				'Content is too long at error correction H, which the logo forces. Shorten the content or remove the logo.',
			hexLabel: 'Hex code',
			footerFamily:
				'Part of the Falverse design-tool family: Valchora, Diffusora, Gradfold, Lygopix, Paletheia, Pattix, Glyphvox, Iconietta, and Praximorph.',
			footerRights:
				'QR output is free to use, including commercially, without attribution. Quadpix code is licensed AGPL-3.0.',
			features: [
				[
					'Local and private',
					'QR content is processed in your browser and never stored, no account.'
				],
				[
					'Decoder-tested',
					'Before download opens, the final render is decoded again and checked against your content.'
				],
				['Print guidance', 'Minimum size and scan distance are computed from your QR density.'],
				['SVG, PNG, PDF', 'Vector for print, PNG for screens, PDF one page at print size.']
			],
			typesHeading: 'Eight kinds of QR',
			typesBody: 'Click one and the form in the tool above adjusts to match.',
			typeDescriptions: {
				url: 'A link to a menu, form, or any page.',
				text: 'Free text shown when scanned.',
				wifi: 'Guests connect without typing the password.',
				email: 'An email draft addressed to you.',
				phone: 'A number ready to call in one tap.',
				sms: 'A message draft to your number.',
				vcard: 'A full contact saved to the phone.',
				geo: 'Place coordinates with an optional label.'
			},
			footerDesc: 'A static QR generator in your browser, part of the Falverse design-tool family.',
			footerTool: 'Tool',
			footerFamilyHeading: 'Falverse family',
			footerHelp: 'Help',
			navTypes: 'QR types',
			navFaq: 'FAQ'
		}
	};
	const t = $derived(copy[lang]);

	const typeIcons: { id: ContentType; icon: string }[] = [
		{
			id: 'url',
			icon: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12.5 18.5'
		},
		{ id: 'text', icon: 'M5 6h14M5 12h14M5 18h8' },
		{
			id: 'wifi',
			icon: 'M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0M12 19.5h.01'
		},
		{ id: 'email', icon: 'M3 6h18v12H3zM3 7l9 6 9-6' },
		{
			id: 'phone',
			icon: 'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'
		},
		{ id: 'sms', icon: 'M4 5h16v11H9l-5 4z' },
		{
			id: 'vcard',
			icon: 'M5 4h14v16H5zM12 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 17c.7-1.6 2.2-2.4 4-2.4s3.3.8 4 2.4'
		},
		{
			id: 'geo',
			icon: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'
		}
	];

	const featureIcons = [
		'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6zM9 12l2 2 4-4',
		'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',
		'M5 19V5M5 19h14M9 15l3-4 3 2 4-6',
		'M12 4v11M7 11l5 5 5-5M5 20h14'
	];

	const colorPresets = [
		{ fg: '#171717', bg: '#ffffff' },
		{ fg: '#312e81', bg: '#eef2ff' },
		{ fg: '#14532d', bg: '#f0fdf4' },
		{ fg: '#881337', bg: '#fff1f2' },
		{ fg: '#fafafa', bg: '#171717' }
	];

	let type = $state<ContentType>('url');
	let fields = $state<Fields>({ ...emptyFields });
	let shape = $state<ModuleShape>('square');
	let corner = $state<CornerStyle>('square');
	let quietZone = $state(4);
	let foreground = $state('#171717');
	let background = $state('#ffffff');
	let errorLevel = $state<ErrorLevel>('M');
	let format = $state<'svg' | 'png' | 'pdf'>('svg');
	let exportSize = $state(1024);
	let printMm = $state(40);
	let context = $state<'qr' | 'kartu' | 'poster'>('qr');
	let logoUrl = $state<string | null>(null);
	let logoRaster = $state<RasterLogo | null>(null);
	let logoSize = $state(18);
	let downloaded = $state<string | null>(null);
	let themeMode = $state<'system' | ResolvedTheme>('system');
	let prefersDark = $state(false);
	let scanState = $state<'idle' | 'testing' | 'passed' | 'failed' | 'error'>('idle');
	let scanNonce = $state(0);
	let showWifiPassword = $state(false);
	let logoError = $state<string | null>(null);
	let logoNotice = $state<string | null>(null);
	let settingsLoaded = $state(false);
	let toolInView = $state(true);

	const SETTINGS_KEY = 'quadpix:settings';

	onMount(() => {
		document.documentElement.lang = lang;
		// Bilah unduh ponsel hanya selama alat terlihat; di bawah alat ia menutupi isi.
		const band = document.querySelector('.band');
		if (band) {
			const io = new IntersectionObserver(([e]) => (toolInView = e.isIntersecting));
			io.observe(band);
		}
		const query = window.matchMedia('(prefers-color-scheme: dark)');
		prefersDark = query.matches;
		const onChange = (event: MediaQueryListEvent) => (prefersDark = event.matches);
		query.addEventListener('change', onChange);
		const storedTheme = getStoredThemeMode();
		if (storedTheme) themeMode = storedTheme;
		// Draf isi hanya menyeberang pergantian bahasa lewat sessionStorage, lalu dihapus.
		try {
			const draft = sessionStorage.getItem('quadpix:draft');
			if (draft) {
				sessionStorage.removeItem('quadpix:draft');
				const parsed = JSON.parse(draft) as { type?: ContentType; fields?: Fields };
				if (parsed.type && parsed.fields) {
					type = parsed.type;
					fields = { ...emptyFields, ...parsed.fields };
				}
			}
		} catch {
			// Draf rusak diabaikan.
		}
		void track(
			{ product: 'quadpix', page: `/${lang}/`, locale: lang },
			{ endpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT }
		);
		// Hanya pengaturan tampilan/ekspor yang dipulihkan, tidak pernah isi QR.
		try {
			const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Record<
				string,
				unknown
			>;
			if (saved.version !== 1) throw new Error('versi pengaturan tidak dikenal');
			if (saved.shape === 'square' || saved.shape === 'rounded' || saved.shape === 'dot')
				shape = saved.shape;
			if (saved.corner === 'square' || saved.corner === 'rounded') corner = saved.corner;
			if (typeof saved.quietZone === 'number')
				quietZone = Math.min(8, Math.max(4, Math.round(saved.quietZone)));
			if (typeof saved.foreground === 'string' && /^#[0-9a-f]{6}$/i.test(saved.foreground))
				foreground = saved.foreground;
			if (typeof saved.background === 'string' && /^#[0-9a-f]{6}$/i.test(saved.background))
				background = saved.background;
			if (
				saved.errorLevel === 'L' ||
				saved.errorLevel === 'M' ||
				saved.errorLevel === 'Q' ||
				saved.errorLevel === 'H'
			)
				errorLevel = saved.errorLevel;
			if (saved.format === 'svg' || saved.format === 'png' || saved.format === 'pdf')
				format = saved.format;
			if (typeof saved.exportSize === 'number')
				exportSize = Math.min(2048, Math.max(256, saved.exportSize));
			if (typeof saved.printMm === 'number') printMm = Math.min(120, Math.max(15, saved.printMm));
		} catch {
			// Pengaturan rusak diabaikan, nilai bawaan aman dipakai.
		}
		settingsLoaded = true;
		return () => query.removeEventListener('change', onChange);
	});

	$effect(() => {
		if (!settingsLoaded) return;
		localStorage.setItem(
			SETTINGS_KEY,
			JSON.stringify({
				version: 1,
				shape,
				corner,
				quietZone,
				foreground,
				background,
				errorLevel,
				format,
				exportSize,
				printMm
			})
		);
	});

	const resolvedTheme = $derived<ResolvedTheme>(
		themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode
	);
	const themeVars = $derived(cssVariables(productTokens('quadpix', resolvedTheme)));

	const payload = $derived(buildPayload(type, fields));
	const validationError = $derived(validateFields(type, fields));
	const isExample = $derived(payload === '');
	const shownPayload = $derived(isExample ? 'https://valchora.vercel.app' : payload);
	const effectiveLevel = $derived<ErrorLevel>(logoUrl ? 'H' : errorLevel);
	const matrix = $derived(qrMatrix(shownPayload, effectiveLevel));
	const contrast = $derived(contrastRatio(foreground, background));
	const inverted = $derived(
		contrastRatio(foreground, '#000000') > contrastRatio(background, '#000000')
	);
	const guidance = $derived(
		matrix
			? printGuidance(matrix.size, quietZone, shape, !!logoUrl, inverted)
			: { totalModules: 0, minPrintMm: 20 }
	);
	const totalModules = $derived(guidance.totalModules);
	const minPrintMm = $derived(guidance.minPrintMm);
	const scanDistanceCm = $derived(Math.round(printMm));
	const moduleMm = $derived(totalModules ? printMm / totalModules : 0);
	const pngSize = $derived(totalModules ? snapPngSize(exportSize, totalModules) : exportSize);
	const style = $derived({ shape, corner, foreground, background, quietZone });
	const logoMax = $derived(matrix ? logoMaxPercent(matrix.size, totalModules) : 26);
	const logoSideModules = $derived((totalModules * Math.min(logoSize, logoMax)) / 100);

	// Ukuran logo tidak pernah melewati batas rumus PRD 9.14.
	$effect(() => {
		if (logoUrl && logoSize > logoMax) {
			logoSize = Math.floor(logoMax * 10) / 10;
			logoNotice = t.logoClampNotice;
		}
	});

	// Uji pindai dekoder, dijeda singkat agar pengetikan tidak terganggu.
	$effect(() => {
		if (isExample || validationError || !matrix) {
			scanState = 'idle';
			return;
		}
		scanState = 'testing';
		void scanNonce;
		const snapshot = { matrix, style, payload, logoRaster, logoSideModules, format, pngSize };
		const timer = setTimeout(() => {
			try {
				// Untuk PNG, uji pada skala piksel ekspor sebenarnya (kelipatan modul).
				const scale =
					snapshot.format === 'png'
						? Math.max(1, snapshot.pngSize / (snapshot.matrix.size + snapshot.style.quietZone * 2))
						: 8;
				scanState = decodeCheck(
					snapshot.matrix,
					snapshot.style,
					snapshot.payload,
					snapshot.logoRaster,
					snapshot.logoSideModules,
					scale
				)
					? 'passed'
					: 'failed';
			} catch {
				scanState = 'error';
			}
		}, 350);
		return () => clearTimeout(timer);
	});

	const blockers = $derived.by(() => {
		const list: string[] = [];
		if (isExample) list.push(t.blockerEmpty);
		if (validationError === 'urlScheme') list.push(t.validationUrlScheme);
		else if (validationError === 'url') list.push(t.validationUrl);
		else if (validationError) list.push(t.validation[validationError]);
		if (!matrix) list.push(logoUrl ? t.blockerTooLongLogo : t.blockerTooLong);
		if (contrast < 3) list.push(t.blockerContrast);
		if (scanState === 'testing') list.push(t.scanTesting);
		if (scanState === 'failed') list.push(t.scanFailed);
		if (scanState === 'error') list.push(t.scanError);
		return list;
	});
	const warnings = $derived.by(() => {
		const list: string[] = [];
		if (contrast >= 3 && contrast < 4.5) list.push(t.warnContrast);
		if (inverted) list.push(t.warnInverted);
		if (shape !== 'square') list.push(t.warnShape);
		if (printMm < minPrintMm) list.push(t.warnPrint(printMm, minPrintMm));
		if (logoUrl && logoSize >= logoMax * 0.8) list.push(t.warnLogo);
		if (type === 'text' && fields.text.length > 150) list.push(t.warnDenseText);
		if (format === 'png' && totalModules && pngSize / totalModules < 4) list.push(t.warnPngSmall);
		return list;
	});
	const status = $derived(blockers.length ? 'blocked' : warnings.length ? 'warn' : 'ready');
	const statusLabel = $derived(
		status === 'ready' ? t.statusReady : status === 'warn' ? t.statusWarn : t.statusBlocked
	);
	const logoSide = $derived(logoSideModules);
	const logoPad = $derived(1);
	const logoAt = $derived((totalModules - logoSide) / 2);
	const canDownload = $derived(status !== 'blocked');

	$effect(() => {
		void payload;
		void style;
		void format;
		void logoUrl;
		downloaded = null;
	});

	function switchLang(next: Lang) {
		if (next === lang) return;
		try {
			sessionStorage.setItem('quadpix:draft', JSON.stringify({ type, fields }));
		} catch {
			// Tanpa sessionStorage, bahasa tetap berganti dan formulir mulai kosong.
		}
		location.href = `/${next}/`;
	}

	function toggleTheme() {
		themeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
		setStoredThemeMode(themeMode);
	}

	function resetSettings() {
		localStorage.removeItem(SETTINGS_KEY);
		shape = 'square';
		corner = 'square';
		quietZone = 4;
		foreground = '#171717';
		background = '#ffffff';
		errorLevel = 'M';
		format = 'svg';
		exportSize = 1024;
		printMm = 40;
		themeMode = 'system';
		setStoredThemeMode('system');
	}

	async function onLogo(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		logoError = null;
		logoNotice = null;
		if (!file) return;
		if (file.size > 5 * 1024 * 1024) {
			logoError = t.logoTooLarge;
			return;
		}
		// Logo dirasterisasi (SVG ikut) supaya berkas aslinya tidak pernah disematkan.
		const url = URL.createObjectURL(file);
		try {
			const image = new Image();
			image.src = url;
			await image.decode();
			if (image.naturalWidth > 4096 || image.naturalHeight > 4096) {
				logoError = t.logoTooBigDimensions;
				return;
			}
			const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight, 1));
			if (scale < 1) logoNotice = t.logoScaledNotice;
			const canvas = document.createElement('canvas');
			canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
			canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
			const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
			logoRaster = { width: canvas.width, height: canvas.height, data: data.data };
			logoUrl = canvas.toDataURL('image/png');
		} catch {
			logoError = t.logoInvalid;
		} finally {
			URL.revokeObjectURL(url);
		}
	}

	function removeLogo() {
		logoUrl = null;
		logoRaster = null;
	}

	function saveBlob(blob: Blob, name: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		downloaded = name;
	}

	async function pdfLogo() {
		if (!logoRaster) return null;
		const size = Math.min(256, Math.max(logoRaster.width, logoRaster.height));
		const canvas = document.createElement('canvas');
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext('2d');
		if (!ctx || !logoUrl) return null;
		ctx.fillStyle = background;
		ctx.fillRect(0, 0, size, size);
		const image = new Image();
		image.src = logoUrl;
		await image.decode();
		const fit = Math.min(size / image.naturalWidth, size / image.naturalHeight);
		const drawW = image.naturalWidth * fit;
		const drawH = image.naturalHeight * fit;
		ctx.drawImage(image, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);
		const data = ctx.getImageData(0, 0, size, size).data;
		const rgb = new Uint8Array(size * size * 3);
		for (let i = 0; i < size * size; i++) {
			rgb[i * 3] = data[i * 4];
			rgb[i * 3 + 1] = data[i * 4 + 1];
			rgb[i * 3 + 2] = data[i * 4 + 2];
		}
		return { width: size, height: size, rgb };
	}

	async function download() {
		if (!matrix || !canDownload) return;
		// Uji pindai sekali lagi tepat sebelum unduhan (PRD 9.16).
		if (!decodeCheck(matrix, style, payload, logoRaster, logoSideModules)) {
			scanState = 'failed';
			return;
		}
		const name = `quadpix-${type}.${format}`;
		void track(
			{ product: 'quadpix', page: `/${lang}/`, locale: lang, exportType: format },
			{ endpoint: import.meta.env.VITE_ANALYTICS_ENDPOINT }
		);
		if (format === 'pdf') {
			const pdf = buildPdf(matrix, style, printMm, await pdfLogo(), logoSideModules);
			saveBlob(new Blob([pdf.buffer as ArrayBuffer], { type: 'application/pdf' }), name);
			return;
		}
		if (format === 'svg') {
			let svg = qrSvg(matrix, style, exportSize, printMm);
			if (logoUrl) {
				const side = logoSideModules;
				const at = (totalModules - side) / 2;
				const fit = logoRaster ? Math.min(side / logoRaster.width, side / logoRaster.height) : 1;
				const drawW = logoRaster ? logoRaster.width * fit : side;
				const drawH = logoRaster ? logoRaster.height * fit : side;
				svg = svg.replace(
					'</svg>',
					`<rect x="${at - 1}" y="${at - 1}" width="${side + 2}" height="${side + 2}" fill="${background}"/><image href="${logoUrl}" x="${at + (side - drawW) / 2}" y="${at + (side - drawH) / 2}" width="${drawW}" height="${drawH}"/></svg>`
				);
			}
			saveBlob(new Blob([svg], { type: 'image/svg+xml' }), name);
			return;
		}
		const svg = qrSvg(matrix, style, pngSize);
		const image = new Image();
		image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = pngSize;
		canvas.height = pngSize;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(image, 0, 0, pngSize, pngSize);
		if (logoUrl) {
			const logo = new Image();
			logo.src = logoUrl;
			await logo.decode();
			const unit = pngSize / totalModules;
			const side = logoSideModules * unit;
			const at = (pngSize - side) / 2;
			ctx.fillStyle = background;
			ctx.fillRect(at - unit, at - unit, side + 2 * unit, side + 2 * unit);
			const fit = Math.min(side / logo.naturalWidth, side / logo.naturalHeight);
			const drawW = logo.naturalWidth * fit;
			const drawH = logo.naturalHeight * fit;
			ctx.imageSmoothingEnabled = true;
			ctx.drawImage(logo, at + (side - drawW) / 2, at + (side - drawH) / 2, drawW, drawH);
		}
		canvas.toBlob((blob) => blob && saveBlob(blob, name), 'image/png');
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content={lang === 'id' ? 'id_ID' : 'en_US'} />
	<meta
		property="og:image"
		content={lang === 'id'
			? 'https://quadpix.vercel.app/og-id.png'
			: 'https://quadpix.vercel.app/og-en.png'}
	/>
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{#snippet qrPreview()}
	{#if matrix}
		<svg
			class="qr-svg"
			viewBox="0 0 {totalModules} {totalModules}"
			role="img"
			aria-label="{t.qrPreviewLabel} {t.typeLabels[type]}{isExample ? t.exampleSuffix : ''}"
		>
			<rect width={totalModules} height={totalModules} fill={background} />
			<path fill-rule="evenodd" d={qrPath(matrix, shape, quietZone, corner)} fill={foreground} />
			{#if logoUrl}
				<rect
					x={logoAt - logoPad}
					y={logoAt - logoPad}
					width={logoSide + logoPad * 2}
					height={logoSide + logoPad * 2}
					fill={background}
				/>
				<image href={logoUrl} x={logoAt} y={logoAt} width={logoSide} height={logoSide} />
			{/if}
		</svg>
	{:else}
		<p class="qr-error">{t.qrTooLong}</p>
	{/if}
{/snippet}

<div class="page" style={themeVars}>
	<header class="topbar">
		<a class="brand" href={resolve(lang === 'id' ? '/id' : '/en')}>
			<svg viewBox="0 0 28 28" aria-hidden="true">
				<rect width="28" height="28" fill="var(--paper)" />
				<path
					fill="var(--ink)"
					fill-rule="evenodd"
					d="M8 6H18V8H20V16H17V22H8V20H6V8H8ZM11 10V18H15V10Z"
				/>
				<rect x="18" y="17" width="5" height="5" fill="var(--ink)" />
			</svg>
			Quadpix
		</a>
		<nav aria-label={t.navMain}>
			<a href="#alat">{t.navTool}</a>
			<a href="#cara">{t.navHow}</a>
			<a href="#privasi">{t.navPrivacy}</a>
		</nav>
		<div class="lang-switch segmented" role="group" aria-label="Bahasa / Language">
			<button
				aria-pressed={lang === 'id'}
				class={{ selected: lang === 'id' }}
				onclick={() => switchLang('id')}
			>
				ID
			</button>
			<button
				aria-pressed={lang === 'en'}
				class={{ selected: lang === 'en' }}
				onclick={() => switchLang('en')}
			>
				EN
			</button>
		</div>
		<button class="theme-toggle" onclick={toggleTheme} aria-label={t.themeLabel}>
			{resolvedTheme === 'dark' ? t.themeLight : t.themeDark}
		</button>
	</header>

	<main>
		<div class="band">
			<section class="intro">
				<h1>{t.heading}<span class="module-dot" aria-hidden="true"></span></h1>
				<p>{t.intro}</p>
				<p class="intro-meta">{t.introMeta}</p>
			</section>

			<section class="tool" id="alat">
				<div class="controls">
					<section class="group" aria-labelledby="judul-isi">
						<h2 id="judul-isi" class="step-heading">
							<span class="step-badge" aria-hidden="true">01</span>{t.content}
						</h2>
						<div class="type-grid" role="group" aria-label={t.contentKind}>
							{#each typeIcons as item, index (item.id)}
								<button
									class={['type-button', { selected: type === item.id }]}
									aria-pressed={type === item.id}
									onclick={() => (type = item.id)}
								>
									<span class="type-index" aria-hidden="true">0{index + 1}</span>
									<span class="type-name">{t.typeLabels[item.id]}</span>
									<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
								</button>
							{/each}
						</div>

						{#if type === 'url'}
							<label class="field">
								<span>{t.urlLabel} *</span>
								<input
									type="url"
									inputmode="url"
									placeholder="contoh.id/menu"
									bind:value={fields.url}
								/>
								<small>{t.urlHint}</small>
							</label>
						{:else if type === 'text'}
							<label class="field">
								<span>{t.textLabel}</span>
								<textarea rows="3" placeholder={t.textPlaceholder} bind:value={fields.text}
								></textarea>
							</label>
						{:else if type === 'wifi'}
							<label class="field">
								<span>{t.ssidLabel} *</span>
								<input type="text" placeholder={t.ssidPlaceholder} bind:value={fields.ssid} />
							</label>
							<label class="field">
								<span>{t.wifiPasswordLabel}</span>
								<span class="password-row">
									<input
										type={showWifiPassword ? 'text' : 'password'}
										autocomplete="off"
										bind:value={fields.wifiPassword}
										disabled={fields.wifiSecurity === 'nopass'}
										aria-invalid={validationError === 'wifiPassword'}
									/>
									<button
										type="button"
										class="quiet-button"
										aria-pressed={showWifiPassword}
										onclick={() => (showWifiPassword = !showWifiPassword)}
									>
										{showWifiPassword ? t.hidePassword : t.showPassword}
									</button>
								</span>
								<small>{t.wifiPasswordHint} {t.wifiAccessWarning}</small>
							</label>
							<div class="field-row">
								<label class="field">
									<span>{t.securityLabel}</span>
									<select bind:value={fields.wifiSecurity}>
										<option value="WPA">WPA/WPA2</option>
										<option value="WEP">WEP</option>
										<option value="nopass">{t.noPassword}</option>
									</select>
								</label>
								<label class="check">
									<input type="checkbox" bind:checked={fields.wifiHidden} />
									{t.hiddenNetwork}
								</label>
							</div>
						{:else if type === 'email'}
							<label class="field">
								<span>{t.emailLabel} *</span>
								<input
									type="email"
									placeholder="halo@contoh.id"
									bind:value={fields.email}
									autocomplete="email"
									aria-invalid={validationError === 'email'}
								/>
							</label>
							<label class="field">
								<span>{t.subjectLabel}</span>
								<input type="text" bind:value={fields.emailSubject} />
							</label>
							<label class="field">
								<span>{t.messageLabel}</span>
								<textarea rows="3" bind:value={fields.emailBody}></textarea>
								<small>{t.emailDraftHint}</small>
							</label>
						{:else if type === 'phone'}
							<label class="field">
								<span>{t.phoneLabel} *</span>
								<input
									type="tel"
									placeholder="+62 812 3456 7890"
									bind:value={fields.phone}
									autocomplete="tel"
									aria-invalid={validationError === 'phone'}
								/>
							</label>
						{:else if type === 'sms'}
							<label class="field">
								<span>{t.smsNumberLabel} *</span>
								<input type="tel" placeholder="+62 812 3456 7890" bind:value={fields.smsNumber} />
							</label>
							<label class="field">
								<span>{t.smsMessageLabel}</span>
								<textarea rows="3" bind:value={fields.smsBody}></textarea>
								<small>{t.smsDraftHint}</small>
							</label>
						{:else if type === 'vcard'}
							<label class="field">
								<span>{t.nameLabel} *</span>
								<input
									type="text"
									placeholder={t.namePlaceholder}
									bind:value={fields.contactName}
									autocomplete="name"
								/>
							</label>
							<div class="field-row">
								<label class="field">
									<span>{t.contactPhoneLabel}</span><input
										type="tel"
										bind:value={fields.contactPhone}
									/>
								</label>
								<label class="field">
									<span>{t.contactEmailLabel}</span><input
										type="email"
										bind:value={fields.contactEmail}
									/>
								</label>
							</div>
							<label class="field">
								<span>{t.orgLabel}</span>
								<input type="text" bind:value={fields.contactOrg} autocomplete="organization" />
							</label>
							<div class="field-row">
								<label class="field">
									<span>{t.titleLabel}</span>
									<input
										type="text"
										bind:value={fields.contactTitle}
										autocomplete="organization-title"
									/>
								</label>
								<label class="field">
									<span>{t.websiteLabel}</span>
									<input type="url" bind:value={fields.contactWebsite} autocomplete="url" />
								</label>
							</div>
							<label class="field">
								<span>{t.addressLabel}</span>
								<input
									type="text"
									bind:value={fields.contactAddress}
									autocomplete="street-address"
								/>
							</label>
							<label class="field">
								<span>{t.noteLabel}</span>
								<textarea rows="2" bind:value={fields.contactNote}></textarea>
							</label>
						{:else}
							<div class="field-row">
								<label class="field">
									<span>{t.latLabel} *</span>
									<input
										type="text"
										inputmode="decimal"
										placeholder="-6,9175"
										bind:value={fields.latitude}
										aria-invalid={validationError === 'geoLat'}
									/>
								</label>
								<label class="field">
									<span>{t.lngLabel} *</span>
									<input
										type="text"
										inputmode="decimal"
										placeholder="107,6191"
										bind:value={fields.longitude}
										aria-invalid={validationError === 'geoLng'}
									/>
								</label>
							</div>
							<label class="field">
								<span>{t.geoLabelLabel}</span>
								<input
									type="text"
									placeholder={t.geoLabelPlaceholder}
									bind:value={fields.geoLabel}
								/>
							</label>
							<small class="hint">{t.geoHint}</small>
						{/if}
					</section>

					<section class="group" aria-labelledby="judul-tampilan">
						<h2 id="judul-tampilan" class="step-heading">
							<span class="step-badge" aria-hidden="true">02</span>{t.appearance}
						</h2>
						<span class="group-label" id="label-modul">{t.moduleShape}</span>
						<div class="segmented" role="group" aria-labelledby="label-modul">
							{#each [{ id: 'square' }, { id: 'rounded' }, { id: 'dot' }] as option (option.id)}
								<button
									class={{ selected: shape === option.id }}
									aria-pressed={shape === option.id}
									onclick={() => (shape = option.id as ModuleShape)}
								>
									{t.shapeLabels[option.id as ModuleShape]}
								</button>
							{/each}
						</div>
						<span class="group-label" id="label-sudut">{t.cornerLabel}</span>
						<div class="segmented" role="group" aria-labelledby="label-sudut">
							{#each [{ id: 'square' }, { id: 'rounded' }] as option (option.id)}
								<button
									class={{ selected: corner === option.id }}
									aria-pressed={corner === option.id}
									onclick={() => (corner = option.id as CornerStyle)}
								>
									{t.cornerLabels[option.id as CornerStyle]}
								</button>
							{/each}
						</div>
						<Slider
							label={t.quietZoneLabel}
							bind:value={quietZone}
							min={4}
							max={8}
							unit={t.quietZoneUnit}
						/>
						<p class="hint">{t.quietZoneHint}</p>
						<span class="group-label">{t.colorLabel}</span>
						<div class="swatches">
							{#each colorPresets as preset, index (preset.fg + preset.bg)}
								<button
									class={[
										'swatch',
										{ selected: foreground === preset.fg && background === preset.bg }
									]}
									aria-pressed={foreground === preset.fg && background === preset.bg}
									onclick={() => {
										foreground = preset.fg;
										background = preset.bg;
									}}
								>
									<span class="swatch-chip" style="background:{preset.bg};color:{preset.fg}">
										▦
									</span>
									{t.presetLabels[index]}
								</button>
							{/each}
						</div>
						<div class="field-row">
							<label class="color-field">
								<span>{t.moduleColor}</span>
								<input type="color" bind:value={foreground} />
								<input
									class="hex-input"
									aria-label="{t.moduleColor} {t.hexLabel}"
									value={foreground}
									onchange={(event) => {
										const value = event.currentTarget.value.trim();
										if (/^#[0-9a-f]{6}$/i.test(value)) foreground = value.toLowerCase();
										else event.currentTarget.value = foreground;
									}}
								/>
							</label>
							<label class="color-field">
								<span>{t.backgroundColor}</span>
								<input type="color" bind:value={background} />
								<input
									class="hex-input"
									aria-label="{t.backgroundColor} {t.hexLabel}"
									value={background}
									onchange={(event) => {
										const value = event.currentTarget.value.trim();
										if (/^#[0-9a-f]{6}$/i.test(value)) background = value.toLowerCase();
										else event.currentTarget.value = background;
									}}
								/>
							</label>
						</div>
						<p class="readout">
							{t.contrast}
							<code>
								{lang === 'id' ? contrast.toFixed(1).replace('.', ',') : contrast.toFixed(1)}:1
							</code>
							{contrast >= 4.5 ? t.contrastSafe : contrast >= 3 ? t.contrastWarn : t.contrastLow}
						</p>
					</section>

					<section class="group" aria-labelledby="judul-logo">
						<h3 id="judul-logo" class="sub-heading">{t.logoHeading}</h3>
						{#if logoError}<p class="logo-error" role="alert">{logoError}</p>{/if}
						{#if logoNotice}<p class="hint">{logoNotice}</p>{/if}
						{#if logoUrl}
							<div class="logo-row">
								<img src={logoUrl} alt={t.logoAlt} />
								<button class="quiet-button" onclick={removeLogo}>{t.removeLogo}</button>
							</div>
							<Slider
								label={t.logoSizeLabel}
								bind:value={logoSize}
								min={3}
								max={Math.max(3, Math.floor(logoMax))}
								unit="%"
							/>
							<p class="hint">{t.logoHint}</p>
						{:else}
							<label class="upload">
								<input type="file" accept="image/*" onchange={onLogo} />
								<span>{t.chooseLogo}</span>
								<small>{t.chooseLogoHint}</small>
							</label>
						{/if}
					</section>
				</div>

				<div class="preview-column">
					<div class="preview-panel">
						<div class="context-tabs" role="group" aria-label={t.previewContext}>
							{#each [{ id: 'qr' }, { id: 'kartu' }, { id: 'poster' }] as option (option.id)}
								<button
									class={{ selected: context === option.id }}
									aria-pressed={context === option.id}
									onclick={() => (context = option.id as typeof context)}
								>
									{t.contextLabels[option.id as typeof context]}
								</button>
							{/each}
						</div>

						{#if context === 'qr'}
							<div class="qr-stage"><ShaderBackdrop />{@render qrPreview()}</div>
						{:else if context === 'kartu'}
							<div class="card-mock">
								<img class="card-art" src="/valchora-dithering-bara.svg" alt="" />
								<div class="card-qr">{@render qrPreview()}</div>
								<p>{t.scanToOpen}</p>
							</div>
						{:else}
							<div class="poster-mock">
								<img class="poster-art" src="/valchora-dithering-bara.svg" alt="" />
								<div class="poster-qr">{@render qrPreview()}</div>
							</div>
						{/if}

						{#if isExample}<p class="example-note">{t.exampleNote}</p>{/if}
						{#if context !== 'qr'}
							<p class="art-note">{t.artNote}</p>
						{/if}

						{#if !isExample}
							<p class="payload-preview">
								<span>{t.payloadPreviewLabel}</span><code>{payload}</code>
							</p>
						{/if}
						<div class="status status-{status}">
							<strong aria-live="polite">{statusLabel}</strong>
							{#each [...blockers, ...warnings] as message (message)}<p>{message}</p>{/each}
							{#if scanState === 'passed'}<p aria-live="polite">{t.scanPassed}</p>{/if}
							{#if scanState === 'error'}
								<button class="quiet-button" onclick={() => scanNonce++}>{t.scanRetry}</button>
							{/if}
						</div>

						<dl class="facts">
							<div>
								<dt>{t.factModules}</dt>
								<dd>{matrix ? `${matrix.size}×${matrix.size} ${t.factModulesUnit}` : '—'}</dd>
							</div>
							<div>
								<dt>{t.factPrintMin}</dt>
								<dd>±{minPrintMm} mm</dd>
							</div>
							<div>
								<dt>{t.factModuleSize}</dt>
								<dd>
									{lang === 'id' ? moduleMm.toFixed(2).replace('.', ',') : moduleMm.toFixed(2)} mm
								</dd>
							</div>
						</dl>
						<p class="hint">{t.factScanDistance}: ±{scanDistanceCm} cm. {t.factsHint}</p>

						<section class="group" aria-labelledby="judul-ekspor">
							<h2 id="judul-ekspor" class="step-heading">
								<span class="step-badge" aria-hidden="true">03</span>{t.exportHeading}
							</h2>
							<span class="group-label" id="label-format">{t.formatLabel}</span>
							<div class="segmented" role="group" aria-labelledby="label-format">
								{#each [{ id: 'svg', label: 'SVG' }, { id: 'png', label: 'PNG' }, { id: 'pdf', label: 'PDF' }] as option (option.id)}
									<button
										class={{ selected: format === option.id }}
										aria-pressed={format === option.id}
										onclick={() => (format = option.id as typeof format)}
									>
										{option.label}
									</button>
								{/each}
							</div>
							{#if format === 'pdf'}<p class="hint">{t.pdfHint}</p>{/if}
							<Slider
								disabled={format === 'pdf'}
								label={t.fileSizeLabel}
								bind:value={exportSize}
								min={256}
								max={2048}
								step={256}
								unit=" px"
							/>
							<Slider
								label={t.printSizeLabel}
								bind:value={printMm}
								min={15}
								max={120}
								unit=" mm"
								disabled={format === 'png'}
							/>
							<span class="group-label" id="label-koreksi">{t.errorLevelLabel}</span>
							<div class="segmented" role="group" aria-labelledby="label-koreksi">
								{#each ['L', 'M', 'Q', 'H'] as level (level)}
									<button
										class={{ selected: effectiveLevel === level }}
										aria-pressed={effectiveLevel === level}
										disabled={!!logoUrl}
										onclick={() => (errorLevel = level as ErrorLevel)}
									>
										{level}
									</button>
								{/each}
							</div>
							<p class="hint">{t.errorLevelHint}</p>
							<button class="quiet-button reset-settings" onclick={resetSettings}>
								{t.resetSettings}
							</button>
						</section>
						<button class="download" disabled={!canDownload} onclick={download}>
							{t.download}
							{format.toUpperCase()}{format === 'pdf'
								? ` · ${printMm} mm`
								: format === 'png'
									? ` · ${pngSize} px`
									: ` · ${printMm} mm`}
						</button>
						{#if downloaded}<p class="downloaded" role="status">{t.downloaded(downloaded)}</p>{/if}
					</div>
				</div>
			</section>
		</div>

		<section class="features" aria-label={t.features[0][0]}>
			{#each t.features as feature, index (feature[0])}
				<div class="feature">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d={featureIcons[index]} /></svg>
					<strong>{feature[0]}</strong>
					<p>{feature[1]}</p>
				</div>
			{/each}
		</section>

		<div class="marquee" aria-hidden="true">
			<div class="marquee-track">
				<span>{t.marquee.repeat(4)}</span><span>{t.marquee.repeat(4)}</span>
			</div>
		</div>

		<section class="scene">
			<figure>
				<img src="/meja-kafe.svg" alt={t.sceneAlt} />
				<figcaption>{t.sceneCaption}</figcaption>
			</figure>
			<div>
				<h2>{t.sceneHeading}</h2>
				<p>{t.sceneBody1}</p>
				<p>
					{t.sceneBody2Before}
					<a href="https://valchora.vercel.app">Valchora</a>{t.sceneBody2After}
				</p>
			</div>
		</section>

		<section class="steps" id="cara">
			<h2>{t.howHeading}</h2>
			<ol>
				{#each t.howSteps as step (step[0])}
					<li><strong>{step[0]}</strong> {step[1]}</li>
				{/each}
			</ol>
		</section>

		<section class="types" id="jenis">
			<h2>{t.typesHeading}</h2>
			<p class="types-body">{t.typesBody}</p>
			<div class="types-grid">
				{#each typeIcons as item, index (item.id)}
					<button
						class="type-card"
						onclick={() => {
							type = item.id;
							document.getElementById('alat')?.scrollIntoView({ behavior: 'smooth' });
						}}
					>
						<span class="type-index" aria-hidden="true">0{index + 1}</span>
						<strong>{t.typeLabels[item.id]}</strong>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
						<span>{t.typeDescriptions[item.id]}</span>
					</button>
				{/each}
			</div>
		</section>

		<section class="notes" id="privasi">
			<div>
				<h2>{t.privacyHeading}</h2>
				<p>{t.privacyBody}</p>
			</div>
			<div>
				<h2>{t.staticHeading}</h2>
				<p>{t.staticBody}</p>
			</div>
		</section>
		<section class="faq" id="faq">
			<h2>{t.faqHeading}</h2>
			{#each t.faq as item (item[0])}
				<details>
					<summary>{item[0]}</summary>
					<p>{item[1]}</p>
				</details>
			{/each}
		</section>
	</main>

	<footer>
		<div class="footer-wordmark" aria-hidden="true">Quadpix<span class="module-dot"></span></div>
		<div class="footer-grid">
			<div class="footer-brand">
				<span class="footer-name">Quadpix</span>
				<p>{t.footerDesc}</p>
			</div>
			<nav aria-label={t.footerTool}>
				<strong>{t.footerTool}</strong>
				<a href="#alat">{t.navTool}</a>
				<a href="#jenis">{t.navTypes}</a>
				<a href="#cara">{t.navHow}</a>
			</nav>
			<div class="footer-family">
				<strong>{t.footerFamilyHeading}</strong>
				<span>
					Valchora · Diffusora · Gradfold · Lygopix · Paletheia · Pattix · Glyphvox · Iconietta ·
					Praximorph
				</span>
			</div>
			<nav aria-label={t.footerHelp}>
				<strong>{t.footerHelp}</strong>
				<a href="#privasi">{t.navPrivacy}</a>
				<a href="#faq">{t.navFaq}</a>
			</nav>
		</div>
		<div class="footer-bar">
			<span>{t.footerFamily}</span>
			<span>{t.footerRights}</span>
		</div>
	</footer>

	<div class={['mobile-bar', !toolInView && 'bar-hidden']}>
		<span class="mobile-status status-{status}"><i></i>{statusLabel}</span>
		<button class="download" disabled={!canDownload} onclick={download}>
			{t.download}
			{format.toUpperCase()}
		</button>
	</div>
</div>

<style>
	/* Quadpix studio: modul QR sebagai material, hitam-putih + koral logo. */
	.page {
		--coral: #ff6b6b;
		--ink: var(--color-text);
		--paper: var(--color-background);
		--line: color-mix(in srgb, var(--ink) 20%, transparent);
		--line-strong: color-mix(in srgb, var(--ink) 55%, transparent);
		--pad: clamp(1.25rem, 4vw, 4rem);
		min-height: 100vh;
		color: var(--ink);
		background: var(--paper);
		font-family: var(--font-sans);
	}
	.page ::selection {
		background: var(--coral);
		color: #171717;
	}
	button,
	a,
	input,
	select,
	textarea,
	summary {
		-webkit-tap-highlight-color: transparent;
	}
	button:focus-visible,
	a:focus-visible,
	summary:focus-visible,
	input:focus-visible,
	select:focus-visible,
	textarea:focus-visible {
		outline: 3px solid var(--coral);
		outline-offset: 2px;
	}
	.module-dot {
		display: inline-block;
		width: 0.16em;
		height: 0.16em;
		margin-left: 0.06em;
		background: var(--coral);
	}

	/* Header: bilah tinta */
	.topbar {
		position: sticky;
		top: 0;
		z-index: 30;
		display: flex;
		align-items: center;
		gap: clamp(1rem, 3vw, 2.5rem);
		padding: 0.875rem var(--pad);
		background: var(--ink);
		color: var(--paper);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		font-size: 1.25rem;
		font-weight: 800;
		letter-spacing: -0.03em;
		text-transform: uppercase;
		color: inherit;
		text-decoration: none;
		min-height: 2.75rem;
	}
	.brand svg {
		width: 2.5rem;
		height: 2.5rem;
	}
	.topbar nav {
		display: flex;
		gap: 1.75rem;
		margin-left: auto;
	}
	.topbar nav a {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: inherit;
		text-decoration: none;
		padding: 0.75rem 0;
		border-bottom: 2px solid transparent;
	}
	.topbar nav a:hover {
		border-bottom-color: var(--coral);
	}
	.lang-switch {
		display: flex;
		border: 1px solid color-mix(in srgb, var(--paper) 45%, transparent);
	}
	.lang-switch button {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0.5rem 0.625rem;
		color: inherit;
		background: transparent;
		border: none;
		cursor: pointer;
	}
	.lang-switch button.selected {
		background: var(--coral);
		color: #171717;
	}
	.theme-toggle,
	.quiet-button {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		min-height: 2.75rem;
		padding: 0.5rem 1rem;
		color: inherit;
		background: transparent;
		border: 1px solid currentColor;
		border-radius: 0;
		cursor: pointer;
	}
	.theme-toggle:hover {
		background: var(--paper);
		color: var(--ink);
	}
	.quiet-button {
		color: var(--ink);
		border-color: var(--line-strong);
	}
	.quiet-button:hover {
		background: var(--ink);
		color: var(--paper);
	}

	/* Hero tipografi */
	.band {
		padding: 0 var(--pad);
	}
	.intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(16rem, 24rem);
		align-items: end;
		gap: 1.5rem 4rem;
		max-width: 88rem;
		margin: 0 auto;
		padding: clamp(2.5rem, 6vw, 5rem) 0 2.5rem;
	}
	.intro h1 {
		margin: 0;
		font-size: clamp(3rem, 8.2vw, 6.75rem);
		font-weight: 800;
		line-height: 0.95;
		letter-spacing: -0.04em;
		text-transform: uppercase;
		text-wrap: balance;
	}
	.intro p {
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.55;
		color: var(--color-muted);
	}
	.intro-meta {
		grid-column: 1 / -1;
		padding-top: 1rem;
		border-top: 2px solid var(--ink);
		font-family: var(--font-mono);
		font-size: 0.8125rem !important;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--ink) !important;
	}

	/* Alat: indeks editorial + panggung raksasa */
	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(24rem, 35rem);
		gap: clamp(2.5rem, 5vw, 5rem);
		align-items: start;
		max-width: 88rem;
		margin: 0 auto;
		padding-bottom: clamp(3rem, 6vw, 5rem);
	}
	.controls {
		display: grid;
		gap: clamp(3rem, 6vw, 4.5rem);
		min-width: 0;
	}
	.group {
		display: grid;
		gap: 1.5rem;
		align-content: start;
	}
	.step-heading {
		display: flex;
		align-items: baseline;
		gap: 1.25rem;
		margin: 0;
		padding-top: 1.25rem;
		border-top: 2px solid var(--ink);
		font-size: clamp(1.75rem, 3.4vw, 2.75rem);
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.step-badge {
		font-family: var(--font-mono);
		font-size: clamp(2.5rem, 5vw, 4.5rem);
		font-weight: 700;
		line-height: 0.9;
		letter-spacing: -0.05em;
		color: transparent;
		-webkit-text-stroke: 2px var(--ink);
	}
	.sub-heading {
		margin: 0;
		padding-top: 1.25rem;
		border-top: 1px solid var(--line-strong);
		font-size: 1.5rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
	}
	.group-label {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		margin-bottom: -0.75rem;
	}
	.hint,
	.field small {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-muted);
	}

	/* Pemilih jenis: daftar indeks besar */
	.type-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: 1px solid var(--line);
	}
	.type-button {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-height: 4.5rem;
		padding: 0.875rem 1rem;
		font: inherit;
		text-align: left;
		color: var(--ink);
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--line);
		cursor: pointer;
		transition:
			background 160ms ease-out,
			color 160ms ease-out;
	}
	.type-button:nth-child(odd) {
		border-right: 1px solid var(--line);
	}
	.type-button:hover {
		background: var(--color-surface);
	}
	.type-button.selected {
		background: var(--ink);
		color: var(--paper);
		box-shadow: inset 0.5rem 0 0 var(--coral);
	}
	.type-index {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		color: var(--color-muted);
	}
	.type-button.selected .type-index {
		color: var(--coral);
	}
	.type-name {
		font-size: clamp(1.25rem, 2vw, 1.625rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		margin-right: auto;
	}
	.type-button svg,
	.type-card svg {
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Formulir garis bawah */
	.field {
		display: grid;
		gap: 0.25rem;
	}
	.field > span:first-child {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
	}
	.field input,
	.field textarea,
	.field select {
		font: inherit;
		font-size: 1.375rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--ink);
		background: transparent;
		border: none;
		border-bottom: 2px solid var(--line-strong);
		border-radius: 0;
		padding: 0.625rem 0;
		min-height: 3.5rem;
		width: 100%;
	}
	.field textarea {
		resize: vertical;
		line-height: 1.4;
	}
	.field input::placeholder,
	.field textarea::placeholder {
		color: color-mix(in srgb, var(--ink) 38%, transparent);
	}
	.field input:focus,
	.field textarea:focus,
	.field select:focus {
		border-bottom-color: var(--coral);
		outline: none;
	}
	.field input[aria-invalid='true'] {
		border-bottom-color: var(--color-danger);
	}
	.field-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;
		align-items: end;
	}
	.password-row {
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.password-row input {
		flex: 1;
		min-width: 0;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.5rem;
		font-size: 1.0625rem;
		font-weight: 600;
	}
	.check input {
		width: 1.375rem;
		height: 1.375rem;
		accent-color: var(--coral);
	}

	/* Pilihan teks, bukan trek segmented */
	.segmented {
		display: flex;
		flex-wrap: wrap;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}
	.segmented button {
		flex: 1;
		min-height: 3.5rem;
		padding: 0.75rem 0.5rem;
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.9375rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-muted);
		background: transparent;
		border: none;
		border-right: 1px solid var(--line);
		box-shadow: inset 0 -4px 0 transparent;
		cursor: pointer;
	}
	.segmented button:last-child {
		border-right: none;
	}
	.segmented button:hover:not(:disabled) {
		color: var(--ink);
		background: var(--color-surface);
	}
	.segmented button.selected {
		color: var(--ink);
		box-shadow: inset 0 -4px 0 var(--coral);
	}
	.segmented button:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	/* Warna */
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.swatch {
		display: grid;
		justify-items: start;
		gap: 0.5rem;
		min-height: 2.75rem;
		padding: 0.5rem;
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--line);
		border-radius: 0;
		cursor: pointer;
	}
	.swatch:hover {
		border-color: var(--ink);
	}
	.swatch.selected {
		border-color: var(--ink);
		box-shadow:
			0 0 0 2px var(--paper),
			0 0 0 5px var(--coral);
	}
	.swatch-chip {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		font-size: 1.5rem;
		border: 1px solid var(--line);
	}
	.color-field {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.color-field > span {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		width: 100%;
	}
	.color-field input[type='color'] {
		width: 3.5rem;
		height: 3.5rem;
		padding: 0;
		border: 2px solid var(--ink);
		border-radius: 0;
		background: transparent;
		cursor: pointer;
	}
	.color-field input.hex-input {
		flex: none;
		width: 8rem;
		font: inherit;
		font-family: var(--font-mono);
		font-size: 1.125rem;
		font-weight: 700;
		color: var(--ink);
		background: transparent;
		border: none;
		border-bottom: 2px solid var(--line-strong);
		border-radius: 0;
		padding: 0.5rem 0;
		min-height: 3rem;
	}
	.readout {
		margin: 0;
		font-size: 1.0625rem;
		color: var(--color-muted);
	}
	.readout code {
		font-family: var(--font-mono);
		font-size: 1.375rem;
		font-weight: 700;
		color: var(--ink);
	}

	/* Logo */
	.upload {
		display: grid;
		gap: 0.375rem;
		padding: 2rem;
		border: 2px dashed var(--line-strong);
		cursor: pointer;
	}
	.upload:hover {
		border-color: var(--coral);
	}
	.upload span {
		font-size: 1.5rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.upload small {
		color: var(--color-muted);
		font-size: 0.9375rem;
		line-height: 1.5;
	}
	.upload input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.upload:focus-within {
		outline: 3px solid var(--coral);
		outline-offset: 2px;
	}
	.logo-row {
		display: flex;
		align-items: center;
		gap: 1.5rem;
	}
	.logo-row img {
		width: 5rem;
		height: 5rem;
		object-fit: contain;
		border: 1px solid var(--line);
		padding: 0.5rem;
	}
	.logo-error {
		margin: 0;
		font-weight: 700;
		color: var(--color-danger);
	}

	/* Panggung pratinjau */
	.preview-column {
		position: sticky;
		top: 5.5rem;
		min-width: 0;
	}
	.preview-panel {
		display: grid;
		gap: 1.25rem;
	}
	.context-tabs {
		display: flex;
		gap: 2rem;
	}
	.context-tabs button {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		min-height: 2.75rem;
		padding: 0.5rem 0;
		color: var(--color-muted);
		background: transparent;
		border: none;
		border-bottom: 4px solid transparent;
		cursor: pointer;
	}
	.context-tabs button:hover {
		color: var(--ink);
	}
	.context-tabs button.selected {
		color: var(--ink);
		border-bottom-color: var(--coral);
	}
	.qr-stage {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: #29080d;
	}
	.qr-stage .qr-svg {
		position: relative;
		width: 74%;
		height: auto;
		box-shadow: 0 24px 64px rgb(0 0 0 / 0.45);
	}
	.qr-svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.qr-error {
		position: relative;
		margin: 2rem;
		padding: 1.5rem;
		background: var(--paper);
		color: var(--color-danger);
		font-weight: 700;
	}
	.card-mock,
	.poster-mock {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: #29080d;
	}
	.card-art,
	.poster-art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.card-qr {
		position: relative;
		width: 58%;
		padding: 1.25rem;
		background: #ffffff;
		box-shadow: 0 24px 64px rgb(0 0 0 / 0.45);
	}
	.poster-qr {
		position: relative;
		width: 66%;
		padding: 1.25rem;
		background: #ffffff;
		box-shadow: 0 24px 64px rgb(0 0 0 / 0.45);
	}
	.card-mock p {
		position: absolute;
		bottom: 1.25rem;
		margin: 0;
		padding: 0.5rem 1rem;
		background: #ffffff;
		color: #171717;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.example-note,
	.art-note {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.payload-preview {
		display: grid;
		gap: 0.25rem;
		margin: 0;
		padding: 1rem 0;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}
	.payload-preview span {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--color-muted);
	}
	.payload-preview code {
		font-family: var(--font-mono);
		font-size: 0.9375rem;
		word-break: break-all;
		white-space: pre-wrap;
	}
	.status {
		display: grid;
		gap: 0.375rem;
		padding: 1.25rem;
		border: 2px solid var(--ink);
	}
	.status strong {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		font-size: 1.375rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
	}
	.status strong::before {
		content: '';
		width: 0.875rem;
		height: 0.875rem;
		flex: none;
		background: currentColor;
	}
	.status p {
		margin: 0;
		line-height: 1.5;
		color: var(--color-muted);
	}
	.status-ready {
		background: color-mix(in srgb, var(--color-success) 12%, transparent);
	}
	.status-ready strong {
		color: var(--color-success);
	}
	.status-warn strong {
		color: var(--color-warning);
	}
	.status-blocked strong {
		color: var(--color-danger);
	}
	.facts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		margin: 0;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}
	.facts > div {
		padding: 1rem 1rem 1rem 0;
	}
	.facts dt {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--color-muted);
	}
	.facts dd {
		margin: 0.25rem 0 0;
		font-family: var(--font-mono);
		font-size: 1.25rem;
		font-weight: 700;
	}
	.download {
		font: inherit;
		font-size: 1.25rem;
		font-weight: 800;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		min-height: 4.5rem;
		padding: 1rem 1.5rem;
		color: #171717;
		background: var(--coral);
		border: 2px solid var(--ink);
		border-radius: 0;
		cursor: pointer;
		transition:
			transform 160ms ease-out,
			box-shadow 160ms ease-out;
	}
	.download:hover:not(:disabled) {
		transform: translate(-3px, -3px);
		box-shadow: 6px 6px 0 var(--ink);
	}
	.download:active:not(:disabled) {
		transform: translate(0, 0);
		box-shadow: none;
	}
	.download:disabled {
		background: var(--color-surface);
		color: var(--color-muted);
		border-color: var(--line);
		cursor: not-allowed;
	}
	.downloaded {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--color-success);
	}
	.reset-settings {
		justify-self: start;
	}

	/* Strip fitur: bilah tinta */
	.features {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		max-width: 88rem;
		margin: 0 auto clamp(3rem, 6vw, 5rem);
		background: var(--ink);
		color: var(--paper);
	}
	.feature {
		display: grid;
		align-content: start;
		gap: 0.75rem;
		padding: 2rem;
		border-left: 1px solid color-mix(in srgb, var(--paper) 25%, transparent);
	}
	.feature:first-child {
		border-left: none;
	}
	.feature svg {
		width: 2rem;
		height: 2rem;
		fill: none;
		stroke: var(--coral);
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.feature strong {
		font-size: 1.375rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		line-height: 1.1;
	}
	.feature p {
		margin: 0;
		line-height: 1.55;
		color: color-mix(in srgb, var(--paper) 72%, transparent);
	}

	/* Marquee */
	.marquee {
		overflow: hidden;
		padding: 1rem 0;
		border-top: 2px solid var(--ink);
		border-bottom: 2px solid var(--ink);
	}
	.marquee-track {
		display: flex;
		width: max-content;
		animation: marquee 28s linear infinite;
	}
	.marquee span {
		font-size: clamp(1.5rem, 3vw, 2.5rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		white-space: nowrap;
		padding-right: 0.5em;
	}
	@keyframes marquee {
		to {
			transform: translateX(-50%);
		}
	}

	/* Seksi bawah */
	.scene,
	.steps,
	.types,
	.notes,
	.faq {
		max-width: 88rem;
		margin: 0 auto;
		padding: clamp(3.5rem, 7vw, 6rem) var(--pad);
	}
	.scene {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(18rem, 0.8fr);
		gap: clamp(2rem, 5vw, 5rem);
		align-items: center;
	}
	.scene figure {
		margin: 0;
	}
	.scene img {
		display: block;
		width: 100%;
		height: auto;
	}
	.scene figcaption {
		margin-top: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-muted);
	}
	.scene h2,
	.steps h2,
	.types h2,
	.notes h2,
	.faq h2 {
		margin: 0 0 1.5rem;
		font-size: clamp(2.25rem, 5vw, 4rem);
		font-weight: 800;
		line-height: 0.98;
		letter-spacing: -0.035em;
		text-transform: uppercase;
		text-wrap: balance;
	}
	.scene p,
	.notes p {
		margin: 0 0 1rem;
		font-size: 1.125rem;
		line-height: 1.6;
		color: var(--color-muted);
		max-width: 38rem;
	}
	.scene a {
		color: var(--ink);
		font-weight: 700;
		text-decoration-color: var(--coral);
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
	}
	.steps ol {
		list-style: none;
		counter-reset: step;
		margin: 0;
		padding: 0;
	}
	.steps li {
		counter-increment: step;
		position: relative;
		padding: 2rem 0 2rem 9rem;
		border-top: 1px solid var(--line-strong);
		font-size: 1.25rem;
		line-height: 1.55;
		color: var(--color-muted);
	}
	.steps li::before {
		content: '0' counter(step);
		position: absolute;
		left: 0;
		top: 2rem;
		font-family: var(--font-mono);
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-weight: 700;
		line-height: 0.9;
		color: transparent;
		-webkit-text-stroke: 2px var(--ink);
	}
	.steps strong {
		display: block;
		font-size: clamp(1.5rem, 3vw, 2.25rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		color: var(--ink);
		margin-bottom: 0.375rem;
	}
	.types-body {
		margin: 0 0 2.5rem;
		font-size: 1.125rem;
		color: var(--color-muted);
	}
	.types-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: 2px solid var(--ink);
	}
	.type-card {
		display: grid;
		grid-template-columns: 3rem minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.25rem 1rem;
		min-height: 6rem;
		padding: 1.25rem 1rem;
		font: inherit;
		text-align: left;
		color: var(--ink);
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--line);
		cursor: pointer;
		transition:
			background 160ms ease-out,
			color 160ms ease-out;
	}
	.type-card:nth-child(odd) {
		border-right: 1px solid var(--line);
	}
	.type-card:hover {
		background: var(--ink);
		color: var(--paper);
	}
	.type-card:hover .type-index {
		color: var(--coral);
	}
	.type-card strong {
		font-size: clamp(1.5rem, 2.6vw, 2.25rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		text-transform: uppercase;
	}
	.type-card > span:last-child {
		grid-column: 2;
		color: var(--color-muted);
		line-height: 1.45;
	}
	.type-card:hover > span:last-child {
		color: color-mix(in srgb, var(--paper) 75%, transparent);
	}
	.notes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: clamp(2rem, 5vw, 5rem);
		background: var(--ink);
		color: var(--paper);
		max-width: none;
		padding-inline: max(var(--pad), calc((100vw - 88rem) / 2 + var(--pad)));
	}
	.notes p {
		color: color-mix(in srgb, var(--paper) 75%, transparent);
	}
	.faq details {
		border-top: 1px solid var(--line-strong);
	}
	.faq details:last-child {
		border-bottom: 1px solid var(--line-strong);
	}
	.faq summary {
		padding: 1.5rem 0;
		font-size: clamp(1.25rem, 2.4vw, 1.75rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		cursor: pointer;
		min-height: 2.75rem;
	}
	.faq summary:hover {
		color: color-mix(in srgb, var(--ink) 70%, var(--coral));
	}
	.faq p {
		margin: 0 0 1.75rem;
		font-size: 1.0625rem;
		line-height: 1.65;
		color: var(--color-muted);
		max-width: 46rem;
	}

	/* Footer */
	footer {
		background: var(--ink);
		color: var(--paper);
		padding: clamp(2.5rem, 5vw, 4rem) var(--pad) 2rem;
		overflow: hidden;
	}
	.footer-wordmark {
		font-size: clamp(4rem, 14.5vw, 13rem);
		font-weight: 800;
		line-height: 0.9;
		letter-spacing: -0.045em;
		text-transform: uppercase;
		white-space: nowrap;
		margin-bottom: clamp(2rem, 4vw, 3.5rem);
	}
	.footer-grid {
		display: grid;
		grid-template-columns: 1.4fr 1fr 1.4fr 1fr;
		gap: 2.5rem;
		max-width: 88rem;
		margin: 0 auto;
		padding-top: 2rem;
		border-top: 1px solid color-mix(in srgb, var(--paper) 30%, transparent);
	}
	.footer-name {
		display: none;
	}
	.footer-grid strong {
		display: block;
		margin-bottom: 1rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--coral);
	}
	.footer-grid p,
	.footer-grid span {
		margin: 0;
		line-height: 1.6;
		color: color-mix(in srgb, var(--paper) 75%, transparent);
	}
	.footer-grid nav {
		display: grid;
		align-content: start;
		gap: 0.25rem;
	}
	.footer-grid nav a {
		color: inherit;
		text-decoration: none;
		font-size: 1.0625rem;
		font-weight: 600;
		padding: 0.5rem 0;
		min-height: 2.75rem;
	}
	.footer-grid nav a:hover {
		color: var(--coral);
	}
	.footer-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 3rem;
		max-width: 88rem;
		margin: 2.5rem auto 0;
		padding-top: 1.5rem;
		border-top: 1px solid color-mix(in srgb, var(--paper) 30%, transparent);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.6;
		color: color-mix(in srgb, var(--paper) 70%, transparent);
	}
	.mobile-bar {
		display: none;
	}
	.mobile-bar.bar-hidden {
		transform: translateY(110%);
		visibility: hidden;
	}

	@media (max-width: 1023px) {
		.intro {
			grid-template-columns: 1fr;
		}
		.intro p {
			max-width: 36rem;
		}
		.tool {
			grid-template-columns: 1fr;
		}
		.preview-column {
			position: static;
			order: -1;
		}
		.qr-stage,
		.card-mock,
		.poster-mock {
			aspect-ratio: 1 / 1;
		}
		.preview-panel .download {
			display: none;
		}
		.features {
			grid-template-columns: 1fr 1fr;
		}
		.feature:nth-child(3) {
			border-left: none;
		}
		.feature {
			border-top: 1px solid color-mix(in srgb, var(--paper) 25%, transparent);
		}
		.feature:nth-child(-n + 2) {
			border-top: none;
		}
		.scene,
		.notes {
			grid-template-columns: 1fr;
		}
		:global(html) {
			scroll-padding-bottom: 6.5rem;
		}
		.mobile-bar {
			position: sticky;
			bottom: 0;
			z-index: 30;
			display: flex;
			align-items: center;
			gap: 1rem;
			padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom));
			background: var(--ink);
			color: var(--paper);
			transition:
				transform 0.25s ease,
				visibility 0.25s;
		}
		.mobile-status {
			display: inline-flex;
			align-items: center;
			gap: 0.625rem;
			margin-right: auto;
			font-family: var(--font-mono);
			font-size: 0.8125rem;
			font-weight: 700;
			text-transform: uppercase;
			letter-spacing: 0.05em;
			white-space: nowrap;
		}
		.mobile-status i {
			width: 0.75rem;
			height: 0.75rem;
			flex: none;
			background: currentColor;
		}
		.mobile-status.status-ready {
			color: var(--color-success);
		}
		.mobile-status.status-warn {
			color: var(--color-warning);
		}
		.mobile-status.status-blocked {
			color: var(--color-danger);
		}
		.mobile-bar .download {
			min-height: 3.5rem;
			padding: 0.75rem 1.25rem;
			font-size: 1rem;
			white-space: nowrap;
		}
	}
	@media (max-width: 720px) {
		.topbar {
			flex-wrap: wrap;
			gap: 0.5rem 1rem;
		}
		.topbar nav {
			display: none;
		}
		.lang-switch {
			margin-left: auto;
		}
		.intro {
			grid-template-columns: 1fr;
			padding-top: 2rem;
		}
		.type-grid,
		.types-grid {
			grid-template-columns: 1fr;
		}
		.type-button:nth-child(odd),
		.type-card:nth-child(odd) {
			border-right: none;
		}
		.field-row {
			grid-template-columns: 1fr;
			gap: 1.25rem;
		}
		.features {
			grid-template-columns: 1fr;
		}
		.feature {
			border-left: none;
			border-top: 1px solid color-mix(in srgb, var(--paper) 25%, transparent);
		}
		.feature:first-child {
			border-top: none;
		}
		.steps li {
			padding-left: 5.25rem;
		}
		.footer-grid {
			grid-template-columns: 1fr 1fr;
		}
		.facts dd {
			font-size: 1.0625rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.marquee-track {
			animation: none;
		}
		.type-button,
		.type-card,
		.download {
			transition: none;
		}
		.download:hover:not(:disabled) {
			transform: none;
		}
	}

	/* Satu layar: alat tepat setinggi viewport, kolom bergulir di dalam */
	.page {
		--topbar-h: 3.75rem;
		--bar-h: 0px;
	}
	.topbar {
		height: var(--topbar-h);
		padding-block: 0;
	}
	.brand svg {
		width: 2.25rem;
		height: 2.25rem;
	}
	.band {
		height: calc(100dvh - var(--topbar-h) - var(--bar-h) - env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.intro {
		flex: none;
		width: 100%;
		padding: 1rem 0 0.75rem;
		gap: 0.5rem 3rem;
	}
	.intro h1 {
		font-size: clamp(2rem, 4.6vw, 3.9rem);
	}
	.intro p {
		font-size: 1rem;
		line-height: 1.45;
	}
	.intro-meta {
		padding-top: 0.625rem;
	}
	.tool {
		flex: 1;
		min-height: 0;
		width: 100%;
		grid-template-columns: minmax(0, 1fr) minmax(21rem, 30rem);
		gap: clamp(2rem, 4vw, 4rem);
		align-items: stretch;
		padding-bottom: 1rem;
		scroll-margin-top: var(--topbar-h);
	}
	.controls,
	.preview-column {
		overflow-y: auto;
		min-height: 0;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--coral) transparent;
		padding-right: 0.75rem;
		padding-bottom: 0.5rem;
		scroll-padding-block: 0.5rem;
	}
	.controls::-webkit-scrollbar,
	.preview-column::-webkit-scrollbar {
		width: 6px;
	}
	.controls::-webkit-scrollbar-thumb,
	.preview-column::-webkit-scrollbar-thumb {
		background: var(--coral);
	}
	.controls {
		gap: 2.25rem;
		align-content: start;
	}
	.group {
		gap: 1rem;
	}
	.step-heading {
		font-size: clamp(1.5rem, 2.6vw, 2.1rem);
		padding-top: 0.875rem;
	}
	.step-badge {
		font-size: clamp(2rem, 3.6vw, 3.25rem);
	}
	.type-button {
		min-height: 3.5rem;
		padding: 0.625rem 0.875rem;
	}
	.type-name {
		font-size: clamp(1.125rem, 1.7vw, 1.375rem);
	}
	.field input,
	.field textarea,
	.field select {
		font-size: 1.1875rem;
		min-height: 3rem;
		padding: 0.5rem 0;
	}
	.check {
		min-height: 3rem;
	}
	.segmented button {
		min-height: 3rem;
	}
	.swatch-chip {
		width: 3rem;
		height: 3rem;
	}
	.color-field input[type='color'] {
		width: 3rem;
		height: 3rem;
	}
	.upload {
		padding: 1.25rem;
	}
	.preview-column {
		position: relative;
		top: auto;
	}
	.preview-panel {
		gap: 0.875rem;
	}
	.qr-stage,
	.card-mock,
	.poster-mock {
		height: min(44dvh, 26rem);
		width: auto;
		max-width: 100%;
		margin-inline: auto;
	}
	.payload-preview {
		padding: 0.625rem 0;
	}
	.status {
		position: sticky;
		bottom: 5rem;
		z-index: 2;
		padding: 0.875rem 1rem;
		background: var(--paper);
	}
	.facts > div {
		padding: 0.625rem 0.75rem 0.625rem 0;
	}
	.preview-panel .download {
		position: sticky;
		bottom: 0;
		z-index: 2;
		min-height: 4rem;
	}
	.features {
		width: min(88rem, calc(100% - 2 * var(--pad)));
		margin-top: 2.5rem;
	}

	@media (max-width: 1023px) and (min-width: 721px) {
		.tool {
			grid-template-columns: minmax(0, 1fr) minmax(18rem, 22rem);
			gap: 1.5rem;
		}
		.preview-column {
			order: 0;
		}
		.preview-panel .download {
			display: block;
		}
		.mobile-bar {
			display: none;
		}
		.qr-stage,
		.card-mock,
		.poster-mock {
			height: min(36dvh, 24rem);
		}
	}
	@media (max-width: 720px) {
		.page {
			--bar-h: 5rem;
		}
		.topbar {
			flex-wrap: nowrap;
			gap: 0.75rem;
			padding-inline: 1rem;
		}
		.brand {
			font-size: 1.05rem;
		}
		.brand svg {
			width: 2rem;
			height: 2rem;
		}
		.theme-toggle {
			padding: 0.5rem 0.625rem;
		}
		.band {
			padding-inline: 1rem;
		}
		.intro {
			padding: 0.75rem 0 0.5rem;
		}
		.intro h1 {
			font-size: clamp(1.7rem, 8vw, 2.2rem);
		}
		.intro > p:not(.intro-meta) {
			display: none;
		}
		.tool {
			grid-template-columns: 1fr;
			grid-template-rows: minmax(0, 44%) minmax(0, 1fr);
			gap: 0.75rem;
			padding-bottom: 0.75rem;
		}
		.preview-column {
			order: -1;
			padding-right: 0.5rem;
		}
		.controls {
			padding-right: 0.5rem;
		}
		.qr-stage,
		.card-mock,
		.poster-mock {
			height: min(24dvh, 12rem);
		}
		.status {
			position: static;
			padding: 0.625rem 0.875rem;
		}
		.status strong {
			font-size: 1.05rem;
		}
		.status p {
			font-size: 0.875rem;
		}
		.type-grid {
			grid-template-columns: 1fr 1fr;
		}
		.type-button {
			min-height: 3.25rem;
			padding: 0.5rem 0.625rem;
			gap: 0.5rem;
		}
		.type-button:nth-child(odd) {
			border-right: 1px solid var(--line);
		}
		.type-name {
			font-size: 1rem;
		}
		.type-button svg {
			width: 1.25rem;
			height: 1.25rem;
		}
	}
	@media (max-height: 700px) {
		.intro {
			padding: 0.625rem 0 0.5rem;
		}
		.intro h1 {
			font-size: clamp(1.6rem, 4vw, 2.4rem);
		}
		.intro > p:not(.intro-meta),
		.intro-meta {
			display: none;
		}
		.qr-stage,
		.card-mock,
		.poster-mock {
			height: min(38dvh, 20rem);
		}
	}
	@media (max-height: 500px) {
		.intro {
			display: none;
		}
		.tool {
			padding-top: 0.75rem;
		}
	}
</style>
