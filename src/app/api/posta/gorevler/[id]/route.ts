import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { gorevGuncelle, gorevlerListesi, gorevSil } from '@/lib/posta/depo';

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz görev kimliği.');
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const gorev = gorevGuncelle(id, {
    baslik: typeof govde.baslik === 'string' ? govde.baslik : undefined,
    notlar: typeof govde.notlar === 'string' || govde.notlar === null ? (govde.notlar as string | null) : undefined,
    oncelik: govde.oncelik === 'YUKSEK' || govde.oncelik === 'NORMAL' ? govde.oncelik : undefined,
    sonTarih: typeof govde.sonTarih === 'string' || govde.sonTarih === null ? (govde.sonTarih as string | null) : undefined,
    tamamlandi: typeof govde.tamamlandi === 'boolean' ? govde.tamamlandi : undefined,
  });
  if (!gorev) return hata('Görev bulunamadı.', 404);
  return basari({ gorev, gorevler: gorevlerListesi() });
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz görev kimliği.');
  gorevSil(id);
  return basari({ gorevler: gorevlerListesi() });
}
