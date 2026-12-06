'use client';

import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  Loader2,
  Mail,
  MailOpen,
  Menu,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { IletiIslem, IletiOzet, PostaHesap, PostaKlasor } from '@/lib/posta/tipler';
import { cn, gonderenGorunum, kisaTarih } from './yardimcilar';

function Iskelet() {
  return (
    <ul aria-hidden="true" className="divide-y divide-black/[0.05]">
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="flex gap-3 px-4 py-3.5 animate-pulse">
          <span className="w-1 self-stretch rounded-full bg-black/[0.06]" />
          <span className="flex-1 space-y-2">
            <span className="flex justify-between gap-4">
              <span className="h-3.5 w-1/3 rounded bg-black/[0.08]" />
              <span className="h-3 w-10 rounded bg-black/[0.06]" />
            </span>
            <span className="block h-3.5 w-2/3 rounded bg-black/[0.07]" />
            <span className="block h-3 w-5/6 rounded bg-black/[0.05]" />
          </span>
        </li>
      ))}
    </ul>
  );
}

const BOS_METIN: Record<PostaKlasor, string> = {
  gelen: 'Gelen kutusu boş.',
  yildizli: 'Yıldızlı ileti yok.',
  gonderilen: 'Gönderilmiş ileti yok.',
  arsiv: 'Arşiv boş.',
  cop: 'Çöp boş.',
};

