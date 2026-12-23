/** ŞİFRE KASASI — yedekten geri yükleme (tarayıcı tarafı). */
import { kasaApi } from '@/lib/kasa/istemci';
import { kayitCoz, kayitSifrele } from '@/lib/kasa/kripto';
import type { KasaIcerik } from '@/lib/kasa/tipler';

export interface GeriYuklemeSonucu { eklenen: number; onarilan: number }

/**
 * Sunucudaki güncel listeye göre: hiç olmayan kayıtlar eklenir, sunucuda olup ÇÖZÜLEMEYEN (bozulmuş) kayıtların üzerine
 * yedekteki hali yazılır, sağlam kayıtlara dokunulmaz. (Eskiden bozuk kaydın kimliği "zaten var" hatası verip bütün
 * geri yüklemeyi durduruyordu.)
 */
export async function yedektenGeriYukle(anahtar: CryptoKey, girdiler: { id: string; icerik: KasaIcerik }[], api: Pick<typeof kasaApi, 'oku' | 'ekle' | 'guncelle'> = kasaApi): Promise<GeriYuklemeSonucu> {
  const sunucu = new Map((await api.oku()).kayitlar.map((k) => [k.id, k]));
  const eklenecek: { id: string; veri: string }[] = [];
  let onarilan = 0;
  for (const g of new Map(girdiler.map((x) => [x.id, x])).values()) {
    const mevcut = sunucu.get(g.id);
    if (!mevcut) {
      eklenecek.push({ id: g.id, veri: await kayitSifrele(anahtar, g.id, g.icerik) });
      continue;
    }
    const saglam = await kayitCoz(anahtar, mevcut.id, mevcut.veri).then(() => true, () => false);
    if (saglam) continue;
    await api.guncelle(g.id, await kayitSifrele(anahtar, g.id, g.icerik), mevcut.surum);
    onarilan++;
  }
  for (let i = 0; i < eklenecek.length; i += 200) await api.ekle(eklenecek.slice(i, i + 200));
  return { eklenen: eklenecek.length, onarilan };
}
