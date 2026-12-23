/**
 * IMAP senkronu (YALNIZCA SUNUCU). KGLEX `runAccountSync` yolu:
 * - Yalnız INBOX; pencere son 30 gün, en çok en yeni 300 ileti (ilk senkronda da sonrakilerde de).
 * - Önce yalnız zarf + bayrak çekilir; kayıtlı Message-ID'ler okundu eşlemesiyle geçilir, kaynak YALNIZ bilinmeyen
 *   iletiler için indirilir. Mezar taşlı (kalıcı silinmiş) iletiler indirilmez.
 * - Hesap başına tek eşzamanlı senkron (süreç içi söz haritası); süreçler arası çift kayıt depodaki tekil dizinle önlenir.
 * - Senkron kutuyu salt okunur açar. Sunucuya yazılanlar: panelde KALICI silinen iletinin sunucudan da kaldırılması
 *   (sunucudanSilBekleyenler; çöpe atma/arşiv yerelde kalır),
 *   okundu/okunmadı değişiminde \Seen (en iyi çaba) ve gönderilen iletinin \Sent klasörüne APPEND'i (gonder.ts).
 * - Hesap başına sonSenkron / sonHata (500 karakter, parola içermez).
 */
import { gercekBaglanti, hataMetni, imapIstemci, KILIT_MESAJI, type ImapAyari } from '@/lib/posta/baglanti';
import { yeniPostaBildir, type YeniIletiOzeti } from '@/lib/posta/bildirim';
import { otomatikYanitDene } from '@/lib/posta/otomatik-yanit';
import { hesapKaydi, hesapKayitlari, kayitliMidler, okunduYap, senkronSonucuYaz, silinmisMidler, sunucuSilmeBekleyenler, sunucuSilmeTamam, type HesapKaydi } from '@/lib/posta/depo';
import { iletiIceAl, midYalin } from '@/lib/posta/ice-al';
import { parolaCoz } from '@/lib/posta/sifre';

const PENCERE_GUN = 30;
const AZAMI_ILETI = 300;
const BILDIRIM_SAAT = 6;

export interface HesapSenkronSonucu { hesapId: number; alinan: number; error?: string }

const suren = new Map<number, Promise<HesapSenkronSonucu>>();

function imapAyari(h: HesapKaydi): ImapAyari {
  return { host: h.imapHost, port: h.imapPort, secure: h.imapSecure, user: h.imapUser, pass: parolaCoz(h.imapPassSifreli) };
}

