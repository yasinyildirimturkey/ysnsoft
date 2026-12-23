import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { OWN_DEVICE_COOKIE, ownDeviceCookieOptions, SESSION_COOKIE, verifySessionToken } from '@/lib/admin-auth';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALES, localePath, splitLocale, type Locale } from '@/i18n/config';
import { getProduct } from '@/data/products';
import { getLocalizedPost, getLocalizedProduct } from '@/data/localized';
import { BASE, findIntent, LANGS } from '@/data/intent';

/**
 * Dört görev:
 * 1. /admin, /posta ve /kasa sayfalarını oturumsuz ziyaretçilere kapatır. API rotaları ayrıca kendi içinde `requireAdmin` /
 *    `requireRole` ile korunur; bu dosya yalnızca sayfa yönlendirmesi içindir, tek başına güvenlik sınırı değildir.
 * 2. Posta alan adında (mail.ysnsoft.com; yerelde mail.localhost) "/" adresi /posta'ya yeniden yazılır ve dil
 *    yönlendirmesi yapılmaz. /admin/login, /api/* ve statik dosyalar o alan adında da olduğu gibi çalışır.
 * 3. Öneksiz (Türkçe) genel sayfalarda ziyaretçiyi cihazının diline yönlendirir: önce ziyaretçinin dil
 *    seçici ile seçtiği dil (çerez), yoksa tarayıcının/telefonun dil ayarı (Accept-Language).
 *    Arama motoru botları ve dil başlığı göndermeyen istekler Türkçe sayfada kalır.
 * 4. Var olmayan proje, yazı ve hizmet adreslerine gerçek 404 döndürür. Bu sayfalar akışla sunulduğu için sayfa
 *    içindeki notFound() durum kodunu değiştiremez (200 kalır, arama motoru "soft 404" sayar).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return adminGate(request);
  if (pathname === '/posta' || pathname.startsWith('/posta/')) return postaGate(request, false);
  if (pathname === '/kasa' || pathname.startsWith('/kasa/')) return postaGate(request, false, '/kasa');
  if (isMailHost(request)) {
    // Posta alan adında genel site sayfalarına dil yönlendirmesi uygulanmaz
    return pathname === '/' ? postaGate(request, true) : NextResponse.next();
  }
  if (isMissingDetail(pathname)) {
    // Hiçbir rotaya uymayan adres: src/app/global-not-found.tsx, 404 koduyla
    return NextResponse.rewrite(new URL('/_bulunamadi/404', request.url));
  }
  return languageRedirect(request) ?? NextResponse.next();
}

/** Ayrıntı sayfası kalıbına uyan ama verisi olmayan adres mi? (/projeler/x, /en/blog/x, /de/leistungen/x) */
function isMissingDetail(pathname: string): boolean {
  for (const l of LANGS) {
    const slug = detailSlug(pathname, BASE[l]);
    if (slug) return !findIntent(l, slug);
  }
  const { locale, path } = splitLocale(pathname);
  const project = detailSlug(path, '/projeler');
  if (project) return !(locale === DEFAULT_LOCALE ? getProduct(project) : getLocalizedProduct(locale, project));
  const post = detailSlug(path, '/blog');
  if (post) return !getLocalizedPost(locale, post);
  return false;
}

/** '/blog/yazi' + '/blog' → 'yazi'; tek parça değilse null */
function detailSlug(path: string, base: string): string | null {
  if (!path.startsWith(`${base}/`)) return null;
  const rest = path.slice(base.length + 1).replace(/\/$/, '');
  return rest && !rest.includes('/') ? rest : null;
}

const MAIL_HOSTS = new Set(['mail.ysnsoft.com', 'mail.localhost']);

/** İstek alan adı (ters vekil arkasında X-Forwarded-Host), küçük harf ve portsuz */
function isMailHost(request: NextRequest): boolean {
  const raw = request.headers.get('x-forwarded-host')?.split(',')[0] || request.headers.get('host') || request.nextUrl.hostname;
  const host = raw.trim().toLowerCase().replace(/:\d+$/, '');
  return MAIL_HOSTS.has(host);
}

/** Girişten sonra dönülebilecek yerler (açık yönlendirmeye karşı izin listesi) */
const SONRA_ONEKLERI = ['/posta', '/kasa', '/admin'];

