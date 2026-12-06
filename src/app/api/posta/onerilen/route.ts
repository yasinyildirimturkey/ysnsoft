import { requireRole } from '@/lib/admin-auth';
import { basari } from '@/lib/posta/api';
import { hesapKayitlari } from '@/lib/posta/depo';
import { ONERILEN_KUTULAR } from '@/lib/posta/onerilen-kutular';
import type { OnerilenKutu } from '@/lib/posta/tipler';

/**
 * Önerilen kutular (yalnız Süper Admin): sunucumuzdaki kendi sitelerimizin kutuları, tek tıkla ekleme için.
 * Parola döndürmez; `eklendi` zaten hesap olarak kayıtlı olanları işaretler.
 */
export async function GET(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const ekli = new Set(hesapKayitlari().map((h) => h.email.toLowerCase()));
  const kutular: OnerilenKutu[] = ONERILEN_KUTULAR.map((k) => ({ ...k, eklendi: ekli.has(k.email.toLowerCase()) }));
  return basari({ kutular });
}
