import type { NextRequest } from 'next/server';
import { getAdminSession, requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import { aiAnalizKaydet, analizBekleyenIletiler, brifingIletileri, hesapKaydi, iletiKaydi, type IletiKaydi } from '@/lib/posta/depo';
import type { IletiAiAnaliz } from '@/lib/posta/tipler';
import { rateLimit } from '@/lib/rate-limit';

const MODELS = ['glm-4.7-flash', 'glm-4.5-flash'] as const;

async function glmCagir(system: string, user: string): Promise<string> {
  const apiKey = process.env.GLM_API_KEY?.trim();
  if (!apiKey) throw new Error('Yapay zekâ servisi (GLM_API_KEY) yapılandırılmamış.');
  const baseUrl = process.env.GLM_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4';
  const ilk = process.env.GLM_CHAT_MODEL || MODELS[0];
  const sirali = [ilk, ...MODELS.filter((m) => m !== ilk)];

  let sonHata = 'Yapay zekâ yanıt vermedi.';
  for (const model of sirali) {
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          temperature: 0.35,
          max_tokens: 900,
          stream: false,
          ...(model.includes('flash') ? { thinking: { type: 'disabled' } } : {}),
        }),
        signal: AbortSignal.timeout(35_000),
      });
      if (!res.ok) {
        sonHata = `Yapay zekâ servisi HTTP ${res.status} döndü.`;
        continue;
      }
      const veri = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const icerik = veri?.choices?.[0]?.message?.content?.trim();
      if (icerik) return icerik;
    } catch (e) {
      sonHata = e instanceof Error ? e.message : 'Bağlantı zaman aşımı.';
    }
  }
  throw new Error(sonHata);
}

/** Tek bir e-postayı AI ile analiz eder: yanıt gerekli mi, öncelik, ton, dil, özet, hazır çok dilli taslak ve görevler. */
async function iletiyiAkilliAnalizEt(ileti: IletiKaydi): Promise<IletiAiAnaliz> {
  const hesap = hesapKaydi(ileti.hesapId);
  const kaynak = `Alan hesap: ${hesap?.etiket || 'YSNSOFT'} (${hesap?.email || ''})
Gönderen: ${ileti.kimdenAd ? `${ileti.kimdenAd} <${ileti.kimdenAdres}>` : ileti.kimdenAdres}
Konu: ${ileti.konu}
Tarih: ${ileti.tarih}
İçerik:
${(ileti.metin || ileti.onizleme || '').slice(0, 3800)}`;

  const system = `Sen akıllı bir kurumsal e-posta asistanısın. Verilen e-postayı analiz edip YALNIZCA geçerli bir JSON nesnesi döndür (başka metin, açıklama veya markdown kod bloğu ekleme).
JSON şeması:
{
  "yanitGerekli": true | false,
  "oncelik": "ACIL" | "YUKSEK" | "NORMAL" | "DUSUK",
  "tonEtiket": "FIRSAT" | "HASSAS" | "BILGI" | "NORMAL",
  "dil": "TR" | "EN" | "DE" | "RU" | "AR" | "DIGER",
  "ozet": "En fazla 2 cümlelik net Türkçe özet",
  "otoTaslak": "yanitGerekli true ise gönderilmeye hazır profesyonel yanıt gövdesi (E-posta hangi dildeyse O DİLDE yaz; imza/konu/markdown ekleme). yanitGerekli false ise null",
  "gorevler": [
    { "baslik": "Kısa ve net Türkçe yapılacak iş", "sonTarih": "varsa YYYY-MM-DD yoksa null", "oncelik": "YUKSEK" | "NORMAL" }
  ]
}
Kurallar:
- Soru, teklif talebi, randevu, onay veya acil istek varsa yanitGerekli=true yap ve akıcı bir otoTaslak hazırla.
- Salt bilgilendirme, makbuz, otomatik bildirim veya bültense yanitGerekli=false ve otoTaslak=null yap.
- Satış/teklif/iş fırsatı varsa tonEtiket="FIRSAT", şikayet/memnuniyetsizlik/gecikme varsa tonEtiket="HASSAS" yap.
- Gerçek bir yapılacak iş yoksa gorevler=[] bırak (en fazla 3 görev).`;

  const ham = await glmCagir(system, kaynak);
  const temiz = ham.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const bas = temiz.indexOf('{');
  const son = temiz.lastIndexOf('}');
  const jsonMetin = bas >= 0 && son > bas ? temiz.slice(bas, son + 1) : temiz;

  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(jsonMetin) as Record<string, unknown>;
  } catch {
    parsed = { yanitGerekli: false, oncelik: 'NORMAL', tonEtiket: 'NORMAL', dil: 'TR', ozet: ham.slice(0, 240), otoTaslak: null, gorevler: [] };
  }

  const oncelik =
    parsed.oncelik === 'ACIL' || parsed.oncelik === 'YUKSEK' || parsed.oncelik === 'DUSUK' ? parsed.oncelik : 'NORMAL';
  const tonEtiket =
    parsed.tonEtiket === 'FIRSAT' || parsed.tonEtiket === 'HASSAS' || parsed.tonEtiket === 'BILGI' ? parsed.tonEtiket : 'NORMAL';
  const dil = typeof parsed.dil === 'string' ? parsed.dil.toUpperCase().slice(0, 8) : 'TR';
  const yanitGerekli = Boolean(parsed.yanitGerekli);
  const ozet = typeof parsed.ozet === 'string' && parsed.ozet.trim() ? parsed.ozet.trim().slice(0, 600) : ileti.onizleme;
  const otoTaslak =
    yanitGerekli && typeof parsed.otoTaslak === 'string' && parsed.otoTaslak.trim()
      ? parsed.otoTaslak.trim().slice(0, 3000)
      : null;
  const gorevler = Array.isArray(parsed.gorevler)
    ? parsed.gorevler
        .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object' && typeof (g as Record<string, unknown>).baslik === 'string'))
        .slice(0, 3)
        .map((g) => ({
          baslik: String(g.baslik).trim().slice(0, 200),
          sonTarih: typeof g.sonTarih === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g.sonTarih.trim()) ? g.sonTarih.trim() : null,
          oncelik: (g.oncelik === 'YUKSEK' ? 'YUKSEK' : 'NORMAL') as 'YUKSEK' | 'NORMAL',
        }))
        .filter((g) => g.baslik.length > 0)
    : [];

  const analiz: IletiAiAnaliz = {
    yanitGerekli,
    oncelik,
    tonEtiket,
    dil,
    ozet,
    otoTaslak,
    gorevler,
    olusturma: new Date().toISOString(),
  };
  aiAnalizKaydet(ileti.id, analiz);
  return analiz;
}

