/**
 * Posta Merkezi deposu (YALNIZCA SUNUCU): node:sqlite, data/posta/posta.db; ekler data/posta/ekler/ altında.
 *
 * - Bütün SQL parametrelidir; LIKE aramasında % ve _ kaçışlanır.
 * - Liste sorguları gövde (metin/html) kolonlarını HİÇ seçmez; önizleme içe alırken ayrıca yazılır.
 * - iisnode birden çok süreç açabilir: WAL + busy_timeout, (hesap_id, message_id) tekil dizini çift kaydı süreçler arasında da önler.
 * - Diskteki ek adlarını biz üretiriz (UUID); gönderenin dosya adı yalnız veritabanında durur, yol olarak hiç kullanılmaz.
 * - POSTA_VERI_DIZINI ortam değişkeni yalnız sınama içindir (duman testi geçici klasör kullanır).
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { HESAP_RENKLERI, type IletiEk, type IletiOzet, type PostaHesap, type PostaKlasor, type SmtpGuvenlik } from '@/lib/posta/tipler';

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
  olusturma TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS iletiler_hesap_mid ON iletiler(hesap_id, message_id);
CREATE INDEX IF NOT EXISTS iletiler_hesap_tarih ON iletiler(hesap_id, tarih);
CREATE INDEX IF NOT EXISTS iletiler_tarih ON iletiler(tarih);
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
`;

/** Veritabanı bağlantısı (süreç başına tek; ilk açılışta şema kurulur). */
export function vt(): DatabaseSync {
  const yol = path.join(veriDizini(), 'posta.db');
  if (db && dbYolu === yol) return db;
  if (db) { try { db.close(); } catch { /* yok say */ } }
  fs.mkdirSync(path.dirname(yol), { recursive: true });
  fs.mkdirSync(eklerDizini(), { recursive: true });
  const yeni = new DatabaseSync(yol);
  yeni.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  yeni.exec(SEMA);
  db = yeni;
  dbYolu = yol;
  return yeni;
}

/** Sınama için: bağlantıyı kapat (geçici klasör silinebilsin). */
export function vtKapat() {
  if (db) { try { db.close(); } catch { /* yok say */ } }
  db = null;
  dbYolu = '';
}

/** Birden çok yazmayı tek işlemde yapar. */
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

// ── Hesaplar ─────────────────────────────────────────────────

/** Sunucu içi hesap kaydı (şifreli parolalarla). Tarayıcıya ASLA bu biçimde dönmez: `hesapGenel` kullanın. */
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
    sonSenkron: metinYaDaNull(r.son_senkron),
    sonHata: metinYaDaNull(r.son_hata),
  };
}

export function hesapKaydi(id: number): HesapKaydi | null {
  const r = vt().prepare('SELECT * FROM hesaplar WHERE id = ?').get(id);
  return r ? hesapSatiri(r as Record<string, unknown>) : null;
}

export function hesapKayitlari(yalnizAktif = false): HesapKaydi[] {
  const rows = vt().prepare(`SELECT * FROM hesaplar ${yalnizAktif ? 'WHERE aktif = 1' : ''} ORDER BY varsayilan DESC, etiket COLLATE NOCASE, id`).all();
  return rows.map((r) => hesapSatiri(r as Record<string, unknown>));
}

/** Hesap başına gelen kutusu okunmamış sayısı. */
export function okunmamisSayaclari(): Record<number, number> {
  const rows = vt().prepare('SELECT hesap_id, COUNT(*) AS n FROM iletiler WHERE gelen = 1 AND arsiv = 0 AND cop = 0 AND okundu = 0 GROUP BY hesap_id').all();
  const out: Record<number, number> = {};
  for (const r of rows) out[sayi(r.hesap_id)] = sayi(r.n);
  return out;
}

