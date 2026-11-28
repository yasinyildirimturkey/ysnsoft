import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Mühendislik & Altyapı Standartları',
  titleA: 'Geleceğin teknolojileriyle',
  titleB: 'sağlam temeller üzerine kurulu.',
  lead: 'Hantal sistemler yerine modern web ve bulut teknolojilerini kullanıyoruz. Ürünleriniz hem bugün ışık hızında çalışır hem de gelecekteki büyümenize hazır olur.',
  pillars: [
    {
      title: 'Milisaniyelik Edge Hızı',
      desc: 'Next.js 15 App Router ve sunucu taraflı önbellekleme (ISR) ile sayfalarınız ve API uç noktalarınız kullanıcıya göz açıp kapayıncaya kadar ulaşır.',
    },
    {
      title: 'Kurumsal Güvenlik & KVKK',
      desc: 'Tüm veri tabanları şifrelenmiş (AES-256), otomatik yedeklenen ve ISO 27001 bilişim güvenliği yönergelerine tam uyumlu sunucularda barındırılır.',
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
  lead: 'Instead of sluggish systems, we use modern web and cloud technologies. Your products run at lightning speed today and are ready for your future growth.',
  pillars: [
    {
      title: 'Millisecond Edge Speed',
      desc: 'With the Next.js 15 App Router and server-side caching (ISR), your pages and API endpoints reach users in the blink of an eye.',
    },
    {
      title: 'Enterprise Security & KVKK',
      desc: 'All databases are hosted on servers that are encrypted (AES-256), backed up automatically and fully compliant with ISO 27001 information security guidelines.',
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
  lead: 'Statt schwerfälliger Systeme setzen wir auf moderne Web- und Cloud-Technologien. Ihre Produkte laufen schon heute blitzschnell und sind für Ihr künftiges Wachstum gerüstet.',
  pillars: [
    {
      title: 'Edge-Geschwindigkeit in Millisekunden',
      desc: 'Mit dem Next.js 15 App Router und serverseitigem Caching (ISR) erreichen Ihre Seiten und API-Endpunkte die Nutzer im Handumdrehen.',
    },
    {
      title: 'Unternehmenssicherheit & KVKK',
      desc: 'Alle Datenbanken liegen auf Servern, die verschlüsselt (AES-256) sind, automatisch gesichert werden und den ISO-27001-Richtlinien für Informationssicherheit vollständig entsprechen.',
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
  lead: 'Вместо громоздких систем мы используем современные веб- и облачные технологии. Ваши продукты уже сегодня работают молниеносно и готовы к вашему будущему росту.',
  pillars: [
    {
      title: 'Edge-скорость в миллисекундах',
      desc: 'Благодаря Next.js 15 App Router и серверному кешированию (ISR) ваши страницы и конечные точки API доходят до пользователя в мгновение ока.',
    },
    {
      title: 'Корпоративная безопасность и KVKK',
      desc: 'Все базы данных размещены на серверах с шифрованием (AES-256), автоматическим резервным копированием и полным соответствием требованиям информационной безопасности ISO 27001.',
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
  lead: 'نستخدم تقنيات الويب والسحابة الحديثة بدلًا من الأنظمة الثقيلة. تعمل منتجاتكم اليوم بسرعة البرق وتكون جاهزة لنموكم في المستقبل.',
  pillars: [
    {
      title: 'سرعة Edge بالمللي ثانية',
      desc: 'بفضل Next.js 15 App Router والتخزين المؤقت من جهة الخادم (ISR) تصل صفحاتكم ونقاط نهاية API إلى المستخدم في لمح البصر.',
    },
    {
      title: 'أمان مؤسسي و KVKK',
      desc: 'تُستضاف جميع قواعد البيانات على خوادم مشفّرة (AES-256) تُنسخ احتياطيًا تلقائيًا ومتوافقة تمامًا مع إرشادات أمن المعلومات ISO 27001.',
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
