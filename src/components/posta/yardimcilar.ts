import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { IletiDetay, PostaHesap, PostaKlasor, PostaTasarimTema } from '@/lib/posta/tipler';

export const cn = (...a: ClassValue[]) => twMerge(clsx(a));

export const KLASORLER: { id: PostaKlasor; ad: string }[] = [
  { id: 'gelen', ad: 'Gelen' },
  { id: 'yildizli', ad: 'Yıldızlı' },
  { id: 'gonderilen', ad: 'Gönderilenler' },
  { id: 'arsiv', ad: 'Arşiv' },
  { id: 'cop', ad: 'Çöp' },
];

const AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const iki = (n: number) => String(n).padStart(2, '0');

/** Listede kısa tarih: bugün → 14:02, bu yıl → 3 Ara, daha eski → 03.12.2025. Yalnız tarayıcıda çağrılır. */
export function kisaTarih(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const simdi = new Date();
  if (d.toDateString() === simdi.toDateString()) return `${iki(d.getHours())}:${iki(d.getMinutes())}`;
  if (d.getFullYear() === simdi.getFullYear()) return `${d.getDate()} ${AYLAR_KISA[d.getMonth()]}`;
  return `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** Okuma bölmesinde tam tarih: "3 Aralık 2026 Perşembe 14:02" */
export function tamTarih(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'full', timeStyle: 'short' }).format(d);
}

/** Alıntı başlığı için: "3 Ara 2026 14:02" */
export function alintiTarihi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${AYLAR_KISA[d.getMonth()]} ${d.getFullYear()} ${iki(d.getHours())}:${iki(d.getMinutes())}`;
}

export function boyutYaz(bayt: number): string {
  if (!Number.isFinite(bayt) || bayt < 0) return '';
  if (bayt < 1024) return `${bayt} B`;
  const fmt = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: n < 10 ? 1 : 0 });
  if (bayt < 1024 * 1024) return `${fmt(bayt / 1024)} KB`;
  return `${fmt(bayt / (1024 * 1024))} MB`;
}

/** "Ad Soyad <a@b.c>, x@y.z" → ['Ad Soyad <a@b.c>', 'x@y.z'] (tırnak içindeki virgülü bölmez) */
export function adresleriBol(s: string | null | undefined): string[] {
  if (!s) return [];
  return (s.match(/(?:"[^"]*"|[^,;])+/g) ?? []).map((p) => p.trim()).filter(Boolean);
}

/** Bir adres parçasından yalnız e-posta: 'Ad <a@b.c>' → 'a@b.c' (küçük harf) */
export function yalinAdres(parca: string): string {
  const m = parca.match(/<([^>]+)>/);
  return (m ? m[1] : parca).trim().replace(/^"|"$/g, '').toLowerCase();
}

/** Adres listesini tekilleştirir ve verilen (kendi) adresleri çıkarır */
export function adresSuz(parcalar: string[], haric: string[]): string[] {
  const gorulen = new Set(haric.map((h) => h.toLowerCase()));
  const sonuc: string[] = [];
  for (const p of parcalar) {
    const a = yalinAdres(p);
    if (!a || gorulen.has(a)) continue;
    gorulen.add(a);
    sonuc.push(p);
  }
  return sonuc;
}

export const gonderenGorunum = (ad: string | null, adres: string) => (ad && ad.trim() ? ad.trim() : adres);

/**
 * İleti önizleme metnindeki ham URL, [https://...], zero-width karakter ve
 * metin-mail gürültüsünü temizler; okunaklı kısa bir özet döndürür.
 */
export function temizOnizleme(metin: string | null | undefined): string {
  if (!metin) return '';
  let s = metin
    // Görünmez/dolgu unicode karakterler (e-posta preheader hileleri)
    .replace(/[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFEFF]+/g, ' ')
    // Köşeli veya açılı parantez içindeki ham URL / görsel etiketleri
    .replace(/\[\s*(?:https?:\/\/|www\.|mailto:|cid:)[^\]]*\]?/gi, ' ')
    .replace(/<\s*(?:https?:\/\/|www\.|mailto:|cid:)[^>]*>?/gi, ' ')
    .replace(/\[\s*(?:image|img|logo|banner|icon)\s*:[^\]]*\]/gi, ' ')
    // Kalan çıplak URL'ler
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, ' ')
    // Fazla ayırıcılar ve boşluklar
    .replace(/[|•·]{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—|:;,./[\]()]+/, '')
    .trim();

  if (!s) {
    // Tümü URL idiyse sadeleştirilmiş alan adını göster
    const m = metin.match(/https?:\/\/(?:www\.)?([^/\s\]>]+)/i);
    s = m ? m[1] : '';
  }
  return s;
}

