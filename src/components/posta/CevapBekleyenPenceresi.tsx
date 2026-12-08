'use client';

import { useEffect, useState } from 'react';
import { Clock, ExternalLink, Loader2, Radar, Send } from 'lucide-react';
import type { CevapBekleyenOge, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo from './SiteLogo';
import { cn, kisaTarih } from './yardimcilar';

export default function CevapBekleyenPenceresi({
  acik,
  kapat,
  hesaplar,
  onTakipYaz,
  onIletiAc,
}: {
  acik: boolean;
  kapat: () => void;
  hesaplar: PostaHesap[];
  onTakipYaz: (oge: CevapBekleyenOge) => void;
  onIletiAc: (iletiId: number) => void;
}) {
  const [gun, setGun] = useState(2);
  const [ogeler, setOgeler] = useState<CevapBekleyenOge[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);

  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    const t = window.setTimeout(() => {
      setYukleniyor(true);
      postaApi
        .cevapBekleyenler(gun)
        .then((y) => {
          if (!iptal) setOgeler(y.ogeler);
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
  }, [acik, gun]);

  const hesapBul = (id: number) => hesaplar.find((h) => h.id === id);

  return (
    <Pencere baslik="Cevap Bekleyenler (Takip Radarı)" acik={acik} kapat={kapat} genislik="sm:max-w-2xl">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F5F7] px-3.5 py-2.5 text-[12px] text-[#515154]">
          <span>Gönderdiğiniz ve karşı taraftan henüz yanıt gelmeyen e-postalar:</span>
          <div className="inline-flex items-center gap-1">
            {[1, 2, 3, 7].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGun(g)}
                className={cn(
                  'h-7 px-2.5 rounded-full text-[11.5px] font-semibold transition-colors',
                  gun === g ? 'bg-[#1D1D1F] text-white' : 'bg-white border border-black/[0.08] text-[#515154] hover:text-[#1D1D1F]',
                )}
              >
                {g}+ gün
              </button>
            ))}
          </div>
        </div>

        {yukleniyor ? (
          <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[#6E6E73]">
            <Loader2 className="w-4 h-4 animate-spin" /> Taranıyor…
          </div>
        ) : !ogeler.length ? (
          <div className="py-12 text-center text-[13.5px] text-[#6E6E73] space-y-2">
            <Radar className="w-9 h-9 mx-auto text-emerald-500/50" />
            <p>Harika! {gun}+ gündür cevap bekleyen açık e-postanız yok.</p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-[55dvh] overflow-y-auto">
            {ogeler.map((o) => {
              const h = hesapBul(o.hesapId);
              return (
                <li key={o.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-black/[0.015]">
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    {h && (
                      <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="md" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{o.konu || '(konusuz)'}</span>
                        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10.5px] font-bold">
                          <Clock className="w-3 h-3" /> {o.gecenGun} gün
                        </span>
                      </div>
                      <p className="text-[12px] text-[#515154] truncate">
                        Kime: {o.kime} · {kisaTarih(o.tarih)}
                      </p>
                      {o.onizleme && <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">{o.onizleme}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        kapat();
                        onIletiAc(o.id);
                      }}
                      title="Gönderilen iletiyi gör"
                      className="w-8 h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06]"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        kapat();
                        onTakipYaz(o);
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#0071E3] hover:bg-[#0062C4] text-white text-[11.5px] font-semibold transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Nazik Takip Yaz
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Pencere>
  );
}
