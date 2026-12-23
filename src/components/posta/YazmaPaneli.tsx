'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Calendar,
  ChevronDown,
  Clock,
  Eye,
  FileText,
  Globe,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Monitor,
  Palette,
  Paperclip,
  PenLine,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { GonderYaniti, PostaHesap, PostaSablon, PostaTasarimTema, RehberKisi } from '@/lib/posta/tipler';
import { postaApi, type TakvimAyarKayit, type TakvimEtkinlikKayit } from '@/lib/posta/istemci';
import {
  HAZIR_SABLONLAR,
  sablonDoldur,
  sablonHtmlUret,
  TASARIM_TEMALARI,
} from '@/lib/posta/sablonlar';
import { useOnay } from './Pencere';
import SiteLogo, { domainCikar } from './SiteLogo';
import {
  adresHatasi,
  bosSlotOner,
  boyutYaz,
  cakismaKontrol,
  cn,
  epostaAlani,
  icsDosyasiUret,
  taslakKaydet,
  taslakSil,
  type YazmaBaslangic,
  type YazmaPaketi,
} from './yardimcilar';

const AZAMI_EK = 20 * 1024 * 1024;

const BASLIK: Record<YazmaBaslangic['tur'], string> = {
  yeni: 'Yeni ileti',
  yanit: 'Yanıtla',
  tumu: 'Tümünü yanıtla',
  ilet: 'İlet',
};

