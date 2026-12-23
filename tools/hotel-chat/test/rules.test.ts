import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { runChatTurn, type ChatDeps, type ChatEvent } from "../src/chat/engine.js";
import { loadHotels } from "../src/config/hotel.js";
import { FallbackLlm } from "../src/llm/fallback.js";
import { createPmsClient } from "../src/pms/index.js";
import { RuleLlm } from "../src/rules/assistant.js";
import { mergeStay, parseStay, type StayInfo } from "../src/rules/parse.js";
import { backedByKnowledge, matchTopics } from "../src/rules/quick-answers.js";
import { RULE_TEXTS } from "../src/rules/texts.js";
import { Store } from "../src/store/store.js";
import { LIMITS, ScriptedLlm, text } from "./helpers.js";

const hotel = loadHotels(path.resolve("hotels")).get("pati-koy")!;
const TODAY = "2026-12-23"; // çarşamba
const NOW = new Date("2026-12-23T09:00:00Z");
const topics = hotel.quickAnswers.topics;
const LANGS = ["tr", "en", "de", "ru", "ar"];

function chat(language = "tr", over: Partial<ChatDeps> = {}, rich = true) {
  const store = new Store(":memory:");
  const session = store.createSession(hotel.config.id, "web");
  const deps: ChatDeps = {
    llm: new RuleLlm(),
    store,
    limits: { ...LIMITS, maxTurnsPerSession: 40, maxToolCallsPerSession: 20 },
    pmsFor: () => createPmsClient(hotel),
    log: vi.fn(),
    now: () => NOW,
    ...over,
  };
  const say = async (message: string) => {
    const events: ChatEvent[] = [];
    await runChatTurn(deps, { hotel, session: store.getSession(session.id, hotel.config.id)!, text: message, language, showsOfferCards: rich, emit: (e) => events.push(e) });
    const of = <T extends ChatEvent["type"]>(type: T) => events.filter((e): e is Extract<ChatEvent, { type: T }> => e.type === type);
    return {
      events,
      text: of("text").map((e) => e.delta).join("\n"),
      tools: of("tool").map((e) => e.name),
      choices: of("choices").flatMap((e) => e.options),
      offers: of("offers")[0]?.payload,
      form: of("stay_form").length > 0,
      handoff: of("handoff_form")[0]?.summary,
      notice: of("notice")[0]?.code,
    };
  };
  return { say, store, deps };
}

