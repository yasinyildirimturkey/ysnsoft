import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { hesapSenkron, tumunuSenkronla } from '@/lib/posta/senkron';

/**
 * Elle senkron: gövde { hesapId?: number } (yoksa bütün aktif hesaplar).
 * Kilitliyken (yerel ortam) bağlanılmaz; her hesap için kilit iletisi `error` olarak döner.
 */
export async function POST(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = (await jsonGovde(request)) ?? {};
  if (govde.hesapId !== undefined && govde.hesapId !== null) {
    const id = kimlik(govde.hesapId);
    if (!id) return hata('Geçersiz hesap.');
    return basari({ sonuc: [await hesapSenkron(id)] });
  }
  return basari({ sonuc: await tumunuSenkronla() });
}
