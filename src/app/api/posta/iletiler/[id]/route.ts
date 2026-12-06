import fs from 'node:fs';
import type { NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, kimlik } from '@/lib/posta/api';
import { ekYolu, iletiEkleri, iletiKaydi } from '@/lib/posta/depo';
import { gosterimHtml } from '@/lib/posta/html';
import type { IletiDetay } from '@/lib/posta/tipler';

/**
 * GET /api/posta/iletiler/[id] — uzak görseller kapalı; ?gorseller=1 ile açık.
 * HTML sunucuda temizlenmiştir ve cid: görseller data: olarak gömülür; arayüz yine de yalnız sandbox iframe'de gösterir.
 * Açmak iletiyi okundu YAPMAZ.
 */
export async function GET(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const id = kimlik((await ctx.params).id);
  const i = id ? iletiKaydi(id) : null;
  if (!i) return hata('İleti bulunamadı.', 404);
  const ekler = iletiEkleri(i.id);
  const gorseller = ekler.filter((e) => e.cid).map((e) => ({
    cid: e.cid!, tur: e.tur, boyut: e.boyut,
    oku: () => { const yol = ekYolu(e.dosya); try { return yol ? fs.readFileSync(yol) : null; } catch { return null; } },
  }));
  const g = i.html ? gosterimHtml(i.html, gorseller, request.nextUrl.searchParams.get('gorseller') === '1') : { html: null, uzakGorselVar: false };
  const ileti: IletiDetay = {
    id: i.id, hesapId: i.hesapId, gelen: i.gelen, kimdenAd: i.kimdenAd, kimdenAdres: i.kimdenAdres, kime: i.kime, konu: i.konu,
    onizleme: i.onizleme, tarih: i.tarih, okundu: i.okundu, yildizli: i.yildizli, ekVar: i.ekVar,
    cc: i.cc, bcc: i.bcc, metin: i.metin, html: g.html, uzakGorselVar: g.uzakGorselVar,
    ekler: ekler.map((e) => ({ id: e.id, ad: e.ad, tur: e.tur, boyut: e.boyut, satirIci: e.satirIci })),
    yanitAdresi: i.yanitAdresi || i.kimdenAdres,
  };
  return basari({ ileti });
}
