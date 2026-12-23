/**
 * Misafir mesajından tarih, kişi sayısı ve çocuk yaşı çıkarır (tr, en, de, ru, ar). Dil modeli kullanmaz.
 * Emin olunamayan bir şey tahmin edilmez; eksik kalan bilgi misafire sorulur.
 */

/**
 * Küçük harf, aksansız, Latin rakamlı metin. Anahtar sözcükler de aynı işlemden geçer.
 * Kalıp yazarken dikkat: Rusça "й" → "и", Arapça "أ/إ/آ" → "ا" olur.
 */
export function normalize(text: string): string {
  return text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’`´]/g, "'")
    .replace(/[–—−]/g, "-");
}

export interface StayInfo {
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  adults?: number;
  childCount?: number;
  childAges?: number[];
}

/** Asistanın son sorusu; "2" ya da "8 ve 5" gibi yalın cevapların anlamını belirler. */
export type Asked = "dates" | "adults" | "ages" | null;

const DAY = 86_400_000;
const L = "(?<![\\p{L}\\d])"; // sözcük başı
const R = "(?![\\p{L}\\d])"; // sözcük sonu
const at = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const addDays = (iso: string, n: number) => new Date(at(iso) + n * DAY).toISOString().slice(0, 10);

const MONTHS = [
  "ocak|ocag|january|jan|januar|январ|يناير",
  "subat|february|feb|februar|феврал|فبراير",
  "mart|march|mar|marz|март|مارس",
  "nisan|april|apr|апрел|ابريل",
  "mayis|may|mai|мая|май|маи|مايو",
  "haziran|june|jun|juni|июн|يونيو",
  "temmuz|july|jul|juli|июл|يوليو",
  "agustos|august|aug|август|اغسطس",
  "eylul|september|sept|sep|сентябр|سبتمبر",
  "ekim|october|oct|oktober|okt|октябр|اكتوبر",
  "kasim|november|nov|ноябр|نوفمبر",
  "aralik|aralig|december|dec|dezember|dez|декабр|ديسمبر",
];
// Uzun yazım önce denenir ("march", "mar"dan önce); ekler ("martta", "июля") sonradan kabul edilir.
const MONTH = MONTHS.join("|").split("|").sort((a, b) => b.length - a.length).join("|");
const MONTH_SUFFIX = "(?:ta|te|da|de|tan|ten|dan|den|a|e|i|u|un|in|nin|я|ь|а|е|)";
const M = `(${MONTH})${MONTH_SUFFIX}${R}`;
const monthNo = (name: string) => MONTHS.findIndex((m) => m.split("|").includes(name)) + 1;
const D = "(\\d{1,2})(?:st|nd|rd|th|\\.)?";
const Y = "(?:[ ,.]*(20\\d{2}))?";
const TO = "\\s*(?:-|ile|to|till|until|through|bis(?: zum)?|по|до|الى|حتى|and|ve|und|и)\\s*(?:the |den |dem )?";

interface RawDate { day: number; month: number; year?: number; index: number }

/** Metindeki tarihleri sırayla bulur ve metinden siler (sonraki sayı aramaları karışmasın). */
function takeDates(text: string, today: string): { dates: string[]; rest: string } {
  const raw: RawDate[] = [];
  let rest = text;
  const take = (source: string, read: (m: RegExpMatchArray) => Array<Omit<RawDate, "index">>) => {
    rest = rest.replace(new RegExp(source, "gu"), (...args) => {
      const m = args.slice(0, args.findIndex((a) => typeof a === "number")) as unknown as RegExpMatchArray;
      const index = args.find((a) => typeof a === "number") as number;
      const found = read(m);
      if (found.some((d) => d.day < 1 || d.day > 31 || d.month < 1 || d.month > 12)) return m[0]!;
      found.forEach((d, i) => raw.push({ ...d, index: index + i / 10 }));
      return "¦".padEnd(m[0]!.length, " "); // uzunluk korunur, sıra bozulmaz
    });
  };
  const n = (s: string | undefined) => (s ? Number(s) : undefined);
  take("(20\\d{2})-(\\d{2})-(\\d{2})(?!\\d)", (m) => [{ year: n(m[1]), month: n(m[2])!, day: n(m[3])! }]);
  take("(?<!\\d)(\\d{1,2})[./](\\d{1,2})[./](20\\d{2})(?!\\d)", (m) => [{ day: n(m[1])!, month: n(m[2])!, year: n(m[3]) }]);
  take("(?<![\\d.])(\\d{1,2})[./](0[1-9]|1[0-2])(?![\\d])\\.?", (m) => [{ day: n(m[1])!, month: n(m[2])! }]);
  take(`${L}${D}${TO}${D}\\s*(?:of )?${M}${Y}`, (m) => [
    { day: n(m[1])!, month: monthNo(m[3]!), year: n(m[4]) },
    { day: n(m[2])!, month: monthNo(m[3]!), year: n(m[4]) },
  ]);
  take(`${L}${M}\\s*${D}${TO}${D}(?!\\s*(?:${MONTH}))(?!\\d)${Y}`, (m) => [
    { day: n(m[2])!, month: monthNo(m[1]!), year: n(m[4]) },
    { day: n(m[3])!, month: monthNo(m[1]!), year: n(m[4]) },
  ]);
  take(`${L}${D}\\s*(?:of )?${M}${Y}`, (m) => [{ day: n(m[1])!, month: monthNo(m[2]!), year: n(m[3]) }]);
  take(`${L}${M}\\s*${D}(?!\\d)${Y}`, (m) => [{ day: n(m[2])!, month: monthNo(m[1]!), year: n(m[3]) }]);

  raw.sort((a, b) => a.index - b.index);
  const build = (d: RawDate, year: number): string | null => {
    const iso = `${year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
    const ok = !Number.isNaN(at(iso)) && new Date(at(iso)).toISOString().slice(0, 10) === iso;
    return ok ? iso : null;
  };
  const dates: string[] = [];
  raw.forEach((d, i) => {
    const prev = dates[dates.length - 1];
    const nextYear = raw.slice(i + 1).find((x) => x.year)?.year;
    let iso: string | null;
    if (d.year) iso = build(d, d.year);
    else if (nextYear) {
      // "5 Temmuz - 8 Temmuz 2027": yıl sonda yazılmış; "31 Aralık - 2 Ocak 2027" ise bir önceki yıldır.
      const next = raw.slice(i + 1).find((x) => x.year)!;
      iso = build(d, d.month > next.month ? nextYear - 1 : nextYear);
    } else {
      // Yıl yoksa bugünden (ya da önceki tarihten) sonraki ilk gün.
      const floor = prev ?? today;
      const y = Number(floor.slice(0, 4));
      iso = build(d, y);
      if (!iso || iso < floor) iso = build(d, y + 1) ?? iso;
    }
    if (iso) dates.push(iso);
  });
  return { dates, rest };
}

