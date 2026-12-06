'use client';

import { useState, type FormEvent } from 'react';
import { Copy, ExternalLink, Loader2, Plus, RefreshCw, Star, Trash2, X } from 'lucide-react';
import Pencere from '@/components/posta/Pencere';
import { KATEGORILER, type KasaIcerik, type KasaKaydi } from '@/lib/kasa/tipler';
import { parolaUret } from '@/lib/kasa/kripto';
import { kategoriTahmin } from '@/lib/kasa/ice-aktar';
import { Alan, cn, GIRDI, GizliGirdi, KAYDETME, kopyala, SIMGE_DUGME } from './ortak';

export const BOS_KAYIT: KasaIcerik = { baslik: '', kategori: 'diger', kullanici: '', parola: '', adres: '', notlar: '', alanlar: [], favori: false, parolaTarihi: '' };

/** Yalnız http(s) adresleri açılır (javascript: vb. şemalar bağlantı olmaz) */
export function guvenliAdres(adres: string): string | null {
  const a = adres.trim();
  if (!a) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(a) ? a : `https://${a}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

function gunOnce(iso: string): string | null {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const gun = Math.floor((Date.now() - t) / 86_400_000);
  if (gun < 1) return 'Parola bugün belirlendi.';
  if (gun < 60) return `Parola ${gun} gün önce belirlendi.`;
  const ay = Math.floor(gun / 30);
  return ay < 24 ? `Parola ${ay} ay önce belirlendi.` : `Parola ${Math.floor(gun / 365)} yıl önce belirlendi.`;
}

/**
 * Kayıt ekleme / düzenleme. Her açılışta yeniden bağlanır (üst bileşen `key` verir); form durumu kapanınca bellekten düşer.
 */
export default function KayitPenceresi({
  kayit,
  kapat,
  kaydet,
  sil,
  bildir,
}: {
  /** null: yeni kayıt */
  kayit: KasaKaydi | null;
  kapat: () => void;
  /** Hata metni ya da null (başarı) */
  kaydet: (icerik: KasaIcerik, mevcut: KasaKaydi | null) => Promise<string | null>;
  sil: (kayit: KasaKaydi) => void;
  bildir: (mesaj: string, ton?: 'tamam' | 'hata') => void;
}) {
  const [f, setF] = useState<KasaIcerik>(() => (kayit ? { ...kayit, alanlar: kayit.alanlar.map((a) => ({ ...a })) } : BOS_KAYIT));
  const [kategoriElle, setKategoriElle] = useState(!!kayit);
  const [uretici, setUretici] = useState(false);
  const [uzunluk, setUzunluk] = useState(20);
  const [rakam, setRakam] = useState(true);
  const [simge, setSimge] = useState(true);
  const [parolaNo, setParolaNo] = useState(0);
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const koy = <K extends keyof KasaIcerik>(k: K, v: KasaIcerik[K]) => setF((o) => ({ ...o, [k]: v }));
  const kopyaSonucu = (ad: string, gizli: boolean) => (tamam: boolean) =>
    bildir(tamam ? `${ad} kopyalandı${gizli ? '; 30 sn sonra panodan silinir' : ''}.` : 'Kopyalanamadı. Tarayıcı pano iznini engelliyor.', tamam ? 'tamam' : 'hata');

  const adresDegisti = (v: string) => setF((o) => ({ ...o, adres: v, kategori: kategoriElle ? o.kategori : kategoriTahmin(v, o.baslik) }));
  const uret = (u = uzunluk, r = rakam, s = simge) => {
    koy('parola', parolaUret({ uzunluk: u, rakam: r, simge: s }));
    setParolaNo((n) => n + 1);
  };

  const yolla = async (e: FormEvent) => {
    e.preventDefault();
    if (mesgul) return;
    const baslik = f.baslik.trim();
    if (!baslik) return setHata('Bir başlık yazın (ör. “Gmail – iş”).');
    setMesgul(true);
    setHata(null);
    const parolaDegisti = !kayit || kayit.parola !== f.parola;
    const h = await kaydet(
      {
        ...f,
        baslik,
        kullanici: f.kullanici.trim(),
        adres: f.adres.trim(),
        alanlar: f.alanlar.filter((a) => a.ad.trim() || a.deger).map((a) => ({ ...a, ad: a.ad.trim() })),
        parolaTarihi: parolaDegisti || !f.parolaTarihi ? new Date().toISOString() : f.parolaTarihi,
      },
      kayit,
    );
    if (h) {
      setHata(h);
      setMesgul(false);
    }
  };

  const baglanti = guvenliAdres(f.adres);
  const yas = kayit && kayit.parola === f.parola ? gunOnce(f.parolaTarihi) : null;

  return (
    <Pencere
      baslik={kayit ? 'Kaydı düzenle' : 'Yeni kayıt'}
      acik
      kapat={kapat}
      genislik="max-w-xl"
      altBilgi={
        <div className="flex items-center gap-2">
          {kayit && (
            <button type="button" onClick={() => sil(kayit)} className="inline-flex items-center gap-1.5 px-3 min-h-11 rounded-full text-[14px] font-medium text-red-600 hover:bg-red-50">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Sil
            </button>
          )}
          <span className="flex-1" />
          <button type="button" onClick={kapat} className="apple-pill-btn-secondary px-5 min-h-11 text-[14px]">
            Vazgeç
          </button>
          <button type="submit" form="kasa-kayit-formu" disabled={mesgul} className="apple-pill-btn px-6 min-h-11 text-[14px] font-semibold inline-flex items-center gap-2">
            {mesgul && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Kaydet
          </button>
        </div>
      }
    >
      <form id="kasa-kayit-formu" onSubmit={yolla} autoComplete="off" className="space-y-4">
        <div className="flex items-end gap-1">
          <div className="flex-1 min-w-0">
            <Alan etiket="Başlık">
              <input {...KAYDETME} data-ilk-odak={kayit ? undefined : ''} value={f.baslik} maxLength={120} onChange={(e) => koy('baslik', e.target.value)} placeholder="ör. Gmail – iş, Instagram, Plesk" className={GIRDI} />
            </Alan>
          </div>
          <button type="button" onClick={() => koy('favori', !f.favori)} aria-pressed={f.favori} aria-label="Sık kullanılan" title="Sık kullanılan" className={SIMGE_DUGME}>
            <Star className={cn('w-5 h-5', f.favori && 'fill-amber-400 text-amber-500')} aria-hidden="true" />
          </button>
        </div>

        <Alan etiket="Kategori">
          <select
            value={f.kategori}
            onChange={(e) => {
              setKategoriElle(true);
              koy('kategori', e.target.value as KasaIcerik['kategori']);
            }}
            className={GIRDI}
          >
            {KATEGORILER.map((k) => (
              <option key={k.id} value={k.id}>
                {k.ad}
              </option>
            ))}
          </select>
        </Alan>

        <Alan etiket="Kullanıcı adı / e-posta">
          <div className="flex items-center gap-1">
            <input {...KAYDETME} value={f.kullanici} maxLength={254} onChange={(e) => koy('kullanici', e.target.value)} className={cn(GIRDI, 'flex-1 min-w-0')} />
            <button type="button" disabled={!f.kullanici} onClick={async () => kopyaSonucu('Kullanıcı adı', false)(await kopyala(f.kullanici, false))} aria-label="Kullanıcı adını kopyala" className={SIMGE_DUGME}>
              <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        </Alan>

        <div>
          <span className="block text-[13px] font-medium text-[#515154] mb-1.5">Parola</span>
          <GizliGirdi
            key={parolaNo}
            ad="Parola"
            deger={f.parola}
            degistir={(v) => koy('parola', v.slice(0, 1000))}
            kopyalandi={kopyaSonucu('Parola', true)}
            gosterBaslangic={parolaNo > 0}
            ek={
              <button
                type="button"
                onClick={() => {
                  setUretici(true);
                  uret();
                }}
                aria-label="Güçlü parola üret"
                title="Güçlü parola üret"
                className={SIMGE_DUGME}
              >
                <RefreshCw className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            }
          />
          {uretici && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 bg-[#F5F5F7] rounded-2xl px-4 py-3 text-[13px] text-[#515154]">
              <label className="flex items-center gap-2 flex-1 min-w-[180px]">
                Uzunluk <b className="tabular-nums text-[#1D1D1F] w-5">{uzunluk}</b>
                <input
                  type="range"
                  min={10}
                  max={40}
                  value={uzunluk}
                  onChange={(e) => {
                    const u = Number(e.target.value);
                    setUzunluk(u);
                    uret(u);
                  }}
                  className="flex-1 accent-[#0071E3]"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={rakam} onChange={(e) => { setRakam(e.target.checked); uret(uzunluk, e.target.checked); }} className="accent-[#0071E3]" />
                Rakam
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={simge} onChange={(e) => { setSimge(e.target.checked); uret(uzunluk, rakam, e.target.checked); }} className="accent-[#0071E3]" />
                Simge
              </label>
            </div>
          )}
          {yas && <span className="block text-[12px] text-[#6E6E73] mt-1.5">{yas}</span>}
        </div>

        <Alan etiket="Giriş adresi">
          <div className="flex items-center gap-1">
            <input {...KAYDETME} inputMode="url" value={f.adres} maxLength={2000} onChange={(e) => adresDegisti(e.target.value)} placeholder="ör. instagram.com" className={cn(GIRDI, 'flex-1 min-w-0')} />
            {baglanti && (
              <a href={baglanti} target="_blank" rel="noopener noreferrer" aria-label="Adresi yeni sekmede aç" className={SIMGE_DUGME}>
                <ExternalLink className="w-[18px] h-[18px]" aria-hidden="true" />
              </a>
            )}
          </div>
        </Alan>

        <div className="space-y-2">
          <span className="block text-[13px] font-medium text-[#515154]">Ek alanlar (PIN, kurtarma kodu, güvenlik sorusu…)</span>
          {f.alanlar.map((a, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-1.5 sm:items-center">
              <input
                {...KAYDETME}
                aria-label={`Ek alan ${i + 1} adı`}
                value={a.ad}
                maxLength={60}
                placeholder="Alan adı"
                onChange={(e) => koy('alanlar', f.alanlar.map((x, j) => (j === i ? { ...x, ad: e.target.value } : x)))}
                className={cn(GIRDI, 'sm:w-40 sm:shrink-0')}
              />
              <div className="flex-1 min-w-0">
                <GizliGirdi
                  ad={a.ad || `Ek alan ${i + 1}`}
                  deger={a.deger}
                  yerTutucu="Değer"
                  degistir={(v) => koy('alanlar', f.alanlar.map((x, j) => (j === i ? { ...x, deger: v.slice(0, 4000) } : x)))}
                  kopyalandi={kopyaSonucu(a.ad || 'Değer', true)}
                  ek={
                    <button type="button" onClick={() => koy('alanlar', f.alanlar.filter((_, j) => j !== i))} aria-label={`Ek alan ${i + 1}: kaldır`} className={SIMGE_DUGME}>
                      <X className="w-[18px] h-[18px]" aria-hidden="true" />
                    </button>
                  }
                />
              </div>
            </div>
          ))}
          {f.alanlar.length < 20 && (
            <button type="button" onClick={() => koy('alanlar', [...f.alanlar, { ad: '', deger: '', gizli: true }])} className="inline-flex items-center gap-1.5 min-h-11 px-3 -ml-3 rounded-full text-[14px] font-medium text-[#0071E3] hover:bg-[#0071E3]/[0.06]">
              <Plus className="w-4 h-4" aria-hidden="true" />
              Alan ekle
            </button>
          )}
        </div>

        <Alan etiket="Notlar">
          <textarea {...KAYDETME} value={f.notlar} maxLength={10000} rows={3} onChange={(e) => koy('notlar', e.target.value)} className={cn(GIRDI, 'py-2.5 resize-y')} />
        </Alan>

        {hata && (
          <p role="alert" className="text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
            {hata}
          </p>
        )}
      </form>
    </Pencere>
  );
}
