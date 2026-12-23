'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Lock, RotateCcw, Send, Trash2, X } from 'lucide-react';
import type {
  CevapBekleyenOge,
  GonderYaniti,
  HesaplarYaniti,
  IletiAiAnaliz,
  IletiIslem,
  IletiOzet,
  PostaGorev,
  PostaHesap,
  PostaKategori,
  PostaKategoriFiltre,
  PostaKategoriKaynak,
  PostaKlasor,
  RehberKisi,
  RehberOneri,
  ZamanliGonderim,
} from '@/lib/posta/tipler';
import { PostaApiHatasi, postaApi, type TakvimEtkinlikKayit } from '@/lib/posta/istemci';
import KenarCubugu from './KenarCubugu';
import IletiListesi from './IletiListesi';
import IletiOkuyucu from './IletiOkuyucu';
import YazmaPaneli from './YazmaPaneli';
import HesapYoneticisi from './HesapYoneticisi';
import BildirimAyarlariPenceresi from './BildirimAyarlariPenceresi';
import OtomatikYanitPenceresi from './OtomatikYanitPenceresi';
import RehberPenceresi from './RehberPenceresi';
import EklerMerkeziPenceresi from './EklerMerkeziPenceresi';
import CevapBekleyenPenceresi from './CevapBekleyenPenceresi';
import GorevlerPenceresi from './GorevlerPenceresi';
import TemizlikPenceresi from './TemizlikPenceresi';
import TakvimPenceresi from './TakvimPenceresi';
import FaturaPenceresi from './FaturaPenceresi';
import TriagePenceresi from './TriagePenceresi';
import KomutPaleti from './KomutPaleti';
import { KATEGORI_HARITA, KategoriKurallariPenceresi } from './KategoriBilesenleri';
import Pencere, { useOnay } from './Pencere';
import { usePostaListe } from './usePostaListe';
import { useIletiDetay } from './useIletiDetay';
import { useKisayollar } from './useKisayollar';
import {
  cn,
  epostaAlani,
  icsDosyasiUret,
  KLASORLER,
  taslaklariOku,
  taslakSil,
  yazmaHazirla,
  type TaslakKayit,
  type YazmaBaslangic,
  type YazmaPaketi,
  type YazmaTuru,
} from './yardimcilar';
import { Bekleme, Bildirim, Hosgeldin, Marka, TelefonCubugu, type Duyuru } from './Parcalar';

const GIRIS = '/admin/login?sonra=%2Fposta';
const genisEkran = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

