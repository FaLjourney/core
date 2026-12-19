import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isDoNotTrack,
  sanitizeEvent,
  track,
  type AnalyticsEvent,
} from "./index";

const event: AnalyticsEvent = {
  product: "paletheia",
  page: "/id/",
  locale: "id",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isDoNotTrack", () => {
  it("true hanya untuk '1', aman tanpa navigator", () => {
    expect(isDoNotTrack({ doNotTrack: "1" })).toBe(true);
    expect(isDoNotTrack({ doNotTrack: "0" })).toBe(false);
    expect(isDoNotTrack({})).toBe(false);
    expect(isDoNotTrack(null)).toBe(false);
  });
});

describe("sanitizeEvent", () => {
  it("membuang medan asing dan query page", () => {
    expect(
      sanitizeEvent({
        ...event,
        page: "/id/create/?seed=rahasia#atas",
        exportType: "png",
        userId: "123",
        isiPengguna: "jangan dikirim",
      }),
    ).toEqual({
      product: "paletheia",
      page: "/id/create/",
      locale: "id",
      exportType: "png",
    });
  });

  it("memangkas referrer jadi domain saja", () => {
    expect(
      sanitizeEvent({
        ...event,
        referrerDomain: "https://www.google.com/search?q=palet",
      }),
    ).toEqual({ ...event, referrerDomain: "www.google.com" });
    expect(
      sanitizeEvent({ ...event, referrer: "example.com/artikel?x=1" }),
    ).toEqual({
      ...event,
      referrerDomain: "example.com",
    });
    expect(sanitizeEvent({ ...event, referrerDomain: "bukan url" })).toEqual(
      event,
    );
  });

  it("menolak event tidak valid", () => {
    expect(sanitizeEvent(null)).toBeNull();
    expect(sanitizeEvent({ product: "x", page: "/", locale: "fr" })).toBeNull();
    expect(sanitizeEvent({ page: "/", locale: "id" })).toBeNull();
  });
});

describe("track", () => {
  it("mengirim JSON bersih dengan keepalive tanpa cookie", async () => {
    const fetchFn = vi.fn(async () => undefined);
    await track(
      { ...event, referrerDomain: "https://example.com/a?b=1" },
      { endpoint: "https://analytics.example.com/collect", fetchFn },
    );
    expect(fetchFn).toHaveBeenCalledWith(
      "https://analytics.example.com/collect",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...event, referrerDomain: "example.com" }),
        keepalive: true,
        credentials: "omit",
      },
    );
  });

  it("no-op bila Do Not Track aktif", async () => {
    vi.stubGlobal("navigator", { doNotTrack: "1" });
    const fetchFn = vi.fn(async () => undefined);
    await track(event, {
      endpoint: "https://analytics.example.com/collect",
      fetchFn,
    });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("no-op bila endpoint kosong", async () => {
    const fetchFn = vi.fn(async () => undefined);
    await track(event, { fetchFn });
    await track(event, { endpoint: "", fetchFn });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("tidak pernah melempar error", async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error("jaringan mati");
    });
    await expect(
      track(event, {
        endpoint: "https://analytics.example.com/collect",
        fetchFn,
      }),
    ).resolves.toBeUndefined();
  });
});
