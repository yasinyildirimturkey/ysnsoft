'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Bell,
  Briefcase,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Forward,
  History,
  KeyRound,
  Landmark,
  Loader2,
  Mail,
  MailOpen,
  MessagesSquare,
  Paperclip,
  PenSquare,
  Phone,
  Printer,
  Radar,
  RefreshCw,
  Reply,
  ReplyAll,
  RotateCcw,
  Search,
  Send,
  ShieldBan,
  Sparkles,
  Star,
  StickyNote,
  Trash2,
  UserCheck,
  UserPlus,
  Video,
  X,
  Zap,
} from 'lucide-react';
import type {
  IletiAiAnaliz,
  IletiDetay,
  IletiIslem,
  IletiOzet,
  PostaGorev,
  PostaHesap,
  PostaKategori,
  PostaKategoriKaynak,
  PostaKlasor,
  RehberKisi,
} from '@/lib/posta/tipler';
import { ekAdresi, postaApi } from '@/lib/posta/istemci';
import IletiGovdesi from './IletiGovdesi';
import { KategoriDegistir } from './KategoriBilesenleri';
import SiteLogo, { domainCikar } from './SiteLogo';
import { HAZIR_SABLONLAR, sablonDoldur } from '@/lib/posta/sablonlar';
import { akilliCipler, boyutYaz, cn, gonderenGorunum, kisaTarih, tamTarih, type YazmaTuru } from './yardimcilar';

const ikonBtn =
  'w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] hover:text-[#1D1D1F] shrink-0 transition-colors';

