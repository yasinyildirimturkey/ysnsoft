'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { localePath, type Locale } from '@/i18n/config';
import type { Dict } from '@/i18n/dictionary';
import { isListed, type Product } from '@/data/products';
import type { FaqItem } from '@/data/faq';

/**
 * Sunucu, yalnız etkin dilin sözlüğünü bu sağlayıcıya verir; istemci bileşenleri
 * çeviri dosyalarını doğrudan içe aktarmaz (beş dilin tamamı tarayıcıya gitmesin).
 */
type Value = { locale: Locale; dict: Dict };

const Ctx = createContext<Value | null>(null);

export function I18nProvider({ locale, dict, children }: Value & { children: ReactNode }) {
  return <Ctx.Provider value={{ locale, dict }}>{children}</Ctx.Provider>;
}

function useI18n(): Value {
  const v = useContext(Ctx);
  if (!v) throw new Error('I18nProvider eksik');
  return v;
}

/** Etkin dil: 'tr' | 'en' | 'de' | 'ru' | 'ar' */
export const useLocale = (): Locale => useI18n().locale;

/** Bir bileşenin çeviri bölümü: const t = useT('hero') */
export function useT<K extends keyof Dict>(ns: K): Dict[K] {
  return useI18n().dict[ns];
}

/** Etkin dilde site içi bağlantı: const lp = useLocalePath(); lp('/projeler') */
export function useLocalePath(): (path?: string) => string {
  const { locale } = useI18n();
  return (path = '/') => localePath(locale, path);
}

/** Etkin dilde tüm ürünler (örnek kurulumlar dahil); PRODUCTS yerine kullanılır */
export const useProducts = (): Product[] => useI18n().dict.products;

/** Etkin dilde canlı projeler (örnek kurulumlar hariç); PORTFOLIO yerine kullanılır */
export const usePortfolio = (): Product[] => useI18n().dict.products.filter(isListed);

/** Etkin dilde sık sorulan sorular; FAQS yerine kullanılır */
export const useFaqs = (): FaqItem[] => useI18n().dict.faqs;
