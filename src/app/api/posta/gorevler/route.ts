import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { gorevEkle, gorevlerListesi } from '@/lib/posta/depo';

/** GET /api/posta/gorevler → tüm posta görevleri */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  return basari({ gorevler: gorevlerListesi() });
}

/** POST /api/posta/gorevler → yeni görev oluştur */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const baslik = typeof govde.baslik === 'string' ? govde.baslik.trim() : '';
  if (!baslik) return hata('Görev başlığı gerekli.');
  try {
    const gorev = gorevEkle({
      baslik,
      iletiId: govde.iletiId ? kimlik(govde.iletiId) : null,
      hesapId: govde.hesapId ? kimlik(govde.hesapId) : null,
      notlar: typeof govde.notlar === 'string' ? govde.notlar : null,
      oncelik: govde.oncelik === 'YUKSEK' ? 'YUKSEK' : 'NORMAL',
      sonTarih: typeof govde.sonTarih === 'string' ? govde.sonTarih : null,
    });
    return basari({ gorev, gorevler: gorevlerListesi() });
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Görev eklenemedi.');
  }
}
