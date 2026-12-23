'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  ArrowRight,
  Menu,
  X,
  Calendar,
  ChevronDown,
  LogIn,
  LayoutDashboard,
  Mail,
  KeyRound,
  FolderKanban,
} from 'lucide-react';
import { useT, useLocale, useLocalePath } from '@/i18n/I18nProvider';
import LanguageSwitcher from '@/i18n/LanguageSwitcher';

interface NavbarProps {
  onOpenContact: (productName?: string) => void;
  onScrollTo: (id: string) => void;
}

// Sayfa içi bölümler — sıra, sayfadaki sırayla aynı olmalı (scroll-spy buna güvenir)
const SECTION_LINKS = [
  { id: 'products', key: 'products', primary: true },
  { id: 'live-sites', key: 'liveSites', primary: true },
  { id: 'sandbox', key: 'sandbox', primary: true },
  { id: 'calculator', key: 'calculator', primary: true },
  { id: 'architecture', key: 'cases', primary: false },
  { id: 'faq', key: 'faq', primary: false },
] as const;

const PRIMARY_LINKS = SECTION_LINKS.filter((l) => l.primary);
const SECONDARY_LINKS = SECTION_LINKS.filter((l) => !l.primary);

export default function Navbar({ onOpenContact, onScrollTo }: NavbarProps) {
  const t = useT('navbar');
  const locale = useLocale();
  const lp = useLocalePath();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  // Oturum durumu (null: bilinmiyor). Çerez httpOnly olduğundan JS okuyamaz; sunucudan sorulur.
  const [oturumlu, setOturumlu] = useState<boolean | null>(null);

  const moreRef = useRef<HTMLDivElement>(null);
  const authRef = useRef<HTMLDivElement>(null);

  // Kaydırma durumu + okuma ilerlemesi + aktif bölüm (tek, rAF ile sınırlanmış dinleyici)
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 16);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);

      // Görünüm alanının üst üçte birini geçen son bölüm aktiftir
      const probe = y + window.innerHeight * 0.35;
      let current = '';
      for (const link of SECTION_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top + y <= probe) current = link.id;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Oturum açıksa "Giriş" yerine "Panel" hızlı geçiş menüsü gösterilir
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

  // Açılır menüler: dışarı tıklama veya Escape ile kapanır
  useEffect(() => {
    if (!moreOpen && !authOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (moreOpen && moreRef.current && !moreRef.current.contains(target)) setMoreOpen(false);
      if (authOpen && authRef.current && !authRef.current.contains(target)) setAuthOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setAuthOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen, authOpen]);

  // Mobil menü: Escape ile kapanır, açıkken sayfa kaymaz
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const go = (id: string) => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    setAuthOpen(false);
    onScrollTo(id);
  };

  const servicesHref = locale === 'tr' ? '/hizmetler' : locale === 'de' ? '/de/leistungen' : '/en/services';
  const secondaryActive = SECONDARY_LINKS.some((l) => activeId === l.id);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 border-b ${
        scrolled || mobileMenuOpen
          ? 'bg-white/92 backdrop-blur-2xl backdrop-saturate-150 border-black/[0.08] shadow-[0_6px_28px_-10px_rgba(0,0,0,0.10)]'
          : 'bg-white/75 backdrop-blur-xl border-black/[0.05]'
      }`}
    >
      {/* İçeriğe atla — yalnızca klavye odağında görünür */}
      <a
        href="#products"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#1D1D1F] focus:text-white focus:text-sm focus:font-medium"
      >
        {t.skip}
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label={t.navLabel} className="h-16 flex items-center justify-between gap-3">
          {/* Sol: Logo */}
          <button
            type="button"
            onClick={() => go('hero')}
            aria-label={t.logoLabel}
            className="flex items-center gap-2.5 group shrink-0 rounded-xl pe-1"
          >
            <span className="w-9 h-9 rounded-xl bg-[#1D1D1F] flex items-center justify-center text-white shadow-sm transition-transform duration-300 group-hover:rotate-[-8deg]">
              <Layers className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-semibold text-[17px] tracking-tight text-[#1D1D1F] leading-none">
              YSN<span className="text-[#0071E3]">SOFT</span>
            </span>
          </button>

          {/* Orta: Sadeleştirilmiş masaüstü menü */}
          <ul className="hidden lg:flex items-center gap-1">
            {PRIMARY_LINKS.map((link) => {
              const active = activeId === link.id;
              return (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => go(link.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`px-3 py-2 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-black/[0.06] text-[#1D1D1F]'
                        : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                    }`}
                  >
                    {t.links[link.key]}
                  </button>
                </li>
              );
            })}
            <li>
              <a
                href={lp('/blog')}
                className="px-3 py-2 text-[13px] font-medium rounded-full text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors whitespace-nowrap"
              >
                {t.blog}
              </a>
            </li>
            {/* Daha Fazla açılır menüsü */}
            <li className="relative">
              <div ref={moreRef}>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen((v) => !v);
                    setAuthOpen(false);
                  }}
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1 px-3 py-2 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap ${
                    secondaryActive || moreOpen
                      ? 'bg-black/[0.06] text-[#1D1D1F]'
                      : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                  }`}
                >
                  <span>{t.more}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {moreOpen && (
                  <div
                    role="menu"
                    className="absolute start-1/2 -translate-x-1/2 rtl:translate-x-1/2 top-full mt-2.5 w-52 rounded-2xl bg-white p-1.5 border border-black/[0.08] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.16)] animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    {SECONDARY_LINKS.map((link) => (
                      <button
                        key={link.id}
                        type="button"
                        role="menuitem"
                        onClick={() => go(link.id)}
                        className={`w-full text-start px-3 py-2 text-[13px] font-medium rounded-xl transition-colors ${
                          activeId === link.id
                            ? 'bg-black/[0.06] text-[#1D1D1F]'
                            : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                        }`}
                      >
                        {t.links[link.key]}
                      </button>
                    ))}
                    <div className="my-1 mx-2 border-t border-black/[0.06]" />
                    <a
                      href={servicesHref}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3 py-2 text-[13px] font-medium text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04] rounded-xl transition-colors"
                    >
                      {t.services}
                    </a>
                    <a
                      href={lp('/projeler')}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3 py-2 text-[13px] font-medium text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04] rounded-xl transition-colors"
                    >
                      {t.projects}
                    </a>
                  </div>
                )}
              </div>
            </li>
          </ul>

          {/* Sağ: Dil + Demo + Belirgin Giriş/Panel + Birincil CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden md:block">
              <LanguageSwitcher locale={locale} variant="menu" label={t.language} />
            </div>

            <button
              type="button"
              onClick={() => go('demo')}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04] rounded-full transition-colors whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
              <span>{t.demo}</span>
            </button>

            {/* Giriş / Panel Hızlı Menü Düğmesi — her ekran genişliğinde görünür */}
            <div ref={authRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setAuthOpen((v) => !v);
                  setMoreOpen(false);
                }}
                aria-expanded={authOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-[13px] font-semibold rounded-full border transition-all whitespace-nowrap ${
                  oturumlu
                    ? 'bg-[#1D1D1F] text-white border-[#1D1D1F] hover:bg-black shadow-xs'
                    : 'bg-white text-[#1D1D1F] border-black/[0.12] hover:border-[#0071E3]/45 hover:bg-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                }`}
              >
                {oturumlu ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                    <LayoutDashboard className="sm:hidden w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">{t.panel}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
                    {/* Telefonda yalnız simge: uzun dillerde menü düğmesi ekrandan taşıyordu (alt çubukta yazılı hâli var) */}
                    <span className="sr-only sm:not-sr-only">{t.giris}</span>
                  </>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-65 transition-transform duration-200 ${authOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {authOpen && (
                <div
                  role="menu"
                  className="absolute end-0 top-full mt-2.5 w-64 rounded-2xl bg-white p-1.5 border border-black/[0.08] shadow-[0_18px_48px_-12px_rgba(0,0,0,0.18)] animate-in fade-in slide-in-from-top-1 duration-150"
                >
                  {oturumlu ? (
                    <>
                      <a
                        href="/admin"
                        role="menuitem"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors group"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {t.workspaceMenu.adminTitle}
                          </span>
                          <span className="block text-[11px] text-[#6E6E73]">{t.workspaceMenu.adminDesc}</span>
                        </span>
                      </a>
                      <a
                        href="/posta"
                        role="menuitem"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors group"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                          <Mail className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {t.workspaceMenu.mailTitle}
                          </span>
                          <span className="block text-[11px] text-[#6E6E73]">{t.workspaceMenu.mailDesc}</span>
                        </span>
                      </a>
                      <a
                        href="/kasa"
                        role="menuitem"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors group"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center">
                          <KeyRound className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {t.workspaceMenu.vaultTitle}
                          </span>
                          <span className="block text-[11px] text-[#6E6E73]">{t.workspaceMenu.vaultDesc}</span>
                        </span>
                      </a>
                    </>
                  ) : (
                    <>
                      <a
                        href="/admin/login"
                        role="menuitem"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors group"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-[#1D1D1F] text-white flex items-center justify-center">
                          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {t.loginMenu.staffTitle}
                          </span>
                          <span className="block text-[11px] text-[#6E6E73]">{t.loginMenu.staffDesc}</span>
                        </span>
                      </a>
                      <div className="my-1 mx-2 border-t border-black/[0.06]" />
                      <a
                        href="/portal"
                        role="menuitem"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors group"
                      >
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                          <FolderKanban className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {t.loginMenu.portalTitle}
                          </span>
                          <span className="block text-[11px] text-[#6E6E73]">{t.loginMenu.portalDesc}</span>
                        </span>
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Birincil CTA */}
            <button
              type="button"
              data-contact-trigger
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthOpen(false);
                setMoreOpen(false);
                onOpenContact();
              }}
              className="apple-pill-btn px-3.5 sm:px-4 py-2 text-[13px] font-semibold flex max-[339px]:hidden items-center gap-1.5 group/cta whitespace-nowrap"
            >
              <span className="sm:hidden">{t.ctaShort}</span>
              <span className="hidden sm:inline">{t.cta}</span>
              <ArrowRight
                className="max-sm:hidden w-3.5 h-3.5 rtl:rotate-180 transition-transform group-hover/cta:translate-x-0.5 rtl:group-hover/cta:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            {/* Mobil menü düğmesi */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((v) => !v);
                setAuthOpen(false);
                setMoreOpen(false);
              }}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
              className="lg:hidden w-9 h-9 flex items-center justify-center text-[#1D1D1F] rounded-full hover:bg-black/[0.05] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Okuma ilerleme çizgisi */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-0 bottom-0 h-[2px] w-full origin-left rtl:origin-right bg-[#0071E3] transition-opacity duration-300"
        style={{ transform: `scaleX(${progress})`, opacity: scrolled ? 0.9 : 0 }}
      />

      {/* Mobil açılır menü */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden border-t border-black/[0.06] bg-white/98 backdrop-blur-2xl shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 max-h-[calc(100dvh-4rem)] overflow-y-auto"
        >
          <div className="max-w-7xl mx-auto px-4 py-3">
            <ul className="flex flex-col">
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => go(link.id)}
                    aria-current={activeId === link.id ? 'true' : undefined}
                    className={`w-full text-start px-3.5 py-2.5 text-[15px] font-medium rounded-xl transition-colors ${
                      activeId === link.id
                        ? 'bg-black/[0.05] text-[#1D1D1F]'
                        : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                    }`}
                  >
                    {t.links[link.key]}
                  </button>
                </li>
              ))}
            </ul>

            <div className="my-2 border-t border-black/[0.06]" />

            <ul className="flex flex-col">
              <li>
                <a
                  href={servicesHref}
                  className="block px-3.5 py-2.5 text-[15px] font-medium text-[#1D1D1F] rounded-xl hover:bg-black/[0.04]"
                >
                  {t.services}
                </a>
              </li>
              <li>
                <a
                  href={lp('/projeler')}
                  className="block px-3.5 py-2.5 text-[15px] font-medium text-[#1D1D1F] rounded-xl hover:bg-black/[0.04]"
                >
                  {t.projects}
                </a>
              </li>
              <li>
                <a
                  href={lp('/blog')}
                  className="block px-3.5 py-2.5 text-[15px] font-medium text-[#1D1D1F] rounded-xl hover:bg-black/[0.04]"
                >
                  {t.blogMobile}
                </a>
              </li>
            </ul>

            <div className="my-2 border-t border-black/[0.06]" />

            <LanguageSwitcher
              locale={locale}
              variant="inline"
              label={t.language}
              className="px-3.5 py-2 text-[13px] text-[#515154]"
            />

            <div className="grid grid-cols-2 gap-2 pt-3 pb-2">
              <button
                type="button"
                onClick={() => go('demo')}
                className="apple-pill-btn-secondary py-3 text-sm font-medium flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
                {t.demoMobile}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenContact();
                }}
                className="apple-pill-btn py-3 text-sm font-semibold"
              >
                {t.cta}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
