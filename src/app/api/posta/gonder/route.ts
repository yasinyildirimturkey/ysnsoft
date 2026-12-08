import { getAdminSession, requireRole } from '@/lib/admin-auth';
import { basari, hata, kimlik } from '@/lib/posta/api';
import { AZAMI_EK_BAYT, GonderimHatasi, postaGonder, type YuklenenEk } from '@/lib/posta/gonder';
import { rateLimit } from '@/lib/rate-limit';

/**
 * POST multipart/form-data: hesapId, kime, cc?, bcc?, konu, metin, yanitlananId?, tur? ('yanit' | 'ilet'), iletEkleri? ('1'), ekler (File, çoklu).
 * Kilitliyken gönderilmez, 'SIMULATED' olarak Gönderilenler'e yazılır.
 */
export async function POST(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const kim = getAdminSession(request)?.email ?? 'bilinmeyen';
  const bekle = rateLimit('posta-gonder', kim, 30, 10 * 60_000);
  if (bekle) return hata(`Çok fazla gönderim. ${bekle} saniye sonra yeniden deneyin.`, 429);

  // Gövde ayrıştırılmadan önce kaba boyut denetimi (ekler + form alanları için pay)
  const uzunluk = Number(request.headers.get('content-length') || 0);
  if (uzunluk > AZAMI_EK_BAYT + 2 * 1024 * 1024) return hata('Ekler toplamı en çok 20 MB olabilir.', 413);

  let form: FormData;
  try { form = await request.formData(); } catch { return hata('Geçersiz form verisi.'); }
  const alan = (ad: string) => { const v = form.get(ad); return typeof v === 'string' ? v : ''; };

  const hesapId = kimlik(alan('hesapId'));
  if (!hesapId) return hata('Gönderen hesap seçin.');
  const yanitlananHam = alan('yanitlananId');
  const yanitlananId = yanitlananHam ? kimlik(yanitlananHam) : null;
  if (yanitlananHam && !yanitlananId) return hata('Geçersiz yanıtlanan ileti.');
  const turHam = alan('tur');
  const tur = turHam === 'yanit' || turHam === 'ilet' ? turHam : null;

  const dosyalar = form.getAll('ekler').filter((v): v is File => typeof v === 'object' && v !== null && typeof (v as File).arrayBuffer === 'function');
  if (dosyalar.length > 20) return hata('En çok 20 ek gönderilebilir.');
  if (dosyalar.reduce((t, f) => t + f.size, 0) > AZAMI_EK_BAYT) return hata('Ekler toplamı en çok 20 MB olabilir.', 413);
  const ekler: YuklenenEk[] = [];
  for (const f of dosyalar) {
    if (!f.size && !f.name) continue;
    ekler.push({ ad: f.name || 'ek', tur: f.type || null, icerik: Buffer.from(await f.arrayBuffer()) });
  }

  const temaHam = alan('tema');
  const tema =
    temaHam === 'kurumsal' || temaHam === 'koyu' || temaHam === 'minimal' || temaHam === 'yanit' || temaHam === 'duz' ? temaHam : 'duz';

  try {
    const r = await postaGonder({
      hesapId, kime: alan('kime'), cc: alan('cc'), bcc: alan('bcc'), konu: alan('konu'), metin: alan('metin'),
      yanitlananId, tur, iletEkleri: alan('iletEkleri') === '1',
      tema,
      ustEtiket: alan('ustEtiket') || null,
      butonMetin: alan('butonMetin') || null,
      butonUrl: alan('butonUrl') || null,
      imza: alan('imza') === '1',
      ekler,
    });
    return basari({ durum: r.durum, iletiId: r.iletiId });
  } catch (e) {
    if (e instanceof GonderimHatasi) return hata(e.message, e.durumKodu);
    return hata('Gönderim sırasında beklenmeyen bir hata oluştu.', 500);
  }
}
