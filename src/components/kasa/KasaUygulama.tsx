'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, AtSign, Copy, CreditCard, ExternalLink, KeyRound, Loader2, Lock, Plus, Search, Server, Settings2, Share2, Star, Upload, User, type LucideIcon } from 'lucide-react';
import { useOnay } from '@/components/posta/Pencere';
import { KATEGORILER, type KasaAyar, type KasaIcerik, type KasaKategori, type KasaKaydi, type SifreliKayit } from '@/lib/kasa/tipler';
import { kasaAc, kasaKur, kayitCoz, kayitSifrele, YanlisParola } from '@/lib/kasa/kripto';
import { yedektenGeriYukle } from '@/lib/kasa/geri-yukle';
import { KasaApiHatasi, kasaApi } from '@/lib/kasa/istemci';
import KilitEkrani from './KilitEkrani';
import KayitPenceresi, { guvenliAdres } from './KayitPenceresi';
import AraclarPenceresi from './AraclarPenceresi';
import { Bildirim, cn, kopyala, PANO_NOTU, SIMGE_DUGME, type Duyuru } from './ortak';

const GIRIS = '/admin/login?sonra=%2Fkasa';
/** Bu kadar dakika hiçbir tuşa/ekrana dokunulmazsa kasa kendiliğinden kilitlenir */
const KILIT_DK = 5;

const KATEGORI_GORUNUM: Record<KasaKategori, { Simge: LucideIcon; renk: string }> = {
  eposta: { Simge: AtSign, renk: 'bg-[#0071E3]/10 text-[#0071E3]' },
  sosyal: { Simge: Share2, renk: 'bg-pink-500/10 text-pink-600' },
  finans: { Simge: CreditCard, renk: 'bg-emerald-500/10 text-emerald-700' },
  sunucu: { Simge: Server, renk: 'bg-violet-500/10 text-violet-700' },
  diger: { Simge: KeyRound, renk: 'bg-black/[0.06] text-[#515154]' },
};

type Asama = 'yukleniyor' | 'hata' | 'yetkisiz' | 'kurulum' | 'kilitli' | 'acik';
type Suzgec = KasaKategori | 'hepsi' | 'favori';

async function hepsiniCoz(anahtar: CryptoKey, sifreliler: SifreliKayit[]) {
  const kayitlar: KasaKaydi[] = [];
  let bozuk = 0;
  for (const s of sifreliler) {
    try {
      kayitlar.push({ ...(await kayitCoz(anahtar, s.id, s.veri)), id: s.id, surum: s.surum, guncelleme: s.guncelleme });
    } catch {
      bozuk++;
    }
  }
  return { kayitlar, bozuk };
}

