import fs from 'node:fs';
import path from 'node:path';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/admin-auth';

const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const CACHE_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'posta', 'logolar');
const PUBLIC_LOGO = path.join(/* turbopackIgnore: true */ process.cwd(), 'public', 'logo.png');
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheMeta {
  contentType: string;
  fetchedAt: number;
  ok: boolean;
}

const memCache = new Map<string, { buf: Buffer | null; contentType: string; exp: number }>();

function safeDomain(raw: string | null): string | null {
  if (!raw) return null;
  const d = raw.trim().toLowerCase().replace(/^www\./, '');
  if (!d || d.length > 180 || !DOMAIN_RE.test(d)) return null;
  if (d === 'localhost' || d.endsWith('.local') || d.endsWith('.internal')) return null;
  return d;
}

function imageResponse(buf: Buffer, contentType: string) {
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * GET /api/posta/logo?domain=kglex.com
 * Site logosunu/favicon'unu sunucu tarafında önbellekleyerek döner.
 * Bulunamazsa 404 döner; istemcideki SiteLogo bileşeni hesap renginde monograma düşer.
 */
export async function GET(request: NextRequest) {
  // Oturumsuz erişim kapalı: aksi halde herkes sunucuya dış istek attırıp diske önbellek dosyası yazdırabilir
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  const domain = safeDomain(request.nextUrl.searchParams.get('domain'));
  if (!domain) return new NextResponse(null, { status: 400 });

  // Kendi ana sitemiz için doğrudan yerel yüksek çözünürlüklü logo
  if (domain === 'ysnsoft.com' || domain.endsWith('.ysnsoft.com')) {
    try {
      const buf = fs.readFileSync(PUBLIC_LOGO);
      return imageResponse(buf, 'image/png');
    } catch {
      // devam et
    }
  }

  const now = Date.now();
  const mem = memCache.get(domain);
  if (mem && mem.exp > now) {
    if (!mem.buf) return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'private, max-age=3600' } });
    return imageResponse(mem.buf, mem.contentType);
  }

  const base = path.join(CACHE_DIR, domain.replace(/[^a-z0-9.-]/g, '_'));
  const binPath = `${base}.bin`;
  const metaPath = `${base}.json`;

  try {
    if (fs.existsSync(metaPath)) {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as CacheMeta;
      if (now - meta.fetchedAt < TTL_MS) {
        if (!meta.ok) {
          memCache.set(domain, { buf: null, contentType: 'image/png', exp: now + 3600_000 });
          return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'private, max-age=3600' } });
        }
        if (fs.existsSync(binPath)) {
          const buf = fs.readFileSync(binPath);
          memCache.set(domain, { buf, contentType: meta.contentType, exp: now + 3600_000 });
          return imageResponse(buf, meta.contentType);
        }
      }
    }
  } catch {
    // önbellek bozuksa yeniden çek
  }

  try {
    const url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'image/*' },
    });
    const ct = (res.headers.get('content-type') || 'image/png').split(';')[0].trim();
    if (!res.ok || !ct.startsWith('image/')) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
      fs.writeFileSync(metaPath, JSON.stringify({ contentType: 'image/png', fetchedAt: now, ok: false }));
      memCache.set(domain, { buf: null, contentType: 'image/png', exp: now + 3600_000 });
      return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'private, max-age=3600' } });
    }
    const arr = await res.arrayBuffer();
    const buf = Buffer.from(arr);
    if (buf.length < 64 || buf.length > 512 * 1024) {
      return new NextResponse(null, { status: 404 });
    }
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(binPath, buf);
    fs.writeFileSync(metaPath, JSON.stringify({ contentType: ct, fetchedAt: now, ok: true }));
    memCache.set(domain, { buf, contentType: ct, exp: now + 3600_000 });
    return imageResponse(buf, ct);
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