/**
 * `?sonra=` değerini doğrular: yalnız aynı kökenli, tek "/" ile başlayan ve izin listesindeki yollar.
 * Aynı kural src/app/(tr)/admin/login/page.tsx içinde de var (istemci bileşeni bu dosyayı içe aktaramaz).
 */
export function guvenliSonra(raw: string | null | undefined): string | null {
  if (!raw || raw.length > 512) return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\') || /[\u0000-\u001f\u007f]/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw, 'http://yerel.invalid');
  } catch {
    return null;
  }
  if (url.origin !== 'http://yerel.invalid') return null;
  const p = url.pathname;
  if (p === '/admin/login' || !SONRA_ONEKLERI.some((o) => p === o || p.startsWith(`${o}/`))) return null;
  return p + url.search + url.hash;
}

function markOwnDevice(request: NextRequest, response: NextResponse) {
  // Zaten girişli cihazlar da işaretlensin (yalnızca girişte değil): demo açılışları bizden sayılmaz
  if (request.cookies.get(OWN_DEVICE_COOKIE)?.value !== '1') {
    response.cookies.set(OWN_DEVICE_COOKIE, '1', ownDeviceCookieOptions);
  }
  return response;
}

function adminGate(request: NextRequest) {
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isLoginPage = request.nextUrl.pathname === '/admin/login';
  // Davet bağlantısı oturumsuz açılır; belirteç sunucuda /api/admin/invite ile doğrulanır
  if (request.nextUrl.pathname === '/admin/davet') return NextResponse.next();

  if (isLoginPage) {
    if (!session) return NextResponse.next();
    const sonra = guvenliSonra(request.nextUrl.searchParams.get('sonra')) ?? '/admin';
    return NextResponse.redirect(new URL(sonra, request.url));
  }

  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return markOwnDevice(request, NextResponse.next());
}

/**
 * /posta ve /kasa: /admin ile aynı oturum şartı; oturumsuz ziyaretçi girişe, girişten sonra geri buraya döner.
 * Kasa sayfası ayrıca önbelleğe alınmaz, başka sitede çerçeve içinde açılamaz ve çıkış bağlantılarında adres sızdırmaz.
 */
function postaGate(request: NextRequest, rewriteRoot: boolean, kok: '/posta' | '/kasa' = '/posta') {
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const sonra = rewriteRoot ? kok : guvenliSonra(request.nextUrl.pathname + request.nextUrl.search) ?? kok;
    const login = new URL('/admin/login', request.url);
    // Alan adı elle DEĞİŞTİRİLMEZ (06.12.2026): iisnode arkasında request.url iç adrestir (localhost:3000) ve Next,
    // aynı kökene giden yönlendirmeyi kendisi dış adrese çevirir. Host başlığını elle yazınca canlıda
    // "http://ysnsoft.com:3000/…" gibi ölü bir adres üretildi. /admin kapısıyla aynı yol kullanılır.
    login.searchParams.set('sonra', sonra);
    return NextResponse.redirect(login);
  }
  let response: NextResponse;
  if (rewriteRoot) {
    const url = request.nextUrl.clone();
    url.pathname = '/posta';
    response = NextResponse.rewrite(url);
  } else {
    response = NextResponse.next();
  }
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (kok === '/kasa') {
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  }
  return markOwnDevice(request, response);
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
  // Önekli adreste dil bellidir; hizmet sayfalarının adresi dile göre farklıdır, önekle çevrilemez
  const { pathname } = request.nextUrl;
  if (splitLocale(pathname).locale !== DEFAULT_LOCALE || pathname.startsWith(`${BASE.tr}/`)) return null;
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
  // Önekli ve hizmet ayrıntı adresleri yalnız 404 denetimi içindir (languageRedirect onları yönlendirmez).
  // Dil yönlendirmesi yalnız beş dilde karşılığı olan öneksiz sayfalarda çalışır; /posta oturum kapısıdır
  // ("/" posta alan adında /posta'ya yeniden yazılır)
  matcher: ['/admin', '/admin/:path*', '/posta', '/posta/:path*', '/kasa', '/kasa/:path*', '/', '/projeler', '/projeler/:path*', '/gizlilik', '/blog', '/blog/:path*',
    '/:lang(en|de|ru|ar)/projeler/:slug', '/:lang(en|de|ru|ar)/blog/:slug', '/hizmetler/:slug', '/en/services/:slug', '/de/leistungen/:slug'],
};
