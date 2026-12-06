/**
 * POSTA MERKEZİ — tarayıcı tarafı küçük fetch sarmalayıcıları (yalnız arayüz kullanır).
 * Sözleşme: src/lib/posta/tipler.ts. Her istek aynı kökenli çerezle ve önbelleksiz gider; sunucunun
 * `{ success:false, error }` yanıtı, `error` metniyle birlikte `PostaApiHatasi` olarak fırlatılır.
 */
import type {
  BaglantiTesti,
  GonderYaniti,
  HesapGirdisi,
  HesaplarYaniti,
  IletiIslemGirdisi,
  IletiListesi,
  IletiYaniti,
  OnerilenYaniti,
  PostaHesap,
  PostaKlasor,
  SenkronYaniti,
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

export interface ListeSorgusu {
  klasor: PostaKlasor;
  hesapId?: number | null;
  q?: string;
  okunmamis?: boolean;
  sayfa?: number;
}

export const postaApi = {
  hesaplar: () => istek<HesaplarYaniti>('/api/posta/hesaplar'),
  onerilenler: () => istek<OnerilenYaniti>('/api/posta/onerilen'),
  hesapEkle: (g: HesapGirdisi) => istek<{ success: true; hesap: PostaHesap }>('/api/posta/hesaplar', json('POST', g)),
  hesapGuncelle: (id: number, g: HesapGirdisi) =>
    istek<{ success: true; hesap: PostaHesap }>(`/api/posta/hesaplar/${id}`, json('PUT', g)),
  hesapSil: (id: number) => istek<{ success: true }>(`/api/posta/hesaplar/${id}`, { method: 'DELETE' }),
  baglantiTesti: (g: HesapGirdisi & { id?: number }) => istek<BaglantiTesti>('/api/posta/hesaplar/test', json('POST', g)),

  senkron: (hesapId?: number) =>
    istek<SenkronYaniti>('/api/posta/senkron', json('POST', hesapId ? { hesapId } : {})),

  iletiler: (s: ListeSorgusu) => {
    const p = new URLSearchParams({ klasor: s.klasor });
    if (s.hesapId) p.set('hesapId', String(s.hesapId));
    if (s.q?.trim()) p.set('q', s.q.trim());
    if (s.okunmamis) p.set('okunmamis', '1');
    if (s.sayfa && s.sayfa > 1) p.set('sayfa', String(s.sayfa));
    return istek<IletiListesi>(`/api/posta/iletiler?${p}`);
  },
  ileti: (id: number, gorseller = false) =>
    istek<IletiYaniti>(`/api/posta/iletiler/${id}${gorseller ? '?gorseller=1' : ''}`),
  islem: (g: IletiIslemGirdisi) => istek<{ success: true; etkilenen: number }>('/api/posta/iletiler', json('PATCH', g)),

  gonder: (form: FormData) => istek<GonderYaniti>('/api/posta/gonder', { method: 'POST', body: form }),
};

export const ekAdresi = (id: number) => `/api/posta/ekler/${id}`;
