import { NextResponse } from 'next/server';
import { publicHttpsUrl } from '@/lib/public-host';

/**
 * Vitrindeki "canlı önizleme" için izinli sitelerin HTML'ini aktarır.
 *
 * Güvenlik: içerik ysnsoft.com adresinden sunulur ama ysnsoft.com'a ait DEĞİLDİR. CSP "sandbox" (allow-same-origin YOK)
 * belgeyi kökensiz çalıştırır; aktarılan bir site ele geçirilse bile betiği yönetici oturumuyla istek atamaz.
 * Bu başlığı kaldırmayın, allow-same-origin eklemeyin. Yönlendirmeler tek tek izin listesinden geçirilir.
 */
const SANDBOX_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': "sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const ALLOWED_DOMAINS = [
  'kglex.com',
  'haritaplan.com',
  'hgavukatlik.com',
  'acikellaw.com',
  'panelde.com',
  'flamantyou.com',
  'tarihisamatyamezecisi.com',
  'samatya-mezecisi.com',
  'dolphinbodrum.com',
  'dmyacht.com',
  'kenangumusten.com',
];

/** İzinli bir sitenin (veya alt alan adının) http(s) adresi; değilse null */
function allowedUrl(raw: string): URL | null {
  const url = publicHttpsUrl(raw);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  return ALLOWED_DOMAINS.some((d) => host === d || host.endsWith('.' + d)) ? url : null;
}

const MAX_REDIRECTS = 5;