export default function PostaUygulama() {
  const [durum, setDurum] = useState<'hazir' | 'yetkisiz'>('hazir');
  const [hv, setHv] = useState<HesaplarYaniti | null>(null);
  const [hesapHata, setHesapHata] = useState<string | null>(null);
  const [klasor, setKlasor] = useState<PostaKlasor>('gelen');
  const [kategori, setKategori] = useState<PostaKategoriFiltre>('ONEMLI');
  const [hesapId, setHesapId] = useState<number | null>(null);
  const [seciliAlan, setSeciliAlan] = useState<string | null>(null);
  const [qGirdi, setQGirdi] = useState('');
  const [q, setQ] = useState('');
  const [yalnizOkunmamis, setYalnizOkunmamis] = useState(false);
  const [yalnizEkli, setYalnizEkli] = useState(false);
  const [yalnizYildizli, setYalnizYildizli] = useState(false);
  const [yalnizVip, setYalnizVip] = useState(false);
  const [gunFiltre, setGunFiltre] = useState<number | null>(null);
  const [temizlikAcik, setTemizlikAcik] = useState(false);
  const [takvimAcik, setTakvimAcik] = useState(false);
  const [takvimSayisi, setTakvimSayisi] = useState(0);
  const [faturaAcik, setFaturaAcik] = useState(false);
  const [triageAcik, setTriageAcik] = useState(false);
  const [taslaklarAcik, setTaslaklarAcik] = useState(false);
  const [taslaklar, setTaslaklar] = useState<TaslakKayit[]>(() => taslaklariOku());
  const [dnd, setDnd] = useState<{ bitis: string; yalnizVip: boolean } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem('ysnposta-dnd');
      if (!raw) return null;
      const p = JSON.parse(raw) as { bitis?: string; yalnizVip?: boolean };
      if (p.bitis && Date.parse(p.bitis) > Date.now()) {
        return { bitis: p.bitis, yalnizVip: Boolean(p.yalnizVip) };
      }
      return null;
    } catch {
      return null;
    }
  });
  const [kurallarAcik, setKurallarAcik] = useState(false);
  const [bildirimAyarlariAcik, setBildirimAyarlariAcik] = useState(false);
  const [otomatikYanitAcik, setOtomatikYanitAcik] = useState(false);
  const [koyuMod, setKoyuMod] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('ysnposta-koyu') === '1';
    } catch {
      return false;
    }
  });
  const [ozetGizli, setOzetGizli] = useState(false);
  const [rehberAcik, setRehberAcik] = useState(false);
  const [rehberKisiler, setRehberKisiler] = useState<RehberKisi[]>([]);
  const [rehberOneriler, setRehberOneriler] = useState<RehberOneri[]>([]);
  const [eklerAcik, setEklerAcik] = useState(false);
  const [cevapBekleyenAcik, setCevapBekleyenAcik] = useState(false);
  const [cevapBekleyenSayisi, setCevapBekleyenSayisi] = useState(0);
  const [gorevlerAcik, setGorevlerAcik] = useState(false);
  const [gorevler, setGorevler] = useState<PostaGorev[]>([]);
  const [komutAcik, setKomutAcik] = useState(false);
  const [kenarGizli, setKenarGizli] = useState(false);
  const [gecmis, setGecmis] = useState<Array<{ klasor: PostaKlasor; kategori: PostaKategoriFiltre; hesapId: number | null }>>([
    { klasor: 'gelen', kategori: 'ONEMLI', hesapId: null },
  ]);
  const [gecmisIdx, setGecmisIdx] = useState(0);
  const [bekleyenGonderim, setBekleyenGonderim] = useState<{
    id: number;
    form: FormData;
    kime: string;
    konu: string;
    paket: YazmaPaketi;
    kalan: number;
  } | null>(null);
  const [ucustaki, setUcustaki] = useState(0);
  const [acilmayiBekleyen, setAcilmayiBekleyen] = useState<{ paket: YazmaPaketi; neden: string }[]>([]);
  const [zamanliAcik, setZamanliAcik] = useState(false);
  const [zamanlilar, setZamanlilar] = useState<ZamanliGonderim[]>([]);
  const [seciliId, setSeciliId] = useState<number | null>(null);
  const [secimler, setSecimler] = useState<Set<number>>(() => new Set());
  const [yazma, setYazma] = useState<{ no: number; b: YazmaBaslangic; taslakId?: string | null; ekler?: File[] } | null>(null);
  const [yazmaKucuk, setYazmaKucuk] = useState(false);
  const [yonet, setYonet] = useState<{ no: number; ilkForm: boolean } | null>(null);
  const [cekmece, setCekmece] = useState(false);
  const [duyuru, setDuyuru] = useState<Duyuru | null>(null);
  const [senkron, setSenkron] = useState(false);
  const aramaRef = useRef<HTMLInputElement>(null);
  const { onayla, pencere: onayPenceresi } = useOnay();

  const duyur = useCallback((mesaj: string, ton: Duyuru['ton'] = 'tamam') => setDuyuru({ no: Date.now(), mesaj, ton }), []);
  const duyuruKapat = useCallback(() => setDuyuru(null), []);

  /** 401 → girişe, 403 → "yalnız Süper Admin" ekranı. true: ele alındı. */
  const yetkiHatasi = useCallback((e: unknown) => {
    if (!(e instanceof PostaApiHatasi)) return false;
    if (e.durum === 401) {
      window.location.replace(GIRIS);
      return true;
    }
    if (e.durum === 403) {
      setDurum('yetkisiz');
      return true;
    }
    return false;
  }, []);

  const hesaplariYukle = useCallback(async () => {
    try {
      const y = await postaApi.hesaplar();
      setHv(y);
      setHesapHata(null);
    } catch (e) {
      if (!yetkiHatasi(e)) setHesapHata(e instanceof Error ? e.message : 'Hesaplar yüklenemedi.');
    }
  }, [yetkiHatasi]);

  useEffect(() => {
    const t = window.setTimeout(() => void hesaplariYukle(), 0);
    return () => window.clearTimeout(t);
  }, [hesaplariYukle]);

  // Arama 350 ms gecikmeli
  useEffect(() => {
    const t = window.setTimeout(() => setQ(qGirdi), 350);
    return () => window.clearTimeout(t);
  }, [qGirdi]);

  const hesaplar = useMemo(() => hv?.hesaplar ?? [], [hv]);
  const alanHesapIdler = useMemo(() => {
    if (!seciliAlan) return null;
    const list = hesaplar.filter((h) => epostaAlani(h.email) === seciliAlan).map((h) => h.id);
    return list.length ? list : null;
  }, [hesaplar, seciliAlan]);
  const etkin = durum === 'hazir' && !!hv && hesaplar.length > 0;
  const liste = usePostaListe(
    etkin,
    {
      klasor,
      hesapId,
      hesapIdler: hesapId ? null : alanHesapIdler,
      kategori,
      q,
      okunmamis: yalnizOkunmamis,
      ekli: yalnizEkli,
      yildizli: yalnizYildizli,
      vip: yalnizVip,
      gun: gunFiltre,
    },
    yetkiHatasi,
  );
  const detay = useIletiDetay(seciliId, yetkiHatasi);
  const koyuModDegistir = useCallback(() => {
    setKoyuMod((v) => {
      const yeni = !v;
      try {
        window.localStorage.setItem('ysnposta-koyu', yeni ? '1' : '0');
      } catch { /* sessiz */ }
      return yeni;
    });
  }, []);

  const hesapBul = useCallback((id: number) => hesaplar.find((h) => h.id === id), [hesaplar]);
  const hesapOkunmamis = (h: PostaHesap) => liste.sayaclar?.hesap[h.id] ?? h.okunmamis;
  const gelenOkunmamis = liste.sayaclar?.gelenOkunmamis ?? hesaplar.reduce((t, h) => t + h.okunmamis, 0);
  // Mobil uygulama ikonu sayacı (App Badge): yalnızca Önemli okunmamış mailleri sayar; okununca 0 olup sıfırlanır.
  const onemliOkunmamis = liste.sayaclar?.kategoriler?.ONEMLI?.okunmamis ?? 0;

  // PWA Service Worker kaydı + mobil/masaüstü uygulama ikonu sayacı (App Badge) senkronu
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/posta-sw.js', { scope: '/posta' }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as Navigator & {
      setAppBadge?: (count?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    if (typeof nav.setAppBadge === 'function') {
      const p = onemliOkunmamis > 0 ? nav.setAppBadge(onemliOkunmamis) : nav.clearAppBadge?.();
      p?.catch(() => undefined);
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration('/posta')
        .then((reg) => reg?.active?.postMessage({ type: 'SET_BADGE', count: onemliOkunmamis }))
        .catch(() => undefined);
    }
  }, [onemliOkunmamis]);

  // ── Seçim ve telefon geçmişi (geri tuşu iletiden listeye döner) ──
  const gecmisteIleti = useRef(false);
  useEffect(() => {
    const geriGeldi = () => {
      if (gecmisteIleti.current) {
        gecmisteIleti.current = false;
        setSeciliId(null);
      }
    };
    window.addEventListener('popstate', geriGeldi);
    return () => window.removeEventListener('popstate', geriGeldi);
  }, []);

  const kapatIleti = useCallback(() => {
    if (gecmisteIleti.current) history.back();
    else setSeciliId(null);
  }, []);

  const okunduIsaretle = useCallback(
    (iletiler: IletiOzet[], okundu: boolean) => {
      const degisen = iletiler.filter((i) => i.okundu !== okundu);
      if (!degisen.length) return;
      liste.guncelle(degisen.map((i) => i.id), { okundu });
      if (klasor === 'gelen' || klasor === 'yildizli')
        liste.sayacDegistir(degisen.filter((i) => i.gelen).map((i) => ({ hesapId: i.hesapId, fark: okundu ? -1 : 1 })));
    },
    [liste, klasor],
  );

  const ac = useCallback(
    (id: number) => {
      if (!genisEkran() && !gecmisteIleti.current) {
        history.pushState({ postaIleti: true }, '');
        gecmisteIleti.current = true;
      }
      setSeciliId(id);
      const ozet = liste.iletiler.find((i) => i.id === id);
      if (ozet && !ozet.okundu) {
        okunduIsaretle([ozet], true);
        detay.yama(id, { okundu: true });
        postaApi
          .islem({ idler: [id], islem: 'okundu' })
          .then(() => void liste.yenile())
          .catch((e) => {
            if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Okundu işaretlenemedi.', 'hata');
          });
      }
    },
    [liste, okunduIsaretle, detay, yetkiHatasi, duyur],
  );

  const islem = useCallback(
    async (is: IletiIslem, idler: number[], hedefKategori?: PostaKategori) => {
      if (!idler.length) return;
      if (is === 'kalici-sil') {
        const evet = await onayla({
          baslik: idler.length > 1 ? `${idler.length} ileti kalıcı silinsin mi?` : 'İleti kalıcı silinsin mi?',
          metin: 'İleti buradan geri alınamaz biçimde silinir ve posta sunucusundaki (Gmail vb.) gelen kutusundan da kaldırılır. Gmail iletiyi kendi Çöp Kutusu’nda 30 gün daha tutar.',
          evet: 'Kalıcı sil',
          tehlikeli: true,
        });
        if (!evet) return;
      }
      const ozetler = liste.iletiler.filter((i) => idler.includes(i.id));
      const kaldir =
        ['arsivle', 'arsivden-cikar', 'cope-at', 'geri-al', 'kalici-sil'].includes(is) ||
        (is === 'yildiz-kaldir' && klasor === 'yildizli');
      if (is === 'okundu' || is === 'okunmadi') okunduIsaretle(ozetler, is === 'okundu');
      if (is === 'yildiz' || is === 'yildiz-kaldir') liste.guncelle(idler, { yildizli: is === 'yildiz' });
      if (is === 'kategori' && hedefKategori) {
        liste.guncelle(idler, { kategori: hedefKategori, kategoriKaynak: 'ELLE' });
      }
      if (seciliId !== null && idler.includes(seciliId)) {
        if (is === 'okundu' || is === 'okunmadi') detay.yama(seciliId, { okundu: is === 'okundu' });
        if (is === 'yildiz' || is === 'yildiz-kaldir') detay.yama(seciliId, { yildizli: is === 'yildiz' });
        if (is === 'kategori' && hedefKategori) detay.yama(seciliId, { kategori: hedefKategori, kategoriKaynak: 'ELLE' });
        if (kaldir) {
          // Masaüstünde sıradaki ileti açılır, telefonda listeye dönülür
          const sira = liste.iletiler.findIndex((i) => i.id === seciliId);
          const sonraki = liste.iletiler.slice(sira + 1).find((i) => !idler.includes(i.id)) ?? liste.iletiler.slice(0, sira).reverse().find((i) => !idler.includes(i.id));
          if (genisEkran() && sonraki) ac(sonraki.id);
          else kapatIleti();
        }
      }
      if (kaldir || is === 'kategori') {
        if (kaldir) liste.cikar(idler);
        setSecimler(new Set());
      }
      try {
        await postaApi.islem({ idler, islem: is, ...(hedefKategori ? { kategori: hedefKategori } : {}) });
        if (is === 'kategori' && hedefKategori) {
          duyur(`${idler.length} ileti "${KATEGORI_HARITA[hedefKategori]?.ad ?? hedefKategori}" kategorisine taşındı.`);
        } else if (kaldir) {
          duyur(idler.length > 1 ? `${idler.length} ileti taşındı.` : is === 'kalici-sil' ? 'İleti kalıcı silindi.' : 'İleti taşındı.');
        }
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'İşlem yapılamadı.', 'hata');
      }
      void liste.yenile();
    },
    [onayla, liste, klasor, okunduIsaretle, seciliId, detay, kapatIleti, ac, duyur, yetkiHatasi],
  );

  const postalariAl = useCallback(async () => {
    if (senkron) return;
    setSenkron(true);
    try {
      const y = await postaApi.senkron(hesapId ?? undefined);
      const hatalar = y.sonuc.filter((s) => s.error);
      const alinan = y.sonuc.reduce((t, s) => t + (s.alinan || 0), 0);
      if (hatalar.length) duyur(hatalar.map((s) => `${hesapBul(s.hesapId)?.etiket ?? `#${s.hesapId}`}: ${s.error}`).join(' · '), 'hata');
      else duyur(alinan ? `${alinan} yeni ileti alındı.` : 'Yeni ileti yok.');
    } catch (e) {
      if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Postalar alınamadı.', 'hata');
    } finally {
      setSenkron(false);
      void hesaplariYukle();
      void liste.yenile();
    }
  }, [senkron, hesapId, hesapBul, duyur, yetkiHatasi, hesaplariYukle, liste]);

  const yaz = useCallback(
    async (tur: YazmaTuru) => {
      if (!hesaplar.length) return;
      if (tur !== 'yeni' && !detay.ileti) return;
      if (yazma && !(await onayla({ baslik: 'Açık taslak var', metin: 'Yeni ileti açılırsa şu anki taslak silinir.', evet: 'Taslağı sil, yenisini aç', tehlikeli: true }))) {
        setYazmaKucuk(false);
        return;
      }
      setYazma({ no: Date.now(), b: yazmaHazirla(tur, tur === 'yeni' ? null : detay.ileti, hesaplar, hesapId) });
      setYazmaKucuk(false);
    },
    [hesaplar, detay.ileti, yazma, onayla, hesapId],
  );

  const zamanlilariYukle = useCallback(async () => {
    try {
      const y = await postaApi.zamanlilar();
      setZamanlilar(y.zamanlilar);
    } catch { /* sessiz */ }
  }, []);

  const rehberiYukle = useCallback(async () => {
    try {
      const y = await postaApi.rehber();
      setRehberKisiler(y.kisiler);
      setRehberOneriler(y.oneriler);
    } catch { /* sessiz */ }
  }, []);

  const cevapBekleyenSayisiniYukle = useCallback(async () => {
    try {
      const y = await postaApi.cevapBekleyenler(2);
      setCevapBekleyenSayisi(y.ogeler.length);
    } catch { /* sessiz */ }
  }, []);

  const gorevleriYukle = useCallback(async () => {
    try {
      const y = await postaApi.gorevler();
      setGorevler(y.gorevler);
    } catch { /* sessiz */ }
  }, []);

  useEffect(() => {
    if (!etkin) return;
    const t = window.setTimeout(() => {
      void zamanlilariYukle();
      void rehberiYukle();
      void cevapBekleyenSayisiniYukle();
      void gorevleriYukle();
    }, 200);
    const itv = window.setInterval(() => {
      if (document.visibilityState === 'visible') void zamanlilariYukle();
    }, 60_000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(itv);
    };
  }, [etkin, zamanlilariYukle, rehberiYukle, cevapBekleyenSayisiniYukle, gorevleriYukle]);

  // Global Ctrl+K / Cmd+K hızlı komut paleti kısayolu
  useEffect(() => {
    if (!etkin) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKomutAcik((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [etkin]);

  const vipAdresler = useMemo(
    () => new Set(rehberKisiler.filter((k) => k.vip).map((k) => k.email.toLowerCase())),
    [rehberKisiler],
  );
  const vipOkunmamisSayisi = useMemo(
    () => liste.iletiler.filter((i) => i.gelen && !i.okundu && vipAdresler.has(i.kimdenAdres.toLowerCase())).length,
    [liste.iletiler, vipAdresler],
  );
  const hatirlatmaSayisi = useMemo(
    () => liste.iletiler.filter((i) => Boolean(i.hatirlatmaZamani)).length,
    [liste.iletiler],
  );
  const rehberHarita = useMemo(
    () => new Map(rehberKisiler.map((k) => [k.email.toLowerCase(), k])),
    [rehberKisiler],
  );

  const rehbereHizliEkle = useCallback(
    async (ad: string, email: string, site: string | null) => {
      try {
        const y = await postaApi.rehberEkle({ ad, email, grup: 'Müşteri', site });
        setRehberKisiler(y.kisiler);
        setRehberOneriler(y.oneriler);
        duyur(`${y.kisi.ad} rehbere eklendi.`);
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Rehbere eklenemedi.', 'hata');
      }
    },
    [duyur, yetkiHatasi],
  );

  const kisiyeYaz = useCallback(
    (email: string) => {
      if (!hesaplar.length) return;
      const b = yazmaHazirla('yeni', null, hesaplar, hesapId);
      setYazma({ no: Date.now(), b: { ...b, kime: email } });
      setYazmaKucuk(false);
    },
    [hesaplar, hesapId],
  );

  const kisiYazismalari = useCallback(
    (email: string) => {
      setKlasor('gelen');
      setKategori('TUMU');
      setHesapId(null);
      setQGirdi(email);
      setQ(email);
      if (seciliId !== null) kapatIleti();
    },
    [seciliId, kapatIleti],
  );

  const bekleyenZamanliSayisi = useMemo(() => zamanlilar.filter((z) => z.durum === 'BEKLIYOR').length, [zamanlilar]);

  const aiYanitAc = useCallback(
    (aiMetin: string) => {
      if (!detay.ileti || !hesaplar.length) return;
      const b = yazmaHazirla('yanit', detay.ileti, hesaplar, hesapId);
      setYazma({ no: Date.now(), b: { ...b, metin: `${aiMetin}${b.metin}` } });
      setYazmaKucuk(false);
    },
    [detay.ileti, hesaplar, hesapId],
  );

  const hatirlat = useCallback(
    async (zamanIso: string | null) => {
      if (seciliId === null) return;
      detay.yama(seciliId, { hatirlatmaZamani: zamanIso });
      liste.guncelle([seciliId], { hatirlatmaZamani: zamanIso });
      try {
        await postaApi.islem({ idler: [seciliId], islem: 'hatirlat', hatirlatmaZamani: zamanIso });
        duyur(zamanIso ? 'Takip hatırlatıcısı ayarlandı.' : 'Hatırlatma kaldırıldı.');
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Hatırlatma kaydedilemedi.', 'hata');
      }
    },
    [seciliId, detay, liste, duyur, yetkiHatasi],
  );

  const engelle = useCallback(
    async (kimdenAdres: string) => {
      const evet = await onayla({
        baslik: 'Göndericiyi engelle (Gereksiz)',
        metin: `${kimdenAdres} adresinden gelen tüm iletiler otomatik olarak "Gereksiz" kategorisine taşınacak.`,
        evet: 'Gereksiz kuralı ekle',
        tehlikeli: true,
      });
      if (!evet) return;
      try {
        const y = await postaApi.kuralEkle(kimdenAdres, 'GEREKSIZ');
        duyur(`${y.kural.gonderen} için Gereksiz kuralı eklendi (${y.uygulanan} ileti taşındı).`);
        void liste.yenile();
        if (seciliId !== null) detay.yeniden();
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Kural eklenemedi.', 'hata');
      }
    },
    [onayla, duyur, liste, seciliId, detay, yetkiHatasi],
  );

  const gonderildi = useCallback(
    (y: GonderYaniti) => {
      if (y.durum === 'SIMULATED') duyur('İleti GÖNDERİLMEDİ: gerçek gönderim bu ortamda kapalı. Gönderilenler’e yalnız kayıt olarak eklendi.', 'uyari');
      else duyur('İleti gönderildi.');
      if (klasor === 'gonderilen') void liste.yenile();
      void cevapBekleyenSayisiniYukle();
    },
    [duyur, klasor, liste, cevapBekleyenSayisiniYukle],
  );

  // Yazma penceresi açık mı: geri açılan ileti, o sırada yazılanın yerine geçmesin
  const yazmaAcikRef = useRef(false);
  useEffect(() => {
    yazmaAcikRef.current = yazma !== null;
  }, [yazma]);

  /** Geri alınan / gönderilemeyen iletiyi ekleri ve ayarlarıyla açar; başka ileti yazılıyorsa bekletir. */
  const paketiAc = useCallback((paket: YazmaPaketi, neden: string) => {
    if (yazmaAcikRef.current) {
      setAcilmayiBekleyen((l) => [...l, { paket, neden }]);
      return false;
    }
    yazmaAcikRef.current = true;
    setYazma({ no: Date.now(), b: paket.b, ekler: paket.ekler, taslakId: paket.taslakId });
    setYazmaKucuk(false);
    return true;
  }, []);

  const hemenGonder = useCallback(
    (g: { form: FormData; paket: YazmaPaketi }) => {
      setUcustaki((n) => n + 1);
      postaApi
        .gonder(g.form)
        .then((y) => {
          taslakSil(g.paket.taslakId);
          setTaslaklar(taslaklariOku());
          gonderildi(y);
        })
        .catch((err) => {
          const hata = err instanceof Error ? err.message : 'Gönderilemedi.';
          const acildi = paketiAc(g.paket, 'Gönderilemedi');
          duyur(`${hata} ${acildi ? 'İleti yeniden açıldı.' : 'İleti bekletiliyor; “Yeniden aç” ile dönebilirsiniz.'}`, 'hata');
        })
        .finally(() => setUcustaki((n) => n - 1));
    },
    [gonderildi, paketiAc, duyur],
  );

  // 8 saniyelik Geri Al (Undo Send) geri sayımı
  useEffect(() => {
    if (!bekleyenGonderim) return;
    const aktif = bekleyenGonderim;
    const t = window.setTimeout(() => {
      if (aktif.kalan <= 1) {
        setBekleyenGonderim(null);
        hemenGonder(aktif);
      } else {
        setBekleyenGonderim((cur) => (cur && cur.id === aktif.id ? { ...cur, kalan: cur.kalan - 1 } : cur));
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [bekleyenGonderim, hemenGonder]);

  // Gönderim bitmeden sayfadan çıkılırsa tarayıcı uyarır (yazılanlar taslaklarda da durur)
  const gonderimSuruyor = bekleyenGonderim !== null || ucustaki > 0 || acilmayiBekleyen.length > 0;
  useEffect(() => {
    if (!gonderimSuruyor) return;
    const uyar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', uyar);
    return () => window.removeEventListener('beforeunload', uyar);
  }, [gonderimSuruyor]);

  const gecikmeliGonderBaslat = useCallback(
    (form: FormData, ozet: { kime: string; konu: string; paket: YazmaPaketi }) => {
      // Önceki bekleyen varsa hemen gönderilir; hatası gizlenmez
      if (bekleyenGonderim) hemenGonder(bekleyenGonderim);
      setYazma(null);
      setBekleyenGonderim({ id: Date.now(), form, ...ozet, kalan: 8 });
    },
    [bekleyenGonderim, hemenGonder],
  );

  const gonderimiGeriAl = useCallback(() => {
    if (!bekleyenGonderim) return;
    const { paket } = bekleyenGonderim;
    setBekleyenGonderim(null);
    duyur(paketiAc(paket, 'Gönderimi iptal edildi') ? 'Gönderim iptal edildi, ileti yeniden açıldı.' : 'Gönderim iptal edildi; ileti bekletiliyor.');
  }, [bekleyenGonderim, paketiAc, duyur]);

  const bekleyeniAc = () => {
    const [ilk, ...kalan] = acilmayiBekleyen;
    if (!ilk) return;
    if (yazma) {
      duyur('Önce açık olan iletiyi gönderin ya da kapatın.', 'uyari');
      return;
    }
    setAcilmayiBekleyen(kalan);
    paketiAc(ilk.paket, ilk.neden);
  };

  const takipYaz = useCallback(
    (oge: CevapBekleyenOge) => {
      if (!hesaplar.length) return;
      const b = yazmaHazirla('yeni', null, hesaplar, oge.hesapId);
      const konuBaslik = /^re:/i.test(oge.konu) ? oge.konu : `Re: ${oge.konu || 'Önceki iletimiz'}`;
      setYazma({
        no: Date.now(),
        b: {
          ...b,
          hesapId: oge.hesapId,
          kime: oge.kime,
          konu: konuBaslik,
          metin: `Merhaba,\n\n${oge.gecenGun} gün önce paylaştığımız "${oge.konu || 'konu'}" hakkında kısa bir hatırlatma yapmak istedim. İnceleme fırsatınız oldu mu veya destek olabileceğimiz bir konu var mı?\n\nİyi çalışmalar dileriz.`,
        },
      });
      setYazmaKucuk(false);
    },
    [hesaplar],
  );

  const ozelNotKaydet = useCallback(
    async (not: string | null) => {
      if (seciliId === null) return;
      try {
        const y = await postaApi.ozelNotKaydet(seciliId, not);
        detay.yama(seciliId, { ozelNot: y.ozelNot });
        duyur(y.ozelNot ? 'Özel not kaydedildi.' : 'Özel not silindi.');
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Not kaydedilemedi.', 'hata');
      }
    },
    [seciliId, detay, duyur, yetkiHatasi],
  );

  const crmAktar = useCallback(async () => {
    if (seciliId === null) return;
    try {
      await postaApi.crmAktar(seciliId);
      duyur('İleti YSNSOFT CRM (Müşteri Talepleri) listesine aktarıldı.');
    } catch (e) {
      if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'CRM’e aktarılamadı.', 'hata');
    }
  }, [seciliId, duyur, yetkiHatasi]);

  const gorevOlustur = useCallback(
    async (baslik: string, oncelik: 'YUKSEK' | 'NORMAL' = 'NORMAL', sonTarih: string | null = null) => {
      try {
        const y = await postaApi.gorevEkle({
          baslik,
          iletiId: detay.ileti?.id ?? null,
          hesapId: detay.ileti?.hesapId ?? null,
          oncelik,
          sonTarih,
        });
        setGorevler(y.gorevler);
        duyur(`Görev eklendi: "${y.gorev.baslik}"`);
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Görev eklenemedi.', 'hata');
      }
    },
    [detay.ileti, duyur, yetkiHatasi],
  );

  const aiAnalizGuncellendi = useCallback(
    (iletiId: number, analiz: IletiAiAnaliz) => {
      detay.yama(iletiId, { aiAnaliz: analiz });
    },
    [detay],
  );

  const taramaTaslaklaAc = useCallback(
    async (iletiId: number, taslak: string) => {
      try {
        const y = await postaApi.ileti(iletiId, false);
        const b = yazmaHazirla('yanit', y.ileti, hesaplar, y.ileti.hesapId);
        setYazma({ no: Date.now(), b: { ...b, metin: `${taslak}${b.metin}` } });
        setYazmaKucuk(false);
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Taslak açılamadı.', 'hata');
      }
    },
    [hesaplar, duyur, yetkiHatasi],
  );

  const dndAktif = Boolean(dnd);

  useEffect(() => {
    if (!dnd) return;
    const kalan = Date.parse(dnd.bitis) - Date.now();
    if (kalan <= 0) {
      const t = window.setTimeout(() => setDnd(null), 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setDnd(null), Math.min(kalan, 2_147_000_000));
    return () => window.clearTimeout(t);
  }, [dnd]);

  const dndAyarla = useCallback(
    (saat: number | null, yalnizVip = true) => {
      if (!saat) {
        setDnd(null);
        try { window.localStorage.removeItem('ysnposta-dnd'); } catch { /* sessiz */ }
        duyur('Odak / Sessiz Mod kapatıldı.');
        return;
      }
      const bitis = new Date(Date.now() + saat * 3_600_000).toISOString();
      const yeni = { bitis, yalnizVip };
      setDnd(yeni);
      try { window.localStorage.setItem('ysnposta-dnd', JSON.stringify(yeni)); } catch { /* sessiz */ }
      duyur(`Sessiz Mod ${saat} saat açıldı${yalnizVip ? ' (VIP hariç)' : ''}.`);
    },
    [duyur],
  );

  const taslaklariTazele = useCallback(() => setTaslaklar(taslaklariOku()), []);

  const takvimdenMailHazirla = useCallback(
    (ev: TakvimEtkinlikKayit, mod: 'davet' | 'takip') => {
      const varsayilanHesap =
        (ev.hesapId && hesaplar.find((h) => h.id === ev.hesapId)?.id) ??
        hesaplar.find((h) => h.varsayilan && h.aktif)?.id ??
        hesaplar.find((h) => h.aktif)?.id ??
        hesaplar[0]?.id ??
        null;
      const gonderenHesap = hesaplar.find((h) => h.id === varsayilanHesap);
      const bas = new Date(ev.baslangic);
      const bit = new Date(ev.bitis);
      const sure = Math.max(5, Math.round((bit.getTime() - bas.getTime()) / 60_000));
      const tarihMetin = bas.toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'short' });

      if (mod === 'takip') {
        setYazma({
          no: Date.now(),
          b: {
            tur: 'yeni',
            hesapId: varsayilanHesap,
            kime: ev.katilimcilar ?? '',
            cc: '',
            konu: `Toplantı Özeti & Sonraki Adımlar: ${ev.baslik}`,
            metin: `Merhaba,\n\n${tarihMetin} tarihinde gerçekleştirdiğimiz "${ev.baslik}" görüşmesi için teşekkür ederim.\n\nGörüşme özeti ve sonraki adımlar:\n• \n• \n\nHerhangi bir ek sorunuz olursa memnuniyetle yanıtlarım.\n\nİyi çalışmalar dilerim.`,
            kaynakId: null,
            kaynakEkSayisi: 0,
          },
        });
        setYazmaKucuk(false);
        return;
      }

      const ics = icsDosyasiUret({
        baslik: ev.baslik,
        baslangicIso: ev.baslangic,
        bitisIso: ev.bitis,
        konum: ev.konum ?? undefined,
        aciklama: ev.aciklama ?? undefined,
        duzenleyen: gonderenHesap?.email,
      });
      setYazma({
        no: Date.now(),
        ekler: [ics],
        b: {
          tur: 'yeni',
          hesapId: varsayilanHesap,
          kime: ev.katilimcilar ?? '',
          cc: '',
          konu: `Toplantı Daveti: ${ev.baslik}`,
          metin: `Merhaba,\n\nAşağıdaki detaylarla toplantımıza davetlisiniz:\n\n📅 ${ev.baslik}\n• Tarih: ${tarihMetin} (${sure} dk)${ev.konum ? `\n• Bağlantı / Konum: ${ev.konum}` : ''}\n• Takvim daveti (.ics) eke eklenmiştir; tek tıkla takviminize ekleyebilirsiniz.\n\nGörüşmek üzere.`,
          kaynakId: null,
          kaynakEkSayisi: 0,
        },
      });
      setYazmaKucuk(false);
    },
    [hesaplar],
  );

  const iletidenTakvimeEkle = useCallback(
    async (o: { baslik: string; konum?: string; iletiId: number; hesapId: number }) => {
      try {
        const yarin = new Date();
        yarin.setDate(yarin.getDate() + 1);
        yarin.setHours(10, 0, 0, 0);
        const bit = new Date(yarin.getTime() + 45 * 60_000);
        const y = await postaApi.takvimEkle({
          baslik: o.baslik,
          baslangic: yarin.toISOString(),
          bitis: bit.toISOString(),
          konum: o.konum ?? null,
          iletiId: o.iletiId,
          hesapId: o.hesapId,
        });
        setTakvimSayisi(y.etkinlikler.length);
        duyur('Toplantı takvime eklendi (Yarın 10:00 — Takvimden düzenleyebilirsiniz).');
      } catch (e) {
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Takvime eklenemedi.', 'hata');
      }
    },
    [duyur, yetkiHatasi],
  );

  const acikGorevSayisi = useMemo(() => gorevler.filter((g) => !g.tamamlandi).length, [gorevler]);

  const zamanlandi = (zamanIso: string) => {
    setYazma(null);
    duyur(`İleti ${new Date(zamanIso).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })} için zamanlandı.`);
    void zamanlilariYukle();
  };

  const hesapSirala = useCallback(
    async (idler: number[]) => {
      const onceki = hv;
      // Anlık (optimistik) sıra güncellemesi
      setHv((cur) => {
        if (!cur) return cur;
        const harita = new Map(cur.hesaplar.map((h) => [h.id, h]));
        const sirali = idler.map((id) => harita.get(id)).filter((x): x is PostaHesap => Boolean(x));
        for (const h of cur.hesaplar) if (!idler.includes(h.id)) sirali.push(h);
        return { ...cur, hesaplar: sirali };
      });
      try {
        const y = await postaApi.hesapSirala(idler);
        setHv((cur) => (cur ? { ...cur, hesaplar: y.hesaplar } : cur));
      } catch (e) {
        if (onceki) setHv(onceki);
        if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Sıralama kaydedilemedi.', 'hata');
      }
    },
    [hv, yetkiHatasi, duyur],
  );

  const gorunumKaydet = useCallback(
    (yeni: { klasor: PostaKlasor; kategori: PostaKategoriFiltre; hesapId: number | null }) => {
      setGecmis((cur) => {
        const kesilmis = cur.slice(0, gecmisIdx + 1);
        const son = kesilmis[kesilmis.length - 1];
        if (son && son.klasor === yeni.klasor && son.kategori === yeni.kategori && son.hesapId === yeni.hesapId) {
          return kesilmis;
        }
        const sonraki = [...kesilmis, yeni].slice(-30);
        setGecmisIdx(sonraki.length - 1);
        return sonraki;
      });
    },
    [gecmisIdx],
  );

  const gecmisGeri = useCallback(() => {
    if (gecmisIdx > 0) {
      const hedef = gecmis[gecmisIdx - 1];
      setGecmisIdx(gecmisIdx - 1);
      setKlasor(hedef.klasor);
      setKategori(hedef.kategori);
      setHesapId(hedef.hesapId);
      setSecimler(new Set());
      if (seciliId !== null) kapatIleti();
    } else {
      window.history.back();
    }
  }, [gecmisIdx, gecmis, seciliId, kapatIleti]);

  const gecmisIleri = useCallback(() => {
    if (gecmisIdx < gecmis.length - 1) {
      const hedef = gecmis[gecmisIdx + 1];
      setGecmisIdx(gecmisIdx + 1);
      setKlasor(hedef.klasor);
      setKategori(hedef.kategori);
      setHesapId(hedef.hesapId);
      setSecimler(new Set());
      if (seciliId !== null) kapatIleti();
    } else {
      window.history.forward();
    }
  }, [gecmisIdx, gecmis, seciliId, kapatIleti]);

  const klasorSec = (k: PostaKlasor) => {
    setKlasor(k);
    gorunumKaydet({ klasor: k, kategori, hesapId });
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };
  const kategoriSec = (k: PostaKategoriFiltre) => {
    setKlasor('gelen');
    setKategori(k);
    gorunumKaydet({ klasor: 'gelen', kategori: k, hesapId });
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };
  const hesapSec = (id: number | null) => {
    setHesapId(id);
    setSeciliAlan(null);
    gorunumKaydet({ klasor, kategori, hesapId: id });
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };
  const alanSec = (alan: string | null) => {
    setHesapId(null);
    setSeciliAlan(alan);
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };

  const tumunuOkunduYap = useCallback(async () => {
    const okunmamisIdler = liste.iletiler.filter((i) => !i.okundu).map((i) => i.id);
    if (!okunmamisIdler.length) return;
    const evet = await onayla({
      baslik: `${okunmamisIdler.length} ileti okundu yapılsın mı?`,
      metin: 'Bu listede görünen okunmamış iletilerin tamamı okundu olarak işaretlenecek.',
      evet: 'Okundu yap',
    });
    if (!evet) return;
    void islem('okundu', okunmamisIdler);
  }, [liste.iletiler, onayla, islem]);

  const seciliSira = seciliId !== null ? liste.iletiler.findIndex((i) => i.id === seciliId) : -1;
  const oncekiIleti = seciliSira > 0 ? liste.iletiler[seciliSira - 1] : null;
  const sonrakiIleti = seciliSira >= 0 && seciliSira < liste.iletiler.length - 1 ? liste.iletiler[seciliSira + 1] : null;
  const konumMetin = seciliSira >= 0 ? `${seciliSira + 1} / ${liste.iletiler.length}` : null;
  const kategoriDegisti = useCallback(
    (sonuc: { kategori: PostaKategori; kategoriKaynak: PostaKategoriKaynak; kural?: { gonderen: string; uygulanan: number } | null }) => {
      if (seciliId !== null) {
        detay.yama(seciliId, { kategori: sonuc.kategori, kategoriKaynak: sonuc.kategoriKaynak });
        liste.guncelle([seciliId], { kategori: sonuc.kategori, kategoriKaynak: sonuc.kategoriKaynak });
      }
      const ad = KATEGORI_HARITA[sonuc.kategori]?.ad ?? sonuc.kategori;
      if (sonuc.kural) {
        duyur(`"${ad}" seçildi · ${sonuc.kural.gonderen} kuralı eklendi (${sonuc.kural.uygulanan} ileti güncellendi).`);
      } else {
        duyur(`Kategori "${ad}" olarak güncellendi.`);
      }
      void liste.yenile();
    },
    [seciliId, detay, liste, duyur],
  );

  useKisayollar({
    etkin: etkin && !(yazma && !yazmaKucuk),
    iletiler: liste.iletiler,
    seciliId,
    ac,
    yaz,
    arsivle: () => seciliId !== null && klasor !== 'arsiv' && klasor !== 'cop' && void islem('arsivle', [seciliId]),
    kapat: () => seciliId !== null && kapatIleti(),
    ara: () => aramaRef.current?.focus(),
  });

  // ── Ekranlar ──
  if (durum === 'yetkisiz') {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <div className="max-w-sm text-center bg-white rounded-3xl border border-black/[0.08] p-8 shadow-sm">
          <Lock className="w-8 h-8 mx-auto text-[#6E6E73]" aria-hidden="true" />
          <h1 className="mt-3 text-[20px] font-semibold">Bu ekran yalnız Süper Admin içindir</h1>
          <p className="mt-2 text-[14px] text-[#515154]">Hesabınızın Posta Merkezi’ne erişim yetkisi yok.</p>
          <a href="/admin" className="apple-pill-btn inline-flex items-center justify-center mt-6 px-5 min-h-11 text-[14px]">Yönetim paneline dön</a>
        </div>
      </main>
    );
  }

  const klasorAd =
    klasor === 'gelen'
      ? kategori === 'TUMU'
        ? 'Gelen (Tümü)'
        : KATEGORI_HARITA[kategori]?.ad ?? 'Gelen'
      : KLASORLER.find((k) => k.id === klasor)?.ad ?? '';
  const alanEtiket = seciliAlan
    ? (() => {
        const kok = seciliAlan.split('.')[0] || seciliAlan;
        const ad = kok.length <= 6 ? kok.toUpperCase() : kok.charAt(0).toUpperCase() + kok.slice(1);
        return `${ad} (${alanHesapIdler?.length ?? 0})`;
      })()
    : null;
  const baslik = `${klasorAd}${hesapId ? ` · ${hesapBul(hesapId)?.etiket ?? ''}` : alanEtiket ? ` · ${alanEtiket}` : ''}`;
  const kenarOlustur = (cekmeceModu: boolean) => (
    <KenarCubugu
      hesaplar={hesaplar}
      klasor={klasor}
      kategori={kategori}
      kategoriSayaclari={liste.sayaclar?.kategoriler}
      hesapId={hesapId}
      seciliAlan={seciliAlan}
      gelenOkunmamis={gelenOkunmamis}
      hesapOkunmamis={hesapOkunmamis}
      senkron={senkron}
      onSenkron={() => void postalariAl()}
      onKlasor={klasorSec}
      onKategori={kategoriSec}
      onKurallar={() => {
        setCekmece(false);
        setKurallarAcik(true);
      }}
      zamanliSayisi={bekleyenZamanliSayisi}
      onZamanlilar={() => {
        setCekmece(false);
        setZamanliAcik(true);
        void zamanlilariYukle();
      }}
      rehberSayisi={rehberKisiler.length}
      onRehber={() => {
        setCekmece(false);
        setRehberAcik(true);
        void rehberiYukle();
      }}
      cevapBekleyenSayisi={cevapBekleyenSayisi}
      onCevapBekleyen={() => {
        setCekmece(false);
        setCevapBekleyenAcik(true);
      }}
      gorevSayisi={acikGorevSayisi}
      onGorevler={() => {
        setCekmece(false);
        setGorevlerAcik(true);
        void gorevleriYukle();
      }}
      onEkler={() => {
        setCekmece(false);
        setEklerAcik(true);
      }}
      onTemizlik={() => {
        setCekmece(false);
        setTemizlikAcik(true);
      }}
      onTakvim={() => {
        setCekmece(false);
        setTakvimAcik(true);
        void zamanlilariYukle();
        void gorevleriYukle();
      }}
      takvimSayisi={takvimSayisi}
      onFaturalar={() => {
        setCekmece(false);
        setFaturaAcik(true);
      }}
      onTriage={() => {
        setCekmece(false);
        setTriageAcik(true);
      }}
      taslakSayisi={taslaklar.length}
      onTaslaklar={() => {
        setCekmece(false);
        taslaklariTazele();
        setTaslaklarAcik(true);
      }}
      dndAktif={dndAktif}
      dndBitis={dnd?.bitis ?? null}
      onDndAyarla={dndAyarla}
      onKomutPaleti={() => {
        setCekmece(false);
        setKomutAcik(true);
      }}
      onHesap={hesapSec}
      onAlanSec={alanSec}
      onYeni={() => {
        setCekmece(false);
        void yaz('yeni');
      }}
      onHesapEkle={() => {
        setCekmece(false);
        setYonet({ no: Date.now(), ilkForm: true });
      }}
      onHesaplariYonet={() => {
        setCekmece(false);
        setYonet({ no: Date.now(), ilkForm: false });
      }}
      onBildirimAyarlari={() => {
        setCekmece(false);
        setBildirimAyarlariAcik(true);
      }}
      onOtomatikYanit={() => {
        setCekmece(false);
        setOtomatikYanitAcik(true);
      }}
      onSirala={(idler) => void hesapSirala(idler)}
      cekmeceModu={cekmeceModu}
    />
  );

  let orta: React.ReactNode;
  if (!hv) {
    orta = <Bekleme hata={hesapHata} yeniden={() => void hesaplariYukle()} />;
  } else if (!hesaplar.length) {
    orta = <Hosgeldin anahtarVar={hv.anahtarVar} ekle={() => setYonet({ no: Date.now(), ilkForm: false })} />;
  } else {
    orta = (
      <>
        <div className={cn('flex-1 lg:flex-none lg:w-[400px] xl:w-[440px] min-w-0 min-h-0 flex-col lg:border-r border-black/[0.08]', seciliId !== null ? 'hidden lg:flex' : 'flex')}>
          <IletiListesi
            baslik={baslik}
            klasor={klasor}
            kategori={kategori}
            kategoriSayaclari={liste.sayaclar?.kategoriler}
            onKategori={kategoriSec}
            onKurallar={() => setKurallarAcik(true)}
            iletiler={liste.iletiler}
            toplam={liste.toplam}
            yukleniyor={liste.yukleniyor}
            dahaYukleniyor={liste.dahaYukleniyor}
            hata={liste.hata}
            hesapBul={hesapBul}
            vipAdresler={vipAdresler}
            birlesik={hesapId === null && (alanHesapIdler ? alanHesapIdler.length > 1 : hesaplar.length > 1)}
            seciliId={seciliId}
            onAc={ac}
            secimler={secimler}
            onSecim={(id, s) => setSecimler((o) => { const n = new Set(o); if (s) n.add(id); else n.delete(id); return n; })}
            onTumunuSec={(s) => setSecimler(s ? new Set(liste.iletiler.map((i) => i.id)) : new Set())}
            onYildiz={(i) => void islem(i.yildizli ? 'yildiz-kaldir' : 'yildiz', [i.id])}
            onTekilIslem={(is, id) => void islem(is, [id])}
            q={qGirdi}
            setQ={setQGirdi}
            yalnizOkunmamis={yalnizOkunmamis}
            setYalnizOkunmamis={setYalnizOkunmamis}
            yalnizEkli={yalnizEkli}
            setYalnizEkli={setYalnizEkli}
            yalnizYildizli={yalnizYildizli}
            setYalnizYildizli={setYalnizYildizli}
            yalnizVip={yalnizVip}
            setYalnizVip={setYalnizVip}
            gunFiltre={gunFiltre}
            setGunFiltre={setGunFiltre}
            onYenile={() => void postalariAl()}
            yenileniyor={senkron}
            onDahaFazla={liste.dahaFazla}
            onToplu={(is, kat) => void islem(is, [...secimler], kat)}
            onTumunuOkundu={() => void tumunuOkunduYap()}
            kenarGizli={kenarGizli}
            onKenarToggle={() => setKenarGizli((v) => !v)}
            onMenu={() => setCekmece(true)}
            aramaRef={aramaRef}
          />
        </div>
        <div className={cn('flex-1 min-w-0 min-h-0 flex-col', seciliId !== null ? 'flex' : 'hidden lg:flex')}>
          <IletiOkuyucu
            ileti={detay.ileti}
            yukleniyor={detay.yukleniyor}
            hata={detay.hata}
            hesap={detay.ileti ? hesapBul(detay.ileti.hesapId) : undefined}
            klasor={klasor}
            secimVar={secimler.size > 0}
            onGeri={kapatIleti}
            onYeniden={detay.yeniden}
            onYaz={(t) => void yaz(t)}
            onAiYanitAc={aiYanitAc}
            onIslem={(is) => seciliId !== null && void islem(is, [seciliId])}
            onHatirlat={(z) => void hatirlat(z)}
            onEngelle={(a) => void engelle(a)}
            onZincirAc={ac}
            onGorseller={detay.gorselleriGoster}
            onKategoriDegisti={kategoriDegisti}
            rehberKisi={detay.ileti ? rehberHarita.get(detay.ileti.kimdenAdres.toLowerCase()) ?? null : null}
            onRehbereEkle={(ad, email, site) => void rehbereHizliEkle(ad, email, site)}
            onRehberAc={() => {
              setRehberAcik(true);
              void rehberiYukle();
            }}
            onNotKaydet={ozelNotKaydet}
            onCrmAktar={crmAktar}
            onGorevOlustur={gorevOlustur}
            onAiAnalizGuncellendi={aiAnalizGuncellendi}
            oncekiVar={Boolean(oncekiIleti)}
            sonrakiVar={Boolean(sonrakiIleti)}
            konumMetin={konumMetin}
            onOnceki={() => oncekiIleti && ac(oncekiIleti.id)}
            onSonraki={() => sonrakiIleti && ac(sonrakiIleti.id)}
            onTakvimeEkle={(o) => void iletidenTakvimeEkle(o)}
            bosOzet={{
              onemliOkunmamis,
              toplamOkunmamis: gelenOkunmamis,
              acikGorev: acikGorevSayisi,
              cevapBekleyen: cevapBekleyenSayisi,
              hesapSayisi: hesaplar.length,
              senkron,
              onYeni: () => void yaz('yeni'),
              onSenkron: () => void postalariAl(),
              onKomutPaleti: () => setKomutAcik(true),
              onOnemliFiltre: () => {
                kategoriSec('ONEMLI');
                setYalnizOkunmamis(true);
              },
              onGorevler: () => {
                setGorevlerAcik(true);
                void gorevleriYukle();
              },
              onCevapBekleyen: () => setCevapBekleyenAcik(true),
              onTriage: () => setTriageAcik(true),
              onTakvim: () => {
                setTakvimAcik(true);
                void zamanlilariYukle();
                void gorevleriYukle();
              },
            }}
          />
        </div>
      </>
    );
  }

  return (
    <div
      className={cn(
        'fixed inset-0 flex flex-col bg-white lg:bg-[#F5F5F7] text-[#1D1D1F] overflow-hidden pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]',
        koyuMod && 'posta-koyu',
      )}
    >
      {hv && !hv.gercekBaglanti && (
        <p className="shrink-0 px-4 py-1.5 text-center text-[12px] font-medium bg-amber-100 text-amber-900">
          Bu ortam gerçek posta kutularına bağlanmıyor: alma ve gönderme yalnız benzetimdir.
        </p>
      )}
      {!ozetGizli && (vipOkunmamisSayisi > 0 || cevapBekleyenSayisi > 0 || hatirlatmaSayisi > 0 || acikGorevSayisi > 0) && (
        <div className="shrink-0 flex items-center gap-2 overflow-x-auto px-3 py-1.5 bg-[#F8FBFF] border-b border-[#0071E3]/15 text-[11.5px]">
          <span className="font-semibold text-[#1D1D1F] shrink-0">Bugün:</span>
          {acikGorevSayisi > 0 && (
            <button
              type="button"
              onClick={() => setGorevlerAcik(true)}
              className="shrink-0 px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-900 font-semibold hover:bg-violet-200 transition-colors"
            >
              ✓ {acikGorevSayisi} açık görev
            </button>
          )}
          {vipOkunmamisSayisi > 0 && (
            <button
              type="button"
              onClick={() => {
                setKlasor('gelen');
                setYalnizOkunmamis(true);
              }}
              className="shrink-0 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold hover:bg-amber-200 transition-colors"
            >
              ★ {vipOkunmamisSayisi} VIP okunmamış
            </button>
          )}
          {cevapBekleyenSayisi > 0 && (
            <button
              type="button"
              onClick={() => setCevapBekleyenAcik(true)}
              className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] font-semibold hover:bg-[#0071E3]/20 transition-colors"
            >
              {cevapBekleyenSayisi} cevap bekleyen
            </button>
          )}
          {hatirlatmaSayisi > 0 && (
            <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold">
              {hatirlatmaSayisi} hatırlatma
            </span>
          )}
          <button
            type="button"
            onClick={() => setOzetGizli(true)}
            aria-label="Günlük özeti gizle"
            className="ml-auto w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      <div className="flex-1 min-h-0 flex">
        {!kenarGizli && (
          <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 flex-col bg-white border-r border-black/[0.08]">
            <div className="px-4 pt-4 pb-3">
              <Marka
                onGeri={gecmisGeri}
                onIleri={gecmisIleri}
                geriEtkin
                ileriEtkin={gecmisIdx < gecmis.length - 1}
                koyuMod={koyuMod}
                onKoyuMod={koyuModDegistir}
              />
            </div>
            <div className="flex-1 min-h-0 flex flex-col">{kenarOlustur(false)}</div>
          </aside>
        )}
        {orta}
      </div>

      {/* Telefon: alt sekme çubuğu + yüzen "yeni ileti" düğmesi (iletiyi okurken gizli) */}
      {hesaplar.length > 0 && seciliId === null && (
        <TelefonCubugu klasor={klasor} gelenOkunmamis={gelenOkunmamis} klasorSec={klasorSec} diger={() => setCekmece(true)} yeni={() => void yaz("yeni")} />
      )}

      <Pencere baslik="Kutular ve hesaplar" acik={cekmece} kapat={() => setCekmece(false)}>
        <div className="mb-4 pb-3 border-b border-black/[0.06]">
          <Marka
            onGeri={gecmisGeri}
            onIleri={gecmisIleri}
            geriEtkin
            ileriEtkin={gecmisIdx < gecmis.length - 1}
            koyuMod={koyuMod}
            onKoyuMod={koyuModDegistir}
          />
        </div>
        {kenarOlustur(true)}
      </Pencere>

      {yazma && (
        <YazmaPaneli
          key={yazma.no}
          baslangic={yazma.b}
          taslakId={yazma.taslakId}
          baslangicEkler={yazma.ekler}
          onTaslakDegisti={taslaklariTazele}
          hesaplar={hesaplar}
          rehber={rehberKisiler}
          kucuk={yazmaKucuk}
          onKucult={() => setYazmaKucuk(true)}
          onAc={() => setYazmaKucuk(false)}
          onKapat={() => setYazma(null)}
          onGonderildi={(y) => {
            setYazma(null);
            gonderildi(y);
          }}
          onGecikmeliGonder={gecikmeliGonderBaslat}
          onZamanlandi={zamanlandi}
        />
      )}

      {yonet && hv && (
        <HesapYoneticisi
          key={yonet.no}
          acik
          kapat={() => setYonet(null)}
          hesaplar={hesaplar}
          anahtarVar={hv.anahtarVar}
          ilkForm={yonet.ilkForm}
          onDegisti={() => {
            void hesaplariYukle();
            void liste.yenile();
          }}
          onSirala={(idler) => void hesapSirala(idler)}
          duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
        />
      )}

      <BildirimAyarlariPenceresi
        acik={bildirimAyarlariAcik}
        kapat={() => setBildirimAyarlariAcik(false)}
        hesaplar={hesaplar}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <OtomatikYanitPenceresi
        acik={otomatikYanitAcik}
        kapat={() => setOtomatikYanitAcik(false)}
        hesaplar={hesaplar}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <RehberPenceresi
        acik={rehberAcik}
        kapat={() => setRehberAcik(false)}
        kisiler={rehberKisiler}
        oneriler={rehberOneriler}
        hesaplar={hesaplar}
        onGuncellendi={(k, o) => {
          setRehberKisiler(k);
          setRehberOneriler(o);
        }}
        onEpostaYaz={kisiyeYaz}
        onYazismalariGor={kisiYazismalari}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <KategoriKurallariPenceresi
        acik={kurallarAcik}
        kapat={() => setKurallarAcik(false)}
        onDegisti={() => {
          void liste.yenile();
          if (seciliId !== null) detay.yeniden();
        }}
      />

      {zamanliAcik && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setZamanliAcik(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Zamanlanmış gönderimler"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg max-h-[85dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-black/[0.06]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0071E3]" />
                <h2 className="text-[16px] font-semibold">Zamanlanmış gönderimler</h2>
              </div>
              <button
                type="button"
                onClick={() => setZamanliAcik(false)}
                aria-label="Kapat"
                className="w-8 h-8 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-3">
              {!zamanlilar.length ? (
                <p className="py-10 text-center text-[13px] text-[#6E6E73]">
                  Henüz zamanlanmış e-posta yok. Yeni ileti yazarken &ldquo;Zamanla&rdquo; düğmesini kullanabilirsiniz.
                </p>
              ) : (
                <ul className="divide-y divide-black/[0.05]">
                  {zamanlilar.map((z) => (
                    <li key={z.id} className="py-3 flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[10px] font-bold',
                              z.durum === 'BEKLIYOR'
                                ? 'bg-amber-100 text-amber-800'
                                : z.durum === 'GONDERILDI'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-700',
                            )}
                          >
                            {z.durum}
                          </span>
                          <span className="text-[11.5px] text-[#6E6E73] tabular-nums">
                            {new Date(z.gonderimZamani).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        </div>
                        <p className="mt-1 text-[13.5px] font-semibold text-[#1D1D1F] truncate">{z.konu || '(konusuz)'}</p>
                        <p className="text-[12px] text-[#6E6E73] truncate">Kime: {z.kime}</p>
                        {z.hata && <p className="mt-0.5 text-[11.5px] text-red-600">{z.hata}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const y = await postaApi.zamanliSil(z.id);
                            setZamanlilar(y.zamanlilar);
                            duyur('Zamanlanmış gönderim kaldırıldı.');
                          } catch (e) {
                            duyur(e instanceof Error ? e.message : 'Silinemedi.', 'hata');
                          }
                        }}
                        aria-label="Kaldır"
                        className="w-8 h-8 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <EklerMerkeziPenceresi
        acik={eklerAcik}
        kapat={() => setEklerAcik(false)}
        hesaplar={hesaplar}
        onIletiAc={ac}
      />

      <CevapBekleyenPenceresi
        acik={cevapBekleyenAcik}
        kapat={() => setCevapBekleyenAcik(false)}
        hesaplar={hesaplar}
        onTakipYaz={takipYaz}
        onIletiAc={ac}
      />

      <GorevlerPenceresi
        acik={gorevlerAcik}
        kapat={() => setGorevlerAcik(false)}
        gorevler={gorevler}
        hesaplar={hesaplar}
        onGuncellendi={setGorevler}
        onIletiAc={ac}
        onTaslaklaAc={(id, taslak) => void taramaTaslaklaAc(id, taslak)}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <TemizlikPenceresi
        acik={temizlikAcik}
        kapat={() => setTemizlikAcik(false)}
        hesapId={hesapId}
        hesapIdler={hesapId ? null : alanHesapIdler}
        kapsamBaslik={hesapId ? hesapBul(hesapId)?.etiket ?? 'Seçili hesap' : alanEtiket ?? 'Tüm hesaplar'}
        onTemizlendi={() => {
          void liste.yenile();
          void hesaplariYukle();
        }}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <TakvimPenceresi
        acik={takvimAcik}
        kapat={() => setTakvimAcik(false)}
        gorevler={gorevler}
        zamanlilar={zamanlilar}
        rehber={rehberKisiler}
        onIletiAc={ac}
        onDavetMaili={takvimdenMailHazirla}
        onGorevOlustur={(baslik, sonTarih) => void gorevOlustur(baslik, 'NORMAL', sonTarih)}
        onEtkinlikDegisti={setTakvimSayisi}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <FaturaPenceresi
        acik={faturaAcik}
        kapat={() => setFaturaAcik(false)}
        onIletiAc={ac}
        duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
      />

      <TriagePenceresi
        acik={triageAcik}
        kapat={() => setTriageAcik(false)}
        iletiler={liste.iletiler}
        hesapBul={hesapBul}
        onIslem={(is, id) => void islem(is, [id])}
        onAc={ac}
        onGorev={(i) => void gorevOlustur(i.konu || `${i.kimdenAd || i.kimdenAdres} yanıtla`, 'NORMAL', null)}
      />

      <Pencere baslik="Otomatik Kaydedilen Taslaklar" acik={taslaklarAcik} kapat={() => setTaslaklarAcik(false)} genislik="sm:max-w-lg">
        {!taslaklar.length ? (
          <p className="py-8 text-center text-[13px] text-[#6E6E73]">Kayıtlı taslak yok.</p>
        ) : (
          <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] overflow-hidden">
            {taslaklar.map((t) => (
              <li key={t.id} className="p-3 bg-white hover:bg-[#FAFAFC] flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setTaslaklarAcik(false);
                    setYazma({
                      no: Date.now(),
                      taslakId: t.id,
                      b: {
                        tur: 'yeni',
                        hesapId: t.hesapId,
                        kime: t.kime,
                        cc: t.cc,
                        bcc: t.bcc,
                        konu: t.konu,
                        metin: t.metin,
                        kaynakId: null,
                        kaynakEkSayisi: 0,
                      },
                    });
                    setYazmaKucuk(false);
                  }}
                  className="flex-1 min-w-0 text-left"
                >
                  <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{t.konu || '(konusuz taslak)'}</p>
                  <p className="text-[12px] text-[#6E6E73] truncate">
                    {t.kime ? `Kime: ${t.kime}` : 'Alıcı girilmemiş'} · {new Date(t.guncelleme).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTaslaklar(taslakSil(t.id));
                    duyur('Taslak silindi.');
                  }}
                  aria-label="Taslağı sil"
                  className="w-8 h-8 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Pencere>

      <KomutPaleti
        acik={komutAcik}
        kapat={() => setKomutAcik(false)}
        hesaplar={hesaplar}
        rehber={rehberKisiler}
        onYeni={() => void yaz('yeni')}
        onSenkron={() => void postalariAl()}
        onHesap={hesapSec}
        onRehber={() => {
          setRehberAcik(true);
          void rehberiYukle();
        }}
        onEkler={() => setEklerAcik(true)}
        onCevapBekleyen={() => setCevapBekleyenAcik(true)}
        onTakvim={() => {
          setTakvimAcik(true);
          void zamanlilariYukle();
          void gorevleriYukle();
        }}
        onFaturalar={() => setFaturaAcik(true)}
        onTriage={() => setTriageAcik(true)}
        onTemizlik={() => setTemizlikAcik(true)}
        onHesapEkle={() => setYonet({ no: Date.now(), ilkForm: true })}
        onBildirimAyarlari={() => setBildirimAyarlariAcik(true)}
        onHesaplariYonet={() => setYonet({ no: Date.now(), ilkForm: false })}
        onKisiyeYaz={kisiyeYaz}
      />

      {/* 8 saniyelik Geri Al (Undo Send) yüzen çubuğu */}
      {bekleyenGonderim && (
        <div
          role="status"
          aria-live="polite"
          className="fixed z-[75] inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-6 flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-3 max-w-lg pl-4 pr-2 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[13px] shadow-[0_14px_40px_rgba(0,0,0,0.35)]">
            <Send className="w-4 h-4 text-[#0A84FF] shrink-0" aria-hidden="true" />
            <span className="truncate">
              Gönderiliyor ({bekleyenGonderim.kalan} sn): <b>{bekleyenGonderim.kime}</b>
            </span>
            <button
              type="button"
              onClick={gonderimiGeriAl}
              className="inline-flex items-center gap-1 shrink-0 h-8 px-3 rounded-full bg-white text-[#1D1D1F] hover:bg-amber-100 text-[12px] font-bold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Geri Al
            </button>
          </div>
        </div>
      )}

      {acilmayiBekleyen.length > 0 && (
        <div role="status" className="fixed z-[74] inset-x-4 top-[calc(4.5rem+env(safe-area-inset-top))] flex justify-center pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-3 max-w-lg pl-4 pr-2 py-2.5 rounded-full bg-amber-50 border border-amber-300 text-amber-950 text-[13px] shadow-lg">
            <span className="truncate">
              {acilmayiBekleyen[0].neden}: <b>{acilmayiBekleyen[0].paket.b.konu || '(konusuz)'}</b>
              {acilmayiBekleyen.length > 1 ? ` (+${acilmayiBekleyen.length - 1})` : ''}
            </span>
            <button type="button" onClick={bekleyeniAc} className="shrink-0 h-8 px-3 rounded-full bg-[#1D1D1F] text-white text-[12px] font-bold">
              Yeniden aç
            </button>
          </div>
        </div>
      )}

      {onayPenceresi}
      <Bildirim duyuru={duyuru} kapat={duyuruKapat} ustte={hesaplar.length > 0 && seciliId === null} />
    </div>
  );
}