async function calistir(h: HesapKaydi): Promise<HesapSenkronSonucu> {
  const ayar = imapAyari(h);
  if (!ayar.host || !ayar.user || !ayar.pass) {
    const error = h.imapPassSifreli && !ayar.pass
      ? 'IMAP parolası çözülemedi (POSTA_SIFRE_ANAHTARI yok ya da değişti). Hesabı düzenleyip parolayı yeniden girin.'
      : 'IMAP için sunucu, kullanıcı ve parola gerekli.';
    senkronSonucuYaz(h.id, error);
    return { hesapId: h.id, alinan: 0, error };
  }
  const c = imapIstemci(ayar);
  let alinan = 0;
  const yeniler: YeniIletiOzeti[] = [];
  try {
    await c.connect();
    const lock = await c.getMailboxLock('INBOX', { readOnly: true });
    try {
      const since = new Date(Date.now() - PENCERE_GUN * 86_400_000);
      const bulunan = await c.search({ since }, { uid: true });
      const uidler = (bulunan || []).slice(-AZAMI_ILETI);
      if (uidler.length) {
        const ozetler: { uid: number; mid: string | null; okundu: boolean }[] = [];
        for await (const m of c.fetch(uidler, { uid: true, envelope: true, flags: true }, { uid: true })) {
          ozetler.push({ uid: m.uid, mid: midYalin(m.envelope?.messageId), okundu: Boolean(m.flags?.has('\\Seen')) });
        }
        const midler = ozetler.map((o) => o.mid).filter((x): x is string => Boolean(x));
        const kayitli = kayitliMidler(h.id, midler);
        const silinmis = silinmisMidler(h.id, midler);
        const yeniUid: number[] = [];
        for (const o of ozetler) {
          const k = o.mid ? kayitli.get(o.mid) : undefined;
          if (k) { if (o.okundu && !k.okundu) okunduYap(k.id); continue; }
          if (o.mid && silinmis.has(o.mid)) continue;
          yeniUid.push(o.uid);
        }
        if (yeniUid.length) {
          // Kaynaklar önce toplanır: fetch akışı sürerken başka IMAP komutu verilmez
          const kaynaklar: { kaynak: Buffer; okundu: boolean; tarih: Date | null }[] = [];
          for await (const m of c.fetch(yeniUid, { uid: true, source: true, flags: true, internalDate: true }, { uid: true })) {
            if (m.source) kaynaklar.push({ kaynak: m.source, okundu: Boolean(m.flags?.has('\\Seen')), tarih: m.internalDate ? new Date(m.internalDate) : null });
          }
          const sinir = Date.now() - BILDIRIM_SAAT * 3_600_000;
          const otoYanitAdaylari: Array<{ id: number; kimdenAdres: string; konu: string; kategori: string }> = [];
          for (const k of kaynaklar) {
            try {
              const r = await iletiIceAl({ id: h.id, email: h.email }, k.kaynak, { okundu: k.okundu, tarihYedek: k.tarih });
              if (r.durum !== 'yeni') continue;
              alinan += 1;
              if (!r.okundu && Date.parse(r.tarih) > sinir) {
                yeniler.push({ kimden: r.kimden, konu: r.konu, govde: r.metinBasi, kategori: r.kategori });
                otoYanitAdaylari.push({ id: r.id, kimdenAdres: r.kimdenAdres, konu: r.konu, kategori: r.kategori });
              }
            } catch (e) {
              console.warn(`[posta] hesap #${h.id}: bir ileti içe alınamadı: ${e instanceof Error ? e.message.slice(0, 200) : 'hata'}`);
            }
          }
          for (const a of otoYanitAdaylari) {
            void otomatikYanitDene(h.id, a);
          }
        }
      }
    } finally {
      lock.release();
    }
    senkronSonucuYaz(h.id, null);
  } catch (e) {
    const error = hataMetni(e, 'IMAP', [ayar.pass]);
    senkronSonucuYaz(h.id, error);
    return { hesapId: h.id, alinan, error };
  } finally {
    await c.logout().catch(() => undefined);
  }
  // Kalıcı silinip sunucudan henüz kaldırılamamış iletiler (ör. o an bağlantı yoktu) burada yeniden denenir
  await sunucudanSilBekleyenler(h.id);
  if (yeniler.length) await yeniPostaBildir(h.id, yeniler);
  return { hesapId: h.id, alinan };
}

/** Tek hesabı senkronlar. Kilitliyse ya da hesap yoksa hata iletisiyle döner (fırlatmaz). */
export function hesapSenkron(hesapId: number): Promise<HesapSenkronSonucu> {
  if (!gercekBaglanti()) return Promise.resolve({ hesapId, alinan: 0, error: KILIT_MESAJI });
  const devam = suren.get(hesapId);
  if (devam) return devam;
  const h = hesapKaydi(hesapId);
  if (!h) return Promise.resolve({ hesapId, alinan: 0, error: 'Hesap bulunamadı.' });
  const is = calistir(h)
    .catch((e) => ({ hesapId, alinan: 0, error: hataMetni(e, 'IMAP') }))
    .finally(() => suren.delete(hesapId));
  suren.set(hesapId, is);
  return is;
}

/** Bütün aktif hesapları sırayla senkronlar. */
export async function tumunuSenkronla(): Promise<HesapSenkronSonucu[]> {
  const sonuc: HesapSenkronSonucu[] = [];
  for (const h of hesapKayitlari(true)) sonuc.push(await hesapSenkron(h.id));
  return sonuc;
}

