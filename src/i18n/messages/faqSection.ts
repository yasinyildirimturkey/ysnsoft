import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Sıkça Sorulan Sorular',
  titleA: 'Aklınıza takılan tüm sorular,',
  titleB: 'şeffaf yanıtlar.',
  lead: 'Süreçlerimiz, geçiş planlarımız ve güvenlik altyapımız hakkında merak edilenler.',
  calloutTitle: 'Farklı bir sorunuz mu var?',
  calloutText: 'Kıdemli yazılım mimarlarımızla doğrudan görüşün.',
  calloutCta: 'Bize Ulaşın',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Frequently Asked Questions',
  titleA: 'Every question on your mind,',
  titleB: 'answered transparently.',
  lead: 'What people most often ask about our processes, migration plans and security infrastructure.',
  calloutTitle: 'Have a different question?',
  calloutText: 'Talk directly to our senior software architects.',
  calloutCta: 'Contact Us',
};

const de: Messages = {
  eyebrow: 'Häufig gestellte Fragen',
  titleA: 'Alle Fragen, die Sie beschäftigen,',
  titleB: 'transparent beantwortet.',
  lead: 'Was Sie über unsere Prozesse, Migrationspläne und Sicherheitsinfrastruktur wissen möchten.',
  calloutTitle: 'Sie haben eine andere Frage?',
  calloutText: 'Sprechen Sie direkt mit unseren erfahrenen Softwarearchitekten.',
  calloutCta: 'Kontakt aufnehmen',
};

const ru: Messages = {
  eyebrow: 'Частые вопросы',
  titleA: 'Все вопросы, которые вас волнуют,',
  titleB: 'и прозрачные ответы.',
  lead: 'О чём нас спрашивают чаще всего: процессы, планы перехода и инфраструктура безопасности.',
  calloutTitle: 'У вас другой вопрос?',
  calloutText: 'Обсудите его напрямую с нашими ведущими архитекторами ПО.',
  calloutCta: 'Связаться с нами',
};

const ar: Messages = {
  eyebrow: 'الأسئلة الشائعة',
  titleA: 'كل ما يدور في ذهنكم من أسئلة،',
  titleB: 'بإجابات شفافة.',
  lead: 'أكثر ما يُسأل عنه حول آليات عملنا وخطط الانتقال وبنيتنا الأمنية.',
  calloutTitle: 'هل لديكم سؤال آخر؟',
  calloutText: 'تحدثوا مباشرة مع كبار مهندسي البرمجيات لدينا.',
  calloutCta: 'تواصلوا معنا',
};

export const faqSection: Record<Locale, Messages> = { tr, en, de, ru, ar };
