/**
 * POSTA MERKEZİ — tarayıcı tarafı küçük fetch sarmalayıcıları (yalnız arayüz kullanır).
 * Sözleşme: src/lib/posta/tipler.ts. Her istek aynı kökenli çerezle ve önbelleksiz gider; sunucunun
 * `{ success:false, error }` yanıtı, `error` metniyle birlikte `PostaApiHatasi` olarak fırlatılır.
 */
import type {
  BaglantiTesti,
  BildirimAyarlari,
  BildirimAyarlariYaniti,
  CevapBekleyenOge,
  EkMerkeziOgesi,
  GonderYaniti,
  HesapGirdisi,
  HesaplarYaniti,
  IletiAiAnaliz,
  IletiIslemGirdisi,
  IletiListesi,
  IletiOzet,
  IletiYaniti,
  KategoriKurali,
  OnerilenYaniti,
  OtomatikYanitAyari,
  PostaGorev,
  PostaHesap,
  PostaKategori,
  PostaKategoriFiltre,
  PostaKategoriKaynak,
  PostaKlasor,
  PostaSablon,
  PostaTasarimTema,
  RehberKisi,
  RehberKisiGirdisi,
  RehberYaniti,
  SenkronYaniti,
  ZamanliGonderim,
} from '@/lib/posta/tipler';

export class PostaApiHatasi extends Error {
  /** HTTP durum kodu (ağ hatasında 0) */
  readonly durum: number;
  constructor(mesaj: string, durum: number) {
    super(mesaj);
    this.name = 'PostaApiHatasi';
    this.durum = durum;
  }
}

async function istek<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, credentials: 'same-origin', cache: 'no-store' });
  } catch {
    throw new PostaApiHatasi('Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.', 0);
  }
  const veri = (await res.json().catch(() => null)) as ({ success?: boolean; error?: string } & T) | null;
  if (!res.ok || !veri || veri.success === false) {
    const varsayilan =
      res.status === 401
        ? 'Oturumun süresi doldu. Yeniden giriş yapın.'
        : res.status === 403
          ? 'Bu ekran yalnız Süper Admin içindir.'
          : `İstek başarısız (HTTP ${res.status}).`;
    throw new PostaApiHatasi(veri?.error || varsayilan, res.status);
  }
  return veri;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export interface TakvimAyarKayit {
  varsayilanTamponDk: number;
  calismaBaslangic: string;
  calismaBitis: string;
}

export interface TakvimEtkinlikKayit {
  id: number;
  baslik: string;
  baslangic: string;
  bitis: string;
  konum: string | null;
  aciklama: string | null;
  renk: string;
  tamponDk: number | null;
  katilimcilar: string | null;
  durum: 'PLANLANDI' | 'ONAYLANDI' | 'TAMAMLANDI' | 'IPTAL';
  iletiId: number | null;
  hesapId: number | null;
  olusturma: string;
}

export interface ListeSorgusu {
  klasor: PostaKlasor;
  hesapId?: number | null;
  hesapIdler?: number[] | null;
  kategori?: PostaKategoriFiltre | null;
  q?: string;
  okunmamis?: boolean;
  ekli?: boolean;
  yildizli?: boolean;
  vip?: boolean;
  gun?: number | null;
  sayfa?: number;
}

