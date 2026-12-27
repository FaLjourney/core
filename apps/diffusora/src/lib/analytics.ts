import { PUBLIC_ANALYTICS_ENDPOINT } from '$app/env/public';

/**
 * Hitungan agregat tanpa cookie dan tanpa isi desain: produk, halaman, bahasa,
 * dan jenis ekspor. Diam total bila alamatnya kosong atau Do Not Track aktif.
 */
export function track(exportType?: string) {
	if (!PUBLIC_ANALYTICS_ENDPOINT || navigator.doNotTrack === '1') return;
	fetch(PUBLIC_ANALYTICS_ENDPOINT, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({
			product: 'diffusora',
			page: location.pathname,
			locale: document.documentElement.lang,
			exportType
		}),
		keepalive: true,
		credentials: 'omit'
	}).catch(() => {
		// Kegagalan analitik tidak boleh mengganggu alat.
	});
}
