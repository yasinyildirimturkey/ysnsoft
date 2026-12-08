import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import { kategoriKurallari, kuralEkle, yenidenSinifla } from '@/lib/posta/depo';
import { gecerliKategori } from '@/lib/posta/kategori';

/** GET /api/posta/kurallar → gönderen/alan kategori kuralları listesi */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  return basari({ kurallar: kategoriKurallari() });
}

/**
 * POST /api/posta/kurallar
 * - { yeniden: true } → elle değiştirilmemiş tüm gelen iletileri yeniden sınıflar.
 * - { gonderen: string, kategori: PostaKategori } → kural ekler/günceller ve mevcut iletilere uygular.
 */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  if (govde.yeniden === true) {
    const sonuc = yenidenSinifla();
    return basari({ ...sonuc, kurallar: kategoriKurallari() });
  }

  const gonderen = typeof govde.gonderen === 'string' ? govde.gonderen.trim() : '';
  const kategori = gecerliKategori(govde.kategori);
  if (!gonderen || !gonderen.includes('@')) return hata('Geçerli bir e-posta adresi veya @alan.adi girin.');
  if (!kategori) return hata('Geçersiz kategori.');

  try {
    const { kural, uygulanan } = kuralEkle(gonderen, kategori);
    return basari({ kural, uygulanan, kurallar: kategoriKurallari() });
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Kural eklenemedi.');
  }
}
