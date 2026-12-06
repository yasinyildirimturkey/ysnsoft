/** ŞİFRE KASASI — tarayıcı tarafı fetch sarmalayıcıları. Sunucuya giden her kayıt önceden şifrelenmiştir. */
import type { KasaAyar, KasaYaniti, SifreliKayit } from '@/lib/kasa/tipler';

export class KasaApiHatasi extends Error {
  /** HTTP durum kodu (ağ hatasında 0) */
  readonly durum: number;
  constructor(mesaj: string, durum: number) {
    super(mesaj);
    this.name = 'KasaApiHatasi';
    this.durum = durum;
  }
}

async function istek<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new KasaApiHatasi('Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.', 0);
  }
  const veri = (await res.json().catch(() => null)) as ({ success?: boolean; error?: string } & T) | null;
  if (!res.ok || !veri || veri.success === false) {
    const varsayilan =
      res.status === 401 ? 'Oturumun süresi doldu. Yeniden giriş yapın.' : res.status === 403 ? 'Bu ekran yalnız Süper Admin içindir.' : `İstek başarısız (HTTP ${res.status}).`;
    throw new KasaApiHatasi(veri?.error || varsayilan, res.status);
  }
  return veri;
}

export const kasaApi = {
  oku: () => istek<KasaYaniti>('/api/kasa'),
  kur: (ayar: KasaAyar) => istek<{ ayar: KasaAyar }>('/api/kasa/anahtar', 'POST', ayar),
  anahtarDegistir: (ayar: KasaAyar, onceki: string) => istek<{ ayar: KasaAyar }>('/api/kasa/anahtar', 'PUT', { ...ayar, onceki }),
  ekle: (kayitlar: { id: string; veri: string }[]) => istek<{ kayitlar: SifreliKayit[] }>('/api/kasa/kayitlar', 'POST', { kayitlar }),
  guncelle: (id: string, veri: string, surum: number) => istek<{ kayit: SifreliKayit }>(`/api/kasa/kayitlar/${id}`, 'PUT', { veri, surum }),
  sil: (id: string) => istek<{ success: true }>(`/api/kasa/kayitlar/${id}`, 'DELETE'),
};
