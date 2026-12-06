/**
 * ŞİFRE KASASI — istemci/sunucu ortak sözleşmesi (gizli değer içermez).
 *
 * Sıfır bilgi (zero-knowledge) düzeni:
 * - Ana parola ve çözülmüş kayıtlar YALNIZ tarayıcı belleğinde durur; sunucuya, diske, çereze, localStorage'a yazılmaz.
 * - Tarayıcı ana paroladan PBKDF2 ile bir sarma anahtarı türetir; rastgele üretilmiş kasa anahtarını (AES-256-GCM)
 *   bununla sarar. Sunucu yalnız tuzu, tur sayısını, sarılı anahtarı ve şifreli kayıtları saklar.
 * - Sunucu (ve veritabanını ele geçiren biri) başlık, kullanıcı adı dahil hiçbir alanı okuyamaz.
 * - Ana parola unutulursa kayıtlar KURTARILAMAZ; sıfırlama yolu bilerek yoktur.
 */

/** Sunucuda duran kasa başlığı. `sarili` ve kayıt `veri` biçimi: "v1." + base64(12 bayt IV + şifreli metin). */
export interface KasaAyar {
  /** base64, 16 bayt */
  tuz: string;
  /** PBKDF2-SHA256 tur sayısı */
  iter: number;
  /** Ana paroladan türetilen anahtarla sarılmış kasa anahtarı */
  sarili: string;
}

export interface SifreliKayit {
  /** İstemcinin ürettiği UUID; şifrelemede ek doğrulama verisi (AAD) olarak da kullanılır */
  id: string;
  veri: string;
  /** Her güncellemede artar; eski sürümün üzerine yazma 409 ile reddedilir */
  surum: number;
  olusturma: string;
  guncelleme: string;
}

export const KATEGORILER = [
  { id: 'eposta', ad: 'E-posta' },
  { id: 'sosyal', ad: 'Sosyal medya' },
  { id: 'finans', ad: 'Banka & ödeme' },
  { id: 'sunucu', ad: 'Sunucu & alan adı' },
  { id: 'diger', ad: 'Diğer' },
] as const;
export type KasaKategori = (typeof KATEGORILER)[number]['id'];

export interface EkAlan {
  ad: string;
  deger: string;
  /** true: ekranda noktalarla gizlenir (PIN, kurtarma kodu vb.) */
  gizli: boolean;
}

/** Bir kaydın şifrelenmeden önceki (yalnız tarayıcıda var olan) içeriği */
export interface KasaIcerik {
  baslik: string;
  kategori: KasaKategori;
  kullanici: string;
  parola: string;
  adres: string;
  notlar: string;
  alanlar: EkAlan[];
  favori: boolean;
  /** Parolanın en son değiştiği an (ISO) */
  parolaTarihi: string;
}

/** Tarayıcıda çözülmüş kayıt */
export interface KasaKaydi extends KasaIcerik {
  id: string;
  surum: number;
  guncelleme: string;
}

export interface KasaYaniti {
  success: true;
  ayar: KasaAyar | null;
  kayitlar: SifreliKayit[];
}

/** Şifreli yedek dosyası (içeriği sunucudakiyle aynı: ana parola olmadan okunamaz) */
export interface KasaYedegi {
  tur: 'ysn-kasa-yedek';
  surum: 1;
  tarih: string;
  ayar: KasaAyar;
  kayitlar: { id: string; veri: string }[];
}

export const SIFRELI_BICIM = /^v1\.[A-Za-z0-9+/]{38,120000}={0,2}$/;
export const UUID_BICIM = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const ASGARI_ITER = 300_000;
export const AZAMI_ITER = 5_000_000;
export const AZAMI_KAYIT = 5000;
export const ASGARI_ANA_PAROLA = 12;
