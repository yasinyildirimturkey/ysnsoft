import fs from 'node:fs';
import { Readable } from 'node:stream';
import { requireRole } from '@/lib/admin-auth';
import { hata, kimlik } from '@/lib/posta/api';
import { ekKaydi, ekYolu } from '@/lib/posta/depo';

/** Tarayıcıya kendi türüyle verilen güvenli türler; geri kalan her şey application/octet-stream. */
const GUVENLI_TURLER = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf']);

/** RFC 5987/6266: ASCII yedek ad + filename* (UTF-8). */
function icerikYerlesimi(ad: string): string {
  const temiz = ad.replace(/[\u0000-\u001f\u007f"\\/]/g, '_').slice(0, 200) || 'ek';
  const ascii = temiz.normalize('NFKD').replace(/[^\x20-\x7e]/g, '_').replace(/[%;]/g, '_');
  const utf8 = encodeURIComponent(temiz).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}

/** GET /api/posta/ekler/[id] → dosya (her zaman indirme olarak; nosniff; sandbox CSP). */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  const ek = id ? ekKaydi(id) : null;
  if (!ek) return hata('Ek bulunamadı.', 404);
  const yol = ekYolu(ek.dosya);
  if (!yol) return hata('Ek bulunamadı.', 404);
  let boyut: number;
  try {
    const st = fs.statSync(yol);
    if (!st.isFile()) return hata('Ek bulunamadı.', 404);
    boyut = st.size;
  } catch {
    return hata('Ek dosyası sunucuda yok.', 404);
  }
  const tur = (ek.tur || '').toLowerCase().split(';')[0].trim();
  const govde = Readable.toWeb(fs.createReadStream(yol)) as ReadableStream<Uint8Array>;
  return new Response(govde, {
    headers: {
      'Content-Type': GUVENLI_TURLER.has(tur) ? tur : 'application/octet-stream',
      'Content-Length': String(boyut),
      'Content-Disposition': icerikYerlesimi(ek.ad),
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "sandbox; default-src 'none'",
      'Cache-Control': 'private, no-store',
    },
  });
}
