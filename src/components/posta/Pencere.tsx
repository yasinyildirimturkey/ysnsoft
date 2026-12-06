'use client';

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from './yardimcilar';

/** Açık pencereler (iç içe açıldığında Esc ve Tab yalnız en üsttekini etkiler) */
const yigin: symbol[] = [];

const ODAKLANABILIR =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Kipli pencere: telefonda alttan açılan sayfa (sheet), geniş ekranda ortada pencere.
 * Odağı içinde tutar, Esc ile kapanır, kapanınca odağı açan öğeye geri verir.
 */
export default function Pencere({
  baslik,
  acik,
  kapat,
  children,
  genislik = 'max-w-lg',
  altBilgi,
  kenar = false,
}: {
  baslik: string;
  acik: boolean;
  kapat: () => void;
  children: ReactNode;
  genislik?: string;
  altBilgi?: ReactNode;
  /** true: geniş ekranda sağdan açılan panel */
  kenar?: boolean;
}) {
  const kutu = useRef<HTMLDivElement>(null);
  const baslikId = useId();
  const kapatRef = useRef(kapat);
  useEffect(() => {
    kapatRef.current = kapat;
  }, [kapat]);

  useEffect(() => {
    if (!acik) return;
    const ben = Symbol('pencere');
    yigin.push(ben);
    const onceki = document.activeElement as HTMLElement | null;
    const el = kutu.current;
    // İlk alan ya da pencerenin kendisi odak alır
    const ilk = el?.querySelector<HTMLElement>('[data-ilk-odak]') ?? el;
    ilk?.focus();
    const tus = (e: KeyboardEvent) => {
      if (yigin[yigin.length - 1] !== ben) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        kapatRef.current();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const ogeler = [...el.querySelectorAll<HTMLElement>(ODAKLANABILIR)].filter((o) => o.offsetParent !== null);
      if (!ogeler.length) return;
      const [bas, son] = [ogeler[0], ogeler[ogeler.length - 1]];
      if (e.shiftKey && document.activeElement === bas) {
        e.preventDefault();
        son.focus();
      } else if (!e.shiftKey && document.activeElement === son) {
        e.preventDefault();
        bas.focus();
      }
    };
    document.addEventListener('keydown', tus, true);
    const eskiTasma = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tus, true);
      yigin.splice(yigin.indexOf(ben), 1);
      if (!yigin.length) document.body.style.overflow = eskiTasma;
      onceki?.focus?.();
    };
  }, [acik]);

  if (!acik) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4" role="presentation">
      <div aria-hidden="true" className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => kapatRef.current()} />
      <div
        ref={kutu}
        role="dialog"
        aria-modal="true"
        aria-labelledby={baslikId}
        tabIndex={-1}
        className={cn(
          'relative w-full bg-white text-[#1D1D1F] shadow-[0_24px_56px_-12px_rgba(0,0,0,0.3)] flex flex-col',
          'rounded-t-3xl sm:rounded-3xl max-h-[92dvh] sm:max-h-[calc(100dvh-2rem)]',
          'pb-[env(safe-area-inset-bottom)] sm:pb-0',
          kenar && 'lg:fixed lg:right-0 lg:top-0 lg:bottom-0 lg:max-h-none lg:rounded-none lg:rounded-l-3xl',
          genislik,
        )}
      >
        <div className="flex items-center gap-3 px-5 pt-4 pb-3 border-b border-black/[0.06] shrink-0">
          <span aria-hidden="true" className="sm:hidden absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-black/15" />
          <h2 id={baslikId} className="flex-1 min-w-0 truncate text-[17px] font-semibold tracking-tight">
            {baslik}
          </h2>
          <button
            type="button"
            onClick={() => kapatRef.current()}
            aria-label="Kapat"
            className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {altBilgi && <div className="shrink-0 px-5 py-3 border-t border-black/[0.06]">{altBilgi}</div>}
      </div>
    </div>
  );
}

interface OnayIstegi {
  baslik: string;
  metin: string;
  evet: string;
  tehlikeli?: boolean;
  coz: (v: boolean) => void;
}

/** Promise döndüren onay penceresi: `if (await onayla({...})) ...` */
export function useOnay() {
  const [istek, setIstek] = useState<OnayIstegi | null>(null);
  const onayla = useCallback(
    (o: Omit<OnayIstegi, 'coz'>) => new Promise<boolean>((coz) => setIstek({ ...o, coz })),
    [],
  );
  const bitir = (v: boolean) => {
    istek?.coz(v);
    setIstek(null);
  };
  const pencere = (
    <Pencere
      baslik={istek?.baslik ?? ''}
      acik={!!istek}
      kapat={() => bitir(false)}
      genislik="max-w-md"
      altBilgi={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button type="button" onClick={() => bitir(false)} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
            Vazgeç
          </button>
          <button
            type="button"
            data-ilk-odak
            onClick={() => bitir(true)}
            className={cn(
              'px-5 min-h-11 text-[14px] rounded-full font-medium text-white',
              istek?.tehlikeli ? 'bg-red-600 hover:bg-red-700' : 'apple-pill-btn',
            )}
          >
            {istek?.evet}
          </button>
        </div>
      }
    >
      <p className="text-[14px] text-[#515154] leading-relaxed">{istek?.metin}</p>
    </Pencere>
  );
  return { onayla, pencere };
}