/** Tarayıcıya dönen biçim: parola yok, yalnız `...ParolaVar`. */
export function hesapGenel(h: HesapKaydi, okunmamis = 0): PostaHesap {
  return {
    id: h.id, etiket: h.etiket, email: h.email, gonderenAd: h.gonderenAd, renk: h.renk,
    imapHost: h.imapHost, imapPort: h.imapPort, imapSecure: h.imapSecure, imapUser: h.imapUser, imapParolaVar: Boolean(h.imapPassSifreli),
    smtpHost: h.smtpHost, smtpPort: h.smtpPort, smtpSecure: h.smtpSecure, smtpUser: h.smtpUser, smtpParolaVar: Boolean(h.smtpPassSifreli),
    aktif: h.aktif, varsayilan: h.varsayilan, sonSenkron: h.sonSenkron, sonHata: h.sonHata, okunmamis,
  };
}

export interface HesapYazimi {
  etiket: string; email: string; gonderenAd: string | null; renk?: string;
  imapHost: string; imapPort: number; imapSecure: boolean; imapUser: string; imapPassSifreli?: string;
  smtpHost: string; smtpPort: number; smtpSecure: SmtpGuvenlik; smtpUser: string; smtpPassSifreli?: string;
  aktif: boolean; varsayilan: boolean;
}

