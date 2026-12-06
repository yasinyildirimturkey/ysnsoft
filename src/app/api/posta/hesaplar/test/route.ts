import { getAdminSession, requireRole } from '@/lib/admin-auth';
import { basari, hata, hesapGirdisiDogrula, jsonGovde, kimlik } from '@/lib/posta/api';
import { gercekBaglanti, hataMetni, imapDogrula, KILIT_MESAJI, smtpDogrula } from '@/lib/posta/baglanti';
import { hesapKaydi } from '@/lib/posta/depo';
import { parolaCoz } from '@/lib/posta/sifre';
import { rateLimit } from '@/lib/rate-limit';

/**
 * Bağlantı testi: gövde HesapGirdisi (+ düzenlemede `id`; boş parola kayıtlıdan alınır).
 * Kilitliyken bağlanılmaz; her iki alan kilit iletisiyle döner. Parolalar yanıta ya da hata iletisine girmez.
 */
export async function POST(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const d = hesapGirdisiDogrula(govde);
  if ('error' in d) return hata(d.error);
  if (!gercekBaglanti()) return basari({ imap: { ok: false, error: KILIT_MESAJI }, smtp: { ok: false, error: KILIT_MESAJI } });

  const kim = getAdminSession(request)?.email ?? 'bilinmeyen';
  const bekle = rateLimit('posta-test', kim, 15, 10 * 60_000);
  if (bekle) return hata(`Çok fazla bağlantı testi. ${bekle} saniye sonra yeniden deneyin.`, 429);

  const id = kimlik(govde.id);
  const kayit = id ? hesapKaydi(id) : null;
  if (id && !kayit) return hata('Hesap bulunamadı.', 404);
  const imapPass = d.imapPass || (kayit ? parolaCoz(kayit.imapPassSifreli) : '');
  const smtpPass = d.smtpPass || (kayit ? parolaCoz(kayit.smtpPassSifreli) : '') || (d.yazim.smtpUser === d.yazim.imapUser ? imapPass : '');

  const y = d.yazim;
  const [imap, smtp] = await Promise.all([
    imapPass
      ? imapDogrula({ host: y.imapHost, port: y.imapPort, secure: y.imapSecure, user: y.imapUser, pass: imapPass })
        .then(() => ({ ok: true })).catch((e) => ({ ok: false, error: hataMetni(e, 'IMAP', [imapPass]) }))
      : Promise.resolve({ ok: false, error: 'IMAP parolası gerekli.' }),
    smtpPass
      ? smtpDogrula({ host: y.smtpHost, port: y.smtpPort, secure: y.smtpSecure, user: y.smtpUser, pass: smtpPass })
        .then(() => ({ ok: true })).catch((e) => ({ ok: false, error: hataMetni(e, 'SMTP', [smtpPass]) }))
      : Promise.resolve({ ok: false, error: 'SMTP parolası gerekli.' }),
  ]);
  return basari({ imap, smtp });
}
