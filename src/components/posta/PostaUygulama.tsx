'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import type { GonderYaniti, HesaplarYaniti, IletiIslem, IletiOzet, PostaHesap, PostaKlasor } from '@/lib/posta/tipler';
import { PostaApiHatasi, postaApi } from '@/lib/posta/istemci';
import KenarCubugu from './KenarCubugu';
import IletiListesi from './IletiListesi';
import IletiOkuyucu from './IletiOkuyucu';
import YazmaPaneli from './YazmaPaneli';
import HesapYoneticisi from './HesapYoneticisi';
import Pencere, { useOnay } from './Pencere';
import { usePostaListe } from './usePostaListe';
import { useIletiDetay } from './useIletiDetay';
import { useKisayollar } from './useKisayollar';
import { cn, KLASORLER, yazmaHazirla, type YazmaBaslangic, type YazmaTuru } from './yardimcilar';
import { Bekleme, Bildirim, Hosgeldin, Marka, TelefonCubugu, type Duyuru } from './Parcalar';

const GIRIS = '/admin/login?sonra=%2Fposta';
const genisEkran = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

export default function PostaUygulama() {
  const [durum, setDurum] = useState<'hazir' | 'yetkisiz'>('hazir');
  const [hv, setHv] = useState<HesaplarYaniti | null>(null);
  const [hesapHata, setHesapHata] = useState<string | null>(null);
  const [klasor, setKlasor] = useState<PostaKlasor>('gelen');
  const [hesapId, setHesapId] = useState<number | null>(null);
  const [qGirdi, setQGirdi] = useState('');
  const [q, setQ] = useState('');
  const [yalnizOkunmamis, setYalnizOkunmamis] = useState(false);
  const [seciliId, setSeciliId] = useState<number | null>(null);
  const [secimler, setSecimler] = useState<Set<number>>(() => new Set());
  const [yazma, setYazma] = useState<{ no: number; b: YazmaBaslangic } | null>(null);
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
  const etkin = durum === 'hazir' && !!hv && hesaplar.length > 0;
  const liste = usePostaListe(etkin, { klasor, hesapId, q, okunmamis: yalnizOkunmamis }, yetkiHatasi);
  const detay = useIletiDetay(seciliId, yetkiHatasi);
  const hesapBul = useCallback((id: number) => hesaplar.find((h) => h.id === id), [hesaplar]);
  const hesapOkunmamis = (h: PostaHesap) => liste.sayaclar?.hesap[h.id] ?? h.okunmamis;
  const gelenOkunmamis = liste.sayaclar?.gelenOkunmamis ?? hesaplar.reduce((t, h) => t + h.okunmamis, 0);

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
        postaApi.islem({ idler: [id], islem: 'okundu' }).catch((e) => {
          if (!yetkiHatasi(e)) duyur(e instanceof Error ? e.message : 'Okundu işaretlenemedi.', 'hata');
        });
      }
    },
    [liste.iletiler, okunduIsaretle, detay, yetkiHatasi, duyur],
  );

  const islem = useCallback(
    async (is: IletiIslem, idler: number[]) => {
      if (!idler.length) return;
      if (is === 'kalici-sil') {
        const evet = await onayla({
          baslik: idler.length > 1 ? `${idler.length} ileti kalıcı silinsin mi?` : 'İleti kalıcı silinsin mi?',
          metin: 'Bu paneldeki kopya geri alınamaz biçimde silinir ve yeniden içe alınmaz. Sunucudaki posta kutusuna dokunulmaz.',
          evet: 'Kalıcı sil',
          tehlikeli: true,
        });
        if (!evet) return;
      }
      const ozetler = liste.iletiler.filter((i) => idler.includes(i.id));
      const kaldir = ['arsivle', 'arsivden-cikar', 'cope-at', 'geri-al', 'kalici-sil'].includes(is) || (is === 'yildiz-kaldir' && klasor === 'yildizli');
      if (is === 'okundu' || is === 'okunmadi') okunduIsaretle(ozetler, is === 'okundu');
      if (is === 'yildiz' || is === 'yildiz-kaldir') liste.guncelle(idler, { yildizli: is === 'yildiz' });
      if (seciliId !== null && idler.includes(seciliId)) {
        if (is === 'okundu' || is === 'okunmadi') detay.yama(seciliId, { okundu: is === 'okundu' });
        if (is === 'yildiz' || is === 'yildiz-kaldir') detay.yama(seciliId, { yildizli: is === 'yildiz' });
        if (kaldir) {
          // Masaüstünde sıradaki ileti açılır, telefonda listeye dönülür
          const sira = liste.iletiler.findIndex((i) => i.id === seciliId);
          const sonraki = liste.iletiler.slice(sira + 1).find((i) => !idler.includes(i.id)) ?? liste.iletiler.slice(0, sira).reverse().find((i) => !idler.includes(i.id));
          if (genisEkran() && sonraki) ac(sonraki.id);
          else kapatIleti();
        }
      }
      if (kaldir) {
        liste.cikar(idler);
        setSecimler(new Set());
      }
      try {
        await postaApi.islem({ idler, islem: is });
        if (kaldir) duyur(idler.length > 1 ? `${idler.length} ileti taşındı.` : is === 'kalici-sil' ? 'İleti kalıcı silindi.' : 'İleti taşındı.');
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

  const gonderildi = (y: GonderYaniti) => {
    setYazma(null);
    if (y.durum === 'SIMULATED') duyur('İleti GÖNDERİLMEDİ: gerçek gönderim bu ortamda kapalı. Gönderilenler’e yalnız kayıt olarak eklendi.', 'uyari');
    else duyur('İleti gönderildi.');
    if (klasor === 'gonderilen') void liste.yenile();
  };

  const klasorSec = (k: PostaKlasor) => {
    setKlasor(k);
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };
  const hesapSec = (id: number | null) => {
    setHesapId(id);
    setSecimler(new Set());
    setCekmece(false);
    if (seciliId !== null) kapatIleti();
  };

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

  const baslik = `${KLASORLER.find((k) => k.id === klasor)?.ad ?? ''}${hesapId ? ` · ${hesapBul(hesapId)?.etiket ?? ''}` : ''}`;
  const kenar = (
    <KenarCubugu
      hesaplar={hesaplar}
      klasor={klasor}
      hesapId={hesapId}
      gelenOkunmamis={gelenOkunmamis}
      hesapOkunmamis={hesapOkunmamis}
      onKlasor={klasorSec}
      onHesap={hesapSec}
      onYeni={() => void yaz('yeni')}
      onHesaplariYonet={() => {
        setCekmece(false);
        setYonet({ no: Date.now(), ilkForm: false });
      }}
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
        <div className={cn('flex-1 lg:flex-none lg:w-[380px] xl:w-[420px] min-w-0 min-h-0 flex-col lg:border-r border-black/[0.08]', seciliId !== null ? 'hidden lg:flex' : 'flex')}>
          <IletiListesi
            baslik={baslik}
            klasor={klasor}
            iletiler={liste.iletiler}
            toplam={liste.toplam}
            yukleniyor={liste.yukleniyor}
            dahaYukleniyor={liste.dahaYukleniyor}
            hata={liste.hata}
            hesapBul={hesapBul}
            birlesik={hesapId === null && hesaplar.length > 1}
            seciliId={seciliId}
            onAc={ac}
            secimler={secimler}
            onSecim={(id, s) => setSecimler((o) => { const n = new Set(o); if (s) n.add(id); else n.delete(id); return n; })}
            onTumunuSec={(s) => setSecimler(s ? new Set(liste.iletiler.map((i) => i.id)) : new Set())}
            onYildiz={(i) => void islem(i.yildizli ? 'yildiz-kaldir' : 'yildiz', [i.id])}
            q={qGirdi}
            setQ={setQGirdi}
            yalnizOkunmamis={yalnizOkunmamis}
            setYalnizOkunmamis={setYalnizOkunmamis}
            onYenile={() => void postalariAl()}
            yenileniyor={senkron}
            onDahaFazla={liste.dahaFazla}
            onToplu={(is) => void islem(is, [...secimler])}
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
            onIslem={(is) => seciliId !== null && void islem(is, [seciliId])}
            onGorseller={detay.gorselleriGoster}
          />
        </div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-white lg:bg-[#F5F5F7] text-[#1D1D1F] overflow-hidden pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      {hv && !hv.gercekBaglanti && (
        <p className="shrink-0 px-4 py-1.5 text-center text-[12px] font-medium bg-amber-100 text-amber-900">
          Bu ortam gerçek posta kutularına bağlanmıyor: alma ve gönderme yalnız benzetimdir.
        </p>
      )}
      <div className="flex-1 min-h-0 flex">
        <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 flex-col bg-white border-r border-black/[0.08]">
          <div className="px-4 pt-4 pb-3"><Marka /></div>
          <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4">{kenar}</div>
        </aside>
        {orta}
      </div>

      {/* Telefon: alt sekme çubuğu + yüzen "yeni ileti" düğmesi (iletiyi okurken gizli) */}
      {hesaplar.length > 0 && seciliId === null && (
        <TelefonCubugu klasor={klasor} gelenOkunmamis={gelenOkunmamis} klasorSec={klasorSec} diger={() => setCekmece(true)} yeni={() => void yaz("yeni")} />
      )}

      <Pencere baslik="Kutular ve hesaplar" acik={cekmece} kapat={() => setCekmece(false)}>
        {kenar}
        <div className="mt-5 pt-4 border-t border-black/[0.06]"><Marka /></div>
      </Pencere>

      {yazma && (
        <YazmaPaneli
          key={yazma.no}
          baslangic={yazma.b}
          hesaplar={hesaplar}
          kucuk={yazmaKucuk}
          onKucult={() => setYazmaKucuk(true)}
          onAc={() => setYazmaKucuk(false)}
          onKapat={() => setYazma(null)}
          onGonderildi={gonderildi}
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
          duyur={(m, h) => duyur(m, h ? 'hata' : 'tamam')}
        />
      )}

      {onayPenceresi}
      <Bildirim duyuru={duyuru} kapat={duyuruKapat} ustte={hesaplar.length > 0 && seciliId === null} />
    </div>
  );
}