export function hesapEkle(h: HesapYazimi): number {
  return islem(() => {
    const d = vt();
    const adet = sayi(d.prepare('SELECT COUNT(*) AS n FROM hesaplar').get()?.n);
    const renk = h.renk || HESAP_RENKLERI[adet % HESAP_RENKLERI.length];
    // İlk hesap kendiliğinden varsayılan olur
    const varsayilan = h.varsayilan || adet === 0;
    if (varsayilan) d.prepare('UPDATE hesaplar SET varsayilan = 0').run();
    const r = d.prepare(`INSERT INTO hesaplar (etiket, email, gonderen_ad, renk, imap_host, imap_port, imap_secure, imap_user, imap_pass,
      smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, aktif, varsayilan, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      h.etiket, h.email, h.gonderenAd, renk, h.imapHost, h.imapPort, h.imapSecure ? 1 : 0, h.imapUser, h.imapPassSifreli ?? '',
      h.smtpHost, h.smtpPort, h.smtpSecure, h.smtpUser, h.smtpPassSifreli ?? '', h.aktif ? 1 : 0, varsayilan ? 1 : 0, simdi(),
    );
    return Number(r.lastInsertRowid);
  });
}

/** Günceller; `...PassSifreli` verilmezse kayıtlı parola korunur. */
export function hesapGuncelle(id: number, h: HesapYazimi): void {
  islem(() => {
    const d = vt();
    if (h.varsayilan) d.prepare('UPDATE hesaplar SET varsayilan = 0 WHERE id <> ?').run(id);
    d.prepare(`UPDATE hesaplar SET etiket = ?, email = ?, gonderen_ad = ?, renk = COALESCE(?, renk), imap_host = ?, imap_port = ?, imap_secure = ?, imap_user = ?,
      imap_pass = COALESCE(?, imap_pass), smtp_host = ?, smtp_port = ?, smtp_secure = ?, smtp_user = ?, smtp_pass = COALESCE(?, smtp_pass), aktif = ?, varsayilan = ? WHERE id = ?`).run(
      h.etiket, h.email, h.gonderenAd, h.renk ?? null, h.imapHost, h.imapPort, h.imapSecure ? 1 : 0, h.imapUser, h.imapPassSifreli ?? null,
      h.smtpHost, h.smtpPort, h.smtpSecure, h.smtpUser, h.smtpPassSifreli ?? null, h.aktif ? 1 : 0, h.varsayilan ? 1 : 0, id,
    );
  });
}

/** Hesabı ve yereldeki bütün iletilerini/eklerini siler (sunucudaki kutuya dokunulmaz). */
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

// ── Ek dosyaları ─────────────────────────────────────────────

const DOSYA_ADI = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

/** Diskteki ek yolunu güvenle çözer; data/posta/ekler dışına çıkan ya da bizim üretmediğimiz ad reddedilir. */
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

// ── İletiler ─────────────────────────────────────────────────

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
}

export interface EkYazimi { ad: string; tur: string | null; boyut: number; dosya: string; cid: string | null; satirIci: boolean }

/**
 * İletiyi ve eklerini tek işlemde yazar. Aynı (hesap, Message-ID) zaten varsa (başka süreç az önce yazdıysa da) null döner.
 * Ek dosyaları çağıran tarafından önceden diske yazılmış olmalıdır; null dönerse çağıran onları siler.
 */
export function iletiEkle(i: IletiYazimi, ekler: EkYazimi[]): number | null {
  return islem(() => {
    const d = vt();
    const r = d.prepare(`INSERT OR IGNORE INTO iletiler (hesap_id, message_id, gelen, kimden_ad, kimden_adres, kime, cc, bcc, yanit_adresi, konu, onizleme, metin, html,
      tarih, okundu, ek_var, durum, in_reply_to, referanslar, olusturma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      i.hesapId, i.messageId, i.gelen ? 1 : 0, i.kimdenAd, i.kimdenAdres, i.kime, i.cc, i.bcc, i.yanitAdresi, i.konu, i.onizleme, i.metin, i.html,
      i.tarih, i.okundu ? 1 : 0, ekler.some((e) => !e.satirIci) ? 1 : 0, i.durum ?? null, i.inReplyTo ?? null, i.referanslar ?? null, simdi(),
    );
    if (Number(r.changes) === 0) return null;
    const id = Number(r.lastInsertRowid);
    const ekle = d.prepare('INSERT INTO ekler (ileti_id, ad, tur, boyut, dosya, cid, satir_ici) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const e of ekler) ekle.run(id, e.ad, e.tur, e.boyut, e.dosya, e.cid, e.satirIci ? 1 : 0);
    return id;
  });
}

/** Verilen Message-ID'lerden bu hesapta kayıtlı olanlar (id + okundu). */
export function kayitliMidler(hesapId: number, midler: string[]): Map<string, { id: number; okundu: boolean }> {
  const out = new Map<string, { id: number; okundu: boolean }>();
  for (let i = 0; i < midler.length; i += 400) {
    const parca = midler.slice(i, i + 400);
    const rows = vt().prepare(`SELECT id, message_id, okundu FROM iletiler WHERE hesap_id = ? AND message_id IN (${parca.map(() => '?').join(',')})`).all(hesapId, ...parca);
    for (const r of rows) out.set(String(r.message_id), { id: sayi(r.id), okundu: sayi(r.okundu) === 1 });
  }
  return out;
}

/** Kalıcı silinmiş (mezar taşı) Message-ID'ler. */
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
  return {
    id: sayi(r.id), hesapId: sayi(r.hesap_id), gelen: sayi(r.gelen) === 1,
    kimdenAd: metinYaDaNull(r.kimden_ad), kimdenAdres: String(r.kimden_adres), kime: String(r.kime ?? ''), konu: String(r.konu ?? ''),
    onizleme: String(r.onizleme ?? ''), tarih: String(r.tarih), okundu: sayi(r.okundu) === 1, yildizli: sayi(r.yildizli) === 1, ekVar: sayi(r.ek_var) === 1,
  };
}

const OZET_KOLONLARI = 'id, hesap_id, gelen, kimden_ad, kimden_adres, kime, konu, onizleme, tarih, okundu, yildizli, ek_var';

const KLASOR_KOSULU: Record<PostaKlasor, string> = {
  gelen: 'gelen = 1 AND arsiv = 0 AND cop = 0',
  gonderilen: 'gelen = 0 AND arsiv = 0 AND cop = 0',
  yildizli: 'yildizli = 1 AND cop = 0',
  arsiv: 'arsiv = 1 AND cop = 0',
  cop: 'cop = 1',
};
export const KLASORLER = Object.keys(KLASOR_KOSULU) as PostaKlasor[];

/** LIKE desenindeki özel karakterleri kaçışlar (ESCAPE '\'). */
export function likeKacis(q: string): string {
  return q.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function iletiListesi(o: { klasor: PostaKlasor; hesapId?: number | null; q?: string; okunmamis?: boolean; sayfa: number; sayfaBoyu: number }): { iletiler: IletiOzet[]; toplam: number } {
  const kosullar = [KLASOR_KOSULU[o.klasor]];
  const degerler: SQLInputValue[] = [];
  if (o.hesapId) { kosullar.push('hesap_id = ?'); degerler.push(o.hesapId); }
  if (o.okunmamis) kosullar.push('okundu = 0');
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
}

export function iletiKaydi(id: number): IletiKaydi | null {
  const r = vt().prepare('SELECT * FROM iletiler WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    ...ozetSatiri(r), messageId: String(r.message_id), cc: metinYaDaNull(r.cc), bcc: metinYaDaNull(r.bcc), metin: metinYaDaNull(r.metin), html: metinYaDaNull(r.html),
    yanitAdresi: metinYaDaNull(r.yanit_adresi), cop: sayi(r.cop) === 1, inReplyTo: metinYaDaNull(r.in_reply_to), referanslar: metinYaDaNull(r.referanslar), durum: metinYaDaNull(r.durum),
  };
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

/** Yerel bayrak güncellemesi. Etkilenen satır sayısını döner. */
export function bayrakGuncelle(idler: number[], kolon: 'okundu' | 'yildizli' | 'arsiv' | 'cop', deger: boolean, ek?: { yalnizCop?: boolean; copKaldir?: boolean }): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  // kolon adı yukarıdaki sabit kümeden gelir (kullanıcı girdisi değil)
  const ekKosul = ek?.yalnizCop ? ' AND cop = 1' : '';
  const r = vt().prepare(`UPDATE iletiler SET ${kolon} = ?${ek?.copKaldir ? ', arsiv = 0' : ''} WHERE id IN (${yer})${ekKosul}`).run(deger ? 1 : 0, ...idler);
  return Number(r.changes);
}

/** Okundu/okunmadı değişen iletilerin (hesap, Message-ID) bilgisi — sunucuya \Seen yazmak için. */
export function iletiKimlikleri(idler: number[]): Array<{ id: number; hesapId: number; messageId: string; gelen: boolean }> {
  if (!idler.length) return [];
  return vt().prepare(`SELECT id, hesap_id, message_id, gelen FROM iletiler WHERE id IN (${idler.map(() => '?').join(',')})`).all(...idler)
    .map((r) => ({ id: sayi(r.id), hesapId: sayi(r.hesap_id), messageId: String(r.message_id), gelen: sayi(r.gelen) === 1 }));
}

/**
 * Yalnız çöpteki iletileri yerelden kalıcı siler; ek dosyalarını kaldırır ve mezar taşı yazar
 * (senkron aynı iletiyi sunucudan yeniden içe almasın). Sunucudaki kopyaya dokunulmaz.
 */
export function kaliciSil(idler: number[]): number {
  if (!idler.length) return 0;
  const yer = idler.map(() => '?').join(',');
  const hedef = vt().prepare(`SELECT id, hesap_id, message_id FROM iletiler WHERE cop = 1 AND id IN (${yer})`).all(...idler);
  if (!hedef.length) return 0;
  const hedefIdler = hedef.map((r) => sayi(r.id));
  const yer2 = hedefIdler.map(() => '?').join(',');
  const dosyalar = vt().prepare(`SELECT dosya FROM ekler WHERE ileti_id IN (${yer2})`).all(...hedefIdler).map((r) => String(r.dosya));
  islem(() => {
    const d = vt();
    const tas = d.prepare('INSERT OR IGNORE INTO silinenler (hesap_id, message_id, zaman) VALUES (?, ?, ?)');
    for (const r of hedef) tas.run(sayi(r.hesap_id), String(r.message_id), simdi());
    d.prepare(`DELETE FROM ekler WHERE ileti_id IN (${yer2})`).run(...hedefIdler);
    d.prepare(`DELETE FROM iletiler WHERE id IN (${yer2})`).run(...hedefIdler);
  });
  for (const f of dosyalar) ekDosyasiniSil(f);
  return hedef.length;
}
