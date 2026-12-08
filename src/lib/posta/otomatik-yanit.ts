/**
 * Hesap bazlı Otomatik Yanıt & Mesai Dışı / Tatil Modu (YALNIZCA SUNUCU).
 * - Ayarlar: data/posta-otomatik-yanit.json
 * - Döngü koruması: aynı (hesapId + gönderen) için 24 saatte en fazla 1 yanıt; noreply/bülten/kendi adreslerimiz hariç.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { OtomatikYanitAyari } from '@/lib/posta/tipler';
import { postaGonder } from '@/lib/posta/gonder';
import { hesapKaydi, hesapKayitlari } from '@/lib/posta/depo';

const DATA = path.join(/* turbopackIgnore: true */ process.cwd(), 'data');
const FILE = path.join(DATA, 'posta-otomatik-yanit.json');
const LOG_FILE = path.join(DATA, 'posta-otomatik-yanit-log.json');

const YANIT_YASAK_RE =
  /(?:no[-_.]?reply|noreply|donotreply|mailer-daemon|postmaster|bounce|newsletter|notifications?|alerts?|updates?|automated|robot|daemon|calendar-notification|accounts\.google)/i;

function okuHarita(): Record<string, OtomatikYanitAyari> {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, OtomatikYanitAyari>) : {};
  } catch {
    return {};
  }
}

function yazJson(file: string, val: unknown) {
  fs.mkdirSync(DATA, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(val, null, 2));
  fs.renameSync(tmp, file);
}

export function otomatikYanitListesi(): OtomatikYanitAyari[] {
  return Object.values(okuHarita());
}

export function otomatikYanitKaydet(g: Partial<OtomatikYanitAyari> & { hesapId: number }): OtomatikYanitAyari {
  const harita = okuHarita();
  const tarihTemiz = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ? v.trim() : null);
  const kayit: OtomatikYanitAyari = {
    hesapId: Number(g.hesapId),
    aktif: Boolean(g.aktif),
    konu: typeof g.konu === 'string' && g.konu.trim() ? g.konu.trim().slice(0, 200) : 'Talebiniz bize ulaştı',
    metin:
      typeof g.metin === 'string' && g.metin.trim()
        ? g.metin.trim().slice(0, 4000)
        : 'Merhaba,\n\nMesajınız bize ulaştı. Ekibimiz en kısa sürede inceleyip size dönüş yapacaktır.\n\nİyi çalışmalar dileriz.',
    baslangicTarihi: tarihTemiz(g.baslangicTarihi),
    bitisTarihi: tarihTemiz(g.bitisTarihi),
  };
  harita[String(kayit.hesapId)] = kayit;
  yazJson(FILE, harita);
  return kayit;
}

function logOku(): Record<string, number> {
  try {
    const raw = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
    return raw && typeof raw === 'object' ? (raw as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Yeni gelen bir ileti için hesapta aktif otomatik yanıt varsa (ve 24s kuralı uygunsa) yanıt gönderir. */
export async function otomatikYanitDene(
  hesapId: number,
  ileti: { id: number; kimdenAdres: string; konu: string; kategori?: string | null },
): Promise<boolean> {
  try {
    const ayar = okuHarita()[String(hesapId)];
    if (!ayar || !ayar.aktif) return false;

    const bugun = new Date().toISOString().slice(0, 10);
    if (ayar.baslangicTarihi && bugun < ayar.baslangicTarihi) return false;
    if (ayar.bitisTarihi && bugun > ayar.bitisTarihi) return false;

    const gonderen = (ileti.kimdenAdres || '').trim().toLowerCase();
    if (!gonderen || !gonderen.includes('@') || YANIT_YASAK_RE.test(gonderen)) return false;
    if (ileti.kategori && ['TANITIM', 'SOSYAL', 'GEREKSIZ'].includes(ileti.kategori)) return false;

    // Kendi hesaplarımızdan biriyse asla otomatik yanıt atma (döngü koruması)
    const kendi = new Set(hesapKayitlari(false).map((h) => h.email.toLowerCase()));
    if (kendi.has(gonderen)) return false;

    const hesap = hesapKaydi(hesapId);
    if (!hesap || !hesap.aktif) return false;

    const log = logOku();
    const anahtar = `${hesapId}:${gonderen}`;
    const simdi = Date.now();
    if (log[anahtar] && simdi - log[anahtar] < 24 * 3_600_000) return false;

    // Önce kaydet (çift tetiklenmeye karşı)
    const temizLog: Record<string, number> = {};
    for (const [k, ts] of Object.entries(log)) {
      if (simdi - ts < 7 * 86_400_000) temizLog[k] = ts;
    }
    temizLog[anahtar] = simdi;
    yazJson(LOG_FILE, temizLog);

    await postaGonder({
      hesapId,
      kime: gonderen,
      konu: ayar.konu || `Re: ${ileti.konu || 'Mesajınız'}`,
      metin: ayar.metin,
      yanitlananId: ileti.id,
      tur: 'yanit',
      tema: 'yanit',
      imza: true,
      ekler: [],
    });
    return true;
  } catch {
    return false;
  }
}
