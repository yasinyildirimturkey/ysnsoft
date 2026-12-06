'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Copy, Eye, EyeOff } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...a: ClassValue[]) => twMerge(clsx(a));

export const GIRDI =
  'w-full min-h-11 px-3.5 rounded-xl border border-black/10 bg-white text-[15px] text-[#1D1D1F] placeholder:text-[#8E8E93] outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20';
export const SIMGE_DUGME = 'shrink-0 w-11 h-11 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] hover:text-[#1D1D1F] disabled:opacity-40';

/** Parola yöneticisi uzantıları ve tarayıcının "parolayı kaydet" önerisi kasa alanlarına karışmasın */
export const KAYDETME = { autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'off', spellCheck: false, 'data-1p-ignore': true, 'data-lpignore': 'true', 'data-bwignore': true } as const;

export interface Duyuru {
  no: number;
  mesaj: string;
  ton: 'tamam' | 'hata';
}

let panoSayaci = 0;
const PANO_SN = 30;

/**
 * Panoya kopyalar. `gizli` değerler 30 sn sonra panodan silinir (sekme o an odakta değilse tarayıcı izin vermez;
 * bu yüzden en iyi çaba). Başarısızsa false.
 */
export async function kopyala(metin: string, gizli: boolean): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(metin);
  } catch {
    return false;
  }
  const ben = ++panoSayaci;
  if (gizli) {
    window.setTimeout(() => {
      if (ben === panoSayaci) void navigator.clipboard.writeText('').catch(() => undefined);
    }, PANO_SN * 1000);
  }
  return true;
}
export const PANO_NOTU = `${PANO_SN} sn sonra panodan silinir`;

/** Kısa bildirim + ekran okuyucu için canlı bölge */
export function Bildirim({ duyuru, kapat }: { duyuru: Duyuru | null; kapat: () => void }) {
  useEffect(() => {
    if (!duyuru) return;
    const t = window.setTimeout(kapat, duyuru.ton === 'tamam' ? 3500 : 9000);
    return () => window.clearTimeout(t);
  }, [duyuru, kapat]);
  const Simge = duyuru?.ton === 'hata' ? AlertCircle : CheckCircle2;
  return (
    <>
      <div role={duyuru?.ton === 'hata' ? 'alert' : 'status'} aria-live="polite" aria-atomic="true" className="sr-only">
        {duyuru?.mesaj ?? ''}
      </div>
      {duyuru && (
        <div key={duyuru.no} aria-hidden="true" className="fixed z-[70] inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] flex justify-center pointer-events-none">
          <div className="flex items-start gap-2.5 max-w-xl px-4 py-2.5 rounded-3xl bg-[#1D1D1F] text-white text-[13px] font-medium shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
            <Simge className={cn('w-4 h-4 shrink-0 mt-0.5', duyuru.ton === 'hata' ? 'text-[#FF6B6B]' : 'text-[#34D399]')} />
            <span className="min-w-0 [overflow-wrap:anywhere]">{duyuru.mesaj}</span>
          </div>
        </div>
      )}
    </>
  );
}

export function Alan({ etiket, children, ipucu }: { etiket: string; children: ReactNode; ipucu?: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[13px] font-medium text-[#515154] mb-1.5">{etiket}</span>
      {children}
      {ipucu && <span className="block text-[12px] text-[#6E6E73] mt-1.5">{ipucu}</span>}
    </label>
  );
}

/**
 * Gizlenebilir metin kutusu. Bilerek type="password" DEĞİL: tarayıcı kasadaki kayıtları kendi parola deposuna
 * kaydetmeyi önermesin diye karakterler CSS ile maskelenir.
 */
export function GizliGirdi({
  deger,
  degistir,
  kopyalandi,
  ad,
  yerTutucu,
  ek,
  gosterBaslangic = false,
}: {
  deger: string;
  degistir: (v: string) => void;
  /** Kopyalama sonucu (bildirim için) */
  kopyalandi?: (tamam: boolean) => void;
  ad: string;
  yerTutucu?: string;
  /** Sağdaki ek düğmeler */
  ek?: ReactNode;
  gosterBaslangic?: boolean;
}) {
  const [acik, setAcik] = useState(gosterBaslangic);
  return (
    <div className="flex items-center gap-1">
      <input
        {...KAYDETME}
        type="text"
        aria-label={ad}
        value={deger}
        placeholder={yerTutucu}
        onChange={(e) => degistir(e.target.value)}
        className={cn(GIRDI, 'font-mono flex-1 min-w-0', !acik && deger && '[-webkit-text-security:disc]')}
      />
      <button type="button" onClick={() => setAcik((v) => !v)} aria-label={acik ? `${ad}: gizle` : `${ad}: göster`} aria-pressed={acik} className={SIMGE_DUGME}>
        {acik ? <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" /> : <Eye className="w-[18px] h-[18px]" aria-hidden="true" />}
      </button>
      {kopyalandi && (
        <button type="button" disabled={!deger} onClick={async () => kopyalandi(await kopyala(deger, true))} aria-label={`${ad}: kopyala`} className={SIMGE_DUGME}>
          <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      )}
      {ek}
    </div>
  );
}
