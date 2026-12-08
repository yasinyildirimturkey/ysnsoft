/**
 * Tek iletinin içe alınması (YALNIZCA SUNUCU): ham kaynak (RFC 822 Buffer) → ayrıştır → HTML temizle → ekleri diske yaz → depoya yaz.
 * IMAP döngüsünden bağımsızdır (senkron.ts bunu çağırır; duman testi de doğrudan çağırır).
 * KGLEX `runAccountSync` gövdesinden: Message-ID ile tekilleştirme, mezar taşı denetimi, \Seen → okundu, ek kaydı.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { simpleParser, type AddressObject, type Attachment } from 'mailparser';
import { ekDosyasiniSil, ekYolu, eklerDizini, iletiEkle, kategoriKurallari, kayitliMidler, kendiAlanAdlari, okunduYap, silinmisMidler, vt, type EkYazimi } from '@/lib/posta/depo';
import { cidBasvurulari, cidYalin, htmlMetne, temizHtml } from '@/lib/posta/html';
import { baslikMetaOlustur, kategoriBelirle } from '@/lib/posta/kategori';
import type { PostaKategori } from '@/lib/posta/tipler';

/** Message-ID'yi karşılaştırılabilir tek biçime getirir: "<...>" ve en çok 255 karakter. */
export function midYalin(mid: string | null | undefined): string | null {
  const m = String(mid || '').trim().replace(/\s+/g, '');
  if (!m) return null;
  return (m.startsWith('<') ? m : `<${m.replace(/>$/, '')}>`).slice(0, 255);
}

export function adresler(v?: AddressObject | AddressObject[] | null): string {
  const liste = Array.isArray(v) ? v : v ? [v] : [];
  return [...new Set(liste.flatMap((x) => x.value).flatMap(function duz(a): string[] {
    // Grup adresleri (group) içteki adreslere açılır
    const g = (a as { group?: typeof a[] }).group;
    return g?.length ? g.flatMap(duz) : a.address ? [a.address] : [];
  }))].join(', ');
}

export function onizlemeYap(metin: string): string {
  return metin.replace(/\s+/g, ' ').trim().slice(0, 140);
}

/** Ek içeriğini bizim ürettiğimiz adla diske yazar; dosya adını (UUID) döner. */
export function ekDosyasiYaz(icerik: Buffer): string {
  const ad = crypto.randomUUID();
  const yol = ekYolu(ad);
  if (!yol) throw new Error('Ek yolu üretilemedi.');
  fs.mkdirSync(eklerDizini(), { recursive: true });
  fs.writeFileSync(yol, icerik, { flag: 'wx' });
  return ad;
}

export type IceAlmaSonucu =
  | { durum: 'yeni'; id: number; okundu: boolean; tarih: string; kimden: string; kimdenAdres: string; konu: string; metinBasi: string; kategori: PostaKategori }
  | { durum: 'mevcut' | 'silinmis'; id?: number };

export interface IceAlmaHesabi { id: number; email: string }

/**
 * Ham iletiyi içe alır. `okundu`: sunucudaki \Seen bayrağı; `tarihYedek`: Date başlığı yoksa IMAP INTERNALDATE.
 * Aynı (hesap, Message-ID) kayıtlıysa yalnız okundu eşlemesi yapılır (sunucuda okunmuşsa yerelde de okundu; tersi yapılmaz).
 */
