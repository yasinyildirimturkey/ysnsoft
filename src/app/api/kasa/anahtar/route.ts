import { requireRole } from '@/lib/admin-auth';
import { ayarDogrula, basari, hata, jsonGovde, sifreliMi } from '@/lib/kasa/api';
import { ayarDegistir, ayarKur } from '@/lib/kasa/depo';

/**
 * POST: ilk kurulum (kasa zaten kuruluysa 409; var olan anahtarın üzerine yazılmaz).
 * PUT: ana parola değişimi. Kasa anahtarı aynı kalır, yalnız yeni parolayla yeniden sarılır; `onceki` (istemcinin
 * elindeki sarılı anahtar) sunucudakiyle aynı değilse 409. Sunucu parolayı hiç görmez ve doğrulayamaz.
 */
export async function POST(request: Request) {
  const denied = requireRole(request, 'kasa', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  const ayar = govde && ayarDogrula(govde);
  if (!ayar) return hata('Geçersiz istek.');
  if (!ayarKur(ayar)) return hata('Kasa zaten kurulmuş. Sayfayı yenileyin.', 409);
  return basari({ ayar }, 201);
}

export async function PUT(request: Request) {
  const denied = requireRole(request, 'kasa', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  const ayar = govde && ayarDogrula(govde);
  if (!govde || !ayar || !sifreliMi(govde.onceki)) return hata('Geçersiz istek.');
  if (!ayarDegistir(ayar, govde.onceki)) return hata('Kasa başka bir yerde değişmiş. Sayfayı yenileyip yeniden deneyin.', 409);
  return basari({ ayar });
}
