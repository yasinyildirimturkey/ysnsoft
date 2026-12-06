/**
 * ŞİFRE KASASI — tarayıcı tarafı şifreleme (WebCrypto; ek kütüphane yok). Düzen için bkz. tipler.ts.
 *
 *   ana parola ──PBKDF2-SHA256(tuz, 600.000 tur)──► sarma anahtarı ──AES-256-GCM──► sarılı kasa anahtarı (sunucuda)
 *   kasa anahtarı (rastgele 256 bit, yalnız bellekte, dışa aktarılamaz) ──AES-256-GCM──► her kayıt (sunucuda)
 *
 * Her şifrelemede yeni rastgele 12 bayt IV kullanılır. Kayıt kimliği ek doğrulama verisidir (AAD): sunucudaki
 * bir şifreli metin başka bir kaydın yerine konursa çözme başarısız olur.
 */
import type { KasaAyar, KasaIcerik } from '@/lib/kasa/tipler';

export const VARSAYILAN_ITER = 600_000;
const SARMA_AAD = 'ysn-kasa:anahtar:v1';
const kayitAad = (id: string) => `ysn-kasa:kayit:v1:${id}`;

const enc = new TextEncoder();
const dec = new TextDecoder();

type Bayt = Uint8Array<ArrayBuffer>;
const bayt = (n: number): Bayt => crypto.getRandomValues(new Uint8Array(n));
const utf8 = (s: string): Bayt => new Uint8Array(enc.encode(s));

function b64(u: Uint8Array): string {
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64Coz(s: string): Bayt {
  const ham = atob(s);
  const u = new Uint8Array(ham.length);
  for (let i = 0; i < ham.length; i++) u[i] = ham.charCodeAt(i);
  return u;
}

export class YanlisParola extends Error {
  constructor() {
    super('Ana parola yanlış.');
    this.name = 'YanlisParola';
  }
}

async function sarmaAnahtari(parola: string, tuz: Bayt, iter: number): Promise<CryptoKey> {
  const ham = await crypto.subtle.importKey('raw', utf8(parola.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: iter }, ham, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function gcmSifrele(anahtar: CryptoKey, duz: Bayt, aad: string): Promise<string> {
  const iv = bayt(12);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(aad) }, anahtar, duz));
  const hepsi = new Uint8Array(12 + ct.length);
  hepsi.set(iv);
  hepsi.set(ct, 12);
  return `v1.${b64(hepsi)}`;
}

async function gcmCoz(anahtar: CryptoKey, sifreli: string, aad: string): Promise<Bayt> {
  if (!sifreli.startsWith('v1.')) throw new Error('Bilinmeyen şifreleme biçimi.');
  const hepsi = b64Coz(sifreli.slice(3));
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: hepsi.subarray(0, 12), additionalData: utf8(aad) }, anahtar, hepsi.subarray(12)));
}

const kasaAnahtari = (ham: Bayt) => crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['encrypt', 'decrypt']);

async function sar(parola: string, ham: Bayt): Promise<KasaAyar> {
  const tuz = bayt(16);
  const sarili = await gcmSifrele(await sarmaAnahtari(parola, tuz, VARSAYILAN_ITER), ham, SARMA_AAD);
  return { tuz: b64(tuz), iter: VARSAYILAN_ITER, sarili };
}

async function hamAnahtar(parola: string, ayar: KasaAyar): Promise<Bayt> {
  try {
    return await gcmCoz(await sarmaAnahtari(parola, b64Coz(ayar.tuz), ayar.iter), ayar.sarili, SARMA_AAD);
  } catch {
    throw new YanlisParola();
  }
}

/** İlk kurulum: rastgele kasa anahtarı üretir, ana parolayla sarar. */
export async function kasaKur(parola: string): Promise<{ ayar: KasaAyar; anahtar: CryptoKey }> {
  const ham = bayt(32);
  try {
    return { ayar: await sar(parola, ham), anahtar: await kasaAnahtari(ham) };
  } finally {
    ham.fill(0);
  }
}

/** Kilidi açar. Parola yanlışsa `YanlisParola` fırlatır. */
export async function kasaAc(parola: string, ayar: KasaAyar): Promise<CryptoKey> {
  const ham = await hamAnahtar(parola, ayar);
  try {
    return await kasaAnahtari(ham);
  } finally {
    ham.fill(0);
  }
}

