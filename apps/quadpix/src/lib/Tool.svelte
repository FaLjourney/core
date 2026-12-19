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
			heading: 'Buat QR yang terbaca.',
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
			wifiPasswordHint: 'Kata sandi hanya ada di QR hasil unduhan, tidak dikirim ke mana pun.',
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
				'Ruang kosong di sekeliling QR. Minimum 4 modul sesuai standar, tidak bisa kurang.',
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
				'Koreksi error dinaikkan ke H selama logo terpasang, supaya QR tetap terbaca. Ukuran dibatasi rumus aman dan hasil akhir wajib lolos uji pindai.',
			chooseLogo: 'Pilih berkas logo',
			chooseLogoHint:
				'PNG atau SVG berlatar transparan paling baik. Berkas tetap di perangkatmu dan tidak disimpan.',
			exportHeading: 'Unduh',
			formatLabel: 'Format',
			pdfHint: 'PDF satu halaman seukuran cetak yang dipilih, modulnya vektor.',
			fileSizeLabel: 'Ukuran berkas',
			printSizeLabel: 'Ukuran cetak',
			errorLevelLabel: 'Koreksi error',
			errorLevelHint:
				'Koreksi error yang lebih tinggi membuat QR lebih padat, tapi lebih tahan rusak dan tertutup logo.',
			previewContext: 'Konteks pratinjau',
			contextLabels: { qr: 'QR saja', kartu: 'Kartu meja', poster: 'Poster' },
			scanToOpen: 'Pindai untuk membuka',
			exampleNote: 'Pratinjau contoh. Isi formulir untuk membuat QR-mu.',
			artNote:
				'Karya contoh dari Valchora, Dithering × Bara. QR-mu tetap di atas bidang putih supaya terbaca.',
			qrPreviewLabel: 'Pratinjau QR',
			exampleSuffix: ' (contoh)',
			qrTooLong: 'Isi terlalu panjang untuk dibuat jadi QR pada koreksi error ini.',
			statusReady: 'Siap diunduh',
			statusWarn: 'Perlu perhatian',
			statusBlocked: 'Belum bisa diunduh',
			readyNote: 'Uji pindai dekoder lolos dan tidak ada masalah lain yang ditemukan.',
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
				'Di kartu meja, kemasan, atau poster, QR cukup duduk diam lalu terbuka sekali pindai. Quadpix memeriksa zona tenang, kontras, dan ukuran cetak sebelum kamu mengunduh.',
			sceneBody2Before: 'Karya di kartu dan poster pratinjau berasal dari',
			sceneBody2After:
				', generator wallpaper saudara Quadpix. Di sini karya itu jadi bahan cetak, bukan wallpaper.',
			howHeading: 'Cara pakai',
			howSteps: [
				['Pilih jenis isi.', 'URL, Wi-Fi, kontak, lokasi, dan empat jenis lain.'],
				[
					'Atur tampilan secukupnya.',
					'Warna dan logo boleh, asal kontras dan zona tenang tetap aman.'
				],
				[
					'Unduh lalu uji.',
					'Pindai hasil akhir pada ukuran sebenarnya sebelum dicetak atau dibagikan.'
				]
			],
			privacyHeading: 'Isi QR tidak pergi ke mana-mana.',
			privacyBody:
				'Semua proses berjalan di browser. Kata sandi Wi-Fi, nomor telepon, dan data kontak tidak dikirim ke server dan tidak disimpan. Yang disimpan hanya pengaturan tampilan dan ekspor, itu pun di perangkatmu.',
			staticHeading: 'QR statis, apa adanya.',
			staticBody:
				'Isi QR Quadpix tertanam di gambarnya. Kalau alamat tujuan berubah, buat QR baru. Quadpix juga tidak membuat QR pembayaran seperti QRIS, dan tidak mengklaim QR pasti terbaca di semua pemindai.',
			faqHeading: 'Pertanyaan umum',
			faq: [
				[
					'Apakah QR hasil Quadpix gratis untuk dipakai jualan?',
					'Ya. Hasil yang kamu buat bebas dipakai, termasuk untuk pekerjaan komersial, tanpa atribusi. Logo yang kamu unggah tetap mengikuti hak pemiliknya.'
				],
				[
					'Kenapa tombol unduh kadang tidak bisa ditekan?',
					'Karena QR-nya belum lolos pemeriksaan: isi belum valid, kontras terlalu rendah, atau uji pindai dekoder gagal. Alasan dan cara memperbaikinya tertulis di kotak status.'
				],
				[
					'Apakah QR bisa diubah setelah dicetak?',
					'Tidak. QR Quadpix statis, isinya tertanam di gambar. Kalau tujuan berubah, buat dan cetak QR baru.'
				],
				[
					'Format apa yang sebaiknya diunduh untuk cetak?',
					'PDF atau SVG, karena modulnya vektor dan tetap tajam di ukuran berapa pun. PNG cocok untuk layar dan dokumen.'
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
					'Hasil akhir didekode ulang dan dicocokkan persis sebelum unduhan dibuka.'
				],
				['Panduan cetak', 'Ukuran minimum dan jarak pindai dihitung dari kepadatan QR-mu.'],
				['SVG, PNG, PDF', 'Vektor untuk cetak, PNG untuk layar, PDF satu halaman seukuran cetak.']
			],
			typesHeading: 'Delapan jenis QR',
			typesBody:
				'Pilih jenisnya, formulirnya menyesuaikan. Klik untuk langsung mulai di alat di atas.',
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
			heading: 'Make a QR code that scans.',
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
			wifiPasswordHint: 'The password only exists in the downloaded QR code, it is sent nowhere.',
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
				'The empty space around the QR code. Minimum 4 modules per the standard, never less.',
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
				'Error correction is raised to H while a logo is attached, so the QR code stays readable. Size is limited by a safe formula and the final result must pass the scan test.',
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
				'Higher error correction makes the QR code denser, but more resistant to damage and to being covered by a logo.',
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
				'On a table card, packaging, or a poster, a QR code just sits still and opens in one scan. Quadpix checks the quiet zone, contrast, and print size before you download.',
			sceneBody2Before: 'The artwork in the card and poster previews comes from',
			sceneBody2After:
				', the wallpaper generator sibling of Quadpix. Here that artwork becomes print material, not wallpaper.',
			howHeading: 'How to use',
			howSteps: [
				['Choose a content type.', 'URL, Wi-Fi, contact, location, and four more.'],
				[
					'Adjust the look, within reason.',
					'Colour and a logo are fine, as long as contrast and the quiet zone stay safe.'
				],
				[
					'Download, then test.',
					'Scan the final result at its real size before printing or sharing it.'
				]
			],
			privacyHeading: 'QR content goes nowhere.',
			privacyBody:
				'Everything runs in your browser. Wi-Fi passwords, phone numbers, and contact details are never sent to a server and never stored. Only appearance and export settings are saved, and only on your device.',
			staticHeading: 'Static QR, as it is.',
			staticBody:
				'Quadpix QR content is embedded in the image itself. If the destination address changes, make a new QR code. Quadpix also does not make payment QR codes such as QRIS, and does not claim a QR code will scan on every scanner.',
			faqHeading: 'Frequently asked questions',
			faq: [
				[
					'Can I use Quadpix QR codes for selling things?',
					'Yes. What you make is free to use, including commercial work, without attribution. A logo you upload stays under its owner\u2019s rights.'
				],
				[
					'Why is the download button sometimes disabled?',
					'Because the QR code has not passed the checks yet: invalid content, contrast too low, or a failed decoder scan test. The reason and the fix are written in the status box.'
				],
				[
					'Can a QR code be changed after printing?',
					'No. Quadpix QR codes are static, the content is embedded in the image. If the destination changes, make and print a new one.'
				],
				[
					'Which format should I download for print?',
					'PDF or SVG, because their modules are vector and stay sharp at any size. PNG suits screens and documents.'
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
					'The final render is decoded again and matched exactly before download opens.'
				],
				['Print guidance', 'Minimum size and scan distance are computed from your QR density.'],
				['SVG, PNG, PDF', 'Vector for print, PNG for screens, PDF one page at print size.']
			],
			typesHeading: 'Eight kinds of QR',
			typesBody: 'Pick a kind and the form follows. Click one to start in the tool above.',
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

	const SETTINGS_KEY = 'quadpix:settings';

	onMount(() => {
		document.documentElement.lang = lang;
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
	<meta name="twitter:card" content="summary" />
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
			<svg viewBox="92 115 863 863" aria-hidden="true">
				<path
					fill="var(--color-text)"
					d="M750 651L761 623L769 592L774 556L777 512L778 436L776 388L771 350L764 317L754 288L741 262L726 239L709 219L689 201L666 185L640 172L612 162L580 154L543 149L498 146L421 145L371 147L332 152L299 159L269 169L242 181L219 195L198 213L179 232L163 254L150 279L139 307L131 338L126 374L123 418L122 494L124 542L129 580L136 613L146 642L159 668L174 691L191 711L211 729L234 745L260 758L288 768L320 776L357 781L402 784L479 785L529 783L568 778L601 771L631 761L658 749L545 641L532 651L518 659L503 665L487 670L469 672L445 673L425 672L407 668L391 663L377 656L364 647L351 637L340 624L330 610L322 595L314 577L308 559L304 538L300 516L298 491L298 458L299 430L301 406L305 385L310 365L317 347L324 330L333 315L344 301L355 289L368 279L382 271L397 265L413 260L431 258L455 257L475 258L493 262L509 267L523 274L536 283L549 293L560 306L570 320L578 335L586 353L592 371L596 392L600 414L602 439L602 472L601 500L599 524L595 545L590 565Z"
				/>
				<rect x="725" y="600" width="200" height="200" fill="#ff6b6b" />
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
				<h1>{t.heading}</h1>
				<p>{t.intro}</p>
			</section>

			<section class="tool" id="alat">
				<div class="controls">
					<section class="group" aria-labelledby="judul-isi">
						<h2 id="judul-isi" class="step-heading">
							<span class="step-badge" aria-hidden="true">1</span>{t.content}
						</h2>
						<div class="type-grid" role="group" aria-label={t.contentKind}>
							{#each typeIcons as item (item.id)}
								<button
									class={['type-button', { selected: type === item.id }]}
									aria-pressed={type === item.id}
									onclick={() => (type = item.id)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
									{t.typeLabels[item.id]}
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
							<span class="step-badge" aria-hidden="true">2</span>{t.appearance}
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
								<span class="step-badge" aria-hidden="true">3</span>{t.exportHeading}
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

			<section class="features" aria-label={t.features[0][0]}>
				{#each t.features as feature, index (feature[0])}
					<div class="feature">
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d={featureIcons[index]} /></svg>
						<strong>{feature[0]}</strong>
						<p>{feature[1]}</p>
					</div>
				{/each}
			</section>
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
				{#each typeIcons as item (item.id)}
					<button
						class="type-card"
						onclick={() => {
							type = item.id;
							document.getElementById('alat')?.scrollIntoView({ behavior: 'smooth' });
						}}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
						<strong>{t.typeLabels[item.id]}</strong>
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

	<div class="mobile-bar">
		<span class="mobile-status status-{status}"><i></i>{statusLabel}</span>
		<button class="download" disabled={!canDownload} onclick={download}>
			{t.download}
			{format.toUpperCase()}
		</button>
	</div>
</div>

<style>
	.page {
		min-height: 100vh;
		color: var(--color-text);
		background: var(--color-background);
	}

	.topbar {
		display: flex;
		align-items: center;
		gap: 2rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		border-bottom: 1px solid var(--color-border);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		font-size: 1.125rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: inherit;
		text-decoration: none;
	}

	.brand svg {
		width: 2.75rem;
		height: 2.75rem;
	}

	.topbar nav {
		display: flex;
		gap: 1.5rem;
		margin-left: auto;
	}

	.topbar nav a {
		color: var(--color-muted);
		text-decoration: none;
		font-size: 0.9375rem;
	}

	.topbar nav a:hover {
		color: var(--color-text);
	}

	.theme-toggle,
	.quiet-button {
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text);
		background: var(--color-surface);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 0.4375rem 0.875rem;
		cursor: pointer;
	}

	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 1.5rem 4rem;
	}

	.intro {
		padding: 2.5rem 0 1.75rem;
		max-width: 42rem;
	}

	.intro h1 {
		margin: 0 0 0.625rem;
		font-size: clamp(2rem, 5vw, 3rem);
		line-height: 1.05;
		letter-spacing: -0.03em;
		text-wrap: balance;
	}

	.intro p {
		margin: 0;
		font-size: 1.0625rem;
		line-height: 1.55;
		color: var(--color-muted);
	}

	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(20rem, 26rem);
		gap: 2.5rem;
		align-items: start;
	}

	.group {
		padding: 1.5rem 0;
		border-top: 1px solid var(--color-border);
		display: grid;
		gap: 1rem;
	}

	.group:first-child {
		border-top: none;
		padding-top: 0.5rem;
	}

	.group h2 {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.group-label {
		font-size: 0.875rem;
		font-weight: 500;
		margin-bottom: -0.5rem;
	}

	.type-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}

	.type-button {
		display: grid;
		justify-items: center;
		gap: 0.375rem;
		padding: 0.75rem 0.25rem;
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--color-muted);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		cursor: pointer;
		transition:
			border-color var(--motion-ms) ease-out,
			color var(--motion-ms) ease-out;
	}

	.type-button svg {
		width: 1.375rem;
		height: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.type-button:hover {
		color: var(--color-text);
		border-color: var(--color-border-strong);
	}

	.type-button.selected {
		color: var(--color-text);
		border: 2px solid var(--color-accent);
		padding: calc(0.75rem - 1px) calc(0.25rem - 1px);
	}

	.field {
		display: grid;
		gap: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.field small,
	.hint {
		font-size: 0.8125rem;
		font-weight: 400;
		line-height: 1.45;
		color: var(--color-muted);
		margin: 0;
	}

	.field input,
	.field textarea,
	.field select {
		font: inherit;
		font-size: 1rem;
		font-weight: 400;
		color: var(--color-text);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 0.625rem 0.75rem;
		min-height: 2.75rem;
		width: 100%;
	}

	.field textarea {
		resize: vertical;
		line-height: 1.5;
	}

	.field input:focus-visible,
	.field textarea:focus-visible,
	.field select:focus-visible,
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.field-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		align-items: end;
	}

	.check {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
		min-height: 2.75rem;
	}

	.check input {
		width: 1.125rem;
		height: 1.125rem;
		accent-color: var(--color-accent);
	}

	.segmented {
		display: flex;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		overflow: hidden;
	}

	.segmented button {
		flex: 1;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		padding: 0.625rem 0.5rem;
		min-height: 2.75rem;
		color: var(--color-muted);
		background: var(--color-surface-muted);
		border: none;
		border-right: 1px solid var(--color-border);
		cursor: pointer;
	}

	.segmented button:last-child {
		border-right: none;
	}

	.segmented button.selected {
		color: var(--color-on-accent);
		background: var(--color-accent);
	}

	.segmented button:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.swatch {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font: inherit;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--color-text);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		padding: 0.375rem 0.75rem 0.375rem 0.375rem;
		cursor: pointer;
	}

	.swatch.selected {
		border: 2px solid var(--color-accent);
		padding: calc(0.375rem - 1px) calc(0.75rem - 1px) calc(0.375rem - 1px) calc(0.375rem - 1px);
	}

	.swatch-chip {
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--color-border);
		border-radius: 6px;
		font-size: 1rem;
		line-height: 1;
	}

	.color-field {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.color-field input {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		background: none;
		cursor: pointer;
	}

	.readout {
		margin: 0;
		font-size: 0.875rem;
		color: var(--color-muted);
	}

	.upload {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
		padding: 1.25rem;
		border: 1px dashed var(--color-border-strong);
		border-radius: var(--radius-panel);
		background: var(--color-surface-muted);
		cursor: pointer;
		font-weight: 600;
	}

	.upload small {
		font-weight: 400;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}

	.upload input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}

	.upload:focus-within {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.logo-row {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.logo-row img {
		width: 3rem;
		height: 3rem;
		object-fit: contain;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		background: #ffffff;
	}

	.preview-column {
		position: sticky;
		top: 1.5rem;
	}

	.preview-panel {
		display: grid;
		gap: 1rem;
		padding: 1.25rem;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
	}

	.context-tabs {
		display: flex;
		gap: 1.25rem;
		border-bottom: 1px solid var(--color-border);
	}

	.context-tabs button {
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-muted);
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		padding: 0 0 0.625rem;
		margin-bottom: -1px;
		cursor: pointer;
	}

	.context-tabs button.selected {
		color: var(--color-text);
		border-bottom-color: var(--color-accent);
	}

	.qr-stage {
		position: relative;
		display: grid;
		place-items: center;
		padding: 1.75rem 1rem;
		border-radius: var(--radius-panel);
		overflow: hidden;
	}

	.qr-stage .qr-svg {
		position: relative;
		width: min(78%, 17rem);
		box-shadow: 0 16px 40px rgb(0 0 0 / 0.28);
	}

	.qr-stage .qr-error {
		position: relative;
		background: var(--color-background);
		border-radius: var(--radius-control);
	}

	.qr-svg {
		width: min(100%, 20rem);
		height: auto;
		display: block;
		shape-rendering: crispEdges;
	}

	.qr-error {
		margin: 0;
		padding: 2rem 1rem;
		text-align: center;
		color: var(--color-danger);
		font-size: 0.9375rem;
		line-height: 1.5;
	}

	.card-mock {
		justify-self: center;
		width: min(100%, 17rem);
		background: #ffffff;
		color: #171717;
		border: 1px solid var(--color-border);
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.14);
		text-align: center;
	}

	.card-art {
		display: block;
		width: 100%;
		height: 7.5rem;
		object-fit: cover;
	}

	.card-qr {
		display: grid;
		place-items: center;
		padding: 1.25rem 2.5rem 0.5rem;
	}

	.card-qr .qr-svg {
		width: 100%;
	}

	.card-mock p {
		margin: 0.5rem 0 1.25rem;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.poster-mock {
		position: relative;
		justify-self: center;
		width: min(100%, 19rem);
		aspect-ratio: 3 / 4;
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.14);
	}

	.poster-art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.poster-qr {
		position: absolute;
		left: 50%;
		bottom: 1.25rem;
		transform: translateX(-50%);
		width: 46%;
		background: #ffffff;
		padding: 0.5rem;
	}

	.poster-qr .qr-svg {
		width: 100%;
	}

	.example-note,
	.art-note {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--color-muted);
		text-align: center;
	}

	.status {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-control);
		padding: 0.875rem 1rem;
		background: var(--color-surface-muted);
	}

	.status strong {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9375rem;
	}

	.status strong::before {
		content: '';
		width: 0.625rem;
		height: 0.625rem;
		border-radius: 50%;
		background: currentColor;
		flex: none;
	}

	.status p {
		margin: 0.375rem 0 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--color-muted);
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
		gap: 1rem;
		margin: 0;
	}

	.facts dt {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-muted);
		margin-bottom: 0.25rem;
	}

	.facts dd {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 0.9375rem;
		font-variant-numeric: tabular-nums;
	}

	.download {
		font: inherit;
		font-size: 1rem;
		font-weight: 600;
		color: var(--color-on-accent);
		background: var(--color-accent);
		border: 1px solid var(--color-accent);
		border-radius: var(--radius-control);
		padding: 0.875rem 1.25rem;
		min-height: 3.25rem;
		cursor: pointer;
	}

	.download:hover:not(:disabled) {
		filter: brightness(1.15);
	}

	.download:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.downloaded {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--color-muted);
	}

	.scene {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 3rem;
		align-items: center;
		padding: 4.5rem 0 1rem;
	}

	.scene figure {
		margin: 0;
	}

	.scene img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--radius-panel);
	}

	.scene figcaption {
		margin-top: 0.625rem;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}

	.scene h2,
	.steps h2,
	.notes h2 {
		margin: 0 0 1rem;
		font-size: clamp(1.5rem, 3vw, 2rem);
		letter-spacing: -0.02em;
		line-height: 1.15;
		text-wrap: balance;
	}

	.scene p,
	.notes p {
		margin: 0 0 1rem;
		font-size: 1.0625rem;
		line-height: 1.65;
		color: var(--color-muted);
		max-width: 36rem;
	}

	.scene a {
		color: var(--color-text);
		text-underline-offset: 3px;
	}

	.steps {
		padding: 3.5rem 0 1rem;
	}

	.steps ol {
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: langkah;
	}

	.steps li {
		counter-increment: langkah;
		position: relative;
		padding: 1.25rem 0 1.25rem 4rem;
		border-top: 1px solid var(--color-border);
		font-size: 1.0625rem;
		line-height: 1.55;
		color: var(--color-muted);
		max-width: 48rem;
	}

	.steps li::before {
		content: counter(langkah);
		position: absolute;
		left: 0;
		top: 1.25rem;
		font-family: var(--font-mono);
		font-size: 1.25rem;
		color: var(--color-text);
	}

	.steps strong {
		color: var(--color-text);
	}

	.notes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 3rem;
		padding: 3.5rem 0 0;
	}

	.faq {
		padding: 3.5rem 0 0;
		max-width: 48rem;
	}

	.faq h2 {
		margin: 0 0 1rem;
		font-size: clamp(1.5rem, 3vw, 2rem);
		letter-spacing: -0.02em;
		line-height: 1.15;
	}

	.faq details {
		border-top: 1px solid var(--color-border);
		padding: 1rem 0;
	}

	.faq summary {
		font-size: 1.0625rem;
		font-weight: 600;
		cursor: pointer;
	}

	.faq p {
		margin: 0.625rem 0 0;
		font-size: 1rem;
		line-height: 1.65;
		color: var(--color-muted);
	}

	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1.5rem;
		border-top: 1px solid var(--color-border);
		font-size: 0.875rem;
		color: var(--color-muted);
	}

	footer span:first-child {
		font-weight: 700;
		color: var(--color-text);
	}

	.mobile-bar {
		display: none;
	}

	.lang-switch {
		margin-left: auto;
		flex: none;
	}

	.lang-switch button {
		padding: 0.5rem 0.75rem;
		min-height: 2.75rem;
	}

	.topbar nav {
		margin-left: 0;
	}

	.password-row {
		display: flex;
		gap: 0.5rem;
	}

	.password-row input {
		flex: 1;
		min-width: 0;
	}

	.color-field input.hex-input {
		box-sizing: border-box;
		flex: none;
		width: 7.75rem;
		font: inherit;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-text);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-control);
		padding: 0.5rem;
		min-height: 2.75rem;
	}

	.logo-error {
		margin: 0;
		font-size: 0.875rem;
		color: var(--color-danger);
	}

	.payload-preview {
		margin: 0;
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--color-muted);
	}

	.payload-preview code {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
		color: var(--color-text);
	}

	.reset-settings {
		justify-self: start;
		min-height: 2.75rem;
	}

	.segmented button:focus-visible {
		outline-offset: -2px;
	}

	.context-tabs button {
		min-height: 2.75rem;
	}

	.theme-toggle {
		min-height: 2.75rem;
	}

	.swatch {
		min-height: 2.75rem;
	}

	@media (max-width: 1023px) {
		.tool {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.preview-column {
			position: static;
			order: -1;
		}

		.scene {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}

		.notes {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.preview-panel .download {
			display: none;
		}

		:global(html) {
			scroll-padding-bottom: 6rem;
		}

		.mobile-bar {
			position: sticky;
			bottom: 0;
			display: flex;
			align-items: center;
			gap: 1rem;
			padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom));
			background: var(--color-background);
			border-top: 1px solid var(--color-border);
		}

		.mobile-status {
			display: inline-flex;
			align-items: center;
			gap: 0.5rem;
			font-size: 0.875rem;
			font-weight: 600;
			margin-right: auto;
		}

		.mobile-status i {
			width: 0.625rem;
			height: 0.625rem;
			border-radius: 50%;
			background: currentColor;
		}

		.mobile-bar .download {
			padding: 0.75rem 1.25rem;
			min-height: 3rem;
		}
	}

	@media (max-width: 640px) {
		.topbar {
			gap: 1rem;
			padding: 0.875rem 1rem;
		}

		.topbar nav {
			display: none;
		}

		.theme-toggle {
			margin-left: 0;
		}

		.topbar {
			flex-wrap: wrap;
		}

		main {
			padding: 0 1rem 3rem;
		}

		.intro {
			padding: 1.75rem 0 1.25rem;
		}

		.type-grid {
			grid-template-columns: repeat(4, 1fr);
		}

		.field-row {
			grid-template-columns: 1fr;
		}

		.preview-panel {
			padding: 1rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.type-button {
			transition: none;
		}
	}
	/* Redesign modern: panel alat sebagai hero, langkah bernomor */
	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		max-width: none;
		padding-inline: max(1.5rem, calc((100vw - 80rem) / 2));
		background: color-mix(in srgb, var(--color-background) 86%, transparent);
		backdrop-filter: blur(14px);
	}
	main {
		max-width: none;
		padding: 0 0 5rem;
	}
	.band {
		background:
			radial-gradient(
				60rem 28rem at 85% -10%,
				color-mix(in srgb, #ff6b6b 13%, transparent),
				transparent 60%
			),
			radial-gradient(
				50rem 24rem at 0% 0%,
				color-mix(in srgb, var(--color-accent) 7%, transparent),
				transparent 55%
			),
			var(--color-surface-muted);
		border-bottom: 1px solid var(--color-border);
		padding: 0 1.5rem 3.5rem;
	}
	.intro {
		max-width: 46rem;
		margin: 0 auto;
		padding: 3.25rem 0 2rem;
		text-align: center;
	}
	.intro h1 {
		font-size: clamp(2.375rem, 5vw, 3.5rem);
		font-weight: 800;
		letter-spacing: -0.035em;
	}
	.intro p {
		font-size: 1.1875rem;
		max-width: 38rem;
		margin-inline: auto;
	}
	.tool {
		max-width: 80rem;
		margin: 0 auto;
		grid-template-columns: minmax(0, 1.85fr) minmax(21rem, 1fr);
		gap: 0;
		background: var(--color-background);
		border: 1px solid var(--color-border);
		border-radius: 20px;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 32px rgb(0 0 0 / 0.07),
			0 32px 80px rgb(0 0 0 / 0.08);
		overflow: hidden;
		align-items: stretch;
	}
	.controls {
		background: var(--color-surface-muted);
		padding: 2.25rem;
		display: grid;
		gap: 2.5rem;
		align-content: start;
	}
	.group {
		border-top: none;
		padding: 0;
		gap: 1.125rem;
	}
	.group:first-child {
		padding-top: 0;
	}
	.group h2.step-heading {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 1.375rem;
		font-weight: 750;
		text-transform: none;
		letter-spacing: -0.02em;
	}
	.step-badge {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 10px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-size: 0.9375rem;
		font-weight: 700;
		flex: none;
		box-shadow: 0 4px 12px rgb(0 0 0 / 0.18);
	}
	.sub-heading {
		margin: 0.5rem 0 0;
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.type-grid {
		background: var(--color-background);
		border: 1px solid var(--color-border);
		border-radius: 16px;
		padding: 0.75rem;
		gap: 0.625rem;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
	}
	.type-button {
		padding: 1rem 0.375rem;
		border-radius: 12px;
		background: transparent;
		border-color: transparent;
		font-size: 0.875rem;
		transition:
			background 160ms ease-out,
			border-color 160ms ease-out,
			color 160ms ease-out,
			transform 160ms ease-out;
	}
	.type-button svg {
		width: 1.625rem;
		height: 1.625rem;
	}
	.type-button:hover {
		background: var(--color-surface);
		transform: translateY(-1px);
	}
	.type-button.selected {
		background: color-mix(in srgb, #ff6b6b 11%, var(--color-background));
		border: 1.5px solid #ff6b6b;
		padding: calc(1rem - 0.5px) calc(0.375rem - 0.5px);
		color: var(--color-text);
	}
	.field {
		font-size: 0.9375rem;
		font-weight: 600;
		gap: 0.5rem;
	}
	.field input,
	.field textarea,
	.field select {
		background: var(--color-background);
		border-radius: 12px;
		min-height: 3rem;
		padding: 0.75rem 1rem;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
		transition:
			border-color 160ms ease-out,
			box-shadow 160ms ease-out;
	}
	.field input:focus-visible,
	.field textarea:focus-visible,
	.field select:focus-visible {
		outline: none;
		border-color: var(--color-accent);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent) 16%, transparent);
	}
	.group-label {
		font-size: 0.9375rem;
		font-weight: 600;
		margin-bottom: -0.375rem;
	}
	.segmented {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: 12px;
		padding: 4px;
		gap: 4px;
	}
	.segmented button {
		border-right: none;
		border-radius: 8px;
		background: transparent;
		min-height: 2.75rem;
		transition:
			background 160ms ease-out,
			color 160ms ease-out,
			box-shadow 160ms ease-out;
	}
	.segmented button.selected {
		background: var(--color-background);
		color: var(--color-text);
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.14);
	}
	.lang-switch {
		background: var(--color-surface);
	}
	.lang-switch button.selected {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}
	.swatch {
		background: var(--color-background);
		border-radius: 10px;
		padding: 0.4375rem 0.875rem 0.4375rem 0.4375rem;
	}
	.swatch.selected {
		border-color: #ff6b6b;
		background: color-mix(in srgb, #ff6b6b 9%, var(--color-background));
	}
	.color-field input.hex-input {
		background: var(--color-background);
		border-radius: 10px;
	}
	.upload {
		background: var(--color-background);
		border-radius: 16px;
		padding: 1.5rem;
	}
	.preview-column {
		position: static;
	}
	.preview-panel {
		height: 100%;
		padding: 2.25rem;
		background: var(--color-background);
		border: none;
		border-left: 1px solid var(--color-border);
		border-radius: 0;
		gap: 1.25rem;
		align-content: start;
	}
	.preview-panel .group {
		gap: 1rem;
	}
	.qr-stage {
		border-radius: 16px;
		padding: 2.25rem 1.25rem;
		box-shadow:
			inset 0 0 0 1px rgb(0 0 0 / 0.06),
			0 16px 40px rgb(0 0 0 / 0.12);
	}
	.qr-stage .qr-svg {
		border-radius: 8px;
	}
	.status {
		border-radius: 14px;
		padding: 1rem 1.125rem;
	}
	.download {
		border-radius: 12px;
		min-height: 3.5rem;
		font-size: 1.0625rem;
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.18);
		transition:
			transform 160ms ease-out,
			filter 160ms ease-out,
			box-shadow 160ms ease-out;
	}
	.download:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 12px 28px rgb(0 0 0 / 0.2);
	}
	.features {
		max-width: 80rem;
		margin: 2rem auto 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
	}
	.feature {
		background: var(--color-background);
		border: 1px solid var(--color-border);
		border-radius: 16px;
		padding: 1.5rem;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.04),
			0 8px 24px rgb(0 0 0 / 0.05);
		display: grid;
		gap: 0.5rem;
		align-content: start;
	}
	.feature svg {
		width: 1.5rem;
		height: 1.5rem;
		fill: none;
		stroke: var(--color-text);
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
		background: color-mix(in srgb, #ff6b6b 13%, var(--color-background));
		padding: 0.625rem;
		border-radius: 12px;
		box-sizing: content-box;
	}
	.feature strong {
		font-size: 1.0625rem;
		letter-spacing: -0.01em;
	}
	.feature p {
		margin: 0;
		color: var(--color-muted);
		line-height: 1.55;
		font-size: 0.9375rem;
	}
	.scene,
	.steps,
	.types,
	.notes,
	.faq {
		max-width: 80rem;
		margin-inline: auto;
		padding-inline: 1.5rem;
	}
	.scene {
		padding-top: 5.5rem;
	}
	.scene img {
		border-radius: 20px;
		box-shadow: 0 24px 60px rgb(0 0 0 / 0.14);
	}
	.scene h2,
	.steps h2,
	.types h2,
	.notes h2,
	.faq h2 {
		font-size: clamp(1.875rem, 3.5vw, 2.5rem);
		font-weight: 800;
	}
	.steps {
		padding-top: 5rem;
	}
	.steps ol {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		margin-top: 2rem;
	}
	.steps li {
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		border-radius: 16px;
		padding: 4.25rem 1.5rem 1.5rem;
		max-width: none;
	}
	.steps li::before {
		top: 1.5rem;
		left: 1.5rem;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 10px;
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-family: inherit;
		font-size: 0.9375rem;
		font-weight: 700;
	}
	.types {
		padding-top: 5rem;
	}
	.types-body {
		color: var(--color-muted);
		font-size: 1.0625rem;
		margin: 0 0 2rem;
	}
	.types-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
	}
	.type-card {
		display: grid;
		gap: 0.5rem;
		justify-items: start;
		text-align: left;
		font: inherit;
		color: var(--color-text);
		background: var(--color-background);
		border: 1px solid var(--color-border);
		border-radius: 16px;
		padding: 1.5rem;
		cursor: pointer;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
		transition:
			transform 160ms ease-out,
			border-color 160ms ease-out,
			box-shadow 160ms ease-out;
	}
	.type-card:hover {
		transform: translateY(-3px);
		border-color: #ff6b6b;
		box-shadow: 0 16px 36px rgb(0 0 0 / 0.1);
	}
	.type-card svg {
		width: 1.75rem;
		height: 1.75rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.type-card strong {
		font-size: 1.0625rem;
	}
	.type-card span {
		color: var(--color-muted);
		line-height: 1.5;
		font-size: 0.9375rem;
	}
	.notes {
		padding-top: 5rem;
	}
	.faq {
		padding-top: 5rem;
	}
	.faq details {
		padding: 1.25rem 0;
	}
	footer {
		max-width: none;
		margin: 5rem 0 0;
		padding: 3.5rem max(1.5rem, calc((100vw - 80rem) / 2)) 2rem;
		background: #141417;
		color: #d4d4d8;
		border-top: none;
		display: block;
	}
	.footer-grid {
		display: grid;
		grid-template-columns: 2fr 1fr 1.6fr 1fr;
		gap: 2.5rem;
		padding-bottom: 2.5rem;
	}
	footer .footer-name {
		font-size: 1.375rem;
		font-weight: 800;
		color: #ffffff;
		letter-spacing: -0.02em;
	}
	.footer-brand p {
		color: #a1a1aa;
		line-height: 1.6;
		max-width: 22rem;
	}
	footer nav,
	.footer-family {
		display: grid;
		gap: 0.75rem;
		align-content: start;
	}
	footer strong {
		color: #ffffff;
		font-size: 0.9375rem;
	}
	footer a {
		color: #d4d4d8;
		text-decoration: none;
	}
	footer a:hover {
		color: #ffffff;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.footer-family span {
		color: #a1a1aa;
		line-height: 1.7;
		font-size: 0.9375rem;
	}
	footer .footer-bar span {
		color: #a1a1aa;
		font-weight: 400;
	}
	.footer-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		border-top: 1px solid #2a2a2e;
		padding-top: 1.5rem;
		font-size: 0.875rem;
		color: #a1a1aa;
	}
	@media (max-width: 1023px) {
		.tool {
			grid-template-columns: 1fr;
		}
		.preview-panel {
			border-left: none;
			border-bottom: 1px solid var(--color-border);
		}
		.features {
			grid-template-columns: repeat(2, 1fr);
		}
		.types-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.steps ol {
			grid-template-columns: 1fr;
		}
		.footer-grid {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 640px) {
		.band {
			padding-inline: 1rem;
		}
		.intro {
			padding-top: 2.25rem;
		}
		.controls,
		.preview-panel {
			padding: 1.5rem 1.25rem;
		}
		.features {
			grid-template-columns: 1fr;
		}
		.type-grid {
			grid-template-columns: repeat(2, 1fr);
		}
		.types-grid {
			grid-template-columns: 1fr;
		}
		.footer-grid {
			grid-template-columns: 1fr;
		}
		.scene,
		.steps,
		.types,
		.notes,
		.faq {
			padding-inline: 1rem;
		}
	}
</style>