/** E-posta adresinden alan adını (küçük harf) çıkarır: 'destek@kglex.com' → 'kglex.com' */
export function epostaAlani(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 0) return '';
  return email.slice(at + 1).trim().toLowerCase();
}

/** İleti listesi için tarih grubu etiketi: Bugün · Dün · Bu Hafta · Bu Ay · Daha Eski */
export function tarihGrubu(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Daha Eski';
  const simdi = new Date();
  const bugunBas = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()).getTime();
  const iletiBas = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const farkGun = Math.round((bugunBas - iletiBas) / 86_400_000);
  if (farkGun <= 0) return 'Bugün';
  if (farkGun === 1) return 'Dün';
  if (farkGun <= 7) return 'Bu Hafta';
  if (d.getFullYear() === simdi.getFullYear() && d.getMonth() === simdi.getMonth()) return 'Bu Ay';
  return 'Daha Eski';
}

function onekli(konu: string, onek: 'Re' | 'Fwd'): string {
  const temiz = konu.trim();
  const desen = onek === 'Re' ? /^(re|ynt|yanıt|aw|sv)\s*:/i : /^(fwd?|ilt|wg|tr)\s*:/i;
  return desen.test(temiz) ? temiz : `${onek}: ${temiz}`;
}

/** HTML'den düz metin (yalnız tarayıcıda; DOMParser betik çalıştırmaz) */
function htmldenMetin(html: string): string {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('style,script,head').forEach((el) => el.remove());
    return (doc.body?.innerText || doc.body?.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  } catch {
    return '';
  }
}

export const govdeMetni = (i: IletiDetay) => (i.metin && i.metin.trim() ? i.metin : i.html ? htmldenMetin(i.html) : '');

export type YazmaTuru = 'yeni' | 'yanit' | 'tumu' | 'ilet';

export interface YazmaBaslangic {
  tur: YazmaTuru;
  hesapId: number | null;
  kime: string;
  cc: string;
  konu: string;
  metin: string;
  kaynakId: number | null;
  /** Kaynak iletide (satır içi olmayan) ek var mı — "özgün ekleri de ilet" kutusu için */
  kaynakEkSayisi: number;
  // Geri alınan / gönderilemeyen ileti yeniden açılırken korunan ayarlar
  bcc?: string;
  tema?: PostaTasarimTema;
  ustEtiket?: string;
  butonMetin?: string;
  butonUrl?: string;
  imzaModu?: 'tam' | 'kisa' | 'yok';
  iletEkleri?: boolean;
}

/** Gönderim bekleyen iletinin, gerektiğinde eksiksiz yeniden açılabilmesi için gereken her şey */
export interface YazmaPaketi {
  b: YazmaBaslangic;
  ekler: File[];
  taslakId: string;
}

