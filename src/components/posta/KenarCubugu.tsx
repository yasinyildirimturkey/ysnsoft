'use client';

import { useMemo, useState } from 'react';
import {
  Archive,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bell,
  BellOff,
  BookUser,
  Bot,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  FileEdit,
  GripVertical,
  Inbox,
  Keyboard,
  Layers,
  Paperclip,
  PenSquare,
  Pin,
  Plus,
  Radar,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { KategoriSayac, PostaHesap, PostaKategoriFiltre, PostaKlasor } from '@/lib/posta/tipler';
import { KategoriRayi } from './KategoriBilesenleri';
import SiteLogo from './SiteLogo';
import { cn, epostaAlani, KLASORLER } from './yardimcilar';

const SIMGE: Record<PostaKlasor, LucideIcon> = {
  gelen: Inbox,
  yildizli: Star,
  gonderilen: Send,
  arsiv: Archive,
  cop: Trash2,
};

const SABIT_ANAHTAR = 'ysnposta-sabit-hesaplar';
const KAPALI_GRUP_ANAHTAR = 'ysnposta-kapali-gruplar';

function lsOku<T>(anahtar: string, varsayilan: T): T {
  if (typeof window === 'undefined') return varsayilan;
  try {
    const raw = window.localStorage.getItem(anahtar);
    if (!raw) return varsayilan;
    return JSON.parse(raw) as T;
  } catch {
    return varsayilan;
  }
}

function lsYaz(anahtar: string, deger: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    /* sessiz */
  }
}

function alanBasligi(alan: string): string {
  const kok = alan.split('.')[0] || alan;
  return kok.length <= 6 ? kok.toUpperCase() : kok.charAt(0).toUpperCase() + kok.slice(1);
}

function Rozet({ n, vurgu }: { n: number; vurgu?: boolean }) {
  return (
    <span
      className={cn(
        'min-w-6 px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-center tabular-nums shrink-0',
        n > 0 ? (vurgu ? 'bg-[#0071E3] text-white' : 'bg-black/[0.07] text-[#1D1D1F]') : 'invisible',
      )}
    >
      {n > 999 ? '999+' : n || 0}
    </span>
  );
}

