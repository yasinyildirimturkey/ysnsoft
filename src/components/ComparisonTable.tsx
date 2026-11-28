'use client';

import React from 'react';
import { Check, X, Sparkles, Scale, Compass, Layers } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';

export default function ComparisonTable() {
  const t = useT('comparisonTable');
  const comparisonItems = t.items;

  return (
    <section className="py-16 sm:py-24 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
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

        {/* Comparison Table Card */}
        <div className="apple-card bg-white p-6 sm:p-10 border border-black/[0.07] overflow-x-auto shadow-sm">
          <table className="w-full text-start border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-black/[0.08]">
                <th className="pb-5 text-sm font-semibold text-[#6E6E73] uppercase tracking-wider w-1/3">
                  {t.colCriterion}
                </th>
                <th className="pb-5 text-sm font-semibold text-[#6E6E73] w-1/3">
                  {t.colTraditional}
                </th>
                <th className="pb-5 text-sm font-bold text-[#0071E3] w-1/3 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0071E3]" />
                  {t.colYsnsoft}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] text-sm">
              {comparisonItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#F5F5F7]/50 transition-colors">
                  <td className="py-4.5 font-semibold text-[#1D1D1F] pe-4">
                    {item.feature}
                  </td>
                  <td className="py-4.5 text-[#515154] pe-4 flex items-center gap-2">
                    <X className="w-4 h-4 text-[#FF5F56] shrink-0" />
                    <span>{item.traditional}</span>
                  </td>
                  <td className="py-4.5 text-[#1D1D1F] font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </div>
                      <span className="text-[#1D1D1F]">{item.ysnsoft}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
}
