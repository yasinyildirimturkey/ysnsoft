import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import { hesapGenel, hesapKayitlari, hesapSiraKaydet, okunmamisSayaclari } from '@/lib/posta/depo';

/** POST: hesapların yan menüdeki sırasını kalıcı olarak kaydeder. */
export async function POST(request: Request) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  const ham = govde?.idler;
  if (!Array.isArray(ham) || !ham.length) return hata('Sıralanacak hesap listesi gerekli.');
  const idler: number[] = [];
  const gorulen = new Set<number>();
  for (const x of ham) {
    const n = Number(x);
    if (!Number.isInteger(n) || n <= 0) return hata('Geçersiz hesap kimliği.');
    if (!gorulen.has(n)) {
      gorulen.add(n);
      idler.push(n);
    }
  }
  hesapSiraKaydet(idler);
  const sayac = okunmamisSayaclari();
  const hesaplar = hesapKayitlari().map((h) => hesapGenel(h, sayac[h.id] ?? 0));
  return basari({ hesaplar });
}
