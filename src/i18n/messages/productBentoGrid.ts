import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Gerçek Üretim Portföyü & Canlı Siteler',
  titleA: 'Canlıda yayında olan',
  titleB: 'YSNSOFT imza yazılımları.',
  lead: 'Hukuk bürolarından harita mühendislerine, e-ticaret sitelerinden multi-tenant portallara kadar gerçek web adreslerine sahip canlı ürünlerimiz.',
  filterAria: 'Ürünleri kategoriye göre filtrele',
  filters: {
    all: 'Tümü',
    legal: 'Hukuk',
    cad: 'Harita & CBS',
    saas: 'SaaS',
    ecommerce: 'E-Ticaret & AI',
    tourism: 'Turizm',
  },
  visitSiteTitle: '{domain} sitesine git',
  openDemo: 'Demoyu Aç',
  openSite: 'Siteyi Aç',
  projectPage: 'Proje sayfası',
  detailsAria: '{name} — detayları gör',
  details: 'Detayları Gör',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Real Production Portfolio & Live Sites',
  titleA: 'Live in production:',
  titleB: 'software with the YSNSOFT signature.',
  lead: 'From law firms to survey engineers, from e-commerce sites to multi-tenant portals: our live products, each on a real web address.',
  filterAria: 'Filter products by category',
  filters: {
    all: 'All',
    legal: 'Legal',
    cad: 'Mapping & GIS',
    saas: 'SaaS',
    ecommerce: 'E-Commerce & AI',
    tourism: 'Tourism',
  },
  visitSiteTitle: 'Go to {domain}',
  openDemo: 'Open Demo',
  openSite: 'Open Site',
  projectPage: 'Project page',
  detailsAria: '{name} — view details',
  details: 'View Details',
};

const de: Messages = {
  eyebrow: 'Echtes Produktivportfolio & Live-Websites',
  titleA: 'Live im Einsatz:',
  titleB: 'Software mit der Handschrift von YSNSOFT.',
  lead: 'Von Anwaltskanzleien bis zu Vermessungsingenieuren, von E-Commerce-Websites bis zu Multi-Tenant-Portalen: unsere Live-Produkte, jedes unter einer echten Webadresse.',
  filterAria: 'Produkte nach Kategorie filtern',
  filters: {
    all: 'Alle',
    legal: 'Recht',
    cad: 'Vermessung & GIS',
    saas: 'SaaS',
    ecommerce: 'E-Commerce & KI',
    tourism: 'Tourismus',
  },
  visitSiteTitle: '{domain} aufrufen',
  openDemo: 'Demo öffnen',
  openSite: 'Website öffnen',
  projectPage: 'Projektseite',
  detailsAria: '{name} – Details ansehen',
  details: 'Details ansehen',
};

const ru: Messages = {
  eyebrow: 'Реальное портфолио и работающие сайты',
  titleA: 'Уже работают:',
  titleB: 'фирменные продукты YSNSOFT.',
  lead: 'От юридических бюро до инженеров-геодезистов, от интернет-магазинов до мультиарендных порталов — наши работающие продукты с реальными веб-адресами.',
  filterAria: 'Фильтр продуктов по категории',
  filters: {
    all: 'Все',
    legal: 'Право',
    cad: 'Геодезия и ГИС',
    saas: 'SaaS',
    ecommerce: 'E-commerce и ИИ',
    tourism: 'Туризм',
  },
  visitSiteTitle: 'Перейти на сайт {domain}',
  openDemo: 'Открыть демо',
  openSite: 'Открыть сайт',
  projectPage: 'Страница проекта',
  detailsAria: '{name} — подробнее',
  details: 'Подробнее',
};

const ar: Messages = {
  eyebrow: 'أعمال حقيقية قيد التشغيل ومواقع حية',
  titleA: 'تعمل فعليًا الآن:',
  titleB: 'برمجيات تحمل توقيع YSNSOFT.',
  lead: 'من مكاتب المحاماة إلى مهندسي المساحة، ومن مواقع التجارة الإلكترونية إلى البوابات متعددة المستأجرين: منتجاتنا العاملة، ولكلٍّ منها عنوان ويب حقيقي.',
  filterAria: 'تصفية المنتجات حسب الفئة',
  filters: {
    all: 'الكل',
    legal: 'القانون',
    cad: 'المساحة ونظم المعلومات الجغرافية',
    saas: 'SaaS',
    ecommerce: 'التجارة الإلكترونية والذكاء الاصطناعي',
    tourism: 'السياحة',
  },
  visitSiteTitle: 'الانتقال إلى موقع {domain}',
  openDemo: 'فتح العرض التجريبي',
  openSite: 'فتح الموقع',
  projectPage: 'صفحة المشروع',
  detailsAria: '{name} — عرض التفاصيل',
  details: 'عرض التفاصيل',
};

export const productBentoGrid: Record<Locale, Messages> = { tr, en, de, ru, ar };
