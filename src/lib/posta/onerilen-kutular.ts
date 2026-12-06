/**
 * POSTA MERKEZİ — hızlı ekleme için önerilen kutular (YALNIZCA SUNUCU).
 *
 * Bizim Plesk sunucumuzdaki (MailEnable) kendi sitelerimizin ortak/rol kutuları ve sahibin kendi kutuları.
 * Başka işletmelere ya da başka kişilere (örn. KGLEX'te kenan/alper/osman) ait kutular BİLEREK listede yok.
 * Bu liste yalnız "tek tıkla ekle, parolayı bir kez gir" kolaylığı içindir; GİZLİ DEĞİLDİR (yalnız adresler) ve
 * hiçbir parola tutmaz. Kutular sunucuda değişirse bu dosya elle güncellenir (canlı Plesk listesine bakmak için:
 * `C:\Program Files (x86)\Plesk\bin\mail.exe -l`). Hepsi Plesk/MailEnable: mail.<alan>, IMAP 993 SSL, SMTP 465 SSL.
 */
import type { HesapGirdisi, OnerilenKutu } from './tipler';

interface SiteTanim {
  alan: string;
  ad: string;
  /** Eklenecek kutuların yerel adları */
  kutular: string[];
}

const SITELER: SiteTanim[] = [
  { alan: 'ysnsoft.com', ad: 'YSNSOFT', kutular: ['info', 'destek', 'noreply', 'yasin'] },
  { alan: 'haritaplan.com', ad: 'HaritaPlan', kutular: ['info', 'destek', 'noreply', 'sosyal', 'yasin'] },
  { alan: 'dmyacht.com', ad: 'DM Yacht', kutular: ['info', 'destek', 'noreply', 'yasin'] },
  { alan: 'kglex.com', ad: 'KGLEX', kutular: ['info', 'talep', 'destek', 'sosyal', 'noreply', 'davet', 'demo', 'yasin', 'deniz'] },
];

/** Önerilen kutuların düz listesi (eklendi bayrağı rotada doldurulur). */
export const ONERILEN_KUTULAR: Array<Omit<OnerilenKutu, 'eklendi'>> = SITELER.flatMap((s) =>
  s.kutular.map((k) => ({ email: `${k}@${s.alan}`, etiket: `${s.ad} — ${k}`, gonderenAd: s.ad })),
);

/** Bir önerilen kutudan hesap taslağı (parolasız). Bilinmeyen e-posta için null. */
export function onerilenTaslak(email: string): Omit<HesapGirdisi, 'imapPass' | 'smtpPass'> | null {
  const k = ONERILEN_KUTULAR.find((x) => x.email.toLowerCase() === email.toLowerCase());
  if (!k) return null;
  const alan = email.split('@')[1] || '';
  const host = `mail.${alan}`;
  return {
    etiket: k.etiket,
    email: k.email,
    gonderenAd: k.gonderenAd,
    imapHost: host,
    imapPort: 993,
    imapSecure: true,
    imapUser: k.email,
    smtpHost: host,
    smtpPort: 465,
    smtpSecure: 'ssl',
    smtpUser: k.email,
    aktif: true,
  };
}
