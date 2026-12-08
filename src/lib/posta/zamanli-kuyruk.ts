/**
 * Zamanlanmış e-posta kuyruğu (YALNIZCA SUNUCU).
 * Hem zamanlayıcı (scheduler.ts, dakikada bir) hem de GET /api/posta/zamanli çağırır; böylece planlı ileti
 * posta ekranı kapalıyken de saatinde çıkar. Kilit globalThis'te durur: rota ve zamanlayıcı ayrı paketlense de tektir.
 */
import { bekleyenZamanlilar, zamanliDurumYaz, zamanliSahiplen } from '@/lib/posta/depo';
import { postaGonder } from '@/lib/posta/gonder';

const kilit = globalThis as unknown as { __ysnZamanliKuyruk?: boolean };

/** Zamanı gelmiş planlı e-postaları gönderir; gönderilen ileti sayısını döner. */
export async function zamanliKuyruguIsle(): Promise<number> {
  if (kilit.__ysnZamanliKuyruk) return 0;
  kilit.__ysnZamanliKuyruk = true;
  let gonderilen = 0;
  try {
    for (const z of bekleyenZamanlilar()) {
      // Önce sahiplen: aynı kayıt hiçbir koşulda iki kez gönderilmez (çift gönderim, gecikmeden kötüdür)
      if (!zamanliSahiplen(z.id)) continue;
      try {
        await postaGonder({
          hesapId: z.hesapId,
          kime: z.kime,
          cc: z.cc,
          bcc: z.bcc,
          konu: z.konu,
          metin: z.metin,
          tema: z.tema,
          ustEtiket: z.ustEtiket,
          butonMetin: z.butonMetin,
          butonUrl: z.butonUrl,
          imza: z.imza,
          ekler: [],
        });
        gonderilen += 1;
      } catch (e) {
        zamanliDurumYaz(z.id, 'HATA', e instanceof Error ? e.message : 'Gönderilemedi.');
      }
    }
  } finally {
    kilit.__ysnZamanliKuyruk = false;
  }
  return gonderilen;
}
