/**
 * Posta kutusu parolalarının şifrelenmesi (YALNIZCA SUNUCU). KGLEX `posta-parola.ts` + `crypto.ts` deseni:
 * AES-256-GCM, saklanan biçim `v1:<iv>:<etiket>:<veri>` (base64).
 *
 * Anahtar ortam değişkeninden gelir: POSTA_SIFRE_ANAHTARI (en az 32 karakter). 32 baytlık anahtar scrypt ile türetilir.
 * Fail closed: anahtar yoksa parola KAYDEDİLMEZ (hata döner); bilinen varsayılan anahtar YOKTUR.
 * Parolalar hiçbir zaman günlüğe, hata iletisine ya da tarayıcıya yazılmaz.
 */
import crypto from 'node:crypto';

const ONEK = 'v1:';
const TUZ = 'ysnsoft-posta-merkezi-v1';

export const ANAHTAR_YOK_MESAJI = 'Posta parolaları şifrelenemiyor: sunucuda POSTA_SIFRE_ANAHTARI tanımlı değil (en az 32 karakter). Hesap kaydedilmedi.';

let onbellek: { ham: string; anahtar: Buffer } | null = null;

function anahtar(): Buffer | null {
  const ham = process.env.POSTA_SIFRE_ANAHTARI?.trim() || '';
  if (ham.length < 32) return null;
  if (onbellek?.ham === ham) return onbellek.anahtar;
  const turetilen = crypto.scryptSync(ham, TUZ, 32);
  onbellek = { ham, anahtar: turetilen };
  return turetilen;
}

/** Şifreleme anahtarı tanımlı mı? */
export function anahtarVar(): boolean {
  return anahtar() !== null;
}

export function sifreliMi(saklanan: string | null | undefined): boolean {
  return typeof saklanan === 'string' && saklanan.startsWith(ONEK);
}

/** Veritabanına yazılacak şifreli hâl. Anahtar yoksa hata fırlatır (fail closed). Boş parola boş kalır. */
export function parolaSakla(duz: string): string {
  if (!duz) return '';
  const k = anahtar();
  if (!k) throw new Error(ANAHTAR_YOK_MESAJI);
  const iv = crypto.randomBytes(12);
  const sifre = crypto.createCipheriv('aes-256-gcm', k, iv);
  const veri = Buffer.concat([sifre.update(duz, 'utf8'), sifre.final()]);
  return `${ONEK}${iv.toString('base64')}:${sifre.getAuthTag().toString('base64')}:${veri.toString('base64')}`;
}

/** Bağlanırken kullanılacak düz hâl. Çözülemezse (anahtar yok/değişti) boş döner: bağlantı "kimlik hatası" verir. */
export function parolaCoz(saklanan: string | null | undefined): string {
  const s = String(saklanan ?? '');
  if (!sifreliMi(s)) return '';
  const k = anahtar();
  if (!k) return '';
  try {
    const [, iv, etiket, veri] = s.split(':');
    const coz = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(iv, 'base64'));
    coz.setAuthTag(Buffer.from(etiket, 'base64'));
    return Buffer.concat([coz.update(Buffer.from(veri, 'base64')), coz.final()]).toString('utf8');
  } catch {
    return '';
  }
}
