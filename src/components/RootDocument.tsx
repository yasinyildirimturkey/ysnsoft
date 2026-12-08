import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/app/globals.css';
import { dirOf, OG_LOCALES, type Locale } from '@/i18n/config';
import { jsonLdString, OG_IMAGE, organizationGraph, SITE_NAME } from '@/lib/seo';

/**
 * Her dilin kök düzeni (src/app/(tr|en|de|ru|ar)/layout.tsx) bu iskeleti kullanır. <html lang> ve dir sunucuda
 * yazılır: tarayıcıda betik çalıştırmayan arama ve yapay zekâ botları da doğru dili ve yönü görür.
 */
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'latin-ext'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'latin-ext'], display: 'swap' });

/** <html lang> değeri; Türkçede eskisi gibi "tr" */
const HTML_LANG: Record<Locale, string> = { tr: 'tr', en: 'en', de: 'de', ru: 'ru', ar: 'ar' };

export default function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  // Kurum + site kimliği her sayfada; proje listesi ve SSS yalnız ilgili sayfalarda (src/lib/seo.ts)
  return (
    <html lang={HTML_LANG[locale]} dir={dirOf(locale)} className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationGraph(locale)) }} />
      </head>
      <body className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] antialiased">{children}</body>
    </html>
  );
}

const DEFAULTS: Record<Exclude<Locale, 'tr'>, { title: string; description: string }> = {
  en: {
    title: 'YSNSOFT | Corporate Software, SaaS & Web Development',
    description: 'Istanbul software company building corporate websites, multilingual portals, SaaS products, e-commerce and booking platforms.',
  },
  de: {
    title: 'YSNSOFT | SaaS, Webdesign & Softwareentwicklung',
    description: 'Softwareunternehmen in Istanbul: Unternehmenswebsites, mehrsprachige Portale, SaaS-Produkte, Onlineshops und Buchungssysteme.',
  },
  ru: {
    title: 'YSNSOFT | SaaS, веб-разработка и заказное ПО',
    description: 'Разработчик ПО из Стамбула: корпоративные сайты, многоязычные порталы, SaaS-продукты, интернет-магазины и системы бронирования.',
  },
  ar: {
    title: 'YSNSOFT | تطوير البرمجيات وحلول SaaS والمواقع',
    description: 'شركة برمجيات في إسطنبول تطوّر المواقع المؤسسية والبوابات متعددة اللغات ومنتجات SaaS والمتاجر الإلكترونية وأنظمة الحجز.',
  },
};

/** Türkçe dışındaki dillerin kök düzen metadata'sı; sayfalar kendi başlık, açıklama ve hreflang değerlerini ayrıca verir. */
export function foreignRootMetadata(locale: Exclude<Locale, 'tr'>): Metadata {
  const d = DEFAULTS[locale];
  return {
    metadataBase: new URL('https://ysnsoft.com'),
    title: { default: d.title, template: `%s | ${SITE_NAME}` },
    description: d.description,
    applicationName: SITE_NAME,
    authors: [{ name: 'YSNSOFT', url: 'https://ysnsoft.com' }],
    creator: 'Yasin Yıldırım',
    publisher: SITE_NAME,
    openGraph: { title: d.title, description: d.description, siteName: SITE_NAME, locale: OG_LOCALES[locale], type: 'website', images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: d.title, description: d.description, creator: '@ysnsoft', images: ['/opengraph-image.png'] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    icons: { icon: '/favicon.ico', apple: '/favicon.ico' },
    manifest: '/manifest.webmanifest',
    other: {
      'geo.region': 'TR-34',
      'geo.placename': 'Pendik, Istanbul, Turkey',
      'geo.position': '40.8795;29.2578',
      ICBM: '40.8795, 29.2578',
      'geo.country': 'TR',
    },
  };
}
