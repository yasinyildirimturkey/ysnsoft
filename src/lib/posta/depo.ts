/**
 * Posta Merkezi deposu (YALNIZCA SUNUCU): node:sqlite, data/posta/posta.db; ekler data/posta/ekler/ altÄ±nda.
 *
 * - BÃ¼tÃ¼n SQL parametrelidir; LIKE aramasÄ±nda % ve _ kaÃ§Ä±ÅŸlanÄ±r.
 * - Liste sorgularÄ± gÃ¶vde (metin/html) kolonlarÄ±nÄ± HÄ°Ã‡ seÃ§mez; Ã¶nizleme iÃ§e alÄ±rken ayrÄ±ca yazÄ±lÄ±r.
 * - iisnode birden Ã§ok sÃ¼reÃ§ aÃ§abilir: WAL + busy_timeout, (hesap_id, message_id) tekil dizini Ã§ift kaydÄ± sÃ¼reÃ§ler arasÄ±nda da Ã¶nler.
 * - Diskteki ek adlarÄ±nÄ± biz Ã¼retiriz (UUID); gÃ¶nderenin dosya adÄ± yalnÄ±z veritabanÄ±nda durur, yol olarak hiÃ§ kullanÄ±lmaz.
 * - POSTA_VERI_DIZINI ortam deÄŸiÅŸkeni yalnÄ±z sÄ±nama iÃ§indir (duman testi geÃ§ici klasÃ¶r kullanÄ±r).
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import {
  HESAP_RENKLERI,
  type CevapBekleyenOge,
  type EkMerkeziOgesi,
  type IletiAiAnaliz,
  type IletiEk,
  type IletiOzet,
  type KategoriKurali,
  type KategoriSayac,
  type PostaGorev,
  type PostaHesap,
  type PostaKategori,
  type PostaKategoriFiltre,
  type PostaKategoriKaynak,
  type PostaKlasor,
  type PostaSablon,
  type PostaTasarimTema,
  type RehberKisi,
  type RehberKisiGirdisi,
  type RehberOneri,
  type SmtpGuvenlik,
  type ZamanliGonderim,
} from '@/lib/posta/tipler';
import {
  alanAdi,
  gecerliKategori,
  kategoriBelirle,
  KATEGORI_FILTRELERI,
  ONEMLI_KATEGORILER,
  ONEMSIZ_KATEGORILER,
  yalinEposta,
  type BaslikMeta,
  type GonderenKurali,
} from '@/lib/posta/kategori';

export function veriDizini(): string {
  return process.env.POSTA_VERI_DIZINI || path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'posta');
}
export function eklerDizini(): string {
  return path.join(veriDizini(), 'ekler');
}

let db: DatabaseSync | null = null;
let dbYolu = '';

const SEMA = `
CREATE TABLE IF NOT EXISTS hesaplar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  etiket TEXT NOT NULL,
  email TEXT NOT NULL,
  gonderen_ad TEXT,
  renk TEXT NOT NULL,
  imap_host TEXT NOT NULL,
  imap_port INTEGER NOT NULL DEFAULT 993,
  imap_secure INTEGER NOT NULL DEFAULT 1,
  imap_user TEXT NOT NULL,
  imap_pass TEXT NOT NULL DEFAULT '',
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER NOT NULL DEFAULT 587,
  smtp_secure TEXT NOT NULL DEFAULT 'auto',
  smtp_user TEXT NOT NULL,
  smtp_pass TEXT NOT NULL DEFAULT '',
  aktif INTEGER NOT NULL DEFAULT 1,
  varsayilan INTEGER NOT NULL DEFAULT 0,
  sira INTEGER NOT NULL DEFAULT 0,
  son_senkron TEXT,
  son_hata TEXT,
  olusturma TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS iletiler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hesap_id INTEGER NOT NULL REFERENCES hesaplar(id) ON DELETE CASCADE,
  message_id TEXT NOT NULL,
  gelen INTEGER NOT NULL,
  kimden_ad TEXT,
  kimden_adres TEXT NOT NULL,
  kime TEXT NOT NULL DEFAULT '',
  cc TEXT,
  bcc TEXT,
  yanit_adresi TEXT,
  konu TEXT NOT NULL DEFAULT '',
  onizleme TEXT NOT NULL DEFAULT '',
  metin TEXT,
  html TEXT,
  tarih TEXT NOT NULL,
  okundu INTEGER NOT NULL DEFAULT 0,
  yildizli INTEGER NOT NULL DEFAULT 0,
  arsiv INTEGER NOT NULL DEFAULT 0,
  cop INTEGER NOT NULL DEFAULT 0,
  ek_var INTEGER NOT NULL DEFAULT 0,
  durum TEXT,
  in_reply_to TEXT,
  referanslar TEXT,
  kategori TEXT,
  kategori_kaynak TEXT,
  baslik_meta TEXT,
  olusturma TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS iletiler_hesap_mid ON iletiler(hesap_id, message_id);
CREATE INDEX IF NOT EXISTS iletiler_hesap_tarih ON iletiler(hesap_id, tarih);
CREATE INDEX IF NOT EXISTS iletiler_tarih ON iletiler(tarih);
CREATE TABLE IF NOT EXISTS kategori_kurallari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gonderen TEXT NOT NULL UNIQUE,
  kategori TEXT NOT NULL,
  olusturma TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posta_sablonlari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ad TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'Ã–zel',
  tema TEXT NOT NULL DEFAULT 'kurumsal',
  ust_etiket TEXT,
  konu TEXT NOT NULL DEFAULT '',
  metin TEXT NOT NULL DEFAULT '',
  buton_metin TEXT,
  buton_url TEXT,
  olusturma TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS zamanli_gonderimler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hesap_id INTEGER NOT NULL REFERENCES hesaplar(id) ON DELETE CASCADE,
  kime TEXT NOT NULL,
  cc TEXT,
  bcc TEXT,
  konu TEXT NOT NULL DEFAULT '',
  metin TEXT NOT NULL DEFAULT '',
  tema TEXT NOT NULL DEFAULT 'kurumsal',
  ust_etiket TEXT,
  buton_metin TEXT,
  buton_url TEXT,
  imza INTEGER NOT NULL DEFAULT 1,
  gonderim_zamani TEXT NOT NULL,
  durum TEXT NOT NULL DEFAULT 'BEKLIYOR',
  hata TEXT,
  olusturma TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS zamanli_durum_zaman ON zamanli_gonderimler(durum, gonderim_zamani);
CREATE TABLE IF NOT EXISTS ekler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ileti_id INTEGER NOT NULL REFERENCES iletiler(id) ON DELETE CASCADE,
  ad TEXT NOT NULL,
  tur TEXT,
  boyut INTEGER NOT NULL DEFAULT 0,
  dosya TEXT NOT NULL,
  cid TEXT,
  satir_ici INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS ekler_ileti ON ekler(ileti_id);
CREATE TABLE IF NOT EXISTS silinenler (
  hesap_id INTEGER NOT NULL,
  message_id TEXT NOT NULL,
  zaman TEXT NOT NULL,
  PRIMARY KEY (hesap_id, message_id)
);
CREATE TABLE IF NOT EXISTS rehber_kisiler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ad TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  sirket TEXT,
  telefon TEXT,
  grup TEXT NOT NULL DEFAULT 'MÃ¼ÅŸteri',
  vip INTEGER NOT NULL DEFAULT 0,
  site TEXT,
  notlar TEXT,
  olusturma TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rehber_vip_ad ON rehber_kisiler(vip DESC, ad ASC);
CREATE TABLE IF NOT EXISTS posta_gorevler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ileti_id INTEGER REFERENCES iletiler(id) ON DELETE SET NULL,
  hesap_id INTEGER REFERENCES hesaplar(id) ON DELETE SET NULL,
  baslik TEXT NOT NULL,
  notlar TEXT,
  oncelik TEXT NOT NULL DEFAULT 'NORMAL',
  son_tarih TEXT,
  tamamlandi INTEGER NOT NULL DEFAULT 0,
  olusturma TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS gorev_durum_tarih ON posta_gorevler(tamamlandi ASC, oncelik DESC, olusturma DESC);
CREATE TABLE IF NOT EXISTS posta_etkinlikler (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  baslik TEXT NOT NULL,
  baslangic TEXT NOT NULL,
  bitis TEXT NOT NULL,
  konum TEXT,
  aciklama TEXT,
  renk TEXT NOT NULL DEFAULT '#0071E3',
  ileti_id INTEGER REFERENCES iletiler(id) ON DELETE SET NULL,
  hesap_id INTEGER REFERENCES hesaplar(id) ON DELETE SET NULL,
  olusturma TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS etkinlik_baslangic ON posta_etkinlikler(baslangic ASC);
CREATE TABLE IF NOT EXISTS posta_takvim_ayarlari (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  varsayilan_tampon_dk INTEGER NOT NULL DEFAULT 15,
  calisma_baslangic TEXT NOT NULL DEFAULT '09:00',
  calisma_bitis TEXT NOT NULL DEFAULT '18:00'
);
`;

/** VeritabanÄ± baÄŸlantÄ±sÄ± (sÃ¼reÃ§ baÅŸÄ±na tek; ilk aÃ§Ä±lÄ±ÅŸta ÅŸema kurulur). */
export function vt(): DatabaseSync {
  const yol = path.join(veriDizini(), 'posta.db');
  if (db && dbYolu === yol) return db;
  if (db) { try { db.close(); } catch { /* yok say */ } }
  fs.mkdirSync(path.dirname(yol), { recursive: true });
  fs.mkdirSync(eklerDizini(), { recursive: true });
  const yeni = new DatabaseSync(yol);
  yeni.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  yeni.exec(SEMA);
  // Mevcut veritabanlarÄ± iÃ§in gÃ¼venli geÃ§iÅŸ: hesap sÄ±ralama kolonu (sira)
  const kolonlar = yeni.prepare('PRAGMA table_info(hesaplar)').all().map((c) => String(c.name));
  if (!kolonlar.includes('sira')) {
    yeni.exec('ALTER TABLE hesaplar ADD COLUMN sira INTEGER NOT NULL DEFAULT 0');
    const mevcutlar = yeni.prepare('SELECT id FROM hesaplar ORDER BY varsayilan DESC, etiket COLLATE NOCASE, id').all();
    const guncelle = yeni.prepare('UPDATE hesaplar SET sira = ? WHERE id = ?');
    mevcutlar.forEach((r, idx) => guncelle.run(idx + 1, sayi(r.id)));
  }
  if (!kolonlar.includes('logo_url')) yeni.exec('ALTER TABLE hesaplar ADD COLUMN logo_url TEXT');
  if (!kolonlar.includes('imza_unvan')) yeni.exec('ALTER TABLE hesaplar ADD COLUMN imza_unvan TEXT');
  if (!kolonlar.includes('imza_telefon')) yeni.exec('ALTER TABLE hesaplar ADD COLUMN imza_telefon TEXT');
  if (!kolonlar.includes('imza_web')) yeni.exec('ALTER TABLE hesaplar ADD COLUMN imza_web TEXT');
  // Mevcut veritabanları için güvenli geçiş: posta_etkinlikler CRM & tampon kolonları
  const etkKolonlar = yeni.prepare('PRAGMA table_info(posta_etkinlikler)').all().map((c) => String(c.name));
  if (!etkKolonlar.includes('tampon_dk')) yeni.exec('ALTER TABLE posta_etkinlikler ADD COLUMN tampon_dk INTEGER');
  if (!etkKolonlar.includes('katilimcilar')) yeni.exec('ALTER TABLE posta_etkinlikler ADD COLUMN katilimcilar TEXT');
  if (!etkKolonlar.includes('durum')) yeni.exec("ALTER TABLE posta_etkinlikler ADD COLUMN durum TEXT NOT NULL DEFAULT 'PLANLANDI'");
  // Mevcut veritabanlarÄ± iÃ§in gÃ¼venli geÃ§iÅŸ: iletiler kategori & hatÄ±rlatma kolonlarÄ±
  const iletiKolonlari = yeni.prepare('PRAGMA table_info(iletiler)').all().map((c) => String(c.name));
  if (!iletiKolonlari.includes('kategori')) yeni.exec('ALTER TABLE iletiler ADD COLUMN kategori TEXT');
  if (!iletiKolonlari.includes('kategori_kaynak')) yeni.exec('ALTER TABLE iletiler ADD COLUMN kategori_kaynak TEXT');
  if (!iletiKolonlari.includes('baslik_meta')) yeni.exec('ALTER TABLE iletiler ADD COLUMN baslik_meta TEXT');
  if (!iletiKolonlari.includes('hatirlatma_zamani')) yeni.exec('ALTER TABLE iletiler ADD COLUMN hatirlatma_zamani TEXT');
  if (!iletiKolonlari.includes('ozel_not')) yeni.exec('ALTER TABLE iletiler ADD COLUMN ozel_not TEXT');
  if (!iletiKolonlari.includes('ai_analiz')) yeni.exec('ALTER TABLE iletiler ADD COLUMN ai_analiz TEXT');
  yeni.exec('CREATE INDEX IF NOT EXISTS iletiler_kategori ON iletiler(gelen, arsiv, cop, kategori, tarih)');
  // Kalıcı silmenin sunucuya yansıması: 1 = sunucudaki kopya henüz silinmedi (eski mezar taşları 0 kalır, geriye dönük silme yapılmaz)
  const silinenKolonlari = yeni.prepare('PRAGMA table_info(silinenler)').all().map((c) => String(c.name));
  if (!silinenKolonlari.includes('sunucu_bekliyor')) yeni.exec('ALTER TABLE silinenler ADD COLUMN sunucu_bekliyor INTEGER NOT NULL DEFAULT 0');
  db = yeni;
  dbYolu = yol;
  // HenÃ¼z sÄ±nÄ±flanmamÄ±ÅŸ mevcut gelen iletileri bir kerede otomatik tasnif et
  kategorisizleriSinifla();
  return yeni;
}

