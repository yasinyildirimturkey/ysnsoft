import type { NextRequest } from 'next/server';
import { guvenliSonra } from '@/proxy';

export function GET(request: NextRequest) {
  const sonra = guvenliSonra(request.nextUrl.searchParams.get('sonra'));
  const location = sonra ? `/admin/login?sonra=${encodeURIComponent(sonra)}` : '/admin/login';
  return new Response(null, { status: 307, headers: { Location: location, 'Cache-Control': 'no-store' } });
}
