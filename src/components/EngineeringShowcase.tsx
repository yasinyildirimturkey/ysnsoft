'use client';

import React, { useState } from 'react';
import { ShieldCheck, Activity, Cpu } from 'lucide-react';
import ArchitectureBlueprint from '@/components/ArchitectureBlueprint';
import CodeRadar from '@/components/CodeRadar';
import TechStack from '@/components/TechStack';
import { useLocale } from '@/i18n/I18nProvider';
import type { Locale } from '@/i18n/config';

type TabId = 'blueprint' | 'radar' | 'stack';

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    lead: string;
    tabs: { id: TabId; label: string }[];
  }
> = {
  tr: {
    eyebrow: 'Mühendislik & Altyapı',
    title: 'Kurumsal ölçekte mimari, güvenlik ve teknoloji',
    lead: 'Sistemlerimizi ayakta tutan katmanlı bulut mimarisini, kod kalite standartlarımızı ve modern teknoloji yığınımızı tek ekranda inceleyin.',
    tabs: [
      { id: 'blueprint', label: 'Bulut Mimarisi & Güvenlik' },
      { id: 'radar', label: 'Kod Radarı & Performans' },
      { id: 'stack', label: 'Teknoloji Yığını' },
    ],
  },
  en: {
    eyebrow: 'Engineering & Infrastructure',
    title: 'Enterprise-grade architecture, security and stack',
    lead: 'Explore our layered cloud architecture, code quality radar and modern technology stack in one focused view.',
    tabs: [
      { id: 'blueprint', label: 'Cloud Architecture & Security' },
      { id: 'radar', label: 'Code Radar & Performance' },
      { id: 'stack', label: 'Technology Stack' },
    ],
  },
  de: {
    eyebrow: 'Engineering & Infrastruktur',
    title: 'Architektur, Sicherheit und Technologie auf Enterprise-Niveau',
    lead: 'Entdecken Sie unsere Cloud-Architektur, unseren Code-Qualitätsradar und unseren modernen Technologie-Stack an einem Ort.',
    tabs: [
      { id: 'blueprint', label: 'Cloud-Architektur & Sicherheit' },
      { id: 'radar', label: 'Code-Radar & Leistung' },
      { id: 'stack', label: 'Technologie-Stack' },
    ],
  },
  ru: {
    eyebrow: 'Инженерия и инфраструктура',
    title: 'Архитектура, безопасность и стек корпоративного уровня',
    lead: 'Изучите нашу облачную архитектуру, радар качества кода и современный стек технологий в одном компактном разделе.',
    tabs: [
      { id: 'blueprint', label: 'Облачная архитектура' },
      { id: 'radar', label: 'Радар кода' },
      { id: 'stack', label: 'Технологический стек' },
    ],
  },
  ar: {
    eyebrow: 'الهندسة والبنية التحتية',
    title: 'معمارية وأمن وتقنيات بمستوى المؤسسات',
    lead: 'استكشف بنيتنا السحابية متعددة الطبقات ومؤشرات جودة الشيفرة ومجموعة التقنيات الحديثة في عرض واحد منظّم.',
    tabs: [
      { id: 'blueprint', label: 'المعمارية والأمن السحابي' },
      { id: 'radar', label: 'رادار جودة الشيفرة' },
      { id: 'stack', label: 'التقنيات المستخدمة' },
    ],
  },
};

const ICONS: Record<TabId, typeof ShieldCheck> = {
  blueprint: ShieldCheck,
  radar: Activity,
  stack: Cpu,
};

export default function EngineeringShowcase() {
  const locale = useLocale();
  const c = COPY[locale];
  const [active, setActive] = useState<TabId>('blueprint');

  return (
    <section id="architecture" className="bg-[#F5F5F7] pt-16 sm:pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="section-eyebrow">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.eyebrow}</span>
          </div>
          <h2 className="section-title">{c.title}</h2>
          <p className="section-lead">{c.lead}</p>
        </div>

        {/* Apple tarzı sekmeli kontrol çubuğu */}
        <div className="flex justify-center mb-2">
          <div
            role="tablist"
            aria-label={c.eyebrow}
            className="inline-flex flex-wrap justify-center items-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-white border border-black/[0.08] shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)]"
          >
            {c.tabs.map((tab) => {
              const Icon = ICONS[tab.id];
              const selected = active === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl sm:rounded-full text-[13px] font-semibold transition-all ${
                    selected
                      ? 'bg-[#1D1D1F] text-white shadow-sm'
                      : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${selected ? 'text-[#38BDF8]' : 'text-[#6E6E73]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Seçili sekme içeriği */}
      <div role="tabpanel" className="animate-in fade-in duration-200">
        {active === 'blueprint' && <ArchitectureBlueprint />}
        {active === 'radar' && <CodeRadar />}
        {active === 'stack' && <TechStack />}
      </div>
    </section>
  );
}
