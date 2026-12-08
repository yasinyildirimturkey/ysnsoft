'use client';

import { useEffect, useState } from 'react';
import { Bot, Calendar, Check, Loader2, ShieldCheck } from 'lucide-react';
import type { OtomatikYanitAyari, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo from './SiteLogo';
import { cn } from './yardimcilar';

const VARSAYILAN_KONU = 'Mesajınız bize ulaştı';
const VARSAYILAN_METIN = `Merhaba,

Mesajınız bize ulaştı. Ekibimiz talebinizi en kısa sürede inceleyip size dönüş yapacaktır.

Acil bir konuda doğrudan bu e-postaya yanıt verebilirsiniz.

İyi çalışmalar dileriz.`;

export default function OtomatikYanitPenceresi({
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
  const [ayarlar, setAyarlar] = useState<OtomatikYanitAyari[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [seciliHesapId, setSeciliHesapId] = useState<number | null>(null);
  const [aktif, setAktif] = useState(false);
  const [konu, setKonu] = useState(VARSAYILAN_KONU);
  const [metin, setMetin] = useState(VARSAYILAN_METIN);
  const [baslangicTarihi, setBaslangicTarihi] = useState('');
  const [bitisTarihi, setBitisTarihi] = useState('');
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const hesapFormunuDoldur = (id: number, liste: OtomatikYanitAyari[]) => {
    setSeciliHesapId(id);
    const kayit = liste.find((x) => x.hesapId === id);
    if (kayit) {
      setAktif(kayit.aktif);
      setKonu(kayit.konu || VARSAYILAN_KONU);
      setMetin(kayit.metin || VARSAYILAN_METIN);
      setBaslangicTarihi(kayit.baslangicTarihi || '');
      setBitisTarihi(kayit.bitisTarihi || '');
    } else {
      setAktif(false);
      setKonu(VARSAYILAN_KONU);
      setMetin(VARSAYILAN_METIN);
      setBaslangicTarihi('');
      setBitisTarihi('');
    }
  };

  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    const t = window.setTimeout(() => {
      setYukleniyor(true);
      postaApi
        .otomatikYanitlar()
        .then((y) => {
          if (iptal) return;
          setAyarlar(y.ayarlar);
          const ilk = hesaplar[0]?.id;
          if (ilk) hesapFormunuDoldur(ilk, y.ayarlar);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!iptal) setYukleniyor(false);
        });
    }, 0);
    return () => {
      iptal = true;
      window.clearTimeout(t);
    };
  }, [acik, hesaplar]);

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seciliHesapId || kaydediliyor) return;
    setKaydediliyor(true);
    try {
      const y = await postaApi.otomatikYanitKaydet({
        hesapId: seciliHesapId,
        aktif,
        konu: konu.trim() || VARSAYILAN_KONU,
        metin: metin.trim() || VARSAYILAN_METIN,
        baslangicTarihi: baslangicTarihi || null,
        bitisTarihi: bitisTarihi || null,
      });
      setAyarlar(y.ayarlar);
      duyur(aktif ? 'Otomatik yanıt etkinleştirildi.' : 'Otomatik yanıt kapatıldı.');
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Kaydedilemedi.', true);
    } finally {
      setKaydediliyor(false);
    }
  };

  const seciliHesap = hesaplar.find((h) => h.id === seciliHesapId);
  const aktifSayisi = ayarlar.filter((a) => a.aktif).length;

  return (
    <Pencere baslik="Otomatik Yanıt & Mesai Dışı Modu" acik={acik} kapat={kapat} genislik="sm:max-w-3xl">
      {yukleniyor ? (
        <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[#6E6E73]">
          <Loader2 className="w-4 h-4 animate-spin" /> Yükleniyor…
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2.5 text-[12px] text-emerald-950">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <b>Döngü koruması aktif:</b> Aynı göndericiye 24 saatte en fazla 1 yanıt gider; bülten, noreply ve kendi hesaplarımıza asla yanıt atılmaz. ({aktifSayisi} hesapta açık)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {/* Sol: Hesap seçici */}
            <div className="sm:col-span-5 rounded-2xl border border-black/[0.08] bg-white max-h-80 overflow-y-auto divide-y divide-black/[0.05]">
              {hesaplar.map((h) => {
                const acikMi = ayarlar.some((a) => a.hesapId === h.id && a.aktif);
                const secili = seciliHesapId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => hesapFormunuDoldur(h.id, ayarlar)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors',
                      secili ? 'bg-[#0071E3]/[0.09]' : 'hover:bg-black/[0.025]',
                    )}
                  >
                    <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="md" />
                    <span className="flex-1 min-w-0">
                      <span className="block truncate text-[12.5px] font-semibold text-[#1D1D1F]">{h.etiket}</span>
                      <span className="block truncate text-[11px] text-[#6E6E73]">{h.email}</span>
                    </span>
                    {acikMi && (
                      <span className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        <Check className="w-3 h-3" /> Açık
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sağ: Seçili hesap ayar formu */}
            <form onSubmit={kaydet} className="sm:col-span-7 space-y-3 rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-4">
              {seciliHesap && (
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/[0.06]">
                  <div className="flex items-center gap-2 min-w-0">
                    <SiteLogo email={seciliHesap.email} etiket={seciliHesap.etiket} renk={seciliHesap.renk} logoUrl={seciliHesap.logoUrl} imzaWeb={seciliHesap.imzaWeb} boyut="md" />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{seciliHesap.etiket}</p>
                      <p className="text-[11.5px] text-[#6E6E73] truncate">{seciliHesap.email}</p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#1D1D1F] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={aktif}
                      onChange={(e) => setAktif(e.target.checked)}
                      className="w-4 h-4 accent-[#0071E3]"
                    />
                    Aktif
                  </label>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-medium text-[#515154] mb-1">Yanıt konusu</label>
                <input
                  type="text"
                  value={konu}
                  onChange={(e) => setKonu(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-white border border-black/[0.08] text-[13px] focus:border-[#0071E3] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#515154] mb-1">Otomatik karşılama metni</label>
                <textarea
                  rows={5}
                  value={metin}
                  onChange={(e) => setMetin(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-black/[0.08] text-[13px] leading-relaxed focus:border-[#0071E3] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <p className="flex items-center gap-1 text-[11.5px] font-medium text-[#6E6E73]">
                  <Calendar className="w-3.5 h-3.5" /> Tarih aralığı (isteğe bağlı — boş bırakırsanız sürekli çalışır)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={baslangicTarihi}
                    onChange={(e) => setBaslangicTarihi(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.08] text-[12px]"
                  />
                  <input
                    type="date"
                    value={bitisTarihi}
                    onChange={(e) => setBitisTarihi(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.08] text-[12px]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={!seciliHesapId || kaydediliyor}
                  className="apple-pill-btn inline-flex items-center gap-1.5 h-9 px-5 text-[13px] font-semibold"
                >
                  {kaydediliyor ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-4 h-4" />}
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Pencere>
  );
}
