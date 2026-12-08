/**
 * Hesabın kendi SMTP'siyle gönderim (YALNIZCA SUNUCU). KGLEX `sendMailWithAccountDetayli` kökenli.
 *
 * - From = "gonderenAd <email>"; gövde düz metin + ondan üretilen kaçışlı basit HTML.
 * - Yanıt: In-Reply-To / References yanıtlanan iletiden kurulur; konu ve alıntı metni arayüzden gelir (burada ön ek eklenmez).
 * - İlet + iletEkleri: iletilen iletinin (satır içi olmayan) kayıtlı ekleri de eklenir.
 * - Sınırlar: en çok 20 alıcı (kime+cc+bcc), ekler toplamı 20 MB, adresler doğrulanır, başlıklara satır sonu giremez.
 * - Dışa bağlantı kilidi kapalıysa gönderilmez: 'SIMULATED' olarak Gönderilenler'e yazılır.
 * - Gönderilen ileti en iyi çabayla hesabın \Sent klasörüne APPEND edilir (hata gönderimi bozmaz).
 * - Her gönderim data/mail-log.jsonl'a bir satır yazar (gövde yazılmaz).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import addressparser from 'nodemailer/lib/addressparser';
import MailComposer from 'nodemailer/lib/mail-composer';
import type Mail from 'nodemailer/lib/mailer';
import { gercekBaglanti, hataMetni, imapIstemci, smtpTransport } from '@/lib/posta/baglanti';
import { ekDosyasiniSil, ekYolu, hesapKaydi, iletiEkle, iletiEkleri, iletiKaydi, type EkYazimi, type HesapKaydi } from '@/lib/posta/depo';
import { ekDosyasiYaz, midYalin, onizlemeYap } from '@/lib/posta/ice-al';
import { metniHtmlYap } from '@/lib/posta/html';
import { sablonHtmlUret } from '@/lib/posta/sablonlar';
import { parolaCoz } from '@/lib/posta/sifre';
import type { PostaTasarimTema } from '@/lib/posta/tipler';

const LOG = path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'mail-log.jsonl');
export const AZAMI_ALICI = 20;
export const AZAMI_EK_BAYT = 20 * 1024 * 1024;

const ADRES = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export class GonderimHatasi extends Error {
  durumKodu: number;
  constructor(mesaj: string, durumKodu = 400) {
    super(mesaj);
    this.durumKodu = durumKodu;
  }
}

/** "Ad <a@b>, c@d; e@f" → doğrulanmış adres listesi. Geçersiz adres varsa hata. */
export function adresleriAyristir(girdi: string | null | undefined, alan: string): string[] {
  const ham = String(girdi || '').trim();
  if (!ham) return [];
  // Satır sonları ayırıcı sayılır: başlığa satır sonu (başlık enjeksiyonu) giremez
  const liste = addressparser(ham.replace(/[;\r\n]+/g, ','), { flatten: true });
  const out: string[] = [];
  for (const a of liste) {
    const adres = String(a.address || '').trim();
    if (!adres) continue;
    if (!ADRES.test(adres) || adres.length > 254) throw new GonderimHatasi(`${alan}: geçersiz e-posta adresi "${adres.slice(0, 80)}".`);
    if (!out.some((x) => x.toLowerCase() === adres.toLowerCase())) out.push(adres);
  }
  if (!out.length && ham) throw new GonderimHatasi(`${alan}: geçerli e-posta adresi bulunamadı.`);
  return out;
}