/** Ana parola değişimi: kasa anahtarı aynı kalır (kayıtlar yeniden şifrelenmez), yeni parola ve yeni tuzla sarılır. */
export async function yenidenSar(eskiParola: string, yeniParola: string, ayar: KasaAyar): Promise<KasaAyar> {
  const ham = await hamAnahtar(eskiParola, ayar);
  try {
    return await sar(yeniParola, ham);
  } finally {
    ham.fill(0);
  }
}

export async function kayitSifrele(anahtar: CryptoKey, id: string, icerik: KasaIcerik): Promise<string> {
  return gcmSifrele(anahtar, utf8(JSON.stringify(icerik)), kayitAad(id));
}

export async function kayitCoz(anahtar: CryptoKey, id: string, sifreli: string): Promise<KasaIcerik> {
  const o = JSON.parse(dec.decode(await gcmCoz(anahtar, sifreli, kayitAad(id)))) as Partial<KasaIcerik>;
  const m = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    baslik: m(o.baslik),
    kategori: o.kategori === 'eposta' || o.kategori === 'sosyal' || o.kategori === 'finans' || o.kategori === 'sunucu' ? o.kategori : 'diger',
    kullanici: m(o.kullanici),
    parola: m(o.parola),
    adres: m(o.adres),
    notlar: m(o.notlar),
    alanlar: Array.isArray(o.alanlar) ? o.alanlar.map((a) => ({ ad: m(a?.ad), deger: m(a?.deger), gizli: a?.gizli !== false })) : [],
    favori: o.favori === true,
    parolaTarihi: m(o.parolaTarihi),
  };
}

// ── Parola üretici ───────────────────────────────────────────

export interface UretimAyari {
  uzunluk: number;
  rakam: boolean;
  simge: boolean;
}

// Karıştırılan karakterler (l, I, 1, O, 0) bilerek yok: elle yazarken hata olmasın
const KUCUK = 'abcdefghijkmnopqrstuvwxyz';
const BUYUK = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const RAKAM = '23456789';
const SIMGE = '!@#$%*-_+=?';

/** Yansız rastgele sayı [0, n) */
function rastgele(n: number): number {
  const sinir = Math.floor(0x1_0000_0000 / n) * n;
  const kutu = new Uint32Array(1);
  do crypto.getRandomValues(kutu);
  while (kutu[0] >= sinir);
  return kutu[0] % n;
}

/** Seçilen her gruptan en az bir karakter içeren rastgele parola. */
export function parolaUret({ uzunluk, rakam, simge }: UretimAyari): string {
  const gruplar = [KUCUK, BUYUK, ...(rakam ? [RAKAM] : []), ...(simge ? [SIMGE] : [])];
  const hepsi = gruplar.join('');
  const n = Math.max(gruplar.length, Math.min(64, Math.floor(uzunluk)));
  const harfler = gruplar.map((g) => g[rastgele(g.length)]);
  while (harfler.length < n) harfler.push(hepsi[rastgele(hepsi.length)]);
  for (let i = harfler.length - 1; i > 0; i--) {
    const j = rastgele(i + 1);
    [harfler[i], harfler[j]] = [harfler[j], harfler[i]];
  }
  return harfler.join('');
}

/** Kaba güç tahmini (0–4): uzunluk ve karakter çeşitliliği. Ana parola ekranında yönlendirme içindir. */
export function parolaGucu(p: string): number {
  if (!p) return 0;
  const cesit = [/[a-zçğıöşü]/, /[A-ZÇĞİÖŞÜ]/, /\d/, /[^\p{L}\d]/u].filter((r) => r.test(p)).length;
  const tekrarsiz = new Set(p).size;
  let puan = p.length >= 20 ? 4 : p.length >= 16 ? 3 : p.length >= 12 ? 2 : p.length >= 8 ? 1 : 0;
  if (cesit <= 1) puan -= 1;
  if (tekrarsiz < p.length / 2) puan -= 1;
  return Math.max(p.length ? 1 : 0, Math.min(4, puan));
}
