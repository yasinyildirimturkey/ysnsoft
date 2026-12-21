'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLocale, useLocalePath, usePortfolio } from '@/i18n/I18nProvider';
import type { Locale } from '@/i18n/config';
import { isListed } from '@/data/products';

const LABELS: Record<Locale, { eyebrow: string; all: string }> = {
  tr: { eyebrow: 'Canlıda çalışan projelerimiz', all: 'Tümünü gör' },
  en: { eyebrow: 'Live systems in production', all: 'View all' },
  de: { eyebrow: 'Unsere Projekte im Live-Betrieb', all: 'Alle ansehen' },
  ru: { eyebrow: 'Работающие проекты в продакшене', all: 'Все проекты' },
  ar: { eyebrow: 'مشاريعنا العاملة فعلياً', all: 'عرض الكل' },
};

export default function LiveTrustStrip() {
  const locale = useLocale();
  const lp = useLocalePath();
  const portfolio = usePortfolio();
  const text = LABELS[locale];

  return (
    <section
      aria-label={text.eyebrow}
      className="border-y border-black/[0.06] bg-white/70 backdrop-blur-sm py-5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div className="flex items-center justify-between md:justify-start gap-2 shrink-0">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73]">
              <span className="w-2 h-2 rounded-full bg-[#0E9F6E]" aria-hidden="true" />
              {text.eyebrow}
            </span>
            <a
              href={lp('/projeler')}
              className="md:hidden text-xs font-semibold text-[#0071E3] hover:underline"
            >
              {text.all}
            </a>
          </div>

          <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {portfolio.filter(isListed).map((item) => (
              <a
                key={item.id}
                href={lp(`/projeler/${item.id}`)}
                className="group shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F5F5F7] hover:bg-white border border-black/[0.06] hover:border-[#0071E3]/35 text-xs font-medium text-[#1D1D1F] shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-xs transition-all"
              >
                <span className="font-semibold">{item.name}</span>
                <span className="text-[11px] text-[#6E6E73] hidden sm:inline" dir="ltr">
                  {item.displayDomain}
                </span>
                <ArrowUpRight
                  className="w-3 h-3 text-[#6E6E73] group-hover:text-[#0071E3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>

          <a
            href={lp('/projeler')}
            className="hidden md:inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0071E3] hover:underline whitespace-nowrap"
          >
            {text.all}
          </a>
        </div>
      </div>
    </section>
  );
}
