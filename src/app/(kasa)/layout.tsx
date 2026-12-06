import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/app/globals.css';

/**
 * Şifre Kasası'nın kendi kök düzeni (/kasa). Sitenin üst/alt bilgisi, analiz betikleri ve kurum JSON-LD'si
 * bilerek yoktur: kasa sayfasında yalnız kasanın kendi kodu çalışır.
 */
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'latin-ext'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'latin-ext'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://ysnsoft.com'),
  title: { default: 'YSN Kasa', template: '%s | YSN Kasa' },
  applicationName: 'YSN Kasa',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#1D1D1F',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function KasaKokDuzeni({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh bg-[#F5F5F7] text-[#1D1D1F] antialiased">{children}</body>
    </html>
  );
}
