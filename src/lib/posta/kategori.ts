/**
 * POSTA KATEGORİ MOTORU (SAF MODÜL — veritabanına dokunmaz).
 *
 * KGLEX `eposta-kategori.ts` mimarisinden uyarlanmıştır; çoklu site / işletme posta kutuları için:
 *   IS          İş & proje yazışmaları, ekip içi, doğrudan insan yazışması (Önemli)
 *   MUSTERI     Müşteri, teklif, iletişim formu, destek, iş/staj başvurusu (Önemli)
 *   FINANS      Fatura, e-arşiv, banka, dekont, ekstre, ödeme, vergi, abonelik (Önemli)
 *   GUNCELLEME  Bildirimler: no-reply, kargo, doğrulama kodu, güvenlik uyarısı, sunucu/GitHub/Cloud (Önemsiz)
 *   TANITIM     Pazarlama: kampanya, indirim, bülten, List-Unsubscribe, toplu gönderim altyapısı (Önemsiz)
 *   SOSYAL      Sosyal ağ bildirimleri: LinkedIn, Instagram, Facebook, X, YouTube… (Önemsiz)
 *   GEREKSIZ    Spam izi: X-Spam-Flag, [SPAM] başlığı, dolandırıcılık/bahis/piyango ifadeleri (Önemsiz)
 *
 * Öncelik: ELLE (kullanıcı tek iletiyi değiştirdi — kayıtta korunur) > KURAL (gönderici/alan "her zaman") > SEZGI.
 */
import type { PostaKategori, PostaKategoriFiltre } from '@/lib/posta/tipler';

export type KategoriKaynak = 'ELLE' | 'KURAL' | 'SEZGI';

export const POSTA_KATEGORILERI: { kod: PostaKategori; ad: string; onemli: boolean }[] = [
  { kod: 'IS', ad: 'İş', onemli: true },
  { kod: 'MUSTERI', ad: 'Müşteri', onemli: true },
  { kod: 'FINANS', ad: 'Fatura & Finans', onemli: true },
  { kod: 'GUNCELLEME', ad: 'Bildirimler', onemli: false },
  { kod: 'TANITIM', ad: 'Tanıtımlar', onemli: false },
  { kod: 'SOSYAL', ad: 'Sosyal', onemli: false },
  { kod: 'GEREKSIZ', ad: 'Gereksiz', onemli: false },
];

export const KATEGORI_KODLARI: PostaKategori[] = POSTA_KATEGORILERI.map((k) => k.kod);
export const ONEMLI_KATEGORILER: PostaKategori[] = ['IS', 'MUSTERI', 'FINANS'];
export const ONEMSIZ_KATEGORILER: PostaKategori[] = ['GUNCELLEME', 'TANITIM', 'SOSYAL', 'GEREKSIZ'];
export const KATEGORI_FILTRELERI: PostaKategoriFiltre[] = ['ONEMLI', 'ONEMSIZ', 'TUMU', ...KATEGORI_KODLARI];

export function gecerliKategori(k: unknown): PostaKategori | null {
  const s = String(k || '').trim().toUpperCase();
  return (KATEGORI_KODLARI as string[]).includes(s) ? (s as PostaKategori) : null;
}

export function gecerliKategoriFiltre(k: unknown): PostaKategoriFiltre | null {
  const s = String(k || '').trim().toUpperCase();
  return (KATEGORI_FILTRELERI as string[]).includes(s) ? (s as PostaKategoriFiltre) : null;
}

/** İçe alma sırasında başlıklardan ayıklanan hafif özet (iletiler.baslik_meta JSON). */
export interface BaslikMeta {
  /** List-Unsubscribe */
  lu?: string | null;
  /** List-Id */
  lid?: string | null;
  /** Precedence: bulk | list | junk */
  prec?: string | null;
  /** Auto-Submitted / X-Autoreply */
  auto?: string | null;
  /** X-Spam-Flag / X-Spam-Status / X-Spam-Score */
  spam?: string | null;
  /** Ek dosya adları (en çok 10) */
  ekler?: string[];
}

