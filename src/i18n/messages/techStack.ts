import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Mühendislik & Altyapı Standartları',
  titleA: 'Geleceğin teknolojileriyle',
  titleB: 'sağlam temeller üzerine kurulu.',
  lead: 'Hantal sistemler yerine modern web teknolojilerini kullanıyoruz; ürünleriniz bugün hızlı çalışır ve büyümeye uygun bir temel üzerine kurulur.',
  pillars: [
    {
      title: 'Hızlı Açılan Sayfalar',
      desc: 'Next.js App Router ve sunucu taraflı önbellekleme ile sayfalar önceden hazırlanır ve hızlı açılır.',
    },
    {
      title: 'Kurumsal Güvenlik & KVKK',
      desc: 'Bağlantılar TLS ile şifrelenir, veri tabanları düzenli yedeklenir. KVKK ve benzeri uyum gereklilikleri her projede ayrıca değerlendirilir.',
    },
    {
      title: 'Apple UI/UX Deneyimi',
      desc: 'Karmaşık kurumsal yazılımları bile herkesin ilk bakışta kolayca kullanabileceği yalınlıkta ve zarafette tasarlıyoruz.',
    },
  ],
  badgesTitle: 'Aktif Olarak Geliştirdiğimiz Teknolojiler',
  // TECH_STACK_ITEMS ile aynı sırada
  itemDescs: [
    'App Router & Turbopack',
    'Modern Bileşen Mimarisi',
    '3D Harita & Gabari Modelleme',
    'Otonom Robot & OCR',
    'Yüksek Hızlı API Katmanı',
    'İlişkisel Veri Güvenliği',
    'Harita & Parsel Sorgulama',
    'iOS & Android Native Mobil',
  ],
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Engineering & Infrastructure Standards',
  titleA: 'Built on solid foundations',
  titleB: 'with the technologies of the future.',
  lead: 'Instead of sluggish systems, we use modern web technologies; your products run fast today and are built on a foundation that can grow with you.',
  pillars: [
    {
      title: 'Fast-Loading Pages',
      desc: 'With the Next.js App Router and server-side caching, pages are prepared in advance and load quickly.',
    },
    {
      title: 'Enterprise Security & KVKK',
      desc: 'Connections are encrypted with TLS and databases are backed up regularly. Compliance requirements such as KVKK or GDPR are assessed separately for each project.',
    },
    {
      title: 'Apple UI/UX Experience',
      desc: 'We design even complex enterprise software with a simplicity and elegance that anyone can use easily at first glance.',
    },
  ],
  badgesTitle: 'Technologies We Actively Build With',
  itemDescs: [
    'App Router & Turbopack',
    'Modern Component Architecture',
    '3D Map & Building Envelope Modelling',
    'Autonomous Robot & OCR',
    'High-Speed API Layer',
    'Relational Data Security',
    'Map & Parcel Queries',
    'Native iOS & Android Mobile',
  ],
};

const de: Messages = {
  eyebrow: 'Engineering- & Infrastrukturstandards',
  titleA: 'Mit den Technologien der Zukunft',
  titleB: 'auf solidem Fundament gebaut.',
  lead: 'Statt schwerfälliger Systeme setzen wir auf moderne Webtechnologien; Ihre Produkte laufen heute schnell und stehen auf einem Fundament, das mit Ihnen wachsen kann.',
  pillars: [
    {
      title: 'Schnell ladende Seiten',
      desc: 'Mit dem Next.js App Router und serverseitigem Caching werden Seiten vorab aufbereitet und laden schnell.',
    },
    {
      title: 'Unternehmenssicherheit & KVKK',
      desc: 'Verbindungen sind per TLS verschlüsselt, Datenbanken werden regelmäßig gesichert. Anforderungen wie DSGVO oder KVKK werden für jedes Projekt gesondert geprüft.',
    },
    {
      title: 'Apple-UI/UX-Erlebnis',
      desc: 'Selbst komplexe Unternehmenssoftware gestalten wir so schlicht und elegant, dass jeder sie auf den ersten Blick mühelos bedienen kann.',
    },
  ],
  badgesTitle: 'Technologien, mit denen wir aktiv entwickeln',
  itemDescs: [
    'App Router & Turbopack',
    'Moderne Komponentenarchitektur',
    '3D-Karten & Baukörpermodellierung',
    'Autonomer Roboter & OCR',
    'Hochperformante API-Schicht',
    'Relationale Datensicherheit',
    'Karten- & Flurstücksabfrage',
    'Native Mobile-Apps für iOS & Android',
  ],
};

