'use client';

import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Archive,
  CheckSquare,
  Clock,
  ExternalLink,
  MailOpen,
  PartyPopper,
  Reply,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { IletiIslem, IletiOzet, PostaHesap } from '@/lib/posta/tipler';
import Pencere from './Pencere';
import { KategoriEtiketi } from './KategoriBilesenleri';
import { gonderenGorunum, kisaTarih, temizOnizleme } from './yardimcilar';

export default function TriagePenceresi({
  acik,
  kapat,
  iletiler,
  hesapBul,
  onIslem,
  onAc,
  onGorev,
}: {
  acik: boolean;
  kapat: () => void;
  iletiler: IletiOzet[];
  hesapBul: (id: number) => PostaHesap | undefined;
  onIslem: (islem: IletiIslem, id: number) => void;
  onAc: (id: number) => void;
  onGorev: (i: IletiOzet) => void;
}) {
  const [kuyruk, setKuyruk] = useState<IletiOzet[]>([]);
  const [toplam, setToplam] = useState(0);
  const [islenen, setIslenen] = useState(0);

  useEffect(() => {
    if (!acik) return;
    const t = window.setTimeout(() => {
      const okunmamis = iletiler.filter((i) => !i.okundu);
      const baslangic = okunmamis.length ? okunmamis : iletiler.slice(0, 20);
      setKuyruk(baslangic);
      setToplam(baslangic.length);
      setIslenen(0);
    }, 0);
    return () => window.clearTimeout(t);
  }, [acik, iletiler]);

  const mevcut = kuyruk[0] ?? null;

  const ilerle = useCallback(
    (aksiyon: 'arsiv' | 'cop' | 'okundu' | 'gorev' | 'gec' | 'ac') => {
      if (!mevcut) return;
      if (aksiyon === 'arsiv') onIslem('arsivle', mevcut.id);
      else if (aksiyon === 'cop') onIslem('cope-at', mevcut.id);
      else if (aksiyon === 'okundu') onIslem('okundu', mevcut.id);
      else if (aksiyon === 'gorev') {
        onGorev(mevcut);
        onIslem('okundu', mevcut.id);
      } else if (aksiyon === 'ac') {
        kapat();
        onAc(mevcut.id);
        return;
      }

      setKuyruk((cur) => {
        const kalan = cur.slice(1);
        if (kalan.length === 0 && cur.length > 0) {
          confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
        }
        return kalan;
      });
      setIslenen((n) => n + 1);
    },
    [mevcut, onIslem, onGorev, kapat, onAc],
  );

  // Klavye kısayolları: E arşiv · D çöp · G görev · R aç/yanıtla · Space geç
  useEffect(() => {
    if (!acik || !mevcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'e') { e.preventDefault(); ilerle('arsiv'); }
      else if (k === 'd') { e.preventDefault(); ilerle('cop'); }
      else if (k === 'g') { e.preventDefault(); ilerle('gorev'); }
      else if (k === 'r') { e.preventDefault(); ilerle('ac'); }
      else if (k === ' ') { e.preventDefault(); ilerle('gec'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [acik, mevcut, ilerle]);

  const yuzde = toplam > 0 ? Math.min(100, Math.round((islenen / toplam) * 100)) : 100;
  const hesap = mevcut ? hesapBul(mevcut.hesapId) : undefined;

  return (
    <Pencere baslik="Hızlı Triage · Inbox Zero" acik={acik} kapat={kapat} genislik="sm:max-w-xl">
      <div className="space-y-4">
        {/* İlerleme çubuğu */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[12px] text-[#6E6E73]">
            <span>
              <b className="text-[#1D1D1F] tabular-nums">{islenen}</b> / {toplam} işlendi
            </span>
            <span className="font-semibold text-[#0071E3] tabular-nums">%{yuzde}</span>
          </div>
          <div className="h-2 rounded-full bg-[#F5F5F7] overflow-hidden">
            <div
              className="h-full bg-[#0071E3] rounded-full transition-all duration-300"
              style={{ width: `${yuzde}%` }}
            />
          </div>
        </div>

        {!mevcut ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <PartyPopper className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="text-[18px] font-bold text-[#1D1D1F]">Inbox Zero!</h3>
            <p className="text-[13px] text-[#6E6E73]">Listedeki tüm okunmamış iletiler üzerinde karar verdiniz.</p>
            <button
              type="button"
              onClick={kapat}
              className="apple-pill-btn inline-flex items-center justify-center h-9 px-5 text-[13px] font-semibold"
            >
              Tamam
            </button>
          </div>
        ) : (
          <>
            {/* Odak Kartı */}
            <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFC] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[12px] text-[#6E6E73]">
                <div className="flex items-center gap-1.5 min-w-0">
                  {hesap && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0"
                      style={{ backgroundColor: `${hesap.renk}18`, color: hesap.renk }}
                    >
                      {hesap.etiket}
                    </span>
                  )}
                  {mevcut.kategori && <KategoriEtiketi kategori={mevcut.kategori} boyut="xs" />}
                </div>
                <span className="tabular-nums shrink-0">{kisaTarih(mevcut.tarih)}</span>
              </div>

              <p className="text-[13px] font-semibold text-[#515154]">
                {gonderenGorunum(mevcut.kimdenAd, mevcut.kimdenAdres)}
                <span className="font-normal text-[#8E8E93]"> · {mevcut.kimdenAdres}</span>
              </p>

              <h3 className="text-[16px] font-bold text-[#1D1D1F] leading-snug">
                {mevcut.konu || '(konusuz)'}
              </h3>

              <p className="text-[13.5px] text-[#515154] leading-relaxed">
                {temizOnizleme(mevcut.onizleme) || 'Önizleme metni yok.'}
              </p>

              <button
                type="button"
                onClick={() => ilerle('ac')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0071E3] hover:underline pt-1"
              >
                İletiyi tam aç ve yanıtla <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Hızlı Karar Butonları */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => ilerle('arsiv')}
                className="h-10 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-900 text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Archive className="w-4 h-4" />
                Arşivle <kbd className="text-[10px] opacity-70 font-mono">E</kbd>
              </button>
              <button
                type="button"
                onClick={() => ilerle('okundu')}
                className="h-10 px-3 rounded-xl bg-[#0071E3]/[0.09] hover:bg-[#0071E3]/[0.16] text-[#0071E3] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <MailOpen className="w-4 h-4" />
                Okundu
              </button>
              <button
                type="button"
                onClick={() => ilerle('gorev')}
                className="h-10 px-3 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200/80 text-violet-900 text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <CheckSquare className="w-4 h-4" />
                Görev Yap <kbd className="text-[10px] opacity-70 font-mono">G</kbd>
              </button>
              <button
                type="button"
                onClick={() => ilerle('ac')}
                className="h-10 px-3 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.08] text-[#1D1D1F] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Reply className="w-4 h-4" />
                Yanıtla <kbd className="text-[10px] opacity-70 font-mono">R</kbd>
              </button>
              <button
                type="button"
                onClick={() => ilerle('cop')}
                className="h-10 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-700 text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Çöpe At <kbd className="text-[10px] opacity-70 font-mono">D</kbd>
              </button>
              <button
                type="button"
                onClick={() => ilerle('gec')}
                className="h-10 px-3 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.08] text-[#515154] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                Geç <kbd className="text-[10px] opacity-70 font-mono">␣</kbd>
              </button>
            </div>
            <p className="text-center text-[11px] text-[#8E8E93] inline-flex items-center justify-center gap-1 w-full">
              <Clock className="w-3 h-3" /> Kalan {kuyruk.length} ileti · Klavye ile anında karar verebilirsiniz
            </p>
          </>
        )}
      </div>
    </Pencere>
  );
}
