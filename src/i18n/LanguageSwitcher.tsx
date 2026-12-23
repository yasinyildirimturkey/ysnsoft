'use client';

import { usePathname } from 'next/navigation';
import { Globe } from 'lucide-react';
import { LOCALE_COOKIE, LOCALE_NAMES, LOCALES, localePath, splitLocale, type Locale } from '@/i18n/config';

/** Seçilen dil bir yıl hatırlanır; proxy bu çerez varken cihaz diline göre yönlendirmez */
function remember(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Dil seçici. Bulunulan sayfanın diğer dildeki karşılığına gider ve seçimi çereze yazar
 * (proxy, ülkeye göre otomatik yönlendirmeyi bu çerez varken yapmaz).
 * Diller ayrı kök düzen kullandığı için bağlantılar düz <a>'dır (tam sayfa yüklenir).
 *
 * variant: 'menu' açılır liste (üst menü), 'inline' yan yana bağlantılar (alt bölüm).
 */
export default function LanguageSwitcher({
  locale,
  variant = 'menu',
  label,
  className = '',
  paths,
}: {
  locale: Locale;
  variant?: 'menu' | 'inline';
  /** Erişilebilirlik etiketi, ör. "Dil" */
  label: string;
  className?: string;
  /** Adresi dile göre değişen sayfalar (hizmetler) için hazır karşılıklar; verilmezse yol yalnız önekle çevrilir */
  paths?: Record<Locale, string>;
}) {
  const pathname = usePathname() || '/';
  const { path } = splitLocale(pathname);
  const hrefFor = (l: Locale) => paths?.[l] ?? localePath(l, path);

  if (variant === 'inline') {
    return (
      <nav aria-label={label} className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
        <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {LOCALES.map((l) => (
          <a
            key={l}
            href={hrefFor(l)}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? 'true' : undefined}
            onClick={() => remember(l)}
            className={l === locale ? 'font-semibold text-[#1D1D1F]' : 'hover:text-[#1D1D1F] hover:underline'}
          >
            {LOCALE_NAMES[l]}
          </a>
        ))}
      </nav>
    );
  }

  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <Globe className="pointer-events-none absolute start-2.5 w-4 h-4 text-[#0071E3]" aria-hidden="true" />
      <select
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          remember(next);
          window.location.assign(hrefFor(next));
        }}
        className="appearance-none bg-transparent ps-8 pe-3 py-2 text-[13px] font-medium text-[#1D1D1F] rounded-full hover:bg-black/[0.05] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