function Bos({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center text-[#6E6E73]">{children}</div>;
}

function hatirlatmaSecenekleri(): { ad: string; iso: string }[] {
  const simdi = new Date();
  const ucSaat = new Date(simdi.getTime() + 3 * 3_600_000);
  const yarin = new Date(simdi);
  yarin.setDate(yarin.getDate() + 1);
  yarin.setHours(9, 0, 0, 0);
  const ucGun = new Date(simdi);
  ucGun.setDate(ucGun.getDate() + 3);
  ucGun.setHours(9, 0, 0, 0);
  return [
    { ad: '3 saat sonra', iso: ucSaat.toISOString() },
    { ad: 'Yarın 09:00', iso: yarin.toISOString() },
    { ad: '3 gün sonra 09:00', iso: ucGun.toISOString() },
  ];
}

export default function IletiOkuyucu({
  ileti,
  yukleniyor,
  hata,
  hesap,
  klasor,
  secimVar,
  onGeri,
  onYeniden,
  onYaz,
  onAiYanitAc,
  onIslem,
  onHatirlat,
  onEngelle,
  onZincirAc,
  onGorseller,
  onKategoriDegisti,
  rehberKisi,
  onRehbereEkle,
  onRehberAc,
  onNotKaydet,
  onCrmAktar,
  onGorevOlustur,
  onAiAnalizGuncellendi,
  oncekiVar,
  sonrakiVar,
  konumMetin,
  onOnceki,
  onSonraki,
  onTakvimeEkle,
  bosOzet,
}: {
  ileti: IletiDetay | null;
  yukleniyor: boolean;
  hata: string | null;
  hesap: PostaHesap | undefined;
  klasor: PostaKlasor;
  secimVar: boolean;
  onGeri: () => void;
  onYeniden: () => void;
  onYaz: (tur: YazmaTuru) => void;
  onAiYanitAc: (metin: string) => void;
  onIslem: (islem: IletiIslem) => void;
  onHatirlat: (zamanIso: string | null) => void;
  onEngelle: (kimdenAdres: string) => void;
  onZincirAc: (id: number) => void;
  onGorseller: (() => void) | null;
  onKategoriDegisti: (s: {
    kategori: PostaKategori;
    kategoriKaynak: PostaKategoriKaynak;
    kural?: { gonderen: string; uygulanan: number } | null;
  }) => void;
  rehberKisi?: RehberKisi | null;
  onRehbereEkle: (ad: string, email: string, site: string | null) => void;
  onRehberAc: () => void;
  onNotKaydet: (not: string | null) => Promise<void>;
  onCrmAktar: () => Promise<void>;
  onGorevOlustur: (baslik: string, oncelik?: 'YUKSEK' | 'NORMAL', sonTarih?: string | null) => Promise<void>;
  onAiAnalizGuncellendi: (iletiId: number, analiz: IletiAiAnaliz) => void;
  oncekiVar?: boolean;
  sonrakiVar?: boolean;
  konumMetin?: string | null;
  onOnceki?: () => void;
  onSonraki?: () => void;
  onTakvimeEkle?: (o: { baslik: string; konum?: string; iletiId: number; hesapId: number }) => void;
  bosOzet?: {
    onemliOkunmamis: number;
    toplamOkunmamis: number;
    acikGorev: number;
    cevapBekleyen: number;
    hesapSayisi: number;
    senkron: boolean;
    onYeni: () => void;
    onSenkron: () => void;
    onKomutPaleti: () => void;
    onOnemliFiltre: () => void;
    onGorevler: () => void;
    onCevapBekleyen: () => void;
    onTriage?: () => void;
    onTakvim?: () => void;
  };
}) {
  const [aiOzet, setAiOzet] = useState<{ iletiId: number; metin: string } | null>(null);
  const [aiMesgul, setAiMesgul] = useState<'ozet' | 'analiz' | 'resmi' | 'samimi' | 'kisa' | null>(null);
  const [aiHata, setAiHata] = useState<string | null>(null);
  const [hatirlatMenu, setHatirlatMenu] = useState(false);
  const [zincirAcik, setZincirAcik] = useState(false);
  const [notAcikId, setNotAcikId] = useState<number | null>(null);
  const [notMetin, setNotMetin] = useState('');
  const [notKaydediliyor, setNotKaydediliyor] = useState(false);
  const [crmMesgul, setCrmMesgul] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);
  const [kopyaCip, setKopyaCip] = useState<string | null>(null);
  const [brifing, setBrifing] = useState<{
    ozet: string;
    maddeler: Array<{ iletiId: number; oncelik: 'ACIL' | 'YUKSEK' | 'NORMAL'; baslik: string; aciklama: string }>;
  } | null>(null);
  const [brifingMesgul, setBrifingMesgul] = useState(false);
  const [brifingHata, setBrifingHata] = useState<string | null>(null);
  const [baglamAcikAdres, setBaglamAcikAdres] = useState<string | null>(null);
  const [baglamMesgul, setBaglamMesgul] = useState(false);
  const [baglamVeri, setBaglamVeri] = useState<{
    adres: string;
    toplamIleti: number;
    sonIletiler: IletiOzet[];
    ekler: Array<{ id: number; iletiId: number; dosyaAd: string; icerikTuru: string; boyut: number; tarih: string }>;
    gorevler: PostaGorev[];
  } | null>(null);

  const brifingGetir = async () => {
    if (brifingMesgul) return;
    setBrifingMesgul(true);
    setBrifingHata(null);
    try {
      const y = await postaApi.aiGunlukBrifing();
      setBrifing({ ozet: y.ozet, maddeler: y.maddeler });
    } catch (e) {
      setBrifingHata(e instanceof Error ? e.message : 'AI brifing oluşturulamadı.');
    } finally {
      setBrifingMesgul(false);
    }
  };

  const baglamToggle = async (adres: string) => {
    const temiz = adres.trim().toLowerCase();
    if (!temiz) return;
    if (baglamAcikAdres === temiz) {
      setBaglamAcikAdres(null);
      return;
    }
    setBaglamAcikAdres(temiz);
    if (baglamVeri?.adres === temiz) return;
    setBaglamMesgul(true);
    try {
      const y = await postaApi.gonderenBaglami(temiz);
      setBaglamVeri({
        adres: y.adres,
        toplamIleti: y.toplamIleti,
        sonIletiler: y.sonIletiler,
        ekler: y.ekler,
        gorevler: y.gorevler,
      });
    } catch {
      setBaglamVeri(null);
    } finally {
      setBaglamMesgul(false);
    }
  };

  const yazdir = () => {
    if (!ileti) return;
    const w = window.open('', '_blank', 'width=860,height=740');
    if (!w) return;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const icerik = ileti.html || `<pre style="white-space:pre-wrap;font-family:inherit;line-height:1.6;">${esc(ileti.metin || '')}</pre>`;
    w.document.open();
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(ileti.konu || 'İleti')}</title>
      <style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1D1D1F;margin:32px;line-height:1.55;}
      .bas{border-bottom:2px solid #E5E5EA;padding-bottom:14px;margin-bottom:20px;}
      h1{font-size:20px;margin:0 0 10px;}
      .meta{font-size:13px;color:#515154;line-height:1.6;}
      @media print{body{margin:16px;}}</style></head><body>
      <div class="bas">
        <h1>${esc(ileti.konu || '(konusuz)')}</h1>
        <div class="meta">
          <div><b>Kimden:</b> ${esc(gonderenGorunum(ileti.kimdenAd, ileti.kimdenAdres))} &lt;${esc(ileti.kimdenAdres)}&gt;</div>
          <div><b>Kime:</b> ${esc(ileti.kime || '—')}</div>
          ${ileti.cc ? `<div><b>Cc:</b> ${esc(ileti.cc)}</div>` : ''}
          <div><b>Tarih:</b> ${esc(tamTarih(ileti.tarih))}</div>
        </div>
      </div>
      <div>${icerik}</div>
      <script>window.onload=function(){setTimeout(function(){window.print();},150);};</script>
      </body></html>`);
    w.document.close();
  };

  const adresKopyala = () => {
    if (!ileti?.kimdenAdres) return;
    navigator.clipboard?.writeText(ileti.kimdenAdres).then(() => {
      setKopyalandi(true);
      window.setTimeout(() => setKopyalandi(false), 1800);
    }).catch(() => undefined);
  };

  const ozetle = async () => {
    if (!ileti || aiMesgul) return;
    setAiMesgul('ozet');
    setAiHata(null);
    try {
      const y = await postaApi.aiOzetle(ileti.id);
      setAiOzet({ iletiId: ileti.id, metin: y.ozet });
    } catch (e) {
      setAiHata(e instanceof Error ? e.message : 'AI özetlenemedi.');
    } finally {
      setAiMesgul(null);
    }
  };

  const aiYanit = async (ton: 'resmi' | 'samimi' | 'kisa') => {
    if (!ileti || aiMesgul) return;
    setAiMesgul(ton);
    setAiHata(null);
    try {
      const y = await postaApi.aiYanitla(ileti.id, ton);
      onAiYanitAc(y.metin);
    } catch (e) {
      setAiHata(e instanceof Error ? e.message : 'AI yanıt üretilemedi.');
    } finally {
      setAiMesgul(null);
    }
  };

  const akilliAnaliz = async (yenile = false) => {
    if (!ileti || aiMesgul) return;
    setAiMesgul('analiz');
    setAiHata(null);
    try {
      const y = await postaApi.aiAkilliAnaliz(ileti.id, yenile);
      onAiAnalizGuncellendi(ileti.id, y.analiz);
    } catch (e) {
      setAiHata(e instanceof Error ? e.message : 'AI analiz yapılamadı.');
    } finally {
      setAiMesgul(null);
    }
  };

  const gecerliOzet = ileti && aiOzet?.iletiId === ileti.id ? aiOzet.metin : null;

  const ustCubuk = (
    <div className="shrink-0 flex items-center gap-0.5 px-1 lg:px-3 pt-1 lg:pt-2 pb-1 lg:pb-2 border-b border-black/[0.06]">
      <button type="button" onClick={onGeri} aria-label="Listeye dön" title="Geri dön (Esc)" className={cn(ikonBtn, 'lg:hidden')}>
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
      </button>
      {ileti && (
        <>
          <div className="hidden lg:flex items-center gap-1 mr-auto">
            {(onOnceki || onSonraki) && (
              <div className="inline-flex items-center gap-0.5 mr-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] p-0.5">
                <button
                  type="button"
                  disabled={!oncekiVar}
                  onClick={onOnceki}
                  aria-label="Önceki ileti (Geri)"
                  title="Önceki ileti (k)"
                  className="inline-flex items-center gap-0.5 h-7 px-2 rounded-full text-[12px] font-medium text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 transition-all"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Geri</span>
                </button>
                {konumMetin && (
                  <span className="px-1 text-[11px] font-medium text-[#6E6E73] tabular-nums select-none">
                    {konumMetin}
                  </span>
                )}
                <button
                  type="button"
                  disabled={!sonrakiVar}
                  onClick={onSonraki}
                  aria-label="Sonraki ileti (İleri)"
                  title="Sonraki ileti (j)"
                  className="inline-flex items-center gap-0.5 h-7 px-2 rounded-full text-[12px] font-medium text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 transition-all"
                >
                  <span>İleri</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <button type="button" onClick={() => onYaz('yanit')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <Reply className="w-4 h-4" aria-hidden="true" /> Yanıtla
            </button>
            <button type="button" onClick={() => onYaz('tumu')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <ReplyAll className="w-4 h-4" aria-hidden="true" /> Tümünü yanıtla
            </button>
            <button type="button" onClick={() => onYaz('ilet')} className="flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[#1D1D1F] hover:bg-black/[0.05]">
              <Forward className="w-4 h-4" aria-hidden="true" /> İlet
            </button>
          </div>
          <span className="flex-1 lg:hidden" />

          {/* Mobil Önceki / Sonraki ileti gezinme */}
          {(onOnceki || onSonraki) && (
            <div className="inline-flex lg:hidden items-center gap-0.5 mr-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] p-0.5">
              <button
                type="button"
                disabled={!oncekiVar}
                onClick={onOnceki}
                aria-label="Önceki ileti"
                title="Önceki ileti (k)"
                className="w-8 h-7 flex items-center justify-center rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              {konumMetin && (
                <span className="hidden sm:inline px-1.5 text-[11px] font-medium text-[#6E6E73] tabular-nums select-none">
                  {konumMetin}
                </span>
              )}
              <button
                type="button"
                disabled={!sonrakiVar}
                onClick={onSonraki}
                aria-label="Sonraki ileti"
                title="Sonraki ileti (j)"
                className="w-8 h-7 flex items-center justify-center rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Takip Hatırlatıcısı (Snooze) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setHatirlatMenu((v) => !v)}
              aria-expanded={hatirlatMenu}
              aria-label="Takip hatırlatıcısı"
              title="Takip hatırlatıcısı (Snooze)"
              className={cn(ikonBtn, ileti.hatirlatmaZamani && 'text-amber-600 bg-amber-50 hover:bg-amber-100')}
            >
              <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            {hatirlatMenu && (
              <>
                <div aria-hidden="true" className="sm:hidden fixed inset-0 z-40 bg-black/25" onClick={() => setHatirlatMenu(false)} />
                <div
                  role="menu"
                  className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:z-30 sm:mt-1.5 sm:w-52 rounded-2xl border border-black/[0.09] bg-white p-2 sm:p-1.5 shadow-2xl text-[13px] sm:text-[12.5px]"
                >
                  <p className="px-2.5 py-1 text-[11px] font-semibold text-[#8E8E93]">Takip hatırlatıcısı</p>
                  {hatirlatmaSecenekleri().map((s) => (
                    <button
                      key={s.ad}
                      type="button"
                      onClick={() => {
                        setHatirlatMenu(false);
                        onHatirlat(s.iso);
                      }}
                      className="w-full text-left px-2.5 py-2 sm:py-1.5 rounded-xl text-[#1D1D1F] hover:bg-black/[0.05]"
                    >
                      {s.ad}
                    </button>
                  ))}
                  {ileti.hatirlatmaZamani && (
                    <button
                      type="button"
                      onClick={() => {
                        setHatirlatMenu(false);
                        onHatirlat(null);
                      }}
                      className="w-full text-left px-2.5 py-2 sm:py-1.5 mt-1 border-t border-black/[0.06] rounded-xl text-red-600 hover:bg-red-50"
                    >
                      Hatırlatmayı kaldır
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={yazdir}
            aria-label="Yazdır veya PDF kaydet"
            title="Yazdır / PDF kaydet"
            className={cn(ikonBtn, 'hidden sm:flex')}
          >
            <Printer className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onIslem(ileti.yildizli ? 'yildiz-kaldir' : 'yildiz')}
            aria-pressed={ileti.yildizli}
            aria-label={ileti.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
            title={ileti.yildizli ? 'Yıldızı kaldır' : 'Yıldızla'}
            className={ikonBtn}
          >
            <Star className={cn('w-[18px] h-[18px]', ileti.yildizli && 'fill-amber-400 text-amber-500')} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onIslem(ileti.okundu ? 'okunmadi' : 'okundu')}
            aria-label={ileti.okundu ? 'Okunmadı yap' : 'Okundu yap'}
            title={ileti.okundu ? 'Okunmadı yap' : 'Okundu yap'}
            className={ikonBtn}
          >
            {ileti.okundu ? <Mail className="w-[18px] h-[18px]" aria-hidden="true" /> : <MailOpen className="w-[18px] h-[18px]" aria-hidden="true" />}
          </button>
          {klasor === 'cop' ? (
            <>
              <button type="button" onClick={() => onIslem('geri-al')} aria-label="Çöpten geri al" title="Çöpten geri al" className={ikonBtn}>
                <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onIslem('kalici-sil')} aria-label="Kalıcı sil" title="Kalıcı sil" className={cn(ikonBtn, 'text-red-600 hover:text-red-700 hover:bg-red-50')}>
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              {klasor === 'arsiv' ? (
                <button type="button" onClick={() => onIslem('arsivden-cikar')} aria-label="Arşivden çıkar" title="Arşivden çıkar" className={ikonBtn}>
                  <ArchiveRestore className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => onIslem('arsivle')} aria-label="Arşivle" title="Arşivle (e)" className={ikonBtn}>
                  <Archive className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              )}
              <button type="button" onClick={() => onIslem('cope-at')} aria-label="Çöpe at" title="Çöpe at" className={ikonBtn}>
                <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </>
          )}
          <span aria-hidden="true" className="hidden lg:block w-px h-5 bg-black/[0.09] mx-1" />
          <button
            type="button"
            onClick={onGeri}
            aria-label="İletiyi kapat"
            title="İletiyi kapat (Esc)"
            className={cn(ikonBtn, 'hidden lg:flex hover:bg-black/[0.08]')}
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );

  if (!ileti) {
    return (
      <section aria-label="İleti" className="flex flex-col h-full min-h-0 bg-white">
        {ustCubuk}
        {yukleniyor ? (
          <div aria-hidden="true" className="p-6 space-y-4 animate-pulse">
            <div className="h-6 w-2/3 rounded bg-black/[0.08]" />
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-black/[0.07]" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-black/[0.07]" />
                <div className="h-3 w-1/2 rounded bg-black/[0.05]" />
              </div>
            </div>
            <div className="space-y-2 pt-4">
              {[100, 92, 96, 70, 85].map((w, i) => (
                <div key={i} className="h-3 rounded bg-black/[0.05]" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        ) : hata ? (
          <Bos>
            <AlertCircle className="w-8 h-8 text-red-500" aria-hidden="true" />
            <p role="alert" className="text-[14px] text-red-700 max-w-sm break-words">{hata}</p>
            <button type="button" onClick={onYeniden} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
              Yeniden dene
            </button>
          </Bos>
        ) : secimVar || !bosOzet ? (
          <Bos>
            <Mail className="w-10 h-10 text-black/15" aria-hidden="true" />
            <p className="text-[14px]">{secimVar ? 'Seçili iletilere listedeki araçlarla işlem yapabilirsiniz.' : 'Okumak için bir ileti seçin.'}</p>
          </Bos>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center p-6 lg:p-10">
            <div className="w-full max-w-md space-y-6">
              <div className="text-center space-y-1.5">
                <div className="w-11 h-11 mx-auto rounded-2xl bg-[#0071E3]/[0.08] text-[#0071E3] flex items-center justify-center">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[17px] font-semibold tracking-tight text-[#1D1D1F]">Günlük Özet</h2>
                <p className="text-[13px] text-[#6E6E73]">
                  Okumak için soldan bir ileti seçin veya hızlı bir işlem başlatın.
                </p>
              </div>

              {/* Özet kartları */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={bosOzet.onOnemliFiltre}
                  className="text-left p-3.5 rounded-2xl bg-[#F5F5F7]/80 hover:bg-[#0071E3]/[0.07] border border-black/[0.06] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <Sparkles className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
                    <span className="text-[20px] font-bold tabular-nums text-[#1D1D1F]">{bosOzet.onemliOkunmamis}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium text-[#515154]">Önemli okunmamış</p>
                </button>

                <div className="p-3.5 rounded-2xl bg-[#F5F5F7]/80 border border-black/[0.06]">
                  <div className="flex items-center justify-between">
                    <MailOpen className="w-4 h-4 text-[#515154]" aria-hidden="true" />
                    <span className="text-[20px] font-bold tabular-nums text-[#1D1D1F]">{bosOzet.toplamOkunmamis}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium text-[#515154]">
                    Toplam okunmamış ({bosOzet.hesapSayisi} hesap)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={bosOzet.onGorevler}
                  className="text-left p-3.5 rounded-2xl bg-[#F5F5F7]/80 hover:bg-violet-50 border border-black/[0.06] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <CheckSquare className="w-4 h-4 text-violet-600" aria-hidden="true" />
                    <span className="text-[20px] font-bold tabular-nums text-[#1D1D1F]">{bosOzet.acikGorev}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium text-[#515154]">Açık görev</p>
                </button>

                <button
                  type="button"
                  onClick={bosOzet.onCevapBekleyen}
                  className="text-left p-3.5 rounded-2xl bg-[#F5F5F7]/80 hover:bg-amber-50 border border-black/[0.06] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <Radar className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    <span className="text-[20px] font-bold tabular-nums text-[#1D1D1F]">{bosOzet.cevapBekleyen}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium text-[#515154]">Cevap bekleyen</p>
                </button>
              </div>

              {/* AI Günlük Brifing */}
              <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/70 to-blue-50/50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-violet-600 shrink-0" aria-hidden="true" />
                    <span className="text-[12.5px] font-semibold text-[#1D1D1F]">AI Sabah Brifingi</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void brifingGetir()}
                    disabled={brifingMesgul}
                    className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-[11.5px] font-semibold disabled:opacity-60 transition-colors"
                  >
                    {brifingMesgul ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        Özetleniyor…
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        {brifing ? 'Yenile' : 'Bugünü AI ile Özetle'}
                      </>
                    )}
                  </button>
                </div>
                {brifingHata && <p className="text-[12px] text-red-600">{brifingHata}</p>}
                {brifing ? (
                  <div className="space-y-2">
                    <p className="text-[12.5px] text-[#1D1D1F] leading-relaxed">{brifing.ozet}</p>
                    {brifing.maddeler.length > 0 && (
                      <ul className="space-y-1.5">
                        {brifing.maddeler.map((m) => (
                          <li key={m.iletiId}>
                            <button
                              type="button"
                              onClick={() => onZincirAc(m.iletiId)}
                              className="w-full text-left p-2 rounded-xl bg-white/90 hover:bg-white border border-black/[0.06] hover:border-[#0071E3]/40 transition-all"
                            >
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={cn(
                                    'px-1.5 py-px rounded-full text-[9.5px] font-bold shrink-0',
                                    m.oncelik === 'ACIL'
                                      ? 'bg-red-100 text-red-700'
                                      : m.oncelik === 'YUKSEK'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-blue-100 text-blue-700',
                                  )}
                                >
                                  {m.oncelik}
                                </span>
                                <span className="text-[12px] font-semibold text-[#1D1D1F] truncate">{m.baslik}</span>
                              </div>
                              <p className="mt-0.5 text-[11.5px] text-[#515154] line-clamp-2">{m.aciklama}</p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <p className="text-[12px] text-[#6E6E73]">
                    Son okunmamış önemli iletilerini tek tıkla tarayıp öncelikli yönetici özeti çıkarır.
                  </p>
                )}
              </div>

              {/* Hızlı eylemler */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={bosOzet.onYeni}
                  className="apple-pill-btn inline-flex items-center gap-1.5 h-9 px-4 text-[12.5px] font-semibold"
                >
                  <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  Yeni ileti yaz
                </button>
                <button
                  type="button"
                  onClick={bosOzet.onSenkron}
                  disabled={bosOzet.senkron}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[12.5px] font-semibold text-[#1D1D1F] disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={cn('w-3.5 h-3.5 text-[#0071E3]', bosOzet.senkron && 'animate-spin')} aria-hidden="true" />
                  {bosOzet.senkron ? 'Alınıyor…' : 'Senkronize et'}
                </button>
                {bosOzet.onTriage && (
                  <button
                    type="button"
                    onClick={bosOzet.onTriage}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-[12.5px] font-semibold text-emerald-900 transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    Hızlı Triage
                  </button>
                )}
                {bosOzet.onTakvim && (
                  <button
                    type="button"
                    onClick={bosOzet.onTakvim}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[12.5px] font-semibold text-[#1D1D1F] transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
                    Takvim
                  </button>
                )}
                <button
                  type="button"
                  onClick={bosOzet.onKomutPaleti}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] border border-black/[0.06] text-[12.5px] font-medium text-[#515154] transition-colors"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  Komutlar
                  <kbd className="font-mono text-[11px] font-semibold text-[#1D1D1F]">Ctrl+K</kbd>
                </button>
              </div>

              {/* Klavye kısayolları rehberi */}
              <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-2">
                  Klavye kısayolları
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-[12px] text-[#515154]">
                  <span className="flex items-center justify-between gap-1">
                    <span>Yeni ileti</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">c</kbd>
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span>Ara</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">/</kbd>
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span>Gezin</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">j / k</kbd>
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span>Arşivle</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">e</kbd>
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span>Yanıtla</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">r</kbd>
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span>Kapat</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.08] font-mono text-[11px] font-semibold text-[#1D1D1F]">Esc</kbd>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  const ekler = ileti.ekler.filter((e) => !e.satirIci);
  const kimden = gonderenGorunum(ileti.kimdenAd, ileti.kimdenAdres);
  const bas = (kimden.trim()[0] || '?').toLocaleUpperCase('tr-TR');
  const zincir = ileti.zincir ?? [];
  const cipler = akilliCipler(ileti.konu || '', ileti.metin || ileti.onizleme || '');

  const cipKopyala = (deger: string) => {
    navigator.clipboard?.writeText(deger).then(() => {
      setKopyaCip(deger);
      window.setTimeout(() => setKopyaCip(null), 1800);
    }).catch(() => undefined);
  };

  return (
    <section aria-label="İleti" className="flex flex-col h-full min-h-0 bg-white">
      {ustCubuk}
      <div className="shrink-0 max-h-[50dvh] lg:max-h-[46%] overflow-y-auto px-4 lg:px-6 pt-4 pb-3.5 border-b border-black/[0.05] bg-[#FAFAFC]/60 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="flex-1 min-w-0 text-[19px] lg:text-[21px] font-semibold tracking-tight leading-snug text-[#1D1D1F] [overflow-wrap:anywhere]">
            {ileti.konu || '(konusuz)'}
          </h2>
          {ileti.gelen && (
            <div className="flex flex-wrap items-center gap-1.5">
              <KategoriDegistir
                key={ileti.id}
                iletiId={ileti.id}
                kategori={ileti.kategori}
                kaynak={ileti.kategoriKaynak}
                kimdenAdres={ileti.kimdenAdres}
                gelen={ileti.gelen}
                onDegisti={onKategoriDegisti}
              />
              {ileti.abonelikCikisUrl && (
                <a
                  href={ileti.abonelikCikisUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11.5px] font-semibold text-rose-700 transition-colors"
                >
                  Abonelikten Çık <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onEngelle(ileti.kimdenAdres)}
                title="Bu göndericiden gelenleri hep Gereksiz yap"
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full border border-black/[0.08] bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-[11.5px] font-medium text-[#6E6E73] transition-colors"
              >
                <ShieldBan className="w-3 h-3" aria-hidden="true" />
                Engelle
              </button>
            </div>
          )}
        </div>

        {/* Hatırlatma banner'ı */}
        {ileti.hatirlatmaZamani && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[12px] text-amber-900">
            <Bell className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
            <span className="flex-1">
              Takip hatırlatıcısı: <b>{tamTarih(ileti.hatirlatmaZamani)}</b>
            </span>
            <button
              type="button"
              onClick={() => onHatirlat(null)}
              className="text-[11.5px] font-semibold hover:underline"
            >
              Kaldır
            </button>
          </div>
        )}

        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white text-[15px] font-semibold shadow-xs"
            style={{ backgroundColor: hesap?.renk ?? '#8E8E93' }}
          >
            {bas}
          </span>
          <div className="flex-1 min-w-0 text-[13px] text-[#515154] space-y-0.5">
            <p className="flex flex-wrap items-center gap-1.5 [overflow-wrap:anywhere]">
              <span className="font-semibold text-[#1D1D1F]">{kimden}</span>
              {ileti.kimdenAd && <span className="text-[#6E6E73]"> &lt;{ileti.kimdenAdres}&gt;</span>}
              {ileti.kimdenAdres && (
                <button
                  type="button"
                  onClick={adresKopyala}
                  title="E-posta adresini kopyala"
                  aria-label="E-posta adresini kopyala"
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1D1D1F] transition-colors"
                >
                  {kopyalandi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
              {ileti.gelen && ileti.kimdenAdres && (
                rehberKisi ? (
                  <button
                    type="button"
                    onClick={onRehberAc}
                    title="Rehberde kayıtlı — kartı aç"
                    className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] font-semibold hover:bg-emerald-100 transition-colors"
                  >
                    <UserCheck className="w-3 h-3" aria-hidden="true" />
                    {rehberKisi.vip ? '★ VIP · Rehberde' : 'Rehberde'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onRehbereEkle(
                        (ileti.kimdenAd || ileti.kimdenAdres.split('@')[0] || '').trim(),
                        ileti.kimdenAdres,
                        domainCikar(hesap?.email, hesap?.imzaWeb) || null,
                      )
                    }
                    className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[11px] font-semibold hover:bg-[#0071E3] hover:text-white transition-colors"
                  >
                    <UserPlus className="w-3 h-3" aria-hidden="true" />
                    Rehbere ekle
                  </button>
                )
              )}
              {ileti.kimdenAdres && (
                <button
                  type="button"
                  onClick={() => void baglamToggle(ileti.kimdenAdres)}
                  aria-expanded={baglamAcikAdres === ileti.kimdenAdres.toLowerCase()}
                  title="Bu gönderenle önceki yazışmalar, ekler ve görevler"
                  className={cn(
                    'inline-flex items-center gap-1 h-6 px-2 rounded-full border text-[11px] font-semibold transition-colors',
                    baglamAcikAdres === ileti.kimdenAdres.toLowerCase()
                      ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                      : 'bg-white border-black/[0.09] text-[#515154] hover:border-[#0071E3] hover:text-[#0071E3]',
                  )}
                >
                  <History className="w-3 h-3" aria-hidden="true" />
                  Geçmiş
                </button>
              )}
            </p>
            <p className="[overflow-wrap:anywhere]">
              <span className="text-[#6E6E73]">Kime: </span>
              {ileti.kime || '—'}
            </p>
            {ileti.cc && (
              <p className="[overflow-wrap:anywhere]">
                <span className="text-[#6E6E73]">Cc: </span>
                {ileti.cc}
              </p>
            )}
            {ileti.bcc && (
              <p className="[overflow-wrap:anywhere]">
                <span className="text-[#6E6E73]">Bcc: </span>
                {ileti.bcc}
              </p>
            )}
            <p className="text-[#6E6E73]">
              <time dateTime={ileti.tarih}>{tamTarih(ileti.tarih)}</time>
            </p>
            {hesap && (
              <p className="flex items-center gap-1.5 min-w-0 pt-0.5">
                <SiteLogo
                  email={hesap.email}
                  etiket={hesap.etiket}
                  renk={hesap.renk}
                  logoUrl={hesap.logoUrl}
                  imzaWeb={hesap.imzaWeb}
                  boyut="md"
                />
                <span className="truncate">
                  {ileti.gelen ? 'Alan hesap' : 'Gönderen hesap'}: <span className="font-medium text-[#1D1D1F]">{hesap.etiket}</span> · {hesap.email}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Gönderen Bağlam Kartı (Mini CRM) */}
        {ileti.kimdenAdres && baglamAcikAdres === ileti.kimdenAdres.toLowerCase() && (
          <div className="rounded-2xl border border-black/[0.08] bg-white p-3 space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#1D1D1F] inline-flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
                Gönderen Geçmişi &amp; Bağlam
                {baglamVeri?.adres === ileti.kimdenAdres.toLowerCase() && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#F5F5F7] text-[10.5px] text-[#515154] tabular-nums">
                    {baglamVeri.toplamIleti} ileti
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setBaglamAcikAdres(null)}
                aria-label="Bağlam kartını kapat"
                className="w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {baglamMesgul ? (
              <div className="py-3 flex items-center gap-2 text-[#6E6E73]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0071E3]" aria-hidden="true" />
                Yazışma geçmişi yükleniyor…
              </div>
            ) : baglamVeri && baglamVeri.adres === ileti.kimdenAdres.toLowerCase() ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93]">Son yazışmalar</p>
                  <ul className="space-y-1 max-h-36 overflow-y-auto">
                    {baglamVeri.sonIletiler.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => onZincirAc(m.id)}
                          className={cn(
                            'w-full text-left px-2 py-1 rounded-lg flex items-center justify-between gap-2 transition-colors',
                            m.id === ileti.id
                              ? 'bg-[#0071E3]/10 text-[#0071E3] font-semibold'
                              : 'hover:bg-[#F5F5F7] text-[#1D1D1F]',
                          )}
                        >
                          <span className="truncate">{m.konu || '(konusuz)'}</span>
                          <span className="shrink-0 text-[10.5px] text-[#8E8E93] tabular-nums">{kisaTarih(m.tarih)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-1">
                      Paylaşılan ekler ({baglamVeri.ekler.length})
                    </p>
                    {baglamVeri.ekler.length ? (
                      <div className="flex flex-wrap gap-1">
                        {baglamVeri.ekler.map((e) => (
                          <a
                            key={e.id}
                            href={ekAdresi(e.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 max-w-full px-2 py-0.5 rounded-lg bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[11px] text-[#1D1D1F] transition-colors"
                          >
                            <Paperclip className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-[140px]">{e.dosyaAd}</span>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#8E8E93]">Paylaşılan ek yok.</p>
                    )}
                  </div>
                  {baglamVeri.gorevler.length > 0 && (
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-1">
                        Açık görevler ({baglamVeri.gorevler.length})
                      </p>
                      <ul className="space-y-0.5">
                        {baglamVeri.gorevler.map((g) => (
                          <li key={g.id} className="text-[11.5px] text-[#1D1D1F] truncate">
                            • {g.baslik}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[#6E6E73]">Bağlam bilgisi alınamadı.</p>
            )}
          </div>
        )}

        {/* İleti İçi Akıllı Çipler (OTP · IBAN · Toplantı · Telefon) */}
        {cipler.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {cipler.map((c, idx) =>
              c.tur === 'toplanti' ? (
                <div key={`${c.tur}-${idx}`} className="inline-flex items-center gap-1">
                  <a
                    href={c.deger}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-[11.5px] font-semibold transition-colors"
                  >
                    <Video className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    {c.etiket}
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  {onTakvimeEkle && (
                    <button
                      type="button"
                      onClick={() =>
                        onTakvimeEkle({
                          baslik: ileti.konu || 'Toplantı',
                          konum: c.deger,
                          iletiId: ileti.id,
                          hesapId: ileti.hesapId,
                        })
                      }
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11.5px] font-semibold transition-colors"
                    >
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      Takvime Ekle
                    </button>
                  )}
                </div>
              ) : (
                <button
                  key={`${c.tur}-${idx}`}
                  type="button"
                  onClick={() => cipKopyala(c.deger)}
                  title={`Panoya kopyala: ${c.deger}`}
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#0071E3]/[0.08] hover:bg-[#0071E3]/[0.16] border border-[#0071E3]/20 text-[#0071E3] text-[11.5px] font-semibold transition-colors"
                >
                  {c.tur === 'otp' ? (
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : c.tur === 'iban' ? (
                    <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{c.etiket}</span>
                  {kopyaCip === c.deger ? (
                    <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3 opacity-70" aria-hidden="true" />
                  )}
                </button>
              ),
            )}
          </div>
        )}

        {/* AI Akıllı Analiz + Özet + Özel Not + Görev + CRM Aktar şeridi */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <button
            type="button"
            disabled={!!aiMesgul}
            onClick={() => void akilliAnaliz(Boolean(ileti.aiAnaliz))}
            className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-violet-600 hover:bg-violet-700 text-[12px] font-semibold text-white disabled:opacity-50 transition-colors"
          >
            {aiMesgul === 'analiz' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {ileti.aiAnaliz ? 'AI Yeniden Analiz' : 'AI Akıllı Analiz'}
          </button>
          <button
            type="button"
            disabled={!!aiMesgul}
            onClick={() => void ozetle()}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3]/18 text-[11.5px] font-semibold text-[#0071E3] disabled:opacity-50 transition-colors"
          >
            {aiMesgul === 'ozet' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Özetle
          </button>
          <button
            type="button"
            onClick={() => void onGorevOlustur(ileti.konu || `${kimden} yanıtla`, 'NORMAL', null)}
            title="Bu e-postadan tek tıkla görev oluştur"
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white border border-black/[0.08] hover:border-[#0071E3] hover:text-[#0071E3] text-[11.5px] font-semibold text-[#515154] transition-colors"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#0071E3]" />
            Görev Ekle
          </button>
          <button
            type="button"
            onClick={() => {
              if (notAcikId === ileti.id) {
                setNotAcikId(null);
              } else {
                setNotMetin(ileti.ozelNot || '');
                setNotAcikId(ileti.id);
              }
            }}
            className={cn(
              'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11.5px] font-semibold transition-colors',
              ileti.ozelNot || notAcikId === ileti.id
                ? 'bg-amber-100 border-amber-300 text-amber-950'
                : 'bg-white border-black/[0.08] text-[#515154] hover:border-amber-300 hover:bg-amber-50',
            )}
          >
            <StickyNote className="w-3.5 h-3.5 text-amber-600" />
            {ileti.ozelNot ? 'Özel Not' : 'Not Ekle'}
          </button>
          {ileti.gelen && (
            <button
              type="button"
              disabled={crmMesgul}
              onClick={async () => {
                setCrmMesgul(true);
                try {
                  await onCrmAktar();
                } finally {
                  setCrmMesgul(false);
                }
              }}
              title="Bu e-postayı YSNSOFT Yönetim Paneli Müşteri Taleplerine (CRM) aktar"
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-emerald-50 border border-emerald-200/80 hover:bg-emerald-100 text-[11.5px] font-semibold text-emerald-800 disabled:opacity-50 transition-colors"
            >
              {crmMesgul ? <Loader2 className="w-3 h-3 animate-spin" /> : <Briefcase className="w-3.5 h-3.5" />}
              CRM’e Aktar
            </button>
          )}
          {onTakvimeEkle && (
            <button
              type="button"
              onClick={() =>
                onTakvimeEkle({
                  baslik: ileti.konu || `${kimden} görüşmesi`,
                  iletiId: ileti.id,
                  hesapId: ileti.hesapId,
                })
              }
              title="Bu iletiyi YSNPosta Takvime toplantı/hatırlatma olarak ekle"
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white border border-black/[0.08] hover:border-[#0071E3] hover:text-[#0071E3] text-[11.5px] font-semibold text-[#515154] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
              Takvime Ekle
            </button>
          )}
          {ileti.gelen && (
            <>
              <span className="text-[11px] text-[#8E8E93] px-1">AI Yanıt:</span>
              {([
                ['resmi', 'Resmî'],
                ['samimi', 'Samimi'],
                ['kisa', 'Kısa'],
              ] as const).map(([ton, ad]) => (
                <button
                  key={ton}
                  type="button"
                  disabled={!!aiMesgul}
                  onClick={() => void aiYanit(ton)}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white border border-black/[0.08] hover:border-[#0071E3] hover:text-[#0071E3] text-[11.5px] font-medium text-[#515154] disabled:opacity-50 transition-colors"
                >
                  {aiMesgul === ton && <Loader2 className="w-3 h-3 animate-spin" />}
                  {ad}
                </button>
              ))}
            </>
          )}
        </div>

        {/* İleti içi kişisel yapışkan not (sadece panelde görünür) */}
        {(ileti.ozelNot || notAcikId === ileti.id) && (
          <div className="rounded-2xl bg-amber-50/90 border border-amber-200/90 p-3 text-[12.5px] text-amber-950 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                <StickyNote className="w-3.5 h-3.5" /> Kişisel Not (yalnızca size görünür)
              </span>
              {notAcikId !== ileti.id && (
                <button
                  type="button"
                  onClick={() => {
                    setNotMetin(ileti.ozelNot || '');
                    setNotAcikId(ileti.id);
                  }}
                  className="text-[11.5px] font-semibold text-amber-900 hover:underline"
                >
                  Düzenle
                </button>
              )}
            </div>
            {notAcikId === ileti.id ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={notMetin}
                  onChange={(e) => setNotMetin(e.target.value)}
                  placeholder="Örn: 45.000 TL teklif verildi, Cuma günü aranacak…"
                  className="w-full p-2.5 rounded-xl bg-white border border-amber-300 text-[12.5px] text-[#1D1D1F] focus:outline-none focus:border-amber-500"
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNotAcikId(null)}
                    className="h-7 px-3 rounded-full text-[11.5px] text-amber-900 hover:bg-amber-200/50"
                  >
                    Vazgeç
                  </button>
                  {ileti.ozelNot && (
                    <button
                      type="button"
                      disabled={notKaydediliyor}
                      onClick={async () => {
                        setNotKaydediliyor(true);
                        try {
                          await onNotKaydet(null);
                          setNotAcikId(null);
                        } finally {
                          setNotKaydediliyor(false);
                        }
                      }}
                      className="h-7 px-3 rounded-full text-[11.5px] text-red-700 hover:bg-red-100"
                    >
                      Sil
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={notKaydediliyor}
                    onClick={async () => {
                      setNotKaydediliyor(true);
                      try {
                        await onNotKaydet(notMetin.trim() || null);
                        setNotAcikId(null);
                      } finally {
                        setNotKaydediliyor(false);
                      }
                    }}
                    className="h-7 px-3.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-[11.5px] font-semibold disabled:opacity-50"
                  >
                    {notKaydediliyor ? 'Kaydediliyor…' : 'Notu Kaydet'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="whitespace-pre-wrap leading-relaxed">{ileti.ozelNot}</p>
            )}
          </div>
        )}

        {/* AI Akıllı Analiz Kartı (Cevap Gerekli + Oto Çok Dilli Taslak + Görevler) */}
        {ileti.aiAnaliz && (
          <div className="rounded-2xl bg-gradient-to-br from-violet-50/90 to-[#F8FBFF] border border-violet-200/80 p-3.5 space-y-2.5 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-violet-700">
                <Sparkles className="w-3.5 h-3.5" /> AI Akıllı Analiz
              </span>
              {ileti.aiAnaliz.oncelik === 'ACIL' && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">ACİL</span>
              )}
              {ileti.aiAnaliz.oncelik === 'YUKSEK' && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">YÜKSEK</span>
              )}
              {ileti.aiAnaliz.tonEtiket === 'FIRSAT' && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                  <Flame className="w-3 h-3" /> Sıcak Fırsat
                </span>
              )}
              {ileti.aiAnaliz.tonEtiket === 'HASSAS' && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">Hassas / Risk</span>
              )}
              <span
                className={cn(
                  'ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold',
                  ileti.aiAnaliz.yanitGerekli ? 'bg-blue-100 text-blue-800' : 'bg-black/[0.06] text-[#515154]',
                )}
              >
                {ileti.aiAnaliz.yanitGerekli ? `Cevap Gerekli · ${ileti.aiAnaliz.dil}` : `Bilgilendirme · ${ileti.aiAnaliz.dil}`}
              </span>
            </div>

            <p className="text-[#1D1D1F] leading-relaxed">{ileti.aiAnaliz.ozet}</p>

            {ileti.aiAnaliz.otoTaslak && (
              <div className="rounded-xl bg-white border border-[#0071E3]/20 p-3 space-y-2 shadow-2xs">
                <p className="text-[11px] font-semibold text-[#0071E3]">
                  Hazır AI Yanıt Taslağı ({ileti.aiAnaliz.dil}):
                </p>
                <p className="whitespace-pre-wrap text-[12.5px] text-[#1D1D1F] leading-relaxed">
                  {ileti.aiAnaliz.otoTaslak}
                </p>
                <button
                  type="button"
                  onClick={() => onAiYanitAc(ileti.aiAnaliz!.otoTaslak!)}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#0071E3] hover:bg-[#0062C4] text-white text-[12px] font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" /> Taslağı Düzenle &amp; Gönder
                </button>
              </div>
            )}

            {ileti.aiAnaliz.gorevler.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#515154]">Önerilen Görevler:</p>
                {ileti.aiAnaliz.gorevler.map((grv, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 bg-white rounded-xl border border-black/[0.06] px-2.5 py-1.5">
                    <span className="min-w-0 truncate text-[12px] text-[#1D1D1F]">
                      • {grv.baslik}
                      {grv.sonTarih ? <span className="text-[#6E6E73]"> ({grv.sonTarih})</span> : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onGorevOlustur(grv.baslik, grv.oncelik, grv.sonTarih)}
                      className="shrink-0 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3] text-[#0071E3] hover:text-white text-[11px] font-semibold transition-colors"
                    >
                      <CheckSquare className="w-3 h-3" /> Ekle
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {gecerliOzet && (
          <div className="relative rounded-2xl bg-gradient-to-br from-[#F0F7FF] to-white border border-[#0071E3]/20 p-3 text-[13px] text-[#1D1D1F] shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#0071E3]">
                <Sparkles className="w-3 h-3" /> AI Özeti
              </span>
              <button
                type="button"
                onClick={() => setAiOzet(null)}
                aria-label="Özeti kapat"
                className="w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed text-[12.5px]">{gecerliOzet}</p>
          </div>
        )}

        {aiHata && (
          <p role="alert" className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5">
            {aiHata}
          </p>
        )}

        {/* Konuşma Zinciri (Thread) */}
        {zincir.length > 0 && (
          <div className="rounded-xl border border-black/[0.07] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setZincirAcik((v) => !v)}
              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] font-semibold text-[#1D1D1F] hover:bg-black/[0.02]"
            >
              <MessagesSquare className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
              <span>Bu konuşmada {zincir.length} diğer ileti</span>
              <ChevronDown className={cn('w-3.5 h-3.5 ml-auto text-[#8E8E93] transition-transform', zincirAcik && 'rotate-180')} />
            </button>
            {zincirAcik && (
              <ul className="divide-y divide-black/[0.05] border-t border-black/[0.05]">
                {zincir.map((z) => (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => onZincirAc(z.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-[12px] hover:bg-[#0071E3]/[0.05]"
                    >
                      <span className="font-semibold text-[#1D1D1F] truncate max-w-[30%]">
                        {z.gelen ? gonderenGorunum(z.kimdenAd, z.kimdenAdres) : 'Ben'}
                      </span>
                      <span className="flex-1 min-w-0 truncate text-[#6E6E73]">{z.onizleme || z.konu}</span>
                      <time className="shrink-0 text-[11px] text-[#8E8E93] tabular-nums">{kisaTarih(z.tarih)}</time>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {ekler.length > 0 && (
          <ul aria-label="Ekler" className="flex flex-wrap gap-2">
            {ekler.map((e) => (
              <li key={e.id} className="max-w-full">
                <a
                  href={ekAdresi(e.id)}
                  download={e.ad}
                  className="group flex items-center gap-2 max-w-full min-h-11 lg:min-h-9 pl-3 pr-2 rounded-xl border border-black/[0.08] bg-[#F5F5F7] hover:bg-white hover:border-[#0071E3]/40 text-[13px]"
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                  <span className="min-w-0 truncate max-w-[14rem] text-[#1D1D1F]">{e.ad}</span>
                  <span className="shrink-0 text-[11px] text-[#6E6E73] tabular-nums">{boyutYaz(e.boyut)}</span>
                  <Download className="w-3.5 h-3.5 shrink-0 text-[#6E6E73] group-hover:text-[#0071E3]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <IletiGovdesi key={ileti.id} ileti={ileti} gorselleriGoster={onGorseller} />

      {/* Masaüstü: hızlı şablon yanıt şeridi */}
      {ileti.gelen && (
        <div className="hidden lg:flex shrink-0 items-center gap-1.5 px-5 py-2.5 border-t border-black/[0.06] bg-[#FAFAFC]">
          <button
            type="button"
            onClick={() => onYaz('yanit')}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#0071E3] hover:bg-[#0062C4] text-white text-[12px] font-semibold transition-colors shrink-0"
          >
            <Reply className="w-3.5 h-3.5" aria-hidden="true" />
            Yanıtla
          </button>
          <span className="text-[11px] text-[#8E8E93] px-1 shrink-0">Hızlı şablon:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {HAZIR_SABLONLAR.filter((s) =>
              ['hazir-alindi', 'hazir-bilgi', 'hazir-toplanti', 'hazir-teklif'].includes(s.id),
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  const ad = (ileti.kimdenAd || ileti.kimdenAdres.split('@')[0] || '').trim();
                  const alan = domainCikar(hesap?.email, hesap?.imzaWeb);
                  const web = hesap?.imzaWeb || (alan ? `https://${alan}` : 'https://ysnsoft.com');
                  const doldurulmus = sablonDoldur(s.metin, {
                    ad,
                    hesap: hesap?.etiket || 'YSNSOFT',
                    web,
                  });
                  onAiYanitAc(doldurulmus);
                }}
                className="shrink-0 h-8 px-3 rounded-full bg-white border border-black/[0.08] hover:border-[#0071E3] hover:text-[#0071E3] text-[12px] font-medium text-[#1D1D1F] transition-colors"
              >
                {s.ad}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Telefonda başparmakla erişilen alt çubuk */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 border-t border-black/[0.08] bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {([
          ['yanit', 'Yanıtla', Reply],
          ['tumu', 'Tümünü yanıtla', ReplyAll],
          ['ilet', 'İlet', Forward],
        ] as const).map(([tur, ad, Simge]) => (
          <button key={tur} type="button" onClick={() => onYaz(tur)} className="min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#1D1D1F] active:bg-black/[0.04]">
            <Simge className="w-5 h-5 text-[#0071E3]" aria-hidden="true" />
            {ad}
          </button>
        ))}
      </div>
    </section>
  );
}
