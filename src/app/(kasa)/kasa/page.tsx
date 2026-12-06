import type { Metadata } from 'next';
import KasaUygulama from '@/components/kasa/KasaUygulama';

export const metadata: Metadata = {
  title: { absolute: 'YSN Kasa' },
};

/**
 * Şifre kasası. Sayfa kabuğu statiktir ve hiçbir veri içermez; oturum src/proxy.ts'te (yalnız yönlendirme), yetki her
 * /api/kasa/* çağrısında sunucuda denetlenir. Şifreli kayıtlar istemcide çekilir ve ana parolayla tarayıcıda çözülür.
 */
export default function KasaSayfasi() {
  return <KasaUygulama />;
}
