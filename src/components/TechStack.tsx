'use client';

import React from 'react';
import { TECH_STACK_ITEMS } from '@/data/products';
import { Zap, ShieldCheck, Sparkles, Terminal, Code2, Server, Database, Cloud } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';

export default function TechStack() {
  const t = useT('techStack');
  return (
    <section id="tech-stack" className="py-16 sm:py-24 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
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

        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="apple-card p-6 sm:p-8 bg-white border border-black/[0.06]">
            <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-[#1D1D1F] mb-2">
              {t.pillars[0].title}
            </h3>
            <p className="text-sm text-[#515154] leading-relaxed">
              {t.pillars[0].desc}
            </p>
          </div>

          <div className="apple-card p-6 sm:p-8 bg-white border border-black/[0.06]">
            <div className="w-12 h-12 rounded-2xl bg-[#10B981]/10 text-[#10B981] flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-[#1D1D1F] mb-2">
              {t.pillars[1].title}
            </h3>
            <p className="text-sm text-[#515154] leading-relaxed">
              {t.pillars[1].desc}
            </p>
          </div>

          <div className="apple-card p-6 sm:p-8 bg-white border border-black/[0.06]">
            <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center mb-6">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-[#1D1D1F] mb-2">
              {t.pillars[2].title}
            </h3>
            <p className="text-sm text-[#515154] leading-relaxed">
              {t.pillars[2].desc}
            </p>
          </div>
        </div>

        {/* Tech Badges Grid */}
        <div className="bg-white rounded-3xl p-8 border border-black/[0.07] shadow-sm">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">
              {t.badgesTitle}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TECH_STACK_ITEMS.map((item, idx) => (
              <div 
                key={idx} 
                className="p-4 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] hover:border-black/[0.12] transition-all flex items-center gap-3.5 group"
              >
                <div className="w-10 h-10 shrink-0 rounded-xl bg-white flex items-center justify-center text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors shadow-xs">
                  {idx % 4 === 0 && <Code2 className="w-5 h-5" />}
                  {idx % 4 === 1 && <Terminal className="w-5 h-5" />}
                  {idx % 4 === 2 && <Database className="w-5 h-5" />}
                  {idx % 4 === 3 && <Cloud className="w-5 h-5" />}
                </div>
                {/* min-w-0 + hyphens: Almanca uzun bileşik kelimeler dar kartta taşmasın */}
                <div className="min-w-0 hyphens-auto break-words">
                  <h4 className="text-sm font-semibold text-[#1D1D1F]">{item.name}</h4>
                  <p className="text-xs text-[#6E6E73]">{t.itemDescs[idx] ?? item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
