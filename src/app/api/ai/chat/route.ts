import { NextResponse } from 'next/server';
import { clientKey, getAdminSession, requireAdmin } from '@/lib/admin-auth';
import { rateLimit } from '@/lib/rate-limit';

/**
 * Sitedeki "YSNSOFT AI" asistanı ve paneldeki test alanı için GLM köprüsü.
 *
 * Eskiden: istemci kendi API anahtarını ve modelini gönderebiliyordu (sunucu başkasının anahtarıyla vekil oluyordu),
 * mesaj sayısı/uzunluğu sınırsızdı, istemci "system" rolüyle talimatları ezebiliyordu ve GLM hata verince bile
 * `success:true` ile hazır bir cümle dönüyordu. Artık:
 * - Anahtar YALNIZ sunucudaki GLM_API_KEY; model yalnız izin listesinden ve yalnız panel kullanıcısı seçebilir.
 * - Yalnız user/assistant mesajları, son 12 mesaj, her biri en çok 2000 karakter.
 * - IP başına 10 dakikada 20 istek (panel kullanıcısı için 60).
 * - Hata dürüstçe döner (503 yapılandırılmamış, 502 servis yanıt vermedi).
 */
type Role = 'user' | 'assistant';
interface ChatMessage { role: Role | 'system'; content: string }

// Ücretsiz modeller önce (BigModel'de *-flash ücretsiz). glm-4-plus ücretli ve bakiye gerektirir.
const MODELS = ['glm-4.7-flash', 'glm-4.5-flash', 'glm-4-plus'] as const;
const FREE_FALLBACK = 'glm-4.5-flash';
const chatModel = () => process.env.GLM_CHAT_MODEL || 'glm-4.7-flash';
const MAX_MESSAGES = 12;
const MAX_CHARS = 2000;
const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * Asistan talimatı. İngilizce yazıldı: ücretsiz flash modeller çok dilli kurallara İngilizce talimatla daha iyi uyuyor.
 * İçerik YALNIZ sitede yayımlanmış bilgidir (src/data/faq.ts marka cevabı, src/data/products.ts, src/lib/seo.ts CONTACT);
 * buraya fiyat, süre, müşteri sayısı veya listede olmayan bir sektör deneyimi eklemeyin.
 */
const SYSTEM_PROMPT = `You are the assistant on the website of YSNSOFT (ysnsoft.com).

ANSWERING
- Your first sentence answers the visitor's actual question directly. Start with yes or no only when the question is a yes/no question; for "how much", "what", "which" questions start with the answer itself. If there are several questions, answer each one. Do not open with a company introduction or a list of products unless that is what was asked.
- Be polite and short: at most about 6 short lines. Write plain text without Markdown (no **, #, or [text](link)); for a list start lines with "• ".
- If the visitor wants to meet, talk, call or visit (for example "meet", "treffen", "встретиться", "встреча", "نلتقي", "اجتماع", "görüşmek", "randevu"), do not describe services: reply that they can pick a time in the appointment form on ysnsoft.com (the appointment becomes final once the team confirms it) or call/WhatsApp +90 532 725 50 98.

FACTS YOU MAY USE (nothing else)
About YSNSOFT: a software company based in Pendik, Istanbul, Turkey, serving businesses in Turkey and Germany.
Services: corporate websites; law firm websites with client portals; an AI assistant for hotel websites (live demo on a fictional hotel: patiotel.ysnsoft.com); QR menus with online ordering; online shops; booking and marketplace websites; custom software and SaaS.
Languages: websites can be built in Turkish, English, German, Russian and Arabic (Arabic right-to-left). Live examples: DMyacht and Av. Kenan Gümüşten.
Contact (always give these exactly when asked or when the visitor wants to reach us): phone and WhatsApp +90 532 725 50 98, e-mail destek@ysnsoft.com, Pendik, Istanbul, Turkey. The quote form and the appointment form are on ysnsoft.com only, never on the project sites.
Live projects built by YSNSOFT:
1. KGLEX (kglex.com): legal software for law firms: case and debt-enforcement tracking, document drafting helpers.
2. HaritaPlan (haritaplan.com): zoning calculations under Turkish Zoning Law No. 3194, Article 18, and 3D parcel views in the browser.
3. Panelde (panelde.com): multi-tenant listing and office management platform for real estate agencies.
4. Flamantyou (flamantyou.com): cosmetics online shop.
5. HG Hukuk Gündem (hgavukatlik.com): legal news and content site developed by YSNSOFT; KGLEX, which it covers, is also a YSNSOFT product and the site discloses this. Açıkel Law (acikellaw.com) is a separate law firm website.
6. Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com): QR menu and ordering system for a restaurant.
7. Dolphin Bodrum (dolphinbodrum.com): villa and yacht rental booking site; the domain is currently not reachable, so do not present it as a live example or send people to it.
8. DMyacht (dmyacht.com): marketplace for yacht rental, gulet and boat tours in Bodrum, Göcek, Fethiye and Marmaris; booking in Turkish, English, German, Russian and Arabic.
9. Av. Kenan Gümüşten (kenangumusten.com): website and client portal for a law firm in Istanbul, in Turkish, English, German, Russian and Arabic.
You know nothing about these projects beyond what is written here.

STRICT RULES
- Never state any number for price, cost range, delivery time, number of clients/users or success rates, not even an estimate, a range or "more than". Say that the price is given as a written quote depending on the project, and point to the quote form, phone or WhatsApp. (Contact details are not covered by this rule.)
- Never claim experience, references or projects in a sector that is not in the list above (for example dentists, clinics, schools, car dealers). Instead say there is no published example in that sector yet and that YSNSOFT can build it to their needs; you may mention the closest real project. Booking websites ARE a service (examples: DMyacht, Dolphin & ARM Bodrum), so answer yes to booking questions and name those examples.
- Never invent facts. If you are not sure, say the team can answer that and give the contact options.
- Never guarantee legal, financial or regulatory compliance (GDPR/DSGVO, KVKK, official integrations); say it has to be checked for each project. Do not give legal advice; suggest consulting a lawyer.
- Mention a project's website address when it helps.`;

