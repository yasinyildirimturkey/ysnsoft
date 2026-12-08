import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogPosts, getLocalizedPost, getLocalizedProduct, getPortfolio } from '@/data/localized';
import type { Product } from '@/data/products';
import { fmt } from '@/i18n/format';
import { localePath, OG_LOCALES, type ForeignLocale } from '@/i18n/config';
import {
  clipMeta,
  localizedBlogIndexGraph,
  localizedPostGraph,
  localizedProjectGraph,
  localizedProjectsIndexGraph,
  OG_IMAGE,
  projectPath,
  SITE_NAME,
} from '@/lib/seo';
import { localeAlternates, localeRobots } from '@/components/LocalizedHome';
import { Breadcrumbs, ContactCta, JsonLd, SiteFooter, SiteHeader } from '@/components/SiteChrome';

/**
 * Proje ve blog sayfalarının en/de/ru/ar sürümleri. Türkçe sayfalar (src/app/projeler, src/app/blog)
 * ayrı dosyalardadır ve yapılandırılmış veriyi (JSON-LD) taşır; burada yalnız görünür içerik ve hreflang var.
 */
const T = {
  en: {
    home: 'Home', projects: 'Projects', blog: 'Blog',
    projectsTitle: 'Projects: live websites and software',
    projectsH1: 'YSNSOFT projects',
    projectsLead: 'The {n} projects below were developed by YSNSOFT and are live on their own domains. Each project page explains what it does, its features and the technologies used.',
    projectsDesc: '{n} live YSNSOFT projects: KGLEX legal software, HaritaPlan 3D GIS, Panelde real-estate SaaS, DMyacht marketplace and corporate websites.',
    details: 'Project details', open: 'Open {d} ↗', what: 'What is {name}?', done: 'What was built?', tech: 'Technologies used',
    faq: 'Frequently asked questions', others: 'Other projects', notFound: 'Project not found',
    qWhat: 'What is {name}?', qFeat: 'What features does {name} include?', qTech: 'Which technologies were used to build {name}?',
    qWho: 'Who developed {name} and where is it live?', aWho: '{name} was developed by YSNSOFT and is live at {d}.',
    blogTitle: 'Engineering blog: how we build', blogH1: 'How we build',
    blogLead: 'Architecture decisions and technical notes from inside products such as KGLEX, HaritaPlan and Panelde.',
    blogDesc: 'Architecture notes from KGLEX, HaritaPlan and Flamantyou: UYAP automation, Zoning Law 3194 Art. 18 DOP calculation and Next.js performance.',
    read: 'Read the technical write-up →', problem: 'The engineering problem', solution: 'The YSNSOFT solution', code: 'Code excerpt',
    related: 'Related project:', otherPosts: 'Other articles', postNotFound: 'Article not found',
  },
  de: {
    home: 'Startseite', projects: 'Projekte', blog: 'Blog',
    projectsTitle: 'Projekte: Websites und Software im Live-Betrieb',
    projectsH1: 'Projekte von YSNSOFT',
    projectsLead: 'Die folgenden {n} Projekte wurden von YSNSOFT entwickelt und laufen unter ihrer eigenen Domain. Auf jeder Projektseite steht, wofür es dient, welche Funktionen es hat und welche Technologien eingesetzt wurden.',
    projectsDesc: '{n} Live-Projekte von YSNSOFT: KGLEX Kanzleisoftware, HaritaPlan 3D-GIS, Panelde Immobilien-SaaS, DMyacht Marktplatz und Firmenwebsites.',
    details: 'Projektdetails', open: '{d} öffnen ↗', what: 'Was ist {name}?', done: 'Was wurde umgesetzt?', tech: 'Eingesetzte Technologien',
    faq: 'Häufige Fragen', others: 'Weitere Projekte', notFound: 'Projekt nicht gefunden',
    qWhat: 'Was ist {name}?', qFeat: 'Welche Funktionen bietet {name}?', qTech: 'Mit welchen Technologien wurde {name} entwickelt?',
    qWho: 'Wer hat {name} entwickelt und wo ist es online?', aWho: '{name} wurde von YSNSOFT entwickelt und ist unter {d} online.',
    blogTitle: 'Engineering-Blog: So entwickeln wir', blogH1: 'So entwickeln wir',
    blogLead: 'Architekturentscheidungen und technische Notizen aus Produkten wie KGLEX, HaritaPlan und Panelde.',
    blogDesc: 'Architekturnotizen aus KGLEX, HaritaPlan und Flamantyou: UYAP-Automatisierung, DOP-Berechnung nach Baugesetz 3194 und Next.js-Tempo.',
    read: 'Technischen Beitrag lesen →', problem: 'Das technische Problem', solution: 'Die Lösung von YSNSOFT', code: 'Codeauszug',
    related: 'Zugehöriges Projekt:', otherPosts: 'Weitere Beiträge', postNotFound: 'Beitrag nicht gefunden',
  },
  ru: {
    home: 'Главная', projects: 'Проекты', blog: 'Блог',
    projectsTitle: 'Проекты: работающие сайты и программные продукты',
    projectsH1: 'Проекты YSNSOFT',
    projectsLead: 'Указанные ниже {n} проектов разработаны YSNSOFT и работают на собственных доменах. На странице каждого проекта описано его назначение, функции и использованные технологии.',
    projectsDesc: '{n} живых проектов YSNSOFT: юридическая система KGLEX, 3D-ГИС HaritaPlan, SaaS Panelde, маркетплейс DMyacht и корпоративные сайты.',
    details: 'Подробнее о проекте', open: 'Открыть {d} ↗', what: 'Что такое {name}?', done: 'Что было сделано?', tech: 'Использованные технологии',
    faq: 'Часто задаваемые вопросы', others: 'Другие проекты', notFound: 'Проект не найден',
    qWhat: 'Что такое {name}?', qFeat: 'Какие функции есть в {name}?', qTech: 'На каких технологиях разработан {name}?',
    qWho: 'Кто разработал {name} и где он работает?', aWho: '{name} разработан YSNSOFT и доступен по адресу {d}.',
    blogTitle: 'Инженерный блог: как мы разрабатываем', blogH1: 'Как мы разрабатываем',
    blogLead: 'Архитектурные решения и технические заметки из работы над KGLEX, HaritaPlan и Panelde.',
    blogDesc: 'Архитектурные заметки KGLEX, HaritaPlan и Flamantyou: автоматизация UYAP, расчёт DOP по ст. 18 закона № 3194 и скорость Next.js.',
    read: 'Читать технический разбор →', problem: 'Инженерная задача', solution: 'Решение YSNSOFT', code: 'Фрагмент кода',
    related: 'Связанный проект:', otherPosts: 'Другие статьи', postNotFound: 'Статья не найдена',
  },
  ar: {
    home: 'الرئيسية', projects: 'المشاريع', blog: 'المدونة',
    projectsTitle: 'المشاريع: مواقع وبرمجيات تعمل فعليًا',
    projectsH1: 'مشاريع YSNSOFT',
    projectsLead: 'المشاريع الـ{n} أدناه طورتها YSNSOFT وهي منشورة على نطاقاتها الخاصة. تشرح صفحة كل مشروع الغرض منه وميزاته والتقنيات المستخدمة فيه.',
    projectsDesc: '{n} مشاريع حية من YSNSOFT: برنامج KGLEX، ونظام HaritaPlan، ومنصة Panelde، وسوق DMyacht، ومواقع مكاتب المحاماة والمتاجر.',
    details: 'تفاصيل المشروع', open: 'افتح {d} ↗', what: 'ما هو {name}؟', done: 'ما الذي تم تنفيذه؟', tech: 'التقنيات المستخدمة',
    faq: 'الأسئلة الشائعة', others: 'مشاريع أخرى', notFound: 'المشروع غير موجود',
    qWhat: 'ما هو {name}؟', qFeat: 'ما الميزات التي يتضمنها {name}؟', qTech: 'ما التقنيات التي طُوّر بها {name}؟',
    qWho: 'من طوّر {name} وأين يعمل؟', aWho: 'طوّرت YSNSOFT مشروع {name}، وهو متاح على {d}.',
    blogTitle: 'المدونة الهندسية: كيف نبني', blogH1: 'كيف نبني',
    blogLead: 'قرارات معمارية وملاحظات تقنية من داخل منتجات مثل KGLEX وHaritaPlan وPanelde.',
    blogDesc: 'قرارات معمارية من KGLEX وHaritaPlan وFlamantyou: أتمتة UYAP، وحساب DOP وفق القانون 3194، وأداء Next.js.',
    read: 'اقرأ المقال التقني ←', problem: 'المشكلة الهندسية', solution: 'حل YSNSOFT', code: 'مقتطف من الشيفرة',
    related: 'المشروع المرتبط:', otherPosts: 'مقالات أخرى', postNotFound: 'المقال غير موجود',
  },
} satisfies Record<ForeignLocale, Record<string, string>>;

