'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertCircle, ChevronDown, Loader2, Minus, Paperclip, Send, Trash2, X } from 'lucide-react';
import type { GonderYaniti, PostaHesap } from '@/lib/posta/tipler';
import { postaApi } from '@/lib/posta/istemci';
import { useOnay } from './Pencere';
import { adresHatasi, boyutYaz, cn, type YazmaBaslangic } from './yardimcilar';

const AZAMI_EK = 20 * 1024 * 1024;

const BASLIK: Record<YazmaBaslangic['tur'], string> = {
  yeni: 'Yeni ileti',
  yanit: 'Yanıtla',
  tumu: 'Tümünü yanıtla',
  ilet: 'İlet',
};

export default function YazmaPaneli({
  baslangic,
  hesaplar,
  kucuk,
  onKucult,
  onAc,
  onKapat,
  onGonderildi,
}: {
  baslangic: YazmaBaslangic;
  hesaplar: PostaHesap[];
  kucuk: boolean;
  onKucult: () => void;
  onAc: () => void;
  onKapat: () => void;
  onGonderildi: (y: GonderYaniti) => void;
}) {
  const id = useId();
  const [hesapId, setHesapId] = useState<number | null>(baslangic.hesapId);
  const [kime, setKime] = useState(baslangic.kime);
  const [cc, setCc] = useState(baslangic.cc);
  const [bcc, setBcc] = useState('');
  const [ccAcik, setCcAcik] = useState(!!baslangic.cc);
  const [konu, setKonu] = useState(baslangic.konu);
  const [metin, setMetin] = useState(baslangic.metin);
  const [dosyalar, setDosyalar] = useState<File[]>([]);
  const [iletEkleri, setIletEkleri] = useState(baslangic.kaynakEkSayisi > 0);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const dosyaRef = useRef<HTMLInputElement>(null);
  const kutuRef = useRef<HTMLDivElement>(null);
  const { onayla, pencere } = useOnay();

  const toplamBoyut = useMemo(() => dosyalar.reduce((t, f) => t + f.size, 0), [dosyalar]);
  const kirli =
    metin !== baslangic.metin || kime !== baslangic.kime || konu !== baslangic.konu || cc !== baslangic.cc || !!bcc || dosyalar.length > 0;
  const gonderenler = hesaplar.filter((h) => h.aktif || h.id === baslangic.hesapId);

  // Açılışta ilk boş alana odak: yanıtta metin, yenide alıcı
  useEffect(() => {
    if (kucuk) return;
    const hedef = kutuRef.current?.querySelector<HTMLElement>(baslangic.kime ? `#${CSS.escape(id)}-metin` : `#${CSS.escape(id)}-kime`);
    if (hedef) {
      hedef.focus();
      if (hedef instanceof HTMLTextAreaElement) hedef.setSelectionRange(0, 0);
    }
  }, [kucuk, baslangic, id]);

  const dosyaEkle = (liste: FileList | null) => {
    if (!liste?.length) return;
    const yeni = [...dosyalar, ...Array.from(liste)];
    const toplam = yeni.reduce((t, f) => t + f.size, 0);
    if (yeni.length > 20) {
      setHata('En çok 20 dosya eklenebilir.');
    } else if (toplam > AZAMI_EK) {
      setHata(`Eklerin toplamı 20 MB'ı aşamaz (seçilenle birlikte ${boyutYaz(toplam)}).`);
    } else {
      setDosyalar(yeni);
      setHata(null);
    }
    if (dosyaRef.current) dosyaRef.current.value = '';
  };

  const vazgec = async () => {
    if (kirli && !(await onayla({ baslik: 'Taslak silinsin mi?', metin: 'Yazdıklarınız ve eklediğiniz dosyalar kaybolacak.', evet: 'Taslağı sil', tehlikeli: true }))) return;
    onKapat();
  };

  const gonder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gonderiliyor) return;
    if (!hesapId) return setHata('Gönderen hesabı seçin.');
    const h = adresHatasi(kime, true) ?? adresHatasi(cc, false) ?? adresHatasi(bcc, false);
    if (h) return setHata(h);
    if (!konu.trim() && !(await onayla({ baslik: 'Konusuz gönderilsin mi?', metin: 'İletinin konu satırı boş.', evet: 'Yine de gönder' }))) return;

    const form = new FormData();
    form.set('hesapId', String(hesapId));
    form.set('kime', kime.trim());
    if (cc.trim()) form.set('cc', cc.trim());
    if (bcc.trim()) form.set('bcc', bcc.trim());
    form.set('konu', konu.trim());
    form.set('metin', metin);
    if (baslangic.kaynakId) {
      form.set('yanitlananId', String(baslangic.kaynakId));
      form.set('tur', baslangic.tur === 'ilet' ? 'ilet' : 'yanit');
      if (baslangic.tur === 'ilet' && iletEkleri) form.set('iletEkleri', '1');
    }
    for (const f of dosyalar) form.append('ekler', f, f.name);

    setGonderiliyor(true);
    setHata(null);
    try {
      const y = await postaApi.gonder(form);
      onGonderildi(y);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Gönderilemedi.');
      setGonderiliyor(false);
    }
  };

  const alan =
    'w-full min-w-0 bg-transparent border-0 px-0 py-2 text-[16px] lg:text-[14px] text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none focus-visible:outline-none';
  const satir = 'flex items-center gap-2 border-b border-black/[0.06] px-4 focus-within:border-[#0071E3]';

  if (kucuk) {
    return (
      <div className="fixed z-40 right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-4 lg:right-6 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center gap-1 pl-4 pr-1 py-1 rounded-full bg-[#1D1D1F] text-white shadow-lg">
          <button type="button" onClick={onAc} className="min-h-11 min-w-0 truncate text-[13px] font-medium text-left max-w-[16rem]">
            Taslak: {konu.trim() || BASLIK[baslangic.tur]}
          </button>
          <button type="button" onClick={vazgec} aria-label="Taslağı sil" className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {pencere}
      </div>
    );
  }

  return (
    <>
      <div aria-hidden="true" className="lg:hidden fixed inset-0 z-40 bg-black/30" onClick={onKucult} />
      <div
        ref={kutuRef}
        role="dialog"
        aria-label={BASLIK[baslangic.tur]}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            onKucult();
          }
        }}
        className={cn(
          'fixed z-50 flex flex-col bg-white text-[#1D1D1F] shadow-[0_24px_56px_-12px_rgba(0,0,0,0.35)] border border-black/[0.08]',
          'inset-x-0 bottom-0 top-[max(1rem,env(safe-area-inset-top))] rounded-t-3xl',
          'lg:inset-auto lg:right-6 lg:bottom-0 lg:w-[560px] lg:h-[min(640px,85dvh)] lg:rounded-t-2xl lg:rounded-b-none',
        )}
      >
        <div className="shrink-0 flex items-center gap-1 pl-4 pr-1 py-1 border-b border-black/[0.06] lg:bg-[#F5F5F7] lg:rounded-t-2xl rounded-t-3xl">
          <h2 className="flex-1 min-w-0 truncate text-[15px] font-semibold">{BASLIK[baslangic.tur]}</h2>
          <button type="button" onClick={onKucult} aria-label="Küçült (taslak korunur)" title="Küçült (taslak korunur)" className="w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06]">
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={vazgec} aria-label="Kapat" title="Kapat" className="w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.06]">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={gonder} className="flex-1 min-h-0 flex flex-col" noValidate>
          <div className="shrink-0">
            <div className={satir}>
              <label htmlFor={`${id}-kimden`} className="w-14 shrink-0 text-[13px] text-[#6E6E73]">Kimden</label>
              <select
                id={`${id}-kimden`}
                value={hesapId ?? ''}
                onChange={(e) => setHesapId(Number(e.target.value) || null)}
                className={cn(alan, 'truncate cursor-pointer')}
              >
                {!hesapId && <option value="">Hesap seçin</option>}
                {gonderenler.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.etiket} — {h.gonderenAd ? `${h.gonderenAd} <${h.email}>` : h.email}
                  </option>
                ))}
              </select>
            </div>
            <div className={satir}>
              <label htmlFor={`${id}-kime`} className="w-14 shrink-0 text-[13px] text-[#6E6E73]">Kime</label>
              <input id={`${id}-kime`} type="text" inputMode="email" autoComplete="off" value={kime} onChange={(e) => setKime(e.target.value)} className={alan} placeholder="ad@ornek.com, …" />
              {!ccAcik && (
                <button type="button" onClick={() => setCcAcik(true)} className="shrink-0 flex items-center gap-0.5 min-h-11 lg:min-h-8 px-2 rounded-full text-[12px] text-[#515154] hover:bg-black/[0.05]">
                  Cc/Bcc <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            {ccAcik && (
              <>
                <div className={satir}>
                  <label htmlFor={`${id}-cc`} className="w-14 shrink-0 text-[13px] text-[#6E6E73]">Cc</label>
                  <input id={`${id}-cc`} type="text" inputMode="email" autoComplete="off" value={cc} onChange={(e) => setCc(e.target.value)} className={alan} />
                </div>
                <div className={satir}>
                  <label htmlFor={`${id}-bcc`} className="w-14 shrink-0 text-[13px] text-[#6E6E73]">Bcc</label>
                  <input id={`${id}-bcc`} type="text" inputMode="email" autoComplete="off" value={bcc} onChange={(e) => setBcc(e.target.value)} className={alan} />
                </div>
              </>
            )}
            <div className={satir}>
              <label htmlFor={`${id}-konu`} className="w-14 shrink-0 text-[13px] text-[#6E6E73]">Konu</label>
              <input id={`${id}-konu`} type="text" value={konu} onChange={(e) => setKonu(e.target.value)} className={alan} />
            </div>
          </div>

          <label htmlFor={`${id}-metin`} className="sr-only">İleti metni</label>
          <textarea
            id={`${id}-metin`}
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            className="flex-1 min-h-[8rem] w-full resize-none border-0 px-4 py-3 text-[16px] lg:text-[14px] leading-relaxed focus:outline-none focus-visible:outline-none"
          />

          <div className="shrink-0 border-t border-black/[0.06] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] space-y-2">
            {baslangic.tur === 'ilet' && baslangic.kaynakEkSayisi > 0 && (
              <label className="flex items-center gap-2 min-h-11 lg:min-h-8 px-1 text-[13px] text-[#515154]">
                <input type="checkbox" checked={iletEkleri} onChange={(e) => setIletEkleri(e.target.checked)} className="w-4 h-4 accent-[#0071E3]" />
                Özgün ekleri de ilet ({baslangic.kaynakEkSayisi})
              </label>
            )}
            {dosyalar.length > 0 && (
              <ul aria-label="Eklenecek dosyalar" className="flex flex-wrap gap-1.5">
                {dosyalar.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center gap-1.5 max-w-full pl-2.5 pr-1 rounded-lg bg-[#F5F5F7] border border-black/[0.06] text-[12px]">
                    <Paperclip className="w-3 h-3 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                    <span className="min-w-0 truncate max-w-[12rem]">{f.name}</span>
                    <span className="shrink-0 text-[#6E6E73] tabular-nums">{boyutYaz(f.size)}</span>
                    <button type="button" onClick={() => setDosyalar(dosyalar.filter((_, j) => j !== i))} aria-label={`Eki kaldır: ${f.name}`} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.06]">
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                <li className="self-center text-[11px] text-[#6E6E73] tabular-nums">Toplam {boyutYaz(toplamBoyut)} / 20 MB</li>
              </ul>
            )}
            {hata && (
              <p role="alert" className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words">{hata}</span>
              </p>
            )}
            <div className="flex items-center gap-1">
              <button type="submit" disabled={gonderiliyor || !hesapId} className="apple-pill-btn flex items-center gap-2 px-5 min-h-11 text-[14px] font-semibold">
                {gonderiliyor ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
                {gonderiliyor ? 'Gönderiliyor…' : 'Gönder'}
              </button>
              <label title="Dosya ekle (en çok 20 MB)" className="w-11 h-11 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] cursor-pointer focus-within:ring-2 focus-within:ring-[#0071E3]">
                <input ref={dosyaRef} type="file" multiple aria-label="Dosya ekle" className="sr-only" onChange={(e) => dosyaEkle(e.target.files)} />
                <Paperclip className="w-[18px] h-[18px]" aria-hidden="true" />
              </label>
              <button type="button" onClick={vazgec} aria-label="Taslağı sil" title="Taslağı sil" className="ml-auto w-11 h-11 flex items-center justify-center rounded-full text-[#515154] hover:text-red-600 hover:bg-red-50">
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
      {pencere}
    </>
  );
}
