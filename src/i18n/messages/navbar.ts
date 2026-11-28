import type { Locale } from '@/i18n/config';

const tr = {
  skip: 'İçeriğe atla',
  navLabel: 'Ana menü',
  logoLabel: 'YSNSOFT — sayfa başına dön',
  links: {
    products: 'Ürünler',
    liveSites: 'Canlı Siteler',
    sandbox: 'Simülatör',
    cases: 'Vakalar',
    calculator: 'Fiyat',
    faq: 'SSS',
  },
  blog: 'Blog',
  blogMobile: 'Ar-Ge & Blog',
  demo: 'Demo',
  demoMobile: 'Demo Randevusu',
  cta: 'Teklif Alın',
  ctaShort: 'Teklif',
  openMenu: 'Menüyü aç',
  closeMenu: 'Menüyü kapat',
  language: 'Dil',
};

export type Messages = typeof tr;

const en: Messages = {
  skip: 'Skip to content',
  navLabel: 'Main menu',
  logoLabel: 'YSNSOFT — back to top',
  links: {
    products: 'Products',
    liveSites: 'Live Sites',
    sandbox: 'Simulator',
    cases: 'Case Studies',
    calculator: 'Pricing',
    faq: 'FAQ',
  },
  blog: 'Blog',
  blogMobile: 'R&D & Blog',
  demo: 'Demo',
  demoMobile: 'Book a Demo',
  cta: 'Get a Quote',
  ctaShort: 'Quote',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  language: 'Language',
};

const de: Messages = {
  skip: 'Zum Inhalt springen',
  navLabel: 'Hauptmenü',
  logoLabel: 'YSNSOFT — zurück zum Seitenanfang',
  links: {
    products: 'Produkte',
    liveSites: 'Live-Websites',
    sandbox: 'Simulator',
    cases: 'Fallstudien',
    calculator: 'Preise',
    faq: 'FAQ',
  },
  blog: 'Blog',
  blogMobile: 'F&E & Blog',
  demo: 'Demo',
  demoMobile: 'Demo-Termin',
  cta: 'Angebot anfordern',
  ctaShort: 'Angebot',
  openMenu: 'Menü öffnen',
  closeMenu: 'Menü schließen',
  language: 'Sprache',
};

const ru: Messages = {
  skip: 'Перейти к содержанию',
  navLabel: 'Главное меню',
  logoLabel: 'YSNSOFT — в начало страницы',
  links: {
    products: 'Продукты',
    liveSites: 'Сайты',
    sandbox: 'Симулятор',
    cases: 'Кейсы',
    calculator: 'Цены',
    faq: 'Вопросы',
  },
  blog: 'Блог',
  blogMobile: 'R&D и блог',
  demo: 'Демо',
  demoMobile: 'Запись на демо',
  cta: 'Получить предложение',
  ctaShort: 'Заявка',
  openMenu: 'Открыть меню',
  closeMenu: 'Закрыть меню',
  language: 'Язык',
};

const ar: Messages = {
  skip: 'انتقل إلى المحتوى',
  navLabel: 'القائمة الرئيسية',
  logoLabel: 'YSNSOFT — العودة إلى أعلى الصفحة',
  links: {
    products: 'المنتجات',
    liveSites: 'مواقع حيّة',
    sandbox: 'المحاكي',
    cases: 'دراسات حالة',
    calculator: 'الأسعار',
    faq: 'الأسئلة الشائعة',
  },
  blog: 'المدونة',
  blogMobile: 'البحث والتطوير والمدونة',
  demo: 'عرض تجريبي',
  demoMobile: 'موعد عرض تجريبي',
  cta: 'اطلب عرض سعر',
  ctaShort: 'عرض سعر',
  openMenu: 'فتح القائمة',
  closeMenu: 'إغلاق القائمة',
  language: 'اللغة',
};

export const navbar: Record<Locale, Messages> = { tr, en, de, ru, ar };
