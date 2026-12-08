/**
 * Kullanıcı bazlı Posta bildirim tercihleri (YALNIZCA SUNUCU).
 * Kayıt: data/posta-bildirim-ayarlari.json (kullanıcı e-posta → BildirimAyarlari).
 */
import fs from 'node:fs';
import path from 'node:path';
import type { BildirimAyarlari, PostaKategori } from '@/lib/posta/tipler';

const DATA = path.join(/* turbopackIgnore: true */ process.cwd(), 'data');
const FILE = path.join(DATA, 'posta-bildirim-ayarlari.json');

export const VARSAYILAN_BILDIRIM_AYARLARI: BildirimAyarlari = {
  aktif: true,
  yalnizOnemli: true,
  konuGizle: false,
  sessizBaslangic: null,
  sessizBitis: null,
  kapaliHesaplar: [],
};

const ONEMSIZ_KATEGORILER = new Set<PostaKategori>(['TANITIM', 'SOSYAL', 'GEREKSIZ']);
const SAAT_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function tumunuOku(): Record<string, BildirimAyarlari> {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, BildirimAyarlari>) : {};
  } catch {
    return {};
  }
}

function tumunuYaz(harita: Record<string, BildirimAyarlari>) {
  fs.mkdirSync(DATA, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(harita, null, 2));
  fs.renameSync(tmp, FILE);
}

export function ayarlariTemizle(g: Partial<BildirimAyarlari> | null | undefined): BildirimAyarlari {
  const b = g ?? {};
  const sb = typeof b.sessizBaslangic === 'string' && SAAT_RE.test(b.sessizBaslangic) ? b.sessizBaslangic : null;
  const se = typeof b.sessizBitis === 'string' && SAAT_RE.test(b.sessizBitis) ? b.sessizBitis : null;
  const kapali = Array.isArray(b.kapaliHesaplar)
    ? [...new Set(b.kapaliHesaplar.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
    : [];
  return {
    aktif: b.aktif !== false,
    yalnizOnemli: b.yalnizOnemli !== false,
    konuGizle: b.konuGizle === true,
    sessizBaslangic: sb && se ? sb : null,
    sessizBitis: sb && se ? se : null,
    kapaliHesaplar: kapali,
  };
}

export function bildirimAyarlariniOku(userEmail: string): BildirimAyarlari {
  const key = userEmail.trim().toLowerCase();
  const kayit = tumunuOku()[key];
  return kayit ? ayarlariTemizle(kayit) : { ...VARSAYILAN_BILDIRIM_AYARLARI };
}

export function bildirimAyarlariniKaydet(userEmail: string, girdi: Partial<BildirimAyarlari>): BildirimAyarlari {
  const key = userEmail.trim().toLowerCase();
  const temiz = ayarlariTemizle(girdi);
  const harita = tumunuOku();
  harita[key] = temiz;
  tumunuYaz(harita);
  return temiz;
}

function dakika(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Europe/Istanbul saatine göre şu an sessiz saat aralığında mı? */
export function sessizSaatteMi(ayar: BildirimAyarlari, simdi = new Date()): boolean {
  if (!ayar.sessizBaslangic || !ayar.sessizBitis) return false;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(simdi);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const suan = h * 60 + m;
  const bas = dakika(ayar.sessizBaslangic);
  const bit = dakika(ayar.sessizBitis);
  if (bas === bit) return false;
  // Gece yarısını geçen aralık (ör. 22:00 - 08:00)
  if (bas > bit) return suan >= bas || suan < bit;
  return suan >= bas && suan < bit;
}

/** Bu kullanıcı bu hesap + kategori için anlık bildirim almalı mı? */
export function bildirimIzinliMi(
  ayar: BildirimAyarlari,
  hesapId: number,
  kategori?: PostaKategori | null,
  simdi = new Date(),
): boolean {
  if (!ayar.aktif) return false;
  if (ayar.kapaliHesaplar.includes(hesapId)) return false;
  if (sessizSaatteMi(ayar, simdi)) return false;
  if (ayar.yalnizOnemli && kategori && ONEMSIZ_KATEGORILER.has(kategori)) return false;
  return true;
}
