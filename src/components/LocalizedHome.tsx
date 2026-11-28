import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import { JsonLd } from '@/components/SiteChrome';
import { I18nProvider } from '@/i18n/I18nProvider';
import { getDict } from '@/i18n/dictionary';
import { LOCALES, localePath, OG_LOCALES, type Locale } from '@/i18n/config';
import { homeGraph, OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';
import { landingIndexable } from '@/lib/landing';

/**
 * Almanca sayfalar Impressum/Datenschutz tanımlanana kadar indekslenmez (/de/webdesign ve
 * /de/leistungen ile aynı kural, src/lib/landing.ts). Diğer diller her zaman indekslenir.
 */
export const localeIndexable = (l: Locale) => l !== 'de' || landingIndexable();
export const INDEXABLE_LOCALES = () => LOCALES.filter(localeIndexable);

/** Bir yolun indekslenebilir dil sürümleri (hreflang). Türkçe x-default'tur. */
export function localeAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const l of INDEXABLE_LOCALES()) languages[l] = `${SITE_URL}${localePath(l, path)}`;
  languages['x-default'] = `${SITE_URL}${localePath('tr', path)}`;
  return languages;
}

/** İndekslenmeyen dilde sayfa yine açılır, yalnız arama motoruna kapalıdır */
export const localeRobots = (l: Locale): Metadata['robots'] => (localeIndexable(l) ? undefined : { index: false, follow: true });

const HOME_META: Record<Exclude<Locale, 'tr'>, { title: string; description: string }> = {
  en: {
    title: 'YSNSOFT | Corporate SaaS, LegalTech & Software Development from Istanbul',
    description:
      'YSNSOFT is a software company in Pendik, Istanbul: KGLEX legal software, HaritaPlan 3D GIS, Panelde real-estate SaaS, the DMyacht boat rental marketplace, law firm websites, e-commerce and QR menu systems.',
  },
  de: {
    title: 'YSNSOFT | SaaS, LegalTech und Softwareentwicklung aus Istanbul',
    description:
      'YSNSOFT ist ein Softwareunternehmen in Pendik, Istanbul: Kanzleisoftware KGLEX, 3D-GIS HaritaPlan, Immobilien-SaaS Panelde, der Bootsvermietungs-Marktplatz DMyacht, Kanzlei-Websites, E-Commerce und QR-Menüs.',
  },
  ru: {
    title: 'YSNSOFT | Корпоративные SaaS, LegalTech и разработка ПО в Стамбуле',
    description:
      'YSNSOFT — компания-разработчик из Пендика (Стамбул): юридическая система KGLEX, 3D-ГИС HaritaPlan, SaaS для недвижимости Panelde, маркетплейс аренды яхт DMyacht, сайты юридических фирм, электронная коммерция и QR-меню.',
  },
  ar: {
    title: 'YSNSOFT | حلول SaaS المؤسسية وتقنيات القانون وتطوير البرمجيات من إسطنبول',
    description:
      'YSNSOFT شركة برمجيات في بنديك، إسطنبول: برنامج المحاماة KGLEX، ونظام المعلومات الجغرافية ثلاثي الأبعاد HaritaPlan، ومنصة العقارات Panelde، وسوق تأجير القوارب DMyacht، ومواقع مكاتب المحاماة، والتجارة الإلكترونية وقوائم QR.',
  },
};

export function homeMetadata(locale: Locale): Metadata {
  const alternates = { canonical: localePath(locale, '/'), languages: localeAlternates('/') };
  if (locale === 'tr') return { alternates };
  const m = HOME_META[locale];
  return {
    // Kök düzendeki "%s | YSNSOFT" şablonu uygulanmasın: başlık markayı zaten içeriyor
    title: { absolute: m.title },
    description: m.description,
    alternates,
    robots: localeRobots(locale),
    openGraph: {
      title: m.title,
      description: m.description,
      url: localePath(locale, '/'),
      siteName: SITE_NAME,
      locale: OG_LOCALES[locale],
      type: 'website',
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description, images: [OG_IMAGE.url] },
  };
}

export default function LocalizedHome({ locale }: { locale: Locale }) {
  return (
    <>
      {/* Yapılandırılmış veri Türkçe ana sayfada; diğer dillerde aynı varlıklar tekrarlanmaz */}
      {locale === 'tr' && <JsonLd data={homeGraph()} />}
      <I18nProvider locale={locale} dict={getDict(locale)}>
        <HomeClient />
      </I18nProvider>
    </>
  );
}
