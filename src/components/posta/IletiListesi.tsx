'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlignJustify,
  Archive,
  ArchiveRestore,
  Calendar,
  CheckCheck,
  Clock,
  LayoutGrid,
  LayoutList,
  Loader2,
  Mail,
  MailOpen,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  IletiIslem,
  IletiOzet,
  KategoriSayac,
  PostaHesap,
  PostaKategori,
  PostaKategoriFiltre,
  PostaKlasor,
} from '@/lib/posta/tipler';
import {
  KATEGORI_HARITA,
  KategoriEtiketi,
  KategoriSeridi,
  SOMUT_KATEGORILER,
} from './KategoriBilesenleri';
import SiteLogo from './SiteLogo';
import { cn, gonderenGorunum, kisaTarih, tarihGrubu, temizOnizleme } from './yardimcilar';

function Iskelet() {
  return (
    <ul aria-hidden="true" className="divide-y divide-black/[0.05]">
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="flex gap-3 px-4 py-3.5 animate-pulse">
          <span className="w-9 h-9 rounded-full bg-black/[0.06] shrink-0" />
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

const AVATAR_TONLARI = [
  'bg-blue-50 text-blue-700',
  'bg-emerald-50 text-emerald-700',
  'bg-violet-50 text-violet-700',
  'bg-amber-50 text-amber-800',
  'bg-rose-50 text-rose-700',
  'bg-cyan-50 text-cyan-700',
  'bg-indigo-50 text-indigo-700',
];

function avatarTonu(anahtar: string): string {
  let h = 0;
  for (let i = 0; i < anahtar.length; i += 1) h = (h * 31 + anahtar.charCodeAt(i)) >>> 0;
  return AVATAR_TONLARI[h % AVATAR_TONLARI.length];
}

function basHarf(metin: string): string {
  const temiz = metin.replace(/^["'\s]+/, '').trim();
  return (temiz[0] || '?').toLocaleUpperCase('tr-TR');
}

export default function IletiListesi({ aramaRef, ...p }: {
  baslik: string;
  klasor: PostaKlasor;
  kategori: PostaKategoriFiltre;
  kategoriSayaclari?: Record<PostaKategoriFiltre, KategoriSayac>;
  onKategori: (k: PostaKategoriFiltre) => void;
  onKurallar: () => void;
  iletiler: IletiOzet[];
  toplam: number;
  yukleniyor: boolean;
  dahaYukleniyor: boolean;
  hata: string | null;
  hesapBul: (id: number) => PostaHesap | undefined;
  vipAdresler?: Set<string>;
  birlesik: boolean;
  seciliId: number | null;
  onAc: (id: number) => void;
  secimler: Set<number>;
  onSecim: (id: number, secili: boolean) => void;
  onTumunuSec: (secili: boolean) => void;
  onYildiz: (i: IletiOzet) => void;
  onTekilIslem: (islem: IletiIslem, id: number) => void;
  q: string;
  setQ: (q: string) => void;
  yalnizOkunmamis: boolean;
  setYalnizOkunmamis: (v: boolean) => void;
  yalnizEkli: boolean;
  setYalnizEkli: (v: boolean) => void;
  yalnizYildizli: boolean;
  setYalnizYildizli: (v: boolean) => void;
  yalnizVip: boolean;
  setYalnizVip: (v: boolean) => void;
  gunFiltre: number | null;
  setGunFiltre: (v: number | null) => void;
  onYenile: () => void;
  yenileniyor: boolean;
  onDahaFazla: () => void;
  onToplu: (islem: IletiIslem, kategori?: PostaKategori) => void;
  onTumunuOkundu?: () => void;
  kenarGizli?: boolean;
  onKenarToggle?: () => void;
  onMenu: () => void;
  aramaRef: React.RefObject<HTMLInputElement | null>;
}) {
  const tumu = p.iletiler.length > 0 && p.iletiler.every((i) => p.secimler.has(i.id));
  const bazi = !tumu && p.iletiler.some((i) => p.secimler.has(i.id));
  const tumuRef = useRef<HTMLInputElement>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const [swipeDurum, setSwipeDurum] = useState<{ id: number; dx: number } | null>(null);
  const [kompakt, setKompakt] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('ysnposta-kompakt') === '1';
    } catch {
      return false;
    }
  });
  const [gelismisAcik, setGelismisAcik] = useState(false);

  const kompaktDegistir = () => {
    setKompakt((v) => {
      const yeni = !v;
      try {
        window.localStorage.setItem('ysnposta-kompakt', yeni ? '1' : '0');
      } catch { /* sessiz */ }
      return yeni;
    });
  };

  useEffect(() => {
    if (tumuRef.current) tumuRef.current.indeterminate = bazi;
  }, [bazi]);

  const secimSayisi = p.secimler.size;
  const ikonBtn =
    'w-10 h-10 lg:w-8 lg:h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F] disabled:opacity-40 transition-colors';
  const gelismisAktif = Boolean(p.yalnizYildizli || p.yalnizVip || p.gunFiltre);
  const filtreAktif = Boolean(
    p.q || p.yalnizOkunmamis || p.yalnizEkli || gelismisAktif || (p.klasor === 'gelen' && p.kategori !== 'TUMU'),
  );

  return (
    <section aria-label="İleti listesi" className="flex flex-col min-h-0 h-full bg-white">
      {/* Üst başlık, arama ve akıllı filtreler */}
      <div className="shrink-0 border-b border-black/[0.07] px-2.5 lg:px-3.5 pt-2.5 lg:pt-3 pb-2.5 space-y-2 bg-white/95">
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={p.onMenu} aria-label="Klasörler ve hesaplar" className={cn(ikonBtn, 'lg:hidden')}>
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          {p.onKenarToggle && (
            <button
              type="button"
              onClick={p.onKenarToggle}
              aria-label={p.kenarGizli ? 'Sol menüyü aç' : 'Sol menüyü gizle (odak modu)'}
              title={p.kenarGizli ? 'Sol menüyü aç' : 'Sol menüyü gizle (odak modu)'}
              className={cn(ikonBtn, 'hidden lg:flex')}
            >
              {p.kenarGizli ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
          <div className="flex-1 min-w-0 flex items-baseline gap-2 px-0.5">
            <h1 className="truncate text-[18px] lg:text-[17px] font-semibold tracking-tight text-[#1D1D1F]">{p.baslik}</h1>
            {!p.yukleniyor && (
              <span className="shrink-0 text-[11.5px] font-medium text-[#8E8E93] tabular-nums">{p.toplam}</span>
            )}
          </div>
          <a
            href="/admin"
            title="Yönetim paneline dön"
            className="lg:hidden inline-flex items-center gap-1 h-9 px-2.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[12px] font-semibold text-[#1D1D1F] shrink-0"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
            Panel
          </a>
          {p.onTumunuOkundu && p.iletiler.some((i) => !i.okundu) && (
            <button
              type="button"
              onClick={p.onTumunuOkundu}
              title="Listelenen okunmamışları okundu yap"
              aria-label="Listelenenleri okundu yap"
              className={ikonBtn}
            >
              <CheckCheck className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={kompaktDegistir}
            aria-pressed={kompakt}
            title={kompakt ? 'Rahat görünüme geç' : 'Kompakt (yoğun) görünüme geç'}
            aria-label={kompakt ? 'Rahat görünüm' : 'Kompakt görünüm'}
            className={cn(ikonBtn, 'hidden sm:flex', kompakt && 'bg-[#0071E3]/10 text-[#0071E3]')}
          >
            {kompakt ? <LayoutList className="w-4 h-4" aria-hidden="true" /> : <AlignJustify className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={p.onYenile}
            disabled={p.yenileniyor}
            aria-label="Postaları al ve senkronize et"
            title="Postaları al ve senkronize et"
            className="inline-flex items-center justify-center gap-1.5 h-9 lg:h-8 px-2.5 lg:px-3 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[12px] font-semibold text-[#1D1D1F] disabled:opacity-50 transition-colors shrink-0"
          >
            <RefreshCw className={cn('w-3.5 h-3.5 text-[#0071E3]', p.yenileniyor && 'animate-spin')} aria-hidden="true" />
            <span className="hidden sm:inline">{p.yenileniyor ? 'Alınıyor…' : 'Senkronize'}</span>
          </button>
        </div>

        {/* Arama + hızlı filtre çipleri */}
        <div className="flex items-center gap-1.5">
          <input
            ref={tumuRef}
            type="checkbox"
            checked={tumu}
            onChange={(e) => p.onTumunuSec(e.target.checked)}
            disabled={!p.iletiler.length}
            aria-label="Listedeki bütün iletileri seç"
            className="hidden lg:block w-4 h-4 mx-1.5 accent-[#0071E3] shrink-0"
          />
          <label className="relative flex-1 min-w-0">
            <span className="sr-only">İletilerde ara</span>
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              ref={aramaRef}
              type="search"
              value={p.q}
              onChange={(e) => p.setQ(e.target.value)}
              placeholder="Ara: gönderen, konu, içerik"
              enterKeyHint="search"
              className="w-full h-10 lg:h-9 pl-9 pr-8 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[15px] lg:text-[13px] placeholder:text-[#8E8E93] focus:bg-white focus:border-[#0071E3] focus:outline-none transition-colors"
            />
            {p.q && (
              <button
                type="button"
                onClick={() => p.setQ('')}
                aria-label="Aramayı temizle"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => p.setYalnizOkunmamis(!p.yalnizOkunmamis)}
            aria-pressed={p.yalnizOkunmamis}
            title="Yalnız okunmamış iletiler"
            className={cn(
              'h-10 lg:h-9 px-2.5 rounded-xl border text-[12px] font-medium whitespace-nowrap transition-colors shrink-0',
              p.yalnizOkunmamis
                ? 'bg-[#0071E3] text-white border-[#0071E3]'
                : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.06]',
            )}
          >
            Okunmamış
          </button>
          <button
            type="button"
            onClick={() => p.setYalnizEkli(!p.yalnizEkli)}
            aria-pressed={p.yalnizEkli}
            aria-label="Yalnız ekli iletiler"
            title="Yalnız ekli iletiler"
            className={cn(
              'w-10 h-10 lg:w-9 lg:h-9 flex items-center justify-center rounded-xl border transition-colors shrink-0',
              p.yalnizEkli
                ? 'bg-[#0071E3] text-white border-[#0071E3]'
                : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.06]',
            )}
          >
            <Paperclip className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setGelismisAcik((v) => !v)}
            aria-pressed={gelismisAcik || gelismisAktif}
            aria-label="Hızlı arama filtreleri"
            title="Hızlı arama filtreleri (Bugün, Son 7 gün, Yıldızlı, VIP)"
            className={cn(
              'w-10 h-10 lg:w-9 lg:h-9 flex items-center justify-center rounded-xl border transition-colors shrink-0',
              gelismisAktif || gelismisAcik
                ? 'bg-[#0071E3] text-white border-[#0071E3]'
                : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.06]',
            )}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Görsel hızlı arama çipleri */}
        {(gelismisAcik || gelismisAktif) && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11.5px]">
            <button
              type="button"
              onClick={() => p.setGunFiltre(p.gunFiltre === 1 ? null : 1)}
              aria-pressed={p.gunFiltre === 1}
              className={cn(
                'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border font-medium whitespace-nowrap transition-colors shrink-0',
                p.gunFiltre === 1
                  ? 'bg-[#0071E3] text-white border-[#0071E3]'
                  : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.07]',
              )}
            >
              <Calendar className="w-3 h-3" aria-hidden="true" />
              Bugün
            </button>
            <button
              type="button"
              onClick={() => p.setGunFiltre(p.gunFiltre === 7 ? null : 7)}
              aria-pressed={p.gunFiltre === 7}
              className={cn(
                'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border font-medium whitespace-nowrap transition-colors shrink-0',
                p.gunFiltre === 7
                  ? 'bg-[#0071E3] text-white border-[#0071E3]'
                  : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.07]',
              )}
            >
              Son 7 gün
            </button>
            <button
              type="button"
              onClick={() => p.setYalnizYildizli(!p.yalnizYildizli)}
              aria-pressed={p.yalnizYildizli}
              className={cn(
                'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border font-medium whitespace-nowrap transition-colors shrink-0',
                p.yalnizYildizli
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.07]',
              )}
            >
              <Star className="w-3 h-3" aria-hidden="true" />
              Yıldızlı
            </button>
            <button
              type="button"
              onClick={() => p.setYalnizVip(!p.yalnizVip)}
              aria-pressed={p.yalnizVip}
              className={cn(
                'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border font-medium whitespace-nowrap transition-colors shrink-0',
                p.yalnizVip
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-[#F5F5F7] text-[#515154] border-black/[0.06] hover:bg-black/[0.07]',
              )}
            >
              ★ Sadece VIP
            </button>
            {gelismisAktif && (
              <button
                type="button"
                onClick={() => {
                  p.setGunFiltre(null);
                  p.setYalnizYildizli(false);
                  p.setYalnizVip(false);
                }}
                className="ml-auto h-7 px-2 rounded-full text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.06] shrink-0"
              >
                Temizle
              </button>
            )}
          </div>
        )}

        {/* Gelen kutusunda akıllı kategori şeridi */}
        {p.klasor === 'gelen' && (
          <KategoriSeridi
            secili={p.kategori}
            sayilar={p.kategoriSayaclari}
            onSec={p.onKategori}
            onKurallar={p.onKurallar}
          />
        )}

        {/* Toplu işlem çubuğu */}
        {secimSayisi > 0 && (
          <div
            role="toolbar"
            aria-label="Seçili iletiler"
            className="hidden lg:flex flex-wrap items-center gap-1 px-2 py-1.5 rounded-xl bg-[#0071E3]/[0.07] border border-[#0071E3]/15 text-[12px]"
          >
            <span className="font-semibold text-[#0071E3] mr-1 tabular-nums">{secimSayisi} seçili</span>
            <button type="button" onClick={() => p.onToplu('okundu')} className={ikonBtn} aria-label="Okundu yap" title="Okundu yap">
              <MailOpen className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => p.onToplu('okunmadi')} className={ikonBtn} aria-label="Okunmadı yap" title="Okunmadı yap">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => p.onToplu('yildiz')} className={ikonBtn} aria-label="Yıldızla" title="Yıldızla">
              <Star className="w-4 h-4" aria-hidden="true" />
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
                {p.klasor === 'gelen' && (
                  <label className="inline-flex items-center gap-1 ml-1 pl-2 pr-1.5 h-7 rounded-full bg-white border border-black/[0.1] text-[11.5px] text-[#1D1D1F]">
                    <Tag className="w-3 h-3 text-[#6E6E73]" aria-hidden="true" />
                    <select
                      aria-label="Seçilileri kategoriye taşı"
                      defaultValue=""
                      onChange={(e) => {
                        const v = e.target.value as PostaKategori | '';
                        if (v) {
                          p.onToplu('kategori', v);
                          e.target.value = '';
                        }
                      }}
                      className="bg-transparent text-[11.5px] font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="">Kategoriye taşı…</option>
                      {SOMUT_KATEGORILER.map((s) => (
                        <option key={s.kod} value={s.kod}>
                          {s.ad}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            <button type="button" onClick={() => p.onTumunuSec(false)} className="ml-auto px-2.5 h-7 rounded-full text-[11.5px] font-medium text-[#515154] hover:bg-black/[0.06]">
              Temizle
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
          <div className="px-6 py-16 text-center text-[#6E6E73] space-y-3">
            <Mail className="w-9 h-9 mx-auto text-black/15" aria-hidden="true" />
            <p className="text-[14px]">
              {filtreAktif
                ? p.klasor === 'gelen' && !p.q && !p.yalnizOkunmamis && !p.yalnizEkli
                  ? `${KATEGORI_HARITA[p.kategori]?.ad ?? ''} kategorisinde ileti yok.`
                  : 'Bu filtrelere uyan ileti yok.'
                : BOS_METIN[p.klasor]}
            </p>
            {filtreAktif && (
              <button
                type="button"
                onClick={() => {
                  p.setQ('');
                  p.setYalnizOkunmamis(false);
                  p.setYalnizEkli(false);
                  p.setYalnizYildizli(false);
                  p.setYalnizVip(false);
                  p.setGunFiltre(null);
                  if (p.klasor === 'gelen') p.onKategori('TUMU');
                }}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[12px] font-medium text-[#1D1D1F] transition-colors"
              >
                Filtreleri sıfırla
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="divide-y divide-black/[0.05]">
              {p.iletiler.map((i, idx) => {
                const grup = tarihGrubu(i.tarih);
                const oncekiGrup = idx > 0 ? tarihGrubu(p.iletiler[idx - 1].tarih) : null;
                const yeniGrup = grup !== oncekiGrup;
                const hesap = p.hesapBul(i.hesapId);
                const secili = p.seciliId === i.id;
                const kisi = i.gelen ? gonderenGorunum(i.kimdenAd, i.kimdenAdres) : `Kime: ${i.kime || '—'}`;
                const avatar = basHarf(i.gelen ? kisi : i.kime || '?');
                const avatarRenk = avatarTonu(i.kimdenAdres || kisi);
                // Kategori rozetini gelen kutusunda göster (tek bir somut kategoriye filtrelenmişse tekrar etme)
                const rozetGoster =
                  i.gelen &&
                  i.kategori &&
                  (p.klasor !== 'gelen' || p.kategori === 'ONEMLI' || p.kategori === 'ONEMSIZ' || p.kategori === 'TUMU');

                return (
                  <li key={i.id} className="list-none">
                    {yeniGrup && (
                      <div className="sticky top-0 z-10 px-4 py-1 bg-[#F5F5F7]/95 backdrop-blur-xs border-b border-black/[0.05] text-[10.5px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                        {grup}
                      </div>
                    )}
                    <div
                      onTouchStart={(e) => {
                        const t = e.touches[0];
                        if (t) swipeRef.current = { id: i.id, x: t.clientX, y: t.clientY };
                      }}
                      onTouchMove={(e) => {
                        const bas = swipeRef.current;
                        const t = e.touches[0];
                        if (!bas || !t || bas.id !== i.id) return;
                        const dx = t.clientX - bas.x;
                        const dy = Math.abs(t.clientY - bas.y);
                        if (dy > 35 && Math.abs(dx) < 35) {
                          swipeRef.current = null;
                          setSwipeDurum(null);
                          return;
                        }
                        if (Math.abs(dx) > 16) {
                          setSwipeDurum({ id: i.id, dx: Math.max(-110, Math.min(110, dx)) });
                        }
                      }}
                      onTouchEnd={() => {
                        if (swipeDurum && swipeDurum.id === i.id) {
                          if (swipeDurum.dx > 75 && p.klasor !== 'cop') {
                            p.onTekilIslem(p.klasor === 'arsiv' ? 'okundu' : 'arsivle', i.id);
                          } else if (swipeDurum.dx < -75 && p.klasor !== 'cop') {
                            p.onTekilIslem('cope-at', i.id);
                          }
                        }
                        swipeRef.current = null;
                        setSwipeDurum(null);
                      }}
                      style={
                        swipeDurum?.id === i.id
                          ? { transform: `translateX(${swipeDurum.dx}px)`, transition: 'none' }
                          : undefined
                      }
                      className={cn(
                        'group relative flex items-stretch transition-colors',
                        secili
                          ? 'bg-[#0071E3]/[0.08]'
                          : !i.okundu
                            ? 'bg-[#F8FBFF]/80 hover:bg-[#0071E3]/[0.04]'
                            : 'hover:bg-black/[0.025]',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
                        style={{ backgroundColor: hesap?.renk ?? '#C7C7CC' }}
                      />

                      {/* Masaüstü seçim kutusu */}
                      <span className="hidden lg:flex items-center pl-3.5 pr-1">
                        <input
                          type="checkbox"
                          checked={p.secimler.has(i.id)}
                          onChange={(e) => p.onSecim(i.id, e.target.checked)}
                          aria-label={`Seç: ${i.konu || '(konusuz)'}`}
                          className={cn(
                            'w-4 h-4 accent-[#0071E3] transition-opacity',
                            p.secimler.has(i.id) || secimSayisi > 0 ? 'opacity-100' : 'opacity-35 group-hover:opacity-100',
                          )}
                        />
                      </span>

                      <button
                        type="button"
                        onClick={() => p.onAc(i.id)}
                        aria-current={secili ? 'true' : undefined}
                        className={cn(
                          'flex-1 min-w-0 flex items-start gap-2.5 text-left pl-3.5 lg:pl-2 pr-1.5',
                          kompakt ? 'py-2 items-center' : 'py-3',
                        )}
                      >
                        {/* Gönderen avatarı + site logosu + okunmamış noktası */}
                        <span className={cn('relative shrink-0', !kompakt && 'mt-0.5')}>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'rounded-full flex items-center justify-center font-semibold',
                              kompakt ? 'w-7 h-7 text-[11px]' : 'w-10 h-10 text-[13px]',
                              avatarRenk,
                            )}
                          >
                            {avatar}
                          </span>
                          {!i.okundu && (
                            <span
                              aria-hidden="true"
                              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#0071E3] ring-2 ring-white"
                            />
                          )}
                          {!kompakt && hesap && (
                            <span className="absolute -bottom-1 -right-1 rounded-md ring-2 ring-white shadow-xs">
                              <SiteLogo
                                email={hesap.email}
                                etiket={hesap.etiket}
                                renk={hesap.renk}
                                logoUrl={hesap.logoUrl}
                                imzaWeb={hesap.imzaWeb}
                                boyut="sm"
                              />
                            </span>
                          )}
                        </span>

                        <span className="flex-1 min-w-0">
                          <span className="flex items-baseline gap-1.5">
                            {i.gelen && p.vipAdresler?.has(i.kimdenAdres.toLowerCase()) && (
                              <span
                                title="VIP Kişi"
                                className="shrink-0 px-1.5 py-px rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-bold tracking-wide"
                              >
                                VIP
                              </span>
                            )}
                            <span
                              className={cn(
                                'flex-1 min-w-0 truncate',
                                kompakt ? 'text-[13px]' : 'text-[14.5px] lg:text-[13.5px]',
                                i.okundu ? 'text-[#1D1D1F] font-medium' : 'font-semibold text-[#1D1D1F]',
                              )}
                            >
                              {!i.okundu && <span className="sr-only">Okunmamış: </span>}
                              {kisi}
                            </span>
                            <time
                              dateTime={i.tarih}
                              className={cn(
                                'shrink-0 text-[11px] tabular-nums lg:group-hover:opacity-0 transition-opacity',
                                i.okundu ? 'text-[#8E8E93]' : 'text-[#0071E3] font-semibold',
                              )}
                            >
                              {kisaTarih(i.tarih)}
                            </time>
                          </span>

                          <span className={cn('flex items-center gap-1.5', kompakt ? 'mt-0' : 'mt-0.5')}>
                            <span
                              className={cn(
                                'truncate',
                                kompakt ? 'text-[12px] max-w-[65%]' : 'flex-1 min-w-0 text-[13.5px] lg:text-[13px]',
                                i.okundu ? 'text-[#515154]' : 'font-semibold text-[#1D1D1F]',
                              )}
                            >
                              {i.konu || '(konusuz)'}
                            </span>
                            {kompakt && temizOnizleme(i.onizleme) && (
                              <span className="flex-1 min-w-0 truncate text-[11.5px] text-[#8E8E93]">
                                — {temizOnizleme(i.onizleme)}
                              </span>
                            )}
                            {i.ekVar && (
                              <>
                                <Paperclip className="w-3.5 h-3.5 shrink-0 text-[#8E8E93]" aria-hidden="true" />
                                <span className="sr-only">(ekli)</span>
                              </>
                            )}
                            {i.hatirlatmaZamani && (
                              <span title="Takip hatırlatıcısı ayarlı" className="shrink-0 text-amber-600">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </span>

                          {!kompakt && (
                            <span className="mt-1 flex items-center gap-1.5 text-[12.5px] lg:text-[12px] text-[#6E6E73]">
                              {rozetGoster && (
                                <KategoriEtiketi kategori={i.kategori} kaynak={i.kategoriKaynak} boyut="xs" />
                              )}
                              {p.birlesik && hesap && (
                                <span
                                  className="inline-flex items-center gap-1.5 shrink-0 max-w-[44%] truncate rounded-full pl-1 pr-2 py-[2px] text-[10.5px] font-semibold leading-none border border-black/[0.07]"
                                  style={{ backgroundColor: `${hesap.renk}14`, color: hesap.renk }}
                                >
                                  <SiteLogo
                                    email={hesap.email}
                                    etiket={hesap.etiket}
                                    renk={hesap.renk}
                                    logoUrl={hesap.logoUrl}
                                    imzaWeb={hesap.imzaWeb}
                                    boyut="xs"
                                  />
                                  <span className="truncate">{hesap.etiket}</span>
                                </span>
                              )}
                              <span className="flex-1 min-w-0 truncate [overflow-wrap:anywhere]">{temizOnizleme(i.onizleme)}</span>
                            </span>
                          )}
                        </span>
                      </button>

                      {/* Masaüstü üzerine gelince hızlı eylemler */}
                      <div className="hidden lg:flex items-center gap-0.5 pr-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity absolute right-9 top-2 bg-white/95 backdrop-blur-xs rounded-full shadow-xs border border-black/[0.06] px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => p.onTekilIslem(i.okundu ? 'okunmadi' : 'okundu', i.id)}
                          aria-label={i.okundu ? 'Okunmadı yap' : 'Okundu yap'}
                          title={i.okundu ? 'Okunmadı yap' : 'Okundu yap'}
                          className="w-7 h-7 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                        >
                          {i.okundu ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                        </button>
                        {p.klasor === 'arsiv' && (
                          <button
                            type="button"
                            onClick={() => p.onTekilIslem('arsivden-cikar', i.id)}
                            aria-label="Arşivden çıkar"
                            title="Arşivden çıkar"
                            className="w-7 h-7 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {p.klasor !== 'arsiv' && p.klasor !== 'cop' && (
                          <button
                            type="button"
                            onClick={() => p.onTekilIslem('arsivle', i.id)}
                            aria-label="Arşivle"
                            title="Arşivle"
                            className="w-7 h-7 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {p.klasor === 'cop' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => p.onTekilIslem('geri-al', i.id)}
                              aria-label="Geri al"
                              title="Geri al"
                              className="w-7 h-7 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => p.onTekilIslem('kalici-sil', i.id)}
                              aria-label="Kalıcı sil"
                              title="Kalıcı sil"
                              className="w-7 h-7 flex items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => p.onTekilIslem('cope-at', i.id)}
                            aria-label="Çöpe at"
                            title="Çöpe at"
                            className="w-7 h-7 flex items-center justify-center rounded-full text-[#515154] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => p.onYildiz(i)}
                        aria-pressed={i.yildizli}
                        aria-label={i.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
                        className={cn(
                          'w-10 shrink-0 flex justify-center text-[#C7C7CC] hover:text-amber-500 transition-colors',
                          kompakt ? 'items-center' : 'items-start pt-3',
                        )}
                      >
                        <Star className={cn('w-[17px] h-[17px]', i.yildizli && 'fill-amber-400 text-amber-500')} aria-hidden="true" />
                      </button>
                    </div>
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