function aliciAdiTahmin(kime: string): string {
  const ilk = kime.split(/[,;]/)[0]?.trim() || '';
  if (!ilk) return '';
  const ad = ilk.replace(/<[^>]*>/g, '').replace(/"/g, '').trim();
  if (ad && !ad.includes('@')) return ad;
  const yerel = ilk.split('@')[0]?.replace(/[._-]+/g, ' ').trim() || '';
  if (!yerel) return '';
  return yerel.charAt(0).toLocaleUpperCase('tr-TR') + yerel.slice(1);
}

export default function YazmaPaneli({
  baslangic,
  hesaplar,
  rehber = [],
  kucuk,
  onKucult,
  onAc,
  onKapat,
  onGonderildi,
  onGecikmeliGonder,
  onZamanlandi,
  taslakId,
  onTaslakDegisti,
  baslangicEkler,
}: {
  baslangic: YazmaBaslangic;
  hesaplar: PostaHesap[];
  rehber?: RehberKisi[];
  kucuk: boolean;
  onKucult: () => void;
  onAc: () => void;
  onKapat: () => void;
  onGonderildi: (y: GonderYaniti) => void;
  onGecikmeliGonder?: (form: FormData, ozet: { kime: string; konu: string; paket: YazmaPaketi }) => void;
  onZamanlandi: (zamanIso: string) => void;
  taslakId?: string | null;
  onTaslakDegisti?: () => void;
  baslangicEkler?: File[];
}) {
  const id = useId();
  const [hesapId, setHesapId] = useState<number | null>(baslangic.hesapId);
  const [kime, setKime] = useState(baslangic.kime);
  const [kimeOdak, setKimeOdak] = useState(false);
  const [cc, setCc] = useState(baslangic.cc);
  const [bcc, setBcc] = useState(baslangic.bcc ?? '');
  const [ccAcik, setCcAcik] = useState(!!(baslangic.cc || baslangic.bcc));
  const [konu, setKonu] = useState(baslangic.konu);
  const [metin, setMetin] = useState(baslangic.metin);
  const [tema, setTema] = useState<PostaTasarimTema>(baslangic.tema ?? (baslangic.tur === 'yeni' ? 'kurumsal' : 'yanit'));
  const [ustEtiket, setUstEtiket] = useState(baslangic.ustEtiket ?? '');
  const [butonMetin, setButonMetin] = useState(baslangic.butonMetin ?? '');
  const [butonUrl, setButonUrl] = useState(baslangic.butonUrl ?? '');
  const [butonAcik, setButonAcik] = useState(!!(baslangic.butonMetin || baslangic.butonUrl));
  const [imzaModu, setImzaModu] = useState<'tam' | 'kisa' | 'yok'>(baslangic.imzaModu ?? 'tam');
  const imza = imzaModu === 'tam';
  const [cevirAcik, setCevirAcik] = useState(false);
  const [cevirMesgul, setCevirMesgul] = useState(false);
  const [davetAcik, setDavetAcik] = useState(false);
  const [davetSekme, setDavetSekme] = useState<'yeni' | 'kayitli'>('yeni');
  const [davetBaslik, setDavetBaslik] = useState('');
  const [davetTarih, setDavetTarih] = useState(() => new Date().toISOString().slice(0, 10));
  const [davetSaat, setDavetSaat] = useState('14:00');
  const [davetSure, setDavetSure] = useState(30);
  const [davetTamponOzel, setDavetTamponOzel] = useState<string>('');
  const [davetTakvimeKaydet, setDavetTakvimeKaydet] = useState(true);
  const [davetKonum, setDavetKonum] = useState('');
  const [takvimEtkinlikler, setTakvimEtkinlikler] = useState<TakvimEtkinlikKayit[]>([]);
  const [takvimAyarlar, setTakvimAyarlar] = useState<TakvimAyarKayit>({
    varsayilanTamponDk: 15,
    calismaBaslangic: '09:00',
    calismaBitis: '18:00',
  });
  const [takvimYukleniyor, setTakvimYukleniyor] = useState(false);
  const [aktifTaslakId] = useState<string>(() => taslakId || `taslak-${Date.now()}`);
  const [genis, setGenis] = useState(false);
  const [onizlemeModu, setOnizlemeModu] = useState(false);
  const [onizlemeCihaz, setOnizlemeCihaz] = useState<'masaustu' | 'mobil'>('masaustu');

  const [sablonMenuAcik, setSablonMenuAcik] = useState(false);
  const [sablonKategori, setSablonKategori] = useState<string>('Tümü');
  const [slashSorgu, setSlashSorgu] = useState<string | null>(null);
  const [slashIdx, setSlashIdx] = useState(0);
  const [ozelSablonlar, setOzelSablonlar] = useState<PostaSablon[]>([]);
  const [kaydetAcik, setKaydetAcik] = useState(false);
  const [yeniSablonAd, setYeniSablonAd] = useState('');
  const [sablonMesgul, setSablonMesgul] = useState(false);
  const [sablonBilgi, setSablonBilgi] = useState<string | null>(null);

  const [aiAcik, setAiAcik] = useState(false);
  const [aiTalimat, setAiTalimat] = useState('');
  const [aiMesgul, setAiMesgul] = useState(false);

  const [zamanMenuAcik, setZamanMenuAcik] = useState(false);
  const [ozelZaman, setOzelZaman] = useState('');
  const [zamanMesgul, setZamanMesgul] = useState(false);

  const [dosyalar, setDosyalar] = useState<File[]>(() => baslangicEkler ?? []);
  const [iletEkleri, setIletEkleri] = useState(baslangic.iletEkleri ?? baslangic.kaynakEkSayisi > 0);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const dosyaRef = useRef<HTMLInputElement>(null);
  const metinRef = useRef<HTMLTextAreaElement>(null);
  const kutuRef = useRef<HTMLDivElement>(null);
  const { onayla, pencere } = useOnay();

  // Özel kaydedilmiş şablonları yükle
  useEffect(() => {
    let iptal = false;
    postaApi
      .sablonlar()
      .then((y) => {
        if (!iptal) setOzelSablonlar(y.sablonlar);
      })
      .catch(() => undefined);
    return () => {
      iptal = true;
    };
  }, []);

  const seciliHesap = useMemo(
    () => hesaplar.find((h) => h.id === hesapId) ?? hesaplar[0],
    [hesaplar, hesapId],
  );

  // noreply veya farklı marka domaininden yanıt gönderme koruması
  const gonderenUyari = useMemo(() => {
    if (!seciliHesap) return null;
    const email = seciliHesap.email.toLowerCase();
    const alan = epostaAlani(email);
    const noreplyMi = /^(no-?reply|donotreply|mailer-daemon|bounce)/i.test(email);
    if (noreplyMi) {
      const ayniAlanAlternatif =
        hesaplar.find(
          (h) =>
            h.aktif &&
            h.id !== seciliHesap.id &&
            epostaAlani(h.email) === alan &&
            !/^(no-?reply|donotreply)/i.test(h.email),
        ) ?? hesaplar.find((h) => h.aktif && h.id !== seciliHesap.id && !/^(no-?reply|donotreply)/i.test(h.email));
      return {
        mesaj: `${seciliHesap.email} bir "noreply" adresi — alıcılar bu adrese yanıt veremeyebilir.`,
        oneri: ayniAlanAlternatif ?? null,
      };
    }
    if ((baslangic.tur === 'yanit' || baslangic.tur === 'tumu') && baslangic.hesapId && baslangic.hesapId !== seciliHesap.id) {
      const orijinal = hesaplar.find((h) => h.id === baslangic.hesapId);
      if (orijinal && epostaAlani(orijinal.email) !== alan) {
        return {
          mesaj: `Bu ileti ${orijinal.etiket} (${orijinal.email}) hesabına geldi; şu an farklı bir markadan (${seciliHesap.etiket}) yanıtlıyorsunuz.`,
          oneri: orijinal,
        };
      }
    }
    return null;
  }, [seciliHesap, hesaplar, baslangic.tur, baslangic.hesapId]);

  // Otomatik taslak kaydı (2 sn gecikmeli localStorage)
  useEffect(() => {
    if (!kime.trim() && !konu.trim() && !metin.trim()) return;
    const t = window.setTimeout(() => {
      taslakKaydet({
        id: aktifTaslakId,
        hesapId,
        kime,
        cc,
        bcc,
        konu,
        metin,
        guncelleme: new Date().toISOString(),
      });
      onTaslakDegisti?.();
    }, 2000);
    return () => window.clearTimeout(t);
  }, [aktifTaslakId, hesapId, kime, cc, bcc, konu, metin, onTaslakDegisti]);

  const aiCevirUygula = async (hedefDil: 'EN' | 'DE' | 'RU' | 'AR' | 'TR') => {
    if (cevirMesgul || (!konu.trim() && !metin.trim())) return;
    setCevirMesgul(true);
    setCevirAcik(false);
    setHata(null);
    try {
      const y = await postaApi.aiCevir({ hedefDil, mevcutKonu: konu, mevcutMetin: metin });
      if (y.konu) setKonu(y.konu);
      if (y.metin) setMetin(y.metin);
      setSablonBilgi(`İleti ${hedefDil} diline çevrildi.`);
      window.setTimeout(() => setSablonBilgi(null), 2500);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Çeviri yapılamadı.');
    } finally {
      setCevirMesgul(false);
    }
  };

  // Davet paneli açıldığında mevcut takvim etkinliklerini ve ayarlarını yükle
  useEffect(() => {
    if (!davetAcik) return;
    let iptal = false;
    const t = window.setTimeout(() => {
      setTakvimYukleniyor(true);
      postaApi
        .takvim()
        .then((y) => {
          if (iptal) return;
          setTakvimEtkinlikler(y.etkinlikler);
          if (y.ayarlar) setTakvimAyarlar(y.ayarlar);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!iptal) setTakvimYukleniyor(false);
        });
    }, 0);
    return () => {
      iptal = true;
      window.clearTimeout(t);
    };
  }, [davetAcik]);

  const davetCakisma = useMemo(() => {
    if (!davetAcik || davetSekme !== 'yeni') return { cakismalar: [], oneriler: [] as ReturnType<typeof bosSlotOner> };
    const bas = new Date(`${davetTarih}T${davetSaat}:00`);
    if (Number.isNaN(bas.getTime())) return { cakismalar: [], oneriler: [] as ReturnType<typeof bosSlotOner> };
    const bit = new Date(bas.getTime() + davetSure * 60_000);
    const ozelDk = davetTamponOzel === '' ? null : Number(davetTamponOzel);
    const cakismalar = cakismaKontrol(
      bas.getTime(),
      bit.getTime(),
      ozelDk,
      takvimEtkinlikler,
      takvimAyarlar.varsayilanTamponDk,
    );
    const oneriler = cakismalar.length
      ? bosSlotOner({
          baslangicGun: bas,
          sureDk: davetSure,
          adayTamponDk: ozelDk,
          etkinlikler: takvimEtkinlikler,
          varsayilanTamponDk: takvimAyarlar.varsayilanTamponDk,
          calismaBaslangic: takvimAyarlar.calismaBaslangic,
          calismaBitis: takvimAyarlar.calismaBitis,
          adet: 3,
        })
      : [];
    return { cakismalar, oneriler };
  }, [davetAcik, davetSekme, davetTarih, davetSaat, davetSure, davetTamponOzel, takvimEtkinlikler, takvimAyarlar]);

  const musaitSaatleriOner = () => {
    const basGun = new Date(`${davetTarih}T09:00:00`);
    const slotlar = bosSlotOner({
      baslangicGun: Number.isNaN(basGun.getTime()) ? new Date() : basGun,
      sureDk: davetSure,
      adayTamponDk: davetTamponOzel === '' ? null : Number(davetTamponOzel),
      etkinlikler: takvimEtkinlikler,
      varsayilanTamponDk: takvimAyarlar.varsayilanTamponDk,
      calismaBaslangic: takvimAyarlar.calismaBaslangic,
      calismaBitis: takvimAyarlar.calismaBitis,
      adet: 3,
    });
    if (!slotlar.length) {
      setHata('Önümüzdeki 7 gün içinde uygun boş zaman bulunamadı.');
      return;
    }
    const blok = `\n\nGörüşme için uygun olan 3 zaman dilimim (${davetSure} dk):\n${slotlar.map((s) => `• ${s.etiket}`).join('\n')}\n\nSize en uygun olanı paylaşabilirsiniz.`;
    setMetin((m) => (m ? `${m}${blok}` : blok.trim()));
    if (!konu.trim()) setKonu('Görüşme İçin Uygun Zaman Önerileri');
    setDavetAcik(false);
    setSablonBilgi('Takviminize göre 3 müsait saat dilimi metne eklendi.');
    window.setTimeout(() => setSablonBilgi(null), 3000);
  };

  const kayitliToplantiEkle = (ev: TakvimEtkinlikKayit) => {
    const ics = icsDosyasiUret({
      baslik: ev.baslik,
      baslangicIso: ev.baslangic,
      bitisIso: ev.bitis,
      konum: ev.konum ?? undefined,
      duzenleyen: seciliHesap?.email,
    });
    setDosyalar((cur) => [...cur, ics]);
    const bas = new Date(ev.baslangic);
    const bit = new Date(ev.bitis);
    const sure = Math.max(5, Math.round((bit.getTime() - bas.getTime()) / 60_000));
    const tarihMetin = bas.toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'short' });
    const blok = `\n\n📅 Toplantı Daveti: ${ev.baslik}\n• Tarih: ${tarihMetin} (${sure} dk)${ev.konum ? `\n• Bağlantı / Konum: ${ev.konum}` : ''}\n• Takvim daveti (.ics) eke eklenmiştir.`;
    setMetin((m) => (m ? `${m}${blok}` : blok.trim()));
    if (!konu.trim()) setKonu(`Toplantı Daveti: ${ev.baslik}`);
    if (!kime.trim() && ev.katilimcilar) setKime(ev.katilimcilar);
    setDavetAcik(false);
    setSablonBilgi(`"${ev.baslik}" kayıtlı toplantısı (.ics) eke eklendi.`);
    window.setTimeout(() => setSablonBilgi(null), 3000);
  };

  const davetEkle = () => {
    const baslikStr = davetBaslik.trim() || konu.trim() || 'Toplantı';
    const bas = new Date(`${davetTarih}T${davetSaat}:00`);
    if (Number.isNaN(bas.getTime())) {
      setHata('Geçerli bir toplantı tarihi ve saati seçin.');
      return;
    }
    const bit = new Date(bas.getTime() + davetSure * 60_000);
    const ics = icsDosyasiUret({
      baslik: baslikStr,
      baslangicIso: bas.toISOString(),
      bitisIso: bit.toISOString(),
      konum: davetKonum.trim() || undefined,
      duzenleyen: seciliHesap?.email,
    });
    setDosyalar((cur) => [...cur, ics]);
    const tarihMetin = bas.toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'short' });
    const blok = `\n\n📅 Toplantı Daveti: ${baslikStr}\n• Tarih: ${tarihMetin} (${davetSure} dk)${davetKonum.trim() ? `\n• Bağlantı / Konum: ${davetKonum.trim()}` : ''}\n• Takvim daveti (.ics) eke eklenmiştir.`;
    setMetin((m) => (m ? `${m}${blok}` : blok.trim()));
    if (!konu.trim()) setKonu(`Toplantı Daveti: ${baslikStr}`);
    if (davetTakvimeKaydet) {
      void postaApi
        .takvimEkle({
          baslik: baslikStr,
          baslangic: bas.toISOString(),
          bitis: bit.toISOString(),
          konum: davetKonum.trim() || null,
          katilimcilar: kime.trim() || null,
          tamponDk: davetTamponOzel === '' ? null : Number(davetTamponOzel),
          hesapId: seciliHesap?.id ?? null,
        })
        .then((y) => setTakvimEtkinlikler(y.etkinlikler))
        .catch(() => undefined);
    }
    setDavetAcik(false);
    setSablonBilgi(
      davetTakvimeKaydet
        ? 'Toplantı daveti (.ics) eklendi ve takvime işlendi.'
        : 'Toplantı daveti (.ics) yalnızca bu e-postaya eklendi.',
    );
    window.setTimeout(() => setSablonBilgi(null), 3000);
  };

  const kisaImzaEki = useMemo(() => {
    if (imzaModu !== 'kisa' || !seciliHesap) return '';
    const ad = seciliHesap.gonderenAd || seciliHesap.etiket;
    return `\n\nSaygılarımla,\n${ad} · ${seciliHesap.email}`;
  }, [imzaModu, seciliHesap]);

  const onizlemeHtml = useMemo(
    () =>
      sablonHtmlUret({
        tema,
        konu: konu || '(Konu önizlemesi)',
        metin: (metin || 'İleti içeriğiniz burada görünecek…') + kisaImzaEki,
        hesapEtiket: seciliHesap?.etiket || 'YSNSOFT',
        gonderenAd: seciliHesap?.gonderenAd,
        gonderenEmail: seciliHesap?.email || 'info@ysnsoft.com',
        renk: seciliHesap?.renk || '#0071E3',
        ustEtiket,
        butonMetin,
        butonUrl,
        imza,
        logoUrl: seciliHesap?.logoUrl,
        imzaUnvan: seciliHesap?.imzaUnvan,
        imzaTelefon: seciliHesap?.imzaTelefon,
        imzaWeb: seciliHesap?.imzaWeb,
      }),
    [tema, konu, metin, kisaImzaEki, seciliHesap, ustEtiket, butonMetin, butonUrl, imza],
  );

  const toplamBoyut = useMemo(() => dosyalar.reduce((t, f) => t + f.size, 0), [dosyalar]);
  const kirli =
    metin !== baslangic.metin ||
    kime !== baslangic.kime ||
    konu !== baslangic.konu ||
    cc !== baslangic.cc ||
    !!bcc ||
    dosyalar.length > 0;
  const gonderenler = hesaplar.filter((h) => h.aktif || h.id === baslangic.hesapId);

  // Açılışta ilk boş alana odak: yanıtta metin, yenide alıcı
  useEffect(() => {
    if (kucuk) return;
    const hedef = kutuRef.current?.querySelector<HTMLElement>(
      baslangic.kime ? `#${CSS.escape(id)}-metin` : `#${CSS.escape(id)}-kime`,
    );
    if (hedef) {
      hedef.focus();
      if (hedef instanceof HTMLTextAreaElement) hedef.setSelectionRange(0, 0);
    }
  }, [kucuk, baslangic, id]);

  const sablonUygula = (s: PostaSablon) => {
    const alan = domainCikar(seciliHesap?.email, seciliHesap?.imzaWeb);
    const web = seciliHesap?.imzaWeb || (alan ? `https://${alan}` : 'https://ysnsoft.com');
    const degiskenler = {
      ad: aliciAdiTahmin(kime),
      hesap: seciliHesap?.etiket || 'YSNSOFT',
      web,
    };
    setTema(s.tema);
    setUstEtiket(s.ustEtiket || '');
    if (baslangic.tur === 'yeni' || !konu.trim()) {
      setKonu(sablonDoldur(s.konu, degiskenler));
    }
    const yeniMetin = sablonDoldur(s.metin, degiskenler);
    // Yanıtta alıntının üstüne ekle, yeni iletide doğrudan yerleştir
    setMetin(baslangic.tur !== 'yeni' && metin.trim() ? `${yeniMetin}\n\n${metin}` : yeniMetin);
    setButonMetin(s.butonMetin || '');
    setButonUrl(s.butonUrl ? sablonDoldur(s.butonUrl, degiskenler) : '');
    setButonAcik(Boolean(s.butonMetin || s.butonUrl || s.ustEtiket));
    setImzaModu('tam');
    setSablonMenuAcik(false);
    setSlashSorgu(null);
    setSablonBilgi(`"${s.ad}" şablonu uygulandı.`);
    window.setTimeout(() => setSablonBilgi(null), 3500);
  };

  /** İmleç konumuna metin/blok ekler. */
  const metinEkle = (ek: string, slashSil = false) => {
    const el = metinRef.current;
    const pos = el?.selectionStart ?? metin.length;
    const son = el?.selectionEnd ?? pos;
    let bas = pos;
    if (slashSil) {
      const onceki = metin.slice(0, pos);
      const m = onceki.match(/(?:^|\s)(\/[^\s/]*)$/);
      if (m) bas = pos - m[1].length;
    }
    const yeni = metin.slice(0, bas) + ek + metin.slice(son);
    setMetin(yeni);
    setSlashSorgu(null);
    window.requestAnimationFrame(() => {
      if (el) {
        const yeniPos = bas + ek.length;
        el.focus();
        el.setSelectionRange(yeniPos, yeniPos);
      }
    });
  };

  const slashOgeler = useMemo(() => {
    if (slashSorgu === null) return [];
    const q = slashSorgu.toLocaleLowerCase('tr-TR');
    const bloklar: Array<{ id: string; etiket: string; aciklama: string; tur: 'blok'; ek: string }> = [
      { id: 'blok-bilgi', etiket: '/bilgi · Bilgi Kutusu', aciklama: 'Vurgulu sol çizgili not kutusu ekler', tur: 'blok', ek: '\n> Önemli not veya özet bilginizi buraya yazın.\n' },
      { id: 'blok-tablo', etiket: '/tablo · Özet Tablosu', aciklama: 'Anahtar: Değer satırlarını şık tabloya çevirir', tur: 'blok', ek: '\nKapsam: \nTeslim Süresi: \nTutar: \n' },
      { id: 'blok-madde', etiket: '/madde · Madde Kartı', aciklama: 'Modern kart içinde madde listesi ekler', tur: 'blok', ek: '\n• 1. madde\n• 2. madde\n• 3. madde\n' },
    ];
    const sablonlar = [...ozelSablonlar, ...HAZIR_SABLONLAR].map((s) => ({
      id: `sablon-${s.id}`,
      etiket: `/${s.ad}`,
      aciklama: `${s.kategori} · ${s.konu || 'Şablon'}`,
      tur: 'sablon' as const,
      sablon: s,
    }));
    const hepsi = [...bloklar, ...sablonlar];
    if (!q) return hepsi.slice(0, 7);
    return hepsi.filter((x) => x.etiket.toLocaleLowerCase('tr-TR').includes(q) || x.aciklama.toLocaleLowerCase('tr-TR').includes(q)).slice(0, 7);
  }, [slashSorgu, ozelSablonlar]);

  const kimeOnerileri = useMemo(() => {
    if (!kimeOdak || !rehber.length) return [];
    const sonParca = (kime.split(/[,;]/).pop() || '').trim().toLocaleLowerCase('tr-TR');
    if (!sonParca) return rehber.slice(0, 6);
    return rehber
      .filter(
        (k) =>
          k.ad.toLocaleLowerCase('tr-TR').includes(sonParca) ||
          k.email.toLocaleLowerCase('tr-TR').includes(sonParca) ||
          (k.sirket || '').toLocaleLowerCase('tr-TR').includes(sonParca),
      )
      .slice(0, 6);
  }, [kimeOdak, kime, rehber]);

  const kimeOneriSec = (k: RehberKisi) => {
    const parcalar = kime.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
    if (parcalar.length && !kime.trim().endsWith(',') && !kime.trim().endsWith(';')) parcalar.pop();
    parcalar.push(k.email);
    setKime(parcalar.join(', '));
    setKimeOdak(false);
  };

  const sablonKategorileri = useMemo(() => {
    const k = new Set<string>(['Tümü']);
    if (ozelSablonlar.length) k.add('Özel');
    for (const s of HAZIR_SABLONLAR) k.add(s.kategori);
    return [...k];
  }, [ozelSablonlar]);

  const sablonKaydet = async () => {
    if (!yeniSablonAd.trim() || sablonMesgul) return;
    setSablonMesgul(true);
    try {
      const y = await postaApi.sablonEkle({
        ad: yeniSablonAd.trim(),
        kategori: 'Özel',
        tema,
        ustEtiket: ustEtiket.trim() || null,
        konu: konu.trim(),
        metin,
        butonMetin: butonMetin.trim() || null,
        butonUrl: butonUrl.trim() || null,
      });
      setOzelSablonlar(y.sablonlar);
      setYeniSablonAd('');
      setKaydetAcik(false);
      setSablonBilgi(`"${y.sablon.ad}" şablon olarak kaydedildi.`);
      window.setTimeout(() => setSablonBilgi(null), 3500);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Şablon kaydedilemedi.');
    } finally {
      setSablonMesgul(false);
    }
  };

  const ozelSablonSil = async (sablonId: string) => {
    try {
      const y = await postaApi.sablonSil(sablonId);
      setOzelSablonlar(y.sablonlar);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Şablon silinemedi.');
    }
  };

  const aiCalistir = async (islem: 'yaz' | 'duzelt') => {
    if (aiMesgul) return;
    setAiMesgul(true);
    setHata(null);
    try {
      const y = await postaApi.aiYaz({
        islem,
        talimat: aiTalimat.trim(),
        hesapAd: seciliHesap?.etiket || 'YSNSOFT',
        mevcutKonu: konu,
        mevcutMetin: metin,
      });
      if (y.konu) setKonu(y.konu);
      if (y.metin) setMetin(y.metin);
      setAiAcik(false);
      setAiTalimat('');
      setSablonBilgi(islem === 'duzelt' ? 'Metin yapay zekâ ile iyileştirildi.' : 'AI taslağı oluşturuldu.');
      window.setTimeout(() => setSablonBilgi(null), 3500);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'AI işlemi başarısız.');
    } finally {
      setAiMesgul(false);
    }
  };

  const zamanla = async (zamanIso: string) => {
    if (zamanMesgul || gonderiliyor) return;
    if (!hesapId) return setHata('Gönderen hesabı seçin.');
    const h = adresHatasi(kime, true) ?? adresHatasi(cc, false) ?? adresHatasi(bcc, false);
    if (h) return setHata(h);
    if (!konu.trim() && !metin.trim()) return setHata('Konu ya da metin boş olamaz.');
    if (dosyalar.length > 0) return setHata('Zamanlı gönderim şu an dosya eki olmadan çalışır.');
    setZamanMesgul(true);
    setHata(null);
    try {
      await postaApi.zamanliEkle({
        hesapId,
        kime: kime.trim(),
        cc: cc.trim() || undefined,
        bcc: bcc.trim() || undefined,
        konu: konu.trim(),
        metin: `${metin}${kisaImzaEki}`,
        tema,
        ustEtiket: ustEtiket.trim() || undefined,
        butonMetin: butonMetin.trim() || undefined,
        butonUrl: butonUrl.trim() || undefined,
        imza,
        gonderimZamani: zamanIso,
      });
      setZamanMenuAcik(false);
      // Zamanlanan ileti taslaklarda kalırsa ikinci kez gönderilebiliyordu
      taslakSil(aktifTaslakId);
      onTaslakDegisti?.();
      onZamanlandi(zamanIso);
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'Zamanlanamadı.');
      setZamanMesgul(false);
    }
  };

  const zamanSecenekleri = () => {
    const simdi = new Date();
    const birSaat = new Date(simdi.getTime() + 3_600_000);
    const yarin = new Date(simdi);
    yarin.setDate(yarin.getDate() + 1);
    yarin.setHours(9, 0, 0, 0);
    const pazartesi = new Date(simdi);
    const fark = (8 - pazartesi.getDay()) % 7 || 7;
    pazartesi.setDate(pazartesi.getDate() + fark);
    pazartesi.setHours(9, 0, 0, 0);
    return [
      { ad: '1 saat sonra', iso: birSaat.toISOString() },
      { ad: 'Yarın 09:00', iso: yarin.toISOString() },
      { ad: 'Pazartesi 09:00', iso: pazartesi.toISOString() },
    ];
  };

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
    if (
      kirli &&
      !(await onayla({
        baslik: 'Taslak silinsin mi?',
        metin: 'Yazdıklarınız ve eklediğiniz dosyalar kaybolacak.',
        evet: 'Taslağı sil',
        tehlikeli: true,
      }))
    )
      return;
    taslakSil(aktifTaslakId);
    onTaslakDegisti?.();
    onKapat();
  };

  const gonder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gonderiliyor) return;
    if (!hesapId) return setHata('Gönderen hesabı seçin.');
    const h = adresHatasi(kime, true) ?? adresHatasi(cc, false) ?? adresHatasi(bcc, false);
    if (h) return setHata(h);
    if (
      !konu.trim() &&
      !(await onayla({ baslik: 'Konusuz gönderilsin mi?', metin: 'İletinin konu satırı boş.', evet: 'Yine de gönder' }))
    )
      return;

    // Unutulan ek kontrolü (alıntı hariç ana gövdede ek/dosya/fatura/pdf geçiyorsa uyar)
    const anaMetin = metin.split(/\n---\s/)[0] || metin;
    const ekBahsi = /\b(ekte|ektedir|ekli|ekledim|ekliyorum|ekindeki|ekinde|attached|attachment|ek\s+dosya|pdf\s+dosya|fatura(?:nız|mız|yı)?\s+ek)\b/i.test(anaMetin);
    const ekMevcut = dosyalar.length > 0 || (baslangic.tur === 'ilet' && iletEkleri && baslangic.kaynakEkSayisi > 0);
    if (
      ekBahsi &&
      !ekMevcut &&
      !(await onayla({
        baslik: 'Dosya eklemeyi unuttunuz mu?',
        metin: 'Mesajınızda ek/dosyadan söz ediliyor ancak henüz eklenmiş dosya yok.',
        evet: 'Eksiz gönder',
      }))
    )
      return;

    const form = new FormData();
    form.set('hesapId', String(hesapId));
    form.set('kime', kime.trim());
    if (cc.trim()) form.set('cc', cc.trim());
    if (bcc.trim()) form.set('bcc', bcc.trim());
    form.set('konu', konu.trim());
    form.set('metin', metin);
    form.set('tema', tema);
    if (ustEtiket.trim()) form.set('ustEtiket', ustEtiket.trim());
    if (butonMetin.trim() && butonUrl.trim()) {
      form.set('butonMetin', butonMetin.trim());
      form.set('butonUrl', butonUrl.trim());
    }
    if (imza) form.set('imza', '1');
    if (kisaImzaEki) form.set('metin', `${metin}${kisaImzaEki}`);
    if (baslangic.kaynakId) {
      form.set('yanitlananId', String(baslangic.kaynakId));
      form.set('tur', baslangic.tur === 'ilet' ? 'ilet' : 'yanit');
      if (baslangic.tur === 'ilet' && iletEkleri) form.set('iletEkleri', '1');
    }
    for (const f of dosyalar) form.append('ekler', f, f.name);

    // 8 saniyelik Geri Al (Undo Send) desteği
    if (onGecikmeliGonder) {
      // Taslak, ileti gerçekten gidene kadar durur (sayfa yenilenirse yazılanlar kaybolmasın); gidince ana ekran siler
      taslakKaydet({ id: aktifTaslakId, hesapId, kime, cc, bcc, konu, metin, guncelleme: new Date().toISOString() });
      onTaslakDegisti?.();
      onGecikmeliGonder(form, {
        kime: kime.trim(),
        konu: konu.trim() || '(konusuz)',
        paket: {
          b: { ...baslangic, hesapId, kime: kime.trim(), cc: cc.trim(), bcc: bcc.trim(), konu: konu.trim(), metin, tema, ustEtiket, butonMetin, butonUrl, imzaModu, iletEkleri },
          ekler: dosyalar,
          taslakId: aktifTaslakId,
        },
      });
      return;
    }

    setGonderiliyor(true);
    setHata(null);
    try {
      const y = await postaApi.gonder(form);
      taslakSil(aktifTaslakId);
      onTaslakDegisti?.();
      onGonderildi(y);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Gönderilemedi.');
      setGonderiliyor(false);
    }
  };

  const alan =
    'w-full min-w-0 bg-transparent border-0 px-0 py-2 text-[15px] lg:text-[13.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none focus-visible:outline-none';
  const satir = 'flex items-center gap-2 border-b border-black/[0.06] px-4 focus-within:border-[#0071E3]';

  if (kucuk) {
    return (
      <div className="fixed z-40 right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-4 lg:right-6 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center gap-1 pl-4 pr-1 py-1 rounded-full bg-[#1D1D1F] text-white shadow-lg">
          <button
            type="button"
            onClick={onAc}
            className="min-h-11 min-w-0 truncate text-[13px] font-medium text-left max-w-[16rem]"
          >
            Taslak: {konu.trim() || BASLIK[baslangic.tur]}
          </button>
          <button
            type="button"
            onClick={vazgec}
            aria-label="Taslağı sil"
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {pencere}
      </div>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={cn('fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]', !genis && 'lg:hidden')}
        onClick={genis ? () => setGenis(false) : onKucult}
      />
      <div
        ref={kutuRef}
        role="dialog"
        aria-label={BASLIK[baslangic.tur]}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            if (sablonMenuAcik) setSablonMenuAcik(false);
            else if (kaydetAcik) setKaydetAcik(false);
            else onKucult();
          }
        }}
        className={cn(
          'fixed z-50 flex flex-col bg-white text-[#1D1D1F] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.35)] border border-black/[0.08] transition-all',
          'inset-x-0 bottom-0 top-[max(1rem,env(safe-area-inset-top))] rounded-t-3xl',
          genis
            ? 'lg:inset-6 lg:m-auto lg:max-w-5xl lg:max-h-[90dvh] lg:rounded-3xl'
            : 'lg:inset-auto lg:right-6 lg:bottom-0 lg:w-[620px] lg:h-[min(700px,88dvh)] lg:rounded-t-2xl lg:rounded-b-none',
        )}
      >
        {/* Üst başlık */}
        <div className="shrink-0 flex items-center gap-1 pl-4 pr-2 py-1.5 border-b border-black/[0.06] bg-[#F5F5F7] rounded-t-3xl lg:rounded-t-2xl">
          <Sparkles className="w-4 h-4 text-[#0071E3] shrink-0" aria-hidden="true" />
          <h2 className="flex-1 min-w-0 truncate text-[14.5px] font-semibold pl-1">{BASLIK[baslangic.tur]}</h2>
          <button
            type="button"
            onClick={() => setGenis((v) => !v)}
            aria-label={genis ? 'Küçük pencere' : 'Geniş stüdyo görünümü (canlı önizleme)'}
            title={genis ? 'Küçük pencere' : 'Geniş stüdyo görünümü (canlı önizleme)'}
            className="hidden lg:flex w-8 h-8 items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.07]"
          >
            {genis ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onKucult}
            aria-label="Küçült (taslak korunur)"
            title="Küçült (taslak korunur)"
            className="w-10 h-10 lg:w-8 lg:h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.07]"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={vazgec}
            aria-label="Kapat"
            title="Kapat"
            className="w-10 h-10 lg:w-8 lg:h-8 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.07]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={gonder} className="flex-1 min-h-0 flex flex-col" noValidate>
          {/* Alıcı ve Konu alanları */}
          <div className="shrink-0">
            <div className={satir}>
              <label htmlFor={`${id}-kimden`} className="w-14 shrink-0 text-[12.5px] text-[#6E6E73]">
                Kimden
              </label>
              {seciliHesap && (
                <SiteLogo
                  email={seciliHesap.email}
                  etiket={seciliHesap.etiket}
                  renk={seciliHesap.renk}
                  logoUrl={seciliHesap.logoUrl}
                  imzaWeb={seciliHesap.imzaWeb}
                  boyut="sm"
                />
              )}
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
            {gonderenUyari && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-amber-50 border-b border-amber-200/80 text-[12px] text-amber-900">
                <span className="flex items-center gap-1.5 min-w-0">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>{gonderenUyari.mesaj}</span>
                </span>
                {gonderenUyari.oneri && (
                  <button
                    type="button"
                    onClick={() => setHesapId(gonderenUyari.oneri!.id)}
                    className="shrink-0 h-7 px-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-[11.5px] font-semibold transition-colors"
                  >
                    {gonderenUyari.oneri.email} ile gönder
                  </button>
                )}
              </div>
            )}
            <div className={cn(satir, 'relative')}>
              <label htmlFor={`${id}-kime`} className="w-14 shrink-0 text-[12.5px] text-[#6E6E73]">
                Kime
              </label>
              <input
                id={`${id}-kime`}
                type="text"
                inputMode="email"
                autoComplete="off"
                value={kime}
                onFocus={() => setKimeOdak(true)}
                onBlur={() => window.setTimeout(() => setKimeOdak(false), 150)}
                onChange={(e) => {
                  setKime(e.target.value);
                  setKimeOdak(true);
                }}
                className={alan}
                placeholder="ad@ornek.com veya rehberden ad yazın…"
              />
              {kimeOnerileri.length > 0 && (
                <div className="absolute left-4 right-4 top-full z-40 mt-1 rounded-2xl border border-black/[0.1] bg-white p-1.5 shadow-xl max-h-56 overflow-y-auto">
                  {kimeOnerileri.map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        kimeOneriSec(k);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-[#0071E3]/[0.08] flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="min-w-0 truncate text-[12.5px] font-semibold text-[#1D1D1F]">
                        {k.vip ? '★ ' : ''}
                        {k.ad}
                        {k.sirket ? <span className="font-normal text-[#6E6E73]"> · {k.sirket}</span> : null}
                      </span>
                      <span className="shrink-0 text-[11.5px] text-[#6E6E73]">{k.email}</span>
                    </button>
                  ))}
                </div>
              )}
              {!ccAcik && (
                <button
                  type="button"
                  onClick={() => setCcAcik(true)}
                  className="shrink-0 flex items-center gap-0.5 h-8 px-2 rounded-full text-[12px] text-[#515154] hover:bg-black/[0.05]"
                >
                  Cc/Bcc <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            {ccAcik && (
              <>
                <div className={satir}>
                  <label htmlFor={`${id}-cc`} className="w-14 shrink-0 text-[12.5px] text-[#6E6E73]">
                    Cc
                  </label>
                  <input
                    id={`${id}-cc`}
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={cc}
                    onChange={(e) => setCc(e.target.value)}
                    className={alan}
                  />
                </div>
                <div className={satir}>
                  <label htmlFor={`${id}-bcc`} className="w-14 shrink-0 text-[12.5px] text-[#6E6E73]">
                    Bcc
                  </label>
                  <input
                    id={`${id}-bcc`}
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={bcc}
                    onChange={(e) => setBcc(e.target.value)}
                    className={alan}
                  />
                </div>
              </>
            )}
            <div className={satir}>
              <label htmlFor={`${id}-konu`} className="w-14 shrink-0 text-[12.5px] text-[#6E6E73]">
                Konu
              </label>
              <input
                id={`${id}-konu`}
                type="text"
                value={konu}
                onChange={(e) => setKonu(e.target.value)}
                placeholder="E-posta başlığı"
                className={alan}
              />
            </div>

            {/* Şablon + Tema + CTA + Önizleme stüdyo çubuğu */}
            <div className="relative flex flex-wrap items-center gap-1.5 px-3 py-2 border-b border-black/[0.06] bg-[#FAFAFC]">
              {/* Hazır Şablonlar seçici */}
              <button
                type="button"
                onClick={() => {
                  setSablonMenuAcik((v) => !v);
                  setKaydetAcik(false);
                  setAiAcik(false);
                }}
                aria-expanded={sablonMenuAcik}
                className={cn(
                  'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[12px] font-semibold transition-colors',
                  sablonMenuAcik
                    ? 'bg-[#0071E3] text-white'
                    : 'bg-[#0071E3]/10 text-[#0071E3] hover:bg-[#0071E3]/18',
                )}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Şablonlar
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              </button>

              {/* AI ile Yaz / Düzelt */}
              <button
                type="button"
                onClick={() => {
                  setAiAcik((v) => !v);
                  setSablonMenuAcik(false);
                  setKaydetAcik(false);
                }}
                aria-expanded={aiAcik}
                className={cn(
                  'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[12px] font-semibold transition-colors',
                  aiAcik
                    ? 'bg-violet-600 text-white'
                    : 'bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-200/70',
                )}
              >
                <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                AI Yaz
              </button>

              {/* Çok Dilli Çeviri (EN / DE / RU / AR / TR) */}
              <div className="relative">
                <button
                  type="button"
                  disabled={cevirMesgul}
                  onClick={() => {
                    setCevirAcik((v) => !v);
                    setDavetAcik(false);
                    setSablonMenuAcik(false);
                    setAiAcik(false);
                  }}
                  aria-expanded={cevirAcik}
                  title="İletiyi başka dile çevir"
                  className={cn(
                    'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11.5px] font-semibold transition-colors',
                    cevirAcik
                      ? 'bg-[#0071E3] text-white border-[#0071E3]'
                      : 'bg-white border-black/[0.08] text-[#515154] hover:bg-black/[0.04]',
                  )}
                >
                  {cevirMesgul ? <Loader2 className="w-3 h-3 animate-spin" /> : <Globe className="w-3 h-3 text-[#0071E3]" />}
                  Çevir
                </button>
                {cevirAcik && (
                  <div className="absolute left-0 top-full mt-1 z-30 w-36 rounded-xl border border-black/[0.09] bg-white p-1 shadow-xl text-[12px]">
                    {(
                      [
                        ['EN', 'İngilizce (EN)'],
                        ['DE', 'Almanca (DE)'],
                        ['RU', 'Rusça (RU)'],
                        ['AR', 'Arapça (AR)'],
                        ['TR', 'Türkçe (TR)'],
                      ] as const
                    ).map(([kod, ad]) => (
                      <button
                        key={kod}
                        type="button"
                        onClick={() => void aiCevirUygula(kod)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#0071E3]/[0.08] hover:text-[#0071E3] font-medium transition-colors"
                      >
                        {ad}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Toplantı Daveti (.ics) */}
              <button
                type="button"
                onClick={() => {
                  setDavetAcik((v) => !v);
                  setCevirAcik(false);
                  setSablonMenuAcik(false);
                  setAiAcik(false);
                }}
                aria-expanded={davetAcik}
                title="Toplantı daveti (.ics takvim eki) oluştur"
                className={cn(
                  'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11.5px] font-semibold transition-colors',
                  davetAcik
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white border-black/[0.08] text-[#515154] hover:bg-black/[0.04]',
                )}
              >
                <Calendar className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                Davet
              </button>

              {/* Tema seçici */}
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-black/[0.05]" role="radiogroup" aria-label="Tasarım teması">
                {TASARIM_TEMALARI.map((t) => {
                  const aktif = tema === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      title={t.aciklama}
                      onClick={() => setTema(t.id)}
                      className={cn(
                        'inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11.5px] font-medium transition-all',
                        aktif ? 'bg-white text-[#1D1D1F] shadow-xs font-semibold' : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                      )}
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.onizlemeRenk }} />
                      {t.ad}
                    </button>
                  );
                })}
              </div>

              {/* CTA Buton & Üst Etiket aç/kapa */}
              {tema !== 'duz' && (
                <button
                  type="button"
                  onClick={() => setButonAcik((v) => !v)}
                  aria-pressed={butonAcik}
                  title="Eylem butonu ve üst etiket ekle"
                  className={cn(
                    'inline-flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11.5px] font-medium transition-colors',
                    butonAcik || butonMetin
                      ? 'border-[#0071E3]/40 bg-[#0071E3]/[0.07] text-[#0071E3]'
                      : 'border-black/[0.08] bg-white text-[#515154] hover:bg-black/[0.04]',
                  )}
                >
                  <Link2 className="w-3 h-3" aria-hidden="true" />
                  Buton
                </button>
              )}

              {/* İmza Modu (Tam / Kısa / Yok) */}
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-black/[0.05] text-[11px]" role="radiogroup" aria-label="İmza modu">
                {(
                  [
                    ['tam', 'Tam İmza'],
                    ['kisa', 'Kısa'],
                    ['yok', 'Yok'],
                  ] as const
                ).map(([mod, ad]) => (
                  <button
                    key={mod}
                    type="button"
                    role="radio"
                    aria-checked={imzaModu === mod}
                    onClick={() => setImzaModu(mod)}
                    className={cn(
                      'h-6 px-2 rounded-full font-medium transition-all',
                      imzaModu === mod ? 'bg-white text-[#1D1D1F] shadow-xs font-semibold' : 'text-[#6E6E73] hover:text-[#1D1D1F]',
                    )}
                  >
                    {ad}
                  </button>
                ))}
              </div>

              {/* Şablon kaydet + Önizle */}
              <div className="ml-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setKaydetAcik((v) => !v);
                    setSablonMenuAcik(false);
                  }}
                  title="Bu tasarımı şablon olarak kaydet"
                  className="inline-flex items-center gap-1 h-7 px-2 rounded-full text-[11.5px] font-medium text-[#515154] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Kaydet</span>
                </button>
                {!genis && (
                  <button
                    type="button"
                    onClick={() => setOnizlemeModu((v) => !v)}
                    aria-pressed={onizlemeModu}
                    className={cn(
                      'inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[11.5px] font-semibold transition-colors',
                      onizlemeModu
                        ? 'bg-[#1D1D1F] text-white'
                        : 'bg-white border border-black/[0.1] text-[#1D1D1F] hover:bg-black/[0.04]',
                    )}
                  >
                    {onizlemeModu ? (
                      <>
                        <PenLine className="w-3 h-3" aria-hidden="true" /> Düzenle
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" aria-hidden="true" /> Önizle
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Toplantı Daveti (.ics) + Takvim Çakışma & Kayıtlı Seçim */}
              {davetAcik && (
                <div className="w-full mt-1 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2 text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-white border border-black/[0.08]">
                      <button
                        type="button"
                        onClick={() => setDavetSekme('yeni')}
                        className={cn(
                          'h-6 px-2.5 rounded-full text-[11px] font-semibold transition-colors',
                          davetSekme === 'yeni' ? 'bg-emerald-600 text-white' : 'text-[#515154] hover:text-[#1D1D1F]',
                        )}
                      >
                        Yeni Toplantı
                      </button>
                      <button
                        type="button"
                        onClick={() => setDavetSekme('kayitli')}
                        className={cn(
                          'h-6 px-2.5 rounded-full text-[11px] font-semibold transition-colors',
                          davetSekme === 'kayitli' ? 'bg-emerald-600 text-white' : 'text-[#515154] hover:text-[#1D1D1F]',
                        )}
                      >
                        Kayıtlıdan Seç ({takvimEtkinlikler.filter((e) => e.durum !== 'IPTAL').length})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={musaitSaatleriOner}
                      className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-white hover:bg-violet-50 border border-violet-200 text-violet-700 text-[11px] font-semibold transition-colors"
                    >
                      <Sparkles className="w-3 h-3" />
                      Müsait 3 Saat Öner
                    </button>
                  </div>

                  {davetSekme === 'kayitli' ? (
                    takvimYukleniyor ? (
                      <div className="py-3 flex items-center gap-1.5 text-[#515154]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                        Takvim yükleniyor…
                      </div>
                    ) : takvimEtkinlikler.filter((e) => e.durum !== 'IPTAL').length === 0 ? (
                      <p className="py-2 text-[#6E6E73]">Takvimde kayıtlı toplantı yok. &ldquo;Yeni Toplantı&rdquo; sekmesinden oluşturabilirsiniz.</p>
                    ) : (
                      <ul className="max-h-36 overflow-y-auto divide-y divide-black/[0.06] rounded-lg bg-white border border-black/[0.07]">
                        {takvimEtkinlikler
                          .filter((e) => e.durum !== 'IPTAL')
                          .map((ev) => (
                            <li key={ev.id} className="px-2.5 py-1.5 flex items-center justify-between gap-2 hover:bg-[#F5F5F7]">
                              <div className="min-w-0">
                                <p className="font-semibold text-[#1D1D1F] truncate">{ev.baslik}</p>
                                <p className="text-[11px] text-[#6E6E73] truncate">
                                  {new Date(ev.baslangic).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}
                                  {ev.konum ? ` · ${ev.konum}` : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => kayitliToplantiEkle(ev)}
                                className="shrink-0 h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                              >
                                Ekle (.ics)
                              </button>
                            </li>
                          ))}
                      </ul>
                    )
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                        <input
                          type="text"
                          value={davetBaslik}
                          onChange={(e) => setDavetBaslik(e.target.value)}
                          placeholder="Toplantı başlığı"
                          className="sm:col-span-2 h-8 px-2.5 rounded-lg bg-white border border-black/[0.08] focus:border-emerald-600 focus:outline-none"
                        />
                        <input
                          type="date"
                          value={davetTarih}
                          onChange={(e) => setDavetTarih(e.target.value)}
                          className="h-8 px-2 rounded-lg bg-white border border-black/[0.08] focus:border-emerald-600 focus:outline-none"
                        />
                        <input
                          type="time"
                          value={davetSaat}
                          onChange={(e) => setDavetSaat(e.target.value)}
                          className="h-8 px-2 rounded-lg bg-white border border-black/[0.08] focus:border-emerald-600 focus:outline-none"
                        />
                        <select
                          value={davetSure}
                          onChange={(e) => setDavetSure(Number(e.target.value))}
                          className="h-8 px-1.5 rounded-lg bg-white border border-black/[0.08] focus:border-emerald-600 focus:outline-none"
                        >
                          <option value={15}>15 dk</option>
                          <option value={30}>30 dk</option>
                          <option value={45}>45 dk</option>
                          <option value={60}>1 saat</option>
                          <option value={90}>1,5 saat</option>
                        </select>
                      </div>

                      {/* Canlı çakışma uyarısı */}
                      {davetCakisma.cakismalar.length > 0 && (
                        <div className="rounded-lg bg-amber-50 border border-amber-300/80 p-2 space-y-1 text-[11.5px] text-amber-900">
                          <div className="flex items-start gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              {davetCakisma.cakismalar.slice(0, 2).map((c, idx) => (
                                <p key={idx}>
                                  <b>{c.etkinlik.baslik}</b> ({new Date(c.etkinlik.baslangic).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}–
                                  {new Date(c.etkinlik.bitis).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}) ile{' '}
                                  {c.tur === 'dogrudan' ? 'çakışıyor!' : `${c.uygulananTamponDk} dk ara süre ihlali!`}
                                </p>
                              ))}
                            </div>
                          </div>
                          {davetCakisma.oneriler.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              <span className="text-[10.5px] font-semibold">Uygun saat seç:</span>
                              {davetCakisma.oneriler.map((s) => (
                                <button
                                  key={s.etiket}
                                  type="button"
                                  onClick={() => {
                                    setDavetTarih(s.tarihStr);
                                    setDavetSaat(s.saatStr);
                                  }}
                                  className="px-2 py-0.5 rounded-full bg-white border border-amber-300 hover:bg-amber-100 text-[11px] font-semibold text-amber-900"
                                >
                                  {s.etiket}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="text"
                          value={davetKonum}
                          onChange={(e) => setDavetKonum(e.target.value)}
                          placeholder="Meet / Zoom linki veya adres"
                          className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white border border-black/[0.08] focus:border-emerald-600 focus:outline-none"
                        />
                        <select
                          value={davetTamponOzel}
                          onChange={(e) => setDavetTamponOzel(e.target.value)}
                          title="Bu toplantı sonrası ara süre"
                          className="h-8 px-2 rounded-lg bg-white border border-black/[0.08] text-[11.5px] focus:border-emerald-600 focus:outline-none"
                        >
                          <option value="">Ara: {takvimAyarlar.varsayilanTamponDk} dk</option>
                          <option value="0">Ara: 0 dk</option>
                          <option value="15">Ara: 15 dk</option>
                          <option value="30">Ara: 30 dk</option>
                          <option value="45">Ara: 45 dk</option>
                          <option value="60">Ara: 60 dk</option>
                        </select>
                        <label className="inline-flex items-center gap-1 text-[11.5px] text-[#1D1D1F] cursor-pointer px-1">
                          <input
                            type="checkbox"
                            checked={davetTakvimeKaydet}
                            onChange={(e) => setDavetTakvimeKaydet(e.target.checked)}
                            className="w-3.5 h-3.5 accent-emerald-600"
                          />
                          Takvime işle
                        </label>
                        <button
                          type="button"
                          onClick={davetEkle}
                          className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
                        >
                          .ics Ekle
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Şablonlar Açılır Galeri */}
              {sablonMenuAcik && (
                <div
                  role="dialog"
                  aria-label="Hazır e-posta şablonları"
                  className="absolute left-3 right-3 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-2xl border border-black/[0.1] bg-white p-3 shadow-[0_18px_48px_rgba(0,0,0,0.18)] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-[#0071E3]" /> Hazır & Özel Şablonlar
                    </span>
                    <button
                      type="button"
                      onClick={() => setSablonMenuAcik(false)}
                      className="w-6 h-6 flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-black/[0.06]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Kategori sekmeleri */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    {sablonKategorileri.map((kat) => (
                      <button
                        key={kat}
                        type="button"
                        onClick={() => setSablonKategori(kat)}
                        className={cn(
                          'shrink-0 h-6 px-2.5 rounded-full text-[11px] font-semibold transition-colors',
                          sablonKategori === kat
                            ? 'bg-[#1D1D1F] text-white'
                            : 'bg-black/[0.05] text-[#515154] hover:bg-black/[0.09]',
                        )}
                      >
                        {kat}
                      </button>
                    ))}
                  </div>

                  {ozelSablonlar.length > 0 && (sablonKategori === 'Tümü' || sablonKategori === 'Özel') && (
                    <div className="space-y-1">
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
                        Kayıtlı Şablonlarım ({ozelSablonlar.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {ozelSablonlar.map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center gap-1 rounded-xl border border-black/[0.07] bg-[#F5F5F7]/70 hover:border-[#0071E3]/50 hover:bg-[#0071E3]/[0.04] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => sablonUygula(s)}
                              className="flex-1 min-w-0 text-left px-2.5 py-2"
                            >
                              <span className="block truncate text-[12.5px] font-semibold text-[#1D1D1F]">{s.ad}</span>
                              <span className="block truncate text-[11px] text-[#6E6E73]">{s.konu || '(konusuz)'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void ozelSablonSil(s.id)}
                              aria-label={`${s.ad} şablonunu sil`}
                              className="w-7 h-7 mr-1 flex items-center justify-center rounded-full text-[#8E8E93] hover:bg-red-50 hover:text-red-600 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {sablonKategori !== 'Özel' && (
                    <div className="space-y-1">
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
                        Hazır Pro Şablonlar
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {HAZIR_SABLONLAR.filter((s) => sablonKategori === 'Tümü' || s.kategori === sablonKategori).map((s) => {
                          const temaRenk = TASARIM_TEMALARI.find((t) => t.id === s.tema)?.onizlemeRenk ?? '#0071E3';
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => sablonUygula(s)}
                              className="group relative overflow-hidden text-left px-3 py-2 rounded-xl border border-black/[0.07] bg-white hover:border-[#0071E3] hover:bg-[#0071E3]/[0.04] transition-all"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 bottom-0 w-1"
                                style={{ backgroundColor: temaRenk }}
                              />
                              <span className="flex items-center justify-between gap-2 pl-1">
                                <span className="truncate text-[12.5px] font-semibold text-[#1D1D1F]">{s.ad}</span>
                                <span className="shrink-0 rounded-full bg-black/[0.05] px-1.5 py-px text-[10px] font-medium text-[#515154]">
                                  {s.kategori}
                                </span>
                              </span>
                              <span className="block truncate text-[11px] text-[#6E6E73] mt-0.5 pl-1">{s.konu}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Şablon Kaydet mini kutusu */}
              {kaydetAcik && (
                <div className="absolute left-3 right-3 sm:left-auto sm:right-3 top-full z-30 mt-1.5 sm:w-72 rounded-2xl border border-black/[0.1] bg-white p-3 shadow-xl space-y-2">
                  <p className="text-[12px] font-semibold text-[#1D1D1F]">Şablon olarak kaydet</p>
                  <input
                    type="text"
                    value={yeniSablonAd}
                    onChange={(e) => setYeniSablonAd(e.target.value)}
                    placeholder="Örn: Web Teklif Şablonum"
                    className="w-full h-9 px-3 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-[13px] focus:bg-white focus:border-[#0071E3] focus:outline-none"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setKaydetAcik(false)}
                      className="h-8 px-3 rounded-full text-[12px] text-[#515154] hover:bg-black/[0.05]"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="button"
                      disabled={!yeniSablonAd.trim() || sablonMesgul}
                      onClick={() => void sablonKaydet()}
                      className="h-8 px-3.5 rounded-full bg-[#0071E3] text-white text-[12px] font-semibold disabled:opacity-45"
                    >
                      {sablonMesgul ? 'Kaydediliyor…' : 'Kaydet'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* AI Yazma / Düzeltme çubuğu */}
            {aiAcik && (
              <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-violet-200/70 bg-violet-50/60 text-[12px]">
                <input
                  type="text"
                  value={aiTalimat}
                  onChange={(e) => setAiTalimat(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && aiTalimat.trim()) {
                      e.preventDefault();
                      void aiCalistir('yaz');
                    }
                  }}
                  placeholder="Ne yazayım? Örn: Yarınki toplantıyı perşembe 14:00'e erteleyelim…"
                  className="flex-1 min-w-[12rem] h-8 px-3 rounded-lg bg-white border border-violet-200 focus:border-violet-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={aiMesgul || !aiTalimat.trim()}
                  onClick={() => void aiCalistir('yaz')}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold disabled:opacity-45"
                >
                  {aiMesgul ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Oluştur
                </button>
                {metin.trim() && (
                  <button
                    type="button"
                    disabled={aiMesgul}
                    onClick={() => void aiCalistir('duzelt')}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-white border border-violet-200 text-violet-700 hover:bg-violet-100 font-semibold disabled:opacity-45"
                  >
                    Metni İyileştir
                  </button>
                )}
              </div>
            )}

            {/* Opsiyonel Üst Etiket ve CTA Buton alanları */}
            {butonAcik && tema !== 'duz' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-3 py-2 border-b border-black/[0.06] bg-[#F8FAFC] text-[12px]">
                <input
                  type="text"
                  value={ustEtiket}
                  onChange={(e) => setUstEtiket(e.target.value)}
                  placeholder="Üst etiket (ör. PROJE TEKLİFİ)"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/[0.08] focus:border-[#0071E3] focus:outline-none"
                />
                <input
                  type="text"
                  value={butonMetin}
                  onChange={(e) => setButonMetin(e.target.value)}
                  placeholder="Buton yazısı (ör. Teklifi İncele)"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/[0.08] focus:border-[#0071E3] focus:outline-none"
                />
                <input
                  type="url"
                  value={butonUrl}
                  onChange={(e) => setButonUrl(e.target.value)}
                  placeholder="https://ysnsoft.com/..."
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/[0.08] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            )}

            {sablonBilgi && (
              <div className="px-4 py-1.5 bg-emerald-50 border-b border-emerald-200/70 text-[12px] font-medium text-emerald-800">
                {sablonBilgi}
              </div>
            )}
          </div>

          {/* Editör + Canlı HTML Önizleme (geniş modda yan yana, normal modda sekmeli) */}
          <div className={cn('flex-1 min-h-0 flex', genis ? 'flex-row divide-x divide-black/[0.07]' : 'flex-col')}>
            {(!onizlemeModu || genis) && (
              <div className="relative flex-1 min-w-0 min-h-0 flex flex-col">
                {/* Hızlı blok & değişken ekleme şeridi */}
                {tema !== 'duz' && (
                  <div className="shrink-0 flex items-center gap-1 overflow-x-auto px-3 py-1.5 border-b border-black/[0.05] bg-white text-[11px]">
                    <span className="text-[#8E8E93] shrink-0 mr-0.5">Ekle:</span>
                    {[
                      { ad: 'Bilgi Kutusu', ek: '\n> Önemli notunuzu buraya yazın.\n' },
                      { ad: 'Özet Tablosu', ek: '\nKapsam: \nSüre: \nTutar: \n' },
                      { ad: 'Madde', ek: '\n• ' },
                      { ad: 'Kalın', ek: '**vurgulu metin**' },
                      { ad: '{{ad}}', ek: aliciAdiTahmin(kime) || '{{ad}}' },
                    ].map((b) => (
                      <button
                        key={b.ad}
                        type="button"
                        onClick={() => metinEkle(b.ek)}
                        className="shrink-0 h-6 px-2 rounded-md bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[#515154] font-medium transition-colors"
                      >
                        + {b.ad}
                      </button>
                    ))}
                    <span className="ml-auto hidden sm:inline text-[10.5px] text-[#8E8E93] shrink-0">
                      İpucu: <kbd className="font-mono text-[#515154]">/</kbd> ile şablon ara
                    </span>
                  </div>
                )}

                <label htmlFor={`${id}-metin`} className="sr-only">
                  İleti metni
                </label>
                <textarea
                  ref={metinRef}
                  id={`${id}-metin`}
                  value={metin}
                  onChange={(e) => {
                    const v = e.target.value;
                    setMetin(v);
                    const pos = e.target.selectionStart ?? v.length;
                    const onceki = v.slice(0, pos);
                    const m = onceki.match(/(?:^|\s)\/([^\s/]*)$/);
                    if (m) {
                      setSlashSorgu(m[1]);
                      setSlashIdx(0);
                    } else if (slashSorgu !== null) {
                      setSlashSorgu(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (slashSorgu !== null && slashOgeler.length > 0) {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setSlashIdx((i) => (i + 1) % slashOgeler.length);
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setSlashIdx((i) => (i - 1 + slashOgeler.length) % slashOgeler.length);
                      } else if (e.key === 'Enter' || e.key === 'Tab') {
                        e.preventDefault();
                        const secilen = slashOgeler[slashIdx];
                        if (secilen.tur === 'blok') {
                          metinEkle(secilen.ek, true);
                        } else {
                          // /komutu temizle ve şablonu uygula
                          const pos = metinRef.current?.selectionStart ?? metin.length;
                          const onceki = metin.slice(0, pos).replace(/(?:^|\s)\/[^\s/]*$/, '');
                          setMetin(onceki + metin.slice(pos));
                          sablonUygula(secilen.sablon);
                        }
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        setSlashSorgu(null);
                      }
                    }
                  }}
                  placeholder="Mesajınızı yazın… Hızlı şablon ve bloklar için / yazabilirsiniz."
                  className="flex-1 min-h-[8rem] w-full resize-none border-0 px-4 py-3 text-[15px] lg:text-[13.5px] leading-relaxed focus:outline-none focus-visible:outline-none"
                />

                {/* / Slash Komut Menüsü */}
                {slashSorgu !== null && slashOgeler.length > 0 && (
                  <div
                    role="listbox"
                    aria-label="Hızlı şablon ve blok komutları"
                    className="absolute left-3 right-3 bottom-3 z-30 max-h-60 overflow-y-auto rounded-2xl border border-black/[0.1] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.18)]"
                  >
                    <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                      Hızlı Komutlar ({slashSorgu ? `/${slashSorgu}` : '/'})
                    </p>
                    {slashOgeler.map((o, idx) => (
                      <button
                        key={o.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          if (o.tur === 'blok') {
                            metinEkle(o.ek, true);
                          } else {
                            sablonUygula(o.sablon);
                          }
                        }}
                        className={cn(
                          'w-full text-left px-2.5 py-1.5 rounded-xl transition-colors flex items-center justify-between gap-2',
                          idx === slashIdx ? 'bg-[#0071E3]/10 text-[#0071E3]' : 'hover:bg-black/[0.04] text-[#1D1D1F]',
                        )}
                      >
                        <span className="truncate text-[12.5px] font-semibold">{o.etiket}</span>
                        <span className="truncate text-[11px] text-[#6E6E73] max-w-[55%]">{o.aciklama}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {(onizlemeModu || genis) && (
              <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#F5F5F7]">
                <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-black/[0.06] bg-white/80 text-[11px] font-medium text-[#6E6E73]">
                  <span className="truncate">Canlı tasarım ({TASARIM_TEMALARI.find((t) => t.id === tema)?.ad})</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {butonMetin && !butonUrl && <span className="text-amber-600">Geçerli URL girin</span>}
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-black/[0.06]">
                      <button
                        type="button"
                        onClick={() => setOnizlemeCihaz('masaustu')}
                        aria-label="Masaüstü önizleme"
                        title="Masaüstü önizleme"
                        className={cn(
                          'w-6 h-6 flex items-center justify-center rounded-md transition-colors',
                          onizlemeCihaz === 'masaustu' ? 'bg-white text-[#1D1D1F] shadow-2xs' : 'text-[#6E6E73]',
                        )}
                      >
                        <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOnizlemeCihaz('mobil')}
                        aria-label="Mobil önizleme"
                        title="Mobil önizleme (375px)"
                        className={cn(
                          'w-6 h-6 flex items-center justify-center rounded-md transition-colors',
                          onizlemeCihaz === 'mobil' ? 'bg-white text-[#1D1D1F] shadow-2xs' : 'text-[#6E6E73]',
                        )}
                      >
                        <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-0 flex justify-center overflow-auto bg-[#ECEEF2] p-2">
                  <iframe
                    title="E-posta tasarım önizlemesi"
                    sandbox=""
                    srcDoc={onizlemeHtml}
                    className={cn(
                      'h-full border-0 bg-[#F5F5F7] transition-all',
                      onizlemeCihaz === 'mobil'
                        ? 'w-[375px] max-w-full rounded-[24px] shadow-lg ring-1 ring-black/10'
                        : 'w-full rounded-xl',
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Alt gönderim çubuğu */}
          <div className="shrink-0 border-t border-black/[0.06] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] space-y-2 bg-white">
            {baslangic.tur === 'ilet' && baslangic.kaynakEkSayisi > 0 && (
              <label className="flex items-center gap-2 min-h-10 lg:min-h-8 px-1 text-[13px] text-[#515154]">
                <input
                  type="checkbox"
                  checked={iletEkleri}
                  onChange={(e) => setIletEkleri(e.target.checked)}
                  className="w-4 h-4 accent-[#0071E3]"
                />
                Özgün ekleri de ilet ({baslangic.kaynakEkSayisi})
              </label>
            )}
            {dosyalar.length > 0 && (
              <ul aria-label="Eklenecek dosyalar" className="flex flex-wrap gap-1.5">
                {dosyalar.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center gap-1.5 max-w-full pl-2.5 pr-1 rounded-lg bg-[#F5F5F7] border border-black/[0.06] text-[12px]"
                  >
                    <Paperclip className="w-3 h-3 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                    <span className="min-w-0 truncate max-w-[12rem]">{f.name}</span>
                    <span className="shrink-0 text-[#6E6E73] tabular-nums">{boyutYaz(f.size)}</span>
                    <button
                      type="button"
                      onClick={() => setDosyalar(dosyalar.filter((_, j) => j !== i))}
                      aria-label={`Eki kaldır: ${f.name}`}
                      className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/[0.06]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                <li className="self-center text-[11px] text-[#6E6E73] tabular-nums">
                  Toplam {boyutYaz(toplamBoyut)} / 20 MB
                </li>
              </ul>
            )}
            {hata && (
              <p
                role="alert"
                className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words">{hata}</span>
              </p>
            )}
            <div className="relative flex items-center gap-1">
              <button
                type="submit"
                disabled={gonderiliyor || zamanMesgul || !hesapId}
                className="apple-pill-btn flex items-center gap-2 px-5 min-h-10 text-[13.5px] font-semibold"
              >
                {gonderiliyor ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
                {gonderiliyor ? 'Gönderiliyor…' : 'Gönder'}
              </button>
              <button
                type="button"
                disabled={gonderiliyor || zamanMesgul || !hesapId}
                onClick={() => setZamanMenuAcik((v) => !v)}
                aria-expanded={zamanMenuAcik}
                title="İleri bir tarihe zamanla"
                className="inline-flex items-center gap-1 h-10 px-3 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] border border-black/[0.08] text-[12.5px] font-semibold text-[#1D1D1F] disabled:opacity-45 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
                <span className="hidden sm:inline">Zamanla</span>
              </button>

              {zamanMenuAcik && (
                <div className="absolute left-0 right-0 sm:right-auto bottom-full z-30 mb-2 sm:w-64 rounded-2xl border border-black/[0.1] bg-white p-2.5 shadow-2xl space-y-1.5 text-[12.5px]">
                  <p className="px-2 py-0.5 text-[11px] font-semibold text-[#8E8E93]">Gönderimi zamanla</p>
                  {zamanSecenekleri().map((s) => (
                    <button
                      key={s.ad}
                      type="button"
                      onClick={() => void zamanla(s.iso)}
                      className="w-full text-left px-2.5 py-1.5 rounded-xl text-[#1D1D1F] hover:bg-black/[0.05] font-medium"
                    >
                      {s.ad}
                    </button>
                  ))}
                  <div className="pt-1.5 border-t border-black/[0.06] space-y-1.5 px-1">
                    <input
                      type="datetime-local"
                      value={ozelZaman}
                      onChange={(e) => setOzelZaman(e.target.value)}
                      className="w-full h-8 px-2 rounded-lg border border-black/[0.1] text-[12px]"
                    />
                    <button
                      type="button"
                      disabled={!ozelZaman || zamanMesgul}
                      onClick={() => ozelZaman && void zamanla(new Date(ozelZaman).toISOString())}
                      className="w-full h-8 rounded-lg bg-[#0071E3] text-white text-[12px] font-semibold disabled:opacity-45"
                    >
                      Seçili saatte gönder
                    </button>
                  </div>
                </div>
              )}
              <label
                title="Dosya ekle (en çok 20 MB)"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#515154] hover:bg-black/[0.05] cursor-pointer focus-within:ring-2 focus-within:ring-[#0071E3]"
              >
                <input
                  ref={dosyaRef}
                  type="file"
                  multiple
                  aria-label="Dosya ekle"
                  className="sr-only"
                  onChange={(e) => dosyaEkle(e.target.files)}
                />
                <Paperclip className="w-[18px] h-[18px]" aria-hidden="true" />
              </label>
              <button
                type="button"
                onClick={vazgec}
                aria-label="Taslağı sil"
                title="Taslağı sil"
                className="ml-auto w-10 h-10 flex items-center justify-center rounded-full text-[#515154] hover:text-red-600 hover:bg-red-50"
              >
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
