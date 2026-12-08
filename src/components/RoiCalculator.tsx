'use client';

import React, { useState } from 'react';
import { Calculator, ArrowRight, TrendingUp, Clock, DollarSign, Sparkles, MessageCircle } from 'lucide-react';
import { useT, useLocale } from '@/i18n/I18nProvider';
import { LOCALE_TAGS, type Locale } from '@/i18n/config';
import { fmt, plural } from '@/i18n/format';

const WHATSAPP_CTA: Record<Locale, string> = {
  tr: 'ROI Özetini WhatsApp’a Gönder',
  en: 'Send ROI Summary via WhatsApp',
  de: 'ROI-Übersicht per WhatsApp senden',
  ru: 'Отправить ROI в WhatsApp',
  ar: 'أرسل ملخص العائد عبر واتساب',
};

interface RoiCalculatorProps {
  onOpenContact: (summary?: string) => void;
}

export default function RoiCalculator({ onOpenContact }: RoiCalculatorProps) {
  const t = useT('roiCalculator');
  const locale = useLocale();
  const localeTag = LOCALE_TAGS[locale];
  const [employees, setEmployees] = useState(25);
  const [monthlyTransactions, setMonthlyTransactions] = useState(2500);

  // Dynamic calculations based on industry operational research
  // Average employee spends ~6 hours/week on manual data entry/invoicing/reporting
  // YSNSOFT SaaS automates ~65% of this.
  const hoursSavedPerYear = Math.round(employees * 52 * 4);
  const costSavingsPerYear = Math.round(hoursSavedPerYear * 220); // ~₺220/hour avg employer cost
  const roiMonths = (costSavingsPerYear > 400000) ? t.roiFast : t.roiSlow;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(localeTag, { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </div>
          <h2 className="section-title">
            {t.titleA} <br />
            <span>{t.titleB}</span>
          </h2>
          <p className="section-lead">
            {t.lead}
          </p>
        </div>

        {/* Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-5xl mx-auto">

          {/* Sliders (7 Cols) */}
          <div className="lg:col-span-7 apple-card p-6 sm:p-8 bg-[#F5F5F7] border border-black/[0.07] space-y-8">

            {/* Slider 1: Employees */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-[#1D1D1F]">
                  {t.employeesLabel}
                </span>
                <span className="text-base font-bold text-[#0071E3] bg-white px-3 py-1 rounded-full border border-black/[0.06] shadow-2xs">
                  {plural(localeTag, employees, t.people, { n: employees })}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={250}
                step={5}
                value={employees}
                onChange={e => setEmployees(Number(e.target.value))}
                className="w-full accent-[#0071E3] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#6E6E73] mt-1.5">
                <span>{t.peopleMin}</span>
                <span>{t.peopleMid}</span>
                <span>{t.peopleMax}</span>
              </div>
            </div>

            {/* Slider 2: Monthly Transactions */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-[#1D1D1F]">
                  {t.transactionsLabel}
                </span>
                <span className="text-base font-bold text-[#0071E3] bg-white px-3 py-1 rounded-full border border-black/[0.06] shadow-2xs">
                  {plural(localeTag, monthlyTransactions, t.units, { n: monthlyTransactions.toLocaleString(localeTag) })}
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={30000}
                step={200}
                value={monthlyTransactions}
                onChange={e => setMonthlyTransactions(Number(e.target.value))}
                className="w-full accent-[#0071E3] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#6E6E73] mt-1.5">
                <span>{fmt(t.transactions, { n: (200).toLocaleString(localeTag) })}</span>
                <span>{fmt(t.transactions, { n: (15000).toLocaleString(localeTag) })}</span>
                <span>{fmt(t.transactionsMax, { n: (30000).toLocaleString(localeTag) })}</span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border border-black/[0.06] text-xs text-[#515154] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0071E3] shrink-0" />
              <span>
                {t.note}
              </span>
            </div>

          </div>

          {/* Results Output (5 Cols) */}
          <div className="lg:col-span-5 apple-card p-6 sm:p-8 bg-white border border-black/[0.08] shadow-md">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E6E73] block mb-4">
              {t.resultsTitle}
            </span>

            <div className="space-y-5 mb-8">
              <div className="bg-[#F5F5F7] p-4 rounded-2xl border border-black/[0.04]">
                <div className="flex items-center gap-2 text-xs text-[#6E6E73] mb-1">
                  <DollarSign className="w-4 h-4 text-[#10B981]" />
                  <span>{t.gainLabel}</span>
                </div>
                <div className="text-3xl font-bold text-[#10B981] tracking-tight">
                  {formatCurrency(costSavingsPerYear)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F5F5F7] p-3.5 rounded-2xl border border-black/[0.04]">
                  <div className="flex items-center gap-1.5 text-xs text-[#6E6E73] mb-1">
                    <Clock className="w-3.5 h-3.5 text-[#0071E3]" />
                    <span>{t.timeLabel}</span>
                  </div>
                  <div className="text-xl font-bold text-[#1D1D1F]">
                    {plural(localeTag, hoursSavedPerYear, t.hours, { n: hoursSavedPerYear.toLocaleString(localeTag) })}
                  </div>
                </div>

                <div className="bg-[#F5F5F7] p-3.5 rounded-2xl border border-black/[0.04]">
                  <div className="flex items-center gap-1.5 text-xs text-[#6E6E73] mb-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>{t.roiLabel}</span>
                  </div>
                  <div className="text-xl font-bold text-[#1D1D1F]">
                    {roiMonths}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => onOpenContact(fmt(t.summary, { employees, transactions: monthlyTransactions, savings: formatCurrency(costSavingsPerYear) }))}
                className="w-full apple-pill-btn py-3.5 text-sm font-medium flex items-center justify-center gap-2 shadow-md shadow-[#0071E3]/20"
              >
                <span>{t.cta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <a
                href={`https://wa.me/905327255098?text=${encodeURIComponent(
                  fmt(t.summary, { employees, transactions: monthlyTransactions, savings: formatCurrency(costSavingsPerYear) })
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full apple-pill-btn-secondary py-3 text-xs font-semibold flex items-center justify-center gap-2 border border-black/[0.08] bg-[#F5F5F7] hover:bg-emerald-50/70 hover:border-emerald-300/70 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                <span>{WHATSAPP_CTA[locale]}</span>
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