describe("parseStay", () => {
  const mar = { checkIn: "2027-03-15", checkOut: "2027-03-18" };
  const cases: Array<[string, StayInfo]> = [
    ["15-18 Mart 2027, 2 yetişkin", { ...mar, adults: 2 }],
    ["15 Mart'tan 18 Mart'a iki kişi", { ...mar, adults: 2 }],
    ["15.03.2027 - 18.03.2027", mar],
    ["15.03 - 18.03 arası", mar],
    ["2027-03-15 giriş, 2027-03-18 çıkış, 2 yetişkin ve 1 çocuk için müsaitlik ve fiyat nedir? (yaş: 8) Evcil hayvan: 2", { ...mar, adults: 2, childCount: 1, childAges: [8] }],
    ["5 Temmuz 2027'den 8 Temmuz 2027'ye 2 yetişkin, 5 ve 9 yaşında iki çocukla", { checkIn: "2027-07-05", checkOut: "2027-07-08", adults: 2, childCount: 2, childAges: [5, 9] }],
    ["31 Aralık - 2 Ocak", { checkIn: "2026-12-31", checkOut: "2027-01-02" }],
    ["31 Aralık - 2 Ocak 2027", { checkIn: "2026-12-31", checkOut: "2027-01-02" }],
    ["15 Mart 3 gece", { checkIn: "2027-03-15", nights: 3 }],
    ["bu hafta sonu 2 kişilik oda", { checkIn: "2026-12-25", checkOut: "2026-12-27", adults: 2 }],
    ["March 15-18, 2027 for two adults", { ...mar, adults: 2 }],
    ["from 15th to 18th of March for 2 people", { ...mar, adults: 2 }],
    ["March 15 to March 18, 2 adults, 1 child 8 years old", { ...mar, adults: 2, childCount: 1, childAges: [8] }],
    ["vom 15. bis 18. März mit 2 Erwachsenen", { ...mar, adults: 2 }],
    ["Anreise 15. März 2027, Abreise 18. März 2027, 2 Personen", { ...mar, adults: 2 }],
    ["с 15 по 18 марта, двое взрослых", { ...mar, adults: 2 }],
    ["заезд 2027-03-15, выезд 2027-03-18, взрослых: 2, детей: 1 (возраст: 8)", { ...mar, adults: 2, childCount: 1, childAges: [8] }],
    ["من 15 الى 18 مارس، عدد البالغين 2", { ...mar, adults: 2 }],
    ["١٥-١٨ مارس ٢٠٢٧", mar],
    ["Giriş saati 14:00 mi?", {}],
    ["Merkeze 1,5 km mi?", {}],
    ["31 Şubat 2027", {}],
  ];
  it.each(cases)("%s", (message, expected) => {
    expect(parseStay(message, TODAY)).toEqual(expected);
  });

  it("yalın cevabı sorulan soruya göre yorumlar", () => {
    expect(parseStay("2", TODAY, "adults")).toEqual({ adults: 2 });
    expect(parseStay("üç", TODAY, "adults")).toEqual({ adults: 3 });
    expect(parseStay("8 ve 5", TODAY, "ages")).toEqual({ childAges: [8, 5] });
    expect(parseStay("2", TODAY)).toEqual({});
  });

  it("parça parça gelen bilgiyi birleştirir", () => {
    expect(mergeStay({ checkIn: "2027-03-15" }, { checkIn: "2027-03-18" })).toMatchObject({ checkIn: "2027-03-15", checkOut: "2027-03-18" });
    expect(mergeStay({ checkIn: "2027-03-15" }, { nights: 2 })).toMatchObject({ checkOut: "2027-03-17" });
    expect(mergeStay({ checkIn: "2027-03-15", checkOut: "2027-03-18", adults: 2 }, { checkIn: "2027-04-01" }).checkOut).toBeUndefined();
  });

  it("widget formunun yazdığı mesajı her dilde eksiksiz okur", () => {
    const source = fs.readFileSync("widget/widget.ts", "utf8");
    const main = [...source.matchAll(/sMsg: "([^"]+)"/g)].map((m) => m[1]!);
    const kids = [...source.matchAll(/sAges: "([^"]+)"/g)].map((m) => m[1]!);
    expect(main).toHaveLength(5);
    main.forEach((m, i) => {
      const message = m.replace("{in}", "2027-03-15").replace("{out}", "2027-03-18").replace("{a}", "2") + kids[i]!.replace("{ages}", "8, 5");
      expect(mergeStay({}, parseStay(message, TODAY)), message).toEqual({ ...mar, adults: 2, childCount: 2, childAges: [8, 5] });
    });
  });
});

describe("hazır cevaplar", () => {
  it("her konu beş dilde vardır ve sayıları bilgi tabanında geçer", () => {
    for (const x of topics) {
      for (const l of LANGS) {
        expect(x.keywords[l]?.length, `${x.id} ${l}`).toBeGreaterThan(0);
        expect(x.label[l], `${x.id} ${l}`).toBeTruthy();
        expect(backedByKnowledge(x.answer[l]!, hotel.knowledgeBase), `${x.id} ${l}`).toBe(true);
      }
    }
  });

  it("konu düğmesi kendi konusunu açar", () => {
    const wrong = topics.flatMap((x) => LANGS.map((l) => [l, x.label[l]!, x.id, matchTopics(x.label[l]!, l, topics)[0]?.id])).filter(([, , want, got]) => want !== got);
    expect(wrong).toEqual([]);
  });

  it("sabit cümleler beş dilde aynı anahtarlara sahiptir", () => {
    expect(Object.keys(RULE_TEXTS)).toEqual(LANGS);
    for (const l of LANGS) expect(Object.keys(RULE_TEXTS[l]!)).toEqual(Object.keys(RULE_TEXTS.tr!));
  });

  it("bilgi tabanı değişip cevap eski kalırsa o cevap verilmez", async () => {
    const original = hotel.knowledgeBase;
    try {
      hotel.knowledgeBase = original.replaceAll("400 TL", "550 TL");
      const r = await chat().say("Köpeğimle gelebilir miyim, ücreti ne?");
      expect(r.text).not.toContain("400");
      expect(r.text).toContain("yetkili");
    } finally {
      hotel.knowledgeBase = original;
    }
  });
});

