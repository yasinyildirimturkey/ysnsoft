import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, kimlik } from '@/lib/posta/api';
import { ozelSablonlar, sablonSil } from '@/lib/posta/depo';

/** DELETE /api/posta/sablonlar/[id] → özel şablonu sil */
export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz şablon kimliği.');
  const silindi = sablonSil(id);
  if (!silindi) return hata('Şablon bulunamadı.', 404);
  return basari({ sablonlar: ozelSablonlar() });
}
