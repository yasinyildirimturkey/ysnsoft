'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Ban,
  BellRing,
  Briefcase,
  ChevronDown,
  Filter,
  Inbox,
  Loader2,
  Plus,
  Receipt,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
  UserRoundCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import type {
  KategoriKurali,
  KategoriSayac,
  PostaKategori,
  PostaKategoriFiltre,
  PostaKategoriKaynak,
} from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import { cn, yalinAdres } from './yardimcilar';

export interface KategoriSekme {
  kod: PostaKategoriFiltre;
  ad: string;
  kisaAd: string;
  ikon: LucideIcon;
  ikonRenk: string;
  aktifSinif: string;
  rozetSinif: string;
  aciklama: string;
  grup: 'onemli' | 'onemsiz' | 'tumu';
}

export const KATEGORI_SEKMELERI: KategoriSekme[] = [
  {
    kod: 'ONEMLI',
    ad: 'Önemli',
    kisaAd: 'Önemli',
    ikon: Sparkles,
    ikonRenk: 'text-[#0071E3]',
    aktifSinif: 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm',
    rozetSinif: 'bg-[#0071E3]/10 text-[#0071E3]',
    aciklama: 'İş, Müşteri ve Fatura & Finans iletileri',
    grup: 'onemli',
  },
  {
    kod: 'IS',
    ad: 'İş & Proje',
    kisaAd: 'İş',
    ikon: Briefcase,
    ikonRenk: 'text-emerald-600',
    aktifSinif: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    rozetSinif: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    aciklama: 'Doğrudan iş yazışmaları ve ekip içi iletiler',
    grup: 'onemli',
  },
  {
    kod: 'MUSTERI',
    ad: 'Müşteri & Teklif',
    kisaAd: 'Müşteri',
    ikon: UserRoundCheck,
    ikonRenk: 'text-indigo-600',
    aktifSinif: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    rozetSinif: 'bg-indigo-50 text-indigo-700 border border-indigo-200/70',
    aciklama: 'Teklif talepleri, iletişim formları, destek ve başvurular',
    grup: 'onemli',
  },
  {
    kod: 'FINANS',
    ad: 'Fatura & Finans',
    kisaAd: 'Finans',
    ikon: Receipt,
    ikonRenk: 'text-violet-600',
    aktifSinif: 'bg-violet-600 text-white border-violet-600 shadow-sm',
    rozetSinif: 'bg-violet-50 text-violet-700 border border-violet-200/70',
    aciklama: 'Fatura, e-arşiv, banka, dekont ve ödeme bildirimleri',
    grup: 'onemli',
  },
  {
    kod: 'ONEMSIZ',
    ad: 'Önemsizler',
    kisaAd: 'Önemsiz',
    ikon: Filter,
    ikonRenk: 'text-[#6E6E73]',
    aktifSinif: 'bg-[#1D1D1F] text-white border-[#1D1D1F] shadow-sm',
    rozetSinif: 'bg-black/[0.06] text-[#515154]',
    aciklama: 'Tanıtımlar, bildirimler, sosyal ağ ve gereksiz iletiler',
    grup: 'onemsiz',
  },
  {
    kod: 'TANITIM',
    ad: 'Tanıtımlar',
    kisaAd: 'Tanıtım',
    ikon: Tag,
    ikonRenk: 'text-rose-600',
    aktifSinif: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    rozetSinif: 'bg-rose-50 text-rose-700 border border-rose-200/70',
    aciklama: 'Kampanya, indirim, bülten ve pazarlama iletileri',
    grup: 'onemsiz',
  },
  {
    kod: 'GUNCELLEME',
    ad: 'Bildirimler',
    kisaAd: 'Bildirim',
    ikon: BellRing,
    ikonRenk: 'text-amber-600',
    aktifSinif: 'bg-amber-600 text-white border-amber-600 shadow-sm',
    rozetSinif: 'bg-amber-50 text-amber-800 border border-amber-200/70',
    aciklama: 'No-reply, kargo, doğrulama kodu, sunucu ve güvenlik uyarıları',
    grup: 'onemsiz',
  },
  {
    kod: 'SOSYAL',
    ad: 'Sosyal',
    kisaAd: 'Sosyal',
    ikon: Users,
    ikonRenk: 'text-sky-600',
    aktifSinif: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    rozetSinif: 'bg-sky-50 text-sky-700 border border-sky-200/70',
    aciklama: 'LinkedIn, Instagram, Facebook, X ve diğer sosyal ağlar',
    grup: 'onemsiz',
  },
  {
    kod: 'GEREKSIZ',
    ad: 'Gereksiz',
    kisaAd: 'Gereksiz',
    ikon: Ban,
    ikonRenk: 'text-slate-500',
    aktifSinif: 'bg-slate-600 text-white border-slate-600 shadow-sm',
    rozetSinif: 'bg-slate-100 text-slate-600 border border-slate-200/80',
    aciklama: 'Spam izi ve istenmeyen iletiler',
    grup: 'onemsiz',
  },
  {
    kod: 'TUMU',
    ad: 'Tümü',
    kisaAd: 'Tümü',
    ikon: Inbox,
    ikonRenk: 'text-[#515154]',
    aktifSinif: 'bg-[#1D1D1F] text-white border-[#1D1D1F] shadow-sm',
    rozetSinif: 'bg-black/[0.06] text-[#515154]',
    aciklama: 'Bütün gelen kutusu',
    grup: 'tumu',
  },
];

