/**
 * POSTA MERKEZİ — arka uç ile arayüz arasındaki ortak sözleşme (istemci + sunucu; gizli değer içermez).
 *
 * Köken: KGLEX'in çok hesaplı posta merkezi (kglex_back: imap-sync, mailer, mail-accounts, posta-parola, posta-tls).
 * Buradaki sürüm hukuk bürosuna özgü her şeyden (dosya/müvekkil bağlama, KEP, tasnif kuralları) arındırılmıştır:
 * tek amaç, sahip olunan bütün sitelerin posta kutularını tek ekrandan (web + telefon) yönetmektir.
 *
 * Bütün /api/posta/* rotaları `requireRole(request, 'posta', 'write')` ile korunur (yalnız Süper Admin).
 * Yanıt biçimi: başarı `{ success: true, ... }`, hata `{ success: false, error: string }`.
 * Parolalar tarayıcıya HİÇBİR ZAMAN dönmez; yalnız `...ParolaVar` bayrağı döner.
 */

export type SmtpGuvenlik = 'ssl' | 'starttls' | 'auto';

/** GET /api/posta/hesaplar → { success, hesaplar, anahtarVar, gercekBaglanti } */
export interface PostaHesap {
  id: number;
  /** Kısa ad: "YSNSOFT", "Patiotel" … */
  etiket: string;
  email: string;
  gonderenAd: string | null;
  /** Listede hesabı ayırt eden renk (#rrggbb) */
  renk: string;
  imapHost: string;
  imapPort: number;
  imapSecure: boolean;
  imapUser: string;
  imapParolaVar: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: SmtpGuvenlik;
  smtpUser: string;
  smtpParolaVar: boolean;
  aktif: boolean;
  /** Yeni ileti yazarken önce seçili gelen hesap */
  varsayilan: boolean;
  sonSenkron: string | null;
  sonHata: string | null;
  /** Gelen kutusundaki okunmamış sayısı */
  okunmamis: number;
}

export interface HesaplarYaniti {
  success: true;
  hesaplar: PostaHesap[];
  /** POSTA_SIFRE_ANAHTARI tanımlı mı (değilse hesap kaydedilemez — fail closed) */
  anahtarVar: boolean;
  /** Gerçek IMAP/SMTP bağlantısı açık mı (üretim ya da POSTA_GERCEK_BAGLANTI=1 / ALLOW_REAL_OUTBOUND=1) */
  gercekBaglanti: boolean;
}

/**
 * GET /api/posta/onerilen → { success, kutular } — sunucumuzdaki kendi sitelerimizin kutuları, tek tıkla ekleme için.
 * Parola içermez; yalnız hangi kutuların zaten ekli olduğunu (`eklendi`) bildirir.
 */
export interface OnerilenKutu {
  email: string;
  etiket: string;
  gonderenAd: string;
  eklendi: boolean;
}
export interface OnerilenYaniti {
  success: true;
  kutular: OnerilenKutu[];
}

/**
 * POST /api/posta/hesaplar (yeni) · PUT /api/posta/hesaplar/[id] (güncelle; boş parola = eskisi korunur)
 * DELETE /api/posta/hesaplar/[id] (hesap + yereldeki iletileri silinir; sunucudaki kutuya dokunulmaz)
 * Yanıt: { success, hesap: PostaHesap }
 */
export interface HesapGirdisi {
  etiket: string;
  email: string;
  gonderenAd?: string | null;
  renk?: string;
  imapHost: string;
  imapPort?: number;
  imapSecure?: boolean;
  imapUser: string;
  imapPass?: string;
  smtpHost: string;
  smtpPort?: number;
  smtpSecure?: SmtpGuvenlik;
  smtpUser: string;
  smtpPass?: string;
  aktif?: boolean;
  varsayilan?: boolean;
}

/** POST /api/posta/hesaplar/test — gövde: HesapGirdisi (+ düzenlemede `id`; boş parola kayıtlıdan alınır) */
export interface BaglantiTesti {
  success: true;
  imap: { ok: boolean; error?: string } | null;
  smtp: { ok: boolean; error?: string } | null;
}

/** POST /api/posta/senkron — gövde: { hesapId?: number } (yoksa bütün aktif hesaplar) */
export interface SenkronYaniti {
  success: true;
  sonuc: Array<{ hesapId: number; alinan: number; error?: string }>;
}

