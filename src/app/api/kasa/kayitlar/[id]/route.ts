import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, sifreliMi, uuidMi } from '@/lib/kasa/api';
import { kayitGuncelle, kayitSil } from '@/lib/kasa/depo';

/**
 * PUT: şifreli kaydı günceller; `surum` sunucudakiyle aynı değilse 409 (başka sekmede/cihazda değişmiş).
 * DELETE: kaydı kalıcı olarak siler.
 */
export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'kasa', 'write');
  if (denied) return denied;
  const { id } = await ctx.params;
  const govde = await jsonGovde(request);
  if (!uuidMi(id) || !govde || !sifreliMi(govde.veri) || typeof govde.surum !== 'number' || !Number.isInteger(govde.surum)) return hata('Geçersiz istek.');
  const sonuc = kayitGuncelle(id, govde.veri, govde.surum);
  if (sonuc === 'yok') return hata('Kayıt bulunamadı.', 404);
  if (sonuc === 'cakisma') return hata('Bu kayıt başka bir yerde değişmiş. Sayfayı yenileyip yeniden deneyin.', 409);
  return basari({ kayit: sonuc });
}

export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'kasa', 'write');
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!uuidMi(id) || !kayitSil(id)) return hata('Kayıt bulunamadı.', 404);
  return basari({});
}
