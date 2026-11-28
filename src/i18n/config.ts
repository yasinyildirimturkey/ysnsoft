/**
 * Dil ayarları. Türkçe öneksizdir (/, /projeler); diğer diller önekle açılır (/en, /de/projeler).
 * Bu dosya hem sunucuda hem tarayıcıda kullanılır; yalnız saf veri ve fonksiyon içerir.
 */
export const LOCALES = ['tr', 'en', 'de', 'ru', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'tr';
/** Önekle yayınlanan diller (Türkçe hariç) */
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, 'tr'>[];
export type ForeignLocale = Exclude<Locale, 'tr'>;

export const isLocale = (v: string | undefined | null): v is Locale => !!v && (LOCALES as readonly string[]).includes(v);

export const LOCALE_NAMES: Record<Locale, string> = {
  tr: 'Türkçe',
  en: 'English',
  de: 'Deutsch',
  ru: 'Русский',
  ar: 'العربية',
};

/** <html lang>, hreflang ve Intl için */
export const LOCALE_TAGS: Record<Locale, string> = {
  tr: 'tr-TR',
  en: 'en',
  de: 'de-DE',
  ru: 'ru-RU',
  ar: 'ar',
};

/** Open Graph og:locale */
export const OG_LOCALES: Record<Locale, string> = {
  tr: 'tr_TR',
  en: 'en_US',
  de: 'de_DE',
  ru: 'ru_RU',
  ar: 'ar_AR',
};

export const dirOf = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr');

/** Site içi yolun verilen dildeki karşılığı: localePath('de', '/projeler') → '/de/projeler' */
export function localePath(locale: Locale, path: string = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/** '/de/projeler/x' → { locale: 'de', path: '/projeler/x' }; öneksiz yol Türkçedir */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const m = /^\/([a-z]{2})(\/.*)?$/.exec(pathname);
  if (m && isLocale(m[1]) && m[1] !== DEFAULT_LOCALE) return { locale: m[1], path: m[2] || '/' };
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

/** Ziyaretçinin seçtiği (veya otomatik belirlenen) dil; proxy bu çereze bakar */
export const LOCALE_COOKIE = 'ysn_lang';
