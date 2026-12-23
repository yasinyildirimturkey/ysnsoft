'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Layers,
  Cpu,
  Database,
  Cloud,
  Terminal,
  Lock,
  Zap,
  CheckCircle2,
  Network,
  Bot
} from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';

type LayerId = 'client' | 'gateway' | 'intelligence' | 'data' | 'security';

// Metinler (title, badge, tech, description) çeviri sözlüğünden aynı sırayla gelir
const LAYERS: { id: LayerId; icon: typeof Layers; color: string }[] = [
  { id: 'client', icon: Layers, color: '#0071E3' },
  { id: 'gateway', icon: Network, color: '#10B981' },
  { id: 'intelligence', icon: Bot, color: '#8B5CF6' },
  { id: 'data', icon: Database, color: '#F59E0B' },
  { id: 'security', icon: ShieldCheck, color: '#EC4899' }
];

export default function ArchitectureBlueprint() {
  const t = useT('architectureBlueprint');
  const [activeLayer, setActiveLayer] = useState<LayerId>('client');

  const layers = LAYERS.map((l, i) => ({ ...l, ...t.layers[i] }));

  const current = layers.find(l => l.id === activeLayer) || layers[0];

  return (
    <section className="py-16 sm:py-24 bg-[#F5F5F7] border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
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

        {/* Interactive Architecture Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-5xl mx-auto">

          {/* Layer Selector (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            {layers.map(layer => {
              const Icon = layer.icon;
              const isActive = activeLayer === layer.id;
              return (
                <div
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`p-4 rounded-2xl cursor-pointer border transition-all flex items-center justify-between ${
                    isActive
                      ? 'bg-white border-[#0071E3] shadow-md ring-2 ring-[#0071E3]/20 translate-x-1'
                      : 'bg-white/70 border-black/[0.06] hover:bg-white hover:border-black/[0.12]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      style={{ color: layer.color, backgroundColor: `${layer.color}15` }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#1D1D1F]">{layer.title}</h4>
                      <span className="text-[11px] text-[#6E6E73]">{layer.badge}</span>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#0071E3]' : 'bg-transparent'}`} />
                </div>
              );
            })}
          </div>

          {/* Layer Detail Blueprint Box (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="apple-card bg-white p-6 sm:p-8 border border-black/[0.08] shadow-md min-h-[420px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] mb-6">
                  <span
                    style={{ color: current.color, backgroundColor: `${current.color}15` }}
                    className="text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5"
                  >
                    <current.icon className="w-4 h-4" />
                    <span>{current.badge}</span>
                  </span>
                  <span className="text-xs text-[#6E6E73] font-medium">
                    {t.activeLabel}
                  </span>
                </div>

                <h3 className="text-2xl font-semibold text-[#1D1D1F] mb-3">
                  {current.title}
                </h3>
                <p className="text-sm text-[#515154] leading-relaxed mb-6">
                  {current.description}
                </p>

                {/* Tech Badges in this layer */}
                <div className="mb-6">
                  <span className="text-xs font-bold text-[#6E6E73] uppercase tracking-wider block mb-2.5">
                    {t.techLabel}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {current.tech.map((item, idx) => (
                      <div key={idx} className="p-3 bg-[#F5F5F7] rounded-xl border border-black/[0.04] text-xs font-semibold text-[#1D1D1F] flex items-center gap-2">
                        <CheckCircle2 style={{ color: current.color }} className="w-4 h-4 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Security & Reliability Callout */}
              <div className="p-4 bg-[#F5F5F7] rounded-2xl border border-black/[0.04] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-[#1D1D1F] font-medium">
                  <Lock className="w-4 h-4 text-[#10B981]" />
                  <span>{t.callout}</span>
                </div>
                <span className="text-[#10B981] font-semibold">{t.uptime}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