export const KATEGORI_HARITA = Object.fromEntries(
  KATEGORI_SEKMELERI.map((s) => [s.kod, s]),
) as Record<PostaKategoriFiltre, KategoriSekme>;

export const SOMUT_KATEGORILER = KATEGORI_SEKMELERI.filter(
  (s): s is KategoriSekme & { kod: PostaKategori } =>
    s.kod !== 'ONEMLI' && s.kod !== 'ONEMSIZ' && s.kod !== 'TUMU',
);

const KAYNAK_ETIKET: Record<PostaKategoriKaynak, string> = {
  ELLE: 'elle seçildi',
  KURAL: 'gönderen kuralı',
  SEZGI: 'otomatik tasnif',
};

/** Satır veya okuma başlığında kompakt kategori rozeti. */
export function KategoriEtiketi({
  kategori,
  kaynak,
  boyut = 'sm',
}: {
  kategori?: PostaKategori | null;
  kaynak?: PostaKategoriKaynak | null;
  boyut?: 'xs' | 'sm';
}) {
  if (!kategori) return null;
  const s = KATEGORI_HARITA[kategori];
  if (!s) return null;
  const Ikon = s.ikon;
  return (
    <span
      title={kaynak ? `Kategori: ${s.ad} (${KAYNAK_ETIKET[kaynak]})` : s.ad}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full font-semibold leading-none',
        boyut === 'xs' ? 'px-1.5 py-[3px] text-[10px]' : 'px-2 py-1 text-[11px]',
        s.rozetSinif,
      )}
    >
      <Ikon className={boyut === 'xs' ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0'} aria-hidden="true" />
      <span>{boyut === 'xs' ? s.kisaAd : s.ad}</span>
    </span>
  );
}

