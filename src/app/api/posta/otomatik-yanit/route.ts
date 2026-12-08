import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { otomatikYanitKaydet, otomatikYanitListesi } from '@/lib/posta/otomatik-yanit';

/** GET /api/posta/otomatik-yanit → tüm hesapların otomatik yanıt ayarları */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  return basari({ ayarlar: otomatikYanitListesi() });
}

/** PUT /api/posta/otomatik-yanit → tek hesap için otomatik yanıt ayarını kaydet */
export async function PUT(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const hesapId = kimlik(govde.hesapId);
  if (!hesapId) return hata('Geçerli bir hesap seçin.');
  const ayar = otomatikYanitKaydet({
    hesapId,
    aktif: Boolean(govde.aktif),
    konu: typeof govde.konu === 'string' ? govde.konu : undefined,
    metin: typeof govde.metin === 'string' ? govde.metin : undefined,
    baslangicTarihi: typeof govde.baslangicTarihi === 'string' ? govde.baslangicTarihi : null,
    bitisTarihi: typeof govde.bitisTarihi === 'string' ? govde.bitisTarihi : null,
  });
  return basari({ ayar, ayarlar: otomatikYanitListesi() });
}
