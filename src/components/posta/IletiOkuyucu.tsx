'use client';

import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Download,
  Forward,
  Mail,
  MailOpen,
  Paperclip,
  Reply,
  ReplyAll,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import type { IletiDetay, IletiIslem, PostaHesap, PostaKlasor } from '@/lib/posta/tipler';
import { ekAdresi } from '@/lib/posta/istemci';
import IletiGovdesi from './IletiGovdesi';
import { boyutYaz, cn, gonderenGorunum, tamTarih, type YazmaTuru } from './yardimcilar';

const ikonBtn =
  'w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] hover:text-[#1D1D1F] shrink-0';

function Bos({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center text-[#6E6E73]">{children}</div>;
}

export default function IletiOkuyucu({
  ileti,
  yukleniyor,
  hata,
  hesap,
  klasor,
  secimVar,
  onGeri,
  onYeniden,
  onYaz,
  onIslem,
  onGorseller,
}: {
  ileti: IletiDetay | null;
  yukleniyor: boolean;
  hata: string | null;
  hesap: PostaHesap | undefined;
  klasor: PostaKlasor;
  secimVar: boolean;
  onGeri: () => void;
  onYeniden: () => void;
  onYaz: (tur: YazmaTuru) => void;
  onIslem: (islem: IletiIslem) => void;
  onGorseller: (() => void) | null;
}) {
  const ustCubuk = (
    <div className="shrink-0 flex items-center gap-0.5 px-1 lg:px-3 pt-1 lg:pt-2 pb-1 lg:pb-2 border-b border-black/[0.06]">
      <button type="button" onClick={onGeri} aria-label="Listeye dön" className={cn(ikonBtn, 'lg:hidden')}>
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      {ileti && (
        <>
          <div className="hidden lg:flex items-center gap-0.5 mr-auto">
            <button type="button" onClick={() => onYaz('yanit')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <Reply className="w-4 h-4" aria-hidden="true" /> Yanıtla
            </button>
            <button type="button" onClick={() => onYaz('tumu')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <ReplyAll className="w-4 h-4" aria-hidden="true" /> Tümünü yanıtla
            </button>
            <button type="button" onClick={() => onYaz('ilet')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <Forward className="w-4 h-4" aria-hidden="true" /> İlet
            </button>
          </div>
          <span className="flex-1 lg:hidden" />
          <button
            type="button"
            onClick={() => onIslem(ileti.yildizli ? 'yildiz-kaldir' : 'yildiz')}
            aria-pressed={ileti.yildizli}
            aria-label={ileti.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
            title={ileti.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
            className={ikonBtn}
          >
            <Star className={cn('w-[18px] h-[18px]', ileti.yildizli && 'fill-amber-400 text-amber-500')} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onIslem(ileti.okundu ? 'okunmadi' : 'okundu')}
            aria-label={ileti.okundu ? 'Okunmadı yap' : 'Okundu yap'}
            title={ileti.okundu ? 'Okunmadı yap' : 'Okundu yap'}
            className={ikonBtn}
          >
            {ileti.okundu ? <Mail className="w-[18px] h-[18px]" aria-hidden="true" /> : <MailOpen className="w-[18px] h-[18px]" aria-hidden="true" />}
          </button>
          {klasor === 'cop' ? (
            <>
              <button type="button" onClick={() => onIslem('geri-al')} aria-label="Çöpten geri al" title="Çöpten geri al" className={ikonBtn}>
                <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onIslem('kalici-sil')} aria-label="Kalıcı sil" title="Kalıcı sil" className={cn(ikonBtn, 'text-red-600 hover:text-red-700 hover:bg-red-50')}>
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              {klasor === 'arsiv' ? (
                <button type="button" onClick={() => onIslem('arsivden-cikar')} aria-label="Arşivden çıkar" title="Arşivden çıkar" className={ikonBtn}>
                  <ArchiveRestore className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => onIslem('arsivle')} aria-label="Arşivle" title="Arşivle (e)" className={ikonBtn}>
                  <Archive className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              )}
              <button type="button" onClick={() => onIslem('cope-at')} aria-label="Çöpe at" title="Çöpe at" className={ikonBtn}>
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </>
          )}
        </>
      )}
    </div>
  );

  if (!ileti) {
    return (
      <section aria-label="İleti" className="flex flex-col h-full min-h-0 bg-white">
        {ustCubuk}
        {yukleniyor ? (
          <div aria-hidden="true" className="p-6 space-y-4 animate-pulse">
            <div className="h-6 w-2/3 rounded bg-black/[0.08]" />
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-black/[0.07]" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-black/[0.07]" />
                <div className="h-3 w-1/2 rounded bg-black/[0.05]" />
              </div>
            </div>
            <div className="space-y-2 pt-4">
              {[100, 92, 96, 70, 85].map((w, i) => (
                <div key={i} className="h-3 rounded bg-black/[0.05]" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        ) : hata ? (
          <Bos>
            <AlertCircle className="w-8 h-8 text-red-500" aria-hidden="true" />
            <p role="alert" className="text-[14px] text-red-700 max-w-sm break-words">{hata}</p>
            <button type="button" onClick={onYeniden} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
              Yeniden dene
            </button>
          </Bos>
        ) : (
          <Bos>
            <Mail className="w-10 h-10 text-black/15" aria-hidden="true" />
            <p className="text-[14px]">{secimVar ? 'Seçili iletilere listedeki araçlarla işlem yapabilirsiniz.' : 'Okumak için bir ileti seçin.'}</p>
          </Bos>
        )}
      </section>
    );
  }

  const ekler = ileti.ekler.filter((e) => !e.satirIci);
  const kimden = gonderenGorunum(ileti.kimdenAd, ileti.kimdenAdres);
  const bas = (kimden.trim()[0] || '?').toLocaleUpperCase('tr-TR');

  return (
    <section aria-label="İleti" className="flex flex-col h-full min-h-0 bg-white">
      {ustCubuk}
      <div className="shrink-0 max-h-[45dvh] lg:max-h-[40%] overflow-y-auto px-4 lg:px-6 pt-4 pb-3">
        <h2 className="text-[19px] lg:text-[20px] font-semibold tracking-tight leading-snug [overflow-wrap:anywhere]">
          {ileti.konu || '(konusuz)'}
        </h2>
        <div className="mt-3 flex items-start gap-3">
          <span
            aria-hidden="true"
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white text-[15px] font-semibold"
            style={{ backgroundColor: hesap?.renk ?? '#8E8E93' }}
          >
            {bas}
          </span>
          <div className="flex-1 min-w-0 text-[13px] text-[#515154] space-y-0.5">
            <p className="[overflow-wrap:anywhere]">
              <span className="font-semibold text-[#1D1D1F]">{kimden}</span>
              {ileti.kimdenAd && <span className="text-[#6E6E73]"> &lt;{ileti.kimdenAdres}&gt;</span>}
            </p>
            <p className="[overflow-wrap:anywhere]">
              <span className="text-[#6E6E73]">Kime: </span>
              {ileti.kime || '—'}
            </p>
            {ileti.cc && (
              <p className="[overflow-wrap:anywhere]">
                <span className="text-[#6E6E73]">Cc: </span>
                {ileti.cc}
              </p>
            )}
            {ileti.bcc && (
              <p className="[overflow-wrap:anywhere]">
                <span className="text-[#6E6E73]">Bcc: </span>
                {ileti.bcc}
              </p>
            )}
            <p className="text-[#6E6E73]">
              <time dateTime={ileti.tarih}>{tamTarih(ileti.tarih)}</time>
            </p>
            {hesap && (
              <p className="flex items-center gap-1.5 min-w-0 pt-0.5">
                <span aria-hidden="true" className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hesap.renk }} />
                <span className="truncate">
                  {ileti.gelen ? 'Alan hesap' : 'Gönderen hesap'}: <span className="font-medium text-[#1D1D1F]">{hesap.etiket}</span> · {hesap.email}
                </span>
              </p>
            )}
          </div>
        </div>

        {ekler.length > 0 && (
          <ul aria-label="Ekler" className="mt-3 flex flex-wrap gap-2">
            {ekler.map((e) => (
              <li key={e.id} className="max-w-full">
                <a
                  href={ekAdresi(e.id)}
                  download={e.ad}
                  className="group flex items-center gap-2 max-w-full min-h-11 lg:min-h-9 pl-3 pr-2 rounded-xl border border-black/[0.08] bg-[#F5F5F7] hover:bg-white hover:border-[#0071E3]/40 text-[13px]"
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                  <span className="min-w-0 truncate max-w-[14rem] text-[#1D1D1F]">{e.ad}</span>
                  <span className="shrink-0 text-[11px] text-[#6E6E73] tabular-nums">{boyutYaz(e.boyut)}</span>
                  <Download className="w-3.5 h-3.5 shrink-0 text-[#6E6E73] group-hover:text-[#0071E3]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <IletiGovdesi ileti={ileti} gorselleriGoster={onGorseller} />

      {/* Telefonda başparmakla erişilen alt çubuk */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 border-t border-black/[0.08] bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {([
          ['yanit', 'Yanıtla', Reply],
          ['tumu', 'Tümünü yanıtla', ReplyAll],
          ['ilet', 'İlet', Forward],
        ] as const).map(([tur, ad, Simge]) => (
          <button key={tur} type="button" onClick={() => onYaz(tur)} className="min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#1D1D1F] active:bg-black/[0.04]">
            <Simge className="w-5 h-5 text-[#0071E3]" aria-hidden="true" />
            {ad}
          </button>
        ))}
      </div>
    </section>
  );
}