/** Yanıt / tümünü yanıtla / ilet için form başlangıcı */
export function yazmaHazirla(tur: YazmaTuru, ileti: IletiDetay | null, hesaplar: PostaHesap[], filtreHesapId: number | null): YazmaBaslangic {
  const varsayilanHesap =
    (ileti && hesaplar.find((h) => h.id === ileti.hesapId)?.id) ??
    hesaplar.find((h) => h.varsayilan && h.aktif)?.id ??
    (filtreHesapId && hesaplar.some((h) => h.id === filtreHesapId) ? filtreHesapId : null) ??
    hesaplar.find((h) => h.aktif)?.id ??
    hesaplar[0]?.id ??
    null;
  const bos: YazmaBaslangic = { tur, hesapId: varsayilanHesap, kime: '', cc: '', konu: '', metin: '', kaynakId: null, kaynakEkSayisi: 0 };
  if (!ileti || tur === 'yeni') return { ...bos, tur: 'yeni' };

  const hesap = hesaplar.find((h) => h.id === ileti.hesapId);
  const kendi = hesap ? [hesap.email] : [];
  const govde = govdeMetni(ileti);
  const kimden = ileti.kimdenAd ? `${ileti.kimdenAd} <${ileti.kimdenAdres}>` : ileti.kimdenAdres;

  if (tur === 'ilet') {
    const blok = [
      '',
      '',
      '---------- İletilen ileti ----------',
      `Kimden: ${kimden}`,
      `Tarih: ${alintiTarihi(ileti.tarih)}`,
      `Konu: ${ileti.konu}`,
      `Kime: ${ileti.kime}`,
      ...(ileti.cc ? [`Cc: ${ileti.cc}`] : []),
      '',
      govde,
    ].join('\n');
    return {
      ...bos,
      konu: onekli(ileti.konu, 'Fwd'),
      metin: blok,
      kaynakId: ileti.id,
      kaynakEkSayisi: ileti.ekler.filter((e) => !e.satirIci).length,
    };
  }

  // Kendi gönderdiğimiz iletiye yanıt: alıcılara yazılır
  const anaAlici = ileti.gelen ? [ileti.yanitAdresi || ileti.kimdenAdres] : adresleriBol(ileti.kime);
  let kime = adresSuz(anaAlici, ileti.gelen ? [] : kendi);
  let cc: string[] = [];
  if (tur === 'tumu') {
    kime = adresSuz([...anaAlici, ...(ileti.gelen ? adresleriBol(ileti.kime) : [])], kendi);
    cc = adresSuz(adresleriBol(ileti.cc), [...kendi, ...kime.map(yalinAdres)]);
  }
  const alinti = govde
    .split(/\r?\n/)
    .map((s) => (s ? `> ${s}` : '>'))
    .join('\n');
  const yazan = ileti.kimdenAd ? `${ileti.kimdenAd} <${ileti.kimdenAdres}>` : ileti.kimdenAdres;
  return {
    ...bos,
    kime: kime.join(', '),
    cc: cc.join(', '),
    konu: onekli(ileti.konu, 'Re'),
    metin: `\n\n${alintiTarihi(ileti.tarih)} tarihinde ${yazan} yazdı:\n${alinti}`,
    kaynakId: ileti.id,
  };
}

/** Çok basit adres denetimi (sunucu ayrıca doğrular) */
export function adresHatasi(s: string, zorunlu: boolean): string | null {
  const parcalar = adresleriBol(s);
  if (!parcalar.length) return zorunlu ? 'En az bir alıcı yazın.' : null;
  const bozuk = parcalar.find((p) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(yalinAdres(p)));
  return bozuk ? `Geçersiz adres: ${bozuk}` : null;
}

// ── İleti İçi Akıllı Çipler (OTP · IBAN · Toplantı Linki · Telefon) ──

export interface AkilliCip {
  tur: 'otp' | 'iban' | 'toplanti' | 'telefon';
  etiket: string;
  deger: string;
}

