/**
 * Yeni e-posta bildirimi (YALNIZCA SUNUCU). KGLEX `eposta-bildirim-maske.ts` + `yeniEpostaPush` kökenli.
 *
 * - Senkron başına TEK bildirim: "Yeni e-posta: <gönderen>" ya da "<n> yeni e-posta", bağlantı /posta.
 * - Doğrulama kodu / PIN / tek kullanımlık şifre / parola sıfırlama içeren iletinin konusu kilit ekranında görünmesin:
 *   yerine "Doğrulama kodu içeren e-posta" yazılır.
 * - Alıcılar: YALNIZ Posta Merkezi yetkisi olan (şu an yalnız Süper Admin) aktif kullanıcıların cihazları.
 *   Ortak zil listesine (data/notifications.json) yazılmaz: o liste bütün panel kullanıcılarına görünür ve
 *   gönderen/konu bilgisi Posta yetkisi olmayanlara sızardı.
 */
import { loadUsers } from '@/lib/admin-users';
import { can } from '@/lib/roles';
import { pushToUsers } from '@/lib/webpush';

const ANAHTAR = new RegExp([
  'doğrulama\\s*kod', 'dogrulama\\s*kod', 'onay\\s*kod', 'güvenlik\\s*kod', 'guvenlik\\s*kod', 'giriş\\s*kod', 'giris\\s*kod',
  'tek\\s*kullanımlık', 'tek\\s*kullanimlik', '\\bpin\\b', '\\bpin\\s*kod', '\\botp\\b', '\\b2fa\\b', 'iki\\s*adımlı', 'iki\\s*faktör',
  'şifre(?:niz|nizi|yi|nizin)?\\s*(?:sıfırla|yenile|değiştir)', 'şifre\\s*sıfırlama', 'parola(?:nız|nızı)?\\s*(?:sıfırla|yenile)', 'geçici\\s*şifre',
  'verification\\s*code', 'security\\s*code', 'login\\s*code', 'sign[-\\s]?in\\s*code', 'one[-\\s]?time\\s*(?:pass(?:word|code)|code)',
  'passcode', 'confirmation\\s*code', 'authentication\\s*code', 'reset\\s*(?:your\\s*)?password', 'password\\s*reset', 'your\\s*code\\s*is',
  'bestätigungscode', 'sicherheitscode', 'einmalpasswort', 'anmeldecode', 'passwort\\s*zurücksetzen',
].join('|'), 'i');

// Anahtar sözcük olmadan da: "kodunuz 416683", "code: 1234", "416683 is your … code" (19xx/20xx yıl sayılmaz)
const KOD_KALIBI = /(?:kod(?:u|unuz)?|code(?:\s+is)?|şifre(?:niz)?|parola(?:nız)?)\s*[:：-]?\s*(?!(?:19|20)\d{2}\b)\d{4,8}\b|\b(?!(?:19|20)\d{2}\b)\d{4,8}\s+(?:is\s+your|ist\s+ihr|sizin|kodunuz)/i;

export const MASKELI_KONU = 'Doğrulama kodu içeren e-posta';

const trKucuk = (s: string) => s.toLocaleLowerCase('tr-TR');

/** Konu ya da metnin başı doğrulama kodu / şifre içeriyor mu? */
export function hassasEpostaMi(konu: string | null | undefined, govde?: string | null): boolean {
  const k = String(konu || '');
  const g = String(govde || '').slice(0, 3000);
  return ANAHTAR.test(k) || ANAHTAR.test(trKucuk(k)) || KOD_KALIBI.test(k) || KOD_KALIBI.test(g) || KOD_KALIBI.test(trKucuk(g));
}

/** Bildirimde gösterilecek konu. */
export function bildirimKonusu(konu: string | null | undefined, govde?: string | null): string {
  if (hassasEpostaMi(konu, govde)) return MASKELI_KONU;
  return String(konu || '(konusuz)');
}

export interface YeniIletiOzeti { kimden: string; konu: string; govde: string }

/** Bildirim metni (saf; duman testi de kullanır). */
export function bildirimMetni(yeniler: YeniIletiOzeti[]): { title: string; body: string } {
  const ilk = yeniler[0];
  const tek = yeniler.length === 1;
  return {
    title: (tek ? `Yeni e-posta: ${ilk.kimden}` : `${yeniler.length} yeni e-posta`).slice(0, 120),
    body: (tek ? bildirimKonusu(ilk.konu, ilk.govde) : yeniler.slice(0, 3).map((y) => `${y.kimden}: ${bildirimKonusu(y.konu, y.govde)}`).join('\n')).slice(0, 400),
  };
}

/** Posta yetkisi olan aktif kullanıcıların cihazlarına tek anlık bildirim gönderir. Hata fırlatmaz. */
export async function yeniPostaBildir(hesapId: number, yeniler: YeniIletiOzeti[]): Promise<void> {
  if (!yeniler.length) return;
  try {
    const alicilar = loadUsers().filter((u) => u.status === 'active' && can(u.role, 'posta', 'read')).map((u) => u.email);
    if (!alicilar.length) return;
    const { title, body } = bildirimMetni(yeniler);
    await pushToUsers({ title, body, url: '/posta', tag: `posta-${hesapId}-${Date.now()}` }, alicilar);
  } catch { /* bildirim gitmese de senkron başarılıdır */ }
}
