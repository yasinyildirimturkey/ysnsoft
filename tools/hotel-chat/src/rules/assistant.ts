import type { ChatMessage, ContentBlock, GuestContext, Llm, LlmRequest, LlmTurn, LlmUi } from "../llm/types.js";
import { validateStay } from "../tools/dates.js";
import { mergeStay, normalize, parseStay, type Asked, type StayInfo } from "./parse.js";
import { backedByKnowledge, matchTopics, type Topic } from "./quick-answers.js";
import { RULE_TEXTS, type RuleTexts } from "./texts.js";

/**
 * Ücretsiz asistan: dil modeli kullanmaz, dışarıya istek atmaz. Claude ile aynı araçları çağırır, bu
 * yüzden fiyat yine yalnızca PMS'ten gelir; oda kartları, link ve ekibe devir de aynı çalışır.
 * Durum tutmaz: konuşmanın neresinde olduğunu geçmişten çıkarır, Claude ile dönüşümlü çalışabilir.
 */
export class RuleLlm implements Llm {
  async streamTurn(request: LlmRequest, onText: (delta: string) => void): Promise<LlmTurn> {
    const reply = new Conversation(request).reply();
    if (reply.text) onText(reply.text);
    const content: ContentBlock[] = [];
    if (reply.text) content.push({ type: "text", text: reply.text, citations: null } as ContentBlock);
    if (reply.tool) {
      const id = `toolu_rule_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      content.push({ type: "tool_use", id, name: reply.tool.name, input: reply.tool.input } as ContentBlock);
    }
    return { content, stopReason: reply.tool ? "tool_use" : "end_turn", ui: reply.ui };
  }
}

interface Reply {
  text?: string;
  tool?: { name: string; input: Record<string, unknown> };
  ui?: LlmUi;
}
interface StayInput { giris_tarihi: string; cikis_tarihi: string; yetiskin_sayisi: number; cocuk_yaslari?: number[] }
interface OfferRow { roomTypeId: string; roomTypeName: string; rateType: string | null; price: number; discountedPrice: number | null; currency: string }

const has = (text: string, pattern: string) => new RegExp(pattern, "u").test(text);
const B = "(?<![\\p{L}\\d])";
const HUMAN = `${B}(?:yetkili|insan|temsilci|gorevli|resepsiyonla|resepsiyona bagla|human|agent|staff|real person|representative|mitarbeiter|mensch|оператор|сотрудник|администратор|живои человек|менеджер)|موظف|شخص حقيقي`;
/** Müsaitlik sözcüğü tek başına fiyat akışını başlatır; fiyat sözcüğü ancak başka bir konu yoksa. */
const AVAILABILITY = `${B}(?:musait|bos oda|yer var mi|availab|vacanc|verfugbar|freies zimmer|zimmer frei|наличи|свободн)|توفر|متاح`;
const PRICE = `${B}(?:fiyat|ucret|kac para|kac lira|kac tl|ne kadar|price|rate|cost|how much|preis|kosten|kostet|wie viel|цен|стоимост|стоит|сколько)|سعر|اسعار|كم يكلف|التكلفة`;
const BOOK = `${B}(?:rezerv|book|buch|reserv|брон|заброн)|حجز|احجز`;
const YES = `^\\s*(?:evet|olur|tamam|lutfen|yes|yes please|ok|okay|sure|ja|gern|да|хорошо|نعم|حسنا)[\\s.!]*$`;
const HELLO = `^\\s*(?:merhaba|selam|iyi (?:gunler|aksamlar)|gunaydin|hello|hi|hey|good (?:morning|evening|afternoon)|hallo|guten (?:tag|morgen|abend)|здравствуите|привет|добрыи (?:день|вечер)|مرحبا|السلام عليكم|اهلا)[\\s.!,]*$`;
const THANKS = `^\\s*(?:cok )?(?:tesekkur|sagol|sag ol|thank|thanks|danke|vielen dank|спасибо|شكرا)`;

const fill = (s: string, map: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(map[k] ?? ""));
/** Kart numarası, telefon ve e-posta; otele giden kayıtlarda yer almaz. */
const redact = (s: string) => s.replace(/\S+@\S+/g, "[e-posta]").replace(/\+?\d(?:[\s().-]?\d){7,}/g, "[numara]");
const plain = (m: ChatMessage): string =>
  typeof m.content === "string" ? m.content : (m.content ?? []).map((b) => (b.type === "text" ? b.text : "")).join("\n").trim();

const HINTS: Record<string, RegExp> = {
  tr: /[ğşıç]|(?<!\p{L})(?:var|mi|mı|için|nedir|ne|kaç|istiyorum|bir|ve|bu|nasıl|yetişkin|gece)(?!\p{L})/giu,
  en: /(?<!\p{L})(?:the|is|are|do|does|you|for|have|what|can|and|there|i|my|how|we|to|from|adults?|nights?)(?!\p{L})/giu,
  de: /(?<!\p{L})(?:ist|gibt|es|der|die|das|und|wie|haben|für|ich|kann|wir|mit|nächte|erwachsene|zimmer|ein|einen|im)(?!\p{L})/giu,
};

/** Misafirin yazdığı dil; belirgin değilse sayfanın dili. */
export function guessLanguage(message: string, fallback: string): string {
  if (/\p{Script=Arabic}/u.test(message)) return "ar";
  if (/\p{Script=Cyrillic}/u.test(message)) return "ru";
  const score = (l: string) => message.match(HINTS[l] ?? /$^/)?.length ?? 0;
  const [best, points] = Object.keys(HINTS).map((l) => [l, score(l)] as const).sort((a, b) => b[1] - a[1])[0]!;
  // Tek bir ortak sözcük dili değiştirmeye yetmez.
  return points >= 2 && points > score(fallback) ? best : fallback;
}

class Conversation {
  private readonly guest: GuestContext;
  private readonly past: ChatMessage[];
  /** Bu turdaki misafir mesajı. */
  private readonly text: string;
  private readonly norm: string;
  private readonly lang: string;
  private readonly t: RuleTexts;
  /** Sorulabilecek konular; menüde ve cevapta yalnızca `usable` olanlar kullanılır. */
  private readonly topics: Topic[];
  private readonly usable: Topic[];

  constructor(private readonly request: LlmRequest) {
    if (!request.guest) throw new Error("RuleLlm: konuşma bağlamı verilmedi");
    this.guest = request.guest;
    const all = request.messages;
    let i = all.length - 1;
    while (i > 0 && !(all[i]!.role === "user" && plain(all[i]!))) i--;
    this.past = all.slice(0, i);
    this.text = plain(all[i]!);
    this.norm = normalize(this.text);
    const { hotel } = this.guest;
    const page = RULE_TEXTS[this.guest.language] ? this.guest.language : hotel.config.defaultLanguage;
    this.lang = guessLanguage(this.text, RULE_TEXTS[page] ? page : "en");
    this.t = RULE_TEXTS[this.lang]!;
    this.topics = hotel.quickAnswers.topics;
    // Sayıları güncel bilgi tabanında bulunmayan ya da bu dilde yazılmamış cevaplar kullanılmaz.
    this.usable = this.topics.filter((x) => {
      const a = x.answer[this.lang];
      return a !== undefined && backedByKnowledge(a, hotel.knowledgeBase);
    });
  }

  reply(): Reply {
    const last = this.request.messages[this.request.messages.length - 1]!;
    if (last.content && typeof last.content !== "string") {
      const result = last.content.find((b) => b.type === "tool_result");
      if (result?.type === "tool_result") return this.afterTool(result.tool_use_id, result.content, result.is_error === true);
    }
    return this.firstReply();
  }

  // --- Misafir mesajı -------------------------------------------------------------------

  private firstReply(): Reply {
    const { t, norm } = this;
    // Tarihler çıkarılınca 13-19 hanelik bir dizi kalıyorsa kart numarasıdır.
    if (/(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)/.test(norm.replace(/20\d{2}-\d{2}-\d{2}/g, "x"))) return { text: t.card, ui: { choices: [t.prices, t.human] } };

    const before = this.lastAssistantText();
    const offeredHuman = Object.values(RULE_TEXTS).some((x) => before.endsWith(x.unknown) || before.endsWith(x.down));
    if (has(norm, HUMAN) || (offeredHuman && has(norm, YES))) return this.handoff();

    const topics = this.findTopics();
    const strong = topics.filter((x) => !x.weak);
    const asked = this.asked(before);
    const now = parseStay(this.text, this.guest.today, asked);
    const lastStay = this.lastStay();

    if (has(norm, BOOK) && lastStay && !now.checkIn) {
      const room = lastStay.offers.find((o) => norm.includes(normalize(o.roomTypeName)));
      // "İptal/iade" geçse bile oda adı varsa karttaki "Rezerve et" düğmesidir.
      if (room || strong.length === 0) {
        return { tool: { name: "rezervasyon_linki_uret", input: { ...lastStay.input, cocuk_yaslari: lastStay.input.cocuk_yaslari ?? [], ...(room ? { oda_tipi_id: room.roomTypeId } : {}) } } };
      }
    }

    const party = now.adults !== undefined || now.childCount !== undefined || now.childAges !== undefined;
    const answersQuestion = asked !== null && (now.checkIn !== undefined || now.nights !== undefined || party);
    const wantsPrice = has(norm, AVAILABILITY) || ((has(norm, PRICE) || has(norm, BOOK)) && (strong.length === 0 || party));
    const changesParty = lastStay !== null && party && strong.length === 0;
    const givesDates = now.checkIn !== undefined && (now.checkOut !== undefined || strong.length === 0);
    if (answersQuestion || wantsPrice || changesParty || givesDates) return this.availability(now, changesParty && !now.checkIn ? lastStay!.input : null);

    const answerable = topics.filter((x) => this.usable.includes(x));
    if (answerable.length) return this.answer(answerable.slice(0, 2));
    if (has(norm, HELLO)) return { text: t.greeting, ui: { choices: this.menu() } };
    if (has(norm, THANKS)) return { text: t.thanks };
    return { tool: { name: "bilgi_eksigi_kaydet", input: { soru: redact(this.text).slice(0, 280).padEnd(3, ".") } } };
  }

  private findTopics(): Topic[] {
    const own = matchTopics(this.text, this.lang, this.topics);
    if (own.length) return own;
    for (const lang of Object.keys(RULE_TEXTS)) {
      const other = lang === this.lang ? [] : matchTopics(this.text, lang, this.topics);
      if (other.length) return other;
    }
    return [];
  }

  private answer(topics: Topic[]): Reply {
    const shown = new Set(topics.map((x) => x.id));
    return { text: topics.map((x) => x.answer[this.lang]!).join("\n\n"), ui: { choices: this.menu().filter((c) => !topics.some((x) => x.label[this.lang] === c)).slice(0, shown.size > 1 ? 3 : 4) } };
  }

  private handoff(): Reply {
    const stay = this.lastStay()?.input;
    const questions = this.past.filter((m) => m.role === "user").map(plain).filter(Boolean).slice(-2);
    const summary = [
      "Misafir otel ekibiyle görüşmek istiyor.",
      stay ? `Son baktığı konaklama: ${stay.giris_tarihi} – ${stay.cikis_tarihi}, ${stay.yetiskin_sayisi} yetişkin${stay.cocuk_yaslari?.length ? `, çocuk yaşları ${stay.cocuk_yaslari.join(", ")}` : ""}.` : "",
      `Mesajları: ${[...questions, this.text].map((q) => `"${redact(q).slice(0, 120)}"`).join(" / ")}`,
    ];
    return { tool: { name: "insana_devret", input: { talep_ozeti: summary.filter(Boolean).join(" ").slice(0, 600) } } };
  }

  private availability(now: StayInfo, base: StayInput | null): Reply {
    const { t, guest } = this;
    const from: StayInfo = base
      ? { checkIn: base.giris_tarihi, checkOut: base.cikis_tarihi, adults: base.yetiskin_sayisi, childAges: base.cocuk_yaslari ?? [], childCount: base.cocuk_yaslari?.length ?? 0 }
      : this.collected();
    const stay = mergeStay(from, now);
    const form: LlmUi = { stayForm: true };
    if (!stay.checkIn) return { text: t.askDates, ui: form };
    if (!stay.checkOut) return { text: t.askCheckout, ui: form };
    if (validateStay(stay.checkIn, stay.checkOut, guest.today)) return { text: `${t.badDates} ${t.askDates}`, ui: form };
    if (!stay.adults) return { text: t.askAdults, ui: { choices: t.people } };
    const ages = stay.childAges ?? [];
    if ((stay.childCount ?? 0) > ages.length) return { text: t.askAges };
    if (stay.adults > 10 || ages.length > 6) return this.handoff();
    return {
      tool: {
        name: "musaitlik_sorgula",
        input: { giris_tarihi: stay.checkIn, cikis_tarihi: stay.checkOut, yetiskin_sayisi: stay.adults, cocuk_yaslari: ages },
      },
    };
  }

  // --- Araç sonucu ----------------------------------------------------------------------

  private afterTool(id: string, content: unknown, isError: boolean): Reply {
    const { t } = this;
    const name = this.toolUses(this.request.messages).find((u) => u.id === id)?.name;
    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(String(content)) as Record<string, unknown>;
    } catch {
      isError = true;
    }
    if (name === "bilgi_eksigi_kaydet") {
      const menu = this.menu();
      // Düğme gösteremeyen kanalda (WhatsApp) konular metin olarak yazılır.
      const list = this.guest.rich ? "" : `${t.topicsAre}\n${menu.map((m) => `- ${m}`).join("\n")}\n\n`;
      return { text: list + t.unknown, ui: { choices: [...menu, t.human] } };
    }
    if (isError) return { text: t.down, ui: { choices: [t.human] } };
    if (name === "rezervasyon_linki_uret") return { text: `${t.link}\n${String(data.url)}` };
    if (name === "insana_devret") return { text: this.guest.teamAway ? `${t.handoff} ${t.handoffAway}` : t.handoff };
    return this.describeOffers(data);
  }

  private describeOffers(data: Record<string, unknown>): Reply {
    const { t } = this;
    const dates = this.dates(String(data.checkIn), String(data.checkOut));
    // Aynı mesajda sorulan başka konular (ör. evcil hayvan) düğme olarak hatırlatılır.
    const also = matchTopics(this.text, this.lang, this.topics).filter((x) => !x.weak && this.usable.includes(x)).slice(0, 2).map((x) => x.label[this.lang]!);
    const offers = (data.offers ?? []) as OfferRow[];
    if (offers.length === 0) {
      const alternatives = (data.alternatives ?? []) as Array<{ checkIn: string; checkOut: string; fromPrice: number; currency: string }>;
      const lines = [fill(t.none, { dates })];
      if (data.minStayNights) lines.push(fill(t.minStay, { n: Number(data.minStayNights) }));
      if (alternatives.length === 0) return { text: [...lines, t.noAlternatives].join(" "), ui: { stayForm: true } };
      const list = alternatives.map((a) => `- ${this.dates(a.checkIn, a.checkOut)}: ${fill(t.from, { price: this.money(a.fromPrice, a.currency) })}`);
      return {
        text: `${lines.join(" ")} ${t.alternatives}\n${list.join("\n")}`,
        // Yalnızca tarihler yazılır; kişi sayısı aynı konaklamadan devralınır.
        ui: { choices: [...alternatives.map((a) => `${a.checkIn} – ${a.checkOut}`), ...also] },
      };
    }
    const amount = (o: OfferRow) => o.discountedPrice ?? o.price;
    const low = offers.reduce((a, b) => (amount(b) < amount(a) ? b : a));
    const basis = this.guest.hotel.config.priceBasis;
    const text = [
      fill(t.found, { dates, n: new Set(offers.map((o) => o.roomTypeId)).size, price: this.money(amount(low), low.currency), room: low.roomTypeName, plan: low.rateType ?? "—" }),
      basis === "total_stay" ? t.total : basis === "per_night" ? t.perNight : "",
      this.guest.rich ? t.seeCards : `\n${offers.map((o) => `- ${o.roomTypeName}${o.rateType ? ` (${o.rateType})` : ""}: ${this.money(amount(o), o.currency)}`).join("\n")}`,
    ];
    return { text: text.filter(Boolean).join(" "), ui: also.length ? { choices: also } : undefined };
  }

  // --- Geçmiş ---------------------------------------------------------------------------

  private toolUses(messages: ChatMessage[]) {
    return messages.flatMap((m) => (m.role === "assistant" && typeof m.content !== "string" ? m.content : [])).flatMap((b) =>
      b.type === "tool_use" ? [{ id: b.id, name: b.name, input: b.input as unknown }] : [],
    );
  }

  private lastAssistantText(): string {
    for (let i = this.past.length - 1; i >= 0; i--) {
      if (this.past[i]!.role === "assistant" && plain(this.past[i]!)) return plain(this.past[i]!);
    }
    return "";
  }

  private asked(assistantText: string): Asked {
    for (const x of Object.values(RULE_TEXTS)) {
      if (assistantText.endsWith(x.askDates) || assistantText.endsWith(x.askCheckout)) return "dates";
      if (assistantText.endsWith(x.askAdults)) return "adults";
      if (assistantText.endsWith(x.askAges)) return "ages";
    }
    return null;
  }

  /** Son müsaitlik sorgusu ve (varsa) dönen teklifler. */
  private lastStay(): { input: StayInput; offers: OfferRow[] } | null {
    const use = this.toolUses(this.past).filter((u) => u.name === "musaitlik_sorgula").pop();
    if (!use) return null;
    let offers: OfferRow[] = [];
    for (const m of this.past) {
      if (!m.content || typeof m.content === "string") continue;
      for (const b of m.content) {
        if (b.type !== "tool_result" || b.tool_use_id !== use.id) continue;
        try {
          offers = ((JSON.parse(String(b.content)) as { offers?: OfferRow[] }).offers ?? []);
        } catch {
          /* okunamayan sonuç: oda adı eşleştirilemez, link odasız üretilir */
        }
      }
    }
    return { input: use.input as StayInput, offers };
  }

  /** Son sorgudan sonra parça parça verilen bilgiler; kişi sayısı son sorgudan devralınır. */
  private collected(): StayInfo {
    const previous = this.lastStay()?.input;
    let info: StayInfo = previous ? { adults: previous.yetiskin_sayisi, childAges: previous.cocuk_yaslari ?? [], childCount: previous.cocuk_yaslari?.length ?? 0 } : {};
    let asked: Asked = null;
    let start = 0;
    this.past.forEach((m, i) => {
      if (this.toolUses([m]).some((u) => u.name === "musaitlik_sorgula")) start = i + 1;
    });
    for (const m of this.past.slice(start)) {
      const text = plain(m);
      if (!text) continue;
      if (m.role === "assistant") asked = this.asked(text);
      else info = mergeStay(info, parseStay(text, this.guest.today, asked));
    }
    return info;
  }

  // --- Biçim ----------------------------------------------------------------------------

  private menu(): string[] {
    const first = this.usable.filter((x) => ["evcil-hayvan", "odalar", "kahvalti-yemek", "ulasim"].includes(x.id));
    return [this.t.prices, ...(first.length ? first : this.usable.slice(0, 4)).map((x) => x.label[this.lang]!)];
  }

  private get locale(): string {
    return this.lang === "ar" ? "ar-u-nu-latn" : this.lang;
  }

  private money(amount: number, currency: string): string {
    return `${new Intl.NumberFormat(this.locale, { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
  }

  private dates(checkIn: string, checkOut: string): string {
    const f = new Intl.DateTimeFormat(this.locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    return `${f.format(new Date(checkIn))} – ${f.format(new Date(checkOut))}`;
  }
}