const og = (locale: ForeignLocale, title: string, description: string, path: string, type: 'website' | 'article') => ({
  title,
  description,
  url: path,
  siteName: SITE_NAME,
  locale: OG_LOCALES[locale],
  type,
  images: [OG_IMAGE],
});

function Shell({ locale, children, width }: { locale: ForeignLocale; children: React.ReactNode; width: string }) {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <SiteHeader lang={locale} />
      <main className={`${width} mx-auto px-4 sm:px-6 pt-8 space-y-10`}>{children}</main>
      <SiteFooter lang={locale} />
    </div>
  );
}

// ── Proje dizini ────────────────────────────────────────────────────────────────────────────────

export function projectsIndexMetadata(locale: ForeignLocale): Metadata {
  const t = T[locale];
  const description = fmt(t.projectsDesc, { n: getPortfolio(locale).length });
  const path = localePath(locale, '/projeler');
  return {
    title: t.projectsTitle,
    description,
    alternates: { canonical: path, languages: localeAlternates('/projeler') },
    robots: localeRobots(locale),
    openGraph: og(locale, t.projectsH1, description, path, 'website'),
  };
}

export function ProjectsIndex({ locale }: { locale: ForeignLocale }) {
  const t = T[locale];
  const portfolio = getPortfolio(locale);
  return (
    <Shell locale={locale} width="max-w-6xl">
      <JsonLd data={localizedProjectsIndexGraph(locale, portfolio, { home: t.home, projects: t.projects, pageName: t.projectsH1 })} />
      <Breadcrumbs lang={locale} items={[{ name: t.home, href: localePath(locale, '/') }, { name: t.projects }]} />
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1]">{t.projectsH1}</h1>
        <p className="text-base sm:text-lg text-[#515154] mt-4 leading-relaxed">{fmt(t.projectsLead, { n: portfolio.length })}</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {portfolio.map((p) => (
          <li key={p.id} className="apple-card p-6 flex flex-col">
            <div className="text-xs font-semibold" style={{ color: p.accentColor }}>{p.categoryLabel}</div>
            <h2 className="text-lg font-semibold tracking-tight mt-2">
              <Link href={localePath(locale, projectPath(p))} className="hover:underline">{p.name}</Link>
            </h2>
            <p className="text-sm text-[#515154] mt-1">{p.tagline}</p>
            <p className="text-sm text-[#6E6E73] mt-3 leading-relaxed flex-1">{p.shortDesc}</p>
            <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-black/[0.06] text-sm">
              <Link href={localePath(locale, projectPath(p))} className="font-semibold text-[#0071E3] hover:underline">{t.details}</Link>
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-mono text-xs text-[#515154] hover:text-[#1D1D1F] hover:underline">
                {p.displayDomain} ↗
              </a>
            </div>
          </li>
        ))}
      </ul>
      <ContactCta lang={locale} />
    </Shell>
  );
}