export type PostaKlasor = 'gelen' | 'gonderilen' | 'yildizli' | 'arsiv' | 'cop';

export interface IletiOzet {
  id: number;
  hesapId: number;
  /** true = gelen, false = bu panelden gönderilen */
  gelen: boolean;
  kimdenAd: string | null;
  kimdenAdres: string;
  /** Virgülle ayrılmış adresler */
  kime: string;
  konu: string;
  /** Gövdenin ilk ~140 karakteri (düz metin) */
  onizleme: string;
  /** ISO 8601 */
  tarih: string;
  okundu: boolean;
  yildizli: boolean;
  ekVar: boolean;
}

/**
 * GET /api/posta/iletiler?klasor=gelen&hesapId=3&q=fatura&okunmamis=1&sayfa=1
 * `hesapId` yoksa bütün hesaplar (birleşik kutu). En yeni üstte.
 */
export interface IletiListesi {
  success: true;
  iletiler: IletiOzet[];
  toplam: number;
  sayfa: number;
  sayfaBoyu: number;
  sayaclar: {
    /** Bütün hesaplarda gelen kutusu okunmamış toplamı */
    gelenOkunmamis: number;
    /** hesapId → gelen kutusu okunmamış */
    hesap: Record<number, number>;
  };
}

export interface IletiEk {
  id: number;
  ad: string;
  tur: string | null;
  boyut: number;
  /** Gövdeye gömülü görsel (cid:) — ek listesinde gösterilmez */
  satirIci: boolean;
}

/**
 * GET /api/posta/iletiler/[id]            → uzak görseller kapalı (izleme pikseli koruması)
 * GET /api/posta/iletiler/[id]?gorseller=1 → uzak görseller açık
 * `html` sunucuda temizlenmiştir (betik/form/olay öznitelikleri yok; cid: görseller data: olarak gömülü)
 * ama yine de YALNIZ sandbox'lı (allow-scripts ve allow-same-origin OLMAYAN) iframe `srcDoc` içinde gösterilir.
 * Açmak iletiyi okundu yapmaz; arayüz ayrıca PATCH 'okundu' gönderir.
 */
export interface IletiDetay extends IletiOzet {
  cc: string | null;
  bcc: string | null;
  metin: string | null;
  html: string | null;
  /** Gövdede engellenmiş uzak görsel var (arayüz "Görselleri göster" düğmesi çıkarır) */
  uzakGorselVar: boolean;
  ekler: IletiEk[];
  /** Yanıtın gideceği adres (Reply-To varsa o, yoksa gönderen) */
  yanitAdresi: string;
}

export interface IletiYaniti {
  success: true;
  ileti: IletiDetay;
}

export type IletiIslem =
  | 'okundu'
  | 'okunmadi'
  | 'yildiz'
  | 'yildiz-kaldir'
  | 'arsivle'
  | 'arsivden-cikar'
  | 'cope-at'
  | 'geri-al'
  /** Yalnız çöpteki iletide: yerelden kalıcı siler (sunucudaki kopyaya dokunmaz, yeniden içe alınmaz) */
  | 'kalici-sil';

/** PATCH /api/posta/iletiler — gövde: IletiIslemGirdisi → { success, etkilenen: number } */
export interface IletiIslemGirdisi {
  idler: number[];
  islem: IletiIslem;
}

/** GET /api/posta/ekler/[id] → dosya (Content-Disposition: attachment; X-Content-Type-Options: nosniff) */

/**
 * POST /api/posta/gonder — multipart/form-data:
 *   hesapId, kime, cc?, bcc?, konu, metin (düz metin), yanitlananId?, tur? ('yanit' | 'ilet'),
 *   iletEkleri? ('1' = iletilen iletinin ekleri de eklensin), ekler (File, birden çok)
 * Gerçek bağlantı kapalıyken gönderilmez, 'SIMULATED' olarak Gönderilenler'e kaydedilir.
 */
export interface GonderYaniti {
  success: true;
  durum: 'SENT' | 'SIMULATED';
  iletiId: number;
}

export interface PostaHata {
  success: false;
  error: string;
}

/** Hesap renkleri (yeni hesaba sırayla atanır) */
export const HESAP_RENKLERI = ['#2563eb', '#16a34a', '#d97706', '#db2777', '#7c3aed', '#0891b2', '#dc2626', '#4b5563'] as const;
