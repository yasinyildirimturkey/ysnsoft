import { LOCALE_TAGS, type Locale } from '@/i18n/config';
import { isListed, PRODUCTS, type Product } from '@/data/products';
import { PRODUCT_TEXT } from '@/data/products.i18n';
import { FAQS, type FaqItem } from '@/data/faq';
import { FAQ_TEXT } from '@/data/faq.i18n';
import { BLOG_POSTS, type BlogPost } from '@/data/blog';
import { BLOG_TEXT } from '@/data/blog.i18n';

/**
 * Verinin dile göre görünümü. Türkçe asıl kaynaktır (products.ts, faq.ts, blog.ts);
 * diğer diller *.i18n.ts dosyalarından üstüne yazılır. Çevirisi eksik kayıt Türkçe kalır.
 */
export function getProducts(locale: Locale): Product[] {
  if (locale === 'tr') return PRODUCTS;
  const text = PRODUCT_TEXT[locale];
  return PRODUCTS.map((p) => (text[p.id] ? { ...p, ...text[p.id] } : p));
}

export const getPortfolio = (locale: Locale): Product[] => getProducts(locale).filter(isListed);

export const getLocalizedProduct = (locale: Locale, id: string): Product | undefined =>
  getPortfolio(locale).find((p) => p.id === id);

export function getFaqs(locale: Locale): FaqItem[] {
  if (locale === 'tr') return FAQS;
  const list = FAQ_TEXT[locale];
  return list.length === FAQS.length ? list : FAQS;
}

export function getBlogPosts(locale: Locale): BlogPost[] {
  if (locale === 'tr') return BLOG_POSTS;
  const text = BLOG_TEXT[locale];
  const dateFmt = new Intl.DateTimeFormat(LOCALE_TAGS[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return BLOG_POSTS.map((p) => {
    const t = text[p.slug];
    const date = dateFmt.format(new Date(`${p.isoDate}T00:00:00Z`));
    if (!t) return { ...p, date };
    return {
      ...p,
      date,
      title: t.title,
      category: t.category,
      readTime: t.readTime,
      summary: t.summary,
      author: { ...p.author, name: t.authorName ?? p.author.name, role: t.authorRole },
      content: { ...p.content, problem: t.problem, solution: t.solution },
    };
  });
}

export const getLocalizedPost = (locale: Locale, slug: string): BlogPost | undefined =>
  getBlogPosts(locale).find((p) => p.slug === slug);
