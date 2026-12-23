import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "../src/app.js";
import { loadHotels } from "../src/config/hotel.js";
import { RateLimiter } from "../src/guard/rate-limit.js";
import { createPmsClient } from "../src/pms/index.js";
import { Store } from "../src/store/store.js";
import { LIMITS, ScriptedLlm, testHotel } from "./helpers.js";

const patiKoy = loadHotels(path.resolve("hotels")).get("pati-koy")!;
const strict = testHotel();
const alert = vi.fn();
let store: Store;

beforeEach(() => {
  store = new Store(":memory:");
  alert.mockClear();
});
afterEach(() => store.close());

function app(limits = LIMITS) {
  return buildApp({
    deps: {
      hotels: new Map([[patiKoy.config.id, patiKoy], [strict.config.id, strict]]),
      store,
      limiter: new RateLimiter(),
      limits,
      llm: new ScriptedLlm([]), // dil modeline istek giderse test düşer
      mailer: { send: async () => {} },
      pmsFor: () => createPmsClient(patiKoy),
      log: vi.fn(),
      alert,
      now: () => new Date("2026-12-23T09:00:00Z"),
    },
    publicDir: path.resolve("public"),
    trustProxy: false,
  });
}

const search = (payload: Record<string, unknown>, a = app(), headers: Record<string, string> = {}) =>
  a.inject({ method: "POST", url: "/api/availability", headers, payload: { hotelId: "pati-koy", adults: 2, childAges: [], ...payload } });

describe("POST /api/availability", () => {
  it("odaları, planları ve ön doldurulmuş rezervasyon linkini döner", async () => {
    const res = await search({ checkIn: "2027-03-15", checkOut: "2027-03-17", language: "en" });
    expect(res.statusCode).toBe(200);
    const d = res.json();
    expect(d).toMatchObject({ available: true, nights: 2, priceBasis: "total_stay", minStayNights: null, alternatives: [] });
    expect(d.rooms.map((r: { roomTypeId: string }) => r.roomTypeId)).toEqual(["STD", "DLX", "PATI", "SUIT"]);
    expect(d.rooms[0].roomTypeName).toBe("Sea View Standard Room");
    expect(d.rooms[0].plans).toMatchObject([
      { price: 7600, discountedPrice: null, refundable: true },
      { price: 7600, discountedPrice: 6840, refundable: false },
    ]);
    const url = new URL(d.rooms[0].bookingUrl);
    expect(url.pathname).toBe("/rezervasyon");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ checkin: "2027-03-15", checkout: "2027-03-17", adult: "2", roomtype: "STD", lang: "en" });
  });

  it("çocuk yaşını fiyata yansıtır", async () => {
    const price = async (age: number) => {
      const d = (await search({ checkIn: "2027-03-15", checkOut: "2027-03-16", childAges: [age] })).json();
      return d.rooms.find((r: { roomTypeId: string }) => r.roomTypeId === "DLX").plans[0].price;
    };
    expect(await price(3)).toBe(4600);
    expect(await price(8)).toBe(5200);
  });

  it("asgari konaklamanın altında nedeni ve uzatılmış alternatifleri bildirir", async () => {
    const d = (await search({ checkIn: "2027-06-21", checkOut: "2027-06-22" })).json();
    expect(d).toMatchObject({ available: false, rooms: [], minStayNights: 3 });
    expect(d.alternatives[0]).toMatchObject({ checkIn: "2027-06-21", checkOut: "2027-06-24", nights: 3 });
  });

  it("dolu tarihte yakın alternatif önerir, asgari konaklama nedeni göstermez", async () => {
    const d = (await search({ checkIn: "2026-12-30", checkOut: "2027-01-01" })).json();
    expect(d).toMatchObject({ available: false, minStayNights: null });
    for (const a of d.alternatives) expect(a.nights).toBe(2);
    expect(d.alternatives.length).toBeGreaterThan(0);
  });

  it("önerilen her alternatif gerçekten müsaittir ve fiyatı tutar", async () => {
    for (const [checkIn, checkOut] of [["2026-12-30", "2027-01-01"], ["2027-06-21", "2027-06-22"], ["2027-06-14", "2027-06-15"]]) {
      for (const a of (await search({ checkIn, checkOut })).json().alternatives) {
        const d = (await search({ checkIn: a.checkIn, checkOut: a.checkOut })).json();
        expect(d.available).toBe(true);
        const prices = d.rooms.flatMap((r: { plans: Array<{ price: number; discountedPrice: number | null }> }) => r.plans.map((p) => p.discountedPrice ?? p.price));
        expect(Math.min(...prices)).toBe(a.fromPrice);
      }
    }
  });

  it("geçersiz tarih ve gövdeyi reddeder", async () => {
    expect((await search({ checkIn: "2026-12-22", checkOut: "2026-12-24" })).json()).toEqual({ error: "invalid_dates" });
    expect((await search({ checkIn: "2027-03-15", checkOut: "2027-03-15" })).statusCode).toBe(400);
    expect((await search({ checkIn: "2027-03-15", checkOut: "2027-03-16", adults: 0 })).statusCode).toBe(400);
  });

  it("PMS arızasında 502 döner ve işletmeyi uyarır", async () => {
    const res = await search({ checkIn: "2027-03-03", checkOut: "2027-03-05" });
    expect(res.statusCode).toBe(502);
    expect(res.json()).toEqual({ error: "pms_unavailable" });
    expect(alert).toHaveBeenCalledWith("pms_error", "pati-koy", expect.any(String));
  });

  it("köken listesini ve IP sınırını uygular", async () => {
    const stay = { checkIn: "2027-03-15", checkOut: "2027-03-16" };
    expect((await search({ ...stay, hotelId: strict.config.id }, app(), { origin: "https://baska.example" })).statusCode).toBe(403);
    const limited = app({ ...LIMITS, ipPerMinute: 1 });
    expect((await search(stay, limited)).statusCode).toBe(200);
    expect((await search(stay, limited)).statusCode).toBe(429);
  });

  it("sorguyu panel istatistiğine yazar", async () => {
    await search({ checkIn: "2027-03-15", checkOut: "2027-03-16" });
    expect(store.listEvents("pati-koy", "availability_query")[0]!.data).toMatchObject({ source: "site", available: true });
  });
});

describe("örnek site dosyaları", () => {
  it("rezervasyon sayfası ve ortak betik sunulur", async () => {
    const a = app();
    for (const url of ["/", "/stay.js", "/rezervasyon?lang=en"]) expect((await a.inject(url)).statusCode).toBe(200);
  });

  it("beş dilde aynı metin anahtarları vardır ve evcil hayvan ücreti bilgi tabanıyla aynıdır", () => {
    const window: { PatiStay?: { PET_FEE: number; TEXT: Record<string, Record<string, unknown>> } } = {};
    new Function("window", fs.readFileSync("public/stay.js", "utf8"))(window);
    const { PET_FEE, TEXT } = window.PatiStay!;
    expect(Object.keys(TEXT).sort()).toEqual([...patiKoy.config.languages].sort());
    for (const lang of Object.keys(TEXT)) expect(Object.keys(TEXT[lang]!)).toEqual(Object.keys(TEXT.tr!));
    expect(patiKoy.knowledgeBase).toContain(`hayvan başına gecelik ${PET_FEE} TL`);
  });
});
