import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari } from '@/lib/posta/api';
import { faturaOzeti } from '@/lib/posta/depo';

/** GET /api/posta/faturalar?ay=2026-12 — Finans/fatura/makbuz iletilerini ve tutar özetlerini döner. */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const ay = request.nextUrl.searchParams.get('ay') || null;
  return basari(faturaOzeti(ay));
}