const ru: Messages = {
  eyebrow: 'Стандарты инженерии и инфраструктуры',
  titleA: 'На технологиях будущего,',
  titleB: 'на прочном фундаменте.',
  lead: 'Вместо громоздких систем мы используем современные веб-технологии; ваши продукты быстро работают уже сегодня и построены на основе, которая может расти вместе с вами.',
  pillars: [
    {
      title: 'Быстрая загрузка страниц',
      desc: 'Благодаря Next.js App Router и серверному кешированию страницы готовятся заранее и быстро открываются.',
    },
    {
      title: 'Корпоративная безопасность и KVKK',
      desc: 'Соединения шифруются по TLS, базы данных регулярно резервируются. Требования вроде KVKK или GDPR оцениваются отдельно для каждого проекта.',
    },
    {
      title: 'UI/UX в стиле Apple',
      desc: 'Даже сложное корпоративное ПО мы проектируем настолько простым и изящным, что каждый легко пользуется им с первого взгляда.',
    },
  ],
  badgesTitle: 'Технологии, с которыми мы активно работаем',
  itemDescs: [
    'App Router и Turbopack',
    'Современная компонентная архитектура',
    '3D-карты и моделирование габаритов застройки',
    'Автономный робот и OCR',
    'Высокоскоростной API-слой',
    'Безопасность реляционных данных',
    'Карты и запросы по участкам',
    'Нативные приложения для iOS и Android',
  ],
};

const ar: Messages = {
  eyebrow: 'معايير الهندسة والبنية التحتية',
  titleA: 'بتقنيات المستقبل',
  titleB: 'وعلى أسس متينة.',
  lead: 'نستخدم تقنيات الويب الحديثة بدلًا من الأنظمة الثقيلة؛ تعمل منتجاتكم بسرعة اليوم وتُبنى على أساس قادر على النمو معكم.',
  pillars: [
    {
      title: 'صفحات سريعة التحميل',
      desc: 'بفضل Next.js App Router والتخزين المؤقت من جهة الخادم تُجهَّز الصفحات مسبقًا وتُفتح بسرعة.',
    },
    {
      title: 'أمان مؤسسي و KVKK',
      desc: 'تُشفَّر الاتصالات عبر TLS وتُنسخ قواعد البيانات احتياطيًا بانتظام. تُقيَّم متطلبات الامتثال مثل KVKK أو GDPR لكل مشروع على حدة.',
    },
    {
      title: 'تجربة Apple UI/UX',
      desc: 'نصمم حتى البرمجيات المؤسسية المعقدة ببساطة وأناقة تجعل استخدامها سهلًا على الجميع من النظرة الأولى.',
    },
  ],
  badgesTitle: 'التقنيات التي نطوّر بها فعليًا',
  itemDescs: [
    'App Router و Turbopack',
    'بنية مكوّنات حديثة',
    'خرائط ثلاثية الأبعاد ونمذجة حدود البناء',
    'روبوت مستقل و OCR',
    'طبقة API عالية السرعة',
    'أمان البيانات العلائقية',
    'الخرائط والاستعلام عن القطع',
    'تطبيقات أصلية لـ iOS و Android',
  ],
};

export const techStack: Record<Locale, Messages> = { tr, en, de, ru, ar };
