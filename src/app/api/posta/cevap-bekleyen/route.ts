import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari } from '@/lib/posta/api';
import { cevapBekleyenler } from '@/lib/posta/depo';

/** GET /api/posta/cevap-bekleyen?gun=2 → gönderilip henüz yanıt alınmamış iletiler (Takip Radarı) */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  const gunHam = Number(request.nextUrl.searchParams.get('gun') ?? 2);
  const gun = Number.isFinite(gunHam) ? Math.min(30, Math.max(0, Math.floor(gunHam))) : 2;
  return basari({ ogeler: cevapBekleyenler(gun) });
}
