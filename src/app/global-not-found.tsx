import type { Metadata } from 'next';
import RootDocument from '@/components/RootDocument';
import { LOCALE_NAMES, LOCALES, localePath } from '@/i18n/config';

/**
 * Hiçbir sayfaya uymayan adresler için 404. Diller ayrı kök düzen kullandığından tek bir düzen yoktur;
 * bu sayfa kendi <html>'ini RootDocument ile çizer. Next.js 404'e otomatik "noindex" ekler.
 */
export const metadata: Metadata = {
  title: 'Sayfa bulunamadı | Page not found | YSNSOFT',
};

export default function GlobalNotFound() {
  return (
    <RootDocument locale="tr">
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p className="text-sm font-semibold text-[#0071E3]">404</p>
          <h1 className="text-3xl font-semibold tracking-tight mt-2">Sayfa bulunamadı</h1>
          <p className="text-[#515154] mt-2" lang="en">Page not found</p>
          <nav className="flex flex-wrap justify-center gap-3 mt-8 text-sm">
            {LOCALES.map((l) => (
              <a
                key={l}
                href={localePath(l, '/')}
                hrefLang={l}
                lang={l}
                className="apple-pill-btn-secondary px-4 py-2"
              >
                {LOCALE_NAMES[l]}
              </a>
            ))}
          </nav>
        </div>
      </main>
    </RootDocument>
  );
}
