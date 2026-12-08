import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { iletiKategoriGuncelle } from '@/lib/posta/depo';
import { gecerliKategori } from '@/lib/posta/kategori';

/**
 * PATCH /api/posta/iletiler/[id]/kategori
 * Gövde: { kategori: PostaKategori | null, herZaman?: boolean, kapsam?: 'ADRES' | 'ALAN' }
 * kategori = null → elle seçimi kaldırır ve iletiyi otomatik sınıflamaya döndürür.
 */
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz ileti kimliği.');
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  const katHam = govde.kategori;
  const kategori = katHam === null || katHam === '' ? null : gecerliKategori(katHam);
  if (katHam !== null && katHam !== '' && !kategori) return hata('Geçersiz kategori.');

  const herZaman = Boolean(govde.herZaman);
  const kapsam = govde.kapsam === 'ALAN' ? 'ALAN' : 'ADRES';

  try {
    const sonuc = iletiKategoriGuncelle(id, kategori, { herZaman, kapsam });
    if (!sonuc) return hata('İleti bulunamadı.', 404);
    return basari(sonuc);
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Kategori güncellenemedi.');
  }
}
