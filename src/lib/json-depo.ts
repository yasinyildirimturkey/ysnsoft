/**
 * data/ altındaki JSON dosyaları için ortak okuma/yazma.
 *
 * Eskiden okunamayan (yarım yazılmış, bozulmuş) dosya "boş" sayılıyor ve sonraki kayıtta üzerine yazılıyordu: bütün
 * kayıtlar sessizce kayboluyordu. Artık:
 * - Her yazmadan sonra aynı içerik <dosya>.yedek olarak da tutulur; ana dosya okunamazsa yedek kullanılır.
 * - Okunamayan dosyanın üzerine yazılmadan önce kopyası <dosya>.bozuk-<zaman> olarak saklanır.
 * - Yedek de yoksa yazma REDDEDİLİR (hata fırlatılır): elle bakılana kadar eski içeriğe dokunulmaz.
 */
import fs from 'node:fs';
import path from 'node:path';

type Okuma = { durum: 'yok' } | { durum: 'tamam'; deger: unknown } | { durum: 'bozuk'; neden: string };

function oku(dosya: string): Okuma {
  let metin: string;
  try {
    metin = fs.readFileSync(/* turbopackIgnore: true */ dosya, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return { durum: 'yok' };
    return { durum: 'bozuk', neden: e instanceof Error ? e.message : 'okunamadı' };
  }
  try {
    // Elle düzenlenen dosyalarda (Not Defteri) baştaki BOM hata sayılmaz
    return { durum: 'tamam', deger: JSON.parse(metin.replace(/^\uFEFF/, '')) };
  } catch (e) {
    return { durum: 'bozuk', neden: e instanceof Error ? e.message : 'çözülemedi' };
  }
}

const uyarilan = new Set<string>();

/** Dosya yoksa `varsayilan`ın kopyası; dosya bozuksa son yedek, o da yoksa `varsayilan`ın kopyası. */
export function jsonOku<T>(dosya: string, varsayilan: T): T {
  const r = oku(dosya);
  if (r.durum === 'tamam') return r.deger as T;
  if (r.durum === 'bozuk') {
    const yedek = oku(`${dosya}.yedek`);
    if (!uyarilan.has(dosya)) {
      uyarilan.add(dosya);
      console.error(`[veri] ${path.basename(dosya)} okunamadı (${r.neden}); ${yedek.durum === 'tamam' ? 'son yedek kullanılıyor' : 'YEDEK YOK, yeni kayıt kabul edilmeyecek'}.`);
    }
    if (yedek.durum === 'tamam') return yedek.deger as T;
  }
  return structuredClone(varsayilan);
}

function guvenliYaz(dosya: string, metin: string) {
  const tmp = `${dosya}.${process.pid}.tmp`;
  const fd = fs.openSync(/* turbopackIgnore: true */ tmp, 'w');
  try {
    fs.writeFileSync(fd, metin, 'utf8');
    fs.fsyncSync(fd); // elektrik kesintisinde yarım dosya kalmasın
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, dosya);
}

/**
 * Atomik yazar. Mevcut dosya bozuk ve yedeği de yoksa hata fırlatır.
 * `onemsiz`: yeniden üretilebilen veriler (bildirim listesi gibi); bozuk dosya kenara alınıp baştan başlanır.
 */
export function jsonYaz(dosya: string, deger: unknown, secenek: { bosluk?: number; onemsiz?: boolean } = {}): void {
  fs.mkdirSync(path.dirname(dosya), { recursive: true });
  if (oku(dosya).durum === 'bozuk') {
    fs.copyFileSync(/* turbopackIgnore: true */ dosya, `${dosya}.bozuk-${new Date().toISOString().replace(/[:.]/g, '-')}`);
    if (!secenek.onemsiz && oku(`${dosya}.yedek`).durum !== 'tamam') {
      throw new Error(`${path.basename(dosya)} bozuk ve yedeği yok: üzerine yazılmadı.`);
    }
  }
  const metin = JSON.stringify(deger, null, secenek.bosluk ?? 1);
  guvenliYaz(dosya, metin);
  uyarilan.delete(dosya);
  try { guvenliYaz(`${dosya}.yedek`, metin); } catch (e) { console.error(`[veri] ${path.basename(dosya)} yedeği yazılamadı:`, e); }
}