/** SÄ±nama iÃ§in: baÄŸlantÄ±yÄ± kapat (geÃ§ici klasÃ¶r silinebilsin). */
export function vtKapat() {
  if (db) { try { db.close(); } catch { /* yok say */ } }
  db = null;
  dbYolu = '';
}

/** Birden Ã§ok yazmayÄ± tek iÅŸlemde yapar. */
export function islem<T>(fn: () => T): T {
  const d = vt();
  d.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    d.exec('COMMIT');
    return r;
  } catch (e) {
    try { d.exec('ROLLBACK'); } catch { /* yok say */ }
    throw e;
  }
}

const simdi = () => new Date().toISOString();
const sayi = (v: unknown) => Number(v ?? 0);
const metinYaDaNull = (v: unknown) => (v === null || v === undefined ? null : String(v));

// â”€â”€ Hesaplar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** Sunucu iÃ§i hesap kaydÄ± (ÅŸifreli parolalarla). TarayÄ±cÄ±ya ASLA bu biÃ§imde dÃ¶nmez: `hesapGenel` kullanÄ±n. */
export interface HesapKaydi {
  id: number;
  etiket: string;
  email: string;
  gonderenAd: string | null;
  renk: string;
  imapHost: string;
  imapPort: number;
  imapSecure: boolean;
  imapUser: string;
  imapPassSifreli: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: SmtpGuvenlik;
  smtpUser: string;
  smtpPassSifreli: string;
  aktif: boolean;
  varsayilan: boolean;
  logoUrl: string | null;
  imzaUnvan: string | null;
  imzaTelefon: string | null;
  imzaWeb: string | null;
  sonSenkron: string | null;
  sonHata: string | null;
}

function hesapSatiri(r: Record<string, unknown>): HesapKaydi {
  const g = String(r.smtp_secure);
  return {
    id: sayi(r.id),
    etiket: String(r.etiket),
    email: String(r.email),
    gonderenAd: metinYaDaNull(r.gonderen_ad),
    renk: String(r.renk),
    imapHost: String(r.imap_host),
    imapPort: sayi(r.imap_port),
    imapSecure: sayi(r.imap_secure) === 1,
    imapUser: String(r.imap_user),
    imapPassSifreli: String(r.imap_pass ?? ''),
    smtpHost: String(r.smtp_host),
    smtpPort: sayi(r.smtp_port),
    smtpSecure: g === 'ssl' || g === 'starttls' ? g : 'auto',
    smtpUser: String(r.smtp_user),
    smtpPassSifreli: String(r.smtp_pass ?? ''),
    aktif: sayi(r.aktif) === 1,
    varsayilan: sayi(r.varsayilan) === 1,
    logoUrl: metinYaDaNull(r.logo_url),
    imzaUnvan: metinYaDaNull(r.imza_unvan),
    imzaTelefon: metinYaDaNull(r.imza_telefon),
    imzaWeb: metinYaDaNull(r.imza_web),
    sonSenkron: metinYaDaNull(r.son_senkron),
    sonHata: metinYaDaNull(r.son_hata),
  };
}

export function hesapKaydi(id: number): HesapKaydi | null {
  const r = vt().prepare('SELECT * FROM hesaplar WHERE id = ?').get(id);
  return r ? hesapSatiri(r as Record<string, unknown>) : null;
}

export function hesapKayitlari(yalnizAktif = false): HesapKaydi[] {
  const rows = vt().prepare(`SELECT * FROM hesaplar ${yalnizAktif ? 'WHERE aktif = 1' : ''} ORDER BY CASE WHEN sira > 0 THEN 0 ELSE 1 END, sira ASC, varsayilan DESC, etiket COLLATE NOCASE, id`).all();
  return rows.map((r) => hesapSatiri(r as Record<string, unknown>));
}

/** Hesap baÅŸÄ±na gelen kutusu okunmamÄ±ÅŸ sayÄ±sÄ±. */
export function okunmamisSayaclari(): Record<number, number> {
  const rows = vt().prepare('SELECT hesap_id, COUNT(*) AS n FROM iletiler WHERE gelen = 1 AND arsiv = 0 AND cop = 0 AND okundu = 0 GROUP BY hesap_id').all();
  const out: Record<number, number> = {};
  for (const r of rows) out[sayi(r.hesap_id)] = sayi(r.n);
  return out;
}

/**
 * YalnÄ±zca Ã–nemli (IS, MUSTERI, FINANS, GUNCELLEME veya sÄ±nÄ±flanmamÄ±ÅŸ) okunmamÄ±ÅŸ gelen ileti sayÄ±sÄ±.
 * Mobilde uygulama ikonu sayacÄ± (App Badge) iÃ§in kullanÄ±lÄ±r; bildirimde kapatÄ±lan hesaplar hariÃ§ tutulabilir.
 */
export function onemliOkunmamisSayisi(kapaliHesaplar: number[] = []): number {
  const kapali = kapaliHesaplar.filter((n) => Number.isInteger(n) && n > 0);
  const haric = kapali.length ? ` AND hesap_id NOT IN (${kapali.map(() => '?').join(',')})` : '';
  const row = vt()
    .prepare(
      `SELECT COUNT(*) AS n FROM iletiler
       WHERE gelen = 1 AND okundu = 0 AND arsiv = 0 AND cop = 0
         AND (kategori IS NULL OR kategori IN ('IS','MUSTERI','FINANS','GUNCELLEME'))${haric}`,
    )
    .get(...kapali) as { n?: number } | undefined;
  return sayi(row?.n);
}

/** TarayÄ±cÄ±ya dÃ¶nen biÃ§im: parola yok, yalnÄ±z `...ParolaVar`. */
export function hesapGenel(h: HesapKaydi, okunmamis = 0): PostaHesap {
  return {
    id: h.id, etiket: h.etiket, email: h.email, gonderenAd: h.gonderenAd, renk: h.renk,
    imapHost: h.imapHost, imapPort: h.imapPort, imapSecure: h.imapSecure, imapUser: h.imapUser, imapParolaVar: Boolean(h.imapPassSifreli),
    smtpHost: h.smtpHost, smtpPort: h.smtpPort, smtpSecure: h.smtpSecure, smtpUser: h.smtpUser, smtpParolaVar: Boolean(h.smtpPassSifreli),
    aktif: h.aktif, varsayilan: h.varsayilan,
    logoUrl: h.logoUrl, imzaUnvan: h.imzaUnvan, imzaTelefon: h.imzaTelefon, imzaWeb: h.imzaWeb,
    sonSenkron: h.sonSenkron, sonHata: h.sonHata, okunmamis,
  };
}

export interface HesapYazimi {
  etiket: string; email: string; gonderenAd: string | null; renk?: string;
  imapHost: string; imapPort: number; imapSecure: boolean; imapUser: string; imapPassSifreli?: string;
  smtpHost: string; smtpPort: number; smtpSecure: SmtpGuvenlik; smtpUser: string; smtpPassSifreli?: string;
  aktif: boolean; varsayilan: boolean;
  logoUrl?: string | null; imzaUnvan?: string | null; imzaTelefon?: string | null; imzaWeb?: string | null;
}

export function hesapEkle(h: HesapYazimi): number {
  return islem(() => {
    const d = vt();
    const adet = sayi(d.prepare('SELECT COUNT(*) AS n FROM hesaplar').get()?.n);
    const sonSira = sayi(d.prepare('SELECT COALESCE(MAX(sira), 0) AS m FROM hesaplar').get()?.m);
    const renk = h.renk || HESAP_RENKLERI[adet % HESAP_RENKLERI.length];
    // Ä°lk hesap kendiliÄŸinden varsayÄ±lan olur
    const varsayilan = h.varsayilan || adet === 0;
    if (varsayilan) d.prepare('UPDATE hesaplar SET varsayilan = 0').run();
    const r = d.prepare(`INSERT INTO hesaplar (etiket, email, gonderen_ad, renk, imap_host, imap_port, imap_secure, imap_user, imap_pass,
      smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, aktif, varsayilan, sira, logo_url, imza_unvan, imza_telefon, imza_web, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      h.etiket, h.email, h.gonderenAd, renk, h.imapHost, h.imapPort, h.imapSecure ? 1 : 0, h.imapUser, h.imapPassSifreli ?? '',
      h.smtpHost, h.smtpPort, h.smtpSecure, h.smtpUser, h.smtpPassSifreli ?? '', h.aktif ? 1 : 0, varsayilan ? 1 : 0, sonSira + 1,
      h.logoUrl ?? null, h.imzaUnvan ?? null, h.imzaTelefon ?? null, h.imzaWeb ?? null, simdi(),
    );
    return Number(r.lastInsertRowid);
  });
}

/** GÃ¼nceller; `...PassSifreli` verilmezse kayÄ±tlÄ± parola korunur. */
export function hesapGuncelle(id: number, h: HesapYazimi): void {
  islem(() => {
    const d = vt();
    if (h.varsayilan) d.prepare('UPDATE hesaplar SET varsayilan = 0 WHERE id <> ?').run(id);
    d.prepare(`UPDATE hesaplar SET etiket = ?, email = ?, gonderen_ad = ?, renk = COALESCE(?, renk), imap_host = ?, imap_port = ?, imap_secure = ?, imap_user = ?,
      imap_pass = COALESCE(?, imap_pass), smtp_host = ?, smtp_port = ?, smtp_secure = ?, smtp_user = ?, smtp_pass = COALESCE(?, smtp_pass), aktif = ?, varsayilan = ?,
      logo_url = ?, imza_unvan = ?, imza_telefon = ?, imza_web = ?, son_hata = NULL WHERE id = ?`).run(
      h.etiket, h.email, h.gonderenAd, h.renk ?? null, h.imapHost, h.imapPort, h.imapSecure ? 1 : 0, h.imapUser, h.imapPassSifreli ?? null,
      h.smtpHost, h.smtpPort, h.smtpSecure, h.smtpUser, h.smtpPassSifreli ?? null, h.aktif ? 1 : 0, h.varsayilan ? 1 : 0,
      h.logoUrl ?? null, h.imzaUnvan ?? null, h.imzaTelefon ?? null, h.imzaWeb ?? null, id,
    );
  });
}

/** HesaplarÄ±n gÃ¶rÃ¼ntÃ¼lenme sÄ±rasÄ±nÄ± kalÄ±cÄ± olarak gÃ¼nceller. */
export function hesapSiraKaydet(idler: number[]): void {
  if (!idler.length) return;
  islem(() => {
    const d = vt();
    const stmt = d.prepare('UPDATE hesaplar SET sira = ? WHERE id = ?');
    idler.forEach((id, idx) => stmt.run(idx + 1, id));
  });
}

/** HesabÄ± ve yereldeki bÃ¼tÃ¼n iletilerini/eklerini siler (sunucudaki kutuya dokunulmaz). */
export function hesapSil(id: number): boolean {
  const dosyalar = vt().prepare('SELECT e.dosya FROM ekler e JOIN iletiler i ON i.id = e.ileti_id WHERE i.hesap_id = ?').all(id).map((r) => String(r.dosya));
  const silindi = islem(() => {
    const d = vt();
    d.prepare('DELETE FROM ekler WHERE ileti_id IN (SELECT id FROM iletiler WHERE hesap_id = ?)').run(id);
    d.prepare('DELETE FROM iletiler WHERE hesap_id = ?').run(id);
    d.prepare('DELETE FROM silinenler WHERE hesap_id = ?').run(id);
    return Number(d.prepare('DELETE FROM hesaplar WHERE id = ?').run(id).changes) > 0;
  });
  for (const f of dosyalar) ekDosyasiniSil(f);
  return silindi;
}

export function senkronSonucuYaz(id: number, hata: string | null) {
  if (hata) vt().prepare('UPDATE hesaplar SET son_hata = ? WHERE id = ?').run(hata.slice(0, 500), id);
  else vt().prepare('UPDATE hesaplar SET son_senkron = ?, son_hata = NULL WHERE id = ?').run(simdi(), id);
}

// â”€â”€ Ek dosyalarÄ± â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const DOSYA_ADI = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

/** Diskteki ek yolunu gÃ¼venle Ã§Ã¶zer; data/posta/ekler dÄ±ÅŸÄ±na Ã§Ä±kan ya da bizim Ã¼retmediÄŸimiz ad reddedilir. */
export function ekYolu(dosya: string): string | null {
  if (!DOSYA_ADI.test(dosya)) return null;
  const kok = path.resolve(eklerDizini());
  const yol = path.resolve(kok, dosya);
  if (path.dirname(yol) !== kok) return null;
  return yol;
}

export function ekDosyasiniSil(dosya: string) {
  const yol = ekYolu(dosya);
  if (yol) { try { fs.rmSync(yol, { force: true }); } catch { /* yok say */ } }
}

// â”€â”€ Ä°letiler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export interface IletiYazimi {
  hesapId: number;
  messageId: string;
  gelen: boolean;
  kimdenAd: string | null;
  kimdenAdres: string;
  kime: string;
  cc: string | null;
  bcc: string | null;
  yanitAdresi: string | null;
  konu: string;
  onizleme: string;
  metin: string | null;
  html: string | null;
  tarih: string;
  okundu: boolean;
  durum?: string | null;
  inReplyTo?: string | null;
  referanslar?: string | null;
  kategori?: PostaKategori | null;
  kategoriKaynak?: PostaKategoriKaynak | null;
  baslikMeta?: string | null;
}

export interface EkYazimi { ad: string; tur: string | null; boyut: number; dosya: string; cid: string | null; satirIci: boolean }

/**
 * Ä°letiyi ve eklerini tek iÅŸlemde yazar. AynÄ± (hesap, Message-ID) zaten varsa (baÅŸka sÃ¼reÃ§ az Ã¶nce yazdÄ±ysa da) null dÃ¶ner.
 * Ek dosyalarÄ± Ã§aÄŸÄ±ran tarafÄ±ndan Ã¶nceden diske yazÄ±lmÄ±ÅŸ olmalÄ±dÄ±r; null dÃ¶nerse Ã§aÄŸÄ±ran onlarÄ± siler.
 */
export function iletiEkle(i: IletiYazimi, ekler: EkYazimi[]): number | null {
  return islem(() => {
    const d = vt();
    const r = d.prepare(`INSERT OR IGNORE INTO iletiler (hesap_id, message_id, gelen, kimden_ad, kimden_adres, kime, cc, bcc, yanit_adresi, konu, onizleme, metin, html,
      tarih, okundu, ek_var, durum, in_reply_to, referanslar, kategori, kategori_kaynak, baslik_meta, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      i.hesapId, i.messageId, i.gelen ? 1 : 0, i.kimdenAd, i.kimdenAdres, i.kime, i.cc, i.bcc, i.yanitAdresi, i.konu, i.onizleme, i.metin, i.html,
      i.tarih, i.okundu ? 1 : 0, ekler.some((e) => !e.satirIci) ? 1 : 0, i.durum ?? null, i.inReplyTo ?? null, i.referanslar ?? null,
      i.kategori ?? null, i.kategoriKaynak ?? null, i.baslikMeta ?? null, simdi(),
    );
    if (Number(r.changes) === 0) return null;
    const id = Number(r.lastInsertRowid);
    const ekle = d.prepare('INSERT INTO ekler (ileti_id, ad, tur, boyut, dosya, cid, satir_ici) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const e of ekler) ekle.run(id, e.ad, e.tur, e.boyut, e.dosya, e.cid, e.satirIci ? 1 : 0);
    return id;
  });
}

/** Verilen Message-ID'lerden bu hesapta kayÄ±tlÄ± olanlar (id + okundu). */
export function kayitliMidler(hesapId: number, midler: string[]): Map<string, { id: number; okundu: boolean }> {
  const out = new Map<string, { id: number; okundu: boolean }>();
  for (let i = 0; i < midler.length; i += 400) {
    const parca = midler.slice(i, i + 400);
    const rows = vt().prepare(`SELECT id, message_id, okundu FROM iletiler WHERE hesap_id = ? AND message_id IN (${parca.map(() => '?').join(',')})`).all(hesapId, ...parca);
    for (const r of rows) out.set(String(r.message_id), { id: sayi(r.id), okundu: sayi(r.okundu) === 1 });
  }
  return out;
}

/** KalÄ±cÄ± silinmiÅŸ (mezar taÅŸÄ±) Message-ID'ler. */
export function silinmisMidler(hesapId: number, midler: string[]): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < midler.length; i += 400) {
    const parca = midler.slice(i, i + 400);
    const rows = vt().prepare(`SELECT message_id FROM silinenler WHERE hesap_id = ? AND message_id IN (${parca.map(() => '?').join(',')})`).all(hesapId, ...parca);
    for (const r of rows) out.add(String(r.message_id));
  }
  return out;
}