function logYaz(kayit: Record<string, unknown>) {
  try {
    fs.mkdirSync(path.dirname(LOG), { recursive: true });
    fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...kayit })}\n`);
  } catch { /* kayıt yazılamasa da gönderim sonucu döner */ }
}

export interface YuklenenEk { ad: string; tur: string | null; icerik: Buffer }

export interface GonderGirdisi {
  hesapId: number;
  kime: string;
  cc?: string | null;
  bcc?: string | null;
  konu: string;
  metin: string;
  yanitlananId?: number | null;
  tur?: 'yanit' | 'ilet' | null;
  iletEkleri?: boolean;
  tema?: PostaTasarimTema | null;
  ustEtiket?: string | null;
  butonMetin?: string | null;
  butonUrl?: string | null;
  imza?: boolean;
  ekler: YuklenenEk[];
}

/** Gönderilen iletiyi hesabın \Sent klasörüne ekler (en iyi çaba). */
async function gonderilenlereEkle(h: HesapKaydi, ham: Buffer): Promise<void> {
  const ayar = { host: h.imapHost, port: h.imapPort, secure: h.imapSecure, user: h.imapUser, pass: parolaCoz(h.imapPassSifreli) };
  if (!ayar.host || !ayar.user || !ayar.pass) return;
  const c = imapIstemci(ayar);
  try {
    await c.connect();
    const kutular = await c.list();
    const sent = kutular.find((k) => k.specialUse === '\\Sent');
    if (sent) await c.append(sent.path, ham, ['\\Seen'], new Date());
  } catch (e) {
    console.warn(`[posta] hesap #${h.id}: Gönderilenler'e eklenemedi: ${hataMetni(e, 'IMAP', [ayar.pass])}`);
  } finally {
    await c.logout().catch(() => undefined);
  }
}

const tekSatir = (s: string) => s.replace(/[\r\n\t]+/g, ' ').trim();

