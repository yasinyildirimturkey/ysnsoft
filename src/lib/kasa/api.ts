/** /api/kasa/* rotalarının ortak yardımcıları (YALNIZCA SUNUCU): yanıt biçimi ve girdi doğrulaması. */
import { NextResponse } from 'next/server';
import { ASGARI_ITER, AZAMI_ITER, SIFRELI_BICIM, UUID_BICIM, type KasaAyar } from '@/lib/kasa/tipler';

const NO_STORE = { 'Cache-Control': 'no-store' };

export const basari = <T extends Record<string, unknown>>(veri: T, status = 200) => NextResponse.json({ success: true, ...veri }, { status, headers: NO_STORE });
export const hata = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status, headers: NO_STORE });

/** Gövde en çok ~8 MB (toplu içe aktarma); JSON nesnesi değilse null. */
export async function jsonGovde(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const metin = await request.text();
    if (metin.length > 8_000_000) return null;
    const g: unknown = JSON.parse(metin);
    return g && typeof g === 'object' && !Array.isArray(g) ? (g as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const sifreliMi = (v: unknown): v is string => typeof v === 'string' && SIFRELI_BICIM.test(v);
export const uuidMi = (v: unknown): v is string => typeof v === 'string' && UUID_BICIM.test(v);

export function ayarDogrula(g: Record<string, unknown>): KasaAyar | null {
  const { tuz, iter, sarili } = g;
  if (typeof tuz !== 'string' || !/^[A-Za-z0-9+/]{22}==$/.test(tuz)) return null;
  if (typeof iter !== 'number' || !Number.isInteger(iter) || iter < ASGARI_ITER || iter > AZAMI_ITER) return null;
  if (!sifreliMi(sarili) || sarili.length > 200) return null;
  return { tuz, iter, sarili };
}
