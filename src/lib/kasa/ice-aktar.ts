/**
 * ŞİFRE KASASI — içe aktarma ayrıştırıcıları (yalnız tarayıcıda çalışır; dosya sunucuya gönderilmez).
 * Desteklenen CSV'ler: Chrome / Edge / Brave / Opera (name,url,username,password,note), Firefox (url,username,password),
 * Bitwarden (name,login_uri,login_username,login_password,notes).
 */
import type { KasaIcerik, KasaKategori, KasaYedegi } from '@/lib/kasa/tipler';
import { SIFRELI_BICIM, UUID_BICIM } from '@/lib/kasa/tipler';

/** RFC 4180 CSV: tırnak içinde virgül, satır sonu ve çift tırnak kaçışı. */
export function csvAyristir(metin: string): string[][] {
  const satirlar: string[][] = [];
  let satir: string[] = [];
  let hucre = '';
  let tirnak = false;
  const s = metin.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (tirnak) {
      if (c === '"' && s[i + 1] === '"') { hucre += '"'; i++; }
      else if (c === '"') tirnak = false;
      else hucre += c;
    } else if (c === '"') tirnak = true;
    else if (c === ',') { satir.push(hucre); hucre = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      satir.push(hucre);
      hucre = '';
      if (satir.some((h) => h !== '')) satirlar.push(satir);
      satir = [];
    } else hucre += c;
  }
  satir.push(hucre);
  if (satir.some((h) => h !== '')) satirlar.push(satir);
  return satirlar;
}

const KURALLAR: [KasaKategori, RegExp][] = [
  ['eposta', /mail|outlook|live\.com|hotmail|yandex|proton|icloud|yahoo|zoho|accounts\.google/i],
  ['sosyal', /instagram|facebook|fb\.com|twitter|(^|[./])x\.com|tiktok|linkedin|youtube|pinterest|snapchat|telegram|whatsapp|reddit|discord|threads|twitch|tumblr/i],
  ['finans', /bank|banka|paypal|wise\.com|revolut|stripe|iyzico|paytr|garanti|akbank|isbank|ziraat|yapikredi|halkbank|vakifbank|qnb|enpara|papara|binance|sparkasse|n26|ing\./i],
  ['sunucu', /plesk|cpanel|hetzner|cloudflare|godaddy|natro|turhost|namecheap|github|gitlab|aws\.amazon|azure|digitalocean|vercel|netlify|ovh|ionos|strato|:8443|:2083|whm/i],
];

export function kategoriTahmin(adres: string, baslik = ''): KasaKategori {
  const m = `${adres} ${baslik}`;
  return KURALLAR.find(([, r]) => r.test(m))?.[0] ?? 'diger';
}

function alanAdi(adres: string): string {
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(adres) ? adres : `https://${adres}`).hostname.replace(/^www\./, '');
  } catch {
    return adres;
  }
}

const SUTUNLAR: Record<keyof Pick<KasaIcerik, 'baslik' | 'adres' | 'kullanici' | 'parola' | 'notlar'>, string[]> = {
  baslik: ['name', 'title', 'ad', 'başlık'],
  adres: ['url', 'login_uri', 'website', 'origin', 'adres'],
  kullanici: ['username', 'login_username', 'user', 'email', 'kullanıcı adı'],
  parola: ['password', 'login_password', 'parola', 'şifre'],
  notlar: ['note', 'notes', 'not', 'notlar'],
};

/** Tarayıcı / parola yöneticisi CSV dışa aktarımını kasa kayıtlarına çevirir. Parolası boş satırlar atlanır. */
export function csvdenKayitlar(metin: string): KasaIcerik[] | { hata: string } {
  const satirlar = csvAyristir(metin);
  if (satirlar.length < 2) return { hata: 'Dosyada kayıt bulunamadı.' };
  const baslik = satirlar[0].map((h) => h.trim().toLocaleLowerCase('tr'));
  const sutun = (adlar: string[]) => baslik.findIndex((h) => adlar.includes(h));
  const yer = { baslik: sutun(SUTUNLAR.baslik), adres: sutun(SUTUNLAR.adres), kullanici: sutun(SUTUNLAR.kullanici), parola: sutun(SUTUNLAR.parola), notlar: sutun(SUTUNLAR.notlar) };
  if (yer.parola < 0) return { hata: 'Bu dosyada “password” sütunu yok. Chrome, Edge, Firefox ya da Bitwarden CSV dışa aktarımı bekleniyor.' };
  const al = (s: string[], i: number) => (i >= 0 ? (s[i] ?? '').trim() : '');
  const simdi = new Date().toISOString();
  const sonuc: KasaIcerik[] = [];
  for (const s of satirlar.slice(1)) {
    const parola = yer.parola >= 0 ? s[yer.parola] ?? '' : '';
    if (!parola) continue;
    const adres = al(s, yer.adres);
    const ad = al(s, yer.baslik) || alanAdi(adres) || 'Adsız kayıt';
    sonuc.push({
      baslik: ad.slice(0, 120),
      kategori: kategoriTahmin(adres, ad),
      kullanici: al(s, yer.kullanici).slice(0, 254),
      parola: parola.slice(0, 1000),
      adres: adres.slice(0, 2000),
      notlar: al(s, yer.notlar).slice(0, 10000),
      alanlar: [],
      favori: false,
      parolaTarihi: simdi,
    });
  }
  return sonuc.length ? sonuc : { hata: 'Dosyada parolası olan kayıt bulunamadı.' };
}

/** Şifreli yedek dosyasını doğrular (içeriği çözmez). */
export function yedekOku(metin: string): KasaYedegi | null {
  try {
    const y = JSON.parse(metin) as Partial<KasaYedegi>;
    if (y?.tur !== 'ysn-kasa-yedek' || y.surum !== 1 || !y.ayar || !Array.isArray(y.kayitlar)) return null;
    const { tuz, iter, sarili } = y.ayar;
    if (typeof tuz !== 'string' || typeof iter !== 'number' || typeof sarili !== 'string' || !SIFRELI_BICIM.test(sarili)) return null;
    if (!y.kayitlar.every((k) => k && UUID_BICIM.test(k.id) && SIFRELI_BICIM.test(k.veri))) return null;
    return { tur: 'ysn-kasa-yedek', surum: 1, tarih: String(y.tarih ?? ''), ayar: { tuz, iter, sarili }, kayitlar: y.kayitlar.map((k) => ({ id: k.id, veri: k.veri })) };
  } catch {
    return null;
  }
}
