import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { OWN_DEVICE_COOKIE, ownDeviceCookieOptions, SESSION_COOKIE, verifySessionToken } from '@/lib/admin-auth';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALES, localePath, type Locale } from '@/i18n/config';

/**
 * İki görev:
 * 1. /admin sayfalarını oturumsuz ziyaretçilere kapatır. API rotaları ayrıca kendi içinde `requireAdmin`
 *    ile korunur; bu dosya yalnızca sayfa yönlendirmesi içindir, tek başına güvenlik sınırı değildir.
 * 2. Öneksiz (Türkçe) genel sayfalarda ziyaretçiyi cihazının diline yönlendirir: önce ziyaretçinin dil
 *    seçici ile seçtiği dil (çerez), yoksa tarayıcının/telefonun dil ayarı (Accept-Language).
 *    Arama motoru botları ve dil başlığı göndermeyen istekler Türkçe sayfada kalır.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return adminGate(request);
  return languageRedirect(request) ?? NextResponse.next();
}

function adminGate(request: NextRequest) {
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isLoginPage = request.nextUrl.pathname === '/admin/login';
  // Davet bağlantısı oturumsuz açılır; belirteç sunucuda /api/admin/invite ile doğrulanır
  if (request.nextUrl.pathname === '/admin/davet') return NextResponse.next();

  if (isLoginPage) {
    return session ? NextResponse.redirect(new URL('/admin', request.url)) : NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  // Zaten girişli cihazlar da işaretlensin (yalnızca girişte değil): demo açılışları bizden sayılmaz
  const response = NextResponse.next();
  if (request.cookies.get(OWN_DEVICE_COOKIE)?.value !== '1') {
    response.cookies.set(OWN_DEVICE_COOKIE, '1', ownDeviceCookieOptions);
  }
  return response;
}

/**
 * Yönlendirilmeyen istemciler: arama ve yapay zekâ botları Türkçe (x-default) sayfayı görmeli. "bot" kalıbı
 * Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Applebot, Amazonbot vb. kapsar;
 * adında "bot" geçmeyen yapay zekâ getiricileri ayrıca yazılır.
 */
const BOT_UA =
  /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|lighthouse|headless|python|curl|wget|chatgpt-user|claude-user|claude-web|perplexity-user|anthropic|openai|meta-externalagent|meta-externalfetcher|bytespider|ccbot|google-extended|duckassist|youbot|cohere|mistralai|diffbot/i;

/** Accept-Language başlığından desteklenen en yüksek öncelikli dil: "de-DE,de;q=0.9,en;q=0.8" → 'de' */
export function pickLocale(header: string | null): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { lang: tag.trim().toLowerCase().split('-')[0], q: q ? Number(q.slice(2)) : 1, i };
    })
    .filter((x) => x.lang && Number.isFinite(x.q) && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const r of ranked) if ((LOCALES as readonly string[]).includes(r.lang)) return r.lang as Locale;
  return null;
}

function languageRedirect(request: NextRequest): NextResponse | null {
  if (request.method !== 'GET') return null;
  // İstemci tarafı gezinme ve ön yükleme istekleri yönlendirilmez
  if (request.headers.get('rsc') || request.headers.get('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') return null;
  if (BOT_UA.test(request.headers.get('user-agent') || '')) return null;

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const target = isLocale(saved) ? saved : pickLocale(request.headers.get('accept-language'));
  if (!target || target === DEFAULT_LOCALE) return null;

  const url = request.nextUrl.clone();
  url.pathname = localePath(target, request.nextUrl.pathname);
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Cache-Control', 'private, no-store');
  res.headers.set('Vary', 'Accept-Language, Cookie');
  return res;
}

export const config = {
  // Dil yönlendirmesi yalnız beş dilde karşılığı olan öneksiz sayfalarda çalışır
  matcher: ['/admin', '/admin/:path*', '/', '/projeler', '/projeler/:path*', '/blog', '/blog/:path*'],
};