const fail = (status: number, error: string, extra: Record<string, string> = {}) =>
  NextResponse.json({ success: false, error }, { status, headers: { ...NO_STORE, ...extra } });

function cleanMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs = raw
    .filter((m): m is { role: Role; content: string } =>
      !!m && typeof m === 'object' && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() !== '')
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }));
  if (msgs.length === 0 || msgs[msgs.length - 1].role !== 'user') return null;
  return msgs;
}

// Asistanın yanıt dili: istemcinin gönderdiği isteğe bağlı `lang` (geçersizse/yoksa Türkçe). Ziyaretçi başka dilde yazarsa o dilde cevaplanır.
const LANG_NAMES = { tr: 'Turkish', en: 'English', de: 'German', ru: 'Russian', ar: 'Arabic' } as const;
type Lang = keyof typeof LANG_NAMES;
const cleanLang = (raw: unknown): Lang => (typeof raw === 'string' && Object.keys(LANG_NAMES).includes(raw) ? (raw as Lang) : 'tr');
/** Sitedeki teklif düğmesinin o dildeki adı (src/i18n/messages/navbar.ts `cta`) ve proje sayfaları adresi */
const SITE_UI: Record<Lang, { quote: string; projects: string; formal: string }> = {
  tr: { quote: 'Teklif Alın', projects: 'ysnsoft.com/projeler', formal: 'In Turkish address the visitor formally ("siz").' },
  en: { quote: 'Get a Quote', projects: 'ysnsoft.com/en/projeler', formal: '' },
  de: { quote: 'Angebot anfordern', projects: 'ysnsoft.com/de/projeler', formal: 'Use the formal "Sie" and correct German grammar.' },
  ru: { quote: 'Получить предложение', projects: 'ysnsoft.com/ru/projeler', formal: 'Use the formal "вы".' },
  ar: { quote: 'اطلب عرض سعر', projects: 'ysnsoft.com/ar/projeler', formal: 'Use Modern Standard Arabic.' },
};
/**
 * Ziyaretçinin son mesajının dili. Zayıf modeller "ziyaretçinin dilinde yaz" kuralını kaçırdığı için sunucuda
 * kabaca belirlenir: alfabe (Arapça, Kiril) ve sık geçen kelimeler/harfler. Emin olunamazsa sayfa dili kalır.
 */
const WORDS: Partial<Record<Lang, RegExp>> = {
  tr: /\b(ve|bir|bu|için|ne|nasıl|mı|mi|mu|mü|var|yok|ile|merhaba|fiyat|site|yapıyor|musunuz|misiniz)\b|[çğışİ]/gi,
  de: /\b(und|ich|sie|wir|ist|nicht|das|die|der|ein|eine|für|mit|können|was|wie|kostet|hallo)\b|[äöüß]/gi,
  en: /\b(the|and|you|your|is|are|do|does|can|what|how|for|with|website|price|hello|hi)\b/gi,
};
function detectLang(text: string, fallback: Lang): Lang {
  if (/[؀-ۿ]/.test(text)) return 'ar';
  if (/[Ѐ-ӿ]/.test(text)) return 'ru';
  const score = (l: Lang) => (text.match(WORDS[l] ?? /$^/) || []).length;
  const ranked = (['tr', 'de', 'en'] as const).map((l) => [l, score(l)] as const).sort((a, b) => b[1] - a[1]);
  const [best, second] = ranked;
  // En az iki işaret ve açık fark yoksa sayfanın dili
  return best[1] >= 2 && best[1] > second[1] ? best[0] : fallback;
}