export function okunduYap(id: number) {
  vt().prepare('UPDATE iletiler SET okundu = 1 WHERE id = ?').run(id);
}

function ozetSatiri(r: Record<string, unknown>): IletiOzet {
  const kat = gecerliKategori(r.kategori);
  const kay = metinYaDaNull(r.kategori_kaynak);
  const kategoriKaynak: PostaKategoriKaynak | null = kay === 'ELLE' || kay === 'KURAL' || kay === 'SEZGI' ? kay : null;
  return {
    id: sayi(r.id), hesapId: sayi(r.hesap_id), gelen: sayi(r.gelen) === 1,
    kimdenAd: metinYaDaNull(r.kimden_ad), kimdenAdres: String(r.kimden_adres), kime: String(r.kime ?? ''), konu: String(r.konu ?? ''),
    onizleme: String(r.onizleme ?? ''), tarih: String(r.tarih), okundu: sayi(r.okundu) === 1, yildizli: sayi(r.yildizli) === 1, ekVar: sayi(r.ek_var) === 1,
    kategori: kat, kategoriKaynak, hatirlatmaZamani: metinYaDaNull(r.hatirlatma_zamani),
  };
}

const OZET_KOLONLARI = 'id, hesap_id, gelen, kimden_ad, kimden_adres, kime, konu, onizleme, tarih, okundu, yildizli, ek_var, kategori, kategori_kaynak, hatirlatma_zamani';

const KLASOR_KOSULU: Record<PostaKlasor, string> = {
  gelen: 'gelen = 1 AND arsiv = 0 AND cop = 0',
  gonderilen: 'gelen = 0 AND arsiv = 0 AND cop = 0',
  yildizli: 'yildizli = 1 AND cop = 0',
  arsiv: 'arsiv = 1 AND cop = 0',
  cop: 'cop = 1',
};
export const KLASORLER = Object.keys(KLASOR_KOSULU) as PostaKlasor[];

/** LIKE desenindeki Ã¶zel karakterleri kaÃ§Ä±ÅŸlar (ESCAPE '\'). */
export function likeKacis(q: string): string {
  return q.replace(/[\\%_]/g, (c) => `\\${c}`);
}

function kategoriKosulu(filtre?: PostaKategoriFiltre | null): { sql: string; args: SQLInputValue[] } | null {
  if (!filtre || filtre === 'TUMU') return null;
  if (filtre === 'ONEMLI') {
    const yer = ONEMLI_KATEGORILER.map(() => '?').join(',');
    return { sql: `(kategori IS NULL OR kategori IN (${yer}))`, args: [...ONEMLI_KATEGORILER] };
  }
  if (filtre === 'ONEMSIZ') {
    const yer = ONEMSIZ_KATEGORILER.map(() => '?').join(',');
    return { sql: `kategori IN (${yer})`, args: [...ONEMSIZ_KATEGORILER] };
  }
  return { sql: 'kategori = ?', args: [filtre] };
}