export function akilliCipler(konu: string, metin: string): AkilliCip[] {
  const kaynak = `${konu}\n${metin}`.slice(0, 6000);
  const sonuc: AkilliCip[] = [];

  // 1) OTP / Doğrulama Kodu
  const otpM = kaynak.match(
    /(?:doğrulama\s*kodu|onay\s*kodu|güvenlik\s*kodu|tek\s*kullanımlık|verification\s*code|security\s*code|passcode|otp|pin|kod(?:unuz)?)\s*[:：\-]?\s*\b([0-9]{4,8})\b/i,
  );
  if (otpM?.[1]) {
    sonuc.push({ tur: 'otp', etiket: `Kod: ${otpM[1]}`, deger: otpM[1] });
  }

  // 2) IBAN (TR veya uluslararası)
  const ibanM = kaynak.match(/\b(TR\d{2}(?:\s?\d{4}){5}\s?\d{2}|[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,6})\b/);
  if (ibanM?.[1]) {
    const temiz = ibanM[1].replace(/\s+/g, '');
    if (temiz.length >= 16 && temiz.length <= 34) {
      sonuc.push({
        tur: 'iban',
        etiket: `IBAN: ${temiz.slice(0, 6)}…${temiz.slice(-4)}`,
        deger: temiz,
      });
    }
  }

  // 3) Toplantı linkleri (Meet, Zoom, Teams)
  const linkM = kaynak.match(
    /https?:\/\/(?:meet\.google\.com\/[a-z0-9-]+|(?:[a-z0-9-]+\.)?zoom\.us\/j\/[^\s"'<>]+|teams\.microsoft\.com\/l\/meetup-join\/[^\s"'<>]+)/i,
  );
  if (linkM?.[0]) {
    const url = linkM[0].replace(/[).,;]+$/, '');
    const ad = url.includes('meet.google') ? 'Google Meet' : url.includes('zoom.us') ? 'Zoom' : 'Teams';
    sonuc.push({ tur: 'toplanti', etiket: `${ad}’e Katıl`, deger: url });
  }

  // 4) Telefon numarası (+90 / 05xx / +49 vb.)
  const telM = kaynak.match(/(?:\+90|0)\s*5\d{2}[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}|\+\d{1,3}[\s\-]?\(?\d{2,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{2,4}/);
  if (telM?.[0]) {
    const temiz = telM[0].replace(/[^\d+]/g, '');
    if (temiz.length >= 10 && temiz.length <= 15) {
      sonuc.push({ tur: 'telefon', etiket: telM[0].trim(), deger: temiz });
    }
  }

  return sonuc;
}

// ── RFC-5545 .ics Takvim Daveti Üretici ──

function icsTarih(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function icsKacis(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function icsIcerikUret(o: {
  baslik: string;
  baslangicIso: string;
  bitisIso: string;
  konum?: string;
  aciklama?: string;
  duzenleyen?: string;
}): string {
  const uid = `ysnposta-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@ysnsoft.com`;
  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YSNSOFT//YSNPosta//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${icsTarih(new Date().toISOString())}`,
    `DTSTART:${icsTarih(o.baslangicIso)}`,
    `DTEND:${icsTarih(o.bitisIso)}`,
    `SUMMARY:${icsKacis(o.baslik)}`,
    ...(o.konum ? [`LOCATION:${icsKacis(o.konum)}`] : []),
    ...(o.aciklama ? [`DESCRIPTION:${icsKacis(o.aciklama)}`] : []),
    ...(o.duzenleyen ? [`ORGANIZER:mailto:${o.duzenleyen}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return satirlar.join('\r\n');
}

export function icsDosyasiUret(o: {
  baslik: string;
  baslangicIso: string;
  bitisIso: string;
  konum?: string;
  aciklama?: string;
  duzenleyen?: string;
}): File {
  const icerik = icsIcerikUret(o);
  const ad =
    o.baslik
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'toplanti-daveti';
  return new File([icerik], `${ad}.ics`, { type: 'text/calendar;charset=utf-8' });
}

// ── Otomatik Taslak Kaydı (localStorage) ──

export interface TaslakKayit {
  id: string;
  hesapId: number | null;
  kime: string;
  cc: string;
  bcc?: string;
  konu: string;
  metin: string;
  guncelleme: string;
}

const TASLAK_KEY = 'ysnposta-taslaklar';

export function taslaklariOku(): TaslakKayit[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TASLAK_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as TaslakKayit[]) : [];
  } catch {
    return [];
  }
}

export function taslakKaydet(t: TaslakKayit): TaslakKayit[] {
  const mevcut = taslaklariOku().filter((x) => x.id !== t.id);
  const yeni = [t, ...mevcut].slice(0, 15);
  try {
    window.localStorage.setItem(TASLAK_KEY, JSON.stringify(yeni));
  } catch { /* sessiz */ }
  return yeni;
}

export function taslakSil(id: string): TaslakKayit[] {
  const yeni = taslaklariOku().filter((x) => x.id !== id);
  try {
    window.localStorage.setItem(TASLAK_KEY, JSON.stringify(yeni));
  } catch { /* sessiz */ }
  return yeni;
}

// ── Takvim Çakışma & Tampon Süre Motoru ──

export interface CakismaEtkinlik {
  id: number;
  baslik: string;
  baslangic: string;
  bitis: string;
  tamponDk?: number | null;
  durum?: string;
}

export interface CakismaSonuc {
  etkinlik: CakismaEtkinlik;
  tur: 'dogrudan' | 'tampon';
  uygulananTamponDk: number;
}

/**
 * Aday toplantı aralığını kayıtlı etkinliklerle hem doğrudan çakışma hem de
 * işler arası tampon süre (genel ayar + etkinlik özel override) açısından denetler.
 */
export function cakismaKontrol(
  adayBasMs: number,
  adayBitMs: number,
  adayTamponDk: number | null,
  etkinlikler: CakismaEtkinlik[],
  varsayilanTamponDk: number,
  haricId?: number,
): CakismaSonuc[] {
  if (!Number.isFinite(adayBasMs) || !Number.isFinite(adayBitMs) || adayBitMs <= adayBasMs) return [];
  const adayEfektif = adayTamponDk ?? varsayilanTamponDk;
  const adayTamponMs = adayEfektif * 60_000;
  const sonuc: CakismaSonuc[] = [];

  for (const e of etkinlikler) {
    if (haricId && e.id === haricId) continue;
    if (e.durum === 'IPTAL') continue;
    const eBas = Date.parse(e.baslangic);
    const eBit = Date.parse(e.bitis);
    if (!Number.isFinite(eBas) || !Number.isFinite(eBit)) continue;

    // 1) Doğrudan çakışma
    if (adayBasMs < eBit && eBas < adayBitMs) {
      sonuc.push({ etkinlik: e, tur: 'dogrudan', uygulananTamponDk: 0 });
      continue;
    }

    // 2) İşler arası ara süre (tampon) ihlali
    const eEfektif = e.tamponDk ?? varsayilanTamponDk;
    const eTamponMs = eEfektif * 60_000;
    const oncekiSonrasiIhlal = adayBasMs >= eBit && adayBasMs < eBit + eTamponMs;
    const adaySonrasiIhlal = eBas >= adayBitMs && eBas < adayBitMs + adayTamponMs;
    if (oncekiSonrasiIhlal || adaySonrasiIhlal) {
      sonuc.push({
        etkinlik: e,
        tur: 'tampon',
        uygulananTamponDk: oncekiSonrasiIhlal ? eEfektif : adayEfektif,
      });
    }
  }
  return sonuc;
}

/** Çalışma saatleri ve tampon sürelerine göre en yakın N boş toplantı slotunu önerir. */
export function bosSlotOner(o: {
  baslangicGun: Date;
  sureDk: number;
  adayTamponDk: number | null;
  etkinlikler: CakismaEtkinlik[];
  varsayilanTamponDk: number;
  calismaBaslangic: string;
  calismaBitis: string;
  adet?: number;
}): Array<{ bas: Date; bit: Date; tarihStr: string; saatStr: string; etiket: string }> {
  const [bSaat, bDk] = o.calismaBaslangic.split(':').map((n) => Number(n) || 0);
  const [sSaat, sDk] = o.calismaBitis.split(':').map((n) => Number(n) || 0);
  const adet = o.adet ?? 3;
  const sonuc: Array<{ bas: Date; bit: Date; tarihStr: string; saatStr: string; etiket: string }> = [];
  const simdiMs = Date.now() + 15 * 60_000;

  for (let gunFark = 0; gunFark < 7 && sonuc.length < adet; gunFark += 1) {
    const gun = new Date(o.baslangicGun.getFullYear(), o.baslangicGun.getMonth(), o.baslangicGun.getDate() + gunFark);
    const basDakika = bSaat * 60 + bDk;
    const bitDakika = sSaat * 60 + sDk;
    for (let dk = basDakika; dk + o.sureDk <= bitDakika && sonuc.length < adet; dk += 15) {
      const bas = new Date(gun.getFullYear(), gun.getMonth(), gun.getDate(), Math.floor(dk / 60), dk % 60, 0, 0);
      const bit = new Date(bas.getTime() + o.sureDk * 60_000);
      if (bas.getTime() < simdiMs) continue;
      // Önerilen slotlar birbirine çok bitişik olmasın (en az 30 dk aralık)
      if (sonuc.some((x) => Math.abs(x.bas.getTime() - bas.getTime()) < (o.sureDk + 15) * 60_000)) continue;
      const cakisma = cakismaKontrol(bas.getTime(), bit.getTime(), o.adayTamponDk, o.etkinlikler, o.varsayilanTamponDk);
      if (cakisma.length === 0) {
        const y = bas.getFullYear();
        const m = String(bas.getMonth() + 1).padStart(2, '0');
        const g = String(bas.getDate()).padStart(2, '0');
        const h = String(bas.getHours()).padStart(2, '0');
        const min = String(bas.getMinutes()).padStart(2, '0');
        const bh = String(bit.getHours()).padStart(2, '0');
        const bmin = String(bit.getMinutes()).padStart(2, '0');
        const gunAd = bas.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' });
        sonuc.push({
          bas,
          bit,
          tarihStr: `${y}-${m}-${g}`,
          saatStr: `${h}:${min}`,
          etiket: `${gunAd} ${h}:${min}–${bh}:${bmin}`,
        });
      }
    }
  }
  return sonuc;
}