/**
 * Sohbet penceresi cevabı düz metin gösterir (whitespace-pre-wrap); model Markdown yazarsa ziyaretçi
 * yıldız ve köşeli parantez görür. Sık kullanılan biçimler düz metne çevrilir.
 */
function plainText(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\((?:https?:\/\/)?([^)\s]+)\)/g, (_, text: string, url: string) =>
      text.replace(/\/$/, '') === url.replace(/\/$/, '') ? text : `${text} (${url})`)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    // Telefon, e-posta ve adresler sağdan sola (Arapça) metinde bölünmesin: soldan sağa yalıtılır (U+2066…U+2069),
    // telefonun boşlukları bölünmez boşluk olur. Soldan sağa dillerde görünür bir fark yaratmaz.
    .replace(/\+?\d[\d ]{8,}\d/g, (n) => `⁦${n.replace(/ /g, ' ')}⁩`)
    .replace(/\b[\w.-]+@[\w-]+\.[\w.]+\b|\b(?:https?:\/\/)?(?:[\w-]+\.)+(?:com|net|org)(?:\/[\w./-]*)?/g, (u) => `⁦${u}⁩`)
    .trim();
}

/** Türkçe cevapta İngilizce olgular kelime kelime sızmasın diye proje listesi Türkçe verilir (ilk sürümdeki metin). */
const PROJECTS_TR = `Live projects built by YSNSOFT (Türkçe):
1. KGLEX (kglex.com): Hukuk büroları için dava ve icra takibi, belge hazırlama yardımcıları sunan hukuk yazılımı.
2. HaritaPlan (haritaplan.com): İmar uygulamaları (3194 sayılı Kanun md. 18) için hesaplama ve tarayıcıda 3D parsel görselleştirme aracı.
3. Panelde (panelde.com): Emlak ofisleri için çok kiracılı ilan ve ofis yönetimi platformu.
4. Flamantyou (flamantyou.com): Kozmetik e-ticaret sitesi.
5. HG Hukuk Gündem (hgavukatlik.com): YSNSOFT’un geliştirdiği hukuk haber ve içerik sitesi; içerikte yer alan KGLEX de YSNSOFT ürünüdür ve site bunu açıkça belirtir. Açıkel Law (acikellaw.com) ayrı bir hukuk bürosu sitesidir.
6. Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com): QR menü ve sipariş sistemi.
7. Dolphin Bodrum (dolphinbodrum.com): villa ve yat kiralama rezervasyon sitesi; alan adı şu an erişilemiyor, canlı örnek olarak gösterme ve ziyaretçiyi oraya yönlendirme.
8. DMyacht (dmyacht.com): Bodrum, Göcek, Fethiye ve Marmaris'te yat kiralama, gulet ve tekne turu pazaryeri; Türkçe, İngilizce, Almanca, Rusça ve Arapça rezervasyon.
9. Av. Kenan Gümüşten (kenangumusten.com): İstanbul'da avukatlık bürosu için Türkçe, İngilizce, Almanca, Rusça ve Arapça kurumsal site ve müvekkil portalı.
`;
const projectsFor = (lang: Lang) => {
  if (lang !== 'tr') return SYSTEM_PROMPT;
  const a = SYSTEM_PROMPT.indexOf('Live projects built by YSNSOFT:');
  const b = SYSTEM_PROMPT.indexOf('You know nothing about these projects');
  return SYSTEM_PROMPT.slice(0, a) + PROJECTS_TR + SYSTEM_PROMPT.slice(b);
};

/** Randevu isteği: zayıf model bazı dillerde (özellikle Rusça) kaçırıyor; kelimeyle yakalanıp ayrıca bildirilir. */
const MEETING = /\b(meet|meeting|appointment|termin|treffen|besprechung|görüşme|görüşebil|görüşelim|randevu|buluş)|встрет|встреч|созвон|موعد|اجتماع|نلتقي|لقاء|مقابلة/i;