export default function KasaUygulama() {
  const [asama, setAsama] = useState<Asama>('yukleniyor');
  const [yukHata, setYukHata] = useState<string | null>(null);
  const [ayar, setAyar] = useState<KasaAyar | null>(null);
  const [anahtar, setAnahtar] = useState<CryptoKey | null>(null);
  const [kayitlar, setKayitlar] = useState<KasaKaydi[]>([]);
  const [bozuk, setBozuk] = useState(0);
  const [kilitNotu, setKilitNotu] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [suzgec, setSuzgec] = useState<Suzgec>('hepsi');
  const [pencere, setPencere] = useState<{ tur: 'kayit'; kayit: KasaKaydi | null; no: number } | { tur: 'araclar' } | null>(null);
  const [duyuru, setDuyuru] = useState<Duyuru | null>(null);
  const { onayla, pencere: onayPenceresi } = useOnay();

  const bildir = useCallback((mesaj: string, ton: Duyuru['ton'] = 'tamam') => setDuyuru({ no: Date.now(), mesaj, ton }), []);
  const duyuruKapat = useCallback(() => setDuyuru(null), []);

  /** 401 → girişe, 403 → "yalnız Süper Admin" ekranı. true: ele alındı. */
  const yetkiHatasi = useCallback((e: unknown) => {
    if (!(e instanceof KasaApiHatasi)) return false;
    if (e.durum === 401) {
      window.location.replace(GIRIS);
      return true;
    }
    if (e.durum === 403) {
      setAsama('yetkisiz');
      return true;
    }
    return false;
  }, []);
  const hataMetni = useCallback((e: unknown, varsayilan: string) => (yetkiHatasi(e) ? 'Oturum gerekli.' : e instanceof Error ? e.message : varsayilan), [yetkiHatasi]);

  const yukle = useCallback(async () => {
    if (!window.isSecureContext || !crypto?.subtle) {
      setYukHata('Kasa yalnız güvenli bağlantıda (https) çalışır.');
      setAsama('hata');
      return;
    }
    try {
      const y = await kasaApi.oku();
      setAyar(y.ayar);
      setYukHata(null);
      setAsama(y.ayar ? 'kilitli' : 'kurulum');
    } catch (e) {
      if (yetkiHatasi(e)) return;
      setYukHata(e instanceof Error ? e.message : 'Kasa yüklenemedi.');
      setAsama('hata');
    }
  }, [yetkiHatasi]);

  useEffect(() => {
    const t = window.setTimeout(() => void yukle(), 0);
    return () => window.clearTimeout(t);
  }, [yukle]);

  // ── Kilit ──
  const kilitle = useCallback((not: string | null = null) => {
    setAnahtar(null);
    setKayitlar([]);
    setPencere(null);
    setQ('');
    setSuzgec('hepsi');
    setKilitNotu(not);
    setAsama((a) => (a === 'acik' ? 'kilitli' : a));
  }, []);

  const kur = useCallback(
    async (parola: string) => {
      try {
        const { ayar: yeni, anahtar: a } = await kasaKur(parola);
        await kasaApi.kur(yeni);
        setAyar(yeni);
        setAnahtar(a);
        setKayitlar([]);
        setBozuk(0);
        setAsama('acik');
        return null;
      } catch (e) {
        if (e instanceof KasaApiHatasi && e.durum === 409) void yukle();
        return hataMetni(e, 'Kasa oluşturulamadı.');
      }
    },
    [hataMetni, yukle],
  );

  const ac = useCallback(
    async (parola: string) => {
      try {
        // Kilit açılırken her şey sunucudan yeniden okunur (başka cihazda eklenenler, değişen ana parola)
        const y = await kasaApi.oku();
        if (!y.ayar) {
          setAsama('kurulum');
          return 'Kasa bulunamadı.';
        }
        const a = await kasaAc(parola, y.ayar);
        const c = await hepsiniCoz(a, y.kayitlar);
        setAyar(y.ayar);
        setAnahtar(a);
        setKayitlar(c.kayitlar);
        setBozuk(c.bozuk);
        setKilitNotu(null);
        setAsama('acik');
        return null;
      } catch (e) {
        return e instanceof YanlisParola ? 'Ana parola yanlış.' : hataMetni(e, 'Kilit açılamadı.');
      }
    },
    [hataMetni],
  );

  // Hareketsizlikte kendiliğinden kilitlenir (sekme arka plandayken de süre işler)
  const sonHareket = useRef(0);
  useEffect(() => {
    if (asama !== 'acik') return;
    sonHareket.current = Date.now();
    const denetle = () => {
      const doldu = Date.now() - sonHareket.current > KILIT_DK * 60_000;
      if (doldu) kilitle(`${KILIT_DK} dakika işlem yapılmadığı için kasa kilitlendi.`);
      return doldu;
    };
    // Uykudan uyanınca ilk tuş süreyi sıfırlamasın: önce sürenin dolup dolmadığına bakılır
    const hareket = () => {
      if (!denetle()) sonHareket.current = Date.now();
    };
    const olaylar = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    olaylar.forEach((o) => window.addEventListener(o, hareket, { passive: true }));
    document.addEventListener('visibilitychange', denetle);
    const t = window.setInterval(denetle, 5000);
    return () => {
      olaylar.forEach((o) => window.removeEventListener(o, hareket));
      document.removeEventListener('visibilitychange', denetle);
      window.clearInterval(t);
    };
  }, [asama, kilitle]);

  // ── Kayıt işlemleri ──
  const kaydet = useCallback(
    async (icerik: KasaIcerik, mevcut: KasaKaydi | null) => {
      if (!anahtar) return 'Kasa kilitli.';
      try {
        if (mevcut) {
          const { kayit } = await kasaApi.guncelle(mevcut.id, await kayitSifrele(anahtar, mevcut.id, icerik), mevcut.surum);
          setKayitlar((l) => l.map((k) => (k.id === mevcut.id ? { ...icerik, id: k.id, surum: kayit.surum, guncelleme: kayit.guncelleme } : k)));
        } else {
          const id = crypto.randomUUID();
          const y = await kasaApi.ekle([{ id, veri: await kayitSifrele(anahtar, id, icerik) }]);
          setKayitlar((l) => [...l, { ...icerik, id, surum: y.kayitlar[0].surum, guncelleme: y.kayitlar[0].guncelleme }]);
        }
        setPencere(null);
        bildir(mevcut ? 'Kayıt güncellendi.' : 'Kayıt eklendi.');
        return null;
      } catch (e) {
        return hataMetni(e, 'Kayıt saklanamadı.');
      }
    },
    [anahtar, bildir, hataMetni],
  );

  const topluEkle = useCallback(
    async (girdiler: { id?: string; icerik: KasaIcerik }[]) => {
      if (!anahtar) throw new Error('Kasa kilitli.');
      let eklenen = 0;
      for (let i = 0; i < girdiler.length; i += 200) {
        const parca = girdiler.slice(i, i + 200).map((g) => ({ id: g.id ?? crypto.randomUUID(), icerik: g.icerik }));
        const sifreli = await Promise.all(parca.map(async (p) => ({ id: p.id, veri: await kayitSifrele(anahtar, p.id, p.icerik) })));
        const y = await kasaApi.ekle(sifreli);
        const sunucu = new Map(y.kayitlar.map((k) => [k.id, k]));
        setKayitlar((l) => [...l, ...parca.map((p) => ({ ...p.icerik, id: p.id, surum: sunucu.get(p.id)?.surum ?? 1, guncelleme: sunucu.get(p.id)?.guncelleme ?? '' }))]);
        eklenen += parca.length;
      }
      return eklenen;
    },
    [anahtar],
  );

  /** Yedekteki kayıtları geri yükler, ardından listeyi sunucudan tazeler (yarıda kalsa da ekran gerçeği göstersin). */
  const geriYukle = useCallback(
    async (girdiler: { id: string; icerik: KasaIcerik }[]) => {
      if (!anahtar) throw new Error('Kasa kilitli.');
      try {
        return await yedektenGeriYukle(anahtar, girdiler);
      } finally {
        const y = await kasaApi.oku().catch(() => null);
        if (y) {
          const c = await hepsiniCoz(anahtar, y.kayitlar);
          setKayitlar(c.kayitlar);
          setBozuk(c.bozuk);
        }
      }
    },
    [anahtar],
  );

  const sil = useCallback(
    async (k: KasaKaydi) => {
      if (!(await onayla({ baslik: 'Kayıt silinsin mi?', metin: `“${k.baslik}” kasadan kalıcı olarak silinir. Bu işlem geri alınamaz.`, evet: 'Kalıcı olarak sil', tehlikeli: true }))) return;
      try {
        await kasaApi.sil(k.id);
        setKayitlar((l) => l.filter((x) => x.id !== k.id));
        setPencere(null);
        bildir('Kayıt silindi.');
      } catch (e) {
        bildir(hataMetni(e, 'Kayıt silinemedi.'), 'hata');
      }
    },
    [onayla, bildir, hataMetni],
  );

  const kopya = async (metin: string, ad: string, gizli: boolean) => {
    const tamam = await kopyala(metin, gizli);
    bildir(tamam ? `${ad} kopyalandı${gizli ? `; ${PANO_NOTU}` : ''}.` : 'Kopyalanamadı. Tarayıcı pano iznini engelliyor.', tamam ? 'tamam' : 'hata');
  };

  // ── Liste ──
  const sayilar = useMemo(() => {
    const s: Record<string, number> = { hepsi: kayitlar.length, favori: 0 };
    for (const k of kayitlar) {
      s[k.kategori] = (s[k.kategori] ?? 0) + 1;
      if (k.favori) s.favori++;
    }
    return s;
  }, [kayitlar]);

  const gorunen = useMemo(() => {
    const ara = q.trim().toLocaleLowerCase('tr');
    return kayitlar
      .filter((k) => suzgec === 'hepsi' || (suzgec === 'favori' ? k.favori : k.kategori === suzgec))
      .filter((k) => !ara || [k.baslik, k.kullanici, k.adres, k.notlar].some((m) => m.toLocaleLowerCase('tr').includes(ara)))
      .sort((a, b) => Number(b.favori) - Number(a.favori) || a.baslik.localeCompare(b.baslik, 'tr'));
  }, [kayitlar, q, suzgec]);

  // ── Ekranlar ──
  if (asama === 'yukleniyor' || asama === 'hata') {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        {asama === 'hata' ? (
          <div role="alert" className="max-w-sm text-center space-y-3">
            <AlertCircle className="w-8 h-8 mx-auto text-red-500" aria-hidden="true" />
            <p className="text-[14px] text-red-700 break-words">{yukHata}</p>
            <button type="button" onClick={() => void yukle()} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
              Yeniden dene
            </button>
          </div>
        ) : (
          <Loader2 className="w-6 h-6 animate-spin text-[#6E6E73]" role="img" aria-label="Yükleniyor" />
        )}
      </main>
    );
  }
  if (asama === 'yetkisiz') {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <div className="max-w-sm text-center space-y-3">
          <Lock className="w-8 h-8 mx-auto text-[#6E6E73]" aria-hidden="true" />
          <h1 className="text-[18px] font-semibold">Bu ekran yalnız Süper Admin içindir</h1>
          <a href="/admin" className="apple-pill-btn-secondary inline-flex items-center px-5 min-h-11 text-[14px]">
            Yönetim paneline dön
          </a>
        </div>
      </main>
    );
  }
  if (asama === 'kurulum') return <KilitEkrani key="kurulum" kurulum gonder={kur} />;
  if (asama === 'kilitli' || !anahtar || !ayar) return <KilitEkrani key="kilit" kurulum={false} gonder={ac} not={kilitNotu} />;

  const CIPLER: { id: Suzgec; ad: string }[] = [{ id: 'hepsi', ad: 'Tümü' }, { id: 'favori', ad: 'Sık kullanılan' }, ...KATEGORILER];

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-[#F5F5F7]/90 backdrop-blur border-b border-black/[0.06] pt-[env(safe-area-inset-top)]">
        <div className="max-w-4xl mx-auto px-4 py-3 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center shrink-0">
              <KeyRound className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <h1 className="flex-1 min-w-0 font-semibold text-[17px] tracking-tight">
              YSN<span className="text-[#0071E3]">Kasa</span>
            </h1>
            <a href="/admin" className="hidden sm:inline-flex items-center gap-1 min-h-11 px-3 rounded-full text-[13px] font-medium text-[#515154] hover:bg-black/[0.05]">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Panel
            </a>
            <button type="button" onClick={() => setPencere({ tur: 'araclar' })} aria-label="Kasa araçları: içe aktar, yedek, ana parola" title="İçe aktar, yedek, ana parola" className={SIMGE_DUGME}>
              <Settings2 className="w-5 h-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => kilitle()} className="apple-pill-btn-secondary inline-flex items-center gap-1.5 px-4 min-h-11 text-[14px]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              Kilitle
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E8E93] pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                autoComplete="off"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Kayıtlarda ara"
                aria-label="Kayıtlarda ara"
                className="w-full min-h-11 pl-10 pr-4 rounded-full border border-black/10 bg-white text-[15px] outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
              />
            </div>
            <button type="button" onClick={() => setPencere({ tur: 'kayit', kayit: null, no: Date.now() })} className="apple-pill-btn inline-flex items-center gap-1.5 px-4 min-h-11 text-[14px] font-semibold shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
              Yeni<span className="hidden sm:inline">&nbsp;kayıt</span>
            </button>
          </div>
          <div className="flex gap-1.5 overflow-x-auto -mx-4 px-4 pb-0.5 [scrollbar-width:none]" role="group" aria-label="Kategori süzgeci">
            {CIPLER.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSuzgec(c.id)}
                aria-pressed={suzgec === c.id}
                className={cn(
                  'shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors',
                  suzgec === c.id ? 'bg-[#1D1D1F] text-white' : 'bg-white border border-black/[0.08] text-[#515154] hover:text-[#1D1D1F]',
                )}
              >
                {c.ad}
                <span className={cn('tabular-nums text-[12px]', suzgec === c.id ? 'text-white/70' : 'text-[#8E8E93]')}>{sayilar[c.id] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {bozuk > 0 && (
          <p role="alert" className="mb-3 text-[13px] text-amber-950 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            {bozuk} kayıt çözülemedi (veri bozulmuş ya da başka bir anahtarla şifrelenmiş). Bu kayıtlar listede görünmez; sunucudan silinmedi.
          </p>
        )}

        {kayitlar.length === 0 ? (
          <div className="mt-10 max-w-md mx-auto text-center bg-white rounded-3xl border border-black/[0.08] p-8 shadow-sm space-y-4">
            <span className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-[#0071E3]/10 text-[#0071E3]">
              <KeyRound className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 className="text-[20px] font-semibold">Kasa hazır</h2>
            <p className="text-[14px] text-[#515154]">E-posta, sosyal medya ve diğer şifrelerinizi tek tek ekleyin ya da tarayıcınızda kayıtlı olanları tek seferde içe aktarın.</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button type="button" onClick={() => setPencere({ tur: 'kayit', kayit: null, no: Date.now() })} className="apple-pill-btn px-5 min-h-11 text-[14px] font-semibold inline-flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" aria-hidden="true" />
                İlk kaydı ekle
              </button>
              <button type="button" onClick={() => setPencere({ tur: 'araclar' })} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px] inline-flex items-center justify-center gap-1.5">
                <Upload className="w-4 h-4" aria-hidden="true" />
                Tarayıcıdan içe aktar
              </button>
            </div>
          </div>
        ) : gorunen.length === 0 ? (
          <p className="mt-12 text-center text-[14px] text-[#6E6E73]">Bu süzgece uyan kayıt yok.</p>
        ) : (
          <ul className="bg-white rounded-3xl border border-black/[0.08] shadow-sm divide-y divide-black/[0.06] overflow-hidden">
            {gorunen.map((k) => {
              const g = KATEGORI_GORUNUM[k.kategori];
              const baglanti = guvenliAdres(k.adres);
              return (
                <li key={k.id} className="flex items-center gap-1 pr-2 hover:bg-black/[0.02]">
                  <button type="button" onClick={() => setPencere({ tur: 'kayit', kayit: k, no: Date.now() })} className="flex-1 min-w-0 flex items-center gap-3 pl-4 py-3 text-left">
                    <span className={cn('w-10 h-10 rounded-full flex items-center justify-center shrink-0', g.renk)}>
                      <g.Simge className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[15px] font-medium">
                        <span className="truncate">{k.baslik}</span>
                        {k.favori && <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400 text-amber-500" role="img" aria-label="Sık kullanılan" />}
                      </span>
                      <span className="block truncate text-[13px] text-[#6E6E73]">{k.kullanici || k.adres || 'Kullanıcı adı yok'}</span>
                    </span>
                  </button>
                  {baglanti && (
                    <a href={baglanti} target="_blank" rel="noopener noreferrer" aria-label={`${k.baslik}: giriş sayfasını aç`} title="Giriş sayfasını aç" className={cn(SIMGE_DUGME, 'hidden sm:flex')}>
                      <ExternalLink className="w-[18px] h-[18px]" aria-hidden="true" />
                    </a>
                  )}
                  <button type="button" disabled={!k.kullanici} onClick={() => void kopya(k.kullanici, 'Kullanıcı adı', false)} aria-label={`${k.baslik}: kullanıcı adını kopyala`} title="Kullanıcı adını kopyala" className={SIMGE_DUGME}>
                    <User className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                  <button type="button" disabled={!k.parola} onClick={() => void kopya(k.parola, 'Parola', true)} aria-label={`${k.baslik}: parolayı kopyala`} title="Parolayı kopyala" className={SIMGE_DUGME}>
                    <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-4 text-center text-[12px] text-[#8E8E93]">
          Kayıtlar bu cihazda AES-256 ile şifrelenir; sunucuda yalnız şifreli hâli durur. {KILIT_DK} dakika işlem yapılmazsa kasa kilitlenir.
        </p>
      </main>

      {pencere?.tur === 'kayit' && <KayitPenceresi key={pencere.no} kayit={pencere.kayit} kapat={() => setPencere(null)} kaydet={kaydet} sil={(k) => void sil(k)} bildir={bildir} />}
      {pencere?.tur === 'araclar' && <AraclarPenceresi ayar={ayar} anahtar={anahtar} kayitlar={kayitlar} kapat={() => setPencere(null)} topluEkle={topluEkle} geriYukle={geriYukle} ayarDegisti={setAyar} bildir={bildir} />}
      {onayPenceresi}
      <Bildirim duyuru={duyuru} kapat={duyuruKapat} />
    </div>
  );
}
