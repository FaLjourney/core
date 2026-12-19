<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { cssVariables, productTokens, type ResolvedTheme } from '@core/theme';
	import { Slider } from '@core/ui';
	import ShaderBackdrop from '../lib/ShaderBackdrop.svelte';
	import {
		buildPayload,
		contrastRatio,
		emptyFields,
		qrMatrix,
		qrPath,
		qrSvg,
		type ContentType,
		type ErrorLevel,
		type Fields,
		type ModuleShape
	} from '../lib/qr';

	const types: { id: ContentType; label: string; icon: string }[] = [
		{
			id: 'url',
			label: 'URL',
			icon: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12.5 18.5'
		},
		{ id: 'text', label: 'Teks', icon: 'M5 6h14M5 12h14M5 18h8' },
		{
			id: 'wifi',
			label: 'Wi-Fi',
			icon: 'M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0M12 19.5h.01'
		},
		{ id: 'email', label: 'Email', icon: 'M3 6h18v12H3zM3 7l9 6 9-6' },
		{
			id: 'phone',
			label: 'Telepon',
			icon: 'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'
		},
		{ id: 'sms', label: 'SMS', icon: 'M4 5h16v11H9l-5 4z' },
		{
			id: 'vcard',
			label: 'Kontak',
			icon: 'M5 4h14v16H5zM12 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 17c.7-1.6 2.2-2.4 4-2.4s3.3.8 4 2.4'
		},
		{
			id: 'geo',
			label: 'Lokasi',
			icon: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'
		}
	];

	const colorPresets = [
		{ label: 'Hitam', fg: '#171717', bg: '#ffffff' },
		{ label: 'Indigo', fg: '#312e81', bg: '#eef2ff' },
		{ label: 'Hutan', fg: '#14532d', bg: '#f0fdf4' },
		{ label: 'Burgundy', fg: '#881337', bg: '#fff1f2' },
		{ label: 'Terbalik', fg: '#fafafa', bg: '#171717' }
	];

	let type = $state<ContentType>('url');
	let fields = $state<Fields>({ ...emptyFields });
	let shape = $state<ModuleShape>('square');
	let foreground = $state('#171717');
	let background = $state('#ffffff');
	let errorLevel = $state<ErrorLevel>('M');
	let format = $state<'svg' | 'png' | 'pdf'>('svg');
	let exportSize = $state(1024);
	let printMm = $state(40);
	let context = $state<'qr' | 'kartu' | 'poster'>('qr');
	let logoUrl = $state<string | null>(null);
	let logoSize = $state(18);
	let downloaded = $state<string | null>(null);
	let themeMode = $state<'system' | ResolvedTheme>('system');
	let prefersDark = $state(false);

	onMount(() => {
		const query = window.matchMedia('(prefers-color-scheme: dark)');
		prefersDark = query.matches;
		const onChange = (event: MediaQueryListEvent) => (prefersDark = event.matches);
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	});

	const resolvedTheme = $derived<ResolvedTheme>(
		themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode
	);
	const themeVars = $derived(cssVariables(productTokens('quadpix', resolvedTheme)));

	const payload = $derived(buildPayload(type, fields));
	const isExample = $derived(payload === '');
	const shownPayload = $derived(isExample ? 'https://valchora.vercel.app' : payload);
	const effectiveLevel = $derived<ErrorLevel>(logoUrl ? 'H' : errorLevel);
	const matrix = $derived(qrMatrix(shownPayload, effectiveLevel));
	const contrast = $derived(contrastRatio(foreground, background));
	const inverted = $derived(
		contrastRatio(foreground, '#000000') > contrastRatio(background, '#000000')
	);
	const totalModules = $derived(matrix ? matrix.size + 8 : 0);
	const minPrintMm = $derived(Math.ceil(totalModules * 0.75));
	const scanDistanceCm = $derived(Math.round(printMm * 1.0));

	const blockers = $derived.by(() => {
		const list: string[] = [];
		if (isExample) list.push('Isi belum diisi, pratinjau masih contoh.');
		if (!matrix)
			list.push(
				'Isi terlalu panjang untuk tingkat koreksi error ini. Pendekkan isi atau turunkan koreksi error.'
			);
		if (contrast < 3) list.push('Kontras di bawah 3:1. Gelapkan modul atau terangkan latar.');
		return list;
	});
	const warnings = $derived.by(() => {
		const list: string[] = [];
		if (contrast >= 3 && contrast < 4.5)
			list.push('Kontras 3:1 sampai 4,5:1, sebagian pemindai bisa kesulitan.');
		if (inverted)
			list.push('QR terbalik, modul lebih terang dari latar. Uji dulu sebelum dicetak.');
		if (shape !== 'square')
			list.push('Modul membulat atau titik lebih sulit dibaca pada ukuran kecil.');
		if (printMm < minPrintMm)
			list.push(
				`Ukuran cetak ${printMm} mm di bawah panduan ${minPrintMm} mm untuk kepadatan ini.`
			);
		if (logoUrl && logoSize > 22)
			list.push('Logo mendekati batas aman. Kecilkan bila uji pindai gagal.');
		return list;
	});
	const status = $derived(blockers.length ? 'blocked' : warnings.length ? 'warn' : 'ready');
	const statusLabel = $derived(
		status === 'ready'
			? 'Siap diunduh'
			: status === 'warn'
				? 'Perlu perhatian'
				: 'Belum bisa diunduh'
	);
	const logoSide = $derived((totalModules * logoSize) / 100);
	const logoPad = $derived(logoSide * 0.12);
	const logoAt = $derived((totalModules - logoSide) / 2);
	const canDownload = $derived(status !== 'blocked' && format !== 'pdf');

	function onLogo(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => (logoUrl = String(reader.result));
		reader.readAsDataURL(file);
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

	async function download() {
		if (!matrix || !canDownload) return;
		const style = { shape, foreground, background, quietZone: 4 };
		const name = `quadpix-${type}.${format}`;
		if (format === 'svg') {
			let svg = qrSvg(matrix, style, exportSize);
			if (logoUrl) {
				const total = matrix.size + 8;
				const side = (total * logoSize) / 100;
				const pad = side * 0.12;
				const at = (total - side) / 2;
				svg = svg.replace(
					'</svg>',
					`<rect x="${at - pad}" y="${at - pad}" width="${side + pad * 2}" height="${side + pad * 2}" fill="${background}"/><image href="${logoUrl}" x="${at}" y="${at}" width="${side}" height="${side}"/></svg>`
				);
			}
			saveBlob(new Blob([svg], { type: 'image/svg+xml' }), name);
			return;
		}
		const svg = qrSvg(matrix, style, exportSize);
		const image = new Image();
		image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = exportSize;
		canvas.height = exportSize;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.drawImage(image, 0, 0, exportSize, exportSize);
		if (logoUrl) {
			const logo = new Image();
			logo.src = logoUrl;
			await logo.decode();
			const side = (exportSize * logoSize) / 100;
			const pad = side * 0.12;
			ctx.fillStyle = background;
			ctx.fillRect(
				(exportSize - side) / 2 - pad,
				(exportSize - side) / 2 - pad,
				side + pad * 2,
				side + pad * 2
			);
			ctx.drawImage(logo, (exportSize - side) / 2, (exportSize - side) / 2, side, side);
		}
		canvas.toBlob((blob) => blob && saveBlob(blob, name), 'image/png');
	}
</script>

{#snippet qrPreview()}
	{#if matrix}
		<svg
			class="qr-svg"
			viewBox="0 0 {totalModules} {totalModules}"
			role="img"
			aria-label="Pratinjau QR {types.find((t) => t.id === type)?.label}{isExample
				? ' (contoh)'
				: ''}"
		>
			<rect width={totalModules} height={totalModules} fill={background} />
			<path d={qrPath(matrix, shape, 4)} fill={foreground} />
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
		<p class="qr-error">Isi terlalu panjang untuk dibuat jadi QR pada koreksi error ini.</p>
	{/if}
{/snippet}

<div class="page" style={themeVars}>
	<header class="topbar">
		<a class="brand" href={resolve('/')}>
			<svg viewBox="92 115 863 863" aria-hidden="true">
				<path
					fill="var(--color-text)"
					d="M750 651L761 623L769 592L774 556L777 512L778 436L776 388L771 350L764 317L754 288L741 262L726 239L709 219L689 201L666 185L640 172L612 162L580 154L543 149L498 146L421 145L371 147L332 152L299 159L269 169L242 181L219 195L198 213L179 232L163 254L150 279L139 307L131 338L126 374L123 418L122 494L124 542L129 580L136 613L146 642L159 668L174 691L191 711L211 729L234 745L260 758L288 768L320 776L357 781L402 784L479 785L529 783L568 778L601 771L631 761L658 749L545 641L532 651L518 659L503 665L487 670L469 672L445 673L425 672L407 668L391 663L377 656L364 647L351 637L340 624L330 610L322 595L314 577L308 559L304 538L300 516L298 491L298 458L299 430L301 406L305 385L310 365L317 347L324 330L333 315L344 301L355 289L368 279L382 271L397 265L413 260L431 258L455 257L475 258L493 262L509 267L523 274L536 283L549 293L560 306L570 320L578 335L586 353L592 371L596 392L600 414L602 439L602 472L601 500L599 524L595 545L590 565Z"
				/>
				<rect x="725" y="600" width="200" height="200" fill="#ff6b6b" />
			</svg>
			Quadpix
		</a>
		<nav aria-label="Utama">
			<a href="#alat">Alat</a>
			<a href="#cara">Cara pakai</a>
			<a href="#privasi">Privasi</a>
		</nav>
		<button
			class="theme-toggle"
			onclick={() => (themeMode = resolvedTheme === 'dark' ? 'light' : 'dark')}
			aria-label="Ganti tema terang atau gelap"
		>
			{resolvedTheme === 'dark' ? 'Terang' : 'Gelap'}
		</button>
	</header>

	<main>
		<section class="intro">
			<h1>Buat QR yang terbaca.</h1>
			<p>
				Generator QR di browser, tanpa akun. Isi QR diproses di perangkatmu dan tidak disimpan,
				termasuk kata sandi Wi-Fi.
			</p>
		</section>

		<section class="tool" id="alat">
			<div class="controls">
				<section class="group" aria-labelledby="judul-isi">
					<h2 id="judul-isi">Isi</h2>
					<div class="type-grid" role="group" aria-label="Jenis isi QR">
						{#each types as item (item.id)}
							<button
								class={['type-button', { selected: type === item.id }]}
								aria-pressed={type === item.id}
								onclick={() => (type = item.id)}
							>
								<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
								{item.label}
							</button>
						{/each}
					</div>

					{#if type === 'url'}
						<label class="field">
							<span>Alamat URL</span>
							<input
								type="url"
								inputmode="url"
								placeholder="contoh.id/menu"
								bind:value={fields.url}
							/>
							<small>Tanpa https:// juga bisa, kami tambahkan.</small>
						</label>
					{:else if type === 'text'}
						<label class="field">
							<span>Teks</span>
							<textarea
								rows="3"
								placeholder="Tulis teks yang muncul saat QR dipindai"
								bind:value={fields.text}></textarea>
						</label>
					{:else if type === 'wifi'}
						<label class="field">
							<span>Nama jaringan (SSID)</span>
							<input type="text" placeholder="Wi-Fi Kafe" bind:value={fields.ssid} />
						</label>
						<label class="field">
							<span>Kata sandi</span>
							<input
								type="text"
								autocomplete="off"
								bind:value={fields.wifiPassword}
								disabled={fields.wifiSecurity === 'nopass'}
							/>
							<small>Kata sandi hanya ada di QR hasil unduhan, tidak dikirim ke mana pun.</small>
						</label>
						<div class="field-row">
							<label class="field">
								<span>Keamanan</span>
								<select bind:value={fields.wifiSecurity}>
									<option value="WPA">WPA/WPA2</option>
									<option value="WEP">WEP</option>
									<option value="nopass">Tanpa kata sandi</option>
								</select>
							</label>
							<label class="check">
								<input type="checkbox" bind:checked={fields.wifiHidden} /> Jaringan tersembunyi
							</label>
						</div>
					{:else if type === 'email'}
						<label class="field">
							<span>Alamat email</span>
							<input type="email" placeholder="halo@contoh.id" bind:value={fields.email} />
						</label>
						<label class="field">
							<span>Subjek (boleh kosong)</span>
							<input type="text" bind:value={fields.emailSubject} />
						</label>
						<label class="field">
							<span>Isi pesan (boleh kosong)</span>
							<textarea rows="3" bind:value={fields.emailBody}></textarea>
						</label>
					{:else if type === 'phone'}
						<label class="field">
							<span>Nomor telepon</span>
							<input type="tel" placeholder="+62 812 3456 7890" bind:value={fields.phone} />
						</label>
					{:else if type === 'sms'}
						<label class="field">
							<span>Nomor tujuan</span>
							<input type="tel" placeholder="+62 812 3456 7890" bind:value={fields.smsNumber} />
						</label>
						<label class="field">
							<span>Pesan (boleh kosong)</span>
							<textarea rows="3" bind:value={fields.smsBody}></textarea>
						</label>
					{:else if type === 'vcard'}
						<label class="field">
							<span>Nama</span>
							<input type="text" placeholder="Nama lengkap" bind:value={fields.contactName} />
						</label>
						<div class="field-row">
							<label class="field">
								<span>Telepon</span><input type="tel" bind:value={fields.contactPhone} />
							</label>
							<label class="field">
								<span>Email</span><input type="email" bind:value={fields.contactEmail} />
							</label>
						</div>
						<label class="field">
							<span>Organisasi (boleh kosong)</span>
							<input type="text" bind:value={fields.contactOrg} />
						</label>
					{:else}
						<div class="field-row">
							<label class="field">
								<span>Lintang</span>
								<input
									type="text"
									inputmode="decimal"
									placeholder="-6,9175"
									bind:value={fields.latitude}
								/>
							</label>
							<label class="field">
								<span>Bujur</span>
								<input
									type="text"
									inputmode="decimal"
									placeholder="107,6191"
									bind:value={fields.longitude}
								/>
							</label>
						</div>
						<small class="hint">
							Salin koordinat dari aplikasi peta, misalnya -6,9175 dan 107,6191 untuk Bandung.
						</small>
					{/if}
				</section>

				<section class="group" aria-labelledby="judul-tampilan">
					<h2 id="judul-tampilan">Tampilan</h2>
					<span class="group-label" id="label-modul">Bentuk modul</span>
					<div class="segmented" role="group" aria-labelledby="label-modul">
						{#each [{ id: 'square', label: 'Persegi' }, { id: 'rounded', label: 'Membulat' }, { id: 'dot', label: 'Titik' }] as option (option.id)}
							<button
								class={{ selected: shape === option.id }}
								aria-pressed={shape === option.id}
								onclick={() => (shape = option.id as ModuleShape)}
							>
								{option.label}
							</button>
						{/each}
					</div>
					<span class="group-label">Warna</span>
					<div class="swatches">
						{#each colorPresets as preset (preset.label)}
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
								<span class="swatch-chip" style="background:{preset.bg};color:{preset.fg}">▦</span>
								{preset.label}
							</button>
						{/each}
					</div>
					<div class="field-row">
						<label class="color-field">
							<span>Modul</span>
							<input type="color" bind:value={foreground} /><code>{foreground}</code>
						</label>
						<label class="color-field">
							<span>Latar</span>
							<input type="color" bind:value={background} /><code>{background}</code>
						</label>
					</div>
					<p class="readout">
						Kontras <code>{contrast.toFixed(1).replace('.', ',')}:1</code>
						{contrast >= 4.5 ? '— aman' : contrast >= 3 ? '— perlu perhatian' : '— terlalu rendah'}
					</p>
				</section>

				<section class="group" aria-labelledby="judul-logo">
					<h2 id="judul-logo">Logo di tengah</h2>
					{#if logoUrl}
						<div class="logo-row">
							<img src={logoUrl} alt="Logo yang akan ditaruh di tengah QR" />
							<button class="quiet-button" onclick={() => (logoUrl = null)}>Hapus logo</button>
						</div>
						<Slider label="Ukuran logo" bind:value={logoSize} min={10} max={26} unit="%" />
						<p class="hint">
							Koreksi error dinaikkan ke H selama logo terpasang, supaya QR tetap terbaca.
						</p>
					{:else}
						<label class="upload">
							<input type="file" accept="image/*" onchange={onLogo} />
							<span>Pilih berkas logo</span>
							<small>
								PNG atau SVG berlatar transparan paling baik. Berkas tetap di perangkatmu.
							</small>
						</label>
					{/if}
				</section>

				<section class="group" aria-labelledby="judul-ekspor">
					<h2 id="judul-ekspor">Ukuran dan ekspor</h2>
					<span class="group-label" id="label-format">Format</span>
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
					{#if format === 'pdf'}
						<p class="hint">
							PDF satu QR per halaman menyusul di tahap fungsi. SVG dan PNG sudah bisa diunduh.
						</p>
					{/if}
					<Slider
						label="Ukuran berkas"
						bind:value={exportSize}
						min={256}
						max={2048}
						step={256}
						unit=" px"
					/>
					<Slider label="Ukuran cetak" bind:value={printMm} min={15} max={120} unit=" mm" />
					<span class="group-label" id="label-koreksi">Koreksi error</span>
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
					<p class="hint">
						Koreksi error yang lebih tinggi membuat QR lebih padat, tapi lebih tahan rusak dan
						tertutup logo.
					</p>
				</section>
			</div>

			<div class="preview-column">
				<div class="preview-panel">
					<div class="context-tabs" role="group" aria-label="Konteks pratinjau">
						{#each [{ id: 'qr', label: 'QR saja' }, { id: 'kartu', label: 'Kartu meja' }, { id: 'poster', label: 'Poster' }] as option (option.id)}
							<button
								class={{ selected: context === option.id }}
								aria-pressed={context === option.id}
								onclick={() => (context = option.id as typeof context)}
							>
								{option.label}
							</button>
						{/each}
					</div>

					{#if context === 'qr'}
						<div class="qr-stage"><ShaderBackdrop />{@render qrPreview()}</div>
					{:else if context === 'kartu'}
						<div class="card-mock">
							<img class="card-art" src="/valchora-dithering-bara.svg" alt="" />
							<div class="card-qr">{@render qrPreview()}</div>
							<p>Pindai untuk membuka</p>
						</div>
					{:else}
						<div class="poster-mock">
							<img class="poster-art" src="/valchora-dithering-bara.svg" alt="" />
							<div class="poster-qr">{@render qrPreview()}</div>
						</div>
					{/if}

					{#if isExample}<p class="example-note">
							Pratinjau contoh. Isi formulir untuk membuat QR-mu.
						</p>{/if}
					{#if context !== 'qr'}
						<p class="art-note">
							Karya contoh dari Valchora, Dithering × Bara. QR-mu tetap di atas bidang putih supaya
							terbaca.
						</p>
					{/if}

					<div class="status status-{status}" role="status">
						<strong>{statusLabel}</strong>
						{#each [...blockers, ...warnings] as message (message)}<p>{message}</p>{/each}
						{#if status === 'ready'}<p>
								Tidak ada masalah yang ditemukan pada pemeriksaan di halaman ini.
							</p>{/if}
					</div>

					<dl class="facts">
						<div>
							<dt>Modul</dt>
							<dd>{matrix ? `${matrix.size}×${matrix.size} modul` : '—'}</dd>
						</div>
						<div>
							<dt>Cetak min.</dt>
							<dd>±{minPrintMm} mm</dd>
						</div>
						<div>
							<dt>Jarak pindai</dt>
							<dd>±{scanDistanceCm} cm</dd>
						</div>
					</dl>
					<p class="hint">
						Panduan ukuran bersifat perkiraan. Uji QR pada ukuran dan media akhir sebelum dicetak
						banyak.
					</p>

					<button class="download" disabled={!canDownload} onclick={download}>
						Unduh {format.toUpperCase()}{format !== 'pdf' ? ` · ${exportSize} px` : ''}
					</button>
					{#if downloaded}<p class="downloaded">
							Terunduh: <code>{downloaded}</code>. Coba pindai hasilnya sekali sebelum dibagikan.
						</p>{/if}
				</div>
			</div>
		</section>

		<section class="scene">
			<figure>
				<img
					src="/meja-kafe.svg"
					alt="Kartu meja kafe dengan karya dither merah dan oranye di atas QR hitam-putih, ponsel siap memindai"
				/>
				<figcaption>Ilustrasi suasana. QR pada foto ini bukan QR sungguhan.</figcaption>
			</figure>
			<div>
				<h2>Dicetak, ditempel, dipindai.</h2>
				<p>
					Di kartu meja, kemasan, atau poster, QR cukup duduk diam lalu terbuka sekali pindai.
					Quadpix memeriksa zona tenang, kontras, dan ukuran cetak sebelum kamu mengunduh.
				</p>
				<p>
					Karya di kartu dan poster pratinjau berasal dari
					<a href="https://valchora.vercel.app">Valchora</a>, generator wallpaper saudara Quadpix.
					Di sini karya itu jadi bahan cetak, bukan wallpaper.
				</p>
			</div>
		</section>

		<section class="steps" id="cara">
			<h2>Cara pakai</h2>
			<ol>
				<li><strong>Pilih jenis isi.</strong> URL, Wi-Fi, kontak, lokasi, dan empat jenis lain.</li>
				<li>
					<strong>Atur tampilan secukupnya.</strong> Warna dan logo boleh, asal kontras dan zona tenang
					tetap aman.
				</li>
				<li>
					<strong>Unduh lalu uji.</strong> Pindai hasil akhir pada ukuran sebenarnya sebelum dicetak atau
					dibagikan.
				</li>
			</ol>
		</section>

		<section class="notes" id="privasi">
			<div>
				<h2>Isi QR tidak pergi ke mana-mana.</h2>
				<p>
					Semua proses berjalan di browser. Kata sandi Wi-Fi, nomor telepon, dan data kontak tidak
					dikirim ke server dan tidak disimpan. Yang boleh disimpan hanya pengaturan tampilan, itu
					pun di perangkatmu.
				</p>
			</div>
			<div>
				<h2>QR statis, apa adanya.</h2>
				<p>
					Isi QR Quadpix tertanam di gambarnya. Kalau alamat tujuan berubah, buat QR baru. Quadpix
					juga tidak membuat QR pembayaran seperti QRIS, dan tidak mengklaim QR pasti terbaca di
					semua pemindai.
				</p>
			</div>
		</section>
	</main>

	<footer>
		<span>Quadpix</span>
		<span>Bagian dari keluarga alat desain bersama Valchora.</span>
	</footer>

	<div class="mobile-bar">
		<span class="mobile-status status-{status}"><i></i>{statusLabel}</span>
		<button class="download" disabled={!canDownload} onclick={download}>
			Unduh {format.toUpperCase()}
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

	.color-field code {
		font-size: 0.8125rem;
		color: var(--color-muted);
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
			margin-left: auto;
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
</style>
