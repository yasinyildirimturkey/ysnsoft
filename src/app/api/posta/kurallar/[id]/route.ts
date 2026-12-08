import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, kimlik } from '@/lib/posta/api';
import { kategoriKurallari, kuralSil } from '@/lib/posta/depo';

/** DELETE /api/posta/kurallar/[id] → kuralı siler ve elle değiştirilmemiş iletileri yeniden sınıflar */
export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz kural kimliği.');
  const silindi = kuralSil(id);
  if (!silindi) return hata('Kural bulunamadı.', 404);
  return basari({ kurallar: kategoriKurallari() });
}
