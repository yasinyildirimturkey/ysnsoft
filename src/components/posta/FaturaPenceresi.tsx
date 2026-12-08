'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Loader2, Paperclip, Receipt } from 'lucide-react';
import { ekAdresi, postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import { kisaTarih } from './yardimcilar';

interface FaturaOge {
  iletiId: number;
  hesapId: number;
  tarih: string;
  gonderen: string;
  gonderenAdres: string;
  konu: string;
  tutar: number | null;
  paraBirimi: 'TRY' | 'USD' | 'EUR' | null;
  ekler: Array<{ id: number; dosyaAd: string; boyut: number }>;
}

const SEMBOL: Record<'TRY' | 'USD' | 'EUR', string> = { TRY: '₺', USD: '$', EUR: '€' };

function paraYaz(n: number, pb: 'TRY' | 'USD' | 'EUR'): string {
  return `${SEMBOL[pb]}${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function FaturaPenceresi({
  acik,
  kapat,
  onIletiAc,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  onIletiAc: (id: number) => void;
  duyur: (m: string, hata?: boolean) => void;
}) {
  const [ay, setAy] = useState('');
  const [ogeler, setOgeler] = useState<FaturaOge[]>([]);
  const [toplamlar, setToplamlar] = useState<Record<'TRY' | 'USD' | 'EUR', number>>({ TRY: 0, USD: 0, EUR: 0 });
  const [yukleniyor, setYukleniyor] = useState(false);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    try {
      const y = await postaApi.faturalar(ay || null);
      setOgeler(y.ogeler);
      setToplamlar(y.toplamlar);
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Fatura özeti yüklenemedi.', true);
    } finally {
      setYukleniyor(false);
    }
  }, [ay, duyur]);

  useEffect(() => {
    if (!acik) return;
    const t = window.setTimeout(() => void yukle(), 0);
    return () => window.clearTimeout(t);
  }, [acik, yukle]);

  const csvIndir = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const satirlar = [
      ['Tarih', 'Gönderen', 'E-posta', 'Konu', 'Tutar', 'Para Birimi', 'Ek Sayısı'].map(esc).join(';'),
      ...ogeler.map((o) =>
        [
          o.tarih.slice(0, 10),
          o.gonderen,
          o.gonderenAdres,
          o.konu,
          o.tutar !== null ? String(o.tutar).replace('.', ',') : '',
          o.paraBirimi ?? '',
          String(o.ekler.length),
        ]
          .map(esc)
          .join(';'),
      ),
    ];
    // UTF-8 BOM ile Excel Türkçe karakter desteği
    const blob = new Blob(['\uFEFF' + satirlar.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ysnposta-faturalar-${ay || 'tumu'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    duyur('Fatura listesi CSV olarak indirildi.');
  };

  return (
    <Pencere baslik="Fatura & Makbuz Kasası" acik={acik} kapat={kapat} genislik="sm:max-w-3xl">
      <div className="space-y-4">
        {/* Filtre & CSV Dışa Aktarım */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label className="text-[12px] font-medium text-[#515154]">Dönem:</label>
            <input
              type="month"
              value={ay}
              onChange={(e) => setAy(e.target.value)}
              className="h-8 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-[12.5px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
            />
            {ay && (
              <button
                type="button"
                onClick={() => setAy('')}
                className="text-[11.5px] font-semibold text-[#0071E3] hover:underline"
              >
                Tümü
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={csvIndir}
            disabled={!ogeler.length}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-semibold disabled:opacity-40 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            Excel / CSV İndir
          </button>
        </div>

        {/* Para birimi özetleri */}
        <div className="grid grid-cols-3 gap-2">
          {(['TRY', 'USD', 'EUR'] as const).map((pb) => (
            <div key={pb} className="rounded-2xl bg-[#F5F5F7] border border-black/[0.06] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">{pb} Toplamı</p>
              <p className="mt-0.5 text-[17px] font-bold text-[#1D1D1F] tabular-nums">{paraYaz(toplamlar[pb], pb)}</p>
            </div>
          ))}
        </div>

        {yukleniyor ? (
          <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[#6E6E73]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0071E3]" />
            Finans belgeleri taranıyor…
          </div>
        ) : !ogeler.length ? (
          <div className="py-12 text-center space-y-2 text-[#6E6E73]">
            <Receipt className="w-8 h-8 mx-auto text-black/15" />
            <p className="text-[13.5px]">Bu dönemde fatura veya makbuz iletisi bulunamadı.</p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] overflow-hidden">
            {ogeler.map((o) => (
              <li key={o.iletiId} className="p-3 bg-white hover:bg-[#FAFAFC] flex flex-col sm:flex-row sm:items-center gap-2 transition-colors">
                <button
                  type="button"
                  onClick={() => {
                    kapat();
                    onIletiAc(o.iletiId);
                  }}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#1D1D1F] truncate">{o.gonderen}</span>
                    <span className="text-[11px] text-[#8E8E93] tabular-nums shrink-0">{kisaTarih(o.tarih)}</span>
                  </div>
                  <p className="text-[12.5px] text-[#515154] truncate">{o.konu}</p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  {o.tutar !== null && o.paraBirimi && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[12px] font-bold text-emerald-800 tabular-nums">
                      {paraYaz(o.tutar, o.paraBirimi)}
                    </span>
                  )}
                  {o.ekler.slice(0, 2).map((e) => (
                    <a
                      key={e.id}
                      href={ekAdresi(e.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={e.dosyaAd}
                      className="inline-flex items-center gap-1 h-7 px-2 rounded-lg bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[11px] font-medium text-[#1D1D1F] transition-colors"
                    >
                      <Paperclip className="w-3 h-3" />
                      <Download className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Pencere>
  );
}