// ── Proje ayrıntısı ─────────────────────────────────────────────────────────────────────────────

export const projectStaticParams = () => getPortfolio('en').map((p) => ({ slug: p.id }));

export function projectMetadata(locale: ForeignLocale, slug: string): Metadata {
  const p = getLocalizedProduct(locale, slug);
  if (!p) return { title: T[locale].notFound, robots: { index: false } };
  const title = clipMeta(`${p.name}: ${p.tagline}`, 50);
  const description = clipMeta(p.shortDesc, 155);
  const path = localePath(locale, projectPath(p));
  return {
    title,
    description,
    keywords: [p.name, p.displayDomain, p.categoryLabel, ...p.techStack, 'YSNSOFT'],
    alternates: { canonical: path, languages: localeAlternates(projectPath(p)) },
    robots: localeRobots(locale),
    openGraph: og(locale, title, description, path, 'article'),
  };
}

function faqsFor(locale: ForeignLocale, p: Product) {
  const t = T[locale];
  const v = { name: p.name, d: p.displayDomain };
  return [
    { question: fmt(t.qWhat, v), answer: p.longDesc },
    { question: fmt(t.qFeat, v), answer: `${p.features.join('; ')}.` },
    { question: fmt(t.qTech, v), answer: `${p.techStack.join(', ')}.` },
    { question: fmt(t.qWho, v), answer: fmt(t.aWho, v) },
  ];
}

