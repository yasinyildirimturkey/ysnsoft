import { requireRole } from '@/lib/admin-auth';
import { basari } from '@/lib/kasa/api';
import { ayarOku, kayitlar } from '@/lib/kasa/depo';

/**
 * GET: kasa başlığı (tuz, tur sayısı, sarılı anahtar) ve bütün şifreli kayıtlar. Yalnız Süper Admin.
 * Dönen her şey şifrelidir; çözme tarayıcıda ana parolayla yapılır. `ayar: null` → kasa henüz kurulmamış.
 */
export async function GET(request: Request) {
  const denied = requireRole(request, 'kasa', 'read');
  if (denied) return denied;
  const ayar = ayarOku();
  return basari({ ayar, kayitlar: ayar ? kayitlar() : [] });
}
