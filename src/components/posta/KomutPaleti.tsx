'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BookUser, Calendar, Layers, Mail, Paperclip, PenSquare, Plus, Radar, Receipt, RefreshCw, Search, Settings2, Sparkles, Zap } from 'lucide-react';
import type { PostaHesap, RehberKisi } from '@/lib/posta/tipler';
import SiteLogo from './SiteLogo';
import { cn } from './yardimcilar';

interface KomutOgesi {
  id: string;
  baslik: string;
  alt?: string;
  ikon: React.ReactNode;
  calistir: () => void;
}

export default function KomutPaleti({
  acik,
  kapat,
  hesaplar,
  rehber,
  onYeni,
  onSenkron,
  onHesap,
  onRehber,
  onEkler,
  onCevapBekleyen,
  onTakvim,
  onFaturalar,
  onTriage,
  onTemizlik,
  onHesapEkle,
  onBildirimAyarlari,
  onHesaplariYonet,
  onKisiyeYaz,
}: {
  acik: boolean;
  kapat: () => void;
  hesaplar: PostaHesap[];
  rehber: RehberKisi[];
  onYeni: () => void;
  onSenkron: () => void;
  onHesap: (id: number | null) => void;
  onRehber: () => void;
  onEkler: () => void;
  onCevapBekleyen: () => void;
  onTakvim: () => void;
  onFaturalar: () => void;
  onTriage: () => void;
  onTemizlik: () => void;
  onHesapEkle: () => void;
  onBildirimAyarlari: () => void;
  onHesaplariYonet: () => void;
  onKisiyeYaz: (email: string) => void;
}) {
  const [sorgu, setSorgu] = useState('');
  const [secili, setSecili] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!acik) return;
    const t = window.setTimeout(() => {
      setSorgu('');
      setSecili(0);
      inputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, [acik]);

  const ogeler = useMemo<KomutOgesi[]>(() => {
    const q = sorgu.trim().toLocaleLowerCase('tr-TR');
    const eylemler: KomutOgesi[] = [
      { id: 'yeni', baslik: 'Yeni ileti yaz', alt: 'Kısayol: c', ikon: <PenSquare className="w-4 h-4 text-[#0071E3]" />, calistir: onYeni },
      { id: 'takvim', baslik: 'Takvim & Toplantı CRM', alt: 'Toplantılar, tampon süreler ve ajanda', ikon: <Calendar className="w-4 h-4 text-[#0071E3]" />, calistir: onTakvim },
      { id: 'triage', baslik: 'Hızlı Triage (Inbox Zero)', alt: 'Okunmamışları sırayla hızla temizle', ikon: <Zap className="w-4 h-4 text-amber-500" />, calistir: onTriage },
      { id: 'fatura', baslik: 'Fatura & Makbuz Kasası', alt: 'Finans özeti ve Excel/CSV dışa aktarım', ikon: <Receipt className="w-4 h-4 text-emerald-600" />, calistir: onFaturalar },
      { id: 'temizlik', baslik: 'Gönderen Temizleyici', alt: 'Biriken bülten ve gönderenleri toplu temizle', ikon: <Sparkles className="w-4 h-4 text-emerald-600" />, calistir: onTemizlik },
      { id: 'tumu', baslik: 'Bütün hesaplar (Birleşik kutu)', alt: `${hesaplar.length} hesap`, ikon: <Layers className="w-4 h-4 text-[#0071E3]" />, calistir: () => onHesap(null) },
      { id: 'senkron', baslik: 'Postaları şimdi senkronize et', alt: 'Tüm aktif kutular', ikon: <RefreshCw className="w-4 h-4 text-[#0071E3]" />, calistir: onSenkron },
      { id: 'rehber', baslik: 'İletişim & Rehber Kütüphanesi', alt: `${rehber.length} kayıtlı kişi`, ikon: <BookUser className="w-4 h-4 text-[#0071E3]" />, calistir: onRehber },
      { id: 'cevap', baslik: 'Cevap Bekleyenler (Takip Radarı)', alt: 'Yanıtlanmamış gönderilenler', ikon: <Radar className="w-4 h-4 text-amber-600" />, calistir: onCevapBekleyen },
      { id: 'ekler', baslik: 'Belgeler & Ekler Merkezi', alt: 'Tüm PDF, fatura ve dosyalar', ikon: <Paperclip className="w-4 h-4 text-[#0071E3]" />, calistir: onEkler },
      { id: 'hesap-ekle', baslik: 'Yeni e-posta hesabı ekle', alt: 'Hızlı IMAP/SMTP kurulumu', ikon: <Plus className="w-4 h-4 text-[#0071E3]" />, calistir: onHesapEkle },
      { id: 'bildirim', baslik: 'Bildirim ayarları & Mobil sayaç', alt: 'Hesap ve kategori tercihleri', ikon: <Bell className="w-4 h-4 text-[#0071E3]" />, calistir: onBildirimAyarlari },
      { id: 'hesaplar', baslik: 'Hesapları yönet', alt: 'IMAP/SMTP ve sıralama', ikon: <Settings2 className="w-4 h-4 text-[#515154]" />, calistir: onHesaplariYonet },
    ];
    const hesapOgeleri: KomutOgesi[] = hesaplar.map((h) => ({
      id: `h-${h.id}`,
      baslik: h.etiket,
      alt: h.email,
      ikon: <SiteLogo email={h.email} etiket={h.etiket} renk={h.renk} logoUrl={h.logoUrl} imzaWeb={h.imzaWeb} boyut="sm" />,
      calistir: () => onHesap(h.id),
    }));
    const kisiOgeleri: KomutOgesi[] = rehber.map((k) => ({
      id: `k-${k.id}`,
      baslik: `${k.vip ? '★ ' : ''}${k.ad} — E-posta yaz`,
      alt: `${k.email}${k.sirket ? ` · ${k.sirket}` : ''}`,
      ikon: <Mail className="w-4 h-4 text-emerald-600" />,
      calistir: () => onKisiyeYaz(k.email),
    }));
    const hepsi = [...eylemler, ...hesapOgeleri, ...kisiOgeleri];
    if (!q) return hepsi.slice(0, 12);
    return hepsi
      .filter((x) => x.baslik.toLocaleLowerCase('tr-TR').includes(q) || (x.alt || '').toLocaleLowerCase('tr-TR').includes(q))
      .slice(0, 12);
  }, [sorgu, hesaplar, rehber, onYeni, onTakvim, onTriage, onFaturalar, onTemizlik, onHesapEkle, onSenkron, onHesap, onRehber, onEkler, onCevapBekleyen, onBildirimAyarlari, onHesaplariYonet, onKisiyeYaz]);

  if (!acik) return null;

  const aktifIdx = Math.min(secili, Math.max(0, ogeler.length - 1));

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/40 backdrop-blur-xs pt-[12dvh] px-4"
      onClick={kapat}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hızlı Komut Paleti"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            kapat();
          } else if (e.key === 'ArrowDown' && ogeler.length) {
            e.preventDefault();
            setSecili((i) => (i + 1) % ogeler.length);
          } else if (e.key === 'ArrowUp' && ogeler.length) {
            e.preventDefault();
            setSecili((i) => (i - 1 + ogeler.length) % ogeler.length);
          } else if (e.key === 'Enter' && ogeler[aktifIdx]) {
            e.preventDefault();
            kapat();
            ogeler[aktifIdx].calistir();
          }
        }}
        className="w-full max-w-lg rounded-3xl bg-white border border-black/[0.1] shadow-[0_24px_64px_rgba(0,0,0,0.28)] overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-black/[0.07]">
          <Search className="w-4 h-4 text-[#0071E3] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={sorgu}
            onChange={(e) => {
              setSorgu(e.target.value);
              setSecili(0);
            }}
            placeholder="Hesap, kişi veya komut ara… (Ctrl+K)"
            className="flex-1 bg-transparent text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded-md bg-black/[0.06] text-[10.5px] font-mono text-[#6E6E73]">ESC</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-1.5">
          {!ogeler.length ? (
            <li className="py-8 text-center text-[13px] text-[#6E6E73]">Eşleşen komut, hesap veya kişi yok.</li>
          ) : (
            ogeler.map((o, i) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => {
                    kapat();
                    o.calistir();
                  }}
                  onMouseEnter={() => setSecili(i)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors',
                    i === aktifIdx ? 'bg-[#0071E3]/[0.09] text-[#0071E3]' : 'text-[#1D1D1F] hover:bg-black/[0.04]',
                  )}
                >
                  <span className="shrink-0">{o.ikon}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold">{o.baslik}</span>
                    {o.alt && <span className="block truncate text-[11.5px] text-[#6E6E73]">{o.alt}</span>}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