export async function iletiIceAl(hesap: IceAlmaHesabi, kaynak: Buffer, ops: { okundu?: boolean; tarihYedek?: Date | null } = {}): Promise<IceAlmaSonucu> {
  const p = await simpleParser(kaynak, { keepCidLinks: true });
  const messageId = midYalin(p.messageId) ?? `<sha256-${crypto.createHash('sha256').update(kaynak).digest('hex')}@posta.yerel>`;

  const kayitli = kayitliMidler(hesap.id, [messageId]).get(messageId);
  if (kayitli) {
    if (ops.okundu && !kayitli.okundu) okunduYap(kayitli.id);
    return { durum: 'mevcut', id: kayitli.id };
  }
  if (silinmisMidler(hesap.id, [messageId]).has(messageId)) return { durum: 'silinmis' };

  const html = typeof p.html === 'string' && p.html.trim() ? temizHtml(p.html) : null;
  const metin = p.text?.trim() ? p.text : html ? htmlMetne(html) : '';
  const kimden = p.from?.value?.[0];
  const kimdenAdres = (kimden?.address || adresler(p.from) || 'bilinmeyen@yerel').slice(0, 320);
  const yanit = p.replyTo?.value?.[0]?.address || null;
  const refs = Array.isArray(p.references) ? p.references : p.references ? [p.references] : [];
  const tarih = (p.date && !Number.isNaN(p.date.getTime()) ? p.date : ops.tarihYedek || new Date()).toISOString();

  // Ekler: önce diske (UUID adla), sonra tek işlemde satırlar. Satır içi = HTML'de cid: ile başvurulan görsel.
  const cidler = html ? cidBasvurulari(html) : new Set<string>();
  const yazilan: EkYazimi[] = [];
  try {
    for (const a of (p.attachments || []) as Attachment[]) {
      if (!a?.content) continue;
      const cid = a.cid || (a.contentId ? cidYalin(a.contentId) : null);
      const satirIci = Boolean(cid && cidler.has(cidYalin(cid)) && /^image\//i.test(a.contentType || ''));
      yazilan.push({
        ad: (a.filename || (satirIci ? 'gorsel' : 'ek')).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 255) || 'ek',
        tur: (a.contentType || '').slice(0, 150) || null,
        boyut: a.size || a.content.length || 0,
        dosya: ekDosyasiYaz(a.content),
        cid: cid ? cid.slice(0, 255) : null,
        satirIci,
      });
    }
    const meta = baslikMetaOlustur({
      headerLines: p.headerLines,
      ekAdlari: yazilan.filter((e) => !e.satirIci).map((e) => e.ad),
    });
    const katSonuc = kategoriBelirle({
      kimdenAdres,
      kimdenAd: kimden?.name ? kimden.name.slice(0, 200) : null,
      konu: (p.subject || '').slice(0, 1000),
      metin: metin.slice(0, 2000),
      meta,
      kendiAlanAdlari: kendiAlanAdlari(),
      kurallar: kategoriKurallari().map((k) => ({ gonderen: k.gonderen, kategori: k.kategori })),
    });
    const id = iletiEkle({
      hesapId: hesap.id,
      messageId,
      gelen: true,
      kimdenAd: kimden?.name ? kimden.name.slice(0, 200) : null,
      kimdenAdres,
      kime: (adresler(p.to) || hesap.email).slice(0, 4000),
      cc: adresler(p.cc).slice(0, 4000) || null,
      bcc: adresler(p.bcc).slice(0, 4000) || null,
      yanitAdresi: yanit,
      konu: (p.subject || '').slice(0, 1000),
      onizleme: onizlemeYap(metin),
      metin: metin || null,
      html,
      tarih,
      okundu: Boolean(ops.okundu),
      inReplyTo: midYalin(p.inReplyTo),
      referanslar: refs.length ? refs.join(' ').slice(0, 4000) : null,
      kategori: katSonuc.kategori,
      kategoriKaynak: katSonuc.kaynak,
      baslikMeta: Object.keys(meta).length ? JSON.stringify(meta) : null,
    }, yazilan);
    if (id === null) {
      // Başka süreç aynı iletiyi az önce yazdı: bizim ek dosyalarımız artık sahipsiz
      for (const e of yazilan) ekDosyasiniSil(e.dosya);
      const r = vt().prepare('SELECT id FROM iletiler WHERE hesap_id = ? AND message_id = ?').get(hesap.id, messageId);
      return { durum: 'mevcut', id: r ? Number(r.id) : undefined };
    }
    return { durum: 'yeni', id, okundu: Boolean(ops.okundu), tarih, kimden: (kimden?.name || kimdenAdres).slice(0, 80), kimdenAdres, konu: p.subject || '', metinBasi: metin.slice(0, 3000), kategori: katSonuc.kategori };
  } catch (e) {
    for (const ek of yazilan) ekDosyasiniSil(ek.dosya);
    throw e;
  }
}