export const postaApi = {
  hesaplar: () => istek<HesaplarYaniti>('/api/posta/hesaplar'),
  onerilenler: () => istek<OnerilenYaniti>('/api/posta/onerilen'),
  hesapEkle: (g: HesapGirdisi) => istek<{ success: true; hesap: PostaHesap }>('/api/posta/hesaplar', json('POST', g)),
  hesapGuncelle: (id: number, g: HesapGirdisi) =>
    istek<{ success: true; hesap: PostaHesap }>(`/api/posta/hesaplar/${id}`, json('PUT', g)),
  hesapSil: (id: number) => istek<{ success: true }>(`/api/posta/hesaplar/${id}`, { method: 'DELETE' }),
  hesapSirala: (idler: number[]) =>
    istek<{ success: true; hesaplar: PostaHesap[] }>('/api/posta/hesaplar/sira', json('POST', { idler })),
  baglantiTesti: (g: HesapGirdisi & { id?: number }) => istek<BaglantiTesti>('/api/posta/hesaplar/test', json('POST', g)),
  sunucuBul: (email: string) =>
    istek<{
      success: true;
      saglayici: string;
      saglayiciAd: string;
      uygulamaParolasiGerekli: boolean;
      imapHost: string;
      imapPort: number;
      imapSecure: boolean;
      smtpHost: string;
      smtpPort: number;
      smtpSecure: 'ssl' | 'starttls' | 'auto';
    }>('/api/posta/hesaplar/otomatik', json('POST', { email })),

  senkron: (hesapId?: number) =>
    istek<SenkronYaniti>('/api/posta/senkron', json('POST', hesapId ? { hesapId } : {})),

  iletiler: (s: ListeSorgusu) => {
    const p = new URLSearchParams({ klasor: s.klasor });
    if (s.hesapId) p.set('hesapId', String(s.hesapId));
    else if (s.hesapIdler?.length) p.set('hesapIdler', s.hesapIdler.join(','));
    if (s.kategori && s.klasor === 'gelen') p.set('kategori', s.kategori);
    if (s.q?.trim()) p.set('q', s.q.trim());
    if (s.okunmamis) p.set('okunmamis', '1');
    if (s.ekli) p.set('ekli', '1');
    if (s.yildizli) p.set('yildizli', '1');
    if (s.vip) p.set('vip', '1');
    if (s.gun && s.gun > 0) p.set('gun', String(s.gun));
    if (s.sayfa && s.sayfa > 1) p.set('sayfa', String(s.sayfa));
    return istek<IletiListesi>(`/api/posta/iletiler?${p}`);
  },
  ileti: (id: number, gorseller = false) =>
    istek<IletiYaniti>(`/api/posta/iletiler/${id}${gorseller ? '?gorseller=1' : ''}`),
  islem: (g: IletiIslemGirdisi) => istek<{ success: true; etkilenen: number }>('/api/posta/iletiler', json('PATCH', g)),
  kategoriDegistir: (
    id: number,
    g: { kategori: PostaKategori | null; herZaman?: boolean; kapsam?: 'ADRES' | 'ALAN' },
  ) =>
    istek<{
      success: true;
      kategori: PostaKategori;
      kategoriKaynak: PostaKategoriKaynak;
      kural?: { gonderen: string; uygulanan: number } | null;
    }>(`/api/posta/iletiler/${id}/kategori`, json('PATCH', g)),

  kurallar: () => istek<{ success: true; kurallar: KategoriKurali[] }>('/api/posta/kurallar'),
  kuralEkle: (gonderen: string, kategori: PostaKategori) =>
    istek<{ success: true; kural: KategoriKurali; uygulanan: number; kurallar: KategoriKurali[] }>(
      '/api/posta/kurallar',
      json('POST', { gonderen, kategori }),
    ),
  kuralSil: (id: number) =>
    istek<{ success: true; kurallar: KategoriKurali[] }>(`/api/posta/kurallar/${id}`, { method: 'DELETE' }),
  yenidenSinifla: () =>
    istek<{ success: true; taranan: number; degisen: number; kurallar: KategoriKurali[] }>(
      '/api/posta/kurallar',
      json('POST', { yeniden: true }),
    ),

  sablonlar: () => istek<{ success: true; sablonlar: PostaSablon[] }>('/api/posta/sablonlar'),
  sablonEkle: (g: {
    ad: string;
    kategori?: string;
    tema?: PostaTasarimTema;
    ustEtiket?: string | null;
    konu: string;
    metin: string;
    butonMetin?: string | null;
    butonUrl?: string | null;
  }) => istek<{ success: true; sablon: PostaSablon; sablonlar: PostaSablon[] }>('/api/posta/sablonlar', json('POST', g)),
  sablonSil: (id: string) =>
    istek<{ success: true; sablonlar: PostaSablon[] }>(`/api/posta/sablonlar/${id}`, { method: 'DELETE' }),

  aiOzetle: (iletiId: number) =>
    istek<{ success: true; ozet: string }>('/api/posta/ai', json('POST', { islem: 'ozetle', iletiId })),
  aiYanitla: (iletiId: number, ton: 'resmi' | 'samimi' | 'kisa') =>
    istek<{ success: true; metin: string }>('/api/posta/ai', json('POST', { islem: 'yanitla', iletiId, ton })),
  aiAkilliAnaliz: (iletiId: number, yenile = false) =>
    istek<{ success: true; analiz: IletiAiAnaliz; onbellekten: boolean }>(
      '/api/posta/ai',
      json('POST', { islem: 'akilli-analiz', iletiId, yenile }),
    ),
  aiTopluTara: (limit = 5) =>
    istek<{
      success: true;
      taranan: number;
      sonuclar: Array<{
        iletiId: number;
        hesapId: number;
        kimden: string;
        konu: string;
        analiz: IletiAiAnaliz;
      }>;
    }>('/api/posta/ai', json('POST', { islem: 'toplu-tara', limit })),
  aiYaz: (g: { islem: 'yaz' | 'duzelt'; talimat?: string; hesapAd?: string; mevcutKonu?: string; mevcutMetin?: string }) =>
    istek<{ success: true; konu: string; metin: string }>('/api/posta/ai', json('POST', g)),
  aiCevir: (g: { hedefDil: 'EN' | 'DE' | 'RU' | 'AR' | 'TR'; mevcutKonu?: string; mevcutMetin: string }) =>
    istek<{ success: true; konu: string; metin: string }>('/api/posta/ai', json('POST', { islem: 'cevir', ...g })),
  aiGunlukBrifing: () =>
    istek<{
      success: true;
      ozet: string;
      maddeler: Array<{ iletiId: number; oncelik: 'ACIL' | 'YUKSEK' | 'NORMAL'; baslik: string; aciklama: string }>;
    }>('/api/posta/ai', json('POST', { islem: 'gunluk-brifing' })),

  temizlikGonderenleri: (s: { hesapId?: number | null; hesapIdler?: number[] | null } = {}) => {
    const p = new URLSearchParams();
    if (s.hesapId) p.set('hesapId', String(s.hesapId));
    else if (s.hesapIdler?.length) p.set('hesapIdler', s.hesapIdler.join(','));
    return istek<{
      success: true;
      gonderenler: Array<{
        adres: string;
        ad: string;
        toplam: number;
        okunmamis: number;
        sonTarih: string;
        kategori: PostaKategori | null;
      }>;
    }>(`/api/posta/temizlik${p.toString() ? `?${p}` : ''}`);
  },
  temizlikUygula: (g: {
    adres: string;
    islem: 'arsivle' | 'cope-at' | 'okundu' | 'onemsiz-kural';
    hesapId?: number | null;
    hesapIdler?: number[] | null;
  }) => istek<{ success: true; etkilenen: number }>('/api/posta/temizlik', json('POST', g)),

  gonderenBaglami: (adres: string) =>
    istek<{
      success: true;
      adres: string;
      toplamIleti: number;
      sonIletiler: IletiOzet[];
      ekler: Array<{ id: number; iletiId: number; dosyaAd: string; icerikTuru: string; boyut: number; tarih: string }>;
      gorevler: PostaGorev[];
    }>(`/api/posta/gonderen?adres=${encodeURIComponent(adres)}`),

  zamanlilar: () => istek<{ success: true; zamanlilar: ZamanliGonderim[] }>('/api/posta/zamanli'),
  zamanliEkle: (g: {
    hesapId: number;
    kime: string;
    cc?: string;
    bcc?: string;
    konu: string;
    metin: string;
    tema: PostaTasarimTema;
    ustEtiket?: string;
    butonMetin?: string;
    butonUrl?: string;
    imza?: boolean;
    gonderimZamani: string;
  }) => istek<{ success: true; kayit: ZamanliGonderim; zamanlilar: ZamanliGonderim[] }>('/api/posta/zamanli', json('POST', g)),
  zamanliSil: (id: number) =>
    istek<{ success: true; zamanlilar: ZamanliGonderim[] }>(`/api/posta/zamanli/${id}`, { method: 'DELETE' }),

  gonder: (form: FormData) => istek<GonderYaniti>('/api/posta/gonder', { method: 'POST', body: form }),

  bildirimAyarlari: () => istek<BildirimAyarlariYaniti>('/api/posta/bildirim-ayarlari'),
  bildirimAyarlariKaydet: (g: BildirimAyarlari) =>
    istek<{ success: true; ayarlar: BildirimAyarlari }>('/api/posta/bildirim-ayarlari', json('PUT', g)),
  bildirimAboneOl: (subscription: { endpoint: string; keys: { p256dh: string; auth: string } }, label?: string) =>
    istek<{ success: true; cihazSayisi: number }>(
      '/api/posta/bildirim-ayarlari',
      json('POST', { action: 'subscribe', subscription, label }),
    ),
  bildirimAboneKaldir: (endpoint: string) =>
    istek<{ success: true; cihazSayisi: number }>(
      '/api/posta/bildirim-ayarlari',
      json('POST', { action: 'unsubscribe', endpoint }),
    ),
  bildirimTest: () =>
    istek<{ success: true; gonderilen: number; hatali: number }>(
      '/api/posta/bildirim-ayarlari',
      json('POST', { action: 'test' }),
    ),

  rehber: () => istek<RehberYaniti>('/api/posta/rehber'),
  rehberEkle: (g: RehberKisiGirdisi) =>
    istek<RehberYaniti & { kisi: RehberKisi }>('/api/posta/rehber', json('POST', g)),
  rehberTopluEkle: (toplu: RehberKisiGirdisi[]) =>
    istek<RehberYaniti & { eklenen: number }>('/api/posta/rehber', json('POST', { toplu })),
  rehberGuncelle: (id: number, g: Partial<RehberKisiGirdisi>) =>
    istek<RehberYaniti & { kisi: RehberKisi }>(`/api/posta/rehber/${id}`, json('PUT', g)),
  rehberSil: (id: number) =>
    istek<RehberYaniti>(`/api/posta/rehber/${id}`, { method: 'DELETE' }),

  ozelNotKaydet: (iletiId: number, ozelNot: string | null) =>
    istek<{ success: true; ozelNot: string | null }>(`/api/posta/iletiler/${iletiId}`, json('PATCH', { ozelNot })),

  eklerMerkezi: (s: { hesapId?: number | null; tur?: string; q?: string } = {}) => {
    const p = new URLSearchParams();
    if (s.hesapId) p.set('hesapId', String(s.hesapId));
    if (s.tur) p.set('tur', s.tur);
    if (s.q?.trim()) p.set('q', s.q.trim());
    return istek<{ success: true; ekler: EkMerkeziOgesi[] }>(`/api/posta/ekler?${p}`);
  },

  cevapBekleyenler: (gun = 2) =>
    istek<{ success: true; ogeler: CevapBekleyenOge[] }>(`/api/posta/cevap-bekleyen?gun=${gun}`),

  crmAktar: (iletiId: number) =>
    istek<{ success: true; leadId: string }>('/api/posta/crm-aktar', json('POST', { iletiId })),

  otomatikYanitlar: () => istek<{ success: true; ayarlar: OtomatikYanitAyari[] }>('/api/posta/otomatik-yanit'),
  otomatikYanitKaydet: (g: OtomatikYanitAyari) =>
    istek<{ success: true; ayar: OtomatikYanitAyari; ayarlar: OtomatikYanitAyari[] }>(
      '/api/posta/otomatik-yanit',
      json('PUT', g),
    ),

  gorevler: () => istek<{ success: true; gorevler: PostaGorev[] }>('/api/posta/gorevler'),
  gorevEkle: (g: {
    baslik: string;
    iletiId?: number | null;
    hesapId?: number | null;
    notlar?: string | null;
    oncelik?: 'YUKSEK' | 'NORMAL';
    sonTarih?: string | null;
  }) => istek<{ success: true; gorev: PostaGorev; gorevler: PostaGorev[] }>('/api/posta/gorevler', json('POST', g)),
  gorevGuncelle: (
    id: number,
    g: { baslik?: string; notlar?: string | null; oncelik?: 'YUKSEK' | 'NORMAL'; sonTarih?: string | null; tamamlandi?: boolean },
  ) => istek<{ success: true; gorev: PostaGorev; gorevler: PostaGorev[] }>(`/api/posta/gorevler/${id}`, json('PATCH', g)),
  gorevSil: (id: number) =>
    istek<{ success: true; gorevler: PostaGorev[] }>(`/api/posta/gorevler/${id}`, { method: 'DELETE' }),

  takvim: () =>
    istek<{
      success: true;
      etkinlikler: TakvimEtkinlikKayit[];
      ayarlar: TakvimAyarKayit;
    }>('/api/posta/takvim'),
  takvimEkle: (g: {
    baslik: string;
    baslangic: string;
    bitis: string;
    konum?: string | null;
    aciklama?: string | null;
    renk?: string;
    tamponDk?: number | null;
    katilimcilar?: string | null;
    durum?: 'PLANLANDI' | 'ONAYLANDI' | 'TAMAMLANDI' | 'IPTAL';
    iletiId?: number | null;
    hesapId?: number | null;
  }) =>
    istek<{
      success: true;
      etkinlik: TakvimEtkinlikKayit;
      etkinlikler: TakvimEtkinlikKayit[];
      ayarlar: TakvimAyarKayit;
    }>('/api/posta/takvim', json('POST', g)),
  takvimGuncelle: (g: {
    id: number;
    durum?: 'PLANLANDI' | 'ONAYLANDI' | 'TAMAMLANDI' | 'IPTAL';
    tamponDk?: number | null;
    baslik?: string;
    konum?: string | null;
    katilimcilar?: string | null;
  }) =>
    istek<{
      success: true;
      etkinlik: TakvimEtkinlikKayit;
      etkinlikler: TakvimEtkinlikKayit[];
      ayarlar: TakvimAyarKayit;
    }>('/api/posta/takvim', json('PATCH', g)),
  takvimAyarKaydet: (ayarlar: Partial<TakvimAyarKayit>) =>
    istek<{
      success: true;
      ayarlar: TakvimAyarKayit;
      etkinlikler: TakvimEtkinlikKayit[];
    }>('/api/posta/takvim', json('PATCH', { ayarlar })),
  takvimSil: (id: number) =>
    istek<{
      success: true;
      etkinlikler: TakvimEtkinlikKayit[];
      ayarlar: TakvimAyarKayit;
    }>(`/api/posta/takvim?id=${id}`, { method: 'DELETE' }),

  faturalar: (ay?: string | null) =>
    istek<{
      success: true;
      ogeler: Array<{
        iletiId: number;
        hesapId: number;
        tarih: string;
        gonderen: string;
        gonderenAdres: string;
        konu: string;
        tutar: number | null;
        paraBirimi: 'TRY' | 'USD' | 'EUR' | null;
        ekler: Array<{ id: number; dosyaAd: string; boyut: number }>;
      }>;
      toplamlar: Record<'TRY' | 'USD' | 'EUR', number>;
    }>(`/api/posta/faturalar${ay ? `?ay=${encodeURIComponent(ay)}` : ''}`),
};

export const ekAdresi = (id: number) => `/api/posta/ekler/${id}`;