export function iletiListesi(o: {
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
  sayfa: number;
  sayfaBoyu: number;
}): { iletiler: IletiOzet[]; toplam: number } {
  const kosullar = [KLASOR_KOSULU[o.klasor]];
  const degerler: SQLInputValue[] = [];
  if (o.hesapId) {
    kosullar.push('hesap_id = ?');
    degerler.push(o.hesapId);
  } else if (o.hesapIdler && o.hesapIdler.length > 0) {
    const yer = o.hesapIdler.map(() => '?').join(',');
    kosullar.push(`hesap_id IN (${yer})`);
    degerler.push(...o.hesapIdler);
  }
  if (o.klasor === 'gelen' && o.kategori) {
    const kk = kategoriKosulu(o.kategori);
    if (kk) { kosullar.push(kk.sql); degerler.push(...kk.args); }
  }
  if (o.okunmamis) kosullar.push('okundu = 0');
  if (o.ekli) kosullar.push('ek_var = 1');
  if (o.yildizli) kosullar.push('yildizli = 1');
  if (o.vip) {
    kosullar.push('LOWER(kimden_adres) IN (SELECT LOWER(email) FROM rehber_kisiler WHERE vip = 1)');
  }
  if (o.gun && o.gun > 0) {
    const bas = new Date();
    if (o.gun === 1) {
      bas.setHours(0, 0, 0, 0);
    } else {
      bas.setDate(bas.getDate() - o.gun);
    }
    kosullar.push('tarih >= ?');
    degerler.push(bas.toISOString());
  }
  const q = (o.q || '').trim().slice(0, 200);
  if (q) {
    const desen = `%${likeKacis(q)}%`;
    kosullar.push("(konu LIKE ? ESCAPE '\\' OR kimden_ad LIKE ? ESCAPE '\\' OR kimden_adres LIKE ? ESCAPE '\\' OR kime LIKE ? ESCAPE '\\' OR cc LIKE ? ESCAPE '\\' OR metin LIKE ? ESCAPE '\\')");
    degerler.push(desen, desen, desen, desen, desen, desen);
  }
  const where = kosullar.join(' AND ');
  const toplam = sayi(vt().prepare(`SELECT COUNT(*) AS n FROM iletiler WHERE ${where}`).get(...degerler)?.n);
  const rows = vt().prepare(`SELECT ${OZET_KOLONLARI} FROM iletiler WHERE ${where} ORDER BY tarih DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...degerler, o.sayfaBoyu, (o.sayfa - 1) * o.sayfaBoyu);
  return { iletiler: rows.map((r) => ozetSatiri(r as Record<string, unknown>)), toplam };
}

/** Gelen kutusu kategori sayaÃ§larÄ± (seÃ§ili hesap veya marka grubu varsa ona gÃ¶re). */
export function kategoriSayaclari(hesapId?: number | null, hesapIdler?: number[] | null): Record<PostaKategoriFiltre, KategoriSayac> {
  const sonuc = Object.fromEntries(KATEGORI_FILTRELERI.map((k) => [k, { toplam: 0, okunmamis: 0 }])) as Record<PostaKategoriFiltre, KategoriSayac>;
  let where = 'gelen = 1 AND arsiv = 0 AND cop = 0';
  const args: SQLInputValue[] = [];
  if (hesapId) {
    where += ' AND hesap_id = ?';
    args.push(hesapId);
  } else if (hesapIdler && hesapIdler.length > 0) {
    where += ` AND hesap_id IN (${hesapIdler.map(() => '?').join(',')})`;
    args.push(...hesapIdler);
  }
  const rows = vt().prepare(`SELECT kategori, COUNT(*) AS toplam, SUM(CASE WHEN okundu = 0 THEN 1 ELSE 0 END) AS okunmamis FROM iletiler WHERE ${where} GROUP BY kategori`).all(...args);
  for (const r of rows) {
    const kat = gecerliKategori(r.kategori) ?? 'IS';
    const toplam = sayi(r.toplam);
    const okunmamis = sayi(r.okunmamis);
    sonuc[kat].toplam += toplam;
    sonuc[kat].okunmamis += okunmamis;
    sonuc.TUMU.toplam += toplam;
    sonuc.TUMU.okunmamis += okunmamis;
    if (ONEMLI_KATEGORILER.includes(kat)) {
      sonuc.ONEMLI.toplam += toplam;
      sonuc.ONEMLI.okunmamis += okunmamis;
    } else {
      sonuc.ONEMSIZ.toplam += toplam;
      sonuc.ONEMSIZ.okunmamis += okunmamis;
    }
  }
  return sonuc;
}

// â”€â”€ Kategori KurallarÄ± & Tasnif â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** Kendi hesaplarÄ±mÄ±zÄ±n alan adlarÄ± (genel saÄŸlayÄ±cÄ±lar hariÃ§). */
export function kendiAlanAdlari(): string[] {
  const rows = vt().prepare('SELECT email FROM hesaplar').all();
  const genel = new Set(['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yandex.com', 'icloud.com']);
  const set = new Set<string>();
  for (const r of rows) {
    const a = alanAdi(String(r.email || '').toLowerCase());
    if (a && !genel.has(a)) set.add(a);
  }
  return [...set];
}

export function kategoriKurallari(): KategoriKurali[] {
  const rows = vt().prepare('SELECT id, gonderen, kategori, olusturma FROM kategori_kurallari ORDER BY id DESC').all();
  const out: KategoriKurali[] = [];
  for (const r of rows) {
    const kat = gecerliKategori(r.kategori);
    if (!kat) continue;
    out.push({ id: sayi(r.id), gonderen: String(r.gonderen), kategori: kat, olusturma: String(r.olusturma) });
  }
  return out;
}

function metaCoz(ham: unknown): BaslikMeta | null {
  if (!ham || typeof ham !== 'string') return null;
  try { return JSON.parse(ham) as BaslikMeta; } catch { return null; }
}

/** HenÃ¼z kategori atanmamÄ±ÅŸ gelen iletileri otomatik sÄ±nÄ±flar. */
export function kategorisizleriSinifla(): number {
  const d = vt();
  const rows = d.prepare('SELECT id, kimden_ad, kimden_adres, konu, onizleme, metin, baslik_meta FROM iletiler WHERE gelen = 1 AND kategori IS NULL LIMIT 5000').all();
  if (!rows.length) return 0;
  const kurallar: GonderenKurali[] = kategoriKurallari().map((k) => ({ gonderen: k.gonderen, kategori: k.kategori }));
  const alanlar = kendiAlanAdlari();
  return islem(() => {
    const stmt = d.prepare('UPDATE iletiler SET kategori = ?, kategori_kaynak = ? WHERE id = ? AND kategori IS NULL');
    let n = 0;
    for (const r of rows) {
      const sonuc = kategoriBelirle({
        kimdenAdres: String(r.kimden_adres || ''),
        kimdenAd: metinYaDaNull(r.kimden_ad),
        konu: String(r.konu || ''),
        metin: String(r.metin || r.onizleme || '').slice(0, 2000),
        meta: metaCoz(r.baslik_meta),
        kendiAlanAdlari: alanlar,
        kurallar,
      });
      stmt.run(sonuc.kategori, sonuc.kaynak, sayi(r.id));
      n += 1;
    }
    return n;
  });
}

/** Elle deÄŸiÅŸtirilmemiÅŸ tÃ¼m gelen iletileri kurallar + sezgi ile yeniden tasnif eder. */
export function yenidenSinifla(): { taranan: number; degisen: number } {
  const d = vt();
  const rows = d.prepare("SELECT id, kimden_ad, kimden_adres, konu, onizleme, metin, baslik_meta, kategori, kategori_kaynak FROM iletiler WHERE gelen = 1 AND (kategori_kaynak IS NULL OR kategori_kaynak <> 'ELLE')").all();
  if (!rows.length) return { taranan: 0, degisen: 0 };
  const kurallar: GonderenKurali[] = kategoriKurallari().map((k) => ({ gonderen: k.gonderen, kategori: k.kategori }));
  const alanlar = kendiAlanAdlari();
  let degisen = 0;
  islem(() => {
    const stmt = d.prepare('UPDATE iletiler SET kategori = ?, kategori_kaynak = ? WHERE id = ?');
    for (const r of rows) {
      const sonuc = kategoriBelirle({
        kimdenAdres: String(r.kimden_adres || ''),
        kimdenAd: metinYaDaNull(r.kimden_ad),
        konu: String(r.konu || ''),
        metin: String(r.metin || r.onizleme || '').slice(0, 2000),
        meta: metaCoz(r.baslik_meta),
        kendiAlanAdlari: alanlar,
        kurallar,
      });
      if (String(r.kategori || '') !== sonuc.kategori || String(r.kategori_kaynak || '') !== sonuc.kaynak) {
        stmt.run(sonuc.kategori, sonuc.kaynak, sayi(r.id));
        degisen += 1;
      }
    }
  });
  return { taranan: rows.length, degisen };
}

/** GÃ¶nderici veya @alan kuralÄ± ekler/gÃ¼nceller ve mevcut (elle deÄŸiÅŸmemiÅŸ) iletilere uygular. */
export function kuralEkle(hamGonderen: string, kategori: PostaKategori): { kural: KategoriKurali; uygulanan: number } {
  const temiz = hamGonderen.trim().toLowerCase();
  const gonderen = temiz.startsWith('@') ? `@${temiz.slice(1).replace(/^@+/, '')}` : yalinEposta(temiz);
  if (!gonderen || !gonderen.includes('@') || gonderen.length > 200) throw new Error('GeÃ§erli bir e-posta adresi veya @alan.adi girin.');
  const now = simdi();
  const d = vt();
  islem(() => {
    d.prepare(`INSERT INTO kategori_kurallari (gonderen, kategori, olusturma) VALUES (?, ?, ?)
      ON CONFLICT(gonderen) DO UPDATE SET kategori = excluded.kategori, olusturma = excluded.olusturma`).run(gonderen, kategori, now);
  });
  const row = d.prepare('SELECT id, gonderen, kategori, olusturma FROM kategori_kurallari WHERE gonderen = ?').get(gonderen) as Record<string, unknown>;
  const { degisen } = yenidenSinifla();
  return {
    kural: { id: sayi(row.id), gonderen: String(row.gonderen), kategori: gecerliKategori(row.kategori)!, olusturma: String(row.olusturma) },
    uygulanan: degisen,
  };
}

export function kuralSil(id: number): boolean {
  const r = vt().prepare('DELETE FROM kategori_kurallari WHERE id = ?').run(id);
  if (Number(r.changes) > 0) {
    yenidenSinifla();
    return true;
  }
  return false;
}

/** Tek iletinin kategorisini deÄŸiÅŸtirir (null = otomatiÄŸe dÃ¶n); istenirse gÃ¶nderici kuralÄ± ekler. */
export function iletiKategoriGuncelle(
  id: number,
  kategori: PostaKategori | null,
  ops?: { herZaman?: boolean; kapsam?: 'ADRES' | 'ALAN' },
): { kategori: PostaKategori; kategoriKaynak: PostaKategoriKaynak; kural?: { gonderen: string; uygulanan: number } | null } | null {
  const ileti = iletiKaydi(id);
  if (!ileti) return null;
  const d = vt();
  if (kategori === null) {
    const kurallar: GonderenKurali[] = kategoriKurallari().map((k) => ({ gonderen: k.gonderen, kategori: k.kategori }));
    const r = d.prepare('SELECT baslik_meta FROM iletiler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    const sonuc = kategoriBelirle({
      kimdenAdres: ileti.kimdenAdres,
      kimdenAd: ileti.kimdenAd,
      konu: ileti.konu,
      metin: (ileti.metin || ileti.onizleme || '').slice(0, 2000),
      meta: metaCoz(r?.baslik_meta),
      kendiAlanAdlari: kendiAlanAdlari(),
      kurallar,
    });
    d.prepare('UPDATE iletiler SET kategori = ?, kategori_kaynak = ? WHERE id = ?').run(sonuc.kategori, sonuc.kaynak, id);
    return { kategori: sonuc.kategori, kategoriKaynak: sonuc.kaynak, kural: null };
  }

  let kuralSonuc: { gonderen: string; uygulanan: number } | null = null;
  if (ops?.herZaman && ileti.gelen) {
    const adres = yalinEposta(ileti.kimdenAdres);
    const alan = alanAdi(adres);
    const hedef = ops.kapsam === 'ALAN' && alan ? `@${alan}` : adres;
    if (hedef && hedef.includes('@')) {
      const eklenen = kuralEkle(hedef, kategori);
      kuralSonuc = { gonderen: eklenen.kural.gonderen, uygulanan: eklenen.uygulanan };
    }
  }
  d.prepare("UPDATE iletiler SET kategori = ?, kategori_kaynak = 'ELLE' WHERE id = ?").run(kategori, id);
  return { kategori, kategoriKaynak: 'ELLE', kural: kuralSonuc };
}

/** Toplu kategori atamasÄ± (ELLE). */
export function topluKategoriGuncelle(idler: number[], kategori: PostaKategori): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  const r = vt().prepare(`UPDATE iletiler SET kategori = ?, kategori_kaynak = 'ELLE' WHERE id IN (${yer})`).run(kategori, ...idler);
  return Number(r.changes);
}

// â”€â”€ Ã–zel E-Posta ÅablonlarÄ± â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function gecerliTema(t: unknown): PostaTasarimTema {
  return t === 'kurumsal' || t === 'koyu' || t === 'minimal' || t === 'yanit' || t === 'duz' ? t : 'kurumsal';
}

export function ozelSablonlar(): PostaSablon[] {
  const rows = vt().prepare('SELECT * FROM posta_sablonlari ORDER BY id DESC').all();
  return rows.map((r) => ({
    id: String(sayi(r.id)),
    ad: String(r.ad),
    kategori: String(r.kategori || 'Ã–zel'),
    tema: gecerliTema(r.tema),
    ustEtiket: metinYaDaNull(r.ust_etiket),
    konu: String(r.konu || ''),
    metin: String(r.metin || ''),
    butonMetin: metinYaDaNull(r.buton_metin),
    butonUrl: metinYaDaNull(r.buton_url),
    hazir: false,
  }));
}

export function sablonEkle(g: {
  ad: string;
  kategori?: string;
  tema?: PostaTasarimTema;
  ustEtiket?: string | null;
  konu: string;
  metin: string;
  butonMetin?: string | null;
  butonUrl?: string | null;
}): PostaSablon {
  const ad = g.ad.trim().slice(0, 120);
  if (!ad) throw new Error('Åablon adÄ± gerekli.');
  const kategori = (g.kategori || 'Ã–zel').trim().slice(0, 40) || 'Ã–zel';
  const tema = gecerliTema(g.tema);
  const ustEtiket = (g.ustEtiket || '').trim().slice(0, 60) || null;
  const konu = (g.konu || '').trim().slice(0, 500);
  const metin = (g.metin || '').slice(0, 50_000);
  const butonMetin = (g.butonMetin || '').trim().slice(0, 80) || null;
  const butonUrl = (g.butonUrl || '').trim().slice(0, 500) || null;
  const r = vt()
    .prepare(
      'INSERT INTO posta_sablonlari (ad, kategori, tema, ust_etiket, konu, metin, buton_metin, buton_url, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(ad, kategori, tema, ustEtiket, konu, metin, butonMetin, butonUrl, simdi());
  return {
    id: String(Number(r.lastInsertRowid)),
    ad,
    kategori,
    tema,
    ustEtiket,
    konu,
    metin,
    butonMetin,
    butonUrl,
    hazir: false,
  };
}

export function sablonSil(id: number): boolean {
  const r = vt().prepare('DELETE FROM posta_sablonlari WHERE id = ?').run(id);
  return Number(r.changes) > 0;
}

// â”€â”€ HatÄ±rlatma, Abonelikten Ã‡Ä±kÄ±ÅŸ, KonuÅŸma Zinciri & ZamanlÄ± GÃ¶nderim â”€â”€

export function hatirlatmaGuncelle(idler: number[], zaman: string | null): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  const r = vt().prepare(`UPDATE iletiler SET hatirlatma_zamani = ? WHERE id IN (${yer})`).run(zaman, ...idler);
  return Number(r.changes);
}

/** List-Unsubscribe baÅŸlÄ±ÄŸÄ±ndan gÃ¼venli https:// veya mailto: baÄŸlantÄ±sÄ± ayÄ±klar. */
export function abonelikCikisUrlBul(iletiId: number): string | null {
  const r = vt().prepare('SELECT baslik_meta FROM iletiler WHERE id = ?').get(iletiId) as Record<string, unknown> | undefined;
  const meta = metaCoz(r?.baslik_meta);
  if (!meta?.lu) return null;
  const httpsEsles = meta.lu.match(/<(https:\/\/[^>\s]+)>/i) || meta.lu.match(/(https:\/\/[^\s,>]+)/i);
  if (httpsEsles) return httpsEsles[1];
  const mailtoEsles = meta.lu.match(/<(mailto:[^>\s]+)>/i) || meta.lu.match(/(mailto:[^\s,>]+)/i);
  return mailtoEsles ? mailtoEsles[1] : null;
}

const ZINCIR_ONEK_RX = /^\s*((re|ynt|yan[Ä±i]t|fw|fwd|ilt|aw|sv)\s*:\s*)+/i;
function zincirKonuNorm(konu: string): string {
  return konu.replace(ZINCIR_ONEK_RX, '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr-TR');
}

/** AynÄ± konuÅŸma zincirindeki diÄŸer iletileri dÃ¶ndÃ¼rÃ¼r (Message-ID/In-Reply-To veya ortak konu). */
export function konusmaZinciri(ileti: IletiKaydi): IletiOzet[] {
  const temel = zincirKonuNorm(ileti.konu);
  const adaylar = vt()
    .prepare(
      `SELECT ${OZET_KOLONLARI}, message_id, in_reply_to FROM iletiler
       WHERE hesap_id = ? AND cop = 0 AND id <> ?
       ORDER BY tarih ASC LIMIT 200`,
    )
    .all(ileti.hesapId, ileti.id) as Record<string, unknown>[];

  const refSet = new Set<string>();
  if (ileti.messageId) refSet.add(ileti.messageId);
  if (ileti.inReplyTo) refSet.add(ileti.inReplyTo);
  if (ileti.referanslar) for (const r of ileti.referanslar.split(/\s+/)) if (r) refSet.add(r);

  const eslesen = adaylar.filter((r) => {
    const mid = String(r.message_id || '');
    const irt = String(r.in_reply_to || '');
    if ((mid && refSet.has(mid)) || (irt && refSet.has(irt))) return true;
    if (temel.length >= 4 && zincirKonuNorm(String(r.konu || '')) === temel) return true;
    return false;
  });
  return eslesen.slice(-15).map((r) => ozetSatiri(r));
}

function zamanliSatiri(r: Record<string, unknown>): ZamanliGonderim {
  const d = String(r.durum || 'BEKLIYOR');
  const durum = d === 'GONDERILDI' || d === 'HATA' || d === 'IPTAL' ? d : 'BEKLIYOR';
  return {
    id: sayi(r.id),
    hesapId: sayi(r.hesap_id),
    kime: String(r.kime),
    cc: metinYaDaNull(r.cc),
    bcc: metinYaDaNull(r.bcc),
    konu: String(r.konu || ''),
    metin: String(r.metin || ''),
    tema: gecerliTema(r.tema),
    ustEtiket: metinYaDaNull(r.ust_etiket),
    butonMetin: metinYaDaNull(r.buton_metin),
    butonUrl: metinYaDaNull(r.buton_url),
    imza: sayi(r.imza) === 1,
    gonderimZamani: String(r.gonderim_zamani),
    durum,
    hata: metinYaDaNull(r.hata),
    olusturma: String(r.olusturma),
  };
}

export function zamanliGonderimler(): ZamanliGonderim[] {
  return vt()
    .prepare('SELECT * FROM zamanli_gonderimler ORDER BY CASE WHEN durum = \'BEKLIYOR\' THEN 0 ELSE 1 END, gonderim_zamani ASC, id DESC LIMIT 100')
    .all()
    .map((r) => zamanliSatiri(r as Record<string, unknown>));
}

export function bekleyenZamanlilar(): ZamanliGonderim[] {
  return vt()
    .prepare("SELECT * FROM zamanli_gonderimler WHERE durum = 'BEKLIYOR' AND gonderim_zamani <= ? ORDER BY gonderim_zamani ASC LIMIT 10")
    .all(simdi())
    .map((r) => zamanliSatiri(r as Record<string, unknown>));
}

export function zamanliEkle(g: {
  hesapId: number;
  kime: string;
  cc?: string | null;
  bcc?: string | null;
  konu: string;
  metin: string;
  tema?: PostaTasarimTema;
  ustEtiket?: string | null;
  butonMetin?: string | null;
  butonUrl?: string | null;
  imza?: boolean;
  gonderimZamani: string;
}): ZamanliGonderim {
  const r = vt()
    .prepare(
      `INSERT INTO zamanli_gonderimler (hesap_id, kime, cc, bcc, konu, metin, tema, ust_etiket, buton_metin, buton_url, imza, gonderim_zamani, durum, olusturma)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BEKLIYOR', ?)`,
    )
    .run(
      g.hesapId,
      g.kime.trim(),
      g.cc?.trim() || null,
      g.bcc?.trim() || null,
      g.konu.trim(),
      g.metin,
      gecerliTema(g.tema),
      g.ustEtiket?.trim() || null,
      g.butonMetin?.trim() || null,
      g.butonUrl?.trim() || null,
      g.imza ? 1 : 0,
      g.gonderimZamani,
      simdi(),
    );
  const row = vt().prepare('SELECT * FROM zamanli_gonderimler WHERE id = ?').get(Number(r.lastInsertRowid));
  return zamanliSatiri(row as Record<string, unknown>);
}