export default function IletiListesi({ aramaRef, ...p }: {
  baslik: string;
  klasor: PostaKlasor;
  iletiler: IletiOzet[];
  toplam: number;
  yukleniyor: boolean;
  dahaYukleniyor: boolean;
  hata: string | null;
  hesapBul: (id: number) => PostaHesap | undefined;
  birlesik: boolean;
  seciliId: number | null;
  onAc: (id: number) => void;
  secimler: Set<number>;
  onSecim: (id: number, secili: boolean) => void;
  onTumunuSec: (secili: boolean) => void;
  onYildiz: (i: IletiOzet) => void;
  q: string;
  setQ: (q: string) => void;
  yalnizOkunmamis: boolean;
  setYalnizOkunmamis: (v: boolean) => void;
  onYenile: () => void;
  yenileniyor: boolean;
  onDahaFazla: () => void;
  onToplu: (islem: IletiIslem) => void;
  onMenu: () => void;
  aramaRef: React.RefObject<HTMLInputElement | null>;
}) {
  const tumu = p.iletiler.length > 0 && p.iletiler.every((i) => p.secimler.has(i.id));
  const bazi = !tumu && p.iletiler.some((i) => p.secimler.has(i.id));
  const tumuRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (tumuRef.current) tumuRef.current.indeterminate = bazi;
  }, [bazi]);

  const secimSayisi = p.secimler.size;
  const ikonBtn =
    'w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] hover:text-[#1D1D1F] disabled:opacity-40';

  return (
    <section aria-label="İleti listesi" className="flex flex-col min-h-0 h-full bg-white">
      {/* Başlık ve araçlar */}
      <div className="shrink-0 border-b border-black/[0.06] px-2 lg:px-3 pt-2 lg:pt-3 pb-2 space-y-2">
        <div className="flex items-center gap-1">
          <button type="button" onClick={p.onMenu} aria-label="Klasörler ve hesaplar" className={cn(ikonBtn, 'lg:hidden')}>
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="flex-1 min-w-0 truncate px-1 text-[19px] lg:text-[17px] font-semibold tracking-tight">{p.baslik}</h1>
          <button
            type="button"
            onClick={() => p.setYalnizOkunmamis(!p.yalnizOkunmamis)}
            aria-pressed={p.yalnizOkunmamis}
            className={cn(
              'min-h-11 lg:min-h-8 px-3 rounded-full text-[13px] lg:text-[12px] font-medium whitespace-nowrap transition-colors',
              p.yalnizOkunmamis ? 'bg-[#0071E3] text-white' : 'bg-black/[0.05] text-[#515154] hover:bg-black/[0.08]',
            )}
          >
            Yalnız okunmamış
          </button>
          <button type="button" onClick={p.onYenile} disabled={p.yenileniyor} aria-label="Postaları al ve yenile" title="Postaları al ve yenile" className={ikonBtn}>
            <RefreshCw className={cn('w-[18px] h-[18px]', p.yenileniyor && 'animate-spin')} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-1">
          <input
            ref={tumuRef}
            type="checkbox"
            checked={tumu}
            onChange={(e) => p.onTumunuSec(e.target.checked)}
            disabled={!p.iletiler.length}
            aria-label="Listedeki bütün iletileri seç"
            className="hidden lg:block w-4 h-4 mx-2 accent-[#0071E3] shrink-0"
          />
          <label className="relative flex-1 min-w-0">
            <span className="sr-only">İletilerde ara</span>
            <Search className="w-4 h-4 text-[#6E6E73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              ref={aramaRef}
              type="search"
              value={p.q}
              onChange={(e) => p.setQ(e.target.value)}
              placeholder="Ara: gönderen, konu, içerik"
              enterKeyHint="search"
              className="w-full min-h-11 lg:min-h-9 pl-9 pr-9 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[16px] lg:text-[13px] placeholder:text-[#8E8E93] focus:bg-white focus:border-[#0071E3]"
            />
            {p.q && (
              <button
                type="button"
                onClick={() => p.setQ('')}
                aria-label="Aramayı temizle"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.05]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </label>
        </div>

        {secimSayisi > 0 && (
          <div role="toolbar" aria-label="Seçili iletiler" className="hidden lg:flex items-center gap-1 px-1 text-[12px]">
            <span className="font-medium text-[#515154] mr-1 tabular-nums">{secimSayisi} seçili</span>
            <button type="button" onClick={() => p.onToplu('okundu')} className={ikonBtn} aria-label="Okundu yap" title="Okundu yap">
              <MailOpen className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => p.onToplu('okunmadi')} className={ikonBtn} aria-label="Okunmadı yap" title="Okunmadı yap">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </button>
            {p.klasor === 'cop' ? (
              <>
                <button type="button" onClick={() => p.onToplu('geri-al')} className={ikonBtn} aria-label="Geri al" title="Geri al">
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => p.onToplu('kalici-sil')} className={cn(ikonBtn, 'text-red-600')} aria-label="Kalıcı sil" title="Kalıcı sil">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                {p.klasor === 'arsiv' ? (
                  <button type="button" onClick={() => p.onToplu('arsivden-cikar')} className={ikonBtn} aria-label="Arşivden çıkar" title="Arşivden çıkar">
                    <ArchiveRestore className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" onClick={() => p.onToplu('arsivle')} className={ikonBtn} aria-label="Arşivle" title="Arşivle">
                    <Archive className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={() => p.onToplu('cope-at')} className={ikonBtn} aria-label="Çöpe at" title="Çöpe at">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}
            <button type="button" onClick={() => p.onTumunuSec(false)} className="ml-auto px-2 h-8 rounded-full text-[#515154] hover:bg-black/[0.05]">
              Seçimi kaldır
            </button>
          </div>
        )}
      </div>

      {/* Liste */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-28 lg:pb-0">
        {p.yukleniyor && !p.iletiler.length ? (
          <Iskelet />
        ) : p.hata && !p.iletiler.length ? (
          <div role="alert" className="m-4 flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">{p.hata}</span>
          </div>
        ) : !p.iletiler.length ? (
          <div className="px-6 py-16 text-center text-[#6E6E73]">
            <Mail className="w-8 h-8 mx-auto mb-3 text-black/20" aria-hidden="true" />
            <p className="text-[14px]">{p.q || p.yalnizOkunmamis ? 'Bu ölçütlere uyan ileti yok.' : BOS_METIN[p.klasor]}</p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-black/[0.05]">
              {p.iletiler.map((i) => {
                const hesap = p.hesapBul(i.hesapId);
                const secili = p.seciliId === i.id;
                const kisi = i.gelen ? gonderenGorunum(i.kimdenAd, i.kimdenAdres) : `Kime: ${i.kime || '—'}`;
                return (
                  <li key={i.id} className={cn('relative flex items-stretch', secili ? 'bg-[#0071E3]/[0.07]' : 'hover:bg-black/[0.02]')}>
                    <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full" style={{ backgroundColor: hesap?.renk ?? '#C7C7CC' }} />
                    <span className="hidden lg:flex items-start pt-4 pl-4">
                      <input
                        type="checkbox"
                        checked={p.secimler.has(i.id)}
                        onChange={(e) => p.onSecim(i.id, e.target.checked)}
                        aria-label={`Seç: ${i.konu || '(konusuz)'}`}
                        className="w-4 h-4 accent-[#0071E3]"
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => p.onAc(i.id)}
                      aria-current={secili ? 'true' : undefined}
                      className="flex-1 min-w-0 text-left pl-4 lg:pl-3 pr-1 py-3"
                    >
                      <span className="flex items-baseline gap-2">
                        {!i.okundu && <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#0071E3] shrink-0 self-center" />}
                        <span className={cn('flex-1 min-w-0 truncate text-[15px] lg:text-[14px]', i.okundu ? 'text-[#1D1D1F]' : 'font-semibold')}>
                          {!i.okundu && <span className="sr-only">Okunmamış: </span>}
                          {kisi}
                        </span>
                        <time dateTime={i.tarih} className={cn('shrink-0 text-[12px] tabular-nums', i.okundu ? 'text-[#6E6E73]' : 'text-[#0071E3] font-semibold')}>
                          {kisaTarih(i.tarih)}
                        </time>
                      </span>
                      <span className="flex items-center gap-1.5 mt-0.5">
                        <span className={cn('flex-1 min-w-0 truncate text-[14px] lg:text-[13px]', i.okundu ? 'text-[#515154]' : 'font-semibold text-[#1D1D1F]')}>
                          {i.konu || '(konusuz)'}
                        </span>
                        {i.ekVar && (
                          <>
                            <Paperclip className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                            <span className="sr-only">(ekli)</span>
                          </>
                        )}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[13px] lg:text-[12px] text-[#6E6E73]">
                        {p.birlesik && hesap && (
                          <span className="shrink-0 max-w-[40%] truncate rounded-full px-1.5 py-px text-[11px] font-medium" style={{ backgroundColor: `${hesap.renk}1A`, color: hesap.renk }}>
                            {hesap.etiket}
                          </span>
                        )}
                        <span className="flex-1 min-w-0 truncate [overflow-wrap:anywhere]">{i.onizleme}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => p.onYildiz(i)}
                      aria-pressed={i.yildizli}
                      aria-label={i.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
                      className="w-11 shrink-0 flex items-start justify-center pt-3 text-[#8E8E93] hover:text-amber-500"
                    >
                      <Star className={cn('w-[18px] h-[18px]', i.yildizli && 'fill-amber-400 text-amber-500')} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {p.hata && <p role="alert" className="px-4 py-2 text-[12px] text-red-700 break-words">{p.hata}</p>}
            <div className="px-4 py-4 text-center">
              {p.iletiler.length < p.toplam ? (
                <button
                  type="button"
                  onClick={p.onDahaFazla}
                  disabled={p.dahaYukleniyor}
                  className="apple-pill-btn-secondary inline-flex items-center gap-2 px-5 min-h-11 text-[14px]"
                >
                  {p.dahaYukleniyor && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Daha fazla yükle
                </button>
              ) : (
                <p className="text-[12px] text-[#8E8E93] tabular-nums">{p.toplam} ileti</p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
