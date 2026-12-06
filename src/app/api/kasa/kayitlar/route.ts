import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, sifreliMi, uuidMi } from '@/lib/kasa/api';
import { kayitEkle } from '@/lib/kasa/depo';

/** POST: bir ya da (içe aktarmada) en çok 500 şifreli kaydı tek işlemde ekler. */
export async function POST(request: Request) {
  const denied = requireRole(request, 'kasa', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  const liste = govde?.kayitlar;
  if (!Array.isArray(liste) || liste.length < 1 || liste.length > 500) return hata('Geçersiz istek.');
  const girdiler: { id: string; veri: string }[] = [];
  for (const k of liste as unknown[]) {
    const o = k && typeof k === 'object' ? (k as Record<string, unknown>) : null;
    if (!o || !uuidMi(o.id) || !sifreliMi(o.veri)) return hata('Geçersiz kayıt.');
    girdiler.push({ id: o.id, veri: o.veri });
  }
  const sonuc = kayitEkle(girdiler);
  if ('hata' in sonuc) {
    if (sonuc.hata === 'kasa-yok') return hata('Kasa henüz kurulmamış.', 409);
    if (sonuc.hata === 'dolu') return hata('Kasa kayıt sınırına ulaştı.', 409);
    return hata('Bu kayıt zaten var. Sayfayı yenileyin.', 409);
  }
  return basari({ kayitlar: sonuc.kayitlar }, 201);
}