export function baslikMetaOlustur(p: {
  headerLines?: readonly { key: string; line: string }[];
  ekAdlari?: string[];
}): BaslikMeta {
  const deger = (...anahtarlar: string[]) => {
    const h = (p.headerLines || []).find((x) => anahtarlar.includes(String(x.key || '').toLowerCase()));
    if (!h) return null;
    const v = String(h.line || '').replace(/^[^:]*:\s*/, '').replace(/\s+/g, ' ').trim();
    return v ? v.slice(0, 200) : null;
  };
  const spamScore = deger('x-spam-score');
  const meta: BaslikMeta = {
    lu: deger('list-unsubscribe'),
    lid: deger('list-id'),
    prec: deger('precedence'),
    auto: deger('auto-submitted') || deger('x-autoreply', 'x-autorespond'),
    spam: [deger('x-spam-flag'), deger('x-spam-status'), spamScore ? `score=${spamScore}` : null].filter(Boolean).join(' ; ') || null,
    ekler: (p.ekAdlari || []).filter(Boolean).slice(0, 10).map((e) => String(e).slice(0, 120)),
  };
  for (const k of Object.keys(meta) as (keyof BaslikMeta)[]) {
    const v = meta[k];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) delete meta[k];
  }
  return meta;
}

export interface GonderenKurali {
  gonderen: string;
  kategori: PostaKategori;
}

export interface KategoriGirdi {
  kimdenAdres: string;
  kimdenAd?: string | null;
  konu?: string | null;
  metin?: string | null;
  meta?: BaslikMeta | null;
  /** Kendi hesap alan adlarımız (örn. ysnsoft.com) — iç yazışma tespiti için */
  kendiAlanAdlari?: string[];
  /** Göndericiye "her zaman bu kategori" kuralları */
  kurallar?: GonderenKurali[];
}

export interface KategoriSonuc {
  kategori: PostaKategori;
  kaynak: Exclude<KategoriKaynak, 'ELLE'>;
  gerekce: string;
}

// ── Yardımcılar ──────────────────────────────────────────────

const B = String.raw`(?<![\p{L}\p{N}])`;
const S = String.raw`(?![\p{L}\p{N}])`;
const rx = (govde: string) => new RegExp(govde, 'u');

/** Eşleştirme için Türkçe-güvenli küçültme: İ/I → i */
export const norm = (s: unknown) => String(s || '').replace(/[İI]/g, 'i').toLowerCase();