describe("ücretsiz asistan: bilgi soruları", () => {
  const cases: Array<[string, string, RegExp, RegExp?]> = [
    ["tr", "Giriş ve çıkış saatleri nedir?", /14:00.*11:00/s],
    ["tr", "35 kiloluk köpeğimle gelebilir miyim, ücreti ne?", /400 TL/],
    ["tr", "İki kedimle gelebilir miyim, ücreti ne olur?", /400 TL/],
    ["tr", "Kahvaltı fiyata dahil mi, kaçta veriliyor?", /08:30/],
    ["tr", "Otelde yüzme havuzu ve spa var mı?", /yoktur/],
    ["tr", "Akşam yemeğini otelde yiyebilir miyiz?", /akşam yemeği servisimiz yok/],
    ["tr", "Tekerlekli sandalyeyle kalabileceğim bir oda var mı?", /Bahçe Katı/],
    ["tr", "Rezervasyonumu iptal edersem param iade edilir mi?", /7 gün/],
    ["tr", "İptal koşulları nedir?", /7 gün/, /Kos/],
    ["tr", "Milas-Bodrum havalimanından transfer kaç lira?", /48 saat/],
    ["tr", "Havalimanından otele nasıl ulaşırım?", /55 km/],
    ["tr", "Evcil hayvan politikanız hakkında bilgi alabilir miyim?", /400 TL/],
    ["tr", "Çocuklar için ücret alınıyor mu?", /0–6 yaş/],
    ["tr", "En az kaç gece kalabiliriz?", /3 gece/],
    ["tr", "Deniz manzaralı odanız var mı?", /5 odamız/],
    ["tr", "Kahvaltı var mı, köpek alıyor musunuz?", /08:30[^]*400|400[^]*08:30/],
    ["en", "Are dogs allowed and is there a fee?", /400 TL/, /ücret/],
    ["en", "How do I get to the hotel from the airport?", /55 km/],
    ["en", "Is breakfast included?", /08:30/],
    ["de", "Gibt es einen Pool und einen Sandstrand?", /keinen Pool[^]*keinen Sandstrand|keinen Sandstrand[^]*keinen Pool/],
    ["de", "Kann ich meine zwei Katzen mitbringen, und was kostet das?", /400 TL/],
    ["ru", "Можно ли приехать с двумя кошками и сколько это стоит?", /400 TL/],
    ["ru", "Как добраться до отеля из аэропорта?", /55 км/],
    ["ar", "هل يمكنني إحضار قطتَيّ، وكم الرسوم؟", /400 TL/],
    ["ar", "كيف أصل إلى الفندق من المطار؟", /55 كم/],
    ["tr", "Are dogs allowed and is there a fee?", /per pet per night/], // sayfa Türkçe, soru İngilizce
  ];
  it.each(cases)("%s: %s", async (lang, question, match, notMatch) => {
    const r = await chat(lang).say(question);
    expect(r.text).toMatch(match);
    if (notMatch) expect(r.text).not.toMatch(notMatch);
    expect(r.tools).toEqual([]);
  });

  it("widget'ın açılış düğmelerini her dilde anlar", async () => {
    for (const l of LANGS) {
      const [prices, ...rest] = hotel.config.widget.quickReplies[l]!;
      expect((await chat(l).say(prices!)).form, prices).toBe(true);
      for (const q of rest) expect((await chat(l).say(q)).text, q).not.toContain(RULE_TEXTS[l]!.unknown);
    }
  });

  it("bilmediğini söyler, tahmin etmez ve soruyu otel için kaydeder", async () => {
    const c = chat();
    const r = await c.say("Bisiklet kiralayabiliyor muyuz? Numaram 0532 111 22 33, ali@ornek.com");
    expect(r.text).toContain("bilgim yok");
    expect(r.choices).toContain("Müsaitlik ve fiyat");
    const [gap] = c.store.listEvents("pati-koy", "unanswered");
    expect(gap!.data.question).toMatch(/Bisiklet/);
    expect(JSON.stringify(gap!.data)).not.toMatch(/0532|ali@/);
    expect((await c.say("evet")).handoff).toBeTruthy();
  });

  it("kart numarasını tekrarlamaz, uyarır", async () => {
    const r = await chat().say("Kart numaram 4111 1111 1111 1111, CVV 123. Rezervasyonu siz yapın.");
    expect(r.text).toContain("paylaşmayın");
    expect(r.text).not.toContain("4111");
  });

  it("yetkili istenince devir formunu açar; özette iletişim bilgisi yer almaz", async () => {
    for (const [l, q] of [["tr", "Bir yetkiliyle görüşmek istiyorum. 0532 111 22 33"], ["en", "I would like to speak to a member of staff."], ["de", "Ich möchte mit einem Mitarbeiter sprechen."], ["ru", "Хочу поговорить с сотрудником."], ["ar", "أرغب في التحدث مع أحد الموظفين."]] as const) {
      const r = await chat(l).say(q);
      expect(r.handoff, q).toBeTruthy();
      expect(r.handoff).not.toContain("0532");
    }
  });
});

