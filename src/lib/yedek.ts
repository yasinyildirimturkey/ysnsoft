/**
 * Gece yedeği (YALNIZCA SUNUCU): posta ve kasa veritabanları, data/*.json dosyaları, günlükler ve posta ekleri.
 *
 * - Veritabanları VACUUM INTO ile alınır: uygulama çalışırken yalnız .db dosyasını kopyalamak WAL'daki kayıtları kaçırır.
 * - Hedef: YEDEK_DIZINI (başka bir disk/ağ yolu önerilir), yoksa data/yedekler. Son 14 gün tutulur.
 * - Ekler her gün yeniden kopyalanmaz: tek aynada yalnız yeniler eklenir; silinen ek 14 gün sonra aynadan da kalkar.
 * - Kasa yedeği de şifrelidir (sunucu içeriği çözemez).
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { jsonOku, jsonYaz } from '@/lib/json-depo';

const SAKLA_GUN = 14;
const GUN_RE = /^\d{4}-\d{2}-\d{2}$/;

const veriKoku = () => path.join(/* turbopackIgnore: true */ process.cwd(), 'data');

function vtYedekle(kaynak: string, hedef: string) {
  fs.rmSync(hedef, { force: true });
  const d = new DatabaseSync(kaynak);
  try {
    d.exec('PRAGMA busy_timeout = 10000;');
    d.prepare('VACUUM INTO ?').run(hedef);
  } finally {
    d.close();
  }
  const k = new DatabaseSync(hedef, { readOnly: true });
  try {
    const s = k.prepare('PRAGMA quick_check').get() as Record<string, unknown> | undefined;
    if (String(Object.values(s ?? {})[0]) !== 'ok') throw new Error(`${path.basename(hedef)} yedeği doğrulanamadı`);
  } finally {
    k.close();
  }
}

/** Klasör altındaki dosyaların göreli yolları. */
function dosyalar(kok: string, alt = ''): string[] {
  const dizin = path.join(/* turbopackIgnore: true */ kok, alt);
  if (!fs.existsSync(dizin)) return [];
  return fs.readdirSync(dizin, { withFileTypes: true }).flatMap((e) => {
    const y = path.join(/* turbopackIgnore: true */ alt, e.name);
    return e.isDirectory() ? dosyalar(kok, y) : e.isFile() ? [y] : [];
  });
}

function ekleriYedekle(kaynak: string, ayna: string, gun: string): number {
  const mevcut = new Set(dosyalar(kaynak));
  let yeni = 0;
  for (const f of mevcut) {
    const hedef = path.join(/* turbopackIgnore: true */ ayna, f);
    if (fs.existsSync(hedef) && fs.statSync(hedef).size === fs.statSync(path.join(/* turbopackIgnore: true */ kaynak, f)).size) continue;
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    fs.copyFileSync(path.join(/* turbopackIgnore: true */ kaynak, f), hedef);
    yeni++;
  }
  const listeDosyasi = `${ayna}-silinenler.json`;
  const eski = jsonOku<Record<string, string>>(listeDosyasi, {});
  const silinen: Record<string, string> = {};
  for (const f of dosyalar(ayna)) {
    if (mevcut.has(f)) continue;
    const ilk = eski[f] ?? gun;
    if (Date.parse(gun) - Date.parse(ilk) >= SAKLA_GUN * 86_400_000) fs.rmSync(path.join(/* turbopackIgnore: true */ ayna, f), { force: true });
    else silinen[f] = ilk;
  }
  if (Object.keys(silinen).length || Object.keys(eski).length) jsonYaz(listeDosyasi, silinen, { onemsiz: true });
  return yeni;
}

export function veriYedekle(gun: string, veri = veriKoku(), hedefKok = process.env.YEDEK_DIZINI || path.join(/* turbopackIgnore: true */ veri, 'yedekler')) {
  if (!GUN_RE.test(gun)) throw new Error('Geçersiz gün');
  const hedef = path.join(/* turbopackIgnore: true */ hedefKok, gun);
  fs.mkdirSync(hedef, { recursive: true });
  const hatalar: string[] = [];
  const dene = (ad: string, is: () => void) => {
    try { is(); } catch (e) { hatalar.push(`${ad}: ${e instanceof Error ? e.message : 'hata'}`); }
  };

  let dosya = 0;
  for (const f of fs.readdirSync(veri)) {
    if (!/\.(json|jsonl|log)$/.test(f)) continue;
    dene(f, () => { fs.copyFileSync(path.join(/* turbopackIgnore: true */ veri, f), path.join(/* turbopackIgnore: true */ hedef, f)); dosya++; });
  }
  const vtler: string[] = [];
  for (const [klasor, ad] of [['posta', 'posta.db'], ['kasa', 'kasa.db']]) {
    const kaynak = path.join(/* turbopackIgnore: true */ veri, klasor, ad);
    if (!fs.existsSync(kaynak)) continue;
    dene(ad, () => { vtYedekle(kaynak, path.join(/* turbopackIgnore: true */ hedef, ad)); vtler.push(ad); });
  }
  let ek = 0;
  dene('ekler', () => { ek = ekleriYedekle(path.join(/* turbopackIgnore: true */ veri, 'posta', 'ekler'), path.join(/* turbopackIgnore: true */ hedefKok, 'ekler'), gun); });

  // Eski günler ancak bugünkü yedek eksiksizse silinir
  const gunler = fs.readdirSync(hedefKok).filter((g) => GUN_RE.test(g)).sort();
  if (!hatalar.length) {
    for (const g of gunler.slice(0, Math.max(0, gunler.length - SAKLA_GUN))) {
      // Silinemeyen eski yedek bugünkünü başarısız saymaz
      try { fs.rmSync(path.join(/* turbopackIgnore: true */ hedefKok, g), { recursive: true, force: true }); } catch (e) { console.error(`[yedek] ${g} silinemedi:`, e); }
    }
  }
  if (hatalar.length) throw new Error(`Yedek eksik — ${hatalar.join('; ')}`);
  return { dosya, vtler, yeniEk: ek, gun: Math.min(gunler.length, SAKLA_GUN), ayriDisk: Boolean(process.env.YEDEK_DIZINI) };
}