/** Bekleyen kaydı gönderim için sahiplenir (BEKLIYOR → GONDERILDI). Başka bir çağrı önce aldıysa false döner. */
export function zamanliSahiplen(id: number): boolean {
  const r = vt().prepare("UPDATE zamanli_gonderimler SET durum = 'GONDERILDI', hata = NULL WHERE id = ? AND durum = 'BEKLIYOR'").run(id);
  return Number(r.changes) > 0;
}

export function zamanliDurumYaz(id: number, durum: 'GONDERILDI' | 'HATA' | 'IPTAL', hata: string | null = null) {
  vt().prepare('UPDATE zamanli_gonderimler SET durum = ?, hata = ? WHERE id = ?').run(durum, hata ? hata.slice(0, 400) : null, id);
}

export function zamanliSil(id: number): boolean {
  const r = vt().prepare('DELETE FROM zamanli_gonderimler WHERE id = ?').run(id);
  return Number(r.changes) > 0;
}

export interface IletiKaydi extends IletiOzet {
  messageId: string;
  cc: string | null;
  bcc: string | null;
  metin: string | null;
  html: string | null;
  yanitAdresi: string | null;
  cop: boolean;
  inReplyTo: string | null;
  referanslar: string | null;
  durum: string | null;
  ozelNot: string | null;
  aiAnaliz: IletiAiAnaliz | null;
}

function aiAnalizCoz(ham: unknown): IletiAiAnaliz | null {
  if (typeof ham !== 'string' || !ham.trim()) return null;
  try {
    return JSON.parse(ham) as IletiAiAnaliz;
  } catch {
    return null;
  }
}

export function iletiKaydi(id: number): IletiKaydi | null {
  const r = vt().prepare('SELECT * FROM iletiler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    ...ozetSatiri(r), messageId: String(r.message_id), cc: metinYaDaNull(r.cc), bcc: metinYaDaNull(r.bcc), metin: metinYaDaNull(r.metin), html: metinYaDaNull(r.html),
    yanitAdresi: metinYaDaNull(r.yanit_adresi), cop: sayi(r.cop) === 1, inReplyTo: metinYaDaNull(r.in_reply_to), referanslar: metinYaDaNull(r.referanslar), durum: metinYaDaNull(r.durum),
    ozelNot: metinYaDaNull(r.ozel_not),
    aiAnaliz: aiAnalizCoz(r.ai_analiz),
  };
}

export function aiAnalizKaydet(id: number, analiz: IletiAiAnaliz): void {
  vt().prepare('UPDATE iletiler SET ai_analiz = ? WHERE id = ?').run(JSON.stringify(analiz), id);
}

/** HenÃ¼z AI analizi yapÄ±lmamÄ±ÅŸ son okunmamÄ±ÅŸ Ã¶nemli gelen iletileri dÃ¶ner (toplu tarama iÃ§in). */
export function analizBekleyenIletiler(limit = 8): IletiKaydi[] {
  const rows = vt()
    .prepare(
      `SELECT * FROM iletiler
       WHERE gelen = 1 AND okundu = 0 AND arsiv = 0 AND cop = 0
         AND (ai_analiz IS NULL OR TRIM(ai_analiz) = '')
         AND (kategori IS NULL OR kategori IN ('IS','MUSTERI','FINANS','GUNCELLEME'))
       ORDER BY tarih DESC
       LIMIT ?`,
    )
    .all(Math.min(15, Math.max(1, limit))) as Record<string, unknown>[];
  return rows.map((r) => ({
    ...ozetSatiri(r),
    messageId: String(r.message_id),
    cc: metinYaDaNull(r.cc),
    bcc: metinYaDaNull(r.bcc),
    metin: metinYaDaNull(r.metin),
    html: metinYaDaNull(r.html),
    yanitAdresi: metinYaDaNull(r.yanit_adresi),
    cop: sayi(r.cop) === 1,
    inReplyTo: metinYaDaNull(r.in_reply_to),
    referanslar: metinYaDaNull(r.referanslar),
    durum: metinYaDaNull(r.durum),
    ozelNot: metinYaDaNull(r.ozel_not),
    aiAnaliz: aiAnalizCoz(r.ai_analiz),
  }));
}

// â”€â”€ Posta GÃ¶revler Merkezi â”€â”€

function gorevSatiri(r: Record<string, unknown>): PostaGorev {
  return {
    id: sayi(r.id),
    iletiId: r.ileti_id ? sayi(r.ileti_id) : null,
    hesapId: r.hesap_id ? sayi(r.hesap_id) : null,
    baslik: String(r.baslik || ''),
    notlar: metinYaDaNull(r.notlar),
    oncelik: r.oncelik === 'YUKSEK' ? 'YUKSEK' : 'NORMAL',
    sonTarih: metinYaDaNull(r.son_tarih),
    tamamlandi: sayi(r.tamamlandi) === 1,
    olusturma: String(r.olusturma || ''),
  };
}

export function gorevlerListesi(): PostaGorev[] {
  return (
    vt()
      .prepare('SELECT * FROM posta_gorevler ORDER BY tamamlandi ASC, CASE oncelik WHEN \'YUKSEK\' THEN 0 ELSE 1 END, olusturma DESC LIMIT 200')
      .all() as Record<string, unknown>[]
  ).map(gorevSatiri);
}

export function gorevEkle(g: {
  baslik: string;
  iletiId?: number | null;
  hesapId?: number | null;
  notlar?: string | null;
  oncelik?: 'YUKSEK' | 'NORMAL';
  sonTarih?: string | null;
}): PostaGorev {
  const baslik = g.baslik.trim().slice(0, 240);
  if (!baslik) throw new Error('GÃ¶rev baÅŸlÄ±ÄŸÄ± gerekli.');
  const res = vt()
    .prepare('INSERT INTO posta_gorevler (ileti_id, hesap_id, baslik, notlar, oncelik, son_tarih, tamamlandi, olusturma) VALUES (?, ?, ?, ?, ?, ?, 0, ?)')
    .run(
      g.iletiId ?? null,
      g.hesapId ?? null,
      baslik,
      g.notlar?.trim().slice(0, 2000) || null,
      g.oncelik === 'YUKSEK' ? 'YUKSEK' : 'NORMAL',
      g.sonTarih?.trim().slice(0, 40) || null,
      simdi(),
    );
  const row = vt().prepare('SELECT * FROM posta_gorevler WHERE id = ?').get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return gorevSatiri(row);
}

export function gorevGuncelle(
  id: number,
  g: { baslik?: string; notlar?: string | null; oncelik?: 'YUKSEK' | 'NORMAL'; sonTarih?: string | null; tamamlandi?: boolean },
): PostaGorev | null {
  const d = vt();
  const m = d.prepare('SELECT * FROM posta_gorevler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!m) return null;
  const baslik = typeof g.baslik === 'string' && g.baslik.trim() ? g.baslik.trim().slice(0, 240) : String(m.baslik);
  const notlar = g.notlar !== undefined ? (g.notlar?.trim().slice(0, 2000) || null) : metinYaDaNull(m.notlar);
  const oncelik = g.oncelik ? (g.oncelik === 'YUKSEK' ? 'YUKSEK' : 'NORMAL') : String(m.oncelik);
  const sonTarih = g.sonTarih !== undefined ? (g.sonTarih?.trim().slice(0, 40) || null) : metinYaDaNull(m.son_tarih);
  const tamamlandi = g.tamamlandi !== undefined ? (g.tamamlandi ? 1 : 0) : sayi(m.tamamlandi);
  d.prepare('UPDATE posta_gorevler SET baslik = ?, notlar = ?, oncelik = ?, son_tarih = ?, tamamlandi = ? WHERE id = ?').run(
    baslik,
    notlar,
    oncelik,
    sonTarih,
    tamamlandi,
    id,
  );
  return gorevSatiri(d.prepare('SELECT * FROM posta_gorevler WHERE id = ?').get(id) as Record<string, unknown>);
}

export function gorevSil(id: number): boolean {
  return Number(vt().prepare('DELETE FROM posta_gorevler WHERE id = ?').run(id).changes) > 0;
}

export function ozelNotGuncelle(id: number, not: string | null): string | null {
  const temiz = not && not.trim() ? not.trim().slice(0, 4000) : null;
  vt().prepare('UPDATE iletiler SET ozel_not = ? WHERE id = ?').run(temiz, id);
  return temiz;
}

/** 22 hesaptaki tÃ¼m dosya eklerini (satÄ±r iÃ§i logolar hariÃ§) belgeler galerisi iÃ§in listeler. */
export function eklerMerkezi(o: { hesapId?: number | null; tur?: string | null; q?: string | null; limit?: number } = {}): EkMerkeziOgesi[] {
  const kosul: string[] = ['e.satir_ici = 0', 'i.cop = 0'];
  const params: SQLInputValue[] = [];
  if (o.hesapId) {
    kosul.push('i.hesap_id = ?');
    params.push(o.hesapId);
  }
  if (o.tur === 'pdf') {
    kosul.push("(LOWER(e.ad) LIKE '%.pdf' OR LOWER(COALESCE(e.tur, '')) LIKE '%pdf%')");
  } else if (o.tur === 'gorsel') {
    kosul.push("(LOWER(COALESCE(e.tur, '')) LIKE 'image/%' OR LOWER(e.ad) LIKE '%.png' OR LOWER(e.ad) LIKE '%.jpg' OR LOWER(e.ad) LIKE '%.jpeg' OR LOWER(e.ad) LIKE '%.webp')");
  } else if (o.tur === 'tablo') {
    kosul.push("(LOWER(e.ad) LIKE '%.xls%' OR LOWER(e.ad) LIKE '%.csv' OR LOWER(e.ad) LIKE '%.doc%')");
  }
  if (o.q && o.q.trim()) {
    const p = `%${likeKacis(o.q.trim())}%`;
    kosul.push("(e.ad LIKE ? ESCAPE '\\' OR i.konu LIKE ? ESCAPE '\\' OR i.kimden_ad LIKE ? ESCAPE '\\' OR i.kimden_adres LIKE ? ESCAPE '\\')");
    params.push(p, p, p, p);
  }
  const limit = Math.min(200, Math.max(10, o.limit ?? 100));
  params.push(limit);
  const rows = vt()
    .prepare(
      `SELECT e.id, e.ileti_id, i.hesap_id, e.ad, e.tur, e.boyut, i.tarih, i.konu, i.kimden_ad, i.kimden_adres, i.gelen
       FROM ekler e
       JOIN iletiler i ON i.id = e.ileti_id
       WHERE ${kosul.join(' AND ')}
       ORDER BY i.tarih DESC, e.id DESC
       LIMIT ?`,
    )
    .all(...params) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: sayi(r.id),
    iletiId: sayi(r.ileti_id),
    hesapId: sayi(r.hesap_id),
    ad: String(r.ad || ''),
    tur: metinYaDaNull(r.tur),
    boyut: sayi(r.boyut),
    tarih: String(r.tarih || ''),
    konu: String(r.konu || ''),
    kimdenAd: metinYaDaNull(r.kimden_ad),
    kimdenAdres: String(r.kimden_adres || ''),
    gelen: sayi(r.gelen) === 1,
  }));
}

/**
 * GÃ¶nderilmiÅŸ olup son 30 gÃ¼n iÃ§inde (en az `gunEsik` gÃ¼n Ã¶nce) gÃ¶nderilen ve karÅŸÄ± taraftan henÃ¼z yanÄ±t gelmemiÅŸ iletiler.
 */
