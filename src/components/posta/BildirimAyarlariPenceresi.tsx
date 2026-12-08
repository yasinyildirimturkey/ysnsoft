'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Check, Loader2, Moon, Shield, Smartphone } from 'lucide-react';
import type { BildirimAyarlari, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo from './SiteLogo';
import { cn } from './yardimcilar';

function b64uToUint8(b64u: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (b64u.length % 4)) % 4);
  const bin = atob((b64u + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const buf = new ArrayBuffer(bin.length);
  const out = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

export default function BildirimAyarlariPenceresi({
  acik,
  kapat,
  hesaplar,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  hesaplar: PostaHesap[];
  duyur: (mesaj: string, hata?: boolean) => void;
}) {
  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [cihazMesgul, setCihazMesgul] = useState(false);
  const [ayarlar, setAyarlar] = useState<BildirimAyarlari>({
    aktif: true,
    yalnizOnemli: true,
    konuGizle: false,
    sessizBaslangic: null,
    sessizBitis: null,
    kapaliHesaplar: [],
  });
  const [publicKey, setPublicKey] = useState('');
  const [cihazSayisi, setCihazSayisi] = useState(0);
  const [buCihazAcik, setBuCihazAcik] = useState(false);
  const pushDestekli =
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const badgeDestekli = typeof navigator !== 'undefined' && 'setAppBadge' in navigator;

  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    postaApi
      .bildirimAyarlari()
      .then((y) => {
        if (iptal) return;
        setAyarlar(y.ayarlar);
        setPublicKey(y.publicKey);
        setCihazSayisi(y.cihazSayisi);
      })
      .catch((e) => {
        if (!iptal) duyur(e instanceof Error ? e.message : 'Bildirim ayarları yüklenemedi.', true);
      })
      .finally(() => {
        if (!iptal) setYukleniyor(false);
      });
    if (pushDestekli) {
      navigator.serviceWorker
        .getRegistration('/posta')
        .then((reg) => reg?.pushManager.getSubscription())
        .then((sub) => {
          if (!iptal) setBuCihazAcik(Boolean(sub));
        })
        .catch(() => {
          if (!iptal) setBuCihazAcik(false);
        });
    }
    return () => {
      iptal = true;
    };
  }, [acik, duyur, pushDestekli]);

  const kaydet = async (yeni: BildirimAyarlari) => {
    setAyarlar(yeni);
    setKaydediliyor(true);
    try {
      const y = await postaApi.bildirimAyarlariKaydet(yeni);
      setAyarlar(y.ayarlar);
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Ayarlar kaydedilemedi.', true);
    } finally {
      setKaydediliyor(false);
    }
  };

  const hesapAcKapa = (hesapId: number) => {
    const kapali = new Set(ayarlar.kapaliHesaplar);
    if (kapali.has(hesapId)) kapali.delete(hesapId);
    else kapali.add(hesapId);
    void kaydet({ ...ayarlar, kapaliHesaplar: [...kapali] });
  };

  const tumHesaplar = (acikOlsun: boolean) => {
    void kaydet({ ...ayarlar, kapaliHesaplar: acikOlsun ? [] : hesaplar.map((h) => h.id) });
  };

  const buCihazDegistir = async () => {
    if (!pushDestekli || cihazMesgul) return;
    setCihazMesgul(true);
    try {
      const reg = await navigator.serviceWorker.register('/posta-sw.js', { scope: '/posta' });
      await navigator.serviceWorker.ready;
      const mevcut = await reg.pushManager.getSubscription();
      if (buCihazAcik && mevcut) {
        await postaApi.bildirimAboneKaldir(mevcut.endpoint);
        await mevcut.unsubscribe();
        setBuCihazAcik(false);
        setCihazSayisi((c) => Math.max(0, c - 1));
        duyur('Bu cihazdaki bildirimler kapatıldı.');
      } else {
        const izin = await Notification.requestPermission();
        if (izin !== 'granted') {
          duyur('Tarayıcı bildirim izni verilmedi. Cihaz ayarlarından izin verin.', true);
          return;
        }
        const sub =
          mevcut ??
          (await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: b64uToUint8(publicKey),
          }));
        const j = sub.toJSON();
        if (!j.endpoint || !j.keys?.p256dh || !j.keys?.auth) {
          throw new Error('Tarayıcı geçerli abonelik anahtarı üretmedi.');
        }
        const y = await postaApi.bildirimAboneOl(
          { endpoint: j.endpoint, keys: { p256dh: j.keys.p256dh, auth: j.keys.auth } },
          /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobil · YSN Posta' : 'Masaüstü · YSN Posta',
        );
        setBuCihazAcik(true);
        setCihazSayisi(y.cihazSayisi);
        duyur('Bu cihazda anlık bildirimler ve ikon sayacı açıldı.');
      }
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Bildirim aboneliği değiştirilemedi.', true);
    } finally {
      setCihazMesgul(false);
    }
  };

  const testGonder = async () => {
    setCihazMesgul(true);
    try {
      const y = await postaApi.bildirimTest();
      if (y.gonderilen > 0) duyur(`Test bildirimi ${y.gonderilen} cihaza gönderildi.`);
      else duyur('Kayıtlı cihaz bulunamadı. Önce "Bu cihazda aç" düğmesine basın.', true);
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Test bildirimi gönderilemedi.', true);
    } finally {
      setCihazMesgul(false);
    }
  };

  const sessizAcik = Boolean(ayarlar.sessizBaslangic && ayarlar.sessizBitis);

  return (
    <Pencere baslik="Bildirim ayarları" acik={acik} kapat={kapat} genislik="sm:max-w-xl">
      {yukleniyor ? (
        <div className="py-12 flex items-center justify-center text-[#6E6E73] gap-2 text-[13px]">
          <Loader2 className="w-4 h-4 animate-spin" /> Yükleniyor…
        </div>
      ) : (
        <div className="space-y-5">
          {/* Cihaz Push + Mobil İkon Sayacı Kartı */}
          <div className="rounded-2xl border border-black/[0.08] bg-[#F5F5F7]/80 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-[#1D1D1F]">Bu Cihaz & Mobil İkon Sayacı</p>
                <p className="text-[12px] text-[#515154] mt-0.5 leading-relaxed">
                  Kayıtlı cihaz: <b>{cihazSayisi}</b> ·{' '}
                  {badgeDestekli
                    ? 'Uygulama ikonu bildirim sayısı (App Badge) bu cihazda destekleniyor.'
                    : 'iPhone’da ikon sayacı ve bildirim için Safari’den "Ana Ekrana Ekle" ile açın.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!pushDestekli || cihazMesgul}
                onClick={() => void buCihazDegistir()}
                className={cn(
                  'inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[12.5px] font-semibold transition-colors disabled:opacity-45',
                  buCihazAcik
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-[#0071E3] hover:bg-[#0062C4] text-white',
                )}
              >
                {cihazMesgul ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : buCihazAcik ? (
                  <BellRing className="w-3.5 h-3.5" />
                ) : (
                  <Bell className="w-3.5 h-3.5" />
                )}
                {buCihazAcik ? 'Bu cihazda açık (Kapat)' : 'Bu cihazda bildirimleri aç'}
              </button>
              {cihazSayisi > 0 && (
                <button
                  type="button"
                  disabled={cihazMesgul}
                  onClick={() => void testGonder()}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-black/[0.1] hover:border-[#0071E3] hover:text-[#0071E3] text-[12.5px] font-medium text-[#1D1D1F] transition-colors"
                >
                  Test bildirimi gönder
                </button>
              )}
            </div>
          </div>

          {/* Genel Tercihler */}
          <div className="rounded-2xl border border-black/[0.08] divide-y divide-black/[0.06] bg-white">
            <label className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer">
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-[#1D1D1F]">Anlık e-posta bildirimleri</span>
                <span className="block text-[12px] text-[#6E6E73]">Yeni posta geldiğinde telefon ve masaüstüne bildirim düşsün</span>
              </span>
              <input
                type="checkbox"
                checked={ayarlar.aktif}
                onChange={(e) => void kaydet({ ...ayarlar, aktif: e.target.checked })}
                className="w-5 h-5 accent-[#0071E3] shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer">
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-[#1D1D1F]">Yalnızca Önemli iletiler</span>
                <span className="block text-[12px] text-[#6E6E73]">
                  İş, Müşteri, Finans ve Güncelleme bildirim verir; Tanıtım, Sosyal ve Gereksiz sessiz kalır
                </span>
              </span>
              <input
                type="checkbox"
                checked={ayarlar.yalnizOnemli}
                onChange={(e) => void kaydet({ ...ayarlar, yalnizOnemli: e.target.checked })}
                className="w-5 h-5 accent-[#0071E3] shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer">
              <span className="min-w-0 flex items-start gap-2">
                <Shield className="w-4 h-4 text-[#0071E3] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <span className="block text-[13.5px] font-semibold text-[#1D1D1F]">Kilit ekranında konuyu gizle</span>
                  <span className="block text-[12px] text-[#6E6E73]">
                    Doğrulama kodları zaten gizlenir; açarsanız tüm e-postalarda sadece gönderen görünür
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={ayarlar.konuGizle}
                onChange={(e) => void kaydet({ ...ayarlar, konuGizle: e.target.checked })}
                className="w-5 h-5 accent-[#0071E3] shrink-0"
              />
            </label>

            <div className="px-4 py-3 space-y-2.5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="min-w-0 flex items-start gap-2">
                  <Moon className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <span className="block text-[13.5px] font-semibold text-[#1D1D1F]">Sessiz saatler (Rahatsız Etme)</span>
                    <span className="block text-[12px] text-[#6E6E73]">Belirlediğiniz saat aralığında bildirim gönderilmez</span>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={sessizAcik}
                  onChange={(e) =>
                    void kaydet({
                      ...ayarlar,
                      sessizBaslangic: e.target.checked ? '22:00' : null,
                      sessizBitis: e.target.checked ? '08:00' : null,
                    })
                  }
                  className="w-5 h-5 accent-[#0071E3] shrink-0"
                />
              </label>
              {sessizAcik && (
                <div className="flex items-center gap-2 pl-6 text-[12.5px]">
                  <input
                    type="time"
                    value={ayarlar.sessizBaslangic ?? '22:00'}
                    onChange={(e) => void kaydet({ ...ayarlar, sessizBaslangic: e.target.value })}
                    className="h-9 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08]"
                  />
                  <span className="text-[#6E6E73]">—</span>
                  <input
                    type="time"
                    value={ayarlar.sessizBitis ?? '08:00'}
                    onChange={(e) => void kaydet({ ...ayarlar, sessizBitis: e.target.value })}
                    className="h-9 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Hesap Bazlı Seçim */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Hesap Bazlı Bildirimler ({hesaplar.length - ayarlar.kapaliHesaplar.length}/{hesaplar.length} açık)
              </p>
              <div className="flex items-center gap-1.5 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => tumHesaplar(true)}
                  className="text-[#0071E3] font-semibold hover:underline"
                >
                  Tümünü aç
                </button>
                <span className="text-[#C7C7CC]">·</span>
                <button
                  type="button"
                  onClick={() => tumHesaplar(false)}
                  className="text-[#6E6E73] hover:text-[#1D1D1F] hover:underline"
                >
                  Tümünü kapat
                </button>
              </div>
            </div>
            <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-64 overflow-y-auto">
              {hesaplar.map((h) => {
                const acikMi = !ayarlar.kapaliHesaplar.includes(h.id);
                return (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => hesapAcKapa(h.id)}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-black/[0.025] transition-colors"
                    >
                      <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="md" />
                      <span className="flex-1 min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-[#1D1D1F]">{h.etiket}</span>
                        <span className="block truncate text-[11.5px] text-[#6E6E73]">{h.email}</span>
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0',
                          acikMi ? 'bg-emerald-50 text-emerald-700' : 'bg-black/[0.06] text-[#6E6E73]',
                        )}
                      >
                        {acikMi ? <Check className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                        {acikMi ? 'Açık' : 'Sessiz'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {kaydediliyor && (
            <p className="text-right text-[11.5px] text-[#6E6E73]">Kaydediliyor…</p>
          )}
        </div>
      )}
    </Pencere>
  );
}
