'use client';

import { Archive, AlertTriangle, Inbox, PenSquare, Send, Settings2, Star, Trash2, Layers, type LucideIcon } from 'lucide-react';
import type { PostaHesap, PostaKlasor } from '@/lib/posta/tipler';
import { cn, KLASORLER } from './yardimcilar';

const SIMGE: Record<PostaKlasor, LucideIcon> = {
  gelen: Inbox,
  yildizli: Star,
  gonderilen: Send,
  arsiv: Archive,
  cop: Trash2,
};

function Rozet({ n, vurgu }: { n: number; vurgu?: boolean }) {
  // Sayaç değişince yerleşim kaymasın: en az genişlik sabit, sayı yoksa yer tutucu görünmez kalır
  return (
    <span
      className={cn(
        'min-w-7 px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-center tabular-nums shrink-0',
        n > 0 ? (vurgu ? 'bg-[#0071E3] text-white' : 'bg-black/[0.06] text-[#515154]') : 'invisible',
      )}
    >
      {n > 999 ? '999+' : n || 0}
    </span>
  );
}

export default function KenarCubugu({
  hesaplar,
  klasor,
  hesapId,
  gelenOkunmamis,
  hesapOkunmamis,
  onKlasor,
  onHesap,
  onYeni,
  onHesaplariYonet,
}: {
  hesaplar: PostaHesap[];
  klasor: PostaKlasor;
  hesapId: number | null;
  gelenOkunmamis: number;
  hesapOkunmamis: (h: PostaHesap) => number;
  onKlasor: (k: PostaKlasor) => void;
  onHesap: (id: number | null) => void;
  onYeni: () => void;
  onHesaplariYonet: () => void;
}) {
  const satir =
    'w-full min-h-11 lg:min-h-9 flex items-center gap-2.5 px-3 rounded-xl text-[14px] lg:text-[13px] font-medium text-left transition-colors';
  return (
    <div className="flex flex-col gap-5 min-h-0">
      <button
        type="button"
        onClick={onYeni}
        className="apple-pill-btn hidden lg:flex items-center justify-center gap-2 min-h-11 text-[14px] font-semibold shadow-sm"
      >
        <PenSquare className="w-4 h-4" aria-hidden="true" />
        Yeni ileti
      </button>

      <nav aria-label="Klasörler">
        <ul className="flex flex-col gap-0.5">
          {KLASORLER.map((k) => {
            const Simge = SIMGE[k.id];
            const aktif = klasor === k.id;
            return (
              <li key={k.id}>
                <button
                  type="button"
                  onClick={() => onKlasor(k.id)}
                  aria-current={aktif ? 'page' : undefined}
                  className={cn(satir, aktif ? 'bg-black/[0.06] text-[#1D1D1F]' : 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
                >
                  <Simge className={cn('w-4 h-4 shrink-0', aktif && 'text-[#0071E3]')} aria-hidden="true" />
                  <span className="flex-1 min-w-0 truncate">{k.ad}</span>
                  {k.id === 'gelen' && <Rozet n={gelenOkunmamis} vurgu />}
                  {k.id === 'gelen' && gelenOkunmamis > 0 && <span className="sr-only">, {gelenOkunmamis} okunmamış</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Hesaplar" className="min-h-0">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">Hesaplar</p>
        <ul className="flex flex-col gap-0.5">
          <li>
            <button
              type="button"
              onClick={() => onHesap(null)}
              aria-current={hesapId === null ? 'true' : undefined}
              className={cn(satir, hesapId === null ? 'bg-black/[0.06] text-[#1D1D1F]' : 'text-[#515154] hover:bg-black/[0.04]')}
            >
              <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 min-w-0 truncate">Bütün hesaplar</span>
            </button>
          </li>
          {hesaplar.map((h) => {
            const aktif = hesapId === h.id;
            const n = hesapOkunmamis(h);
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => onHesap(h.id)}
                  aria-current={aktif ? 'true' : undefined}
                  title={h.sonHata ? `Son senkron hatası: ${h.sonHata}` : h.email}
                  className={cn(
                    satir,
                    'py-1.5 lg:min-h-11',
                    aktif ? 'bg-black/[0.06] text-[#1D1D1F]' : 'text-[#515154] hover:bg-black/[0.04]',
                    !h.aktif && 'opacity-60',
                  )}
                >
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: h.renk }} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[#1D1D1F]">{h.etiket}</span>
                      {h.sonHata && (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                          <span className="sr-only">(senkron hatası var)</span>
                        </>
                      )}
                      {!h.aktif && <span className="text-[11px] text-[#6E6E73] shrink-0">(kapalı)</span>}
                    </span>
                    <span className="block truncate text-[12px] font-normal text-[#6E6E73]">{h.email}</span>
                  </span>
                  <Rozet n={n} />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={onHesaplariYonet}
          className={cn(satir, 'mt-2 text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
        >
          <Settings2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">Hesapları yönet</span>
        </button>
      </nav>
    </div>
  );
}