/** Masaüstü sol menüde Gelen Kutusu altındaki akıllı kategori rayı. */
export function KategoriRayi({
  secili,
  aktif,
  sayilar,
  onSec,
  onKurallar,
}: {
  secili: PostaKategoriFiltre;
  aktif: boolean;
  sayilar?: Record<PostaKategoriFiltre, KategoriSayac>;
  onSec: (k: PostaKategoriFiltre) => void;
  onKurallar: () => void;
}) {
  const onemliler: PostaKategoriFiltre[] = ['ONEMLI', 'IS', 'MUSTERI', 'FINANS'];
  const onemsizler: PostaKategoriFiltre[] = ['ONEMSIZ', 'TANITIM', 'GUNCELLEME', 'SOSYAL', 'GEREKSIZ'];

  const satirCiz = (kod: PostaKategoriFiltre, girintili = false) => {
    const s = KATEGORI_HARITA[kod];
    const Ikon = s.ikon;
    const secik = aktif && secili === kod;
    const n = sayilar?.[kod];
    const okunmamis = n?.okunmamis ?? 0;
    const toplam = n?.toplam ?? 0;
    const onemliMi = s.grup === 'onemli';
    return (
      <button
        key={kod}
        type="button"
        role="tab"
        aria-selected={secik}
        title={`${s.ad}: ${s.aciklama}${toplam ? ` (${toplam} ileti)` : ''}`}
        onClick={() => onSec(kod)}
        className={cn(
          'w-full flex items-center gap-2 rounded-xl py-1.5 pr-2 text-left text-[12.5px] transition-colors',
          girintili ? 'pl-5' : 'pl-2.5',
          secik
            ? 'bg-[#0071E3]/[0.1] text-[#0071E3] font-semibold'
            : 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]',
        )}
      >
        <Ikon className={cn('w-3.5 h-3.5 shrink-0', secik ? 'text-[#0071E3]' : s.ikonRenk)} aria-hidden="true" />
        <span className="flex-1 min-w-0 truncate">{s.ad}</span>
        {okunmamis > 0 ? (
          <span
            className={cn(
              'min-w-5 px-1.5 py-px rounded-full text-[10px] font-bold text-center tabular-nums',
              onemliMi ? 'bg-[#0071E3] text-white' : 'bg-black/[0.08] text-[#515154]',
            )}
          >
            {okunmamis > 99 ? '99+' : okunmamis}
          </span>
        ) : toplam > 0 ? (
          <span className="text-[10px] text-[#8E8E93] tabular-nums pr-1">{toplam > 999 ? '999+' : toplam}</span>
        ) : null}
      </button>
    );
  };

  return (
    <div
      role="tablist"
      aria-label="Akıllı kategoriler"
      className="mt-1 ml-3 pl-2 border-l border-black/[0.07] space-y-0.5"
    >
      {onemliler.map((k, idx) => satirCiz(k, idx > 0))}
      <div className="my-1.5 border-t border-black/[0.05]" />
      {onemsizler.map((k, idx) => satirCiz(k, idx > 0))}
      <div className="my-1.5 border-t border-black/[0.05]" />
      {satirCiz('TUMU', false)}
      <button
        type="button"
        onClick={onKurallar}
        className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-[11.5px] font-medium text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] transition-colors"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">Tasnif kuralları…</span>
      </button>
    </div>
  );
}

