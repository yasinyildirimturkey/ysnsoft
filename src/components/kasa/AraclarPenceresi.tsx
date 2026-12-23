'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Download, KeyRound, Loader2, Upload } from 'lucide-react';
import Pencere from '@/components/posta/Pencere';
import { ASGARI_ANA_PAROLA, type KasaAyar, type KasaIcerik, type KasaKaydi, type KasaYedegi } from '@/lib/kasa/tipler';
import { kasaAc, kayitCoz, YanlisParola, yenidenSar } from '@/lib/kasa/kripto';
import { kasaApi } from '@/lib/kasa/istemci';
import { csvdenKayitlar, yedekOku } from '@/lib/kasa/ice-aktar';
import type { GeriYuklemeSonucu } from '@/lib/kasa/geri-yukle';
import { AnaParolaGirdisi, GucCubugu } from './KilitEkrani';

function Bolum({ simge, baslik, children }: { simge: ReactNode; baslik: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold">
        <span className="w-8 h-8 rounded-full bg-[#F5F5F7] flex items-center justify-center text-[#515154]">{simge}</span>
        {baslik}
      </h3>
      {children}
    </section>
  );
}

const METIN = 'text-[13px] text-[#515154] leading-relaxed';
const HATA = 'text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3';

/** İçe aktarma (tarayıcı CSV'si, şifreli yedek), şifreli yedek indirme ve ana parola değişimi */
export default function AraclarPenceresi({
  ayar,
  anahtar,
  kayitlar,
  kapat,
  topluEkle,
  geriYukle,
  ayarDegisti,
  bildir,
}: {
  ayar: KasaAyar;
  anahtar: CryptoKey;
  kayitlar: KasaKaydi[];
  kapat: () => void;
  /** Kayıtları şifreleyip ekler; eklenen sayıyı döner (hata fırlatabilir) */
  topluEkle: (girdiler: { id?: string; icerik: KasaIcerik }[]) => Promise<number>;
  /** Yedekten: eksikleri ekler, sunucuda bozulmuş kayıtları onarır */
  geriYukle: (girdiler: { id: string; icerik: KasaIcerik }[]) => Promise<GeriYuklemeSonucu>;
  ayarDegisti: (a: KasaAyar) => void;
  bildir: (mesaj: string, ton?: 'tamam' | 'hata') => void;
}) {
  const dosyaRef = useRef<HTMLInputElement>(null);
  const [mesgul, setMesgul] = useState<'ice' | 'yedek' | 'parola' | null>(null);
  const [iceHata, setIceHata] = useState<string | null>(null);
  const [bekleyenYedek, setBekleyenYedek] = useState<KasaYedegi | null>(null);
  const [yedekParola, setYedekParola] = useState('');
  const [eski, setEski] = useState('');
  const [yeni, setYeni] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [parolaHata, setParolaHata] = useState<string | null>(null);

  const mesaj = (e: unknown, varsayilan: string) => (e instanceof Error ? e.message : varsayilan);

  const yedektenYukle = async (yedek: KasaYedegi, yedekAnahtari: CryptoKey) => {
    const mevcut = new Set(kayitlar.map((k) => k.id));
    const girdiler: { id: string; icerik: KasaIcerik }[] = [];
    let bozuk = 0;
    for (const k of yedek.kayitlar) {
      if (mevcut.has(k.id)) continue;
      try {
        girdiler.push({ id: k.id, icerik: await kayitCoz(yedekAnahtari, k.id, k.veri) });
      } catch {
        bozuk++;
      }
    }
    const s = girdiler.length ? await geriYukle(girdiler) : { eklenen: 0, onarilan: 0 };
    const n = s.eklenen + s.onarilan;
    bildir(n ? `${n} kayıt yedekten geri yüklendi${s.onarilan ? ` (${s.onarilan} bozuk kayıt onarıldı)` : ''}${bozuk ? `; ${bozuk} kayıt çözülemedi` : ''}.` : bozuk ? `${bozuk} kayıt çözülemedi.` : 'Yedekteki bütün kayıtlar kasada zaten var.', n || !bozuk ? 'tamam' : 'hata');
    setBekleyenYedek(null);
    setYedekParola('');
  };

  const dosyaSecildi = async (dosya: File | undefined) => {
    if (!dosya || mesgul) return;
    setIceHata(null);
    setBekleyenYedek(null);
    if (dosya.size > 20_000_000) return setIceHata('Dosya çok büyük.');
    setMesgul('ice');
    try {
      const metin = await dosya.text();
      if (/^\s*\{/.test(metin)) {
        const yedek = yedekOku(metin);
        if (!yedek) return setIceHata('Bu dosya bir YSN Kasa yedeği değil.');
        if (yedek.ayar.sarili === ayar.sarili) await yedektenYukle(yedek, anahtar);
        else setBekleyenYedek(yedek);
        return;
      }
      const sonuc = csvdenKayitlar(metin);
      if ('hata' in sonuc) return setIceHata(sonuc.hata);
      const imza = (k: KasaIcerik) => `${k.baslik}\u0000${k.kullanici}\u0000${k.parola}`;
      const gorulen = new Set(kayitlar.map(imza));
      const yeniler = sonuc.filter((k) => !gorulen.has(imza(k)) && !!gorulen.add(imza(k)));
      const n = yeniler.length ? await topluEkle(yeniler.map((icerik) => ({ icerik }))) : 0;
      const atlanan = sonuc.length - n;
      bildir(n ? `${n} kayıt içe aktarıldı${atlanan ? `; ${atlanan} kayıt zaten vardı` : ''}. İki adımlı doğrulama anahtarları ve ek alanlar aktarılmaz; eksik olmadığını kontrol ettikten sonra CSV dosyasını silin.` : 'Dosyadaki bütün kayıtlar kasada zaten var.');
    } catch (e) {
      setIceHata(mesaj(e, 'İçe aktarılamadı.'));
    } finally {
      setMesgul(null);
      if (dosyaRef.current) dosyaRef.current.value = '';
    }
  };

  const yedekParolasiyla = async () => {
    if (!bekleyenYedek || mesgul) return;
    setMesgul('ice');
    setIceHata(null);
    try {
      await yedektenYukle(bekleyenYedek, await kasaAc(yedekParola, bekleyenYedek.ayar));
    } catch (e) {
      setIceHata(e instanceof YanlisParola ? 'Yedeğin ana parolası yanlış.' : mesaj(e, 'Yedek geri yüklenemedi.'));
    } finally {
      setMesgul(null);
    }
  };

  const yedekIndir = async () => {
    if (mesgul) return;
    setMesgul('yedek');
    try {
      const y = await kasaApi.oku();
      if (!y.ayar) throw new Error('Kasa bulunamadı.');
      const yedek: KasaYedegi = { tur: 'ysn-kasa-yedek', surum: 1, tarih: new Date().toISOString(), ayar: y.ayar, kayitlar: y.kayitlar.map((k) => ({ id: k.id, veri: k.veri })) };
      const url = URL.createObjectURL(new Blob([JSON.stringify(yedek)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `ysn-kasa-yedek-${yedek.tarih.slice(0, 10)}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      bildir(`${yedek.kayitlar.length} kayıtlık şifreli yedek indirildi.`);
    } catch (e) {
      bildir(mesaj(e, 'Yedek alınamadı.'), 'hata');
    } finally {
      setMesgul(null);
    }
  };

  const parolaGecerli = eski.length > 0 && yeni.length >= ASGARI_ANA_PAROLA && yeni === tekrar && yeni !== eski;
  const parolaDegistir = async () => {
    if (!parolaGecerli || mesgul) return;
    setMesgul('parola');
    setParolaHata(null);
    try {
      const yeniAyar = await yenidenSar(eski, yeni, ayar);
      await kasaApi.anahtarDegistir(yeniAyar, ayar.sarili);
      ayarDegisti(yeniAyar);
      setEski('');
      setYeni('');
      setTekrar('');
      bildir('Ana parola değişti. Yeni bir şifreli yedek almanız iyi olur.');
    } catch (e) {
      setParolaHata(e instanceof YanlisParola ? 'Mevcut ana parola yanlış.' : mesaj(e, 'Ana parola değiştirilemedi.'));
    } finally {
      setMesgul(null);
    }
  };

  return (
    <Pencere baslik="Kasa araçları" acik kapat={kapat} genislik="max-w-xl">
      <div className="space-y-7 pb-2">
        <Bolum simge={<Upload className="w-4 h-4" aria-hidden="true" />} baslik="İçe aktar">
          <p className={METIN}>
            Tarayıcınızda kayıtlı şifreleri tek seferde kasaya alabilirsiniz. Chrome’da <b>Ayarlar → Şifre Yöneticisi → Ayarlar → Şifreleri dışa aktar</b> (Edge, Firefox ve Bitwarden’da
            benzer) ile indirdiğiniz <b>.csv</b> dosyasını ya da daha önce aldığınız <b>YSN Kasa yedeğini (.json)</b> seçin. Dosya bu cihazda okunur ve şifrelenir; sunucuya açık hâliyle gitmez.
          </p>
          <p className="text-[13px] text-amber-950 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            Tarayıcının verdiği CSV dosyası şifresizdir. İçe aktardıktan sonra dosyayı silin ve geri dönüşüm kutusunu boşaltın.
          </p>
          <input ref={dosyaRef} type="file" accept=".csv,.json,text/csv,application/json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void dosyaSecildi(e.target.files?.[0])} />
          <button type="button" disabled={!!mesgul} onClick={() => dosyaRef.current?.click()} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px] inline-flex items-center gap-2">
            {mesgul === 'ice' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Upload className="w-4 h-4" aria-hidden="true" />}
            Dosya seç (.csv ya da .json)
          </button>
          {bekleyenYedek && (
            <div className="space-y-2 bg-[#F5F5F7] rounded-2xl p-4">
              <p className={METIN}>Bu yedek ({bekleyenYedek.kayitlar.length} kayıt) başka bir ana parolayla alınmış. Yedeğin alındığı günkü ana parolayı yazın.</p>
              <AnaParolaGirdisi deger={yedekParola} degistir={setYedekParola} ad="Yedeğin ana parolası" />
              <button type="button" disabled={!yedekParola || !!mesgul} onClick={() => void yedekParolasiyla()} className="apple-pill-btn px-5 min-h-11 text-[14px] font-semibold">
                Geri yükle
              </button>
            </div>
          )}
          {iceHata && <p role="alert" className={HATA}>{iceHata}</p>}
        </Bolum>

        <Bolum simge={<Download className="w-4 h-4" aria-hidden="true" />} baslik="Şifreli yedek">
          <p className={METIN}>
            Kasanın bir kopyasını indirin ve başka bir yerde (USB bellek, bulut) saklayın. Yedek dosyası da şifrelidir; yalnız yedeği aldığınız andaki ana parolayla açılır.
          </p>
          <button type="button" disabled={!!mesgul} onClick={() => void yedekIndir()} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px] inline-flex items-center gap-2">
            {mesgul === 'yedek' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Download className="w-4 h-4" aria-hidden="true" />}
            Yedeği indir ({kayitlar.length} kayıt)
          </button>
        </Bolum>

        <Bolum simge={<KeyRound className="w-4 h-4" aria-hidden="true" />} baslik="Ana parolayı değiştir">
          <form
            autoComplete="off"
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void parolaDegistir();
            }}
          >
            <AnaParolaGirdisi deger={eski} degistir={setEski} ad="Mevcut ana parola" />
            <AnaParolaGirdisi deger={yeni} degistir={setYeni} ad={`Yeni ana parola (en az ${ASGARI_ANA_PAROLA} karakter)`} />
            {yeni && <GucCubugu parola={yeni} />}
            <AnaParolaGirdisi deger={tekrar} degistir={setTekrar} ad="Yeni ana parola (tekrar)" />
            {tekrar && tekrar !== yeni && <p className="text-[12px] text-red-600">İki parola aynı değil.</p>}
            {parolaHata && <p role="alert" className={HATA}>{parolaHata}</p>}
            <button type="submit" disabled={!parolaGecerli || !!mesgul} className="apple-pill-btn px-5 min-h-11 text-[14px] font-semibold inline-flex items-center gap-2">
              {mesgul === 'parola' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Ana parolayı değiştir
            </button>
          </form>
        </Bolum>
      </div>
    </Pencere>
  );
}
