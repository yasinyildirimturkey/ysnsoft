import Link from 'next/link';
import { Layers, LogIn } from 'lucide-react';
import { BASE, intentPath, intentsIn, LANGS, type Lang } from '@/data/intent';
import { getPortfolio } from '@/data/localized';
import { localePath, type Locale } from '@/i18n/config';
import LanguageSwitcher from '@/i18n/LanguageSwitcher';
import { CONTACT, jsonLdString, projectPath } from '@/lib/seo';

/** Alt sayfalar (projeler, blog, hizmetler) için sunucuda çizilen sade üst ve alt bölüm; beş dil. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}

const T = {
  tr: { privacy: 'Gizlilik ve KVKK', nav: 'Ana menü', services: 'Hizmetler', projects: 'Projeler', blog: 'Blog', login: 'Giriş', quote: 'Teklif Al', quoteShort: 'Teklif', crumbs: 'Sayfa yolu',
    ctaTopic: (t: string) => `${t} benzeri bir proje mi düşünüyorsunuz?`, ctaTitle: 'Projenizi konuşalım',
    ctaLead: 'İhtiyacınızı yazın veya arayın; kapsamı birlikte netleştirip size yazılı teklif gönderelim.', whatsapp: 'WhatsApp ile yazın',
    tagline: 'Kurumsal web siteleri, SaaS ürünleri ve özel yazılım.', place: CONTACT.place, home: 'Ana Sayfa', allProjects: 'Tüm Projeler', llms: 'Yapay zekâ özeti (llms.txt)' },
  en: { privacy: 'Privacy', nav: 'Main menu', services: 'Services', projects: 'Projects', blog: 'Blog', login: 'Sign in', quote: 'Get a quote', quoteShort: 'Quote', crumbs: 'Breadcrumb',
    ctaTopic: (t: string) => `Planning a project like ${t}?`, ctaTitle: 'Let’s talk about your project',
    ctaLead: 'Write or call us; we will clarify the scope together and send you a written quote.', whatsapp: 'Message us on WhatsApp',
    tagline: 'Corporate websites, SaaS products and custom software.', place: 'Pendik, Istanbul, Turkey', home: 'Home', allProjects: 'All projects', llms: 'AI summary (llms.txt)' },
  de: { privacy: 'Datenschutz', nav: 'Hauptmenü', services: 'Leistungen', projects: 'Projekte', blog: 'Blog', login: 'Anmelden', quote: 'Angebot anfragen', quoteShort: 'Angebot', crumbs: 'Seitenpfad',
    ctaTopic: (t: string) => `Ein Projekt wie ${t} geplant?`, ctaTitle: 'Sprechen wir über Ihr Projekt',
    ctaLead: 'Schreiben oder rufen Sie uns an; wir klären den Umfang und senden Ihnen ein schriftliches Angebot.', whatsapp: 'Per WhatsApp schreiben',
    tagline: 'Websites, SaaS-Produkte und individuelle Software.', place: 'Pendik, Istanbul, Türkei', home: 'Startseite', allProjects: 'Alle Projekte', llms: 'KI-Zusammenfassung (llms.txt)' },
  ru: { privacy: 'Конфиденциальность', nav: 'Главное меню', services: 'Услуги', projects: 'Проекты', blog: 'Блог', login: 'Вход', quote: 'Запросить предложение', quoteShort: 'Заявка', crumbs: 'Навигационная цепочка',
    ctaTopic: (t: string) => `Планируете проект, похожий на ${t}?`, ctaTitle: 'Давайте обсудим ваш проект',
    ctaLead: 'Напишите или позвоните нам: вместе уточним объём работ, и мы пришлём вам письменное предложение.', whatsapp: 'Написать в WhatsApp',
    tagline: 'Корпоративные сайты, SaaS-продукты и разработка ПО на заказ.', place: 'Пендик, Стамбул, Турция', home: 'Главная', allProjects: 'Все проекты', llms: 'Сводка для ИИ (llms.txt)' },
  ar: { privacy: 'الخصوصية', nav: 'القائمة الرئيسية', services: 'الخدمات', projects: 'المشاريع', blog: 'المدونة', login: 'دخول', quote: 'اطلب عرض سعر', quoteShort: 'عرض سعر', crumbs: 'مسار الصفحة',
    ctaTopic: (t: string) => `هل تخطط لمشروع مشابه لـ ${t}؟`, ctaTitle: 'لنتحدث عن مشروعك',
    ctaLead: 'راسلنا أو اتصل بنا، وسنحدد معًا نطاق العمل ثم نرسل إليك عرض سعر مكتوبًا.', whatsapp: 'راسلنا عبر واتساب',
    tagline: 'مواقع مؤسسية ومنتجات SaaS وبرمجيات مخصصة.', place: 'بنديك، إسطنبول، تركيا', home: 'الرئيسية', allProjects: 'جميع المشاريع', llms: 'ملخص للذكاء الاصطناعي (llms.txt)' },
} satisfies Record<Locale, unknown>;

export const chromeText = (lang: Locale) => T[lang];

/** Hizmet sayfaları yalnız tr/en/de yazıldı; Rusça ve Arapça ziyaretçi İngilizce dizine gider. */
const hasIntent = (l: Locale): l is Lang => (LANGS as readonly string[]).includes(l);
const servicesHref = (l: Locale) => (hasIntent(l) ? BASE[l] : BASE.en);
const phoneText = (l: Locale) => (l === 'tr' ? CONTACT.phoneDisplay : '+90 532 725 50 98');
const LANG_LABEL: Record<Locale, string> = { tr: 'Dil', en: 'Language', de: 'Sprache', ru: 'Язык', ar: 'اللغة' };

