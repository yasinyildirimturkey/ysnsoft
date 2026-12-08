'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Check,
  Clock,
  ShieldCheck,
  Cpu,
  MessageCircle
} from 'lucide-react';
import { useLocale, useT } from '@/i18n/I18nProvider';
import { LOCALE_TAGS, type Locale } from '@/i18n/config';
import { fmt, plural } from '@/i18n/format';

const WHATSAPP_CTA: Record<Locale, string> = {
  tr: 'Özeti WhatsApp ile Gönder',
  en: 'Send Summary via WhatsApp',
  de: 'Übersicht per WhatsApp senden',
  ru: 'Отправить расчёт в WhatsApp',
  ar: 'أرسل الملخص عبر واتساب',
};

interface ProjectCalculatorProps {
  onConfigureSubmit: (summary: string) => void;
}

// Adlar, açıklamalar ve önerilen yığın metinleri çeviri sözlüğünden aynı sırayla gelir
const PROJECT_TYPES = [
  { id: 'kglex', baseWeeks: 4 },
  { id: 'hg', baseWeeks: 3 },
  { id: 'harita', baseWeeks: 5 },
  { id: 'panelde', baseWeeks: 6 },
  { id: 'ecommerce', baseWeeks: 4 },
  { id: 'tourism', baseWeeks: 4 },
  { id: 'custom', baseWeeks: 6 }
];

const SCALES = [
  { id: 'startup', multiplier: 1 },
  { id: 'growth', multiplier: 1.3 },
  { id: 'enterprise', multiplier: 1.8 }
];

const ADDONS = [
  { id: 'ai-bot', weeks: 1 },
  { id: 'payment-efat', weeks: 1 },
  { id: 'mobile-app', weeks: 3 },
  { id: 'multilang', weeks: 0.5 },
  { id: 'data-migration', weeks: 0.5 },
  { id: 'sla', weeks: 0 }
];