export function yalinEposta(s: unknown): string {
  const m = String(s || '').match(/[\w.+'-]+@[\w-]+(\.[\w-]+)+/);
  return (m ? m[0] : String(s || '')).trim().toLowerCase();
}

export const alanAdi = (adres: string) => (adres.split('@')[1] || '').toLowerCase();
const alanEslesir = (alan: string, liste: string[]) => !!alan && liste.some((d) => alan === d || alan.endsWith(`.${d}`));

// ── Sözlükler ────────────────────────────────────────────────

const SOSYAL_ALANLAR = [
  'facebookmail.com', 'facebook.com', 'linkedin.com', 'twitter.com', 'x.com', 'instagram.com',
  'tiktok.com', 'youtube.com', 'whatsapp.com', 'telegram.org', 'pinterest.com', 'reddit.com',
  'redditmail.com', 'quora.com', 'meetup.com', 'discord.com', 'snapchat.com', 'threads.net',
  'tumblr.com', 'vk.com', 'medium.com', 'nextdoor.com', 'strava.com', 'eksisozluk.com', 'mastodon.social',
];

const TOPLU_ALANLAR = [
  'mailchimp.com', 'mcsv.net', 'mcdlv.net', 'rsgsv.net', 'list-manage.com', 'sendgrid.net', 'exacttarget.com',
  'sendinblue.com', 'brevo.com', 'klaviyo.com', 'klaviyomail.com', 'hubspotemail.net', 'hs-email.net', 'mailjet.com',
  'createsend.com', 'cmail19.com', 'cmail20.com', 'constantcontact.com', 'ccsend.com', 'euromsg.net', 'euromsg.com',
  'relateddigital.com', 'mailerlite.com', 'mlsend.com', 'convertkit.com', 'getresponse.com', 'activecampaign.com',
  'emarsys.net', 'mktomail.com', 'substack.com', 'beehiiv.com', 'iletimerkezi.com', 'mailpoet.com', 'campaign-archive.com',
];

const TOPLU_ALT_ALAN_RX = /(^|\.)(crm|mail|email|e|em|news|newsletter|campaign|kampanya|mailing|bulten|marketing|mkt|promo|offers|send|click)\.[^.]+\.[a-z.]+$/;

const FINANS_ALANLAR = [
  'garantibbva.com.tr', 'garanti.com.tr', 'akbank.com', 'yapikredi.com.tr', 'isbank.com.tr', 'ziraatbank.com.tr',
  'qnb.com.tr', 'qnbfinansbank.com', 'enpara.com', 'denizbank.com', 'halkbank.com.tr', 'vakifbank.com.tr',
  'teb.com.tr', 'ingbank.com.tr', 'kuveytturk.com.tr', 'albaraka.com.tr', 'papara.com', 'iyzico.com', 'paytr.com',
  'paypal.com', 'stripe.com', 'efatura.gov.tr', 'gib.gov.tr', 'edm.com.tr', 'parasut.com', 'uyumsoft.com.tr',
  'bizimhesap.com', 'logo.com.tr', 'mukellef.co',
];

const BILDIRIM_ALANLAR = [
  'turkcell.com.tr', 'vodafone.com.tr', 'turktelekom.com.tr',
  'yurticikargo.com', 'araskargo.com.tr', 'mngkargo.com.tr', 'suratkargo.com.tr', 'pttkargo.com.tr', 'hepsijet.com',
  'ups.com', 'dhl.com', 'fedex.com', 'accounts.google.com', 'microsoft.com', 'microsoftonline.com',
  'apple.com', 'github.com', 'gitlab.com', 'vercel.com', 'cloudflare.com', 'netlify.com', 'digitalocean.com',
  'hetzner.com', 'natro.com', 'isimtescil.net', 'turhost.com', 'guzel.net.tr', 'godaddy.com', 'namecheap.com',
  'atlassian.net', 'zoom.us', 'dropbox.com', 'docusign.net', 'turktrust.com.tr', 'e-tugra.com.tr', 'kamusm.gov.tr',
];

const SPAM_ETIKETI_RX = /^\s*(\*{2,}\s*spam\s*\*{2,}|\[\s*spam\s*\]|spam\s*:)/;

const GEREKSIZ_RX = rx(String.raw`(${B}kazand[ıi]n[ıi]z|${B}tebrikler.{0,40}(kazand|[öo]d[üu]l)|${B}piyango|${B}bedava iphone|${B}bahis|${B}casino|${B}kumar|${B}bonus kazan|${B}kripto.{0,20}(f[ıi]rsat|kazan)|${B}bitcoin.{0,20}(kazan|yat[ıi]r)|${B}viagra|${B}cialis|${B}lottery|${B}you have won|${B}congratulations.{0,30}(winner|won)|${B}claim your (prize|reward)|${B}inheritance fund|${B}loan funding|${B}zay[ıi]flama|${B}an[ıi]nda kredi|${B}sizin i[çc]in se[çc]ildiniz)`);

const TANITIM_RX = rx(String.raw`(${B}kampanya|${B}indirim|${B}f[ıi]rsat|%\s?\d{1,2}${S}|${B}\d{1,2}\s?%|${B}kupon|${B}promosyon|${B}[öo]zel teklif|${B}sepet(iniz|te)|${B}ka[çc][ıi]rmay[ıi]n|${B}son (g[üu]n|f[ıi]rsat)|${B}b[üu]lten|${B}newsletter|${B}webinar|${B}e-?seminer|${B}etkinli[ğg]e davet|${B}davetlisiniz|${B}[üu]cretsiz deneme|${B}black friday|${B}efsane (cuma|indirim)|${B}sale${S}|${B}discount|${B}special offer|${B}limited[- ]time|${B}free trial|${B}unsubscribe|${B}abonelikten [çc][ıi]k)`);
const TANITIM_YEREL_RX = /^(news|newsletter|bulten|bülten|kampanya|campaign|marketing|pazarlama|promo|offers|deals|hello|merhaba)$/;

const FINANS_RX = rx(String.raw`(${B}fatura|${B}e-?fatura|${B}e-?ar[şs]iv|${B}ekstre|${B}hesap [öo]zeti|${B}dekont|${B}makbuz|${B}[öo]deme(niz)? (al[ıi]nd[ıi]|ba[şs]ar[ıi]l[ıi]|hat[ıi]rlatma|onay|bildirimi|bekleniyor)|${B}tahsilat|${B}havale|${B}eft${S}|${B}vergi|${B}kdv${S}|${B}beyanname|${B}mutabakat|${B}invoice|${B}receipt|${B}billing|${B}payment (received|confirmation|failed|due)|${B}bank statement|${B}subscription renewal)`);
const FINANS_YEREL_RX = /^(billing|fatura|efatura|invoices?|receipts?|statement|ekstre|muhasebe|finans|odeme|accounting)([._+-]|$)/;

const MUSTERI_RX = rx(String.raw`(${B}teklif (talebi|ist|rica)|${B}fiyat (teklifi|bilgisi|listesi)|${B}ileti[şs]im formu|${B}yeni (mesaj|talep|sipari[şs]|rezervasyon|ba[şs]vuru)|${B}rezervasyon|${B}randevu talebi|${B}proje (talebi|teklifi)|${B}web sitesi|${B}yaz[ıi]l[ıi]m talebi|${B}destek talebi|${B}m[üu][şs]teri|${B}i[şs] ba[şs]vuru|${B}staj ba[şs]vuru|${B}cv${S}|${B}[öo]zge[çc]mi[şs]|${B}contact form|${B}new inquiry|${B}quote request|${B}support ticket)`);

const BILDIRIM_YEREL_RX = /(^|[._+-])(no-?reply|noreply|do-?not-?reply|donotreply|mailer-daemon|postmaster|bounces?|notifications?|notify|alerts?|bildirim|bildirimler)([._+-]|$)|^(uyari|otomatik|auto|security|guvenlik|accounts?|system|sistem|cron|daemon)([._+-]|$)/;
const BILDIRIM_RX = rx(String.raw`(${B}sipari[şs](iniz)? (al[ıi]nd[ıi]|onay|kargo|teslim|haz[ıi]rlan)|${B}kargo(nuz|ya)|${B}teslim edildi|${B}g[öo]nderiniz|${B}abonelik|${B}[üu]yeli[ğg]iniz|${B}[şs]ifre(niz)? (s[ıi]f[ıi]rla|de[ğg]i[şs])|${B}do[ğg]rulama kodu|${B}tek kullan[ıi]ml[ıi]k|${B}giri[şs] (bildirimi|yap[ıi]ld[ıi])|${B}yeni (oturum|giri[şs])|${B}g[üu]venlik uyar[ıi]|${B}ssl|${B}sertifika|${B}alan ad[ıi]|${B}domain (expir|renew)|${B}sunucu|${B}yedekleme|${B}backup|${B}verification code|${B}password reset|${B}new sign-?in|${B}security alert|${B}your order|${B}shipped|${B}delivered)`);

export function spamBasligiVar(meta?: BaslikMeta | null): boolean {
  const s = norm(meta?.spam);
  if (!s) return false;
  if (/\byes\b|\bspam\b|\bjunk\b/.test(s)) return true;
  const skor = s.match(/(score|hits)\s*=\s*(-?\d+(\.\d+)?)/);
  return !!skor && Number(skor[2]) >= 5;
}

export function kuralBul(gonderen: string, kurallar?: GonderenKurali[]): GonderenKurali | null {
  if (!kurallar?.length || !gonderen) return null;
  const adres = yalinEposta(gonderen);
  const alan = alanAdi(adres);
  const tam = kurallar.find((k) => k.gonderen.toLowerCase() === adres && gecerliKategori(k.kategori));
  if (tam) return tam;
  return kurallar.find((k) => {
    const g = k.gonderen.toLowerCase();
    return g.startsWith('@') && gecerliKategori(k.kategori) && (alan === g.slice(1) || alan.endsWith(`.${g.slice(1)}`));
  }) || null;
}

/** Kategori kararı (ELLE kayıtlar bu fonksiyona hiç gelmez; çağıran korur). */
export function kategoriBelirle(g: KategoriGirdi): KategoriSonuc {
  const gonderen = yalinEposta(g.kimdenAdres);
  const alan = alanAdi(gonderen);
  const yerel = gonderen.split('@')[0] || '';
  const konu = norm(g.konu);
  const govde = norm(g.metin);
  const meta = g.meta || {};
  const metin = `${konu}\n${govde.slice(0, 1500)}`;

  // 1) Kullanıcı kuralı (adres ya da @alan)
  const kural = kuralBul(gonderen, g.kurallar);
  if (kural) return { kategori: kural.kategori, kaynak: 'KURAL', gerekce: `gönderen kuralı (${kural.gonderen})` };

  const sezgi = (kategori: PostaKategori, gerekce: string): KategoriSonuc => ({ kategori, kaynak: 'SEZGI', gerekce });

  // 2) Spam / Gereksiz
  if (spamBasligiVar(meta)) return sezgi('GEREKSIZ', 'sunucu spam başlığı');
  if (SPAM_ETIKETI_RX.test(konu)) return sezgi('GEREKSIZ', 'konuda spam etiketi');
  if (GEREKSIZ_RX.test(metin)) return sezgi('GEREKSIZ', 'spam/dolandırıcılık ifadesi');

  // 3) Kendi site/alan adlarımızdan gelenler: iletişim formu / teklif → MUSTERI, otomatik bildirim → GUNCELLEME, diğer → IS
  const kendiAlani = alanEslesir(alan, g.kendiAlanAdlari || []);
  if (kendiAlani) {
    if (MUSTERI_RX.test(konu)) return sezgi('MUSTERI', 'kendi sitemizden müşteri/form bildirimi');
    if (FINANS_RX.test(konu)) return sezgi('FINANS', 'kendi sitemizden fatura/ödeme');
    if (BILDIRIM_YEREL_RX.test(yerel)) return sezgi('GUNCELLEME', `sistem bildirimi (${yerel}@)`);
    return sezgi('IS', 'kendi alan adımızdan yazışma');
  }

  // 4) Sosyal ağlar
  if (alanEslesir(alan, SOSYAL_ALANLAR)) {
    return sezgi('SOSYAL', `sosyal ağ (${alan})`);
  }

  const toplu =
    !!meta.lu ||
    !!meta.lid ||
    /bulk|list|junk/i.test(String(meta.prec || '')) ||
    alanEslesir(alan, TOPLU_ALANLAR) ||
    TOPLU_ALT_ALAN_RX.test(alan);
  const otomatik = !!meta.auto && !/^no$/i.test(String(meta.auto).trim());

  // 5) Fatura & Finans (bankalar, ödeme sağlayıcıları, fatura/dekont/ekstre)
  const finansGonderen = alanEslesir(alan, FINANS_ALANLAR) || FINANS_YEREL_RX.test(yerel);
  const finansSozu = FINANS_RX.test(konu);
  if (finansGonderen && !TANITIM_RX.test(konu)) return sezgi('FINANS', `finans/banka göndericisi (${alan})`);
  if (finansSozu && !toplu) return sezgi('FINANS', 'fatura/ödeme/dekont içeriği');
  if (finansSozu && finansGonderen) return sezgi('FINANS', 'fatura/ödeme bildirimi');

  // 6) Müşteri / Teklif / Destek / Başvuru (toplu bülten değilse)
  if (!toplu && (MUSTERI_RX.test(konu) || (MUSTERI_RX.test(govde.slice(0, 600)) && !BILDIRIM_YEREL_RX.test(yerel)))) {
    return sezgi('MUSTERI', 'müşteri/teklif/talep içeriği');
  }

  // 7) Tanıtım / Pazarlama
  const tanitimSozu = TANITIM_RX.test(konu) || (toplu && TANITIM_RX.test(govde.slice(0, 800)));
  const bildirimSozu = BILDIRIM_RX.test(konu);
  const bildirimGonderen = BILDIRIM_YEREL_RX.test(yerel) || alanEslesir(alan, BILDIRIM_ALANLAR);

  if (tanitimSozu && !bildirimSozu && !finansSozu) {
    return sezgi('TANITIM', toplu ? 'toplu gönderim + kampanya ifadesi' : 'kampanya/tanıtım ifadesi');
  }

  // 8) Otomatik bildirimler / güncellemeler
  if (bildirimSozu || otomatik || (bildirimGonderen && !toplu)) {
    return sezgi('GUNCELLEME', otomatik ? 'otomatik ileti' : bildirimSozu ? 'sistem/kargo/güvenlik bildirimi' : `bildirim göndericisi (${yerel}@)`);
  }

  // 9) Toplu gönderim / pazarlama göndericisi
  if (toplu) return sezgi(bildirimGonderen ? 'GUNCELLEME' : 'TANITIM', 'toplu gönderim / bülten');
  if (TANITIM_YEREL_RX.test(yerel)) return sezgi('TANITIM', `pazarlama göndericisi (${yerel}@)`);

  // 10) Varsayılan: doğrudan insan/iş yazışması
  return sezgi('IS', 'doğrudan iş yazışması');
}
