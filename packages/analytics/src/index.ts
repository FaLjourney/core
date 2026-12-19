/**
 * Analitik agregat tanpa cookie dan tanpa isi pengguna.
 * Hanya lima medan di bawah yang pernah dikirim; medan lain dibuang
 * oleh sanitizeEvent, dan track() tidak mengirim apa pun bila
 * Do Not Track aktif atau endpoint tidak dikonfigurasi.
 */

export interface AnalyticsEvent {
  product: string;
  /** Path halaman saja, tanpa query/hash. */
  page: string;
  locale: "id" | "en";
  exportType?: string;
  /** Domain saja, mis. 'example.com', bukan URL referrer penuh. */
  referrerDomain?: string;
}

export type FetchFn = (
  input: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: string;
    keepalive: boolean;
    credentials: "omit";
  },
) => Promise<unknown>;

export interface TrackOptions {
  endpoint?: string;
  fetchFn?: FetchFn;
}

/** True hanya bila navigator.doNotTrack persis '1'. Aman tanpa navigator (SSR). */
export function isDoNotTrack(nav?: { doNotTrack?: unknown } | null): boolean {
  const target =
    nav === undefined
      ? (globalThis as { navigator?: { doNotTrack?: unknown } }).navigator
      : nav;
  return target?.doNotTrack === "1";
}

function domainOf(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  for (const candidate of [value.trim(), `https://${value.trim()}`]) {
    try {
      const { hostname } = new URL(candidate);
      if (hostname) return hostname;
    } catch {
      // coba bentuk berikutnya
    }
  }
  return undefined;
}

function nonEmpty(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Saring masukan apa pun jadi AnalyticsEvent bersih, atau null bila
 * product/page/locale tidak valid. Medan asing dibuang, query/hash
 * page dibuang (bisa berisi isi pengguna), referrerDomain (atau alias
 * referrer) dipangkas jadi domain saja.
 */
export function sanitizeEvent(input: unknown): AnalyticsEvent | null {
  if (input === null || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const product = nonEmpty(raw.product);
  const page = nonEmpty(raw.page)?.split(/[?#]/)[0];
  if (!product || !page || (raw.locale !== "id" && raw.locale !== "en"))
    return null;

  const event: AnalyticsEvent = { product, page, locale: raw.locale };
  const exportType = nonEmpty(raw.exportType);
  if (exportType) event.exportType = exportType;
  const referrerDomain = domainOf(raw.referrerDomain ?? raw.referrer);
  if (referrerDomain) event.referrerDomain = referrerDomain;
  return event;
}

/**
 * Kirim satu event sebagai JSON. No-op bila Do Not Track aktif,
 * endpoint kosong, event tidak valid, atau fetch tidak tersedia.
 * Tidak pernah melempar error: kegagalan jaringan ditelan diam-diam,
 * analitik tidak boleh mengganggu produk.
 */
export async function track(
  event: AnalyticsEvent,
  options: TrackOptions = {},
): Promise<void> {
  try {
    const { endpoint } = options;
    if (!endpoint || isDoNotTrack()) return;
    const clean = sanitizeEvent(event);
    if (!clean) return;
    const fetchFn =
      options.fetchFn ?? (globalThis as { fetch?: FetchFn }).fetch;
    if (!fetchFn) return;
    await fetchFn(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(clean),
      keepalive: true,
      credentials: "omit",
    });
  } catch {
    // sengaja ditelan, lihat docstring
  }
}
