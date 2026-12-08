/**
 * Posta sunucusu bağlantıları (YALNIZCA SUNUCU): dışa bağlantı kilidi, IMAP istemcisi, hesap SMTP'si, bağlantı testi.
 * KGLEX `imap-sync.ts` (imapClient, verifyImap) ve `mailer.ts` (hesapTransport, verifyAccountSmtp) kökenli.
 *
 * Kilit: gerçek IMAP/SMTP bağlantısı yalnız üretimde (NODE_ENV=production) ya da ALLOW_REAL_OUTBOUND=1 /
 * POSTA_GERCEK_BAGLANTI=1 ile açılır. Kilitliyken senkron ve bağlantı testi açık bir Türkçe ileti döner,
 * gönderim 'SIMULATED' olarak kaydedilir.
 *
 * TLS: ysnsoft'un SMTP'siyle aynı ayar (src/lib/mail-tls.ts): sistem kökleri + parmak iziyle sabitlenmiş Plesk sertifikası;
 * doğrulama kapatılmaz. Düz bağlantıda (IMAP 143 / SMTP 587) STARTTLS ZORUNLUDUR: parola şifresiz hatta gitmez.
 *
 * Hata iletileri: parola hiçbir zaman iletiye girmez (imapflow'un `executedCommand` alanı LOGIN satırını taşıyabilir;
 * kullanılmaz), ayrıca ileti içinde parola geçerse maskelenir.
 */
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';
import { realOutbound } from '@/lib/mailer';
import { smtpTlsOptions } from '@/lib/mail-tls';
import type { SmtpGuvenlik } from '@/lib/posta/tipler';

export const KILIT_MESAJI = 'Yerel ortamda posta sunucularına bağlanılmaz (dışa bağlantı kilidi). Açmak için POSTA_GERCEK_BAGLANTI=1 ya da ALLOW_REAL_OUTBOUND=1 tanımlayın.';

/** Gerçek IMAP/SMTP bağlantısı serbest mi? */
export function gercekBaglanti(): boolean {
  return realOutbound() || process.env.POSTA_GERCEK_BAGLANTI === '1';
}

/** "https://mail.ornek.com:993/" gibi girişleri yalın ana makine adına indirger. */
export function yalinHost(host: string): string {
  return (host || '').trim().replace(/^[a-z]+:\/\//i, '').replace(/[/:].*$/, '');
}

export interface ImapAyari { host: string; port: number; secure: boolean; user: string; pass: string }
export interface SmtpAyari { host: string; port: number; secure: SmtpGuvenlik; user: string; pass: string }

export function imapIstemci(a: ImapAyari): ImapFlow {
  return new ImapFlow({
    host: yalinHost(a.host),
    port: Number(a.port) || 993,
    secure: a.secure !== false,
    doSTARTTLS: a.secure === false ? true : undefined,
    auth: { user: a.user, pass: a.pass },
    logger: false,
    disableAutoIdle: true,
    tls: smtpTlsOptions(),
    connectionTimeout: 20_000,
    greetingTimeout: 15_000,
    socketTimeout: 90_000,
  });
}

export function smtpTransport(a: SmtpAyari) {
  const port = Number(a.port) || 587;
  // ssl = doğrudan TLS (465); starttls = düz başlar, TLS'e yükselir (587); auto = porttan çıkarılır
  const secure = a.secure === 'ssl' ? true : a.secure === 'starttls' ? false : port === 465;
  return nodemailer.createTransport({
    host: yalinHost(a.host),
    port,
    secure,
    requireTLS: !secure, // STARTTLS zorunlu: parola düz metin gitmesin
    auth: { user: a.user, pass: a.pass },
    tls: smtpTlsOptions(),
    connectionTimeout: 12_000,
    greetingTimeout: 12_000,
    socketTimeout: 30_000,
  });
}

/** Hata nesnesinden kullanıcıya gösterilecek, parola içermeyen Türkçe kısa ileti. */
export function hataMetni(e: unknown, tur: 'IMAP' | 'SMTP', gizli: string[] = []): string {
  const h = (e ?? {}) as { authenticationFailed?: boolean; tlsFailed?: boolean; code?: string; responseCode?: number; responseText?: string; message?: string };
  const raw = `${h.responseText || ''} ${h.message || ''}`;
  let m: string;
  if (/Application-specific password required|WebLoginRequired/i.test(raw)) {
    m = `${tur}: Google normal şifreyi reddetti. Google hesabında 2 Adımlı Doğrulamayı açıp 16 haneli "Uygulama Parolası" oluşturarak girin.`;
  } else if (/IMAP access is disabled|not enabled for IMAP/i.test(raw)) {
    m = `${tur}: Bu Gmail/Workspace hesabında IMAP erişimi kapalı. Gmail Ayarlar → Yönlendirme ve POP/IMAP bölümünden IMAP’i açın.`;
  } else if (h.authenticationFailed || h.code === 'EAUTH' || h.responseCode === 535) {
    m = `${tur} kimlik doğrulaması başarısız (kullanıcı adı ya da parola hatalı; Gmail/Workspace için normal şifre değil 16 haneli Uygulama Parolası gerekir).`;
  } else if (h.tlsFailed || h.code === 'ETLS' || /certificate|self[- ]signed|TLS/i.test(h.message || '')) m = `${tur} TLS/sertifika hatası: ${(h.message || '').slice(0, 200)}`;
  else if (h.code === 'ENOTFOUND' || h.code === 'EAI_AGAIN') m = `${tur} sunucusu bulunamadı (ana makine adını kontrol edin).`;
  else if (h.code === 'ECONNREFUSED') m = `${tur} sunucusu bağlantıyı reddetti (port ya da güvenlik ayarını kontrol edin).`;
  else if (h.code === 'ETIMEDOUT' || h.code === 'CONNECT_TIMEOUT' || h.code === 'ESOCKET' && /timeout/i.test(h.message || '')) m = `${tur} sunucusuna bağlanırken zaman aşımı.`;
  else m = `${tur} hatası: ${h.responseText || h.message || 'bilinmeyen hata'}`;
  for (const g of gizli) if (g && g.length >= 3) m = m.split(g).join('***');
  return m.slice(0, 500);
}

/** Hesap ekleme/düzenleme "Bağlantı testi" — IMAP oturumu + INBOX açılır. Kilit kontrolü çağırandadır. */
export async function imapDogrula(a: ImapAyari): Promise<void> {
  const c = imapIstemci(a);
  try {
    await c.connect();
    const lock = await c.getMailboxLock('INBOX', { readOnly: true });
    lock.release();
  } finally {
    await c.logout().catch(() => undefined);
  }
}

/** SMTP kimliğini doğrular (ileti göndermez). */
export async function smtpDogrula(a: SmtpAyari): Promise<void> {
  const t = smtpTransport(a);
  try { await t.verify(); } finally { t.close(); }
}
