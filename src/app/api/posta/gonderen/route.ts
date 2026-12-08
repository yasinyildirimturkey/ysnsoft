import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata } from '@/lib/posta/api';
import { gonderenBaglami } from '@/lib/posta/depo';

/** GET /api/posta/gonderen?adres=x@y.com — gönderenle son yazışmalar, ekler ve açık görevler. */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const adres = (request.nextUrl.searchParams.get('adres') || '').trim().toLowerCase();
  if (!adres || !adres.includes('@')) return hata('Geçerli bir e-posta adresi gerekli.');
  return basari(gonderenBaglami(adres));
}
