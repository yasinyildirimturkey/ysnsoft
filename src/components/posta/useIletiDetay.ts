'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { IletiDetay } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';

/** Seçili iletinin ayrıntısı. Uzak görseller ileti başına açılır (`?gorseller=1`). */
export function useIletiDetay(id: number | null, yetkiHatasi: (e: unknown) => boolean) {
  const [gorselliId, setGorselliId] = useState<number | null>(null);
  const gorseller = id !== null && gorselliId === id;
  const anahtar = id === null ? null : `${id}:${gorseller ? 1 : 0}`;
  const [veri, setVeri] = useState<{ anahtar: string; ileti: IletiDetay } | null>(null);
  const [hata, setHata] = useState<{ anahtar: string; mesaj: string } | null>(null);
  const [deneme, setDeneme] = useState(0);
  const yetkiRef = useRef(yetkiHatasi);
  useEffect(() => {
    yetkiRef.current = yetkiHatasi;
  }, [yetkiHatasi]);

  useEffect(() => {
    if (id === null || anahtar === null) return;
    let iptal = false;
    postaApi
      .ileti(id, gorseller)
      .then((y) => {
        if (iptal) return;
        setVeri({ anahtar, ileti: y.ileti });
        setHata(null);
      })
      .catch((e: unknown) => {
        if (iptal || yetkiRef.current(e)) return;
        setHata({ anahtar, mesaj: e instanceof Error ? e.message : 'İleti açılamadı.' });
      });
    return () => {
      iptal = true;
    };
  }, [id, gorseller, anahtar, deneme]);

  // Görselleri açarken eski (görselsiz) gövde yeni gelene dek ekranda kalsın
  // İyimser yerel değişiklikler (okundu/yıldız) ileti kimliğine bağlı tutulur: ayrıntı henüz gelmemişken
  // yapılan değişiklik de, sunucunun değişiklikten önceki hâliyle gelen yanıtın üstüne uygulanır
  const [yerel, setYerel] = useState<{ id: number; p: Partial<IletiDetay> } | null>(null);
  const yuklu = veri && anahtar && (veri.anahtar === anahtar || (gorseller && veri.anahtar === `${id}:0`)) ? veri.ileti : null;
  const guncel = yuklu && yerel?.id === yuklu.id ? { ...yuklu, ...yerel.p } : yuklu;

  const yama = useCallback((iletiId: number, p: Partial<IletiDetay>) => {
    setYerel((o) => (o?.id === iletiId ? { id: iletiId, p: { ...o.p, ...p } } : { id: iletiId, p }));
  }, []);

  return {
    ileti: guncel,
    yukleniyor: anahtar !== null && !guncel && hata?.anahtar !== anahtar,
    hata: anahtar !== null && hata?.anahtar === anahtar ? hata.mesaj : null,
    gorselleriGoster: id !== null && !gorseller ? () => setGorselliId(id) : null,
    yeniden: () => {
      setHata(null);
      setDeneme((d) => d + 1);
    },
    yama,
  };
}
