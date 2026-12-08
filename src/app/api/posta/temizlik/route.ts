import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { gonderenTemizle, temizlikGonderenleri } from '@/lib/posta/depo';

function idlerCoz(ham: string | null): number[] | null {
  if (!ham) return null;
  const list = ham
    .split(',')
    .map((x) => kimlik(x.trim()))
    .filter((x): x is number => x !== null);
  return list.length ? list : null;
}

/** GET /api/posta/temizlik — gelen kutusunda en çok ileti biriktiren gönderenleri listeler. */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const p = request.nextUrl.searchParams;
  const hesapHam = p.get('hesapId');
  const hesapId = hesapHam ? kimlik(hesapHam) : null;
  const hesapIdler = hesapId ? null : idlerCoz(p.get('hesapIdler'));
  const gonderenler = temizlikGonderenleri({ hesapId, hesapIdler, limit: 35 });
  return basari({ gonderenler });
}

const ISLEMLER = new Set(['arsivle', 'cope-at', 'okundu', 'onemsiz-kural']);

/** POST /api/posta/temizlik — { adres, islem, hesapId?, hesapIdler? } */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const adres = typeof govde.adres === 'string' ? govde.adres.trim().toLowerCase() : '';
  const islem = String(govde.islem || '');
  if (!adres || !adres.includes('@')) return hata('Geçerli bir gönderen adresi gerekli.');
  if (!ISLEMLER.has(islem)) return hata('Bilinmeyen temizlik işlemi.');

  const hesapId = govde.hesapId ? kimlik(govde.hesapId) : null;
  const hesapIdler =
    !hesapId && Array.isArray(govde.hesapIdler)
      ? govde.hesapIdler.map((x) => kimlik(x)).filter((x): x is number => x !== null)
      : null;

  const { etkilenen } = gonderenTemizle({
    adres,
    islem: islem as 'arsivle' | 'cope-at' | 'okundu' | 'onemsiz-kural',
    hesapId,
    hesapIdler,
  });
  return basari({ etkilenen });
}
