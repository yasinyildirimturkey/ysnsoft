import type { Locale } from '@/i18n/config';

const tr = {
  title: 'Müşterilerimiz ne diyor?',
  lead: 'Müşterilerimizin kendi yazdığı ve yayınlanmasına izin verdiği yorumlar.',
};

export type Messages = typeof tr;

const en: Messages = {
  title: 'What do our clients say?',
  lead: 'Reviews written by our clients themselves and published with their permission.',
};

const de: Messages = {
  title: 'Was sagen unsere Kunden?',
  lead: 'Bewertungen, die unsere Kunden selbst verfasst und zur Veröffentlichung freigegeben haben.',
};

const ru: Messages = {
  title: 'Что говорят наши клиенты?',
  lead: 'Отзывы, которые наши клиенты написали сами и разрешили опубликовать.',
};

const ar: Messages = {
  title: 'ماذا يقول عملاؤنا؟',
  lead: 'آراء كتبها عملاؤنا بأنفسهم ووافقوا على نشرها.',
};

export const testimonials: Record<Locale, Messages> = { tr, en, de, ru, ar };