export function cevapBekleyenler(gunEsik = 2): CevapBekleyenOge[] {
  const simdiMs = Date.now();
  const minTarih = new Date(simdiMs - 30 * 86_400_000).toISOString();
  const maxTarih = new Date(simdiMs - Math.max(0, gunEsik) * 86_400_000).toISOString();
  const d = vt();
  const gonderilenler = d
    .prepare(
      `SELECT id, hesap_id, kime, konu, onizleme, tarih, message_id
       FROM iletiler
       WHERE gelen = 0 AND cop = 0 AND arsiv = 0 AND tarih >= ? AND tarih <= ?
       ORDER BY tarih DESC
       LIMIT 100`,
    )
    .all(minTarih, maxTarih) as Record<string, unknown>[];
  if (!gonderilenler.length) return [];

  const gelenler = d
    .prepare(
      `SELECT hesap_id, LOWER(kimden_adres) AS adres, in_reply_to, tarih
       FROM iletiler
       WHERE gelen = 1 AND cop = 0 AND tarih >= ?`,
    )
    .all(minTarih) as Array<{ hesap_id: number; adres: string; in_reply_to: string | null; tarih: string }>;

  const sonuc: CevapBekleyenOge[] = [];
  for (const g of gonderilenler) {
    const kimeHam = String(g.kime || '').toLowerCase();
    const alicilar = kimeHam
      .split(/[,;]/)
      .map((s) => s.match(/[^\s<>@]+@[^\s<>@]+/)?.[0] || '')
      .filter(Boolean);
    const tarih = String(g.tarih || '');
    const mid = String(g.message_id || '');
    const hesapId = sayi(g.hesap_id);
    const yanitVar = gelenler.some(
      (inMsg) =>
        sayi(inMsg.hesap_id) === hesapId &&
        inMsg.tarih > tarih &&
        ((mid && inMsg.in_reply_to === mid) || alicilar.includes(inMsg.adres)),
    );
    if (yanitVar) continue;
    const gecenGun = Math.max(1, Math.floor((simdiMs - Date.parse(tarih)) / 86_400_000));
    sonuc.push({
      id: sayi(g.id),
      hesapId,
      kime: String(g.kime || ''),
      konu: String(g.konu || ''),
      onizleme: String(g.onizleme || ''),
      tarih,
      gecenGun,
    });
  }
  return sonuc;
}

/** Sabah 09:00 brifing bildirimi iÃ§in Ã¶zet sayÄ±larÄ± hesaplar. */
export function sabahBrifingOzeti(): {
  okunmamisOnemli: number;
  vipOkunmamis: number;
  cevapBekleyen: number;
  hatirlatmaBugun: number;
} {
  const d = vt();
  const okunmamisOnemli = sayi(
    (
      d
        .prepare(
          "SELECT COUNT(*) AS n FROM iletiler WHERE gelen = 1 AND okundu = 0 AND arsiv = 0 AND cop = 0 AND (kategori IS NULL OR kategori IN ('IS','MUSTERI','FINANS','GUNCELLEME'))",
        )
        .get() as { n?: number }
    )?.n,
  );
  const vipOkunmamis = sayi(
    (
      d
        .prepare(
          'SELECT COUNT(*) AS n FROM iletiler i JOIN rehber_kisiler r ON LOWER(i.kimden_adres) = LOWER(r.email) WHERE r.vip = 1 AND i.gelen = 1 AND i.okundu = 0 AND i.arsiv = 0 AND i.cop = 0',
        )
        .get() as { n?: number }
    )?.n,
  );
  const cevapBekleyen = cevapBekleyenler(2).length;
  const bugunSonu = new Date();
  bugunSonu.setHours(23, 59, 59, 999);
  const hatirlatmaBugun = sayi(
    (
      d
        .prepare('SELECT COUNT(*) AS n FROM iletiler WHERE cop = 0 AND hatirlatma_zamani IS NOT NULL AND hatirlatma_zamani <= ?')
        .get(bugunSonu.toISOString()) as { n?: number }
    )?.n,
  );
  return { okunmamisOnemli, vipOkunmamis, cevapBekleyen, hatirlatmaBugun };
}

export interface EkKaydi extends IletiEk { iletiId: number; dosya: string; cid: string | null }

function ekSatiri(r: Record<string, unknown>): EkKaydi {
  return { id: sayi(r.id), iletiId: sayi(r.ileti_id), ad: String(r.ad), tur: metinYaDaNull(r.tur), boyut: sayi(r.boyut), satirIci: sayi(r.satir_ici) === 1, dosya: String(r.dosya), cid: metinYaDaNull(r.cid) };
}

export function iletiEkleri(iletiId: number): EkKaydi[] {
  return vt().prepare('SELECT * FROM ekler WHERE ileti_id = ? ORDER BY id').all(iletiId).map((r) => ekSatiri(r as Record<string, unknown>));
}

export function ekKaydi(id: number): EkKaydi | null {
  const r = vt().prepare('SELECT * FROM ekler WHERE id = ?').get(id);
  return r ? ekSatiri(r as Record<string, unknown>) : null;
}

/** Yerel bayrak gÃ¼ncellemesi. Etkilenen satÄ±r sayÄ±sÄ±nÄ± dÃ¶ner. */
export function bayrakGuncelle(idler: number[], kolon: 'okundu' | 'yildizli' | 'arsiv' | 'cop', deger: boolean, ek?: { yalnizCop?: boolean; copKaldir?: boolean }): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  // kolon adÄ± yukarÄ±daki sabit kÃ¼meden gelir (kullanÄ±cÄ± girdisi deÄŸil)
  const ekKosul = ek?.yalnizCop ? ' AND cop = 1' : '';
  const r = vt().prepare(`UPDATE iletiler SET ${kolon} = ?${ek?.copKaldir ? ', arsiv = 0' : ''} WHERE id IN (${yer})${ekKosul}`).run(deger ? 1 : 0, ...idler);
  return Number(r.changes);
}

/** Okundu/okunmadÄ± deÄŸiÅŸen iletilerin (hesap, Message-ID) bilgisi â€” sunucuya \Seen yazmak iÃ§in. */
export function iletiKimlikleri(idler: number[]): Array<{ id: number; hesapId: number; messageId: string; gelen: boolean }> {
  if (!idler.length) return [];
  return vt().prepare(`SELECT id, hesap_id, message_id, gelen FROM iletiler WHERE id IN (${idler.map(() => '?').join(',')})`).all(...idler)
    .map((r) => ({ id: sayi(r.id), hesapId: sayi(r.hesap_id), messageId: String(r.message_id), gelen: sayi(r.gelen) === 1 }));
}

/**
 * YalnÄ±z Ã§Ã¶pteki iletileri yerelden kalÄ±cÄ± siler; ek dosyalarÄ±nÄ± kaldÄ±rÄ±r ve mezar taÅŸÄ± yazar
 * (senkron aynÄ± iletiyi sunucudan yeniden iÃ§e almasÄ±n). Sunucudaki kopyaya dokunulmaz.
 */
export function kaliciSil(idler: number[]): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  const hedef = vt().prepare(`SELECT id, hesap_id, message_id, gelen FROM iletiler WHERE cop = 1 AND id IN (${yer})`).all(...idler);
  if (!hedef.length) return 0;
  const hedefIdler = hedef.map((r) => sayi(r.id));
  const yer2 = hedefIdler.map(() => '?').join(',');
  const dosyalar = vt().prepare(`SELECT dosya FROM ekler WHERE ileti_id IN (${yer2})`).all(...hedefIdler).map((r) => String(r.dosya));
  islem(() => {
    const d = vt();
    const tas = d.prepare('INSERT OR REPLACE INTO silinenler (hesap_id, message_id, zaman, sunucu_bekliyor) VALUES (?, ?, ?, ?)');
    for (const r of hedef) {
      const mid = String(r.message_id);
      // Yalnız gelen kutusundan gelen ve sunucuda aranabilen (gerçek Message-ID'li) iletiler sunucudan da silinir
      const sunucudan = sayi(r.gelen) === 1 && !mid.startsWith('<sha256-');
      tas.run(sayi(r.hesap_id), mid, simdi(), sunucudan ? 1 : 0);
    }
    d.prepare(`DELETE FROM ekler WHERE ileti_id IN (${yer2})`).run(...hedefIdler);
    d.prepare(`DELETE FROM iletiler WHERE id IN (${yer2})`).run(...hedefIdler);
  });
  for (const f of dosyalar) ekDosyasiniSil(f);
  return hedef.length;
}

/** Sunucudaki kopyası henüz silinmemiş kalıcı silinmiş iletiler: hesapId → Message-ID listesi (hesap başına en çok 100). */
export function sunucuSilmeBekleyenler(hesapId?: number): Map<number, string[]> {
  const rows = hesapId
    ? vt().prepare('SELECT hesap_id, message_id FROM silinenler WHERE sunucu_bekliyor = 1 AND hesap_id = ? ORDER BY zaman').all(hesapId)
    : vt().prepare('SELECT hesap_id, message_id FROM silinenler WHERE sunucu_bekliyor = 1 ORDER BY zaman').all();
  const out = new Map<number, string[]>();
  for (const r of rows) {
    const h = sayi(r.hesap_id);
    const l = out.get(h) ?? [];
    if (l.length < 100) l.push(String(r.message_id));
    out.set(h, l);
  }
  return out;
}

/** Sunucudan silindi (ya da sunucuda zaten yok): bekleme işaretini kaldırır. */
export function sunucuSilmeTamam(hesapId: number, midler: string[]) {
  if (!midler.length) return;
  const s = vt().prepare('UPDATE silinenler SET sunucu_bekliyor = 0 WHERE hesap_id = ? AND message_id = ?');
  islem(() => { for (const m of midler) s.run(hesapId, m); });
}

// â”€â”€ Ä°letiÅŸim & Rehber KÃ¼tÃ¼phanesi â”€â”€

const OTOMATIK_ADRES =
  /(?:no[-_.]?reply|noreply|donotreply|mailer-daemon|postmaster|bounce|newsletter|notifications?|alerts?|updates?|billing@|support@|automated|robot|daemon|calendar-notification|accounts\.google)/i;

function rehberSatir(r: Record<string, unknown>, istatistik?: Map<string, { sayi: number; son: string | null }>): RehberKisi {
  const email = String(r.email).toLowerCase();
  const st = istatistik?.get(email);
  return {
    id: sayi(r.id),
    ad: String(r.ad || ''),
    email,
    sirket: r.sirket ? String(r.sirket) : null,
    telefon: r.telefon ? String(r.telefon) : null,
    grup: String(r.grup || 'MÃ¼ÅŸteri'),
    vip: sayi(r.vip) === 1,
    site: r.site ? String(r.site) : null,
    notlar: r.notlar ? String(r.notlar) : null,
    iletiSayisi: st?.sayi ?? 0,
    sonIletiTarihi: st?.son ?? null,
    olusturma: String(r.olusturma || ''),
  };
}

/** KayÄ±tlÄ± rehber kiÅŸilerini (VIP Ã¼stte, alfabetik) ve her biri iÃ§in yazÄ±ÅŸma istatistiÄŸini dÃ¶ner. */
export function rehberKisileri(): RehberKisi[] {
  const d = vt();
  const rows = d
    .prepare('SELECT id, ad, email, sirket, telefon, grup, vip, site, notlar, olusturma FROM rehber_kisiler ORDER BY vip DESC, ad COLLATE NOCASE ASC')
    .all() as Record<string, unknown>[];
  if (!rows.length) return [];

  const stats = new Map<string, { sayi: number; son: string | null }>();
  const agg = d
    .prepare('SELECT LOWER(kimden_adres) AS e, COUNT(*) AS n, MAX(tarih) AS son FROM iletiler WHERE cop = 0 GROUP BY LOWER(kimden_adres)')
    .all() as Record<string, unknown>[];
  for (const a of agg) {
    stats.set(String(a.e || '').toLowerCase(), { sayi: sayi(a.n), son: a.son ? String(a.son) : null });
  }
  return rows.map((r) => rehberSatir(r, stats));
}

