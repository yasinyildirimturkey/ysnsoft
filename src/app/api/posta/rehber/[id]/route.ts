import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { rehberGuncelle, rehberKisileri, rehberOnerileri, rehberSil } from '@/lib/posta/depo';
import type { RehberKisiGirdisi } from '@/lib/posta/tipler';

export async function PUT(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz kişi kimliği.');
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  try {
    const kisi = rehberGuncelle(id, govde as Partial<RehberKisiGirdisi>);
    if (!kisi) return hata('Kişi bulunamadı.', 404);
    return basari({ kisi, kisiler: rehberKisileri(), oneriler: rehberOnerileri(40) });
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Kişi güncellenemedi.');
  }
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id) return hata('Geçersiz kişi kimliği.');
  rehberSil(id);
  return basari({ kisiler: rehberKisileri(), oneriler: rehberOnerileri(40) });
}