const NUM_WORDS: Record<string, number> = {
  bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, one: 1, two: 2, three: 3, four: 4, five: 5, a: 1,
  ein: 1, eine: 1, einen: 1, einem: 1, zwei: 2, drei: 3, vier: 4, funf: 5,
  один: 1, одного: 1, два: 2, двух: 2, двое: 2, двоих: 2, три: 3, трое: 3, троих: 3, четыре: 4,
};
const NUM = `(\\d{1,2}|${Object.keys(NUM_WORDS).sort((a, b) => b.length - a.length).join("|")})`;
const num = (s: string) => NUM_WORDS[s] ?? Number(s);

const ADULT = "(?:yetiskin|adult|erwachsene|взросл|بالغ|البالغين)";
const PERSON = "(?:kisi|people|persons?|guests?|person|gast|gaste|человек|гост|اشخاص|شخص|ضيوف)";
const CHILD = "(?:cocuk|child|kid|kind|ребен|дет|طفل|اطفال|الاطفال)";
const NIGHT = "(?:gece|night|nacht|nachte|ноч|ليال|ليلة)";
const AGE_AFTER = "(?:yas|years?[ -]old|year[ -]old|yrs|jahre?|лет|год|سنوات|سنة)";
const AGE_BEFORE = "(?:yaslari|yas|ages?|aged|alter|возраст(?: детеи)?|العمر|اعمار(?: الاطفال)?)";
const LIST = "((?:\\d{1,2})(?:\\s*(?:,|ve|and|und|и|و|&)\\s*\\d{1,2})*)";

function count(text: string, word: string): number | undefined {
  const before = text.match(new RegExp(`${L}${NUM}\\s*-?\\s*${word}`, "u"));
  if (before) return num(before[1]!);
  const after = text.match(new RegExp(`${L}${word}\\p{L}*\\s*:?\\s*(\\d{1,2})(?!\\d)`, "u"));
  return after ? Number(after[1]) : undefined;
}

