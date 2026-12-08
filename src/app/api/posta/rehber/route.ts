import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import { rehberEkle, rehberKisileri, rehberOnerileri } from '@/lib/posta/depo';
import type { RehberKisiGirdisi } from '@/lib/posta/tipler';

/** GET /api/posta/rehber → kayıtlı kişiler + iletilerden otomatik keşfedilen önemli adresler */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  return basari({
    kisiler: rehberKisileri(),
    oneriler: rehberOnerileri(40),
  });
}

/** POST /api/posta/rehber → tek kişi ekle/güncelle veya { toplu: [...] } ile çoklu içe aktar */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  try {
    if (Array.isArray(govde.toplu)) {
      let eklenen = 0;
      for (const item of govde.toplu.slice(0, 100)) {
        if (!item || typeof item !== 'object') continue;
        const g = item as Partial<RehberKisiGirdisi>;
        if (typeof g.email !== 'string' || !g.email.includes('@')) continue;
        rehberEkle({
          ad: typeof g.ad === 'string' && g.ad.trim() ? g.ad.trim() : g.email.split('@')[0],
          email: g.email,
          sirket: typeof g.sirket === 'string' ? g.sirket : null,
          telefon: typeof g.telefon === 'string' ? g.telefon : null,
          grup: typeof g.grup === 'string' ? g.grup : 'Müşteri',
          vip: Boolean(g.vip),
          site: typeof g.site === 'string' ? g.site : null,
          notlar: typeof g.notlar === 'string' ? g.notlar : null,
        });
        eklenen += 1;
      }
      return basari({ eklenen, kisiler: rehberKisileri(), oneriler: rehberOnerileri(40) });
    }

    const email = typeof govde.email === 'string' ? govde.email.trim() : '';
    const ad = typeof govde.ad === 'string' ? govde.ad.trim() : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return hata('Geçerli bir e-posta adresi girin.');
    const kisi = rehberEkle({
      ad: ad || email.split('@')[0],
      email,
      sirket: typeof govde.sirket === 'string' ? govde.sirket : null,
      telefon: typeof govde.telefon === 'string' ? govde.telefon : null,
      grup: typeof govde.grup === 'string' ? govde.grup : 'Müşteri',
      vip: Boolean(govde.vip),
      site: typeof govde.site === 'string' ? govde.site : null,
      notlar: typeof govde.notlar === 'string' ? govde.notlar : null,
    });
    return basari({ kisi, kisiler: rehberKisileri(), oneriler: rehberOnerileri(40) });
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'Kişi kaydedilemedi.');
  }
}
