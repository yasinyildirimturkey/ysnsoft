import { MetadataRoute } from 'next';
import { CITIES, landingIndexable, SECTORS } from '@/lib/landing';
import { PORTFOLIO } from '@/data/products';
import { BLOG_POSTS } from '@/data/blog';
import { INTENT_PAGES } from '@/data/intent';
import { CONTENT_UPDATED, hreflangMap, hubLanguages, intentLanguages, projectPath, SITE_URL } from '@/lib/seo';
import { INDEXABLE_LOCALES, localeAlternates } from '@/components/LocalizedHome';
import { localePath } from '@/i18n/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const currentDate = new Date().toISOString();

  // Ana sayfa, projeler ve blog beş dilde: her dil sürümü ayrı URL, hreflang alternatifleriyle.
  // Türkçe sürümün önceliği verilir, diğer diller 0.1 aşağıda (Almanca yalnız indekslenebilirse).
  const localized = (path: string, priority: number, lastModified: string, changeFrequency: 'weekly' | 'monthly' | 'yearly') =>
    INDEXABLE_LOCALES().map((l) => ({
      url: `${baseUrl}${localePath(l, path)}`,
      lastModified,
      changeFrequency,
      priority: l === 'tr' ? priority : Math.round((priority - 0.1) * 10) / 10,
      alternates: { languages: localeAlternates(path) },
    }));

  // Not: "#bölüm" adresleri ayrı sayfa değildir, sitemap'e yazılmaz.
  return [
    ...localized('/', 1.0, CONTENT_UPDATED, 'weekly'),
    ...localized('/projeler', 0.9, CONTENT_UPDATED, 'weekly'),
    ...PORTFOLIO.flatMap((p) => localized(projectPath(p), 0.8, CONTENT_UPDATED, 'monthly')),
    // Hizmet (arama niyeti) sayfaları: her dil sürümü ayrı URL, hreflang alternatifleriyle (Almanca yalnız indekslenebilirse)
    ...Object.values(hubLanguages()).map((url) => ({
      url: url as string,
      lastModified: CONTENT_UPDATED,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
      alternates: { languages: hreflangMap(hubLanguages()) },
    })),
    ...INTENT_PAGES.flatMap((page) => {
      const langs = intentLanguages(page);
      return Object.values(langs).map((url) => ({
        url: url as string,
        lastModified: CONTENT_UPDATED,
        changeFrequency: 'monthly' as const,
        priority: 0.85,
        alternates: { languages: hreflangMap(langs) },
      }));
    }),
    ...localized('/gizlilik', 0.3, CONTENT_UPDATED, 'yearly'),
    ...localized('/blog', 0.7, BLOG_POSTS[0]?.isoDate ?? CONTENT_UPDATED, 'weekly'),
    ...BLOG_POSTS.flatMap((p) => localized(`/blog/${p.slug}`, 0.6, p.isoDate, 'yearly')),
    // Almanca şehir + sektör sayfaları: yalnız Impressum/Datenschutz tanımlanıp indeksleme açılınca
    ...(landingIndexable() ? [
      `${baseUrl}/de/webdesign`,
      ...SECTORS.map((s) => `${baseUrl}/de/webdesign/${s.slug}`),
      ...SECTORS.flatMap((s) => CITIES.map((c) => `${baseUrl}/de/webdesign/${s.slug}/${c.slug}`)),
    ].map((url) => ({ url, lastModified: currentDate, changeFrequency: 'monthly' as const, priority: 0.6 })) : []),
  ];
}
