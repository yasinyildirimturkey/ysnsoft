'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { IletiListesi, IletiOzet, PostaKategoriFiltre, PostaKlasor } from '@/lib/posta/tipler';
import { postaApi, type ListeSorgusu } from '@/lib/posta/istemci';

type Sayaclar = IletiListesi['sayaclar'];
interface Veri {
  anahtar: string;
  iletiler: IletiOzet[];
  toplam: number;
  sayfa: number;
}

const OTOMATIK_YENILEME_MS = 60_000;

/**
 * İleti listesi + sayaçlar. Yükleniyor durumu türetilir (istenen sorgu ≠ yüklü sorgu) — böylece klasör/hesap
 * değişince eski liste anında iskelete döner. Sekme görünürken 60 sn'de bir sessizce yenilenir.
 * `yetkiHatasi` true dönerse (oturum düştü / yetki yok) hata listeye yazılmaz; üst bileşen ele alır.
 */
export function usePostaListe(
  etkin: boolean,
  sorgu: {
    klasor: PostaKlasor;
    hesapId: number | null;
    hesapIdler?: number[] | null;
    kategori: PostaKategoriFiltre;
    q: string;
    okunmamis: boolean;
    ekli: boolean;
    yildizli?: boolean;
    vip?: boolean;
    gun?: number | null;
  },
  yetkiHatasi: (e: unknown) => boolean,
) {
  const anahtar = JSON.stringify(sorgu);
  const [veri, setVeri] = useState<Veri | null>(null);
  const [sayaclar, setSayaclar] = useState<Sayaclar | null>(null);
  const [hata, setHata] = useState<{ anahtar: string; mesaj: string } | null>(null);
  const [dahaYukleniyor, setDahaYukleniyor] = useState(false);
  const sira = useRef(0);
  const yetkiRef = useRef(yetkiHatasi);
  useEffect(() => {
    yetkiRef.current = yetkiHatasi;
  }, [yetkiHatasi]);

  const getir = useCallback(
    async (mod: 'yeni' | 'sessiz' | 'ekle', sayfa = 1) => {
      const s = JSON.parse(anahtar) as ListeSorgusu;
      const benim = mod === 'ekle' ? sira.current : ++sira.current;
      try {
        const y = await postaApi.iletiler({ ...s, sayfa });
        if (benim !== sira.current) return;
        setSayaclar(y.sayaclar);
        setHata(null);
        setVeri((o) => {
          const ayni = o?.anahtar === anahtar;
          if (mod === 'ekle' && ayni) {
            const var_ = new Set(o.iletiler.map((i) => i.id));
            return { ...o, iletiler: [...o.iletiler, ...y.iletiler.filter((i) => !var_.has(i.id))], toplam: y.toplam, sayfa: y.sayfa };
          }
          if (mod === 'sessiz' && ayni && o.sayfa > 1) {
            // Sonraki sayfalar yüklenmişse onları atmadan ilk sayfayı tazele
            const yeni = new Set(y.iletiler.map((i) => i.id));
            return { ...o, iletiler: [...y.iletiler, ...o.iletiler.filter((i) => !yeni.has(i.id))], toplam: y.toplam };
          }
          return { anahtar, iletiler: y.iletiler, toplam: y.toplam, sayfa: y.sayfa };
        });
      } catch (e) {
        if (benim !== sira.current) return;
        if (yetkiRef.current(e)) return;
        const mesaj = e instanceof Error ? e.message : 'İletiler yüklenemedi.';
        setHata({ anahtar, mesaj });
      } finally {
        if (mod === 'ekle') setDahaYukleniyor(false);
      }
    },
    [anahtar],
  );

  // Sorgu değişince yükle (zamanlayıcı geri çağrısında: hızlı art arda değişimlerde tek istek gider)
  useEffect(() => {
    if (!etkin) return;
    const t = window.setTimeout(() => void getir('yeni'), 0);
    return () => window.clearTimeout(t);
  }, [etkin, getir]);

  // Sessiz otomatik yenileme: yalnız sekme görünürken; sekmeye dönünce hemen
  useEffect(() => {
    if (!etkin) return;
    const zaman = window.setInterval(() => {
      if (document.visibilityState === 'visible') void getir('sessiz');
    }, OTOMATIK_YENILEME_MS);
    const gorunur = () => {
      if (document.visibilityState === 'visible') void getir('sessiz');
    };
    document.addEventListener('visibilitychange', gorunur);
    return () => {
      window.clearInterval(zaman);
      document.removeEventListener('visibilitychange', gorunur);
    };
  }, [etkin, getir]);

  const guncel = veri?.anahtar === anahtar ? veri : null;

  const dahaFazla = useCallback(() => {
    if (!guncel || dahaYukleniyor) return;
    setDahaYukleniyor(true);
    void getir('ekle', guncel.sayfa + 1);
  }, [guncel, dahaYukleniyor, getir]);

  /** İyimser yerel güncelleme (sunucu yanıtı beklenmeden) */
  const guncelle = useCallback((idler: number[], yama: Partial<IletiOzet>) => {
    const k = new Set(idler);
    setVeri((o) => (o ? { ...o, iletiler: o.iletiler.map((i) => (k.has(i.id) ? { ...i, ...yama } : i)) } : o));
  }, []);

  const cikar = useCallback((idler: number[]) => {
    const k = new Set(idler);
    setVeri((o) => (o ? { ...o, iletiler: o.iletiler.filter((i) => !k.has(i.id)), toplam: Math.max(0, o.toplam - idler.length) } : o));
  }, []);

  /** Gelen kutusu okunmamış sayaçlarını iyimser değiştirir (fark: +1 / -1 ileti başına) */
  const sayacDegistir = useCallback((degisim: { hesapId: number; fark: number }[]) => {
    setSayaclar((o) => {
      if (!o) return o;
      const hesap = { ...o.hesap };
      let toplam = o.gelenOkunmamis;
      for (const d of degisim) {
        hesap[d.hesapId] = Math.max(0, (hesap[d.hesapId] ?? 0) + d.fark);
        toplam = Math.max(0, toplam + d.fark);
      }
      return { ...o, gelenOkunmamis: toplam, hesap };
    });
  }, []);

  return {
    iletiler: guncel?.iletiler ?? [],
    toplam: guncel?.toplam ?? 0,
    yukleniyor: etkin && !guncel && hata?.anahtar !== anahtar,
    hata: hata?.anahtar === anahtar ? hata.mesaj : null,
    sayaclar,
    dahaYukleniyor,
    yenile: (sessiz = true) => getir(sessiz ? 'sessiz' : 'yeni'),
    dahaFazla,
    guncelle,
    cikar,
    sayacDegistir,
  };
}
