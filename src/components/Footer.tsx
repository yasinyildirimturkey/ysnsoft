'use client';

import React from 'react';
import { Layers, ArrowRight, MessageCircle, Mail, Phone } from 'lucide-react';
import { useT, useLocale, useLocalePath, usePortfolio } from '@/i18n/I18nProvider';
import LanguageSwitcher from '@/i18n/LanguageSwitcher';
import { SERVICE_LINKS_TR } from '@/data/intent-links';

interface FooterProps {
  onOpenContact: (productName?: string) => void;
  onScrollTo: (id: string) => void;
}

export default function Footer({ onOpenContact, onScrollTo }: FooterProps) {
  const t = useT('footer');
  const locale = useLocale();
  const lp = useLocalePath();
  const PORTFOLIO = usePortfolio();
  return (
    <footer className="bg-[#F5F5F7] border-t border-black/[0.08] pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* High Conversion Banner (Apple CTA) */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-black/[0.08] shadow-sm mb-20 text-center max-w-4xl mx-auto">
          <span className="text-xs font-semibold text-[#0071E3] uppercase tracking-wider block mb-3">
            {t.eyebrow}
          </span>
          <h3 className="text-3xl sm:text-4xl font-semibold text-[#1D1D1F] tracking-tight mb-4">
            {t.title}
          </h3>
          <p className="text-base text-[#515154] max-w-xl mx-auto mb-8 font-normal">
            {t.lead}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onOpenContact()}
              className="w-full sm:w-auto apple-pill-btn px-8 py-4 text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-[#0071E3]/20"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <a
              href="https://wa.me/905327255098"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto apple-pill-btn-secondary px-6 py-4 text-sm font-medium flex items-center justify-center gap-2 border border-black/[0.08]"
            >
              <MessageCircle className="w-4 h-4 text-[#10B981]" />
              <span>{t.ctaWhatsapp}</span>
            </a>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16 text-xs text-[#515154]">
          
          {/* Brand Info (2 Cols) */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#1D1D1F] flex items-center justify-center text-white">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-base tracking-tight text-[#1D1D1F]">
                YSN<span className="text-[#0071E3]">SOFT</span>
              </span>
            </div>
            <p className="leading-relaxed text-[#6E6E73] max-w-sm mb-3">
              {t.about}
            </p>
            <div className="text-xs text-[#1D1D1F] font-semibold mb-3 flex flex-col gap-1">
              <a href="tel:05327255098" className="hover:text-blue-600 transition-colors">
                📞 <span dir="ltr">{t.phone}</span>
              </a>
              <span className="text-[#6E6E73] font-normal text-[11px]">
                📍 {t.address} • <span dir="ltr">destek@ysnsoft.com</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#10B981] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span>{t.live}</span>
            </div>
          </div>

          {/* Col 1: Canlı Ürünlerimiz */}
          <div>
            <h5 className="font-semibold text-[#1D1D1F] mb-3 text-xs tracking-wider uppercase">
              {t.productsTitle}
            </h5>
            <ul className="space-y-2.5">
              {PORTFOLIO.map((p) => (
                <li key={p.id}>
                  <a href={lp(`/projeler/${p.id}`)} className="hover:text-[#1D1D1F] transition-colors">
                    {p.name}
                  </a>
                </li>
              ))}
              <li>
                <a href={lp('/projeler')} className="text-[#0071E3] font-semibold hover:underline">
                  {t.allProjects}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 2: Çözümlerimiz */}
          <div>
            <h5 className="font-semibold text-[#1D1D1F] mb-3 text-xs tracking-wider uppercase">
              {t.solutionsTitle}
            </h5>
            <ul className="space-y-2.5">
              {/* Hizmet sayfaları tr/en/de yazıldı; başlık listesi yalnız Türkçe istemciye gönderilir */}
              {locale === 'tr' && SERVICE_LINKS_TR.map((i) => (
                <li key={i.slug}>
                  <a href={`/hizmetler/${i.slug}`} className="hover:text-[#1D1D1F] transition-colors">
                    {i.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={locale === 'tr' ? '/hizmetler' : locale === 'de' ? '/de/leistungen' : '/en/services'}
                  className="text-[#0071E3] font-semibold hover:underline"
                >
                  {t.allServices}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Kurumsal */}
          <div>
            <h5 className="font-semibold text-[#1D1D1F] mb-3 text-xs tracking-wider uppercase">
              {t.companyTitle}
            </h5>
            <ul className="space-y-2.5">
              {/* 0: hakkımızda (sayfa içi), 1: KVKK, 2: gizlilik politikası */}
              {t.company.map((item, idx) => (
                <li key={item}>
                  {idx > 0 ? (
                    <a href={`${lp('/gizlilik')}${idx === 1 ? '#haklar' : ''}`} className="hover:text-[#1D1D1F] transition-colors">
                      {item}
                    </a>
                  ) : (
                  <button
                    type="button"
                    onClick={() => onScrollTo('hero')}
                    className="hover:text-[#1D1D1F] transition-colors text-start"
                  >
                    {item}
                  </button>
                  )}
                </li>
              ))}
              <li>
                <a href={lp('/blog')} className="hover:text-[#1D1D1F] transition-colors flex items-center gap-1.5">
                  <span>{t.blog}</span>
                  <span className="text-[11px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-semibold">{t.badgeNew}</span>
                </a>
              </li>
              <li>
                <a href="/admin" className="text-[#0071E3] font-semibold hover:underline flex items-center gap-1">
                  <span>{t.admin}</span>
                  <span className="text-[11px] bg-[#0071E3]/10 px-1.5 py-0.5 rounded">{t.badgeLogin}</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#6E6E73] gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-x-6 gap-y-3">
            <p>{t.copyright}</p>
            <LanguageSwitcher locale={locale} variant="inline" label={t.language} />
          </div>
          <div className="flex items-center gap-6">
            <span>{t.infra}</span>
            <span>Designed with Apple Minimalist Philosophy</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