/** Yönlendirmeleri elle izler: izin listesi dışına çıkan yönlendirme reddedilir (null) */
async function fetchAllowed(start: URL): Promise<{ response: Response; url: URL } | null> {
  let url = start;
  const signal = AbortSignal.timeout(10_000);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 YSNSOFT-Showcase/2.6',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache'
      },
      redirect: 'manual',
      signal,
      next: { revalidate: 60 }
    });
    const location = response.status >= 300 && response.status < 400 ? response.headers.get('location') : null;
    if (!location) return { response, url };
    const next = allowedUrl(new URL(location, url).href);
    if (!next) return null;
    url = next;
  }
  return null;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return new NextResponse('URL parametresi eksik', { status: 400 });
  }

  const target = allowedUrl(targetUrl);
  if (!target) {
    return new NextResponse('Yetkisiz alan adı', { status: 403 });
  }

  try {
    const result = await fetchAllowed(target);
    if (!result?.response.ok || !/html/i.test(result.response.headers.get('content-type') ?? '')) {
      return renderFallbackHtml(target);
    }
    const { response, url } = result;
    const origin = url.origin;

    let html = await response.text();

    // 1. Rewrite root-relative URLs so scripts, chunks, styles and images load directly from the target site origin
    html = html.replace(/src=["']\/_next\//g, `src="${origin}/_next/`);
    html = html.replace(/href=["']\/_next\//g, `href="${origin}/_next/`);
    html = html.replace(/src=["']\/(images|assets|static|uploads|img|media)\//g, `src="${origin}/$1/`);
    html = html.replace(/href=["']\/(images|assets|static|uploads|favicon|icons|fonts)\//g, `href="${origin}/$1/`);

    // 2. Client-Side Runtime Patch & Sandbox Bridge
    // This script ensures Next.js hydration runs cleanly without crashing on router state or redirecting away
    const injection = `
      <base href="${origin}/">
      <script>
        (function() {
          try {
            // Anti-framebuster: trap window.top & parent so scripts think they are top-level
            Object.defineProperty(window, 'top', { get: function() { return window.self; } });
            Object.defineProperty(window, 'parent', { get: function() { return window.self; } });
          } catch(e) {}

          const targetOrigin = "${origin}";

          // Route all relative fetch requests to target origin (e.g. /api/... or /_next/data/...)
          try {
            const origFetch = window.fetch;
            if (origFetch) {
              window.fetch = function(input, init) {
                if (typeof input === 'string' && input.startsWith('/') && !input.startsWith('//')) {
                  input = targetOrigin + input;
                } else if (input instanceof Request && input.url.startsWith(window.location.origin + '/')) {
                  input = new Request(targetOrigin + input.url.slice(window.location.origin.length), input);
                }
                return origFetch.call(this, input, init);
              };
            }

            const origOpen = XMLHttpRequest.prototype.open;
            if (origOpen) {
              XMLHttpRequest.prototype.open = function(method, url, ...rest) {
                if (typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')) {
                  url = targetOrigin + url;
                }
                return origOpen.call(this, method, url, ...rest);
              };
            }

            // Route dynamic script injection (e.g. Next.js / webpack chunk loading)
            const origCreate = document.createElement;
            document.createElement = function(tagName, ...args) {
              const el = origCreate.call(document, tagName, ...args);
              if (tagName && tagName.toLowerCase() === 'script') {
                const origSet = el.setAttribute;
                el.setAttribute = function(name, val) {
                  if (name === 'src' && typeof val === 'string' && val.startsWith('/') && !val.startsWith('//')) {
                    val = targetOrigin + val;
                  }
                  return origSet.call(el, name, val);
                };
              }
              return el;
            };
          } catch(e) {}

          // Safely catch pushState / replaceState errors
          try {
            const origPush = history.pushState;
            const origReplace = history.replaceState;
            history.pushState = function(state, title, url) {
              try { return origPush.call(history, state, title, url); } catch(err) {}
            };
            history.replaceState = function(state, title, url) {
              try { return origReplace.call(history, state, title, url); } catch(err) {}
            };
          } catch(e) {}

          // Target external navigation links to new tab
          document.addEventListener('DOMContentLoaded', function() {
            document.querySelectorAll('a').forEach(function(anchor) {
              const href = anchor.getAttribute('href');
              if (href && (href.startsWith('http') || href.startsWith('/'))) {
                anchor.setAttribute('target', '_blank');
                anchor.setAttribute('rel', 'noopener noreferrer');
              }
            });
          });
        })();
      </script>
      <style>
        html, body {
          scrollbar-width: thin !important;
          overflow-x: hidden !important;
        }
        #__next-build-watcher, [data-nextjs-toast] {
          display: none !important;
        }
      </style>
    `;

    // 3. Inject injection as first child of <head>
    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${injection}`);
    } else if (html.includes('<head ')) {
      html = html.replace(/<head[^>]*>/, `$&${injection}`);
    } else {
      html = injection + html;
    }

    return new NextResponse(html, {
      status: 200,
      headers: {
        ...SANDBOX_HEADERS,
        'Cache-Control': 'public, max-age=120, s-maxage=300'
      }
    });
  } catch {
    return renderFallbackHtml(target);
  }
}

/** Site yanıt vermediğinde ya da önizlemeye kapalı olduğunda. Durum bilinmediğinden "canlı" denmez. */
function renderFallbackHtml(target: URL) {
  const host = escapeHtml(target.hostname);
  return new NextResponse(
    `<!DOCTYPE html>
    <html lang="tr">
      <head>
        <meta charset="utf-8">
        <title>${host} önizlemesi</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #F5F5F7;
            color: #1D1D1F;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            text-align: center;
            padding: 24px;
          }
          .card {
            background: white;
            padding: 36px 32px;
            border-radius: 28px;
            box-shadow: 0 12px 35px rgba(0,0,0,0.06);
            max-width: 440px;
            border: 1px solid rgba(0,0,0,0.06);
          }
          h3 { font-size: 18px; margin: 0 0 8px 0; color: #1D1D1F; }
          p { font-size: 13px; color: #86868B; margin: 0 0 20px 0; line-height: 1.5; }
          .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #0071E3;
            color: white;
            text-decoration: none;
            padding: 11px 24px;
            border-radius: 9999px;
            font-size: 13px;
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <h3>${host} önizlemesi açılamadı</h3>
          <p>
            Site şu anda bu pencerede gösterilemiyor. Doğrudan kendi adresinden açabilirsiniz.
          </p>
          <a href="${escapeHtml(target.href)}" target="_blank" rel="noopener noreferrer" class="btn">
            Siteyi yeni sekmede aç ↗
          </a>
        </div>
      </body>
    </html>`,
    {
      status: 200,
      headers: SANDBOX_HEADERS
    }
  );
}