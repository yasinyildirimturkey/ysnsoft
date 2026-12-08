/**
 * /api/posta/* rotalarının ortak yardımcıları (YALNIZCA SUNUCU): yanıt biçimi, kimlik ayrıştırma, hesap girdisi doğrulaması.
 * Yanıt biçimi tipler.ts'deki sözleşmeyle aynıdır: başarı `{ success: true, ... }`, hata `{ success: false, error }`.
 */
import { NextResponse } from 'next/server';
import type { HesapYazimi } from '@/lib/posta/depo';
import type { HesapGirdisi, SmtpGuvenlik } from '@/lib/posta/tipler';

export const NO_STORE = { 'Cache-Control': 'no-store' };

export const basari = <T extends Record<string, unknown>>(veri: T, status = 200) => NextResponse.json({ success: true, ...veri }, { status, headers: NO_STORE });
export const hata = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status, headers: NO_STORE });

/** Pozitif tam sayı kimlik; değilse null. */
export function kimlik(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d{1,12}$/.test(v.trim()) ? Number(v) : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function jsonGovde(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const g = await request.json();
    return g && typeof g === 'object' && !Array.isArray(g) ? (g as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/i;
const EPOSTA = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

const metin = (v: unknown, azami: number) => (typeof v === 'string' ? v.trim().slice(0, azami) : '');
const port = (v: unknown, varsayilan: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 65535 ? n : varsayilan;
};

export interface DogrulanmisHesap { yazim: Omit<HesapYazimi, 'imapPassSifreli' | 'smtpPassSifreli'>; imapPass: string; smtpPass: string }

/** HesapGirdisi'ni doğrular ve temizler. Hata varsa Türkçe ileti döner. Parolalar olduğu gibi (boş = değişmesin) döner. */
export function hesapGirdisiDogrula(g: Partial<HesapGirdisi> & Record<string, unknown>): DogrulanmisHesap | { error: string } {
  const etiket = metin(g.etiket, 60);
  const email = metin(g.email, 254);
  const imapHost = metin(g.imapHost, 253).replace(/^[a-z]+:\/\//i, '').replace(/[/:].*$/, '');
  const smtpHost = metin(g.smtpHost, 253).replace(/^[a-z]+:\/\//i, '').replace(/[/:].*$/, '');
  const imapUser = metin(g.imapUser, 254) || email;
  const smtpUser = metin(g.smtpUser, 254) || imapUser;
  if (!etiket) return { error: 'Hesap etiketi gerekli.' };
  if (!EPOSTA.test(email)) return { error: 'Geçerli bir e-posta adresi girin.' };
  if (!imapHost || !HOST.test(imapHost)) return { error: 'Geçerli bir IMAP sunucusu girin (ör. mail.ornek.com).' };
  if (!smtpHost || !HOST.test(smtpHost)) return { error: 'Geçerli bir SMTP sunucusu girin (ör. mail.ornek.com).' };
  if (/[\r\n]/.test(imapUser + smtpUser)) return { error: 'Kullanıcı adı geçersiz.' };
  const renk = typeof g.renk === 'string' && /^#[0-9a-f]{6}$/i.test(g.renk) ? g.renk.toLowerCase() : undefined;
  const smtpSecure: SmtpGuvenlik = g.smtpSecure === 'ssl' || g.smtpSecure === 'starttls' ? g.smtpSecure : 'auto';
  const gonderenAd = metin(g.gonderenAd, 120).replace(/["\r\n<>]/g, '') || null;
  const logoHam = metin(g.logoUrl, 500);
  const logoUrl = logoHam && /^https?:\/\//i.test(logoHam) ? logoHam : null;
  const imzaUnvan = metin(g.imzaUnvan, 120) || null;
  const imzaTelefon = metin(g.imzaTelefon, 40) || null;
  const webHam = metin(g.imzaWeb, 200);
  const imzaWeb = webHam ? (/^https?:\/\//i.test(webHam) ? webHam : `https://${webHam}`) : null;
  const gmailMi = (h: string) => /(?:^|\.)(?:gmail|googlemail)\.com$/i.test(h);
  const parolaTemizle = (raw: unknown, host: string) => {
    const s = typeof raw === 'string' ? raw.slice(0, 512) : '';
    // Google 16 haneli Uygulama Parolaları "xxxx xxxx xxxx xxxx" biçiminde kopyalanır; boşlukları temizle
    if (gmailMi(host) && /^\s*[a-z]{4}(?:\s+[a-z]{4}){3}\s*$/i.test(s)) {
      return s.replace(/\s+/g, '');
    }
    return s;
  };
  const imapPass = parolaTemizle(g.imapPass, imapHost);
  const smtpPass = parolaTemizle(g.smtpPass, smtpHost);
  return {
    yazim: {
      etiket, email, gonderenAd, renk,
      imapHost, imapPort: port(g.imapPort, 993), imapSecure: g.imapSecure !== false, imapUser,
      smtpHost, smtpPort: port(g.smtpPort, 587), smtpSecure, smtpUser,
      aktif: g.aktif !== false, varsayilan: g.varsayilan === true,
      logoUrl, imzaUnvan, imzaTelefon, imzaWeb,
    },
    imapPass,
    smtpPass,
  };
}
