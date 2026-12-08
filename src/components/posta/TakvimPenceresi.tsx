'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Plus,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import type { PostaGorev, RehberKisi, ZamanliGonderim } from '@/lib/posta/tipler';
import { postaApi, type TakvimAyarKayit, type TakvimEtkinlikKayit } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import { bosSlotOner, cakismaKontrol, cn, icsIcerikUret } from './yardimcilar';

const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const AYLAR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const DURUM_META: Record<
  TakvimEtkinlikKayit['durum'],
  { ad: string; sonraki: TakvimEtkinlikKayit['durum']; stil: string }
> = {
  PLANLANDI: { ad: 'Planlandı', sonraki: 'ONAYLANDI', stil: 'bg-blue-50 text-blue-700 border-blue-200/80' },
  ONAYLANDI: { ad: 'Onaylandı', sonraki: 'TAMAMLANDI', stil: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' },
  TAMAMLANDI: { ad: 'Tamamlandı', sonraki: 'IPTAL', stil: 'bg-violet-50 text-violet-700 border-violet-200/80' },
  IPTAL: { ad: 'İptal', sonraki: 'PLANLANDI', stil: 'bg-black/[0.06] text-[#6E6E73] border-black/[0.08] line-through' },
};

function gunAnahtari(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const g = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${g}`;
}

function isoGunAnahtari(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : gunAnahtari(d);
}

function saatYaz(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function TakvimPenceresi({
  acik,
  kapat,
  gorevler,
  zamanlilar,
  rehber = [],
  onIletiAc,
  onDavetMaili,
  onGorevOlustur,
  onEtkinlikDegisti,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  gorevler: PostaGorev[];
  zamanlilar: ZamanliGonderim[];
  rehber?: RehberKisi[];
  onIletiAc: (id: number) => void;
  onDavetMaili: (ev: TakvimEtkinlikKayit, mod: 'davet' | 'takip') => void;
  onGorevOlustur?: (baslik: string, sonTarih: string | null) => void;
  onEtkinlikDegisti?: (sayi: number) => void;
  duyur: (m: string, hata?: boolean) => void;
}) {
  const [yil, setYil] = useState(2026);
  const [ay, setAy] = useState(0);
  const [seciliGun, setSeciliGun] = useState('2026-01-01');
  const [bugunKey, setBugunKey] = useState('');
  const [etkinlikler, setEtkinlikler] = useState<TakvimEtkinlikKayit[]>([]);
  const [ayarlar, setAyarlar] = useState<TakvimAyarKayit>({
    varsayilanTamponDk: 15,
    calismaBaslangic: '09:00',
    calismaBitis: '18:00',
  });
  const [yukleniyor, setYukleniyor] = useState(false);

  // Ayarlar paneli
  const [ayarAcik, setAyarAcik] = useState(false);
  const [ayarKaydediliyor, setAyarKaydediliyor] = useState(false);

  // Yeni etkinlik formu
  const [formAcik, setFormAcik] = useState(false);
  const [baslik, setBaslik] = useState('');
  const [saat, setSaat] = useState('10:00');
  const [sureDk, setSureDk] = useState(30);
  const [tamponOzel, setTamponOzel] = useState<string>(''); // '' = genel ayar
  const [katilimcilar, setKatilimcilar] = useState('');
  const [konum, setKonum] = useState('');
  const [mailGonder, setMailGonder] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    try {
      const y = await postaApi.takvim();
      setEtkinlikler(y.etkinlikler);
      if (y.ayarlar) setAyarlar(y.ayarlar);
      onEtkinlikDegisti?.(y.etkinlikler.length);
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Takvim yüklenemedi.', true);
    } finally {
      setYukleniyor(false);
    }
  }, [duyur, onEtkinlikDegisti]);

  useEffect(() => {
    if (!acik) return;
    const t = window.setTimeout(() => {
      const b = new Date();
      setYil(b.getFullYear());
      setAy(b.getMonth());
      const k = gunAnahtari(b);
      setSeciliGun(k);
      setBugunKey(k);
      void yukle();
    }, 0);
    return () => window.clearTimeout(t);
  }, [acik, yukle]);

  // Canlı çakışma ve boş slot kontrolü (form açıkken)
  const formCakisma = useMemo(() => {
    if (!formAcik || !seciliGun) return { cakismalar: [], oneriler: [] as ReturnType<typeof bosSlotOner> };
    const bas = new Date(`${seciliGun}T${saat}:00`);
    if (Number.isNaN(bas.getTime())) return { cakismalar: [], oneriler: [] as ReturnType<typeof bosSlotOner> };
    const bit = new Date(bas.getTime() + sureDk * 60_000);
    const ozelDk = tamponOzel === '' ? null : Number(tamponOzel);
    const cakismalar = cakismaKontrol(
      bas.getTime(),
      bit.getTime(),
      ozelDk,
      etkinlikler,
      ayarlar.varsayilanTamponDk,
    );
    const oneriler = cakismalar.length
      ? bosSlotOner({
          baslangicGun: bas,
          sureDk,
          adayTamponDk: ozelDk,
          etkinlikler,
          varsayilanTamponDk: ayarlar.varsayilanTamponDk,
          calismaBaslangic: ayarlar.calismaBaslangic,
          calismaBitis: ayarlar.calismaBitis,
          adet: 3,
        })
      : [];
    return { cakismalar, oneriler };
  }, [formAcik, seciliGun, saat, sureDk, tamponOzel, etkinlikler, ayarlar]);

  const rehberOneri = useMemo(() => {
    const parca = katilimcilar.split(/[,;]/).pop()?.trim().toLocaleLowerCase('tr') || '';
    if (parca.length < 2) return [];
    return rehber
      .filter((k) => k.ad.toLocaleLowerCase('tr').includes(parca) || k.email.toLocaleLowerCase('tr').includes(parca))
      .slice(0, 4);
  }, [katilimcilar, rehber]);

  const hucreler = useMemo(() => {
    const ilk = new Date(yil, ay, 1);
    const basGun = (ilk.getDay() + 6) % 7;
    const toplamGun = new Date(yil, ay + 1, 0).getDate();
    const liste: Array<{ tarih: Date; anahtar: string; buAy: boolean }> = [];
    for (let i = basGun - 1; i >= 0; i -= 1) {
      const d = new Date(yil, ay, -i);
      liste.push({ tarih: d, anahtar: gunAnahtari(d), buAy: false });
    }
    for (let g = 1; g <= toplamGun; g += 1) {
      const d = new Date(yil, ay, g);
      liste.push({ tarih: d, anahtar: gunAnahtari(d), buAy: true });
    }
    while (liste.length % 7 !== 0) {
      const son = liste[liste.length - 1].tarih;
      const d = new Date(son.getFullYear(), son.getMonth(), son.getDate() + 1);
      liste.push({ tarih: d, anahtar: gunAnahtari(d), buAy: false });
    }
    return liste;
  }, [yil, ay]);

  const gunHarita = useMemo(() => {
    const map = new Map<string, { etkinlik: number; gorev: number; zamanli: number }>();
    const ekle = (k: string, alan: 'etkinlik' | 'gorev' | 'zamanli') => {
      if (!k) return;
      const cur = map.get(k) ?? { etkinlik: 0, gorev: 0, zamanli: 0 };
      cur[alan] += 1;
      map.set(k, cur);
    };
    for (const e of etkinlikler) if (e.durum !== 'IPTAL') ekle(isoGunAnahtari(e.baslangic), 'etkinlik');
    for (const g of gorevler) if (!g.tamamlandi && g.sonTarih) ekle(isoGunAnahtari(g.sonTarih), 'gorev');
    for (const z of zamanlilar) if (z.durum === 'BEKLIYOR') ekle(isoGunAnahtari(z.gonderimZamani), 'zamanli');
    return map;
  }, [etkinlikler, gorevler, zamanlilar]);

  const gunEtkinlikleri = useMemo(
    () => etkinlikler.filter((e) => isoGunAnahtari(e.baslangic) === seciliGun),
    [etkinlikler, seciliGun],
  );
  const gunGorevleri = useMemo(
    () => gorevler.filter((g) => !g.tamamlandi && g.sonTarih && isoGunAnahtari(g.sonTarih) === seciliGun),
    [gorevler, seciliGun],
  );
  const gunZamanlilar = useMemo(
    () => zamanlilar.filter((z) => z.durum === 'BEKLIYOR' && isoGunAnahtari(z.gonderimZamani) === seciliGun),
    [zamanlilar, seciliGun],
  );

  const ayDegistir = (fark: number) => {
    const d = new Date(yil, ay + fark, 1);
    setYil(d.getFullYear());
    setAy(d.getMonth());
  };

  const ayarlariKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setAyarKaydediliyor(true);
    try {
      const y = await postaApi.takvimAyarKaydet(ayarlar);
      setAyarlar(y.ayarlar);
      setAyarAcik(false);
      duyur(`Takvim ayarları kaydedildi (Varsayılan ara süre: ${y.ayarlar.varsayilanTamponDk} dk).`);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Ayarlar kaydedilemedi.', true);
    } finally {
      setAyarKaydediliyor(false);
    }
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baslik.trim() || kaydediliyor) return;
    setKaydediliyor(true);
    try {
      const bas = new Date(`${seciliGun}T${saat}:00`);
      const bit = new Date(bas.getTime() + sureDk * 60_000);
      const y = await postaApi.takvimEkle({
        baslik: baslik.trim(),
        baslangic: bas.toISOString(),
        bitis: bit.toISOString(),
        konum: konum.trim() || null,
        katilimcilar: katilimcilar.trim() || null,
        tamponDk: tamponOzel === '' ? null : Number(tamponOzel),
      });
      setEtkinlikler(y.etkinlikler);
      onEtkinlikDegisti?.(y.etkinlikler.length);
      const yeniEv = y.etkinlik;
      setBaslik('');
      setKonum('');
      setKatilimcilar('');
      setTamponOzel('');
      setFormAcik(false);
      if (mailGonder) {
        kapat();
        onDavetMaili(yeniEv, 'davet');
        duyur('Toplantı takvime kaydedildi ve davet e-postası (.ics) hazırlandı.');
      } else {
        duyur('Etkinlik takvime eklendi.');
      }
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Etkinlik eklenemedi.', true);
    } finally {
      setKaydediliyor(false);
    }
  };

  const durumDegistir = async (ev: TakvimEtkinlikKayit) => {
    const yeniDurum = DURUM_META[ev.durum].sonraki;
    try {
      const y = await postaApi.takvimGuncelle({ id: ev.id, durum: yeniDurum });
      setEtkinlikler(y.etkinlikler);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Durum güncellenemedi.', true);
    }
  };

  const tamponDegistir = async (ev: TakvimEtkinlikKayit, val: string) => {
    try {
      const y = await postaApi.takvimGuncelle({ id: ev.id, tamponDk: val === '' ? null : Number(val) });
      setEtkinlikler(y.etkinlikler);
      duyur(val === '' ? 'Genel ara süreye dönüldü.' : `Bu iş sonrası ara süre ${val} dk yapıldı.`);
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Ara süre güncellenemedi.', true);
    }
  };

  const sil = async (id: number) => {
    try {
      const y = await postaApi.takvimSil(id);
      setEtkinlikler(y.etkinlikler);
      onEtkinlikDegisti?.(y.etkinlikler.length);
      duyur('Etkinlik silindi.');
    } catch (err) {
      duyur(err instanceof Error ? err.message : 'Silinemedi.', true);
    }
  };

  const icsIndir = (ev: TakvimEtkinlikKayit) => {
    const icerik = icsIcerikUret({
      baslik: ev.baslik,
      baslangicIso: ev.baslangic,
      bitisIso: ev.bitis,
      konum: ev.konum ?? undefined,
      aciklama: ev.aciklama ?? undefined,
    });
    const blob = new Blob([icerik], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.baslik.toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 36) || 'etkinlik'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Pencere baslik="YSNPosta Takvim & Toplantı CRM" acik={acik} kapat={kapat} genislik="sm:max-w-5xl">
      <div className="space-y-3">
        {/* Genel Takvim Ayarları Barı */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F5F5F7] border border-black/[0.06] text-[12px]">
          <div className="flex flex-wrap items-center gap-3 text-[#515154]">
            <span>
              İşler arası genel ara süre: <b className="text-[#1D1D1F]">{ayarlar.varsayilanTamponDk} dk</b>
            </span>
            <span>
              Çalışma saatleri: <b className="text-[#1D1D1F]">{ayarlar.calismaBaslangic}–{ayarlar.calismaBitis}</b>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAyarAcik((v) => !v)}
            className={cn(
              'inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[11.5px] font-semibold transition-colors',
              ayarAcik ? 'bg-[#0071E3] text-white' : 'bg-white border border-black/[0.08] text-[#1D1D1F] hover:bg-black/[0.04]',
            )}
          >
            <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
            Genel Ayarlar
          </button>
        </div>

        {ayarAcik && (
          <form onSubmit={ayarlariKaydet} className="rounded-2xl bg-white border border-[#0071E3]/25 p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-[12.5px]">
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#6E6E73]">Varsayılan ara süre (tampon)</span>
              <select
                value={ayarlar.varsayilanTamponDk}
                onChange={(e) => setAyarlar((a) => ({ ...a, varsayilanTamponDk: Number(e.target.value) }))}
                className="w-full h-9 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-white focus:border-[#0071E3] focus:outline-none"
              >
                {[0, 5, 10, 15, 20, 30, 45, 60].map((dk) => (
                  <option key={dk} value={dk}>
                    {dk === 0 ? 'Ara süre yok (0 dk)' : `${dk} dakika`}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#6E6E73]">Çalışma başlangıcı</span>
              <input
                type="time"
                value={ayarlar.calismaBaslangic}
                onChange={(e) => setAyarlar((a) => ({ ...a, calismaBaslangic: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-white focus:border-[#0071E3] focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#6E6E73]">Çalışma bitişi</span>
              <input
                type="time"
                value={ayarlar.calismaBitis}
                onChange={(e) => setAyarlar((a) => ({ ...a, calismaBitis: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-white focus:border-[#0071E3] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={ayarKaydediliyor}
              className="h-9 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0060C0] text-white font-semibold disabled:opacity-50 transition-colors"
            >
              {ayarKaydediliyor ? 'Kaydediliyor…' : 'Ayarları Kaydet'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Sol: Aylık Takvim */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
                  {AYLAR[ay]} {yil}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const b = new Date();
                    setYil(b.getFullYear());
                    setAy(b.getMonth());
                    setSeciliGun(gunAnahtari(b));
                  }}
                  className="h-7 px-2.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[11.5px] font-semibold text-[#1D1D1F] transition-colors"
                >
                  Bugün
                </button>
                <button
                  type="button"
                  onClick={() => ayDegistir(-1)}
                  aria-label="Önceki ay"
                  className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/[0.06]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => ayDegistir(1)}
                  aria-label="Sonraki ay"
                  className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/[0.06]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#8E8E93]">
              {GUNLER.map((g) => (
                <div key={g} className="py-1">
                  {g}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {hucreler.map((h) => {
                const secili = h.anahtar === seciliGun;
                const bugun = h.anahtar === bugunKey;
                const info = gunHarita.get(h.anahtar);
                return (
                  <button
                    key={h.anahtar}
                    type="button"
                    onClick={() => setSeciliGun(h.anahtar)}
                    className={cn(
                      'h-12 rounded-xl flex flex-col items-center justify-center gap-1 border text-[13px] transition-all',
                      secili
                        ? 'bg-[#0071E3] text-white border-[#0071E3] font-semibold shadow-xs'
                        : bugun
                          ? 'bg-[#0071E3]/[0.08] text-[#0071E3] border-[#0071E3]/30 font-semibold'
                          : h.buAy
                            ? 'bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] border-black/[0.06]'
                            : 'bg-[#FAFAFC] text-[#AEAEB2] border-transparent',
                    )}
                  >
                    <span className="tabular-nums leading-none">{h.tarih.getDate()}</span>
                    {info && (
                      <span className="flex items-center gap-0.5">
                        {info.etkinlik > 0 && (
                          <span className={cn('w-1.5 h-1.5 rounded-full', secili ? 'bg-white' : 'bg-[#0071E3]')} />
                        )}
                        {info.gorev > 0 && (
                          <span className={cn('w-1.5 h-1.5 rounded-full', secili ? 'bg-violet-200' : 'bg-violet-500')} />
                        )}
                        {info.zamanli > 0 && (
                          <span className={cn('w-1.5 h-1.5 rounded-full', secili ? 'bg-amber-200' : 'bg-amber-500')} />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#6E6E73]">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#0071E3]" /> Etkinlik / Toplantı</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-500" /> Görev son tarihi</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Zamanlı e-posta</span>
            </div>
          </div>

          {/* Sağ: Seçili Gün Ajandası + Yeni Toplantı */}
          <div className="lg:col-span-6 flex flex-col gap-3 rounded-2xl border border-black/[0.07] bg-[#FAFAFC] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[#1D1D1F]">
                {new Date(`${seciliGun}T12:00:00`).toLocaleDateString('tr-TR', {
                  day: 'numeric',
                  month: 'long',
                  weekday: 'short',
                })}
              </span>
              <button
                type="button"
                onClick={() => setFormAcik((v) => !v)}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#0071E3] hover:bg-[#0060C0] text-white text-[11.5px] font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Yeni Toplantı
              </button>
            </div>

            {formAcik && (
              <form onSubmit={kaydet} className="rounded-xl bg-white border border-black/[0.08] p-3 space-y-2 text-[12.5px]">
                <input
                  type="text"
                  required
                  value={baslik}
                  onChange={(e) => setBaslik(e.target.value)}
                  placeholder="Toplantı / görüşme başlığı…"
                  className="w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="time"
                    value={saat}
                    onChange={(e) => setSaat(e.target.value)}
                    className="h-8 px-2 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                  />
                  <select
                    value={sureDk}
                    onChange={(e) => setSureDk(Number(e.target.value))}
                    className="h-8 px-1.5 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                  >
                    <option value={15}>15 dk</option>
                    <option value={30}>30 dk</option>
                    <option value={45}>45 dk</option>
                    <option value={60}>1 saat</option>
                    <option value={90}>1,5 saat</option>
                  </select>
                  <select
                    value={tamponOzel}
                    onChange={(e) => setTamponOzel(e.target.value)}
                    title="Bu iş sonrası özel ara süre (tampon)"
                    className="h-8 px-1.5 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                  >
                    <option value="">Ara: {ayarlar.varsayilanTamponDk} dk</option>
                    <option value="0">Ara: 0 dk</option>
                    <option value="15">Ara: 15 dk</option>
                    <option value="30">Ara: 30 dk</option>
                    <option value="45">Ara: 45 dk</option>
                    <option value="60">Ara: 60 dk</option>
                  </select>
                </div>

                {/* Canlı çakışma uyarısı + boş slot önerileri */}
                {formCakisma.cakismalar.length > 0 && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200/90 p-2 space-y-1.5 text-[11.5px] text-amber-900">
                    <div className="flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        {formCakisma.cakismalar.slice(0, 2).map((c, idx) => (
                          <p key={idx}>
                            <b>{c.etkinlik.baslik}</b> ({saatYaz(c.etkinlik.baslangic)}–{saatYaz(c.etkinlik.bitis)}) ile{' '}
                            {c.tur === 'dogrudan' ? 'doğrudan çakışıyor' : `${c.uygulananTamponDk} dk ara süre ihlali`}.
                          </p>
                        ))}
                      </div>
                    </div>
                    {formCakisma.oneriler.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        <span className="text-[10.5px] font-semibold text-amber-800">Boş saatler:</span>
                        {formCakisma.oneriler.map((s) => (
                          <button
                            key={s.etiket}
                            type="button"
                            onClick={() => {
                              setSeciliGun(s.tarihStr);
                              setSaat(s.saatStr);
                            }}
                            className="px-2 py-0.5 rounded-full bg-white border border-amber-300 hover:bg-amber-100 text-[11px] font-semibold text-amber-900 transition-colors"
                          >
                            {s.etiket}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="relative">
                  <input
                    type="text"
                    value={katilimcilar}
                    onChange={(e) => setKatilimcilar(e.target.value)}
                    placeholder="Katılımcı e-posta (virgülle ayırın, rehberden arar)"
                    className="w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                  />
                  {rehberOneri.length > 0 && (
                    <div className="mt-1 rounded-lg border border-black/[0.08] bg-white p-1 shadow-sm flex flex-wrap gap-1">
                      {rehberOneri.map((k) => (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => {
                            const onceki = katilimcilar.split(/[,;]/).slice(0, -1).map((x) => x.trim()).filter(Boolean);
                            setKatilimcilar([...onceki, k.email].join(', '));
                          }}
                          className="px-2 py-0.5 rounded-full bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[11px] font-medium"
                        >
                          {k.ad} &lt;{k.email}&gt;
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={konum}
                  onChange={(e) => setKonum(e.target.value)}
                  placeholder="Meet / Zoom linki veya adres (isteğe bağlı)"
                  className="w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/[0.06] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                />

                <label className="flex items-center gap-2 pt-0.5 text-[12px] text-[#1D1D1F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mailGonder}
                    onChange={(e) => setMailGonder(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#0071E3]"
                  />
                  <span>Kaydet ve davet e-postası (.ics) oluştur</span>
                </label>

                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setFormAcik(false)}
                    className="h-7 px-2.5 rounded-lg text-[11.5px] text-[#6E6E73] hover:bg-black/[0.06]"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={kaydediliyor}
                    className="h-7 px-3 rounded-lg bg-[#0071E3] text-white text-[11.5px] font-semibold disabled:opacity-50"
                  >
                    {kaydediliyor ? 'Kaydediliyor…' : mailGonder ? 'Kaydet & Mail Hazırla' : 'Kaydet'}
                  </button>
                </div>
              </form>
            )}

            {yukleniyor ? (
              <div className="py-8 flex items-center justify-center gap-2 text-[12.5px] text-[#6E6E73]">
                <Loader2 className="w-4 h-4 animate-spin text-[#0071E3]" />
                Yükleniyor…
              </div>
            ) : !gunEtkinlikleri.length && !gunGorevleri.length && !gunZamanlilar.length ? (
              <p className="py-10 text-center text-[12.5px] text-[#8E8E93]">
                Bu gün için kayıtlı toplantı, görev veya zamanlı e-posta yok.
              </p>
            ) : (
              <div className="space-y-2 overflow-y-auto max-h-96">
                {gunEtkinlikleri.map((ev) => {
                  const meta = DURUM_META[ev.durum];
                  const efektifTampon = ev.tamponDk ?? ayarlar.varsayilanTamponDk;
                  return (
                    <div key={`ev-${ev.id}`} className="rounded-xl bg-white border border-black/[0.07] p-2.5 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className={cn('text-[13px] font-semibold text-[#1D1D1F] truncate', ev.durum === 'IPTAL' && 'line-through text-[#8E8E93]')}>
                              {ev.baslik}
                            </p>
                            <button
                              type="button"
                              onClick={() => void durumDegistir(ev)}
                              title="Durumu değiştirmek için tıklayın"
                              className={cn('px-2 py-px rounded-full border text-[10px] font-semibold transition-colors', meta.stil)}
                            >
                              {meta.ad}
                            </button>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[11.5px]">
                            <span className="text-[#0071E3] font-medium tabular-nums">
                              {saatYaz(ev.baslangic)} – {saatYaz(ev.bitis)}
                            </span>
                            <select
                              aria-label="Bu iş sonrası ara süre"
                              value={ev.tamponDk === null ? '' : String(ev.tamponDk)}
                              onChange={(e) => void tamponDegistir(ev, e.target.value)}
                              className={cn(
                                'h-5 px-1.5 rounded-full text-[10.5px] font-medium border cursor-pointer focus:outline-none',
                                ev.tamponDk !== null
                                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                                  : 'bg-[#F5F5F7] border-black/[0.06] text-[#6E6E73]',
                              )}
                            >
                              <option value="">+{ayarlar.varsayilanTamponDk} dk (genel)</option>
                              <option value="0">+0 dk ara</option>
                              <option value="15">+15 dk ara</option>
                              <option value="30">+30 dk ara</option>
                              <option value="45">+45 dk ara</option>
                              <option value="60">+60 dk ara</option>
                            </select>
                            {efektifTampon > 0 && ev.tamponDk !== null && (
                              <span className="sr-only">Özel tampon süre aktif</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => icsIndir(ev)}
                            title=".ics indir"
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#515154] hover:bg-black/[0.06]"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void sil(ev.id)}
                            title="Sil"
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#8E8E93] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {ev.katilimcilar && (
                        <p className="text-[11.5px] text-[#515154] flex items-center gap-1 truncate">
                          <Users className="w-3 h-3 shrink-0 text-[#8E8E93]" />
                          <span className="truncate">{ev.katilimcilar}</span>
                        </p>
                      )}

                      {ev.konum && (
                        <p className="text-[11.5px] text-[#515154] flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0 text-[#8E8E93]" />
                          {/^https?:\/\//i.test(ev.konum) ? (
                            <a
                              href={ev.konum}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#0071E3] hover:underline inline-flex items-center gap-0.5 truncate"
                            >
                              Toplantı linki <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="truncate">{ev.konum}</span>
                          )}
                        </p>
                      )}

                      {/* CRM hızlı aksiyonları */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-black/[0.05]">
                        <button
                          type="button"
                          onClick={() => {
                            kapat();
                            onDavetMaili(ev, 'davet');
                          }}
                          className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11px] font-semibold transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          Davet Maili
                        </button>
                        {ev.durum === 'TAMAMLANDI' && (
                          <button
                            type="button"
                            onClick={() => {
                              kapat();
                              onDavetMaili(ev, 'takip');
                            }}
                            className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-violet-50 hover:bg-violet-600 text-violet-700 hover:text-white text-[11px] font-semibold transition-colors"
                          >
                            <Sparkles className="w-3 h-3" />
                            Toplantı Özeti Gönder
                          </button>
                        )}
                        {onGorevOlustur && (
                          <button
                            type="button"
                            onClick={() => onGorevOlustur(`Toplantı hazırlığı: ${ev.baslik}`, isoGunAnahtari(ev.baslangic))}
                            className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[#515154] text-[11px] font-medium transition-colors"
                          >
                            <CheckSquare className="w-3 h-3" />
                            Görev Ekle
                          </button>
                        )}
                        {ev.iletiId && (
                          <button
                            type="button"
                            onClick={() => {
                              kapat();
                              onIletiAc(ev.iletiId!);
                            }}
                            className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[#0071E3] text-[11px] font-semibold transition-colors"
                          >
                            <Mail className="w-3 h-3" />
                            İleti
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {gunGorevleri.map((g) => (
                  <div key={`g-${g.id}`} className="rounded-xl bg-violet-50/70 border border-violet-200/70 p-2.5 flex items-start gap-2">
                    <CheckSquare className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-violet-950 truncate">{g.baslik}</p>
                      <p className="text-[11px] text-violet-700">Görev son tarihi</p>
                    </div>
                  </div>
                ))}

                {gunZamanlilar.map((z) => (
                  <div key={`z-${z.id}`} className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-2.5 flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-amber-950 truncate">{z.konu || '(konusuz)'}</p>
                      <p className="text-[11px] text-amber-800">
                        Zamanlı gönderim · {saatYaz(z.gonderimZamani)} · {z.kime}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Pencere>
  );
}