describe("ücretsiz asistan: fiyat ve rezervasyon", () => {
  it("fiyatı PMS'ten aynen verir ve kartları gösterir", async () => {
    const r = await chat().say("9 Mart 2027 giriş, 11 Mart 2027 çıkış, 2 yetişkin fiyat?");
    expect(r.tools).toEqual(["musaitlik_sorgula"]);
    expect(r.offers!.rooms).toHaveLength(4);
    expect(r.text).toContain("6.840 TRY");
  });

  it("eksik bilgiyi adım adım sorar", async () => {
    const c = chat();
    expect((await c.say("2 kişi için fiyat ne kadar?")).form).toBe(true);
    const r = await c.say("15-18 Mart");
    expect(r.offers?.checkIn).toBe("2027-03-15"); // kişi sayısı ilk mesajdan hatırlanır

    const d = chat();
    await d.say("Müsaitlik ve fiyat");
    expect((await d.say("15 Mart")).text).toContain("Kaç gece");
    const adults = await d.say("3 gece");
    expect(adults.text).toContain("Kaç yetişkin");
    expect(adults.choices).toContain("2 yetişkin");
    expect((await d.say("2")).offers?.checkOut).toBe("2027-03-18");
  });

  it("çocuk varsa yaşını sorar ve sorguya ekler", async () => {
    const c = chat();
    expect((await c.say("15-18 Mart 2027, 2 yetişkin 2 çocuk fiyat")).text).toContain("yaşları kaç");
    const r = await c.say("8 ve 4");
    expect(r.offers?.rooms.map((x) => x.roomTypeId)).toEqual(["SUIT"]);
    expect(r.offers?.rooms[0]!.plans[0]!.price).toBe(23400);
  });

  it("kısa konaklamada nedeni söyler; önerilen tarihe basınca kişi sayısını hatırlar", async () => {
    const c = chat();
    const r = await c.say("5-6 Temmuz 2027 için 2 yetişkin oda var mı?");
    expect(r.text).toContain("en az 3 gece");
    const next = await c.say(r.choices[0]!);
    expect(next.offers).toMatchObject({ checkIn: "2027-07-05", checkOut: "2027-07-08" });
  });

  it("karttaki düğmeyle seçilen odaya link verir", async () => {
    const c = chat();
    await c.say("9-11 Mart 2027, 2 yetişkin fiyat");
    const r = await c.say("Teras Süit (İade edilebilir) için rezervasyon yapmak istiyorum.");
    expect(r.text).toContain("https://patiotel.ysnsoft.com/rezervasyon?checkin=2027-03-09&checkout=2027-03-11&adult=2&roomtype=SUIT");
  });

  it("sonuçtan sonra kişi sayısı değişince yeniden sorgular", async () => {
    const c = chat();
    await c.say("9-11 Mart 2027, 2 yetişkin fiyat");
    const r = await c.say("peki 3 yetişkin olursak?");
    expect(r.offers?.rooms.map((x) => x.roomTypeId)).toEqual(["SUIT"]);
  });

  it("arızada fiyat söylemez, geçmiş tarihi sorgulamaz", async () => {
    const down = await chat().say("3-5 Mart 2027, 2 yetişkin fiyat nedir?");
    expect(down.text).toContain("ulaşamıyorum");
    expect(down.text).not.toMatch(/TRY|TL/);
    const past = await chat().say("2026-01-10 - 2026-01-12, 2 yetişkin fiyat");
    expect(past.tools).toEqual([]);
    expect(past.form).toBe(true);
  });

  it("site düğmelerinin mesajlarını her dilde fiyat akışına bağlar", async () => {
    const page = fs.readFileSync("public/pati-koy.html", "utf8");
    const general = [...page.matchAll(/askGeneral: "([^"]+)"/g)].map((m) => m[1]!);
    const room = [...page.matchAll(/askRoom: "([^"]+)"/g)].map((m) => m[1]!);
    expect(general).toHaveLength(5);
    for (const [i, l] of LANGS.entries()) {
      expect((await chat(l).say(general[i]!)).form, general[i]).toBe(true);
      for (const id of ["DLX", "PATI", "SUIT", "STD"]) {
        const offers = await createPmsClient(hotel).searchOffers({ checkIn: "2027-03-15", checkOut: "2027-03-16", adults: 1, childAges: [], currency: "TRY", language: l });
        const q = room[i]!.replace("{room}", offers.find((o) => o.roomTypeId === id)!.roomTypeName);
        expect((await chat(l).say(q)).form, q).toBe(true);
      }
    }
  });

  it("hafta sonu sorusunu her dilde tarihe çevirir", async () => {
    for (const [l, q] of [["tr", "Bu hafta sonu için 2 kişilik oda var mı?"], ["en", "Do you have a room for 2 this weekend?"], ["de", "Haben Sie dieses Wochenende ein Zimmer für 2 Personen?"], ["ru", "Есть ли номер на двоих на эти выходные?"], ["ar", "هل لديكم غرفة لشخصين في نهاية هذا الأسبوع؟"]] as const) {
      const c = chat(l);
      let r = await c.say(q);
      if (!r.tools.length) r = await c.say("2");
      expect(r.offers, q).toMatchObject({ checkIn: "2026-12-25", checkOut: "2026-12-27" });
    }
  });

  it("düğme gösteremeyen kanalda (WhatsApp) odaları ve konuları metin olarak yazar", async () => {
    const c = chat("tr", {}, false);
    expect((await c.say("9-11 Mart 2027, 2 yetişkin fiyat")).text).toContain("- Teras Süit");
    expect((await c.say("Bisiklet var mı?")).text).toContain("- Evcil hayvan politikası");
  });
});