/** Liste üstünde hızlı kategori çipleri (masaüstünde temiz 3'lü segment, mobilde tam kaydırılabilir şerit). */
export function KategoriSeridi({
  secili,
  sayilar,
  onSec,
  onKurallar,
}: {
  secili: PostaKategoriFiltre;
  sayilar?: Record<PostaKategoriFiltre, KategoriSayac>;
  onSec: (k: PostaKategoriFiltre) => void;
  onKurallar: () => void;
}) {
  const sira: PostaKategoriFiltre[] = [
    'ONEMLI',
    'ONEMSIZ',
    'TANITIM',
    'MUSTERI',
    'FINANS',
    'GUNCELLEME',
    'SOSYAL',
    'GEREKSIZ',
    'TUMU',
  ];
  const segmentler: PostaKategoriFiltre[] = ['ONEMLI', 'ONEMSIZ', 'TUMU'];

  return (
    <>
      {/* Masaüstü (lg+): sol menüde tüm alt kategoriler zaten olduğu için 3'lü Apple segment çubuğu */}
      <div
        role="tablist"
        aria-label="Hızlı kategori görünümü"
        className="hidden lg:grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F5F7] border border-black/[0.05]"
      >
        {segmentler.map((kod) => {
          const s = KATEGORI_HARITA[kod];
          const Ikon = s.ikon;
          const aktif = secili === kod;
          const n = sayilar?.[kod]?.okunmamis ?? 0;
          return (
            <button
              key={kod}
              type="button"
              role="tab"
              aria-selected={aktif}
              title={s.aciklama}
              onClick={() => onSec(kod)}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 h-7 px-2 rounded-lg text-[12px] font-medium transition-all',
                aktif
                  ? 'bg-white text-[#1D1D1F] font-semibold shadow-xs'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]',
              )}
            >
              <Ikon className={cn('w-3.5 h-3.5 shrink-0', aktif ? s.ikonRenk : 'text-[#8E8E93]')} aria-hidden="true" />
              <span className="truncate">{s.kisaAd}</span>
              {n > 0 && (
                <span
                  className={cn(
                    'min-w-4 px-1 py-px rounded-full text-[10px] font-bold text-center tabular-nums leading-tight',
                    aktif && kod === 'ONEMLI'
                      ? 'bg-[#0071E3] text-white'
                      : 'bg-black/[0.08] text-[#515154]',
                  )}
                >
                  {n > 99 ? '99+' : n}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mobil / tablet (< lg): tüm kategoriler yatay kaydırılabilir çipler */}
      <div
        role="tablist"
        aria-label="Kategori filtresi"
        className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-0.5 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {sira.map((kod) => {
          const s = KATEGORI_HARITA[kod];
          const Ikon = s.ikon;
          const aktif = secili === kod;
          const n = sayilar?.[kod];
          const okunmamis = n?.okunmamis ?? 0;
          return (
            <button
              key={kod}
              type="button"
              role="tab"
              aria-selected={aktif}
              title={s.aciklama}
              onClick={() => onSec(kod)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 h-8 px-2.5 rounded-full border text-[12px] font-medium transition-all',
                aktif
                  ? s.aktifSinif
                  : 'bg-[#F5F5F7] border-black/[0.06] text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]',
              )}
            >
              <Ikon className={cn('w-3.5 h-3.5 shrink-0', aktif ? 'text-white' : s.ikonRenk)} aria-hidden="true" />
              <span>{s.kisaAd}</span>
              {okunmamis > 0 && (
                <span
                  className={cn(
                    'min-w-4 px-1 py-px rounded-full text-[10px] font-bold text-center tabular-nums leading-tight',
                    aktif ? 'bg-white/25 text-white' : 'bg-black/[0.08] text-[#1D1D1F]',
                  )}
                >
                  {okunmamis > 99 ? '99+' : okunmamis}
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onKurallar}
          title="Gönderen kurallarını yönet"
          className="inline-flex shrink-0 items-center gap-1 h-8 px-2.5 rounded-full border border-dashed border-black/[0.15] text-[12px] font-medium text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] transition-colors"
        >
          <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
          <span>Kurallar</span>
        </button>
      </div>
    </>
  );
}

/** Okuma penceresi başlığında: kategoriyi değiştir + "bu göndericiden gelenler her zaman…" kuralı. */
export function KategoriDegistir({
  iletiId,
  kategori,
  kaynak,
  kimdenAdres,
  gelen,
  onDegisti,
}: {
  iletiId: number;
  kategori?: PostaKategori | null;
  kaynak?: PostaKategoriKaynak | null;
  kimdenAdres: string;
  gelen: boolean;
  onDegisti: (sonuc: {
    kategori: PostaKategori;
    kategoriKaynak: PostaKategoriKaynak;
    kural?: { gonderen: string; uygulanan: number } | null;
  }) => void;
}) {
  const [acik, setAcik] = useState(false);
  const [secim, setSecim] = useState<PostaKategori | ''>(kategori || '');
  const [herZaman, setHerZaman] = useState(false);
  const [kapsam, setKapsam] = useState<'ADRES' | 'ALAN'>('ADRES');
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState('');
  const kokRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!acik) return;
    const disari = (e: MouseEvent) => {
      if (kokRef.current && !kokRef.current.contains(e.target as Node)) setAcik(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAcik(false);
    };
    document.addEventListener('mousedown', disari);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', disari);
      document.removeEventListener('keydown', esc);
    };
  }, [acik]);

  const acKapat = () => {
    setAcik((v) => {
      const yeni = !v;
      if (yeni) {
        setSecim(kategori || '');
        setHerZaman(false);
        setHata('');
      }
      return yeni;
    });
  };

  const adres = yalinAdres(kimdenAdres);
  const alan = adres.split('@')[1] || '';

  const kaydet = async (hedef: PostaKategori | null) => {
    setMesgul(true);
    setHata('');
    try {
      const y = await postaApi.kategoriDegistir(iletiId, {
        kategori: hedef,
        herZaman: !!hedef && herZaman,
        kapsam,
      });
      onDegisti({ kategori: y.kategori, kategoriKaynak: y.kategoriKaynak, kural: y.kural });
      setAcik(false);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Kategori değiştirilemedi.');
    } finally {
      setMesgul(false);
    }
  };

  return (
    <div ref={kokRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={acKapat}
        aria-expanded={acik}
        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border border-black/[0.08] bg-[#F5F5F7]/80 hover:bg-black/[0.05] text-[12px] text-[#515154] transition-colors"
        title={kaynak ? `Kaynak: ${KAYNAK_ETIKET[kaynak]} — değiştirmek için tıklayın` : 'Kategoriyi değiştir'}
      >
        {kategori ? (
          <KategoriEtiketi kategori={kategori} kaynak={kaynak} boyut="sm" />
        ) : (
          <span className="px-1.5 text-[11px] font-medium">Kategorisiz</span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-[#8E8E93]" aria-hidden="true" />
      </button>

      {acik && (
        <>
          <div aria-hidden="true" className="sm:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]" onClick={() => setAcik(false)} />
          <div
            role="dialog"
            aria-label="Kategori değiştir"
            className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:z-30 sm:mt-2 sm:w-80 rounded-2xl border border-black/[0.09] bg-white p-3.5 shadow-[0_16px_48px_rgba(0,0,0,0.2)] space-y-3 text-[12px]"
          >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#1D1D1F]">İleti kategorisi</span>
            {kaynak && (
              <span className="text-[11px] text-[#8E8E93]">{KAYNAK_ETIKET[kaynak]}</span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SOMUT_KATEGORILER.map((s) => {
              const Ikon = s.ikon;
              const secik = secim === s.kod;
              return (
                <button
                  key={s.kod}
                  type="button"
                  onClick={() => setSecim(s.kod)}
                  aria-pressed={secik}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[12px] font-medium transition-colors',
                    secik
                      ? s.aktifSinif
                      : 'border-black/[0.08] bg-[#F5F5F7] text-[#515154] hover:bg-black/[0.06]',
                  )}
                >
                  <Ikon className={cn('w-3.5 h-3.5', secik ? 'text-white' : s.ikonRenk)} aria-hidden="true" />
                  {s.ad}
                </button>
              );
            })}
          </div>

          {gelen && adres && (
            <div className="rounded-xl bg-[#F5F5F7] p-2.5 space-y-2 border border-black/[0.05]">
              <label className="flex items-start gap-2 cursor-pointer text-[#1D1D1F]">
                <input
                  type="checkbox"
                  checked={herZaman}
                  onChange={(e) => setHerZaman(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 accent-[#0071E3]"
                />
                <span>
                  Bu göndericiden gelenler <b>her zaman</b> bu kategoride olsun
                </span>
              </label>
              {herZaman && (
                <div className="flex flex-col gap-1.5 pl-5 text-[11.5px] text-[#515154]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      checked={kapsam === 'ADRES'}
                      onChange={() => setKapsam('ADRES')}
                      className="accent-[#0071E3]"
                    />
                    <span className="truncate font-mono">{adres}</span>
                  </label>
                  {alan && (
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={kapsam === 'ALAN'}
                        onChange={() => setKapsam('ALAN')}
                        className="accent-[#0071E3]"
                      />
                      <span className="truncate font-mono">@{alan} (tüm alan adı)</span>
                    </label>
                  )}
                </div>
              )}
            </div>
          )}

          {hata && <p className="text-red-600 font-medium">{hata}</p>}

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/[0.06]">
            <button
              type="button"
              disabled={mesgul || kaynak !== 'ELLE'}
              onClick={() => void kaydet(null)}
              className="text-[11.5px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:underline disabled:opacity-35"
              title="Elle seçimi kaldır; kategori yeniden otomatik belirlensin"
            >
              Otomatiğe dön
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAcik(false)}
                className="px-3 py-1.5 rounded-full text-[12px] font-medium text-[#515154] hover:bg-black/[0.05]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={mesgul || !secim || (secim === kategori && !herZaman)}
                onClick={() => secim && void kaydet(secim)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-semibold disabled:opacity-45 transition-colors"
              >
                {mesgul && <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />}
                Kaydet
              </button>
            </div>
          </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Gönderen / alan adı kategori kuralları + toplu yeniden tasnif penceresi. */
export function KategoriKurallariPenceresi({
  acik,
  kapat,
  onDegisti,
}: {
  acik: boolean;
  kapat: () => void;
  onDegisti: () => void;
}) {
  if (!acik) return null;
  return <KategoriKurallariIcerik kapat={kapat} onDegisti={onDegisti} />;
}

function KategoriKurallariIcerik({
  kapat,
  onDegisti,
}: {
  kapat: () => void;
  onDegisti: () => void;
}) {
  const [liste, setListe] = useState<KategoriKurali[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [gonderen, setGonderen] = useState('');
  const [kategori, setKategori] = useState<PostaKategori>('TANITIM');
  const [mesgul, setMesgul] = useState(false);
  const [mesaj, setMesaj] = useState<{ metin: string; hata?: boolean } | null>(null);

  useEffect(() => {
    let iptal = false;
    postaApi
      .kurallar()
      .then((y) => {
        if (!iptal) setListe(y.kurallar);
      })
      .catch((e) => {
        if (!iptal) setMesaj({ metin: e instanceof Error ? e.message : 'Kurallar yüklenemedi.', hata: true });
      })
      .finally(() => {
        if (!iptal) setYukleniyor(false);
      });
    return () => {
      iptal = true;
    };
  }, []);

  const ekle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gonderen.includes('@') || mesgul) return;
    setMesgul(true);
    setMesaj(null);
    try {
      const y = await postaApi.kuralEkle(gonderen, kategori);
      setListe(y.kurallar);
      setGonderen('');
      setMesaj({
        metin: `Kural eklendi (${y.kural.gonderen}). ${y.uygulanan} ileti güncellendi.`,
      });
      onDegisti();
    } catch (err) {
      setMesaj({ metin: err instanceof Error ? err.message : 'Kural eklenemedi.', hata: true });
    } finally {
      setMesgul(false);
    }
  };

  const sil = async (id: number) => {
    if (mesgul) return;
    setMesgul(true);
    setMesaj(null);
    try {
      const y = await postaApi.kuralSil(id);
      setListe(y.kurallar);
      setMesaj({ metin: 'Kural silindi ve etkilenen iletiler yeniden tasnif edildi.' });
      onDegisti();
    } catch (err) {
      setMesaj({ metin: err instanceof Error ? err.message : 'Kural silinemedi.', hata: true });
    } finally {
      setMesgul(false);
    }
  };

  const yeniden = async () => {
    if (mesgul) return;
    setMesgul(true);
    setMesaj(null);
    try {
      const y = await postaApi.yenidenSinifla();
      setListe(y.kurallar);
      setMesaj({
        metin: `${y.taranan} ileti tarandı, ${y.degisen} iletinin kategorisi güncellendi (elle seçtikleriniz korundu).`,
      });
      onDegisti();
    } catch (err) {
      setMesaj({ metin: err instanceof Error ? err.message : 'Tasnif başarısız.', hata: true });
    } finally {
      setMesgul(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
      onClick={kapat}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Akıllı tasnif ve kategori kuralları"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[88dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-black/[0.08] shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-black/[0.06]">
          <div>
            <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Akıllı tasnif kuralları</h2>
            <p className="mt-0.5 text-[12.5px] text-[#6E6E73]">
              Gönderen adresi (<code className="font-mono">ad@site.com</code>) veya alan adı (
              <code className="font-mono">@site.com</code>) için kalıcı kategori belirleyin.
            </p>
          </div>
          <button
            type="button"
            onClick={kapat}
            aria-label="Kapat"
            className="w-9 h-9 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1D1D1F] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void ekle(e)} className="px-5 py-3.5 border-b border-black/[0.06] bg-[#F5F5F7]/60 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={gonderen}
              onChange={(e) => setGonderen(e.target.value)}
              placeholder="kampanya@marka.com veya @marka.com"
              className="flex-1 min-w-0 h-10 px-3.5 rounded-xl bg-white border border-black/[0.1] text-[13.5px] placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:outline-none"
            />
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value as PostaKategori)}
              aria-label="Hedef kategori"
              className="h-10 px-3 rounded-xl bg-white border border-black/[0.1] text-[13px] font-medium text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
            >
              {SOMUT_KATEGORILER.map((s) => (
                <option key={s.kod} value={s.kod}>
                  {s.ad}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={mesgul || !gonderen.includes('@')}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-semibold disabled:opacity-45 shrink-0 transition-colors"
            >
              {mesgul ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Ekle
            </button>
          </div>

          {mesaj && (
            <p
              className={cn(
                'text-[12px] px-3 py-1.5 rounded-xl',
                mesaj.hata ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800',
              )}
            >
              {mesaj.metin}
            </p>
          )}
        </form>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3">
          {yukleniyor ? (
            <div className="py-10 flex items-center justify-center text-[#6E6E73] gap-2 text-[13px]">
              <Loader2 className="w-4 h-4 animate-spin" /> Yükleniyor…
            </div>
          ) : !liste.length ? (
            <div className="py-10 text-center space-y-1.5">
              <p className="text-[13.5px] font-medium text-[#1D1D1F]">Henüz gönderen kuralı yok</p>
              <p className="text-[12.5px] text-[#6E6E73] max-w-sm mx-auto">
                İletiler otomatik olarak Önemli, Müşteri, Finans, Bildirim, Tanıtım, Sosyal ve Gereksiz olarak ayrılır. İsterseniz buradan veya ileti içinden kalıcı kural ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.05]">
              {liste.map((k) => (
                <li key={k.id} className="flex items-center gap-3 py-2.5">
                  <span className="flex-1 min-w-0 truncate font-mono text-[13px] text-[#1D1D1F]">{k.gonderen}</span>
                  <KategoriEtiketi kategori={k.kategori} boyut="sm" />
                  <button
                    type="button"
                    disabled={mesgul}
                    onClick={() => void sil(k.id)}
                    aria-label={`${k.gonderen} kuralını sil`}
                    className="w-8 h-8 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600 disabled:opacity-40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-black/[0.06] bg-[#F5F5F7]/50">
          <button
            type="button"
            disabled={mesgul}
            onClick={() => void yeniden()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-black/[0.1] hover:border-[#0071E3] text-[12.5px] font-medium text-[#1D1D1F] disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={cn('w-3.5 h-3.5 text-[#0071E3]', mesgul && 'animate-spin')} aria-hidden="true" />
            Tümünü yeniden tasnif et
          </button>
          <button
            type="button"
            onClick={kapat}
            className="h-9 px-4 rounded-full bg-[#1D1D1F] text-white text-[12.5px] font-semibold hover:bg-black/85 transition-colors"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