/**
 * POST /api/posta/ai
 * - { islem: 'ozetle', iletiId }
 * - { islem: 'yanitla', iletiId, ton: 'resmi' | 'samimi' | 'kisa' }
 * - { islem: 'akilli-analiz', iletiId, yenile?: boolean }
 * - { islem: 'toplu-tara', limit?: number }
 * - { islem: 'yaz', talimat, hesapAd?, mevcutKonu?, mevcutMetin? }
 * - { islem: 'duzelt', mevcutKonu?, mevcutMetin }
 */
export async function POST(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const kim = getAdminSession(request)?.email ?? 'posta';
  const bekle = rateLimit('posta-ai', kim, 40, 10 * 60_000);
  if (bekle) return hata(`Çok fazla AI isteği. ${bekle} saniye sonra tekrar deneyin.`, 429);

  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const islem = String(govde.islem || '');

  try {
    if (islem === 'gunluk-brifing') {
      const adaylar = brifingIletileri(14);
      if (!adaylar.length) {
        return basari({
          ozet: 'Okunmamış önemli iletiniz yok — gelen kutunuz tertemiz görünüyor.',
          maddeler: [],
        });
      }
      const listeMetin = adaylar
        .map(
          (m) =>
            `[ID:${m.id}] Kimden: ${m.kimdenAd || m.kimdenAdres} | Konu: ${m.konu || '(konusuz)'} | Önizleme: ${(m.onizleme || '').slice(0, 140)}`,
        )
        .join('\n');
      const system = `Sen Türkçe çalışan bir yönetici asistanısın. Verilen okunmamış önemli e-postaları inceleyip YALNIZCA geçerli bir JSON nesnesi döndür (markdown veya başka metin ekleme).
JSON şeması:
{
  "ozet": "Tek cümlelik genel durum özeti (ör. '2 acil müşteri dönüşü, 1 banka bilgilendirmesi ve 2 genel güncelleme bekliyor.')",
  "maddeler": [
    { "iletiId": 123, "oncelik": "ACIL" | "YUKSEK" | "NORMAL", "baslik": "Kısa başlık (en fazla 6 kelime)", "aciklama": "Tek cümlelik net özet / aksiyon" }
  ]
}
Kurallar:
- En önemli 3 ila 6 maddeyi seç (gerçekten önemsiz bildirimleri atla).
- iletiId değeri mutlaka verilen [ID:...] listesindeki gerçek tam sayı olsun.`;

      const ham = await glmCagir(system, listeMetin);
      const temiz = ham.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const bas = temiz.indexOf('{');
      const son = temiz.lastIndexOf('}');
      const jsonMetin = bas >= 0 && son > bas ? temiz.slice(bas, son + 1) : temiz;

      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(jsonMetin) as Record<string, unknown>;
      } catch {
        parsed = { ozet: ham.slice(0, 260), maddeler: [] };
      }

      const gecerliIdler = new Set(adaylar.map((a) => a.id));
      const ozet =
        typeof parsed.ozet === 'string' && parsed.ozet.trim()
          ? parsed.ozet.trim().slice(0, 400)
          : `${adaylar.length} okunmamış önemli ileti özetlendi.`;
      const maddeler = Array.isArray(parsed.maddeler)
        ? parsed.maddeler
            .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
            .map((x) => ({
              iletiId: Number(x.iletiId) || 0,
              oncelik: (x.oncelik === 'ACIL' || x.oncelik === 'YUKSEK' ? x.oncelik : 'NORMAL') as 'ACIL' | 'YUKSEK' | 'NORMAL',
              baslik: String(x.baslik || '').trim().slice(0, 120),
              aciklama: String(x.aciklama || '').trim().slice(0, 260),
            }))
            .filter((x) => gecerliIdler.has(x.iletiId) && x.baslik.length > 0)
            .slice(0, 6)
        : [];
      return basari({ ozet, maddeler });
    }

    if (islem === 'akilli-analiz') {
      const id = kimlik(govde.iletiId);
      const ileti = id ? iletiKaydi(id) : null;
      if (!ileti) return hata('İleti bulunamadı.', 404);
      if (ileti.aiAnaliz && !govde.yenile) {
        return basari({ analiz: ileti.aiAnaliz, onbellekten: true });
      }
      const analiz = await iletiyiAkilliAnalizEt(ileti);
      return basari({ analiz, onbellekten: false });
    }

    if (islem === 'toplu-tara') {
      const limit = Math.min(6, Math.max(1, Number(govde.limit) || 5));
      const adaylar = analizBekleyenIletiler(limit);
      const sonuclar: Array<{
        iletiId: number;
        hesapId: number;
        kimden: string;
        konu: string;
        analiz: IletiAiAnaliz;
      }> = [];
      for (const ileti of adaylar) {
        try {
          const analiz = await iletiyiAkilliAnalizEt(ileti);
          sonuclar.push({
            iletiId: ileti.id,
            hesapId: ileti.hesapId,
            kimden: ileti.kimdenAd || ileti.kimdenAdres,
            konu: ileti.konu || '(konusuz)',
            analiz,
          });
        } catch {
          // bir ileti başarısızsa diğerleriyle devam et
        }
      }
      return basari({ taranan: sonuclar.length, sonuclar });
    }

    if (islem === 'ozetle') {
      const id = kimlik(govde.iletiId);
      const ileti = id ? iletiKaydi(id) : null;
      if (!ileti) return hata('İleti bulunamadı.', 404);
      const kaynak = `Gönderen: ${ileti.kimdenAd ? `${ileti.kimdenAd} <${ileti.kimdenAdres}>` : ileti.kimdenAdres}\nKonu: ${ileti.konu}\nİçerik:\n${(ileti.metin || ileti.onizleme || '').slice(0, 4000)}`;
      const ozet = await glmCagir(
        'Sen Türkçe çalışan kurumsal bir yönetici asistanısın. Verilen e-postayı en fazla 3 kısa maddeyle (• kullanarak) özetle ve gerekiyorsa tek satırda "Önerilen aksiyon:" ekle. Markdown (** veya #) kullanma, sade ve net yaz.',
        kaynak,
      );
      return basari({ ozet });
    }

    if (islem === 'yanitla') {
      const id = kimlik(govde.iletiId);
      const ileti = id ? iletiKaydi(id) : null;
      if (!ileti) return hata('İleti bulunamadı.', 404);
      const ton = govde.ton === 'samimi' ? 'samimi ve sıcak' : govde.ton === 'kisa' ? 'çok kısa, net (en fazla 3 cümle)' : 'kurumsal, kibar ve profesyonel';
      const kaynak = `Gönderen: ${ileti.kimdenAd || ileti.kimdenAdres}\nKonu: ${ileti.konu}\nİçerik:\n${(ileti.metin || ileti.onizleme || '').slice(0, 3500)}`;
      const metin = await glmCagir(
        `Sen profesyonel bir iş asistanısın. Aşağıdaki e-postaya ${ton} tonda, doğrudan gönderilmeye hazır Türkçe bir yanıt gövdesi yaz. Konu satırı veya imza bloğu ekleme, Markdown (** veya #) kullanma; sadece yanıt metnini döndür.`,
        kaynak,
      );
      return basari({ metin });
    }

    if (islem === 'yaz' || islem === 'duzelt') {
      const talimat = typeof govde.talimat === 'string' ? govde.talimat.trim().slice(0, 1200) : '';
      const mevcutMetin = typeof govde.mevcutMetin === 'string' ? govde.mevcutMetin.trim().slice(0, 4000) : '';
      const mevcutKonu = typeof govde.mevcutKonu === 'string' ? govde.mevcutKonu.trim().slice(0, 300) : '';
      const hesapAd = typeof govde.hesapAd === 'string' ? govde.hesapAd.trim().slice(0, 80) : 'YSNSOFT';

      if (islem === 'yaz' && !talimat) return hata('Ne yazılacağını kısaca belirtin.');
      if (islem === 'duzelt' && !mevcutMetin) return hata('Düzeltilecek metin boş.');

      const prompt =
        islem === 'duzelt'
          ? `Mevcut konu: ${mevcutKonu || '(yok)'}\nMevcut metin:\n${mevcutMetin}\n\nBu e-postayı daha akıcı, kurumsal, imla hatasız ve şık hale getir.`
          : `Gönderen marka: ${hesapAd}\nTalimat: ${talimat}${mevcutKonu ? `\nMevcut konu: ${mevcutKonu}` : ''}${mevcutMetin ? `\nMevcut taslak:\n${mevcutMetin}` : ''}`;

      const ham = await glmCagir(
        'Sen kurumsal Türkçe e-posta yazarısın. Verilen talimata göre çok şık, akıcı bir e-posta üret. Yanıtı TAM OLARAK şu biçimde ver:\nKONU: <tek satır konu>\n---\n<e-posta gövdesi, madde gerekirse satır başında "• " kullan, Markdown ** veya # kullanma, imza bloğu ekleme>',
        prompt,
      );
      const bol = ham.split(/\n-{3,}\n/);
      let konu = mevcutKonu;
      let metin = ham;
      if (bol.length >= 2) {
        const ilkSatir = bol[0].replace(/^KONU\s*:\s*/i, '').trim();
        if (ilkSatir) konu = ilkSatir;
        metin = bol.slice(1).join('\n---\n').trim();
      }
      return basari({ konu, metin });
    }

    if (islem === 'cevir') {
      const hedefHam = String(govde.hedefDil || 'EN').toUpperCase();
      const dilAdlari: Record<string, string> = {
        EN: 'İngilizce (English)',
        DE: 'Almanca (Deutsch)',
        RU: 'Rusça (Русский)',
        AR: 'Arapça (العربية)',
        TR: 'Türkçe',
      };
      const hedefAd = dilAdlari[hedefHam] ?? 'İngilizce (English)';
      const mevcutKonu = typeof govde.mevcutKonu === 'string' ? govde.mevcutKonu.trim().slice(0, 300) : '';
      const mevcutMetin = typeof govde.mevcutMetin === 'string' ? govde.mevcutMetin.trim().slice(0, 4000) : '';
      if (!mevcutKonu && !mevcutMetin) return hata('Çevrilecek metin boş.');

      const ham = await glmCagir(
        `Sen profesyonel bir kurumsal e-posta çevirmenisin. Verilen konu ve metni doğal, kibar ve kurumsal ${hedefAd} diline çevir. Yanıtı TAM OLARAK şu biçimde ver:\nKONU: <çevrilmiş konu>\n---\n<çevrilmiş e-posta gövdesi, Markdown ** veya # kullanma>`,
        `Konu: ${mevcutKonu || '(yok)'}\nMetin:\n${mevcutMetin}`,
      );
      const bol = ham.split(/\n-{3,}\n/);
      let konu = mevcutKonu;
      let metin = ham;
      if (bol.length >= 2) {
        const ilk = bol[0].replace(/^KONU\s*:\s*/i, '').trim();
        if (ilk) konu = ilk;
        metin = bol.slice(1).join('\n---\n').trim();
      }
      return basari({ konu, metin });
    }

    return hata('Bilinmeyen AI işlemi.');
  } catch (e) {
    return hata(e instanceof Error ? e.message : 'AI işlemi başarısız.', 502);
  }
}
