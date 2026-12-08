'use client';

import { useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Inbox, LayoutGrid, Loader2, Mail, Moon, MoreHorizontal, PenSquare, Send, Star, Sun, type LucideIcon } from 'lucide-react';
import type { PostaKlasor } from '@/lib/posta/tipler';
import { AnahtarYokUyarisi } from './HesapYoneticisi';
import { cn } from './yardimcilar';

/** Hesaplar yüklenirken ya da yüklenemediğinde orta alan */
export function Bekleme({ hata, yeniden }: { hata: string | null; yeniden: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      {hata ? (
        <div role="alert" className="max-w-sm text-center space-y-3">
          <AlertCircle className="w-8 h-8 mx-auto text-red-500" aria-hidden="true" />
          <p className="text-[14px] text-red-700 break-words">{hata}</p>
          <button type="button" onClick={yeniden} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
            Yeniden dene
          </button>
        </div>
      ) : (
        <Loader2 className="w-6 h-6 animate-spin text-[#6E6E73]" role="img" aria-label="Yükleniyor" />
      )}
    </div>
  );
}

/** İlk açılış: henüz hesap yok */
export function Hosgeldin({ anahtarVar, ekle }: { anahtarVar: boolean; ekle: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="max-w-md text-center bg-white rounded-3xl border border-black/[0.08] p-8 shadow-sm space-y-4">
        <span className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-[#0071E3]/10 text-[#0071E3]">
          <Mail className="w-6 h-6" aria-hidden="true" />
        </span>
        <h1 className="text-[20px] font-semibold">Posta Merkezi’ne hoş geldiniz</h1>
        <p className="text-[14px] text-[#515154]">Bütün sitelerinizin posta kutularını tek ekrandan okuyup yanıtlamak için ilk hesabınızı ekleyin.</p>
        {!anahtarVar && <AnahtarYokUyarisi />}
        <button type="button" disabled={!anahtarVar} onClick={ekle} className="apple-pill-btn px-6 min-h-11 text-[14px] font-semibold">
          İlk hesabı ekle
        </button>
      </div>
    </div>
  );
}

const SEKMELER: [PostaKlasor, string, LucideIcon][] = [
  ['gelen', 'Gelen', Inbox],
  ['yildizli', 'Yıldızlı', Star],
  ['gonderilen', 'Gönderilen', Send],
];

/** Telefon: başparmakla erişilen alt sekme çubuğu + yüzen "yeni ileti" düğmesi */
export function TelefonCubugu({
  klasor,
  gelenOkunmamis,
  klasorSec,
  diger,
  yeni,
}: {
  klasor: PostaKlasor;
  gelenOkunmamis: number;
  klasorSec: (k: PostaKlasor) => void;
  diger: () => void;
  yeni: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={yeni}
        aria-label="Yeni ileti"
        className="lg:hidden fixed z-30 right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] w-14 h-14 rounded-2xl apple-pill-btn flex items-center justify-center shadow-[0_8px_24px_rgba(0,113,227,0.4)]"
      >
        <PenSquare className="w-6 h-6" aria-hidden="true" />
      </button>
      <nav aria-label="Hızlı klasörler" className="lg:hidden fixed z-20 inset-x-0 bottom-0 grid grid-cols-4 bg-white/95 backdrop-blur border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)]">
        {SEKMELER.map(([k, ad, Simge]) => (
          <button
            key={k}
            type="button"
            onClick={() => klasorSec(k)}
            aria-current={klasor === k ? 'page' : undefined}
            className={cn('relative min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium', klasor === k ? 'text-[#0071E3]' : 'text-[#515154]')}
          >
            <Simge className="w-5 h-5" aria-hidden="true" />
            {ad}
            {k === 'gelen' && gelenOkunmamis > 0 && (
              <span className="absolute top-1.5 left-1/2 ml-1.5 min-w-5 px-1 rounded-full bg-[#0071E3] text-white text-[10px] leading-4 text-center tabular-nums">
                {gelenOkunmamis > 99 ? '99+' : gelenOkunmamis}
                <span className="sr-only"> okunmamış</span>
              </span>
            )}
          </button>
        ))}
        <button type="button" onClick={diger} className="min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#515154]">
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
          Diğer
        </button>
      </nav>
    </>
  );
}

export interface Duyuru {
  no: number;
  mesaj: string;
  ton: 'tamam' | 'hata' | 'uyari';
}

/** Marka, ileri/geri gezinme ve yönetim paneline dönüş bağlantısı */
export function Marka({
  onGeri,
  onIleri,
  geriEtkin = true,
  ileriEtkin = true,
  koyuMod = false,
  onKoyuMod,
}: {
  onGeri?: () => void;
  onIleri?: () => void;
  geriEtkin?: boolean;
  ileriEtkin?: boolean;
  koyuMod?: boolean;
  onKoyuMod?: () => void;
} = {}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="w-9 h-9 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center shrink-0">
          <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-[15px] tracking-tight leading-none">
            YSN<span className="text-[#0071E3]">Posta</span>
          </span>
          <span className="block text-[11px] text-[#6E6E73] font-medium mt-1 leading-none">Posta Merkezi</span>
        </span>
        {onKoyuMod && (
          <button
            type="button"
            onClick={onKoyuMod}
            aria-label={koyuMod ? 'Açık temaya geç' : 'Koyu temaya geç'}
            title={koyuMod ? 'Açık tema' : 'Koyu tema'}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[#1D1D1F] transition-colors shrink-0"
          >
            {koyuMod ? <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <div className="inline-flex items-center rounded-full bg-[#F5F5F7] border border-black/[0.07] p-0.5">
          <button
            type="button"
            disabled={!geriEtkin}
            onClick={() => (onGeri ? onGeri() : window.history.back())}
            aria-label="Geri"
            title="Geri"
            className="w-8 h-7 flex items-center justify-center rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-35 transition-all"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!ileriEtkin}
            onClick={() => (onIleri ? onIleri() : window.history.forward())}
            aria-label="İleri"
            title="İleri"
            className="w-8 h-7 flex items-center justify-center rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-35 transition-all"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <a
          href="/admin"
          className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-[#F5F5F7] hover:bg-[#1D1D1F] hover:text-white border border-black/[0.07] text-[12px] font-semibold text-[#1D1D1F] transition-colors"
        >
          <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
          Panele Dön
        </a>
      </div>
    </div>
  );
}

/**
 * Gönderim / senkron sonuçları: ekranda kısa bildirim + ekran okuyucular için canlı bölge.
 * Canlı bölge hep DOM'da durur (sonradan eklenen bölgeler bazı okuyucularda duyurulmaz).
 */
export function Bildirim({ duyuru, kapat, ustte }: { duyuru: Duyuru | null; kapat: () => void; ustte: boolean }) {
  useEffect(() => {
    if (!duyuru) return;
    const t = window.setTimeout(kapat, duyuru.ton === 'tamam' ? 5000 : 12000);
    return () => window.clearTimeout(t);
  }, [duyuru, kapat]);

  const Simge = duyuru?.ton === 'hata' ? AlertCircle : duyuru?.ton === 'uyari' ? AlertTriangle : CheckCircle2;
  return (
    <>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {duyuru && duyuru.ton === 'tamam' ? duyuru.mesaj : ''}
      </div>
      <div role="alert" aria-atomic="true" className="sr-only">
        {duyuru && duyuru.ton !== 'tamam' ? duyuru.mesaj : ''}
      </div>
      {duyuru && (
        <div
          key={duyuru.no}
          aria-hidden="true"
          className={cn(
            'fixed z-[70] inset-x-4 flex justify-center pointer-events-none',
            ustte ? 'bottom-[calc(9rem+env(safe-area-inset-bottom))] lg:bottom-6' : 'bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-6',
          )}
        >
          <div
            className={cn(
              'flex items-start gap-2.5 max-w-xl pl-3 pr-2 py-2 rounded-3xl pointer-events-auto text-[13px] font-medium shadow-[0_12px_40px_rgba(0,0,0,0.25)]',
              duyuru.ton === 'uyari' ? 'bg-amber-100 text-amber-950 border border-amber-300' : 'bg-[#1D1D1F] text-white',
            )}
          >
            <Simge
              className={cn('w-4 h-4 shrink-0 mt-0.5', duyuru.ton === 'hata' ? 'text-[#FF6B6B]' : duyuru.ton === 'uyari' ? 'text-amber-700' : 'text-[#34D399]')}
              aria-hidden="true"
            />
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">{duyuru.mesaj}</span>
            <button type="button" tabIndex={-1} onClick={kapat} className="shrink-0 -my-0.5 px-2.5 py-1 rounded-full text-xs opacity-70 hover:opacity-100">
              Kapat
            </button>
          </div>
        </div>
      )}
    </>
  );
}
