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
    'HTTPS (TLS) ile Şifreli Bağlantı',
    'Masaüstü ve Mobil Uyumlu Arayüz',
    'Canlı Adreste Yayında',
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
    'Encrypted Connection over HTTPS (TLS)',
    'Interface for Desktop and Mobile',
    'Live at Its Own Address',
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
    'Verschlüsselte Verbindung über HTTPS (TLS)',
    'Oberfläche für Desktop und Mobilgeräte',
    'Live unter eigener Adresse',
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
    'Шифрованное соединение по HTTPS (TLS)',
    'Интерфейс для компьютеров и мобильных устройств',
    'Работает по собственному адресу',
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
    'اتصال مشفّر عبر HTTPS (TLS)',
    'واجهة للحاسوب والهاتف المحمول',
    'يعمل على عنوانه الخاص',
  ],
  footerEyebrow: 'إعداد خاص بشركتكم',
  footerText: 'نحن جاهزون لتقديم عرض حي وعرض سعر خاص.',
  requestQuote: 'اطلبوا عرض سعر لهذا المنتج',
};

export const productModal: Record<Locale, Messages> = { tr, en, de, ru, ar };
