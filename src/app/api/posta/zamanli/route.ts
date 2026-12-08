import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { zamanliEkle, zamanliGonderimler } from '@/lib/posta/depo';
import { adresleriAyristir, GonderimHatasi } from '@/lib/posta/gonder';
import { zamanliKuyruguIsle } from '@/lib/posta/zamanli-kuyruk';
import type { PostaTasarimTema } from '@/lib/posta/tipler';

/** GET /api/posta/zamanli → zamanı gelenleri işler ve listeyi döndürür */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  await zamanliKuyruguIsle();
  return basari({ zamanlilar: zamanliGonderimler() });
}

/** POST /api/posta/zamanli → yeni zamanlanmış e-posta planlar */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  const hesapId = kimlik(govde.hesapId);
  if (!hesapId) return hata('Gönderen hesap seçin.');
  const kime = typeof govde.kime === 'string' ? govde.kime.trim() : '';
  const cc = typeof govde.cc === 'string' ? govde.cc.trim() : '';
  const bcc = typeof govde.bcc === 'string' ? govde.bcc.trim() : '';
  const konu = typeof govde.konu === 'string' ? govde.konu.trim() : '';
  const metin = typeof govde.metin === 'string' ? govde.metin : '';
  const gonderimZamani = typeof govde.gonderimZamani === 'string' ? govde.gonderimZamani : '';

  try {
    const alicilar = adresleriAyristir(kime, 'Kime');
    if (!alicilar.length) return hata('En az bir alıcı girin.');
    if (cc) adresleriAyristir(cc, 'Cc');
    if (bcc) adresleriAyristir(bcc, 'Bcc');
  } catch (e) {
    return hata(e instanceof GonderimHatasi ? e.message : 'Geçersiz alıcı adresi.');
  }

  const zamanMs = Date.parse(gonderimZamani);
  if (!Number.isFinite(zamanMs) || zamanMs < Date.now() - 60_000) {
    return hata('Geçerli bir ileri gönderim zamanı seçin.');
  }
  if (!konu && !metin.trim()) return hata('Konu ya da metin boş olamaz.');

  const temaHam = String(govde.tema || 'kurumsal');
  const tema: PostaTasarimTema =
    temaHam === 'kurumsal' || temaHam === 'koyu' || temaHam === 'minimal' || temaHam === 'yanit' || temaHam === 'duz' ? temaHam : 'kurumsal';

  const kayit = zamanliEkle({
    hesapId,
    kime,
    cc: cc || null,
    bcc: bcc || null,
    konu,
    metin,
    tema,
    ustEtiket: typeof govde.ustEtiket === 'string' ? govde.ustEtiket : null,
    butonMetin: typeof govde.butonMetin === 'string' ? govde.butonMetin : null,
    butonUrl: typeof govde.butonUrl === 'string' ? govde.butonUrl : null,
    imza: Boolean(govde.imza),
    gonderimZamani: new Date(zamanMs).toISOString(),
  });
  return basari({ kayit, zamanlilar: zamanliGonderimler() }, 201);
}
