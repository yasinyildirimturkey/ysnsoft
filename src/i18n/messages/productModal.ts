import type { Locale } from '@/i18n/config';

const tr = {
  copyTitle: 'Site Adresini Kopyala',
  copied: 'Kopyalandı',
  share: 'Adresi Paylaş',
  visitLive: 'Canlı Siteyi Ziyaret Et',
  tabOverview: 'Modül Detayları',
  tabLive: 'Canlı Site Önizleme ({domain})',
  tabSpecs: 'Mimari & Güvenlik',
  statusLive: 'Yayında & Aktif',
  openFullscreen: 'Yeni Sekmede Tam Ekran Aç',
  ifNotLoading: 'Site açılmıyorsa:',
  overviewHeading: '{name} — Sistem Mimarisi & Açıklama',
  specsHeading: 'Kullanılan Teknolojiler & Güvenlik Standartları',
  specs: [
    'Uçtan Uca AES-256 Şifreleme ve TLS 1.3 Protokolü',
    'Cloudflare Edge Caching & Otomatik DDoS Koruması',
    'RESTful & GraphQL API Uç Noktaları ile Kolay Entegrasyon',
  ],
  footerEyebrow: 'Şirketinize Özel Kurulum',
  footerText: 'Canlı demo ve özel fiyat teklifi için hazırız.',
  requestQuote: 'Bu Ürün İçin Teklif Al',
};

export type Messages = typeof tr;

const en: Messages = {
  copyTitle: 'Copy Site Address',
  copied: 'Copied',
  share: 'Share Address',
  visitLive: 'Visit the Live Site',
  tabOverview: 'Module Details',
  tabLive: 'Live Site Preview ({domain})',
  tabSpecs: 'Architecture & Security',
  statusLive: 'Live & Active',
  openFullscreen: 'Open Full Screen in a New Tab',
  ifNotLoading: 'If the site doesn’t load:',
  overviewHeading: '{name} — System Architecture & Description',
  specsHeading: 'Technologies Used & Security Standards',
  specs: [
    'End-to-End AES-256 Encryption and the TLS 1.3 Protocol',
    'Cloudflare Edge Caching & Automatic DDoS Protection',
    'Easy Integration via RESTful & GraphQL API Endpoints',
  ],
  footerEyebrow: 'Set Up Specifically for Your Company',
  footerText: 'We are ready with a live demo and a custom quote.',
  requestQuote: 'Get a Quote for This Product',
};

const de: Messages = {
  copyTitle: 'Website-Adresse kopieren',
  copied: 'Kopiert',
  share: 'Adresse teilen',
  visitLive: 'Live-Website besuchen',
  tabOverview: 'Moduldetails',
  tabLive: 'Live-Vorschau ({domain})',
  tabSpecs: 'Architektur & Sicherheit',
  statusLive: 'Online & aktiv',
  openFullscreen: 'Im neuen Tab als Vollbild öffnen',
  ifNotLoading: 'Falls die Website nicht lädt:',
  overviewHeading: '{name} – Systemarchitektur & Beschreibung',
  specsHeading: 'Eingesetzte Technologien & Sicherheitsstandards',
  specs: [
    'Ende-zu-Ende-Verschlüsselung mit AES-256 und TLS-1.3-Protokoll',
    'Cloudflare Edge Caching & automatischer DDoS-Schutz',
    'Einfache Integration über RESTful- & GraphQL-API-Endpunkte',
  ],
  footerEyebrow: 'Individuelle Einrichtung für Ihr Unternehmen',
  footerText: 'Für eine Live-Demo und ein individuelles Preisangebot stehen wir bereit.',
  requestQuote: 'Angebot für dieses Produkt anfordern',
};

const ru: Messages = {
  copyTitle: 'Скопировать адрес сайта',
  copied: 'Скопировано',
  share: 'Поделиться адресом',
  visitLive: 'Перейти на работающий сайт',
  tabOverview: 'Описание модулей',
  tabLive: 'Предпросмотр сайта ({domain})',
  tabSpecs: 'Архитектура и безопасность',
  statusLive: 'Опубликован и работает',
  openFullscreen: 'Открыть на весь экран в новой вкладке',
  ifNotLoading: 'Если сайт не открывается:',
  overviewHeading: '{name} — архитектура системы и описание',
  specsHeading: 'Используемые технологии и стандарты безопасности',
  specs: [
    'Сквозное шифрование AES-256 и протокол TLS 1.3',
    'Cloudflare Edge Caching и автоматическая защита от DDoS',
    'Простая интеграция через конечные точки RESTful и GraphQL API',
  ],
  footerEyebrow: 'Внедрение специально для вашей компании',
  footerText: 'Мы готовы провести живую демонстрацию и подготовить индивидуальное ценовое предложение.',
  requestQuote: 'Получить предложение по этому продукту',
};

const ar: Messages = {
  copyTitle: 'نسخ عنوان الموقع',
  copied: 'تم النسخ',
  share: 'مشاركة العنوان',
  visitLive: 'زيارة الموقع الحي',
  tabOverview: 'تفاصيل الوحدات',
  tabLive: 'معاينة الموقع الحي ({domain})',
  tabSpecs: 'البنية والأمان',
  statusLive: 'منشور ونشط',
  openFullscreen: 'فتح بملء الشاشة في تبويب جديد',
  ifNotLoading: 'إذا لم يُفتح الموقع:',
  overviewHeading: '{name} — بنية النظام والوصف',
  specsHeading: 'التقنيات المستخدمة ومعايير الأمان',
  specs: [
    'تشفير AES-256 من طرف إلى طرف وبروتوكول TLS 1.3',
    'Cloudflare Edge Caching وحماية تلقائية من هجمات DDoS',
    'تكامل سهل عبر نقاط نهاية RESTful و GraphQL API',
  ],
  footerEyebrow: 'إعداد خاص بشركتكم',
  footerText: 'نحن جاهزون لتقديم عرض حي وعرض سعر خاص.',
  requestQuote: 'اطلبوا عرض سعر لهذا المنتج',
};

export const productModal: Record<Locale, Messages> = { tr, en, de, ru, ar };
