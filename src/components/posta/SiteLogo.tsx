'use client';

import { useState } from 'react';
import { cn } from './yardimcilar';

/** E-posta veya web adresinden yalın alan adını çıkarır (ör. yasin@kglex.com → kglex.com). */
export function domainCikar(email?: string | null, web?: string | null): string {
  const e = (email || '').trim().toLowerCase();
  if (e.includes('@')) {
    const d = e.split('@')[1]?.trim();
    if (d && d.includes('.')) return d.replace(/^www\./, '');
  }
  const w = (web || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/^www\./, '');
  return w.includes('.') ? w : '';
}

function monogram(etiket?: string | null, email?: string | null): string {
  const kaynak = (etiket || email || '?').trim();
  const parcalar = kaynak.split(/[\s—–-]+/).filter(Boolean);
  if (parcalar.length >= 2) {
    return `${parcalar[0][0] || ''}${parcalar[1][0] || ''}`.toLocaleUpperCase('tr-TR');
  }
  return (kaynak.slice(0, 2) || '?').toLocaleUpperCase('tr-TR');
}

/**
 * Hesap / site logosu:
 * 1) Hesapta özel logoUrl varsa onu kullanır.
 * 2) Yoksa /api/posta/logo?domain=... üzerinden sitenin kendi logosunu/favicon'unu getirir.
 * 3) Yüklenemezse hesap renginde temiz monogram rozetine düşer.
 */
export default function SiteLogo({
  email,
  etiket,
  renk = '#0071E3',
  logoUrl,
  imzaWeb,
  boyut = 'md',
  className,
}: {
  email?: string | null;
  etiket?: string | null;
  renk?: string | null;
  logoUrl?: string | null;
  imzaWeb?: string | null;
  boyut?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const domain = domainCikar(email, imzaWeb);
  const src = (logoUrl || '').trim() || (domain ? `/api/posta/logo?domain=${encodeURIComponent(domain)}` : '');
  const [hataliSrc, setHataliSrc] = useState<string | null>(null);
  const gorselGoster = Boolean(src) && hataliSrc !== src;

  const olcu =
    boyut === 'xs'
      ? 'w-4 h-4 rounded-[5px] text-[8px]'
      : boyut === 'sm'
        ? 'w-5 h-5 rounded-md text-[9px]'
        : boyut === 'lg'
          ? 'w-9 h-9 rounded-xl text-[13px]'
          : 'w-7 h-7 rounded-lg text-[10.5px]';

  const arkaplan = renk && /^#[0-9a-f]{6}$/i.test(renk) ? renk : '#0071E3';

  if (gorselGoster) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-white border border-black/[0.08] shadow-2xs',
          olcu,
          className,
        )}
        style={{ boxShadow: `0 0 0 1px ${arkaplan}26` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setHataliSrc(src)}
          className="w-full h-full object-contain p-[1px]"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center shrink-0 font-bold text-white tracking-tight select-none',
        olcu,
        className,
      )}
      style={{ backgroundColor: arkaplan }}
    >
      {monogram(etiket, email)}
    </span>
  );
}