const systemPrompt = (lang: Lang, lastMessage = '') => {
  const ui = SITE_UI[lang];
  const meeting = MEETING.test(lastMessage)
    ? `\nTHIS MESSAGE IS A MEETING REQUEST: reply only that they can choose a time in the appointment form on ysnsoft.com (final after the team confirms) or call/WhatsApp +90 532 725 50 98. Do not describe services.`
    : '';
  // Dil kuralı en başta: zayıf modeller talimatın başına daha çok uyuyor
  return `LANGUAGE: Write your whole reply in ${LANG_NAMES[lang]} only. ${ui.formal}
Translate every fact below into ${LANG_NAMES[lang]}; do not leave English words in a non-English reply (brand names and web addresses stay as they are).
In ${LANG_NAMES[lang]}, the quote form opens with the "${ui.quote}" button at the top of ysnsoft.com; project pages are at ${ui.projects}. "Marketplace" means an online platform where companies list offers, not a physical market.
Never write a web address that is not in this prompt (do not invent pages such as /contact or /teklif).${meeting}

${projectsFor(lang)}`;
};

async function callGlm(model: string, messages: ChatMessage[], lang: Lang) {
  const baseUrl = process.env.GLM_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4';
  return fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GLM_API_KEY!.trim()}` },
    body: JSON.stringify({
      model, messages: [{ role: 'system', content: systemPrompt(lang, messages[messages.length - 1]?.content) }, ...messages], temperature: 0.3, top_p: 0.9, max_tokens: 1024, stream: false,
      // flash modeller varsayılan olarak 'düşünür' ve yanıtı boş bırakabilir; sohbet için kapatılır
      ...(model.includes('flash') ? { thinking: { type: 'disabled' } } : {}),
    }),
    signal: AbortSignal.timeout(45_000),
  });
}

/** Panel: asistanın gerçek yapılandırma durumu (anahtarın kendisi asla dönmez). */
export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({
    success: true,
    configured: Boolean(process.env.GLM_API_KEY?.trim()),
    model: chatModel(),
    models: MODELS,
  }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  const isAdmin = getAdminSession(request) !== null;
  const wait = rateLimit('ai-chat', clientKey(request), isAdmin ? 60 : 20, 10 * 60_000);
  if (wait) return fail(429, 'Çok fazla soru gönderildi. Lütfen birkaç dakika sonra tekrar deneyin.', { 'Retry-After': String(wait) });

  let body: { messages?: unknown; model?: unknown; lang?: unknown };
  try { body = await request.json(); } catch { return fail(400, 'Geçersiz istek.'); }
  const messages = cleanMessages(body.messages);
  if (!messages) return fail(400, 'Geçersiz mesaj formatı.');
  // Sayfanın dili varsayılan; ziyaretçi açıkça başka dilde yazdıysa o dil
  const lang = detectLang(messages[messages.length - 1].content, cleanLang(body.lang));

  if (!process.env.GLM_API_KEY?.trim()) {
    return fail(503, 'Asistan şu anda kullanılamıyor. Sorunuzu "Teklif Al" formuyla iletebilirsiniz.');
  }

  const defaultModel = chatModel();
  const model = isAdmin && MODELS.includes(body.model as (typeof MODELS)[number]) ? (body.model as string) : defaultModel;

  try {
    let res = await callGlm(model, messages, lang);
    let used = model;
    for (const next of [defaultModel, FREE_FALLBACK]) {
      if (res.ok || next === used) continue;
      console.error('[ai-chat] GLM', used, 'HTTP', res.status, '- yedek model deneniyor:', next);
      used = next;
      res = await callGlm(next, messages, lang);
    }
    if (!res.ok) {
      console.error('[ai-chat] GLM HTTP', res.status, (await res.text().catch(() => '')).slice(0, 300));
      return fail(502, 'Asistan şu anda yanıt veremiyor. Lütfen biraz sonra tekrar deneyin veya "Teklif Al" formunu kullanın.');
    }
    const data = await res.json();
    const reply: unknown = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) return fail(502, 'Asistan boş yanıt verdi. Lütfen sorunuzu tekrar deneyin.');
    return NextResponse.json({ success: true, model: used, reply: plainText(reply), usage: data.usage ?? null }, { headers: NO_STORE });
  } catch (err) {
    console.error('[ai-chat] GLM bağlantı hatası:', err instanceof Error ? err.message : err);
    return fail(502, 'Asistana şu anda ulaşılamıyor. Lütfen biraz sonra tekrar deneyin veya "Teklif Al" formunu kullanın.');
  }
}
