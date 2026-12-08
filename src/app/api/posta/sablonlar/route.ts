import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import { ozelSablonlar, sablonEkle } from '@/lib/posta/depo';
import type { PostaTasarimTema } from '@/lib/posta/tipler';

/** GET /api/posta/sablonlar → kullanıcının kaydettiği özel şablonlar */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  return basari({ sablonlar: ozelSablonlar() });
}

/** POST /api/posta/sablonlar → yeni özel şablon kaydet */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const ad = typeof govde.ad === 'string' ? govde.ad.trim() : '';
  if (!ad) return hata('Şablon adı gerekli.');
  try {
    const sablon = sablonEkle({
      ad,
      kategori: typeof govde.kategori === 'string' ? govde.kategori : 'Özel',
      tema: govde.tema as PostaTasarimTema,
      ustEtiket: typeof govde.ustEtiket === 'string' ? govde.ustEtiket : null,
      konu: typeof govde.konu === 'string' ? govde.konu : '',
      metin: typeof govde.metin === 'string' ? govde.metin : '',
      butonMetin: typeof govde.butonMetin === 'string' ? govde.butonMetin : null,
      butonUrl: typeof govde.butonUrl === 'string' ? govde.butonUrl : null,
    });
    return basari({ sablon, sablonlar: ozelSablonlar() });
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Şablon kaydedilemedi.');
  }
}
