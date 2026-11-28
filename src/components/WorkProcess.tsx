'use client';

import React, { useState } from 'react';
import {
  Search,
  Palette,
  Code2,
  Rocket,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { fmt } from '@/i18n/format';

// Metinler (title, badge, summary, deliverables) çeviri sözlüğünden aynı sırayla gelir
const STEPS = [
  { step: '01', icon: Search, color: '#0071E3' },
  { step: '02', icon: Palette, color: '#8B5CF6' },
  { step: '03', icon: Code2, color: '#10B981' },
  { step: '04', icon: Rocket, color: '#F59E0B' }
];

export default function WorkProcess({ onOpenContact }: { onOpenContact: () => void }) {
  const t = useT('workProcess');
  const [activeStep, setActiveStep] = useState(0);

  const steps = STEPS.map((s, i) => ({ ...s, ...t.steps[i] }));

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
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

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const isSelected = activeStep === idx;
            return (
              <div
                key={idx}
                onClick={() => setActiveStep(idx)}
                className={`apple-card p-6 cursor-pointer border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white border-[#0071E3] ring-2 ring-[#0071E3]/20 shadow-md -translate-y-1'
                    : 'bg-[#F5F5F7] border-black/[0.06] hover:bg-white hover:border-black/[0.12]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold tracking-tight text-[#1D1D1F]">
                      {s.step}
                    </span>
                    <span
                      style={{ color: s.color, backgroundColor: `${s.color}15` }}
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                    >
                      {s.badge}
                    </span>
                  </div>

                  <div
                    style={{ color: s.color, backgroundColor: `${s.color}15` }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-base font-semibold text-[#1D1D1F] mb-2">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#515154] leading-relaxed mb-4">
                    {s.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/[0.05] text-[11px] font-semibold flex items-center gap-1 text-[#0071E3]">
                  <span>{t.seeDetails}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Step Detailed Showcase Box */}
        <div className="apple-card bg-[#F5F5F7] p-6 sm:p-8 border border-black/[0.07] max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.06] mb-6">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-white bg-[#1D1D1F] px-3 py-1 rounded-full">
                {fmt(t.stepLabel, { step: steps[activeStep].step })}
              </span>
              <h4 className="text-lg font-semibold text-[#1D1D1F]">
                {fmt(t.deliverablesTitle, { title: steps[activeStep].title })}
              </h4>
            </div>
            <span className="text-xs text-[#10B981] font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.guarantee}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {steps[activeStep].deliverables.map((item, i) => (
              <div key={i} className="bg-white p-3.5 rounded-xl border border-black/[0.04] shadow-2xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    style={{ color: steps[activeStep].color }}
                    className="w-4 h-4 shrink-0 mt-0.5"
                  />
                  <span className="text-xs font-medium text-[#1D1D1F] leading-snug">{item}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-black/[0.06]">
            <span className="text-xs text-[#515154]">
              {t.ctaText}
            </span>
            <button
              onClick={onOpenContact}
              className="apple-pill-btn px-6 py-2.5 text-xs font-medium whitespace-nowrap"
            >
              {t.ctaButton}
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
