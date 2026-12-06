import type { Metadata } from 'next';
import PostaUygulama from '@/components/posta/PostaUygulama';

export const metadata: Metadata = {
  title: { absolute: 'YSN Posta' },
};

/**
 * Birleşik posta kutusu. Sayfa kabuğu statiktir; oturum src/proxy.ts'te (yalnız yönlendirme), yetki ise her
 * /api/posta/* çağrısında sunucuda denetlenir. Veriler istemcide çekilir (401 → giriş, 403 → yetkisiz ekranı).
 */
export default function PostaSayfasi() {
  return <PostaUygulama />;
}