const numbers = (s: string) => (s.match(/\d{1,2}/g) ?? []).map(Number);

function relativeDates(text: string, today: string): { checkIn?: string; checkOut?: string } {
  const dow = new Date(at(today)).getUTCDay(); // 0 = pazar
  if (new RegExp("hafta ?sonu|weekend|wochenende|выходн|نهاية (?:هذا )?(?:الاسبوع|اسبوع)|عطلة (?:نهاية )?الاسبوع", "u").test(text)) {
    // Cuma-pazar. Cumartesiyse bugünden pazara, pazarsa sonraki hafta sonu.
    let friday = addDays(today, (5 - dow + 7) % 7);
    let checkIn = friday;
    if (dow === 6) { friday = addDays(today, -1); checkIn = today; }
    if (new RegExp("(?:gelecek|onumuzdeki|haftaya) |next |nachst|следующ|القادم|المقبل", "u").test(text)) {
      friday = addDays(friday, 7);
      checkIn = friday;
    }
    return { checkIn, checkOut: addDays(friday, 2) };
  }
  if (new RegExp(`${L}(?:yarin|tomorrow|morgen|завтра|غدا)`, "u").test(text)) return { checkIn: addDays(today, 1) };
  if (new RegExp(`${L}(?:bugun|bu gece|today|tonight|heute|сегодня|اليوم|الليلة)`, "u").test(text)) return { checkIn: today };
  return {};
}

export function parseStay(message: string, today: string, asked: Asked = null): StayInfo {
  const { dates, rest } = takeDates(normalize(message), today);
  const info: StayInfo = {};
  if (dates[0]) info.checkIn = dates[0];
  if (dates[1]) info.checkOut = dates[1];
  if (!dates.length) Object.assign(info, relativeDates(rest, today));

  const nights = count(rest, NIGHT);
  if (nights) info.nights = nights;

  let text = rest;
  const ages = text.match(new RegExp(`${L}${LIST}\\s*${AGE_AFTER}`, "u")) ?? text.match(new RegExp(`${L}${AGE_BEFORE}\\s*:?\\s*${LIST}(?!\\d)`, "u"));
  if (ages) {
    info.childAges = numbers(ages[1]!).filter((a) => a <= 17);
    text = text.replace(ages[0], (m) => " ".repeat(m.length));
  }
  const children = count(text, CHILD);
  if (children !== undefined) info.childCount = children;
  const adults = count(text, ADULT) ?? count(text, PERSON);
  if (adults) info.adults = adults;
  else if (new RegExp(`(?:на|для) двоих|لشخصين|شخصين|zu zweit`, "u").test(text)) info.adults = 2;

  const bare = numbers(text);
  if (asked === "adults" && info.adults === undefined && dates.length === 0) {
    const word = text.match(new RegExp(`^\\s*${NUM}${R}`, "u"));
    if (word) info.adults = num(word[1]!);
  }
  if (asked === "ages" && !info.childAges && bare.length && dates.length === 0) info.childAges = bare.filter((a) => a <= 17);
  return info;
}

/** Yeni bilgi eskisinin üzerine yazılır; tek başına gelen ikinci tarih çıkış sayılır. */
export function mergeStay(old: StayInfo, next: StayInfo): StayInfo {
  const out: StayInfo = { ...old, ...next };
  if (next.checkIn && !next.checkOut) {
    if (old.checkIn && !old.checkOut && !old.nights && !next.nights && next.checkIn > old.checkIn) {
      out.checkIn = old.checkIn;
      out.checkOut = next.checkIn;
    } else delete out.checkOut; // yeni giriş günü, eski çıkışla eşleştirilmez
  }
  if (next.checkOut) delete out.nights;
  if (next.nights && !next.checkOut) delete out.checkOut;
  if (next.childCount !== undefined && !next.childAges && next.childCount !== old.childAges?.length) delete out.childAges;
  if (next.childAges && next.childCount === undefined) out.childCount = Math.max(next.childAges.length, old.childAges ? 0 : (old.childCount ?? 0));
  if (out.checkIn && !out.checkOut && out.nights) out.checkOut = addDays(out.checkIn, out.nights);
  return out;
}