/**
 * Okundu/okunmadı değişimini sunucuya \Seen olarak yazar (en iyi çaba; hata yutulur).
 * İleti, UID yerine Message-ID başlığıyla aranır: UIDVALIDITY değişse de yanlış iletiye dokunulmaz.
 */
export async function seenYaz(hesapId: number, midler: string[], okundu: boolean): Promise<void> {
  if (!gercekBaglanti() || !midler.length) return;
  const h = hesapKaydi(hesapId);
  if (!h) return;
  const ayar = imapAyari(h);
  if (!ayar.host || !ayar.user || !ayar.pass) return;
  const c = imapIstemci(ayar);
  try {
    await c.connect();
    const lock = await c.getMailboxLock('INBOX');
    try {
      for (const mid of midler.slice(0, 100)) {
        if (mid.startsWith('<sha256-')) continue; // Message-ID'siz iletiye bizim verdiğimiz kimlik: sunucuda aranamaz
        const uidler = await c.search({ header: { 'message-id': mid } }, { uid: true });
        if (!uidler || !uidler.length) continue;
        if (okundu) await c.messageFlagsAdd(uidler, ['\\Seen'], { uid: true });
        else await c.messageFlagsRemove(uidler, ['\\Seen'], { uid: true });
      }
    } finally {
      lock.release();
    }
  } catch (e) {
    console.warn(`[posta] hesap #${hesapId}: \\Seen yazılamadı: ${hataMetni(e, 'IMAP', [ayar.pass])}`);
  } finally {
    await c.logout().catch(() => undefined);
  }
}

/**
 * Kalıcı silinen iletilerin sunucudaki (INBOX) kopyasını da kaldırır; kuyruk depodaki `silinenler.sunucu_bekliyor`dur.
 * - Hesabın Çöp klasörü varsa ileti oraya TAŞINIR (Gmail'de gerçek silme budur: Gmail 30 gün sonra kendisi yok eder;
 *   Gmail'de \Deleted + EXPUNGE iletiyi yalnız arşive atar). Çöp klasörü yoksa ileti sunucudan doğrudan silinir.
 * - İleti UID yerine Message-ID başlığıyla aranır: yanlış iletiye dokunulmaz. Sunucuda bulunamayan ileti tamamlanmış sayılır.
 * - Bağlantı/komut hatasında kayıt kuyrukta kalır; sonraki senkron (5 dk) yeniden dener. Hata fırlatmaz.
 */
export async function sunucudanSilBekleyenler(hesapId: number): Promise<number> {
  if (!gercekBaglanti()) return 0;
  const midler = sunucuSilmeBekleyenler(hesapId).get(hesapId) ?? [];
  if (!midler.length) return 0;
  const h = hesapKaydi(hesapId);
  if (!h) return 0;
  const ayar = imapAyari(h);
  if (!ayar.host || !ayar.user || !ayar.pass) return 0;
  const c = imapIstemci(ayar);
  const biten: string[] = [];
  try {
    await c.connect();
    const kutular = await c.list();
    const cop = kutular.find((k) => k.specialUse === '\\Trash' && k.path.toUpperCase() !== 'INBOX');
    const lock = await c.getMailboxLock('INBOX');
    try {
      for (const mid of midler) {
        const uidler = await c.search({ header: { 'message-id': mid } }, { uid: true });
        if (uidler && uidler.length) {
          const tamam = cop
            ? await c.messageMove(uidler, cop.path, { uid: true })
            : await c.messageDelete(uidler, { uid: true });
          if (!tamam) continue; // sunucu reddetti: kuyrukta kalsın
        }
        biten.push(mid);
      }
    } finally {
      lock.release();
    }
  } catch (e) {
    console.warn(`[posta] hesap #${hesapId}: sunucudan silinemedi (yeniden denenecek): ${hataMetni(e, 'IMAP', [ayar.pass])}`);
  } finally {
    await c.logout().catch(() => undefined);
    sunucuSilmeTamam(hesapId, biten);
  }
  return biten.length;
}
