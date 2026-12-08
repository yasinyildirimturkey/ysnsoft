import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import {
  etkinlikEkle,
  etkinlikGuncelle,
  etkinlikleriListele,
  etkinlikSil,
  takvimAyarlariKaydet,
  takvimAyarlariOku,
  type EtkinlikDurum,
} from '@/lib/posta/depo';

/** GET /api/posta/takvim — etkinlikleri ve genel takvim ayarlarını (tampon süre, çalışma saatleri) döner. */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  return basari({ etkinlikler: etkinlikleriListele(), ayarlar: takvimAyarlariOku() });
}

/** POST /api/posta/takvim — yeni etkinlik/toplantı ekler. */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  const baslik = typeof govde.baslik === 'string' ? govde.baslik.trim() : '';
  const baslangic = typeof govde.baslangic === 'string' ? govde.baslangic.trim() : '';
  const bitis = typeof govde.bitis === 'string' ? govde.bitis.trim() : '';
  if (!baslik) return hata('Etkinlik başlığı gerekli.');
  const bMs = Date.parse(baslangic);
  const sMs = Date.parse(bitis);
  if (!Number.isFinite(bMs) || !Number.isFinite(sMs) || sMs <= bMs) {
    return hata('Geçerli bir başlangıç ve bitiş zamanı seçin.');
  }

  const tamponHam = govde.tamponDk;
  const tamponDk =
    tamponHam === null || tamponHam === undefined || tamponHam === ''
      ? null
      : Number.isFinite(Number(tamponHam))
        ? Number(tamponHam)
        : null;

  const etkinlik = etkinlikEkle({
    baslik,
    baslangic: new Date(bMs).toISOString(),
    bitis: new Date(sMs).toISOString(),
    konum: typeof govde.konum === 'string' ? govde.konum : null,
    aciklama: typeof govde.aciklama === 'string' ? govde.aciklama : null,
    renk: typeof govde.renk === 'string' && /^#[0-9a-fA-F]{6}$/.test(govde.renk) ? govde.renk : '#0071E3',
    tamponDk,
    katilimcilar: typeof govde.katilimcilar === 'string' ? govde.katilimcilar : null,
    durum:
      govde.durum === 'ONAYLANDI' || govde.durum === 'TAMAMLANDI' || govde.durum === 'IPTAL'
        ? (govde.durum as EtkinlikDurum)
        : 'PLANLANDI',
    iletiId: govde.iletiId ? kimlik(govde.iletiId) : null,
    hesapId: govde.hesapId ? kimlik(govde.hesapId) : null,
  });
  return basari({ etkinlik, etkinlikler: etkinlikleriListele(), ayarlar: takvimAyarlariOku() });
}

/** PATCH /api/posta/takvim — genel takvim ayarlarını veya tek bir etkinliği günceller. */
export async function PATCH(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  if (govde.ayarlar && typeof govde.ayarlar === 'object') {
    const a = govde.ayarlar as Record<string, unknown>;
    const ayarlar = takvimAyarlariKaydet({
      varsayilanTamponDk: typeof a.varsayilanTamponDk === 'number' ? a.varsayilanTamponDk : undefined,
      calismaBaslangic: typeof a.calismaBaslangic === 'string' ? a.calismaBaslangic : undefined,
      calismaBitis: typeof a.calismaBitis === 'string' ? a.calismaBitis : undefined,
    });
    return basari({ ayarlar, etkinlikler: etkinlikleriListele() });
  }

  const id = kimlik(govde.id);
  if (!id) return hata('Geçersiz etkinlik kimliği.');
  const tamponHam = govde.tamponDk;
  const tamponDk =
    tamponHam === undefined
      ? undefined
      : tamponHam === null || tamponHam === ''
        ? null
        : Number.isFinite(Number(tamponHam))
          ? Number(tamponHam)
          : undefined;
  const guncel = etkinlikGuncelle(id, {
    durum:
      govde.durum === 'PLANLANDI' || govde.durum === 'ONAYLANDI' || govde.durum === 'TAMAMLANDI' || govde.durum === 'IPTAL'
        ? (govde.durum as EtkinlikDurum)
        : undefined,
    tamponDk,
    baslik: typeof govde.baslik === 'string' ? govde.baslik : undefined,
    konum: typeof govde.konum === 'string' || govde.konum === null ? (govde.konum as string | null) : undefined,
    katilimcilar:
      typeof govde.katilimcilar === 'string' || govde.katilimcilar === null
        ? (govde.katilimcilar as string | null)
        : undefined,
  });
  if (!guncel) return hata('Etkinlik bulunamadı.', 404);
  return basari({ etkinlik: guncel, etkinlikler: etkinlikleriListele(), ayarlar: takvimAyarlariOku() });
}

/** DELETE /api/posta/takvim?id=123 — etkinliği siler. */
export async function DELETE(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik(request.nextUrl.searchParams.get('id'));
  if (!id) return hata('Geçersiz etkinlik kimliği.');
  etkinlikSil(id);
  return basari({ etkinlikler: etkinlikleriListele(), ayarlar: takvimAyarlariOku() });
}
