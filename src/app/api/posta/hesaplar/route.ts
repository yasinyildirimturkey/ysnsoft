import { requireRole } from '@/lib/admin-auth';
import { basari, hata, hesapGirdisiDogrula, jsonGovde } from '@/lib/posta/api';
import { gercekBaglanti } from '@/lib/posta/baglanti';
import { hesapEkle, hesapGenel, hesapKaydi, hesapKayitlari, okunmamisSayaclari } from '@/lib/posta/depo';
import { ANAHTAR_YOK_MESAJI, anahtarVar, parolaSakla } from '@/lib/posta/sifre';

/**
 * Posta Merkezi hesapları (yalnız Süper Admin).
 * GET: hesap listesi (parolasız) + anahtarVar + gercekBaglanti. POST: yeni hesap (parolalar şifreli saklanır).
 */
export async function GET(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const sayac = okunmamisSayaclari();
  const hesaplar = hesapKayitlari().map((h) => hesapGenel(h, sayac[h.id] ?? 0));
  return basari({ hesaplar, anahtarVar: anahtarVar(), gercekBaglanti: gercekBaglanti() });
}

export async function POST(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  if (!anahtarVar()) return hata(ANAHTAR_YOK_MESAJI, 503);
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const d = hesapGirdisiDogrula(govde);
  if ('error' in d) return hata(d.error);
  if (!d.imapPass) return hata('IMAP parolası gerekli.');
  // SMTP parolası boşsa ve kullanıcı aynıysa IMAP parolası kullanılır (çoğu barındırmada aynı posta kutusu parolası)
  const smtpPass = d.smtpPass || (d.yazim.smtpUser === d.yazim.imapUser ? d.imapPass : '');
  if (!smtpPass) return hata('SMTP parolası gerekli.');
  try {
    const id = hesapEkle({ ...d.yazim, imapPassSifreli: parolaSakla(d.imapPass), smtpPassSifreli: parolaSakla(smtpPass) });
    return basari({ hesap: hesapGenel(hesapKaydi(id)!) }, 201);
  } catch (e) {
    return hata(e instanceof Error && e.message === ANAHTAR_YOK_MESAJI ? e.message : 'Hesap kaydedilemedi.', 500);
  }
}
