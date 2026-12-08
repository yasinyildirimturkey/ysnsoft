'use client';

import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileSpreadsheet, FileText, Image as ImageIcon, Loader2, Paperclip, Search } from 'lucide-react';
import type { EkMerkeziOgesi, PostaHesap } from '@/lib/posta/tipler';
import { ekAdresi, postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import SiteLogo from './SiteLogo';
import { boyutYaz, cn, kisaTarih } from './yardimcilar';

const TURLER = [
  { id: '', ad: 'Tümü' },
  { id: 'pdf', ad: 'PDF' },
  { id: 'gorsel', ad: 'Görsel' },
  { id: 'tablo', ad: 'Excel / Word' },
] as const;

function dosyaIkon(ad: string, tur: string | null) {
  const k = `${ad} ${tur || ''}`.toLowerCase();
  if (k.includes('pdf')) return <FileText className="w-4 h-4 text-rose-600 shrink-0" />;
  if (k.includes('image/') || /\.(png|jpe?g|webp|gif)$/.test(ad.toLowerCase()))
    return <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />;
  if (/\.(xlsx?|csv|docx?)$/.test(ad.toLowerCase()))
    return <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />;
  return <Paperclip className="w-4 h-4 text-[#6E6E73] shrink-0" />;
}

export default function EklerMerkeziPenceresi({
  acik,
  kapat,
  hesaplar,
  onIletiAc,
}: {
  acik: boolean;
  kapat: () => void;
  hesaplar: PostaHesap[];
  onIletiAc: (iletiId: number) => void;
}) {
  const [ekler, setEkler] = useState<EkMerkeziOgesi[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hesapId, setHesapId] = useState<number | null>(null);
  const [tur, setTur] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!acik) return;
    let iptal = false;
    const t = window.setTimeout(() => {
      setYukleniyor(true);
      postaApi
        .eklerMerkezi({ hesapId, tur, q })
        .then((y) => {
          if (!iptal) setEkler(y.ekler);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!iptal) setYukleniyor(false);
        });
    }, 180);
    return () => {
      iptal = true;
      window.clearTimeout(t);
    };
  }, [acik, hesapId, tur, q]);

  const hesapBul = (id: number) => hesaplar.find((h) => h.id === id);

  return (
    <Pencere baslik="Belgeler & Ekler Merkezi" acik={acik} kapat={kapat} genislik="sm:max-w-3xl">
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Dosya adı, konu veya gönderen ara (ör. fatura, sözleşme, pdf)…"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[13.5px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
            />
          </div>
          <select
            value={hesapId ?? ''}
            onChange={(e) => setHesapId(Number(e.target.value) || null)}
            className="h-10 px-3 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[13px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
          >
            <option value="">Tüm siteler ({hesaplar.length})</option>
            {hesaplar.map((h) => (
              <option key={h.id} value={h.id}>
                {h.etiket}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {TURLER.map((t) => (
            <button
              key={t.id || 'tumu'}
              type="button"
              onClick={() => setTur(t.id)}
              className={cn(
                'shrink-0 h-7 px-3 rounded-full text-[11.5px] font-semibold transition-colors',
                tur === t.id ? 'bg-[#1D1D1F] text-white' : 'bg-black/[0.05] text-[#515154] hover:bg-black/[0.09]',
              )}
            >
              {t.ad}
            </button>
          ))}
          <span className="ml-auto text-[11.5px] text-[#8E8E93] tabular-nums shrink-0">{ekler.length} dosya</span>
        </div>

        {yukleniyor ? (
          <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[#6E6E73]">
            <Loader2 className="w-4 h-4 animate-spin" /> Belgeler taranıyor…
          </div>
        ) : !ekler.length ? (
          <div className="py-12 text-center text-[13.5px] text-[#6E6E73]">
            <Paperclip className="w-8 h-8 mx-auto mb-2 text-black/15" />
            Bu filtreye uyan dosya eki bulunamadı.
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] bg-white max-h-[54dvh] overflow-y-auto">
            {ekler.map((e) => {
              const h = hesapBul(e.hesapId);
              return (
                <li key={e.id} className="px-3.5 py-2.5 flex items-center gap-3 hover:bg-black/[0.015]">
                  <span className="w-9 h-9 rounded-xl bg-[#F5F5F7] flex items-center justify-center shrink-0">
                    {dosyaIkon(e.ad, e.tur)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{e.ad}</p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#6E6E73] mt-0.5">
                      {h && (
                        <span className="inline-flex items-center gap-1">
                          <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="xs" />
                          <span className="font-medium text-[#1D1D1F]">{h.etiket}</span>
                        </span>
                      )}
                      <span className="truncate max-w-[14rem]">{e.konu || '(konusuz)'}</span>
                      <span className="tabular-nums">{boyutYaz(e.boyut)}</span>
                      <span className="tabular-nums">{kisaTarih(e.tarih)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        kapat();
                        onIletiAc(e.iletiId);
                      }}
                      title="İlgili e-postayı aç"
                      className="w-8 h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#0071E3]"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <a
                      href={ekAdresi(e.id)}
                      download={e.ad}
                      title="İndir"
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11.5px] font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      İndir
                    </a>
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