export function SiteHeader({ lang = 'tr' }: { lang?: Locale }) {
  const t = T[lang];
  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl backdrop-saturate-150 border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link href={localePath(lang, '/')} className="inline-flex items-center gap-2.5 group shrink-0">
          <span className="w-8 h-8 rounded-xl bg-[#1D1D1F] flex items-center justify-center text-white shadow-xs transition-transform duration-300 group-hover:rotate-[-8deg]">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-semibold tracking-tight text-[17px] text-[#1D1D1F]">
            YSN<span className="text-[#0071E3]">SOFT</span>
          </span>
        </Link>
        <nav aria-label={t.nav} className="flex items-center gap-1 sm:gap-2 text-[13px] font-medium text-[#515154]">
          <Link href={servicesHref(lang)} className="hidden md:inline px-3 py-2 rounded-full hover:bg-black/[0.05] hover:text-[#1D1D1F] transition-colors">
            {t.services}
          </Link>
          <Link href={localePath(lang, '/projeler')} className="max-[359px]:hidden px-2.5 sm:px-3 py-2 rounded-full hover:bg-black/[0.05] hover:text-[#1D1D1F] transition-colors">
            {t.projects}
          </Link>
          <Link href={localePath(lang, '/blog')} className="hidden sm:inline px-3 py-2 rounded-full hover:bg-black/[0.05] hover:text-[#1D1D1F] transition-colors">
            {t.blog}
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white text-[#1D1D1F] font-semibold border border-black/[0.12] hover:border-[#0071E3]/45 hover:bg-[#F5F5F7] transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5 text-[#0071E3]" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t.login}</span>
          </Link>
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="apple-pill-btn px-3.5 sm:px-4 py-2 text-[13px] font-semibold whitespace-nowrap">
            <span className="sm:hidden">{t.quoteShort}</span>
            <span className="hidden sm:inline">{t.quote}</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Breadcrumbs({ items, lang = 'tr' }: { items: { name: string; href?: string }[]; lang?: Locale }) {
  return (
    <nav aria-label={T[lang].crumbs} className="text-xs text-[#6E6E73]">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? (
              <Link href={it.href} className="hover:text-[#1D1D1F] hover:underline">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-[#1D1D1F] font-medium">
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ContactCta({ topic, lang = 'tr' }: { topic?: string; lang?: Locale }) {
  const t = T[lang];
  return (
    <section className="apple-card p-6 sm:p-8 text-center">
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
        {topic ? t.ctaTopic(topic) : t.ctaTitle}
      </h2>
      <p className="text-sm text-[#6E6E73] mt-2 max-w-xl mx-auto">{t.ctaLead}</p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
        <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="apple-pill-btn px-5 py-2.5 text-sm">
          {t.whatsapp}
        </a>
        <a href={CONTACT.phoneHref} dir="ltr" className="apple-pill-btn-secondary px-5 py-2.5 text-sm">
          {phoneText(lang)}
        </a>
        <a href={`mailto:${CONTACT.email}`} dir="ltr" className="apple-pill-btn-secondary px-5 py-2.5 text-sm">
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
}

export function SiteFooter({ lang = 'tr', languagePaths }: { lang?: Locale; languagePaths?: Record<Locale, string> }) {
  const t = T[lang];
  const intents = hasIntent(lang)
    ? intentsIn(lang).map((p) => ({ key: p.key, href: intentPath(lang, p.content[lang]!.slug), name: p.content[lang]!.h1 }))
    : [];
  return (
    <footer className="mt-20 border-t border-black/[0.06] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3 text-sm">
        <div>
          <div className="font-bold tracking-tight text-lg text-[#1D1D1F]">YSNSOFT</div>
          <p className="text-[#6E6E73] mt-2 leading-relaxed">
            {t.tagline} {t.place}.
          </p>
          <p className="mt-3 text-[#515154]">
            <a href={CONTACT.phoneHref} dir="ltr" className="hover:underline">{phoneText(lang)}</a>
            <br />
            <a href={`mailto:${CONTACT.email}`} dir="ltr" className="hover:underline">{CONTACT.email}</a>
          </p>
          {intents.length > 0 && (
            <>
              <div className="font-semibold text-[#1D1D1F] mt-6 mb-3">{t.services}</div>
              <ul className="space-y-2 text-[#515154]">
                {intents.map((p) => (
                  <li key={p.key}>
                    <Link href={p.href} className="hover:text-[#1D1D1F] hover:underline">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="sm:col-span-2">
          <div className="font-semibold text-[#1D1D1F] mb-3">{t.projects}</div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[#515154]">
            {getPortfolio(lang).map((p) => (
              <li key={p.id}>
                <Link href={localePath(lang, projectPath(p))} className="hover:text-[#1D1D1F] hover:underline">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-[#515154]">
            <Link href={localePath(lang, '/')} className="hover:underline">{t.home}</Link>
            <Link href={servicesHref(lang)} className="hover:underline">{t.services}</Link>
            <Link href={localePath(lang, '/projeler')} className="hover:underline">{t.allProjects}</Link>
            <Link href={localePath(lang, '/blog')} className="hover:underline">{t.blog}</Link>
            <Link href={localePath(lang, '/gizlilik')} className="hover:underline">{t.privacy}</Link>
            <a href="/llms.txt" className="hover:underline">{t.llms}</a>
          </div>
          <LanguageSwitcher locale={lang} paths={languagePaths} variant="inline" label={LANG_LABEL[lang]} className="mt-4 text-[#6E6E73] text-xs" />
        </div>
      </div>
    </footer>
  );
}
