'use client';

import React, { useEffect, useState } from 'react';
import { Layers, Globe, Plus, Calculator, LogIn, LayoutDashboard } from 'lucide-react';
import { useLocale } from '@/i18n/I18nProvider';
import type { Locale } from '@/i18n/config';

interface MobileBottomNavProps {
  onOpenContact: () => void;
  onScrollTo: (id: string) => void;
}

const LABELS: Record<
  Locale,
  {
    nav: string;
    products: string;
    live: string;
    cta: string;
    price: string;
    login: string;
    panel: string;
  }
> = {
  tr: {
    nav: 'Alt mobil menü',
    products: 'Ürünler',
    live: 'Canlı',
    cta: 'Teklif Al',
    price: 'Fiyat',
    login: 'Giriş',
    panel: 'Panel',
  },
  en: {
    nav: 'Mobile bottom menu',
    products: 'Products',
    live: 'Live',
    cta: 'Get Quote',
    price: 'Pricing',
    login: 'Sign in',
    panel: 'Console',
  },
  de: {
    nav: 'Mobiles Menü unten',
    products: 'Produkte',
    live: 'Live',
    cta: 'Angebot',
    price: 'Preise',
    login: 'Login',
    panel: 'Panel',
  },
  ru: {
    nav: 'Нижнее мобильное меню',
    products: 'Продукты',
    live: 'Сайты',
    cta: 'Заявка',
    price: 'Цены',
    login: 'Вход',
    panel: 'Панель',
  },
  ar: {
    nav: 'القائمة السفلية للجوال',
    products: 'المنتجات',
    live: 'مباشر',
    cta: 'عرض سعر',
    price: 'الأسعار',
    login: 'دخول',
    panel: 'اللوحة',
  },
};

export default function MobileBottomNav({ onOpenContact, onScrollTo }: MobileBottomNavProps) {
  const locale = useLocale();
  const t = LABELS[locale];
  const [activeId, setActiveId] = useState<string>('products');
  const [oturumlu, setOturumlu] = useState(false);

  useEffect(() => {
    let iptal = false;
    fetch('/api/admin/session', { cache: 'no-store', credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d) => {
        if (!iptal) setOturumlu(Boolean(d?.authenticated));
      })
      .catch(() => {
        if (!iptal) setOturumlu(false);
      });
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    const ids = ['products', 'live-sites', 'calculator'] as const;
    let frame = 0;

    const update = () => {
      frame = 0;
      const probe = window.scrollY + window.innerHeight * 0.4;
      let current = 'products';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= probe) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const itemClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
      active ? 'text-[#0071E3] font-semibold' : 'text-[#6E6E73] active:text-[#1D1D1F]'
    }`;

  return (
    <nav
      aria-label={t.nav}
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-xl backdrop-saturate-150 border-t border-black/[0.08] shadow-[0_-8px_28px_-12px_rgba(0,0,0,0.12)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-end h-[60px] max-w-lg mx-auto px-1">
        <button
          type="button"
          onClick={() => onScrollTo('products')}
          aria-current={activeId === 'products' ? 'true' : undefined}
          className={itemClass(activeId === 'products')}
        >
          <Layers className="w-[20px] h-[20px]" aria-hidden="true" />
          <span className="truncate max-w-full">{t.products}</span>
        </button>

        <button
          type="button"
          onClick={() => onScrollTo('live-sites')}
          aria-current={activeId === 'live-sites' ? 'true' : undefined}
          className={itemClass(activeId === 'live-sites')}
        >
          <Globe className="w-[20px] h-[20px]" aria-hidden="true" />
          <span className="truncate max-w-full">{t.live}</span>
        </button>

        {/* Merkez yükseltilmiş aksiyon düğmesi */}
        <div className="flex flex-col items-center justify-end pb-1.5">
          <button
            type="button"
            onClick={onOpenContact}
            aria-label={t.cta}
            className="-mt-6 w-14 h-14 rounded-full bg-[#0071E3] hover:bg-[#0066CC] active:scale-95 text-white flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(0,113,227,0.55)] ring-4 ring-white transition-transform"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onScrollTo('calculator')}
          aria-current={activeId === 'calculator' ? 'true' : undefined}
          className={itemClass(activeId === 'calculator')}
        >
          <Calculator className="w-[20px] h-[20px]" aria-hidden="true" />
          <span className="truncate max-w-full">{t.price}</span>
        </button>

        <a
          href={oturumlu ? '/admin' : '/admin/login'}
          className={itemClass(false)}
        >
          <span className="relative">
            {oturumlu ? (
              <>
                <LayoutDashboard className="w-[20px] h-[20px] text-[#1D1D1F]" aria-hidden="true" />
                <span className="absolute -top-0.5 -end-1 w-2 h-2 rounded-full bg-[#0E9F6E] ring-2 ring-white" />
              </>
            ) : (
              <LogIn className="w-[20px] h-[20px]" aria-hidden="true" />
            )}
          </span>
          <span className="truncate max-w-full">{oturumlu ? t.panel : t.login}</span>
        </a>
      </div>
    </nav>
  );
}
