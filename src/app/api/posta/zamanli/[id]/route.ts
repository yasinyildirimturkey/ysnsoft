import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, kimlik } from '@/lib/posta/api';
import { zamanliGonderimler, zamanliSil } from '@/lib/posta/depo';

/** DELETE /api/posta/zamanli/[id] → zamanlı gönderimi iptal et / sil */
export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz kimlik.');
  const silindi = zamanliSil(id);
  if (!silindi) return hata('Kayıt bulunamadı.', 404);
  return basari({ zamanlilar: zamanliGonderimler() });
}
