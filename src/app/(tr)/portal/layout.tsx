import type { Metadata } from 'next';

/**
 * /portal şimdilik sabit, KURGUSAL örnek projeler gösteriyor (gerçek müşteri verisi değil; sayfada bunu söyleyen bir uyarı var).
 * Navbar giriş menüsünden ve /admin/login sayfasından bağlantılıdır; arama motorlarına kapalıdır (noindex + robots.txt).
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