export function rehberEkle(g: RehberKisiGirdisi): RehberKisi {
  const email = g.email.trim().toLowerCase().slice(0, 254);
  if (!email || !email.includes('@')) throw new Error('GeÃ§erli bir e-posta adresi girin.');
  const ad = (g.ad || '').trim().slice(0, 120) || email.split('@')[0];
  const sirket = (g.sirket || '').trim().slice(0, 120) || null;
  const telefon = (g.telefon || '').trim().slice(0, 40) || null;
  const grup = (g.grup || 'MÃ¼ÅŸteri').trim().slice(0, 40) || 'MÃ¼ÅŸteri';
  const vip = g.vip ? 1 : 0;
  const site = (g.site || '').trim().slice(0, 120) || null;
  const notlar = (g.notlar || '').trim().slice(0, 2000) || null;
  const d = vt();
  const mevcut = d.prepare('SELECT id FROM rehber_kisiler WHERE email = ?').get(email) as { id?: number } | undefined;
  if (mevcut?.id) {
    d.prepare(
      'UPDATE rehber_kisiler SET ad = ?, sirket = COALESCE(?, sirket), telefon = COALESCE(?, telefon), grup = ?, vip = ?, site = COALESCE(?, site), notlar = COALESCE(?, notlar) WHERE id = ?',
    ).run(ad, sirket, telefon, grup, vip, site, notlar, mevcut.id);
    const r = d.prepare('SELECT * FROM rehber_kisiler WHERE id = ?').get(mevcut.id) as Record<string, unknown>;
    return rehberSatir(r);
  }
  const res = d
    .prepare(
      'INSERT INTO rehber_kisiler (ad, email, sirket, telefon, grup, vip, site, notlar, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(ad, email, sirket, telefon, grup, vip, site, notlar, simdi());
  const r = d.prepare('SELECT * FROM rehber_kisiler WHERE id = ?').get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return rehberSatir(r);
}

export function rehberGuncelle(id: number, g: Partial<RehberKisiGirdisi>): RehberKisi | null {
  const d = vt();
  const mevcut = d.prepare('SELECT * FROM rehber_kisiler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!mevcut) return null;
  const ad = typeof g.ad === 'string' && g.ad.trim() ? g.ad.trim().slice(0, 120) : String(mevcut.ad);
  const email = typeof g.email === 'string' && g.email.trim() ? g.email.trim().toLowerCase().slice(0, 254) : String(mevcut.email);
  const sirket = g.sirket !== undefined ? ((g.sirket || '').trim().slice(0, 120) || null) : (mevcut.sirket ? String(mevcut.sirket) : null);
  const telefon = g.telefon !== undefined ? ((g.telefon || '').trim().slice(0, 40) || null) : (mevcut.telefon ? String(mevcut.telefon) : null);
  const grup = typeof g.grup === 'string' && g.grup.trim() ? g.grup.trim().slice(0, 40) : String(mevcut.grup || 'MÃ¼ÅŸteri');
  const vip = g.vip !== undefined ? (g.vip ? 1 : 0) : sayi(mevcut.vip);
  const site = g.site !== undefined ? ((g.site || '').trim().slice(0, 120) || null) : (mevcut.site ? String(mevcut.site) : null);
  const notlar = g.notlar !== undefined ? ((g.notlar || '').trim().slice(0, 2000) || null) : (mevcut.notlar ? String(mevcut.notlar) : null);
  d.prepare(
    'UPDATE rehber_kisiler SET ad = ?, email = ?, sirket = ?, telefon = ?, grup = ?, vip = ?, site = ?, notlar = ? WHERE id = ?',
  ).run(ad, email, sirket, telefon, grup, vip, site, notlar, id);
  const r = d.prepare('SELECT * FROM rehber_kisiler WHERE id = ?').get(id) as Record<string, unknown>;
  return rehberSatir(r);
}

export function rehberSil(id: number): boolean {
  return Number(vt().prepare('DELETE FROM rehber_kisiler WHERE id = ?').run(id).changes) > 0;
}

/**
 * Ä°letilerden Ã¶nemli gerÃ§ek kiÅŸileri (yÄ±ldÄ±zlÄ±, MÃ¼ÅŸteri/Ä°ÅŸ/Finans veya sÄ±k yazÄ±ÅŸÄ±lan) otomatik keÅŸfeder.
 * Otomatik/noreply adresleri, kendi hesaplarÄ±mÄ±zÄ± ve rehberde zaten kayÄ±tlÄ± olanlarÄ± eler.
 */
export function rehberOnerileri(limit = 40): RehberOneri[] {
  const d = vt();
  const kayitli = new Set(
    (d.prepare('SELECT LOWER(email) AS e FROM rehber_kisiler').all() as Array<{ e: string }>).map((r) => r.e),
  );
  const kendi = new Set(
    (d.prepare('SELECT LOWER(email) AS e FROM hesaplar').all() as Array<{ e: string }>).map((r) => r.e),
  );
  const hesapDomain = new Map<number, string>();
  for (const h of d.prepare('SELECT id, email FROM hesaplar').all() as Array<{ id: number; email: string }>) {
    const dom = String(h.email || '').split('@')[1]?.toLowerCase() || '';
    if (dom) hesapDomain.set(sayi(h.id), dom);
  }

  const rows = d
    .prepare(
      `SELECT LOWER(kimden_adres) AS email,
              MAX(CASE WHEN kimden_ad IS NOT NULL AND TRIM(kimden_ad) != '' THEN kimden_ad ELSE NULL END) AS ad,
              COUNT(*) AS sayi,
              SUM(CASE WHEN yildizli = 1 THEN 1 ELSE 0 END) AS yildiz,
              SUM(CASE WHEN kategori IN ('MUSTERI','IS','FINANS') THEN 1 ELSE 0 END) AS onemli,
              MAX(tarih) AS son,
              MAX(hesap_id) AS hesap_id
       FROM iletiler
       WHERE gelen = 1 AND cop = 0 AND (kategori IS NULL OR kategori NOT IN ('TANITIM','SOSYAL','GEREKSIZ'))
       GROUP BY LOWER(kimden_adres)
       ORDER BY (yildiz * 5 + onemli * 2 + sayi) DESC, son DESC
       LIMIT 160`,
    )
    .all() as Record<string, unknown>[];

  const sonuc: RehberOneri[] = [];
  for (const r of rows) {
    const email = String(r.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) continue;
    if (kayitli.has(email) || kendi.has(email)) continue;
    if (OTOMATIK_ADRES.test(email)) continue;
    const hamAd = r.ad ? String(r.ad).replace(/^["']+|["']+$/g, '').trim() : '';
    const ad = hamAd || email.split('@')[0].replace(/[._-]+/g, ' ');
    sonuc.push({
      email,
      ad: ad.slice(0, 100),
      iletiSayisi: sayi(r.sayi),
      yildizliSayisi: sayi(r.yildiz),
      sonTarih: String(r.son || ''),
      site: hesapDomain.get(sayi(r.hesap_id)) ?? null,
    });
    if (sonuc.length >= limit) break;
  }
  return sonuc;
}

// â”€â”€ GÃ¼nlÃ¼k AI Brifing, GÃ¶nderen Temizleyici & BaÄŸlam KartÄ± â”€â”€

/** Son 48 saatteki (yoksa en son) okunmamÄ±ÅŸ Ã¶nemli gelen iletileri dÃ¶ner. */
export function brifingIletileri(limit = 15): IletiOzet[] {
  const d = vt();
  const sinir = new Date(Date.now() - 48 * 3_600_000).toISOString();
  const son48 = d
    .prepare(
      `SELECT ${OZET_KOLONLARI} FROM iletiler
       WHERE gelen = 1 AND okundu = 0 AND arsiv = 0 AND cop = 0
         AND (kategori IS NULL OR kategori IN ('IS','MUSTERI','FINANS','GUNCELLEME'))
         AND tarih >= ?
       ORDER BY tarih DESC LIMIT ?`,
    )
    .all(sinir, limit) as Record<string, unknown>[];
  if (son48.length >= 3) return son48.map((r) => ozetSatiri(r));
  const genel = d
    .prepare(
      `SELECT ${OZET_KOLONLARI} FROM iletiler
       WHERE gelen = 1 AND okundu = 0 AND arsiv = 0 AND cop = 0
         AND (kategori IS NULL OR kategori IN ('IS','MUSTERI','FINANS','GUNCELLEME'))
       ORDER BY tarih DESC LIMIT ?`,
    )
    .all(limit) as Record<string, unknown>[];
  return genel.map((r) => ozetSatiri(r));
}

export interface TemizlikGonderen {
  adres: string;
  ad: string;
  toplam: number;
  okunmamis: number;
  sonTarih: string;
  kategori: PostaKategori | null;
}

/** Gelen kutusunda en Ã§ok ileti biriktiren gÃ¶nderenleri listeler (Temizlik Merkezi). */
export function temizlikGonderenleri(o: {
  hesapId?: number | null;
  hesapIdler?: number[] | null;
  limit?: number;
}): TemizlikGonderen[] {
  const kosullar = ['gelen = 1', 'arsiv = 0', 'cop = 0', "TRIM(kimden_adres) != ''"];
  const args: SQLInputValue[] = [];
  if (o.hesapId) {
    kosullar.push('hesap_id = ?');
    args.push(o.hesapId);
  } else if (o.hesapIdler && o.hesapIdler.length > 0) {
    kosullar.push(`hesap_id IN (${o.hesapIdler.map(() => '?').join(',')})`);
    args.push(...o.hesapIdler);
  }
  const rows = vt()
    .prepare(
      `SELECT LOWER(kimden_adres) AS adres,
              MAX(CASE WHEN kimden_ad IS NOT NULL AND TRIM(kimden_ad) != '' THEN kimden_ad ELSE NULL END) AS ad,
              COUNT(*) AS toplam,
              SUM(CASE WHEN okundu = 0 THEN 1 ELSE 0 END) AS okunmamis,
              MAX(tarih) AS son_tarih,
              MAX(kategori) AS kategori
       FROM iletiler
       WHERE ${kosullar.join(' AND ')}
       GROUP BY LOWER(kimden_adres)
       ORDER BY okunmamis DESC, toplam DESC, son_tarih DESC
       LIMIT ?`,
    )
    .all(...args, Math.min(60, Math.max(5, o.limit ?? 30))) as Record<string, unknown>[];

  return rows.map((r) => {
    const adres = String(r.adres || '').trim();
    const hamAd = r.ad ? String(r.ad).replace(/^["']+|["']+$/g, '').trim() : '';
    return {
      adres,
      ad: hamAd || adres,
      toplam: sayi(r.toplam),
      okunmamis: sayi(r.okunmamis),
      sonTarih: String(r.son_tarih || ''),
      kategori: gecerliKategori(r.kategori),
    };
  });
}

/** Belirli bir gÃ¶ndericiden gelen tÃ¼m gelen kutusu iletilerine toplu temizlik uygular. */
export function gonderenTemizle(o: {
  adres: string;
  islem: 'arsivle' | 'cope-at' | 'okundu' | 'onemsiz-kural';
  hesapId?: number | null;
  hesapIdler?: number[] | null;
}): { etkilenen: number } {
  const adres = o.adres.trim().toLowerCase();
  if (!adres) return { etkilenen: 0 };
  const kosullar = ['gelen = 1', 'arsiv = 0', 'cop = 0', 'LOWER(kimden_adres) = ?'];
  const args: SQLInputValue[] = [adres];
  if (o.hesapId) {
    kosullar.push('hesap_id = ?');
    args.push(o.hesapId);
  } else if (o.hesapIdler && o.hesapIdler.length > 0) {
    kosullar.push(`hesap_id IN (${o.hesapIdler.map(() => '?').join(',')})`);
    args.push(...o.hesapIdler);
  }
  const where = kosullar.join(' AND ');
  const d = vt();
  let etkilenen = 0;

  if (o.islem === 'okundu') {
    etkilenen = Number(d.prepare(`UPDATE iletiler SET okundu = 1 WHERE ${where} AND okundu = 0`).run(...args).changes);
  } else if (o.islem === 'arsivle') {
    etkilenen = Number(d.prepare(`UPDATE iletiler SET arsiv = 1, okundu = 1 WHERE ${where}`).run(...args).changes);
  } else if (o.islem === 'cope-at') {
    etkilenen = Number(d.prepare(`UPDATE iletiler SET cop = 1, okundu = 1 WHERE ${where}`).run(...args).changes);
  } else if (o.islem === 'onemsiz-kural') {
    d.prepare(
      `INSERT INTO kategori_kurallari (gonderen, kategori, olusturma) VALUES (?, 'GEREKSIZ', ?)
       ON CONFLICT(gonderen) DO UPDATE SET kategori = 'GEREKSIZ'`,
    ).run(adres, new Date().toISOString());
    etkilenen = Number(
      d.prepare(`UPDATE iletiler SET kategori = 'GEREKSIZ', kategori_kaynak = 'KURAL', arsiv = 1, okundu = 1 WHERE ${where}`).run(...args).changes,
    );
  }
  return { etkilenen };
}

/** Belirli bir e-posta adresiyle olan son yazÄ±ÅŸmalar, paylaÅŸÄ±lan ekler ve aÃ§Ä±k gÃ¶revler (Mini CRM). */
export function gonderenBaglami(adresHam: string): {
  adres: string;
  toplamIleti: number;
  sonIletiler: IletiOzet[];
  ekler: Array<{ id: number; iletiId: number; dosyaAd: string; icerikTuru: string; boyut: number; tarih: string }>;
  gorevler: PostaGorev[];
} {
  const adres = adresHam.trim().toLowerCase();
  if (!adres) return { adres: '', toplamIleti: 0, sonIletiler: [], ekler: [], gorevler: [] };
  const d = vt();
  const desen = `%${likeKacis(adres)}%`;
  const toplamIleti = sayi(
    d.prepare("SELECT COUNT(*) AS n FROM iletiler WHERE cop = 0 AND (LOWER(kimden_adres) = ? OR LOWER(kime) LIKE ? ESCAPE '\\')").get(adres, desen)?.n,
  );
  const rows = d
    .prepare(
      `SELECT ${OZET_KOLONLARI} FROM iletiler
       WHERE cop = 0 AND (LOWER(kimden_adres) = ? OR LOWER(kime) LIKE ? ESCAPE '\\')
       ORDER BY tarih DESC, id DESC LIMIT 8`,
    )
    .all(adres, desen) as Record<string, unknown>[];
  const sonIletiler = rows.map((r) => ozetSatiri(r));

  const ekRows = d
    .prepare(
      `SELECT e.id, e.ileti_id, e.dosya_ad, e.icerik_turu, e.boyut, i.tarih
       FROM ekler e
       JOIN iletiler i ON i.id = e.ileti_id
       WHERE i.cop = 0 AND e.satir_ici = 0 AND (LOWER(i.kimden_adres) = ? OR LOWER(i.kime) LIKE ? ESCAPE '\\')
       ORDER BY i.tarih DESC LIMIT 6`,
    )
    .all(adres, desen) as Record<string, unknown>[];
  const ekler = ekRows.map((r) => ({
    id: sayi(r.id),
    iletiId: sayi(r.ileti_id),
    dosyaAd: String(r.dosya_ad || 'ek'),
    icerikTuru: String(r.icerik_turu || 'application/octet-stream'),
    boyut: sayi(r.boyut),
    tarih: String(r.tarih || ''),
  }));

  const gorevRows = d
    .prepare(
      `SELECT g.* FROM posta_gorevler g
       JOIN iletiler i ON i.id = g.ileti_id
       WHERE g.tamamlandi = 0 AND (LOWER(i.kimden_adres) = ? OR LOWER(i.kime) LIKE ? ESCAPE '\\')
       ORDER BY g.id DESC LIMIT 6`,
    )
    .all(adres, desen) as Record<string, unknown>[];
  const gorevler = gorevRows.map((r) => gorevSatiri(r));

  return { adres, toplamIleti, sonIletiler, ekler, gorevler };
}

// ── Posta Takvim (Etkinlikler & Toplantılar) ──

export type EtkinlikDurum = 'PLANLANDI' | 'ONAYLANDI' | 'TAMAMLANDI' | 'IPTAL';

export interface TakvimAyarlari {
  varsayilanTamponDk: number;
  calismaBaslangic: string;
  calismaBitis: string;
}

export interface PostaEtkinlik {
  id: number;
  baslik: string;
  baslangic: string;
  bitis: string;
  konum: string | null;
  aciklama: string | null;
  renk: string;
  tamponDk: number | null;
  katilimcilar: string | null;
  durum: EtkinlikDurum;
  iletiId: number | null;
  hesapId: number | null;
  olusturma: string;
}

function etkinlikSatiri(r: Record<string, unknown>): PostaEtkinlik {
  const hamDurum = String(r.durum || 'PLANLANDI');
  const durum: EtkinlikDurum =
    hamDurum === 'ONAYLANDI' || hamDurum === 'TAMAMLANDI' || hamDurum === 'IPTAL' ? hamDurum : 'PLANLANDI';
  return {
    id: sayi(r.id),
    baslik: String(r.baslik || ''),
    baslangic: String(r.baslangic || ''),
    bitis: String(r.bitis || ''),
    konum: metinYaDaNull(r.konum),
    aciklama: metinYaDaNull(r.aciklama),
    renk: String(r.renk || '#0071E3'),
    tamponDk: r.tampon_dk === null || r.tampon_dk === undefined ? null : sayi(r.tampon_dk),
    katilimcilar: metinYaDaNull(r.katilimcilar),
    durum,
    iletiId: r.ileti_id ? sayi(r.ileti_id) : null,
    hesapId: r.hesap_id ? sayi(r.hesap_id) : null,
    olusturma: String(r.olusturma || ''),
  };
}

export function takvimAyarlariOku(): TakvimAyarlari {
  const r = vt().prepare('SELECT varsayilan_tampon_dk, calisma_baslangic, calisma_bitis FROM posta_takvim_ayarlari WHERE id = 1').get() as
    | Record<string, unknown>
    | undefined;
  return {
    varsayilanTamponDk: r ? Math.max(0, Math.min(180, sayi(r.varsayilan_tampon_dk))) : 15,
    calismaBaslangic: r && typeof r.calisma_baslangic === 'string' && /^\d{2}:\d{2}$/.test(r.calisma_baslangic) ? r.calisma_baslangic : '09:00',
    calismaBitis: r && typeof r.calisma_bitis === 'string' && /^\d{2}:\d{2}$/.test(r.calisma_bitis) ? r.calisma_bitis : '18:00',
  };
}

export function takvimAyarlariKaydet(g: Partial<TakvimAyarlari>): TakvimAyarlari {
  const mevcut = takvimAyarlariOku();
  const yeni: TakvimAyarlari = {
    varsayilanTamponDk:
      typeof g.varsayilanTamponDk === 'number' && Number.isFinite(g.varsayilanTamponDk)
        ? Math.max(0, Math.min(180, Math.round(g.varsayilanTamponDk)))
        : mevcut.varsayilanTamponDk,
    calismaBaslangic:
      typeof g.calismaBaslangic === 'string' && /^\d{2}:\d{2}$/.test(g.calismaBaslangic)
        ? g.calismaBaslangic
        : mevcut.calismaBaslangic,
    calismaBitis:
      typeof g.calismaBitis === 'string' && /^\d{2}:\d{2}$/.test(g.calismaBitis)
        ? g.calismaBitis
        : mevcut.calismaBitis,
  };
  vt()
    .prepare(
      `INSERT INTO posta_takvim_ayarlari (id, varsayilan_tampon_dk, calisma_baslangic, calisma_bitis)
       VALUES (1, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         varsayilan_tampon_dk = excluded.varsayilan_tampon_dk,
         calisma_baslangic = excluded.calisma_baslangic,
         calisma_bitis = excluded.calisma_bitis`,
    )
    .run(yeni.varsayilanTamponDk, yeni.calismaBaslangic, yeni.calismaBitis);
  return yeni;
}

export function etkinlikleriListele(): PostaEtkinlik[] {
  const rows = vt().prepare('SELECT * FROM posta_etkinlikler ORDER BY baslangic ASC LIMIT 300').all() as Record<string, unknown>[];
  return rows.map((r) => etkinlikSatiri(r));
}

export function etkinlikEkle(g: {
  baslik: string;
  baslangic: string;
  bitis: string;
  konum?: string | null;
  aciklama?: string | null;
  renk?: string;
  tamponDk?: number | null;
  katilimcilar?: string | null;
  durum?: EtkinlikDurum;
  iletiId?: number | null;
  hesapId?: number | null;
}): PostaEtkinlik {
  const simdi = new Date().toISOString();
  const tampon =
    typeof g.tamponDk === 'number' && Number.isFinite(g.tamponDk)
      ? Math.max(0, Math.min(180, Math.round(g.tamponDk)))
      : null;
  const durum: EtkinlikDurum =
    g.durum === 'ONAYLANDI' || g.durum === 'TAMAMLANDI' || g.durum === 'IPTAL' ? g.durum : 'PLANLANDI';
  const res = vt()
    .prepare(
      `INSERT INTO posta_etkinlikler (baslik, baslangic, bitis, konum, aciklama, renk, tampon_dk, katilimcilar, durum, ileti_id, hesap_id, olusturma)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      g.baslik.trim().slice(0, 180),
      g.baslangic,
      g.bitis,
      g.konum?.trim().slice(0, 300) || null,
      g.aciklama?.trim().slice(0, 1500) || null,
      g.renk || '#0071E3',
      tampon,
      g.katilimcilar?.trim().slice(0, 500) || null,
      durum,
      g.iletiId ?? null,
      g.hesapId ?? null,
      simdi,
    );
  const row = vt().prepare('SELECT * FROM posta_etkinlikler WHERE id = ?').get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return etkinlikSatiri(row);
}

export function etkinlikGuncelle(
  id: number,
  g: {
    durum?: EtkinlikDurum;
    tamponDk?: number | null;
    baslik?: string;
    konum?: string | null;
    katilimcilar?: string | null;
  },
): PostaEtkinlik | null {
  const d = vt();
  const mevcut = d.prepare('SELECT * FROM posta_etkinlikler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!mevcut) return null;
  const e = etkinlikSatiri(mevcut);
  const yeniDurum =
    g.durum === 'PLANLANDI' || g.durum === 'ONAYLANDI' || g.durum === 'TAMAMLANDI' || g.durum === 'IPTAL'
      ? g.durum
      : e.durum;
  const yeniTampon =
    g.tamponDk === null
      ? null
      : typeof g.tamponDk === 'number' && Number.isFinite(g.tamponDk)
        ? Math.max(0, Math.min(180, Math.round(g.tamponDk)))
        : e.tamponDk;
  d.prepare('UPDATE posta_etkinlikler SET durum = ?, tampon_dk = ?, baslik = ?, konum = ?, katilimcilar = ? WHERE id = ?').run(
    yeniDurum,
    yeniTampon,
    g.baslik !== undefined ? g.baslik.trim().slice(0, 180) || e.baslik : e.baslik,
    g.konum !== undefined ? g.konum?.trim().slice(0, 300) || null : e.konum,
    g.katilimcilar !== undefined ? g.katilimcilar?.trim().slice(0, 500) || null : e.katilimcilar,
    id,
  );
  const row = d.prepare('SELECT * FROM posta_etkinlikler WHERE id = ?').get(id) as Record<string, unknown>;
  return etkinlikSatiri(row);
}

export function etkinlikSil(id: number): boolean {
  return Number(vt().prepare('DELETE FROM posta_etkinlikler WHERE id = ?').run(id).changes) > 0;
}

// ── Fatura & Makbuz Özeti (Finans Kasası) ──

export interface FaturaOgesi {
  iletiId: number;
  hesapId: number;
  tarih: string;
  gonderen: string;
  gonderenAdres: string;
  konu: string;
  tutar: number | null;
  paraBirimi: 'TRY' | 'USD' | 'EUR' | null;
  ekler: Array<{ id: number; dosyaAd: string; boyut: number }>;
}

function tutarCikar(metin: string): { tutar: number; paraBirimi: 'TRY' | 'USD' | 'EUR' } | null {
  const s = metin.slice(0, 2500);
  const desenler: Array<{ re: RegExp; pb: 'TRY' | 'USD' | 'EUR' }> = [
    { re: /(?:₺|TL|TRY)\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)/i, pb: 'TRY' },
    { re: /([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)\s*(?:₺|TL|TRY)\b/i, pb: 'TRY' },
    { re: /(?:\$|USD)\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)/i, pb: 'USD' },
    { re: /([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)\s*(?:\$|USD)\b/i, pb: 'USD' },
    { re: /(?:€|EUR)\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)/i, pb: 'EUR' },
    { re: /([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)\s*(?:€|EUR)\b/i, pb: 'EUR' },
  ];
  for (const { re, pb } of desenler) {
    const m = s.match(re);
    if (!m?.[1]) continue;
    const ham = m[1].trim();
    // 1.250,50 -> 1250.50 | 1,250.50 -> 1250.50
    let norm = ham;
    if (ham.includes(',') && ham.includes('.')) {
      norm = ham.lastIndexOf(',') > ham.lastIndexOf('.') ? ham.replace(/\./g, '').replace(',', '.') : ham.replace(/,/g, '');
    } else if (ham.includes(',')) {
      const parca = ham.split(',');
      norm = parca[1] && parca[1].length <= 2 ? ham.replace(',', '.') : ham.replace(/,/g, '');
    }
    const val = Number(norm);
    if (Number.isFinite(val) && val > 0 && val < 100_000_000) {
      return { tutar: Math.round(val * 100) / 100, paraBirimi: pb };
    }
  }
  return null;
}

export function faturaOzeti(ay?: string | null): {
  ogeler: FaturaOgesi[];
  toplamlar: Record<'TRY' | 'USD' | 'EUR', number>;
} {
  const d = vt();
  const kosullar = [
    'gelen = 1',
    'cop = 0',
    "(kategori = 'FINANS' OR LOWER(konu) LIKE '%fatura%' OR LOWER(konu) LIKE '%receipt%' OR LOWER(konu) LIKE '%invoice%' OR LOWER(konu) LIKE '%makbuz%' OR LOWER(konu) LIKE '%dekont%' OR LOWER(konu) LIKE '%ekstre%')",
  ];
  const args: SQLInputValue[] = [];
  if (ay && /^\d{4}-\d{2}$/.test(ay)) {
    kosullar.push('tarih LIKE ?');
    args.push(`${ay}-%`);
  }
  const rows = d
    .prepare(
      `SELECT id, hesap_id, tarih, kimden_ad, kimden_adres, konu, onizleme, metin
       FROM iletiler
       WHERE ${kosullar.join(' AND ')}
       ORDER BY tarih DESC LIMIT 120`,
    )
    .all(...args) as Record<string, unknown>[];

  const idler = rows.map((r) => sayi(r.id));
  const ekHarita = new Map<number, Array<{ id: number; dosyaAd: string; boyut: number }>>();
  if (idler.length) {
    const yer = idler.map(() => '?').join(',');
    const ekRows = d
      .prepare(`SELECT id, ileti_id, dosya_ad, boyut FROM ekler WHERE satir_ici = 0 AND ileti_id IN (${yer})`)
      .all(...idler) as Record<string, unknown>[];
    for (const e of ekRows) {
      const iid = sayi(e.ileti_id);
      const list = ekHarita.get(iid) ?? [];
      list.push({ id: sayi(e.id), dosyaAd: String(e.dosya_ad || 'ek'), boyut: sayi(e.boyut) });
      ekHarita.set(iid, list);
    }
  }

  const toplamlar: Record<'TRY' | 'USD' | 'EUR', number> = { TRY: 0, USD: 0, EUR: 0 };
  const ogeler: FaturaOgesi[] = rows.map((r) => {
    const id = sayi(r.id);
    const konu = String(r.konu || '(konusuz)');
    const metin = `${konu}\n${String(r.onizleme || '')}\n${String(r.metin || '')}`;
    const bulunan = tutarCikar(metin);
    if (bulunan) {
      toplamlar[bulunan.paraBirimi] = Math.round((toplamlar[bulunan.paraBirimi] + bulunan.tutar) * 100) / 100;
    }
    return {
      iletiId: id,
      hesapId: sayi(r.hesap_id),
      tarih: String(r.tarih || ''),
      gonderen: String(r.kimden_ad || '').trim() || String(r.kimden_adres || ''),
      gonderenAdres: String(r.kimden_adres || ''),
      konu,
      tutar: bulunan?.tutar ?? null,
      paraBirimi: bulunan?.paraBirimi ?? null,
      ekler: ekHarita.get(id) ?? [],
    };
  });

  return { ogeler, toplamlar };
}
