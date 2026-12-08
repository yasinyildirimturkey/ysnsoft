import type { NextRequest } from 'next/server';
import { getAdminSession, requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde } from '@/lib/posta/api';
import { bildirimAyarlariniKaydet, bildirimAyarlariniOku } from '@/lib/posta/bildirim-ayarlari';
import { onemliOkunmamisSayisi } from '@/lib/posta/depo';
import type { BildirimAyarlari } from '@/lib/posta/tipler';
import { addSubscription, listSubscriptions, pushToUsers, removeSubscription, vapidKeys } from '@/lib/webpush';

/** GET /api/posta/bildirim-ayarlari → kullanıcının bildirim tercihleri + VAPID açık anahtar + kayıtlı cihaz sayısı */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'read');
  if (denied) return denied;
  const me = getAdminSession(request);
  if (!me) return hata('Oturum gerekli.', 401);
  const cihazSayisi = listSubscriptions().filter((s) => s.user === me.email).length;
  return basari({
    ayarlar: bildirimAyarlariniOku(me.email),
    publicKey: vapidKeys().publicKey,
    cihazSayisi,
  });
}

/** PUT /api/posta/bildirim-ayarlari → kullanıcının bildirim tercihlerini kaydet */
export async function PUT(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const me = getAdminSession(request);
  if (!me) return hata('Oturum gerekli.', 401);
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const ayarlar = bildirimAyarlariniKaydet(me.email, govde as Partial<BildirimAyarlari>);
  return basari({ ayarlar });
}

/** POST /api/posta/bildirim-ayarlari → bu cihazda push aboneliği ekle/kaldır veya test bildirimi gönder */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const me = getAdminSession(request);
  if (!me) return hata('Oturum gerekli.', 401);
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');

  const action = typeof govde.action === 'string' ? govde.action : '';
  if (action === 'subscribe') {
    const sub = govde.subscription as { endpoint?: string; keys?: { p256dh?: string; auth?: string } } | undefined;
    if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) return hata('Geçersiz bildirim aboneliği.');
    try {
      addSubscription(
        { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
        me.email,
        typeof govde.label === 'string' ? govde.label : 'YSN Posta',
      );
      const cihazSayisi = listSubscriptions().filter((s) => s.user === me.email).length;
      return basari({ cihazSayisi });
    } catch (e) {
      return hata(e instanceof Error ? e.message : 'Abonelik kaydedilemedi.');
    }
  }

  if (action === 'unsubscribe') {
    if (typeof govde.endpoint !== 'string') return hata('Geçersiz abonelik adresi.');
    removeSubscription(govde.endpoint);
    const cihazSayisi = listSubscriptions().filter((s) => s.user === me.email).length;
    return basari({ cihazSayisi });
  }

  if (action === 'test') {
    let badgeCount = 1;
    try {
      const ayar = bildirimAyarlariniOku(me.email);
      const toplam = onemliOkunmamisSayisi(ayar.kapaliHesaplar);
      if (toplam > 0) badgeCount = toplam;
    } catch {
      // varsayılan 1
    }
    const r = await pushToUsers(
      {
        title: 'YSN Posta bildirimleri açık',
        body: 'Yeni önemli e-postalar geldiğinde bu cihaza bildirim ve ikon sayacı düşecektir.',
        url: '/posta',
        tag: `posta-test-${Date.now()}`,
        badgeCount,
      },
      [me.email],
    );
    return basari({ gonderilen: r.sent, hatali: r.failed });
  }

  return hata('Bilinmeyen işlem.');
}