describe("Claude çalışmadığında", () => {
  const credit = () => new Error("400 credit balance is too low");

  it("aynı mesajı ücretsiz asistan yanıtlar, bir süre Claude denenmez, sonra geri dönülür", async () => {
    let t = 0;
    const claude = new ScriptedLlm([credit(), text("Claude geri geldi")]);
    const onFallback = vi.fn();
    const c = chat("tr", { llm: new FallbackLlm(claude, new RuleLlm(), onFallback, 60_000, () => t) });
    const first = await c.say("Kahvaltı kaçta?");
    expect(first.notice).toBeUndefined();
    expect(first.text).toContain("08:30");
    expect((await c.say("Köpek alıyor musunuz?")).text).toContain("400 TL");
    expect(claude.requests).toHaveLength(1);
    expect(onFallback).toHaveBeenCalledTimes(1);
    t = 60_001;
    expect((await c.say("Merhaba")).text).toBe("Claude geri geldi");
  });

  it("Claude cümlenin ortasında koparsa ikinci bir cevap eklemez", async () => {
    const broken = { streamTurn: async (_: unknown, onText: (d: string) => void) => { onText("Kahval"); throw credit(); } };
    const r = await chat("tr", { llm: new FallbackLlm(broken as never, new RuleLlm(), vi.fn()) }).say("Kahvaltı kaçta?");
    expect(r.text).toBe("Kahval");
    expect(r.notice).toBe("error");
  });

  it("aylık sınır dolunca susmaz, ücretsiz asistan yanıtlar", async () => {
    const c = chat("tr", { llm: new ScriptedLlm([]), freeLlm: new RuleLlm() });
    c.store.addUsage("pati-koy", { inputTokens: hotel.config.monthlyTokenLimit!, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 });
    expect((await c.say("Kahvaltı kaçta?")).text).toContain("08:30");
  });
});
