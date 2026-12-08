'use client';

import { useCallback, useEffect, useState } from 'react';
import { Archive, CheckCheck, Loader2, MailOpen, Search, ShieldBan, Sparkles, Trash2 } from 'lucide-react';
import type { PostaKategori } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import Pencere from './Pencere';
import { KategoriEtiketi } from './KategoriBilesenleri';
import { kisaTarih } from './yardimcilar';

interface GonderenOge {
  adres: string;
  ad: string;
  toplam: number;
  okunmamis: number;
  sonTarih: string;
  kategori: PostaKategori | null;
}

export default function TemizlikPenceresi({
  acik,
  kapat,
  hesapId,
  hesapIdler,
  kapsamBaslik,
  onTemizlendi,
  duyur,
}: {
  acik: boolean;
  kapat: () => void;
  hesapId: number | null;
  hesapIdler: number[] | null;
  kapsamBaslik: string;
  onTemizlendi: () => void;
  duyur: (mesaj: string, hata?: boolean) => void;
}) {
  const [gonderenler, setGonderenler] = useState<GonderenOge[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [mesgulAdres, setMesgulAdres] = useState<string | null>(null);
  const [ara, setAra] = useState('');

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    try {
      const y = await postaApi.temizlikGonderenleri({ hesapId, hesapIdler });
      setGonderenler(y.gonderenler);
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Gönderenler yüklenemedi.', true);
    } finally {
      setYukleniyor(false);
    }
  }, [hesapId, hesapIdler, duyur]);

  useEffect(() => {
    if (!acik) return;
    const t = window.setTimeout(() => void yukle(), 0);
    return () => window.clearTimeout(t);
  }, [acik, yukle]);

  const uygula = async (g: GonderenOge, islem: 'okundu' | 'arsivle' | 'cope-at' | 'onemsiz-kural') => {
    if (mesgulAdres) return;
    setMesgulAdres(g.adres);
    try {
      const y = await postaApi.temizlikUygula({ adres: g.adres, islem, hesapId, hesapIdler });
      if (islem === 'okundu') {
        setGonderenler((cur) => cur.map((x) => (x.adres === g.adres ? { ...x, okunmamis: 0 } : x)));
        duyur(`${g.ad} — ${y.etkilenen} ileti okundu yapıldı.`);
      } else {
        setGonderenler((cur) => cur.filter((x) => x.adres !== g.adres));
        const etiket =
          islem === 'arsivle'
            ? 'arşivlendi'
            : islem === 'cope-at'
              ? 'çöpe taşındı'
              : 'arşivlendi ve otomatik Gereksiz kuralı eklendi';
        duyur(`${g.ad} — ${y.etkilenen} ileti ${etiket}.`);
      }
      onTemizlendi();
    } catch (e) {
      duyur(e instanceof Error ? e.message : 'Temizlik uygulanamadı.', true);
    } finally {
      setMesgulAdres(null);
    }
  };

  const q = ara.trim().toLocaleLowerCase('tr');
  const filtreli = q
    ? gonderenler.filter((g) => g.ad.toLocaleLowerCase('tr').includes(q) || g.adres.toLocaleLowerCase('tr').includes(q))
    : gonderenler;

  return (
    <Pencere baslik={`Gönderen Temizleyici · ${kapsamBaslik}`} acik={acik} kapat={kapat} genislik="sm:max-w-2xl">
      <div className="space-y-3.5">
        <p className="text-[12.5px] text-[#515154]">
          Gelen kutusunda en çok ileti biriktiren gönderenler aşağıdadır. Tek tıkla tümünü okundu yapabilir, arşivleyebilir,
          çöpe atabilir veya gelecek maillerini otomatik <b>Gereksiz</b> olarak işaretleyebilirsiniz.
        </p>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={ara}
            onChange={(e) => setAra(e.target.value)}
            placeholder="Gönderen adı veya e-posta filtrele…"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F5F5F7] border border-black/[0.06] text-[13px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        {yukleniyor ? (
          <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[#6E6E73]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0071E3]" aria-hidden="true" />
            Gönderenler analiz ediliyor…
          </div>
        ) : !filtreli.length ? (
          <div className="py-12 text-center space-y-2 text-[#6E6E73]">
            <Sparkles className="w-8 h-8 mx-auto text-emerald-500" aria-hidden="true" />
            <p className="text-[13.5px] font-medium text-[#1D1D1F]">Temizlenecek birikmiş gönderen bulunamadı.</p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.08] overflow-hidden">
            {filtreli.map((g) => {
              const mesgul = mesgulAdres === g.adres;
              return (
                <li key={g.adres} className="p-3 flex flex-col sm:flex-row sm:items-center gap-2.5 bg-white hover:bg-[#FAFAFC] transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">{g.ad}</span>
                      {g.kategori && <KategoriEtiketi kategori={g.kategori} boyut="xs" />}
                      <span className="px-2 py-0.5 rounded-full bg-black/[0.06] text-[11px] font-semibold text-[#1D1D1F] tabular-nums">
                        {g.toplam} ileti
                      </span>
                      {g.okunmamis > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#0071E3] text-white text-[11px] font-semibold tabular-nums">
                          {g.okunmamis} okunmamış
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#6E6E73] truncate mt-0.5">
                      {g.adres} · son: {kisaTarih(g.sonTarih)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {g.okunmamis > 0 && (
                      <button
                        type="button"
                        disabled={mesgul}
                        onClick={() => void uygula(g, 'okundu')}
                        title="Tümünü okundu yap"
                        className="h-8 px-2.5 inline-flex items-center gap-1 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.08] text-[11.5px] font-semibold text-[#1D1D1F] disabled:opacity-50 transition-colors"
                      >
                        <MailOpen className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
                        <span className="hidden md:inline">Okundu</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={mesgul}
                      onClick={() => void uygula(g, 'arsivle')}
                      title="Bu gönderenin tümünü arşivle"
                      className="h-8 px-2.5 inline-flex items-center gap-1 rounded-xl bg-[#F5F5F7] hover:bg-black/[0.08] text-[11.5px] font-semibold text-[#1D1D1F] disabled:opacity-50 transition-colors"
                    >
                      <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Arşivle</span>
                    </button>
                    <button
                      type="button"
                      disabled={mesgul}
                      onClick={() => void uygula(g, 'onemsiz-kural')}
                      title="Arşivle ve gelecek maillerini hep Gereksiz yap"
                      className="h-8 px-2.5 inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-[11.5px] font-semibold text-amber-900 disabled:opacity-50 transition-colors"
                    >
                      <ShieldBan className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                      <span>Oto Önemsiz</span>
                    </button>
                    <button
                      type="button"
                      disabled={mesgul}
                      onClick={() => void uygula(g, 'cope-at')}
                      title="Bu gönderenin tümünü çöpe at"
                      aria-label={`${g.ad} tümünü çöpe at`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-[#6E6E73] hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                    >
                      {mesgul ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex items-center justify-between pt-1 text-[11.5px] text-[#8E8E93]">
          <span className="inline-flex items-center gap-1">
            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Sunucudaki asıl posta kutusundan hiçbir şey silinmez; işlemler yerel paneldedir.
          </span>
        </div>
      </div>
    </Pencere>
  );
}
