import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, kimlik } from '@/lib/posta/api';
import { eklerMerkezi } from '@/lib/posta/depo';

/** GET /api/posta/ekler?hesapId=&tur=pdf|gorsel|tablo&q= → tüm hesaplardaki belgeler/ekler galerisi */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  const sp = request.nextUrl.searchParams;
  const hesapId = kimlik(sp.get('hesapId'));
  const tur = sp.get('tur') || null;
  const q = sp.get('q') || null;
  return basari({ ekler: eklerMerkezi({ hesapId, tur, q, limit: 150 }) });
}