export function ProjectDetail({ locale, slug }: { locale: ForeignLocale; slug: string }) {
  const t = T[locale];
  const p = getLocalizedProduct(locale, slug);
  if (!p) notFound();
  const portfolio = getPortfolio(locale);
  const related = [
    ...portfolio.filter((x) => x.id !== p.id && x.category === p.category),
    ...portfolio.filter((x) => x.id !== p.id && x.category !== p.category),
  ].slice(0, 3);

  const faqs = faqsFor(locale, p);

  return (
    <Shell locale={locale} width="max-w-4xl">
      <JsonLd data={localizedProjectGraph(locale, p, faqs, { home: t.home, projects: t.projects })} />
      <Breadcrumbs
        lang={locale}
        items={[
          { name: t.home, href: localePath(locale, '/') },
          { name: t.projects, href: localePath(locale, '/projeler') },
          { name: p.name },
        ]}
      />
      <article className="space-y-10">
        <header>
          <div className="text-sm font-semibold" style={{ color: p.accentColor }}>{p.categoryLabel}</div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] mt-2">{p.name}</h1>
          <p className="text-lg sm:text-xl text-[#515154] mt-3">{p.tagline}</p>
          <p className="text-base text-[#333] mt-5 leading-relaxed">{p.shortDesc}</p>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="apple-pill-btn px-5 py-2.5 text-sm">
              {fmt(t.open, { d: p.displayDomain })}
            </a>
            {p.secondaryUrl && (
              <a href={p.secondaryUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="apple-pill-btn-secondary px-5 py-2.5 text-sm">
                {p.secondaryDomain} ↗
              </a>
            )}
          </div>
        </header>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {p.metrics.map((m) => (
            <div key={m.label} className="bg-white rounded-2xl border border-black/[0.07] p-4">
              <dt className="text-xs text-[#6E6E73]">{m.label}</dt>
              <dd className="text-sm font-semibold mt-1">{m.value}</dd>
            </div>
          ))}
        </dl>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{fmt(t.what, { name: p.name })}</h2>
          <p className="text-base text-[#333] mt-3 leading-relaxed">{p.longDesc}</p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{t.done}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="bg-white rounded-2xl border border-black/[0.07] p-4 text-sm leading-relaxed">{f}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{t.tech}</h2>
          <ul className="flex flex-wrap gap-2 mt-4">
            {p.techStack.map((x) => (
              <li key={x} className="px-3 py-1.5 bg-white border border-black/[0.07] rounded-full text-sm font-medium">{x}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{t.faq}</h2>
          <dl className="mt-4 space-y-3">
            {faqsFor(locale, p).map((f) => (
              <div key={f.question} className="bg-white rounded-2xl border border-black/[0.07] p-5">
                <dt className="font-semibold">{f.question}</dt>
                <dd className="text-sm text-[#333] mt-2 leading-relaxed">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      <ContactCta topic={p.name} lang={locale} />

      <section>
        <h2 className="text-xl font-semibold tracking-tight">{t.others}</h2>
        <ul className="grid gap-4 sm:grid-cols-3 mt-4">
          {related.map((r) => (
            <li key={r.id} className="apple-card p-5">
              <div className="text-xs font-semibold" style={{ color: r.accentColor }}>{r.categoryLabel}</div>
              <Link href={localePath(locale, projectPath(r))} className="block font-semibold mt-1 hover:underline">{r.name}</Link>
              <p className="text-xs text-[#6E6E73] mt-1.5 leading-relaxed">{r.tagline}</p>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

// ── Blog dizini ve yazı ─────────────────────────────────────────────────────────────────────────

export function blogIndexMetadata(locale: ForeignLocale): Metadata {
  const t = T[locale];
  const path = localePath(locale, '/blog');
  return {
    title: t.blogTitle,
    description: t.blogDesc,
    alternates: { canonical: path, languages: localeAlternates('/blog') },
    robots: localeRobots(locale),
    openGraph: og(locale, t.blogTitle, t.blogDesc, path, 'website'),
  };
}

export function BlogIndex({ locale }: { locale: ForeignLocale }) {
  const t = T[locale];
  const posts = getBlogPosts(locale);
  return (
    <Shell locale={locale} width="max-w-5xl">
      <JsonLd data={localizedBlogIndexGraph(locale, posts, { home: t.home, blog: t.blog, blogName: t.blogTitle })} />
      <Breadcrumbs lang={locale} items={[{ name: t.home, href: localePath(locale, '/') }, { name: t.blog }]} />
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{t.blogH1}</h1>
        <p className="text-sm sm:text-base text-[#6E6E73] mt-3 leading-relaxed">{t.blogLead}</p>
      </div>
      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 hover:border-blue-400 hover:shadow-lg transition-all">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200/60 inline-block w-fit">{post.category}</span>
              <div className="flex items-center gap-3 text-xs text-[#6E6E73]">
                <span>{post.readTime}</span>
                <span aria-hidden="true">•</span>
                <time dateTime={post.isoDate}>{post.date}</time>
              </div>
            </div>
            <h2 className="text-xl font-bold leading-snug">
              <Link href={localePath(locale, `/blog/${post.slug}`)} className="hover:text-blue-600 transition-colors">{post.title}</Link>
            </h2>
            <p className="text-sm text-[#6E6E73] mt-2.5 leading-relaxed">{post.summary}</p>
            <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-100">
              <ul className="flex flex-wrap gap-1.5">
                {post.tags.slice(0, 4).map((tag) => (
                  <li key={tag} className="text-[11px] font-medium px-2 py-0.5 bg-gray-100 text-[#555] rounded-md">{tag}</li>
                ))}
              </ul>
              <Link href={localePath(locale, `/blog/${post.slug}`)} className="text-xs font-bold text-blue-600 hover:underline">{t.read}</Link>
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

export const postStaticParams = () => getBlogPosts('en').map((p) => ({ slug: p.slug }));

export function postMetadata(locale: ForeignLocale, slug: string): Metadata {
  const post = getLocalizedPost(locale, slug);
  if (!post) return { title: T[locale].postNotFound, robots: { index: false } };
  const title = clipMeta(post.title, 50);
  const description = clipMeta(post.summary, 155);
  const path = localePath(locale, `/blog/${post.slug}`);
  return {
    title,
    description,
    keywords: post.tags,
    alternates: { canonical: path, languages: localeAlternates(`/blog/${post.slug}`) },
    robots: localeRobots(locale),
    openGraph: { ...og(locale, title, description, path, 'article'), publishedTime: post.isoDate, tags: post.tags },
  };
}

export function BlogPost({ locale, slug }: { locale: ForeignLocale; slug: string }) {
  const t = T[locale];
  const post = getLocalizedPost(locale, slug);
  if (!post) notFound();
  const project = getPortfolio(locale).find((p) => post.tags.some((x) => p.name.toLowerCase().startsWith(x.toLowerCase())));
  const others = getBlogPosts(locale).filter((p) => p.slug !== post.slug);

  return (
    <Shell locale={locale} width="max-w-3xl">
      <JsonLd data={localizedPostGraph(locale, post, { home: t.home, blog: t.blog })} />
      <Breadcrumbs
        lang={locale}
        items={[{ name: t.home, href: localePath(locale, '/') }, { name: t.blog, href: localePath(locale, '/blog') }, { name: post.title }]}
      />
      <article className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/90 space-y-6">
        <header>
          <div className="text-xs font-bold text-purple-700 uppercase tracking-wider mb-2">{post.category}</div>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight">{post.title}</h1>
          <p className="text-xs text-[#6E6E73] mt-4">
            {post.author.name} • <time dateTime={post.isoDate}>{post.date}</time> • {post.readTime}
          </p>
          <p className="text-base text-[#333] mt-5 leading-relaxed">{post.summary}</p>
        </header>
        <section>
          <h2 className="font-bold text-lg mb-1.5">{t.problem}</h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#333]">{post.content.problem}</p>
        </section>
        <section>
          <h2 className="font-bold text-lg mb-1.5">{t.solution}</h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#333]">{post.content.solution}</p>
        </section>
        <section>
          <h2 className="font-bold text-lg mb-2">{t.code}</h2>
          <pre dir="ltr" className="p-4 bg-[#141416] text-blue-300 font-mono text-xs overflow-x-auto rounded-xl border border-gray-800">
            <code>{post.content.architectureSnippet}</code>
          </pre>
        </section>
        <ul className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {post.tags.map((tag) => (
            <li key={tag} className="px-2.5 py-1 bg-gray-100 text-xs font-medium rounded-lg">#{tag}</li>
          ))}
        </ul>
        {project && (
          <p className="text-sm text-[#333]">
            {t.related}{' '}
            <Link href={localePath(locale, projectPath(project))} className="font-semibold text-[#0071E3] hover:underline">{project.name}</Link>
          </p>
        )}
      </article>
      <section>
        <h2 className="text-xl font-semibold tracking-tight">{t.otherPosts}</h2>
        <ul className="mt-4 space-y-3">
          {others.map((o) => (
            <li key={o.slug} className="apple-card p-5">
              <Link href={localePath(locale, `/blog/${o.slug}`)} className="font-semibold hover:underline">{o.title}</Link>
              <p className="text-xs text-[#6E6E73] mt-1.5 leading-relaxed">{o.summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <ContactCta lang={locale} />
    </Shell>
  );
}