export async function postaGonder(g: GonderGirdisi): Promise<{ durum: 'SENT' | 'SIMULATED'; iletiId: number }> {
  const h = hesapKaydi(g.hesapId);
  if (!h) throw new GonderimHatasi('Gönderen hesap bulunamadı.', 404);

  const kime = adresleriAyristir(g.kime, 'Kime');
  const cc = adresleriAyristir(g.cc, 'Bilgi (Cc)');
  const bcc = adresleriAyristir(g.bcc, 'Gizli (Bcc)');
  if (!kime.length) throw new GonderimHatasi('En az bir alıcı (Kime) gerekli.');
  if (kime.length + cc.length + bcc.length > AZAMI_ALICI) throw new GonderimHatasi(`En çok ${AZAMI_ALICI} alıcıya gönderilebilir.`);
  const konu = tekSatir(g.konu || '').slice(0, 900);
  const metin = String(g.metin || '').slice(0, 500_000);
  if (!konu && !metin.trim()) throw new GonderimHatasi('Konu ya da metin boş olamaz.');

  // Yanıtlanan / iletilen ileti
  const asil = g.yanitlananId ? iletiKaydi(g.yanitlananId) : null;
  if (g.yanitlananId && !asil) throw new GonderimHatasi('Yanıtlanan ileti bulunamadı.', 404);
  let inReplyTo: string | null = null;
  let references: string | null = null;
  if (asil && g.tur !== 'ilet') {
    inReplyTo = midYalin(asil.messageId);
    references = [asil.referanslar, inReplyTo].filter(Boolean).join(' ').split(/\s+/).slice(-20).join(' ') || null;
  }

  // Ekler: yüklenenler + (iletiyorsa) asıl iletinin kayıtlı ekleri
  const ekler: YuklenenEk[] = g.ekler.map((e) => ({ ad: tekSatir(e.ad || 'ek').replace(/[\\/]/g, '_').slice(0, 200) || 'ek', tur: e.tur, icerik: e.icerik }));
  if (asil && g.tur === 'ilet' && g.iletEkleri) {
    for (const e of iletiEkleri(asil.id)) {
      if (e.satirIci) continue;
      const yol = ekYolu(e.dosya);
      if (!yol || !fs.existsSync(yol)) continue;
      ekler.push({ ad: e.ad, tur: e.tur, icerik: fs.readFileSync(yol) });
    }
  }
  const toplam = ekler.reduce((t, e) => t + e.icerik.length, 0);
  if (toplam > AZAMI_EK_BAYT) throw new GonderimHatasi(`Eklerin toplamı en çok ${AZAMI_EK_BAYT / 1024 / 1024} MB olabilir.`, 413);
  if (ekler.length > 20) throw new GonderimHatasi('En çok 20 ek gönderilebilir.');

  const alan = h.email.split('@')[1] || 'posta.yerel';
  const messageId = `<${crypto.randomUUID()}@${alan}>`;
  const tarih = new Date();
  const tema: PostaTasarimTema =
    g.tema === 'kurumsal' || g.tema === 'koyu' || g.tema === 'minimal' || g.tema === 'yanit' || g.tema === 'duz' ? g.tema : 'duz';
  const html =
    tema === 'duz' && !g.imza
      ? metniHtmlYap(metin)
      : sablonHtmlUret({
          tema,
          konu,
          metin,
          hesapEtiket: h.etiket,
          gonderenAd: h.gonderenAd,
          gonderenEmail: h.email,
          renk: h.renk,
          ustEtiket: g.ustEtiket,
          butonMetin: g.butonMetin,
          butonUrl: g.butonUrl,
          imza: Boolean(g.imza),
          logoUrl: h.logoUrl,
          imzaUnvan: h.imzaUnvan,
          imzaTelefon: h.imzaTelefon,
          imzaWeb: h.imzaWeb,
        });
  const gonderenAd = (h.gonderenAd || '').replace(/["\r\n<>]/g, '').trim();
  const posta: Mail.Options = {
    messageId,
    date: tarih,
    from: gonderenAd ? { name: gonderenAd, address: h.email } : h.email,
    to: kime,
    cc: cc.length ? cc : undefined,
    bcc: bcc.length ? bcc : undefined,
    subject: konu,
    text: metin,
    html,
    inReplyTo: inReplyTo || undefined,
    references: references || undefined,
    attachments: ekler.map((e) => ({ filename: e.ad, content: e.icerik, contentType: e.tur || undefined })),
  };

  const logTemel = { kind: 'posta-merkezi', from: h.email, to: [...kime, ...cc, ...bcc], subject: konu };
  let durum: 'SENT' | 'SIMULATED' = 'SIMULATED';
  if (gercekBaglanti()) {
    const pass = parolaCoz(h.smtpPassSifreli);
    if (!h.smtpHost || !h.smtpUser || !pass) {
      logYaz({ ...logTemel, status: 'NOT_CONFIGURED' });
      throw new GonderimHatasi(h.smtpPassSifreli && !pass ? 'SMTP parolası çözülemedi (POSTA_SIFRE_ANAHTARI yok ya da değişti). Hesabı düzenleyip parolayı yeniden girin.' : 'Bu hesabın SMTP ayarları eksik.', 400);
    }
    const t = smtpTransport({ host: h.smtpHost, port: h.smtpPort, secure: h.smtpSecure, user: h.smtpUser, pass });
    try {
      await t.sendMail(posta);
    } catch (e) {
      const error = hataMetni(e, 'SMTP', [pass]);
      logYaz({ ...logTemel, status: 'FAILED', error });
      throw new GonderimHatasi(`Gönderilemedi: ${error}`, 502);
    } finally {
      t.close();
    }
    durum = 'SENT';
  }
  logYaz({ ...logTemel, status: durum, messageId });

  // Gönderilenler'e yerel kayıt (ekler kendi UUID adlarıyla diske kopyalanır)
  const yazilan: EkYazimi[] = [];
  let iletiId: number | null = null;
  try {
    for (const e of ekler) yazilan.push({ ad: e.ad, tur: e.tur, boyut: e.icerik.length, dosya: ekDosyasiYaz(e.icerik), cid: null, satirIci: false });
    iletiId = iletiEkle({
      hesapId: h.id, messageId, gelen: false, kimdenAd: gonderenAd || null, kimdenAdres: h.email,
      kime: kime.join(', '), cc: cc.join(', ') || null, bcc: bcc.join(', ') || null, yanitAdresi: null,
      konu, onizleme: onizlemeYap(metin), metin, html, tarih: tarih.toISOString(), okundu: true, durum,
      inReplyTo, referanslar: references,
    }, yazilan);
  } catch (e) {
    for (const y of yazilan) ekDosyasiniSil(y.dosya);
    // İleti gitti ama yerel kayıt yazılamadı: kullanıcıya bildirilir, tekrar göndermesin diye durum açıkça söylenir
    throw new GonderimHatasi(`İleti ${durum === 'SENT' ? 'gönderildi' : 'simüle edildi'} ancak Gönderilenler'e kaydedilemedi: ${e instanceof Error ? e.message.slice(0, 200) : 'hata'}`, 500);
  }
  if (iletiId === null) throw new GonderimHatasi('Gönderilenler kaydı oluşturulamadı.', 500);

  if (durum === 'SENT') {
    // \Sent kopyası (Bcc başlığı korunur); yanıtı bekletmez
    const kopya = new MailComposer(posta).compile();
    kopya.keepBcc = true;
    void kopya.build().then((ham) => gonderilenlereEkle(h, ham)).catch(() => undefined);
  }
  return { durum, iletiId };
}
