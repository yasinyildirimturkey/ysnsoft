/**
 * Şifre Kasası deposu (YALNIZCA SUNUCU): node:sqlite, data/kasa/kasa.db.
 *
 * Buradaki her değer tarayıcıda şifrelenmiş olarak gelir; sunucu içeriği çözemez, yalnız saklar ve geri verir.
 * iisnode birden çok süreç açabilir: WAL + busy_timeout. KASA_VERI_DIZINI yalnız sınama içindir.
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { AZAMI_KAYIT, type KasaAyar, type SifreliKayit } from '@/lib/kasa/tipler';

let db: DatabaseSync | null = null;
let dbYolu = '';

const SEMA = `
CREATE TABLE IF NOT EXISTS ayar (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  tuz TEXT NOT NULL,
  iter INTEGER NOT NULL,
  sarili TEXT NOT NULL,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS kayitlar (
  id TEXT PRIMARY KEY,
  veri TEXT NOT NULL,
  surum INTEGER NOT NULL DEFAULT 1,
  olusturma TEXT NOT NULL,
  guncelleme TEXT NOT NULL
);
`;

function vt(): DatabaseSync {
  const dizin = process.env.KASA_VERI_DIZINI || path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'kasa');
  const yol = path.join(dizin, 'kasa.db');
  if (db && dbYolu === yol) return db;
  if (db) { try { db.close(); } catch { /* yok say */ } }
  fs.mkdirSync(dizin, { recursive: true });
  const yeni = new DatabaseSync(yol);
  yeni.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  yeni.exec(SEMA);
  db = yeni;
  dbYolu = yol;
  return yeni;
}

function islem<T>(fn: (d: DatabaseSync) => T): T {
  const d = vt();
  d.exec('BEGIN IMMEDIATE');
  try {
    const r = fn(d);
    d.exec('COMMIT');
    return r;
  } catch (e) {
    try { d.exec('ROLLBACK'); } catch { /* yok say */ }
    throw e;
  }
}

const simdi = () => new Date().toISOString();

export function ayarOku(): KasaAyar | null {
  const s = vt().prepare('SELECT tuz, iter, sarili FROM ayar WHERE id = 1').get();
  return s ? { tuz: String(s.tuz), iter: Number(s.iter), sarili: String(s.sarili) } : null;
}

/** İlk kurulum. Kasa zaten kuruluysa false (üzerine yazılmaz). */
export function ayarKur(a: KasaAyar): boolean {
  return islem((d) => {
    if (d.prepare('SELECT 1 FROM ayar WHERE id = 1').get()) return false;
    const z = simdi();
    d.prepare('INSERT INTO ayar (id, tuz, iter, sarili, olusturma, guncelleme) VALUES (1, ?, ?, ?, ?, ?)').run(a.tuz, a.iter, a.sarili, z, z);
    return true;
  });
}

/** Ana parola değişimi: yalnız istemcinin elindeki sarılı anahtar hâlâ güncelse yazar (iki sekme birbirini ezmesin). */
export function ayarDegistir(a: KasaAyar, oncekiSarili: string): boolean {
  const r = vt()
    .prepare('UPDATE ayar SET tuz = ?, iter = ?, sarili = ?, guncelleme = ? WHERE id = 1 AND sarili = ?')
    .run(a.tuz, a.iter, a.sarili, simdi(), oncekiSarili);
  return Number(r.changes) === 1;
}

const kayit = (s: Record<string, unknown>): SifreliKayit => ({
  id: String(s.id),
  veri: String(s.veri),
  surum: Number(s.surum),
  olusturma: String(s.olusturma),
  guncelleme: String(s.guncelleme),
});

export function kayitlar(): SifreliKayit[] {
  return vt().prepare('SELECT id, veri, surum, olusturma, guncelleme FROM kayitlar ORDER BY olusturma').all().map(kayit);
}

export type EklemeSonucu = { kayitlar: SifreliKayit[] } | { hata: 'kasa-yok' | 'cakisma' | 'dolu' };

/** Toplu ekleme (tek işlem): kimliklerden biri zaten varsa ya da sınır aşılırsa hiçbiri yazılmaz. */
export function kayitEkle(girdiler: { id: string; veri: string }[]): EklemeSonucu {
  return islem((d): EklemeSonucu => {
    if (!d.prepare('SELECT 1 FROM ayar WHERE id = 1').get()) return { hata: 'kasa-yok' };
    const adet = Number(d.prepare('SELECT COUNT(*) AS n FROM kayitlar').get()?.n ?? 0);
    if (adet + girdiler.length > AZAMI_KAYIT) return { hata: 'dolu' };
    const var_ = d.prepare('SELECT 1 FROM kayitlar WHERE id = ?');
    if (new Set(girdiler.map((g) => g.id)).size !== girdiler.length || girdiler.some((g) => var_.get(g.id))) return { hata: 'cakisma' };
    const ekle = d.prepare('INSERT INTO kayitlar (id, veri, surum, olusturma, guncelleme) VALUES (?, ?, 1, ?, ?)');
    const z = simdi();
    for (const g of girdiler) ekle.run(g.id, g.veri, z, z);
    return { kayitlar: girdiler.map((g) => ({ id: g.id, veri: g.veri, surum: 1, olusturma: z, guncelleme: z })) };
  });
}

/** Güncelleme: sürüm tutmuyorsa 'cakisma', kayıt yoksa 'yok'. */
export function kayitGuncelle(id: string, veri: string, surum: number): SifreliKayit | 'yok' | 'cakisma' {
  return islem((d) => {
    const s = d.prepare('SELECT surum FROM kayitlar WHERE id = ?').get(id);
    if (!s) return 'yok';
    if (Number(s.surum) !== surum) return 'cakisma';
    d.prepare('UPDATE kayitlar SET veri = ?, surum = surum + 1, guncelleme = ? WHERE id = ?').run(veri, simdi(), id);
    return kayit(d.prepare('SELECT id, veri, surum, olusturma, guncelleme FROM kayitlar WHERE id = ?').get(id)!);
  });
}

export function kayitSil(id: string): boolean {
  return Number(vt().prepare('DELETE FROM kayitlar WHERE id = ?').run(id).changes) === 1;
}
