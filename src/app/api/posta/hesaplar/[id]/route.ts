import { requireRole } from '@/lib/admin-auth';
import { basari, hata, hesapGirdisiDogrula, jsonGovde, kimlik } from '@/lib/posta/api';
import { hesapGenel, hesapGuncelle, hesapKaydi, hesapSil, okunmamisSayaclari } from '@/lib/posta/depo';
import { ANAHTAR_YOK_MESAJI, anahtarVar, parolaSakla } from '@/lib/posta/sifre';

/**
 * PUT: hesabı günceller (boş parola = kayıtlı parola korunur).
 * DELETE: hesabı ve yereldeki iletilerini/eklerini siler; sunucudaki posta kutusuna dokunulmaz.
 */
export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  if (!id || !hesapKaydi(id)) return hata('Hesap bulunamadı.', 404);
  if (!anahtarVar()) return hata(ANAHTAR_YOK_MESAJI, 503);
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const d = hesapGirdisiDogrula(govde);
  if ('error' in d) return hata(d.error);
  try {
    hesapGuncelle(id, {
      ...d.yazim,
      imapPassSifreli: d.imapPass ? parolaSakla(d.imapPass) : undefined,
      smtpPassSifreli: d.smtpPass ? parolaSakla(d.smtpPass) : undefined,
    });
  } catch (e) {
    return hata(e instanceof Error && e.message === ANAHTAR_YOK_MESAJI ? e.message : 'Hesap kaydedilemedi.', 500);
  }
  return basari({ hesap: hesapGenel(hesapKaydi(id)!, okunmamisSayaclari()[id] ?? 0) });
}

export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  const h = id ? hesapKaydi(id) : null;
  if (!id || !h) return hata('Hesap bulunamadı.', 404);
  const genel = hesapGenel(h);
  hesapSil(id);
  return basari({ hesap: genel });
}