export default function KenarCubugu({
  hesaplar,
  klasor,
  kategori,
  kategoriSayaclari,
  hesapId,
  seciliAlan,
  gelenOkunmamis,
  hesapOkunmamis,
  senkron,
  onSenkron,
  onKlasor,
  onKategori,
  onKurallar,
  zamanliSayisi,
  onZamanlilar,
  rehberSayisi,
  onRehber,
  cevapBekleyenSayisi,
  onCevapBekleyen,
  gorevSayisi,
  onGorevler,
  onEkler,
  onTemizlik,
  onTakvim,
  takvimSayisi,
  onFaturalar,
  onTriage,
  taslakSayisi,
  onTaslaklar,
  dndAktif,
  dndBitis,
  onDndAyarla,
  onKomutPaleti,
  onHesap,
  onAlanSec,
  onYeni,
  onHesapEkle,
  onHesaplariYonet,
  onBildirimAyarlari,
  onOtomatikYanit,
  onSirala,
  cekmeceModu = false,
}: {
  hesaplar: PostaHesap[];
  klasor: PostaKlasor;
  kategori: PostaKategoriFiltre;
  kategoriSayaclari?: Record<PostaKategoriFiltre, KategoriSayac>;
  hesapId: number | null;
  seciliAlan?: string | null;
  gelenOkunmamis: number;
  hesapOkunmamis: (h: PostaHesap) => number;
  senkron: boolean;
  onSenkron: () => void;
  onKlasor: (k: PostaKlasor) => void;
  onKategori: (k: PostaKategoriFiltre) => void;
  onKurallar: () => void;
  zamanliSayisi: number;
  onZamanlilar: () => void;
  rehberSayisi: number;
  onRehber: () => void;
  cevapBekleyenSayisi: number;
  onCevapBekleyen: () => void;
  gorevSayisi: number;
  onGorevler: () => void;
  onEkler: () => void;
  onTemizlik: () => void;
  onTakvim: () => void;
  takvimSayisi: number;
  onFaturalar: () => void;
  onTriage: () => void;
  taslakSayisi: number;
  onTaslaklar: () => void;
  dndAktif: boolean;
  dndBitis: string | null;
  onDndAyarla: (saat: number | null, yalnizVip?: boolean) => void;
  onKomutPaleti: () => void;
  onHesap: (id: number | null) => void;
  onAlanSec: (alan: string | null) => void;
  onYeni: () => void;
  onHesapEkle: () => void;
  onHesaplariYonet: () => void;
  onBildirimAyarlari: () => void;
  onOtomatikYanit: () => void;
  onSirala: (idler: number[]) => void;
  cekmeceModu?: boolean;
}) {
  const [siralaModu, setSiralaModu] = useState(false);
  const [sadeceOkunmamisHesap, setSadeceOkunmamisHesap] = useState(false);
  const [filtre, setFiltre] = useState('');
  const [suruklenenId, setSuruklenenId] = useState<number | null>(null);
  const [hedefId, setHedefId] = useState<number | null>(null);
  const [kisayolAcik, setKisayolAcik] = useState(false);
  const [dndAcik, setDndAcik] = useState(false);

  const [sabitIdler, setSabitIdler] = useState<number[]>(() => lsOku<number[]>(SABIT_ANAHTAR, []));
  const [kapaliGruplar, setKapaliGruplar] = useState<string[]>(() => lsOku<string[]>(KAPALI_GRUP_ANAHTAR, []));

  const sabitSet = useMemo(() => new Set(sabitIdler), [sabitIdler]);
  const kapaliSet = useMemo(() => new Set(kapaliGruplar), [kapaliGruplar]);

  const sabitleDegistir = (id: number) => {
    setSabitIdler((cur) => {
      const yeni = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      lsYaz(SABIT_ANAHTAR, yeni);
      return yeni;
    });
  };

  const grupDegistir = (alan: string) => {
    setKapaliGruplar((cur) => {
      const yeni = cur.includes(alan) ? cur.filter((x) => x !== alan) : [...cur, alan];
      lsYaz(KAPALI_GRUP_ANAHTAR, yeni);
      return yeni;
    });
  };

  const satir =
    'w-full min-h-11 lg:min-h-9 flex items-center gap-2.5 px-3 rounded-xl text-[14px] lg:text-[13px] font-medium text-left transition-colors';

  const aranan = filtre.trim().toLocaleLowerCase('tr');
  const gorunenHesaplar = hesaplar.filter((h) => {
    if (sadeceOkunmamisHesap && !siralaModu && hesapOkunmamis(h) <= 0) return false;
    if (!aranan) return true;
    return h.etiket.toLocaleLowerCase('tr').includes(aranan) || h.email.toLocaleLowerCase('tr').includes(aranan);
  });

  const aktifSayi = hesaplar.filter((h) => h.aktif).length;
  const hataliSayi = hesaplar.filter((h) => h.aktif && h.sonHata).length;

  // Sabitlenenler ve domain bazlı gruplar (yalnızca normal görünümde)
  const { sabitHesaplar, alanOgeleri } = useMemo(() => {
    const sabitler: PostaHesap[] = [];
    const diger: PostaHesap[] = [];
    for (const h of gorunenHesaplar) {
      if (sabitSet.has(h.id)) sabitler.push(h);
      else diger.push(h);
    }

    // Alan adlarına göre sırayı koruyarak grupla
    const grupHarita = new Map<string, PostaHesap[]>();
    const siraliAlanlar: string[] = [];
    for (const h of diger) {
      const alan = epostaAlani(h.email) || `diger-${h.id}`;
      if (!grupHarita.has(alan)) {
        grupHarita.set(alan, []);
        siraliAlanlar.push(alan);
      }
      grupHarita.get(alan)!.push(h);
    }

    const ogeler: Array<
      | { tip: 'tek'; hesap: PostaHesap }
      | { tip: 'grup'; alan: string; hesaplar: PostaHesap[] }
    > = [];
    for (const alan of siraliAlanlar) {
      const liste = grupHarita.get(alan)!;
      if (liste.length >= 2) {
        ogeler.push({ tip: 'grup', alan, hesaplar: liste });
      } else {
        ogeler.push({ tip: 'tek', hesap: liste[0] });
      }
    }

    return { sabitHesaplar: sabitler, alanOgeleri: ogeler };
  }, [gorunenHesaplar, sabitSet]);

  const tasi = (id: number, yon: -1 | 1) => {
    const idx = hesaplar.findIndex((h) => h.id === id);
    const yeniIdx = idx + yon;
    if (idx < 0 || yeniIdx < 0 || yeniIdx >= hesaplar.length) return;
    const kopya = [...hesaplar];
    const [item] = kopya.splice(idx, 1);
    kopya.splice(yeniIdx, 0, item);
    onSirala(kopya.map((h) => h.id));
  };

  const birak = (hedef: number) => {
    if (suruklenenId === null || suruklenenId === hedef) {
      setSuruklenenId(null);
      setHedefId(null);
      return;
    }
    const kaynakIdx = hesaplar.findIndex((h) => h.id === suruklenenId);
    const hedefIdx = hesaplar.findIndex((h) => h.id === hedef);
    if (kaynakIdx >= 0 && hedefIdx >= 0) {
      const kopya = [...hesaplar];
      const [item] = kopya.splice(kaynakIdx, 1);
      kopya.splice(hedefIdx, 0, item);
      onSirala(kopya.map((h) => h.id));
    }
    setSuruklenenId(null);
    setHedefId(null);
  };

  const hesapSatiri = (h: PostaHesap, iceride = false) => {
    const gercekIdx = hesaplar.findIndex((x) => x.id === h.id);
    const aktif = hesapId === h.id;
    const n = hesapOkunmamis(h);
    const suruklenebilir = !aranan;
    const ustCizgi = hedefId === h.id && suruklenenId !== null && suruklenenId !== h.id;
    const sabitli = sabitSet.has(h.id);

    return (
      <li
        key={h.id}
        draggable={suruklenebilir}
        onDragStart={(e) => {
          if (!suruklenebilir) return;
          setSuruklenenId(h.id);
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(h.id));
        }}
        onDragOver={(e) => {
          if (!suruklenebilir || suruklenenId === null) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (hedefId !== h.id) setHedefId(h.id);
        }}
        onDragLeave={() => {
          if (hedefId === h.id) setHedefId(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          birak(h.id);
        }}
        onDragEnd={() => {
          setSuruklenenId(null);
          setHedefId(null);
        }}
        className={cn(
          'relative rounded-xl transition-all',
          ustCizgi && 'ring-2 ring-[#0071E3]/60 bg-[#0071E3]/[0.04]',
          suruklenenId === h.id && 'opacity-45',
        )}
      >
        {siralaModu ? (
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-[#F5F5F7]/80 border border-black/[0.06]">
            <GripVertical className="w-3.5 h-3.5 text-[#8E8E93] shrink-0 cursor-grab" aria-hidden="true" />
            <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="md" />
            <div className="flex-1 min-w-0">
              <span className="block truncate text-[12px] font-semibold text-[#1D1D1F]">{h.etiket}</span>
              <span className="block truncate text-[11px] text-[#6E6E73]">{h.email}</span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => tasi(h.id, -1)}
                disabled={gercekIdx <= 0}
                aria-label={`${h.etiket} yukarı taşı`}
                title="Yukarı taşı"
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-black/[0.08] text-[#1D1D1F] hover:border-[#0071E3] hover:text-[#0071E3] disabled:opacity-30 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => tasi(h.id, 1)}
                disabled={gercekIdx >= hesaplar.length - 1}
                aria-label={`${h.etiket} aşağı taşı`}
                title="Aşağı taşı"
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-black/[0.08] text-[#1D1D1F] hover:border-[#0071E3] hover:text-[#0071E3] disabled:opacity-30 transition-colors"
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="group/hesap relative flex items-center">
            <button
              type="button"
              onClick={() => onHesap(h.id)}
              aria-current={aktif ? 'true' : undefined}
              title={h.sonHata ? `Son senkron hatası: ${h.sonHata}` : `${h.email} (sürükleyerek sırayı değiştirebilirsiniz)`}
              className={cn(
                satir,
                'py-1.5 lg:min-h-10 pr-2',
                iceride && 'pl-3',
                aktif
                  ? 'bg-[#0071E3]/[0.09] text-[#0071E3]'
                  : 'text-[#515154] hover:bg-black/[0.04]',
                !h.aktif && 'opacity-60',
              )}
            >
              <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="md" />
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className={cn('truncate', aktif ? 'text-[#0071E3] font-semibold' : 'text-[#1D1D1F]')}>
                    {h.etiket}
                  </span>
                  {h.sonHata && (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span className="sr-only">(senkron hatası var)</span>
                    </>
                  )}
                  {!h.aktif && <span className="text-[11px] text-[#6E6E73] shrink-0">(kapalı)</span>}
                </span>
                <span className="block truncate text-[11px] font-normal text-[#6E6E73]">{h.email}</span>
              </span>
              <span className={cn('shrink-0 transition-opacity', 'group-hover/hesap:opacity-0')}>
                <Rozet n={n} vurgu={aktif} />
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sabitleDegistir(h.id);
              }}
              aria-label={sabitli ? `${h.etiket} sabitlemeyi kaldır` : `${h.etiket} hesabını üste sabitle`}
              title={sabitli ? 'Sabitlemeyi kaldır' : 'Üste sabitle'}
              className={cn(
                'absolute right-1.5 w-7 h-7 flex items-center justify-center rounded-lg transition-all',
                sabitli
                  ? 'opacity-0 group-hover/hesap:opacity-100 focus:opacity-100 text-[#0071E3] bg-[#0071E3]/10 hover:bg-[#0071E3]/20'
                  : 'opacity-0 group-hover/hesap:opacity-100 focus:opacity-100 text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.06]',
              )}
            >
              <Pin className={cn('w-3.5 h-3.5', sabitli && 'fill-current')} aria-hidden="true" />
            </button>
          </div>
        )}
      </li>
    );
  };

  const dockIkonBtn =
    'flex-1 h-9 flex items-center justify-center rounded-xl text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F] transition-colors relative';

  return (
    <div className={cn('flex flex-col min-h-0', !cekmeceModu && 'h-full')}>
      {/* 1) SABİT ÜST: Birincil eylemler (Masaüstünde daima görünür) */}
      <div className={cn('shrink-0 hidden lg:grid grid-cols-1 gap-1.5 pb-3 border-b border-black/[0.06]', !cekmeceModu && 'px-3')}>
        <button
          type="button"
          onClick={onYeni}
          className="apple-pill-btn flex items-center justify-center gap-2 min-h-10 text-[13px] font-semibold shadow-sm"
        >
          <PenSquare className="w-4 h-4" aria-hidden="true" />
          Yeni ileti
        </button>
        <button
          type="button"
          onClick={onSenkron}
          disabled={senkron}
          className="flex items-center justify-center gap-2 min-h-8 px-3 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.06] border border-black/[0.06] text-[12px] font-semibold text-[#1D1D1F] disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={cn('w-3.5 h-3.5 text-[#0071E3]', senkron && 'animate-spin')} aria-hidden="true" />
          <span>{senkron ? 'Senkronize ediliyor…' : 'Senkronize et'}</span>
        </button>
      </div>

      {/* 2) KAYDIRILABİLİR ORTA: Klasörler ve Hesaplar */}
      <div className={cn('flex flex-col gap-4', !cekmeceModu && 'flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-3')}>
        {/* Klasörler */}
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
                    className={cn(
                      satir,
                      aktif
                        ? 'bg-[#0071E3]/[0.09] text-[#0071E3] font-semibold'
                        : 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]',
                    )}
                  >
                    <Simge className={cn('w-4 h-4 shrink-0', aktif && 'text-[#0071E3]')} aria-hidden="true" />
                    <span className="flex-1 min-w-0 truncate">{k.ad}</span>
                    {k.id === 'gelen' && <Rozet n={gelenOkunmamis} vurgu />}
                    {k.id === 'gelen' && gelenOkunmamis > 0 && <span className="sr-only">, {gelenOkunmamis} okunmamış</span>}
                  </button>
                  {k.id === 'gelen' && (
                    <KategoriRayi
                      secili={kategori}
                      aktif={klasor === 'gelen'}
                      sayilar={kategoriSayaclari}
                      onSec={onKategori}
                      onKurallar={onKurallar}
                    />
                  )}
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={onZamanlilar}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Clock className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Zamanlı</span>
                <Rozet n={zamanliSayisi} />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onRehber}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <BookUser className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Rehber &amp; Kişiler</span>
                <Rozet n={rehberSayisi} />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onGorevler}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <CheckSquare className="w-4 h-4 shrink-0 text-violet-600" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">AI Asistan &amp; Görevler</span>
                <Rozet n={gorevSayisi} vurgu={gorevSayisi > 0} />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onCevapBekleyen}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Radar className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Cevap Bekleyen</span>
                <Rozet n={cevapBekleyenSayisi} />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onEkler}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Paperclip className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Belgeler &amp; Ekler</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onTakvim}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Calendar className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Takvim &amp; Ajanda</span>
                <Rozet n={takvimSayisi} />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onFaturalar}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Receipt className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Fatura Kasası</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onTriage}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Zap className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Hızlı Triage</span>
              </button>
            </li>
            {taslakSayisi > 0 && (
              <li>
                <button
                  type="button"
                  onClick={onTaslaklar}
                  className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
                >
                  <FileEdit className="w-4 h-4 shrink-0 text-[#0071E3]" aria-hidden="true" />
                  <span className="flex-1 min-w-0 truncate">Taslaklar</span>
                  <Rozet n={taslakSayisi} vurgu />
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={onTemizlik}
                className={cn(satir, 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]')}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span className="flex-1 min-w-0 truncate">Temizlik Merkezi</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* Hata özet şeridi */}
        {hataliSayi > 0 && (
          <button
            type="button"
            onClick={onHesaplariYonet}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 text-left text-[12px] text-amber-900 transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span className="flex-1 font-medium">{hataliSayi} hesapta senkron hatası</span>
            <span className="text-[11px] font-semibold underline shrink-0">Yönet</span>
          </button>
        )}

        {/* Hesaplar */}
        <nav aria-label="Hesaplar" className="min-h-0">
          <div className="flex items-center justify-between gap-2 px-3 pb-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
              Hesaplar ({hesaplar.length})
            </p>
            <div className="flex items-center gap-1">
              {!siralaModu && (
                <button
                  type="button"
                  onClick={() => setSadeceOkunmamisHesap((v) => !v)}
                  aria-pressed={sadeceOkunmamisHesap}
                  title="Yalnızca okunmamış iletisi olan hesapları göster"
                  className={cn(
                    'px-2 py-0.5 rounded-full text-[10.5px] font-semibold transition-colors',
                    sadeceOkunmamisHesap
                      ? 'bg-[#0071E3] text-white'
                      : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.06]',
                  )}
                >
                  Yeni
                </button>
              )}
              {hesaplar.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setSiralaModu((v) => !v);
                    setFiltre('');
                  }}
                  aria-pressed={siralaModu}
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors',
                    siralaModu
                      ? 'bg-[#0071E3] text-white'
                      : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.06]',
                  )}
                >
                  {siralaModu ? (
                    <>
                      <Check className="w-3 h-3" aria-hidden="true" />
                      Bitti
                    </>
                  ) : (
                    <>
                      <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                      Sırala
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* 6+ hesapta hızlı filtre */}
          {hesaplar.length >= 6 && !siralaModu && (
            <div className="relative mb-1.5 px-1">
              <Search className="w-3.5 h-3.5 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={filtre}
                onChange={(e) => setFiltre(e.target.value)}
                placeholder="Hesap filtrele…"
                aria-label="Hesapları filtrele"
                className="w-full h-8 pl-8 pr-7 rounded-lg bg-[#F5F5F7] border border-black/[0.06] text-[12px] text-[#1D1D1F] placeholder:text-[#8E8E93] focus:bg-white focus:border-[#0071E3] focus:outline-none"
              />
              {filtre && (
                <button
                  type="button"
                  onClick={() => setFiltre('')}
                  aria-label="Filtreyi temizle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <ul className="flex flex-col gap-0.5">
            {!siralaModu && !aranan && (
              <li>
                <button
                  type="button"
                  onClick={() => onHesap(null)}
                  aria-current={hesapId === null && !seciliAlan ? 'true' : undefined}
                  className={cn(
                    satir,
                    hesapId === null && !seciliAlan
                      ? 'bg-[#0071E3]/[0.09] text-[#0071E3] font-semibold'
                      : 'text-[#515154] hover:bg-black/[0.04] hover:text-[#1D1D1F]',
                  )}
                >
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0 truncate">Bütün hesaplar</span>
                  <Rozet n={gelenOkunmamis} vurgu={hesapId === null && !seciliAlan} />
                </button>
              </li>
            )}

            {/* Sıralama veya arama modunda düz liste */}
            {siralaModu || aranan ? (
              gorunenHesaplar.map((h) => hesapSatiri(h))
            ) : (
              <>
                {/* Sabitlenen hesaplar */}
                {sabitHesaplar.length > 0 && (
                  <li className="mt-1 mb-1">
                    <div className="flex items-center gap-1.5 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#0071E3]">
                      <Pin className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>Sabitlenenler</span>
                    </div>
                    <ul className="flex flex-col gap-0.5">
                      {sabitHesaplar.map((h) => hesapSatiri(h))}
                    </ul>
                  </li>
                )}

                {/* Domain bazlı gruplar ve tekil hesaplar */}
                {alanOgeleri.map((oge) => {
                  if (oge.tip === 'tek') return hesapSatiri(oge.hesap);
                  const kapali = kapaliSet.has(oge.alan);
                  const grupOkunmamis = oge.hesaplar.reduce((t, h) => t + hesapOkunmamis(h), 0);
                  const alanAktif = seciliAlan === oge.alan && hesapId === null;
                  const grupAktif = alanAktif || oge.hesaplar.some((h) => h.id === hesapId);
                  const grupHata = oge.hesaplar.some((h) => h.aktif && h.sonHata);

                  return (
                    <li key={`grup-${oge.alan}`} className="mt-1">
                      <div
                        className={cn(
                          'w-full flex items-center gap-0.5 rounded-xl transition-colors',
                          alanAktif
                            ? 'bg-[#0071E3]/[0.11] text-[#0071E3]'
                            : grupAktif && kapali
                              ? 'bg-[#0071E3]/[0.06] text-[#0071E3]'
                              : 'text-[#515154] hover:bg-black/[0.04]',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => grupDegistir(oge.alan)}
                          aria-expanded={!kapali}
                          aria-label={kapali ? `${alanBasligi(oge.alan)} grubunu aç` : `${alanBasligi(oge.alan)} grubunu daralt`}
                          title={kapali ? 'Grubu aç' : 'Grubu daralt'}
                          className="w-7 h-8 flex items-center justify-center rounded-lg text-[#8E8E93] hover:text-[#1D1D1F] shrink-0"
                        >
                          {kapali ? (
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onAlanSec(alanAktif ? null : oge.alan)}
                          aria-current={alanAktif ? 'true' : undefined}
                          title={`Yalnızca ${oge.alan} hesaplarını birleşik görüntüle`}
                          className="flex-1 min-w-0 flex items-center gap-1.5 pr-2 py-1.5 text-[11.5px] font-semibold text-left"
                        >
                          <span className="truncate">{alanBasligi(oge.alan)}</span>
                          <span className={cn('text-[10.5px] font-medium shrink-0', alanAktif ? 'text-[#0071E3]/80' : 'text-[#8E8E93]')}>
                            ({oge.hesaplar.length})
                          </span>
                          {grupHata && (
                            <AlertTriangle className="w-3 h-3 shrink-0 text-amber-600" aria-hidden="true" />
                          )}
                          <span className="ml-auto">
                            <Rozet n={grupOkunmamis} vurgu={alanAktif || (grupAktif && kapali)} />
                          </span>
                        </button>
                      </div>
                      {!kapali && (
                        <ul className="mt-0.5 ml-2 pl-1.5 border-l border-black/[0.07] flex flex-col gap-0.5">
                          {oge.hesaplar.map((h) => hesapSatiri(h, true))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </>
            )}

            {gorunenHesaplar.length === 0 && (
              <li className="px-3 py-2 text-[12px] text-[#6E6E73]">Eşleşen hesap yok.</li>
            )}
          </ul>
        </nav>
      </div>

      {/* 3) SABİT ALT MENÜ (Fixed Bottom Dock): Hesap ekle, ayarlar, bildirim, otomatik yanıt, kısayollar */}
      <div
        className={cn(
          'shrink-0 relative border-t border-black/[0.08] bg-white/95 backdrop-blur-xs pt-2.5 pb-2.5 space-y-2',
          cekmeceModu ? 'mt-4 sticky -bottom-4 -mx-5 px-5 pb-4' : 'px-3',
        )}
      >
        {/* Odak / Sessiz Mod (DND) açılır kartı */}
        {dndAcik && (
          <div
            role="dialog"
            aria-label="Odak ve Sessiz Mod"
            className="absolute left-3 right-3 bottom-full mb-2 z-30 rounded-2xl border border-black/[0.09] bg-white p-3 shadow-xl text-[12px] space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#1D1D1F] inline-flex items-center gap-1.5">
                <BellOff className="w-3.5 h-3.5 text-violet-600" />
                Odak / Sessiz Mod
              </span>
              <button
                type="button"
                onClick={() => setDndAcik(false)}
                aria-label="Kapat"
                className="w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {dndAktif && dndBitis && (
              <p className="text-[11px] text-violet-700 bg-violet-50 px-2 py-1 rounded-lg">
                Aktif · {new Date(dndBitis).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}’e kadar sessiz
              </p>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => { onDndAyarla(1, true); setDndAcik(false); }}
                className="h-8 rounded-xl bg-[#F5F5F7] hover:bg-violet-50 hover:text-violet-700 font-semibold text-[11.5px] transition-colors"
              >
                1 saat (VIP hariç)
              </button>
              <button
                type="button"
                onClick={() => { onDndAyarla(3, true); setDndAcik(false); }}
                className="h-8 rounded-xl bg-[#F5F5F7] hover:bg-violet-50 hover:text-violet-700 font-semibold text-[11.5px] transition-colors"
              >
                3 saat (VIP hariç)
              </button>
              <button
                type="button"
                onClick={() => { onDndAyarla(12, false); setDndAcik(false); }}
                className="h-8 rounded-xl bg-[#F5F5F7] hover:bg-violet-50 hover:text-violet-700 font-semibold text-[11.5px] transition-colors"
              >
                Bugün tam sessiz
              </button>
              <button
                type="button"
                onClick={() => { onDndAyarla(null); setDndAcik(false); }}
                className="h-8 rounded-xl bg-white border border-black/[0.08] hover:bg-black/[0.04] font-semibold text-[11.5px] text-[#515154] transition-colors"
              >
                Sessizi Kapat
              </button>
            </div>
          </div>
        )}

        {/* Klavye kısayolları açılır kartı */}
        {kisayolAcik && (
          <div
            role="dialog"
            aria-label="Klavye kısayolları"
            className="absolute left-3 right-3 bottom-full mb-2 z-30 rounded-2xl border border-black/[0.09] bg-white p-3 shadow-xl text-[12px]"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-[#1D1D1F]">Klavye kısayolları</span>
              <button
                type="button"
                onClick={() => setKisayolAcik(false)}
                aria-label="Kapat"
                className="w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px] text-[#515154]">
              <span className="flex items-center justify-between gap-1">
                <span>Yeni ileti</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">c</kbd>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span>Ara</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">/</kbd>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span>Gezin</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">j / k</kbd>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span>Arşivle</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">e</kbd>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span>Yanıtla</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">r</kbd>
              </span>
              <span className="flex items-center justify-between gap-1">
                <span>Komutlar</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-mono font-semibold text-[#1D1D1F]">Ctrl+K</kbd>
              </span>
            </div>
          </div>
        )}

        {/* Üst satır: + Hesap Ekle & Hızlı Komutlar */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onHesapEkle}
            title="Yeni e-posta hesabı ekle"
            className="flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-[#0071E3]/[0.09] hover:bg-[#0071E3]/[0.16] text-[#0071E3] text-[12px] font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Hesap ekle</span>
          </button>
          <button
            type="button"
            onClick={onKomutPaleti}
            title="Hızlı komutlar (Ctrl+K)"
            aria-label="Hızlı komutlar"
            className="h-9 inline-flex items-center gap-1 px-2.5 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[11px] font-semibold text-[#515154] shrink-0 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#6E6E73]" aria-hidden="true" />
            <kbd className="font-mono text-[#1D1D1F]">⌘K</kbd>
          </button>
        </div>

        {/* Alt satır: Sabit ayar ikonları */}
        <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F7] p-1 border border-black/[0.05]">
          <button
            type="button"
            onClick={onHesaplariYonet}
            title="Hesapları yönet"
            aria-label="Hesapları yönet"
            className={dockIkonBtn}
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            {hataliSayi > 0 && (
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[#F5F5F7]" />
            )}
          </button>
          <button
            type="button"
            onClick={onBildirimAyarlari}
            title="Bildirim ayarları"
            aria-label="Bildirim ayarları"
            className={dockIkonBtn}
          >
            <Bell className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOtomatikYanit}
            title="Otomatik yanıt"
            aria-label="Otomatik yanıt"
            className={dockIkonBtn}
          >
            <Bot className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => { setDndAcik((v) => !v); setKisayolAcik(false); }}
            aria-expanded={dndAcik}
            title={dndAktif ? 'Odak / Sessiz Mod aktif' : 'Odak / Sessiz Mod (DND)'}
            aria-label="Odak ve Sessiz Mod"
            className={cn(dockIkonBtn, (dndAktif || dndAcik) && 'bg-violet-100 text-violet-700')}
          >
            <BellOff className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => { setKisayolAcik((v) => !v); setDndAcik(false); }}
            aria-expanded={kisayolAcik}
            title="Klavye kısayolları"
            aria-label="Klavye kısayolları"
            className={cn(dockIkonBtn, kisayolAcik && 'bg-white text-[#0071E3] shadow-2xs')}
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Bağlantı sağlık göstergesi */}
        <button
          type="button"
          onClick={hataliSayi > 0 ? onHesaplariYonet : onSenkron}
          className="w-full flex items-center justify-between gap-2 px-1.5 text-[11px] text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <span
              aria-hidden="true"
              className={cn(
                'w-2 h-2 rounded-full shrink-0',
                senkron
                  ? 'bg-[#0071E3] animate-pulse'
                  : hataliSayi > 0
                    ? 'bg-amber-500'
                    : 'bg-emerald-500',
              )}
            />
            <span className="truncate">
              {senkron
                ? 'Senkronize ediliyor…'
                : hataliSayi > 0
                  ? `${hataliSayi} hesapta bağlantı hatası`
                  : `${aktifSayi}/${hesaplar.length} hesap bağlı`}
            </span>
          </span>
          <span className="text-[10.5px] font-semibold text-[#0071E3] shrink-0">
            {hataliSayi > 0 ? 'Düzelt' : 'Yenile'}
          </span>
        </button>
      </div>
    </div>
  );
}
