import { after, type NextRequest } from 'next/server';
import { requireRole } from '@/lib/admin-auth';
import { basari, hata, jsonGovde, kimlik } from '@/lib/posta/api';
import {
  bayrakGuncelle,
  hatirlatmaGuncelle,
  iletiKimlikleri,
  iletiListesi,
  kaliciSil,
  sunucuSilmeBekleyenler,
  kategoriSayaclari,
  KLASORLER,
  okunmamisSayaclari,
  topluKategoriGuncelle,
} from '@/lib/posta/depo';
import { gecerliKategori, gecerliKategoriFiltre } from '@/lib/posta/kategori';
import { seenYaz, sunucudanSilBekleyenler } from '@/lib/posta/senkron';
import type { IletiIslem, PostaKlasor } from '@/lib/posta/tipler';

const SAYFA_BOYU = 50;

/** GET ?klasor=gelen&hesapId=3&kategori=ONEMLI&q=fatura&okunmamis=1&ekli=1&sayfa=1 — gövde kolonları seçilmez. */
export async function GET(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const p = request.nextUrl.searchParams;
  const klasor = (p.get('klasor') || 'gelen') as PostaKlasor;
  if (!KLASORLER.includes(klasor)) return hata('Geçersiz klasör.');
  const hesapHam = p.get('hesapId');
  const hesapId = hesapHam ? kimlik(hesapHam) : null;
  if (hesapHam && !hesapId) return hata('Geçersiz hesap.');
  const hesapIdlerHam = p.get('hesapIdler');
  const hesapIdler = hesapIdlerHam
    ? hesapIdlerHam
        .split(',')
        .map((x) => kimlik(x.trim()))
        .filter((x): x is number => x !== null)
    : null;
  const gunHam = p.get('gun');
  const gun = gunHam ? Math.min(365, Math.max(1, Number(gunHam) || 0)) || null : null;
  const katHam = p.get('kategori');
  const kategori = katHam ? gecerliKategoriFiltre(katHam) : null;
  if (katHam && !kategori) return hata('Geçersiz kategori filtresi.');
  const sayfa = Math.min(Math.max(kimlik(p.get('sayfa') || '1') ?? 1, 1), 10_000);
  const { iletiler, toplam } = iletiListesi({
    klasor,
    hesapId,
    hesapIdler: hesapId ? null : hesapIdler,
    kategori: klasor === 'gelen' ? kategori : null,
    q: p.get('q') || '',
    okunmamis: p.get('okunmamis') === '1',
    ekli: p.get('ekli') === '1',
    yildizli: p.get('yildizli') === '1',
    vip: p.get('vip') === '1',
    gun,
    sayfa,
    sayfaBoyu: SAYFA_BOYU,
  });
  const hesap = okunmamisSayaclari();
  const gelenOkunmamis = Object.values(hesap).reduce((t, n) => t + n, 0);
  const kategoriler = kategoriSayaclari(hesapId, hesapId ? null : hesapIdler);
  return basari({ iletiler, toplam, sayfa, sayfaBoyu: SAYFA_BOYU, sayaclar: { gelenOkunmamis, hesap, kategoriler } });
}

const ISLEMLER: IletiIslem[] = ['okundu', 'okunmadi', 'yildiz', 'yildiz-kaldir', 'arsivle', 'arsivden-cikar', 'cope-at', 'geri-al', 'kalici-sil', 'kategori', 'hatirlat'];

/**
 * PATCH { idler, islem } → { etkilenen }. Bütün bayraklar YEREL'dir; sunucudaki kutuda hiçbir şey silinmez/taşınmaz.
 * Tek istisna: okundu/okunmadı, gelen iletilerde sunucuya \Seen olarak en iyi çabayla (yanıttan sonra) yazılır.
 */
export async function PATCH(request: NextRequest) {
  const denied = requireRole(request, 'posta', 'write');
  if (denied) return denied;
  const govde = await jsonGovde(request);
  if (!govde) return hata('Geçersiz istek.');
  const islem = govde.islem as IletiIslem;
  if (!ISLEMLER.includes(islem)) return hata('Bilinmeyen işlem.');
  if (!Array.isArray(govde.idler) || !govde.idler.length || govde.idler.length > 500) return hata('İleti seçilmedi (en çok 500).');
  const idler = [...new Set(govde.idler.map(kimlik))];
  if (idler.some((x) => x === null)) return hata('Geçersiz ileti kimliği.');
  const ids = idler as number[];

  let etkilenen = 0;
  switch (islem) {
    case 'okundu': etkilenen = bayrakGuncelle(ids, 'okundu', true); break;
    case 'okunmadi': etkilenen = bayrakGuncelle(ids, 'okundu', false); break;
    case 'yildiz': etkilenen = bayrakGuncelle(ids, 'yildizli', true); break;
    case 'yildiz-kaldir': etkilenen = bayrakGuncelle(ids, 'yildizli', false); break;
    case 'arsivle': etkilenen = bayrakGuncelle(ids, 'arsiv', true); break;
    case 'arsivden-cikar': etkilenen = bayrakGuncelle(ids, 'arsiv', false); break;
    case 'cope-at': etkilenen = bayrakGuncelle(ids, 'cop', true); break;
    case 'geri-al': etkilenen = bayrakGuncelle(ids, 'cop', false); break;
    case 'kalici-sil': {
      etkilenen = kaliciSil(ids);
      // Sunucudaki kopya da silinir (yanıtı bekletmeden; başarısız olursa sonraki senkron yeniden dener)
      const bekleyenHesaplar = [...sunucuSilmeBekleyenler().keys()];
      if (bekleyenHesaplar.length) after(async () => { for (const hesapId of bekleyenHesaplar) await sunucudanSilBekleyenler(hesapId); });
      break;
    }
    case 'kategori': {
      const kat = gecerliKategori(govde.kategori);
      if (!kat) return hata('Geçersiz kategori.');
      etkilenen = topluKategoriGuncelle(ids, kat);
      break;
    }
    case 'hatirlat': {
      const ham = govde.hatirlatmaZamani;
      if (ham === null || ham === '' || ham === undefined) {
        etkilenen = hatirlatmaGuncelle(ids, null);
      } else {
        const ms = Date.parse(String(ham));
        if (!Number.isFinite(ms)) return hata('Geçersiz hatırlatma zamanı.');
        etkilenen = hatirlatmaGuncelle(ids, new Date(ms).toISOString());
      }
      break;
    }
  }

  if (islem === 'okundu' || islem === 'okunmadi') {
    const hesapMid = new Map<number, string[]>();
    for (const k of iletiKimlikleri(ids)) if (k.gelen) hesapMid.set(k.hesapId, [...(hesapMid.get(k.hesapId) ?? []), k.messageId]);
    after(async () => {
      for (const [hesapId, midler] of hesapMid) await seenYaz(hesapId, midler, islem === 'okundu').catch(() => undefined);
    });
  }
  return basari({ etkilenen });
}