export default function ProjectCalculator({ onConfigureSubmit }: ProjectCalculatorProps) {
  const t = useT('projectCalculator');
  const locale = useLocale();
  const [selectedType, setSelectedType] = useState<string>('kglex');
  const [selectedScale, setSelectedScale] = useState<string>('growth');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['payment-efat', 'ai-bot']);

  const projectTypes = PROJECT_TYPES.map((p, i) => ({ ...p, ...t.types[i] }));
  const scales = SCALES.map((s, i) => ({ ...s, ...t.scales[i] }));
  const addons = ADDONS.map((a, i) => ({ ...a, name: t.addons[i] }));

  const toggleAddon = (addonId: string) => {
    setSelectedAddons(prev =>
      prev.includes(addonId)
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const currentType = projectTypes.find(p => p.id === selectedType) || projectTypes[0];
  const currentScale = scales.find(s => s.id === selectedScale) || scales[1];

  const addonWeeks = selectedAddons.reduce((acc, id) => {
    const addon = addons.find(a => a.id === id);
    return acc + (addon ? addon.weeks : 0);
  }, 0);

  const estimatedWeeks = Math.round((currentType.baseWeeks + addonWeeks) * currentScale.multiplier);

  const buildSummary = () => {
    const addonNames = selectedAddons.map(id => addons.find(a => a.id === id)?.name).filter(Boolean);
    return fmt(t.summary, {
      type: currentType.name,
      scale: currentScale.name,
      addons: addonNames.join(', '),
      weeks: estimatedWeeks
    });
  };

  const handleProceed = () => {
    onConfigureSubmit(buildSummary());
  };

  const whatsappUrl = `https://wa.me/905327255098?text=${encodeURIComponent(buildSummary())}`;

  return (
    <section id="calculator" className="py-16 sm:py-24 bg-white border-y border-black/[0.06]">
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

        {/* Configurator Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Choices (7 Cols) */}
          <div className="lg:col-span-7 space-y-8">

            {/* Step 1: Project Type */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#6E6E73] block mb-3">
                {t.step1}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {projectTypes.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`p-4 rounded-2xl text-start border transition-all ${
                      selectedType === type.id
                        ? 'bg-[#F5F5F7] border-[#0071E3] ring-2 ring-[#0071E3]/20'
                        : 'bg-white border-black/[0.08] hover:border-black/[0.2]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-[#1D1D1F]">{type.name}</span>
                      {selectedType === type.id && (
                        <span className="w-5 h-5 rounded-full bg-[#0071E3] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#6E6E73]">{fmt(t.recommended, { stack: type.recommendedStack.split('+')[0] })}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Company Scale */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#6E6E73] block mb-3">
                {t.step2}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {scales.map(scale => (
                  <button
                    key={scale.id}
                    onClick={() => setSelectedScale(scale.id)}
                    className={`p-4 rounded-2xl text-start border transition-all ${
                      selectedScale === scale.id
                        ? 'bg-[#F5F5F7] border-[#0071E3] ring-2 ring-[#0071E3]/20'
                        : 'bg-white border-black/[0.08] hover:border-black/[0.2]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#1D1D1F] block mb-1">{scale.name}</span>
                    <span className="text-xs text-[#6E6E73] leading-tight block">{scale.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Add-on Modules */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#6E6E73] block mb-3">
                {t.step3}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addons.map(addon => {
                  const isChecked = selectedAddons.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      className={`p-3.5 rounded-2xl cursor-pointer border flex items-center justify-between transition-all ${
                        isChecked
                          ? 'bg-[#F5F5F7] border-[#0071E3]/60'
                          : 'bg-white border-black/[0.08] hover:border-black/[0.15]'
                      }`}
                    >
                      <span className="text-xs font-medium text-[#1D1D1F]">{addon.name}</span>
                      <div className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                        isChecked ? 'bg-[#0071E3] border-[#0071E3] text-white' : 'border-black/20 bg-white'
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column: Dynamic Output Card (5 Cols) */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="apple-card p-6 sm:p-8 bg-[#F5F5F7] border border-black/[0.08]">
              <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  {t.summaryTitle}
                </span>
                <span className="text-xs font-semibold text-[#10B981] bg-[#10B981]/10 px-2.5 py-0.5 rounded-full">
                  {t.ready}
                </span>
              </div>

              {/* Selected Type & Scale */}
              <div className="mb-6">
                <span className="text-xs text-[#6E6E73]">{t.selectedInfra}</span>
                <h4 className="text-xl font-semibold text-[#1D1D1F] mt-0.5">{currentType.name}</h4>
                <p className="text-xs text-[#515154] mt-1">{currentScale.name}</p>
              </div>

              {/* Estimated Timeline */}
              <div className="bg-white p-4 rounded-2xl border border-black/[0.06] mb-6 shadow-xs">
                <div className="flex items-center gap-2 text-xs text-[#6E6E73] mb-1">
                  <Clock className="w-4 h-4 text-[#0071E3]" />
                  <span>{t.timelineLabel}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F]">
                  {plural(LOCALE_TAGS[locale], estimatedWeeks + 1, t.weeksRange, { min: estimatedWeeks - 1, max: estimatedWeeks + 1 })}
                </div>
                <p className="text-[11px] text-[#6E6E73] mt-1">
                  {t.timelineNote}
                </p>
              </div>

              {/* Architecture Blueprint */}
              <div className="bg-white p-4 rounded-2xl border border-black/[0.06] mb-6 shadow-xs">
                <div className="flex items-center gap-2 text-xs text-[#6E6E73] mb-1">
                  <Cpu className="w-4 h-4 text-[#8B5CF6]" />
                  <span>{t.stackLabel}</span>
                </div>
                <p className="text-xs font-semibold text-[#1D1D1F] mt-1">
                  {currentType.recommendedStack}
                </p>
                <div className="flex items-center gap-1.5 mt-2 text-[11px] text-[#10B981] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.stackNote}</span>
                </div>
              </div>

              {/* CTA Actions */}
              <div className="space-y-2.5">
                <button
                  onClick={handleProceed}
                  className="w-full apple-pill-btn py-4 text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-[#0071E3]/25"
                >
                  <span>{t.cta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full apple-pill-btn-secondary py-3 text-xs font-semibold flex items-center justify-center gap-2 border border-black/[0.08] bg-white hover:bg-emerald-50/70 hover:border-emerald-300/70 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                  <span>{WHATSAPP_CTA[locale]}</span>
                </a>
              </div>

              <p className="text-center text-[11px] text-[#6E6E73] mt-3">
                {t.ctaNote}
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
