import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { IletiDetay, PostaHesap, PostaKlasor } from '@/lib/posta/tipler';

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
