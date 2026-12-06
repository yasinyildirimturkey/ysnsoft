import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/app/globals.css';

/**
 * Posta Merkezi'nin kendi kök düzeni (/posta; mail.ysnsoft.com'da "/" buraya yeniden yazılır, bkz. src/proxy.ts).
 * Sitenin üst/alt bilgisi, kurum JSON-LD'si ve dil yönlendirmesi yoktur; tasarım belirteçleri ortak globals.css'ten gelir.
 * İleride ayrı uygulamaya taşınabilsin diye bu grup kendi içinde bütündür.
 */
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'latin-ext'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'latin-ext'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://ysnsoft.com'),
  title: { default: 'YSN Posta', template: '%s | YSN Posta' },
  applicationName: 'YSN Posta',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  manifest: '/posta.webmanifest',
  appleWebApp: { capable: true, title: 'YSN Posta', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/posta-icon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/posta-apple-180.png' },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#0071E3',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function PostaKokDuzeni({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh bg-[#F5F5F7] text-[#1D1D1F] antialiased overscroll-none">{children}</body>
    </html>
  );
}
