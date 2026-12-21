import type { Locale } from '@/i18n/config';

/**
 * layers dizisi ArchitectureBlueprint.tsx içindeki katman sırasıyla aynıdır (id, ikon ve renk bileşende kalır).
 * Buradaki her teknoloji, canlıdaki projelerin kaynak kodunda gerçekten kullanılanlardır; kodda olmayan bir şey eklenmemeli.
 */
const tr = {
  eyebrow: 'Mühendislik & Sistem Mimarisi',
  titleA: 'Canlı ürünlerimizin arkasındaki',
  titleB: 'katmanlı mimari.',
  lead: 'Ürünlerimizde kullandığımız 5 katmanı ve her katmandaki teknolojileri interaktif olarak inceleyin.',
  layers: [
    {
      title: '1. İstemci Katmanı',
      badge: 'Next.js & React',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobil'],
      description: 'Web arayüzleri Next.js App Router ve React 19 ile, mobil uygulamalar Expo / React Native ile geliştirilir. HaritaPlan’da 3D bina gabarisi Three.js ile doğrudan tarayıcıda işlenir.',
    },
    {
      title: '2. API Katmanı & Soketler',
      badge: 'Gerçek Zamanlı İletişim',
      tech: ['Node.js & Express', 'Socket.IO Canlı İletişim', 'REST API', 'Rate Limiting & CORS'],
      description: 'Panelde ve DMyacht’ta Express tabanlı REST API ile Socket.IO birlikte çalışır; anlık bildirimler, sanal POS ödemeleri ve muhasebe kayıtları bu katmandan yönetilir.',
    },
    {
      title: '3. Robot & Yapay Zekâ Katmanı',
      badge: 'Otomasyon',
      tech: ['Node.js + Playwright UYAP Robotu', 'OCR Belge Okuma (Tesseract)', 'Claude API ile Yapay Zekâ Asistanı', 'Cilt Analizi & Ürün Önerisi'],
      description: 'KGLEX’te büronun kendi yetkili oturumuyla UYAP’ı tarayan robot; Flamantyou’da fotoğraf ve kısa anketle ürün öneren cilt analizi aracı ve yapay zekâ danışmanı çalışır.',
    },
    {
      title: '4. Veri Katmanı',
      badge: 'İlişkisel Veri Tabanı',
      tech: ['MySQL / MariaDB', 'Prisma ORM', 'Sequelize', 'Migration ile Şema Yönetimi'],
      description: 'UYAP evrak kayıtları, kadastro parsel verileri ve e-ticaret siparişleri MySQL / MariaDB üzerinde tutulur. Şema değişiklikleri migration dosyalarıyla yönetilir; KGLEX’te her yayından önce veri tabanı yedeği alınır.',
    },
    {
      title: '5. Güvenlik & KVKK',
      badge: 'Şifreli Bağlantı',
      tech: ['TLS (HTTPS)', 'JWT & bcrypt Kimlik Doğrulama', 'AES-256-GCM Alan Şifreleme (KGLEX)', 'KEP Entegrasyonu (KGLEX)'],
      description: 'Bağlantılar TLS ile şifrelenir, parolalar özetlenerek (bcrypt) saklanır. KVKK ve GDPR gereklilikleri her projede ayrıca değerlendirilir.',
    },
  ],
  activeLabel: 'Aktif Katman Özellikleri',
  techLabel: 'Kullanılan Kütüphaneler & Motorlar:',
  callout: 'Her katmanın sorumluluğu ayrıdır',
  uptime: 'Katmanlı Mimari',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Engineering & System Architecture',
  titleA: 'The layered architecture',
  titleB: 'behind our live products.',
  lead: 'Explore the 5 layers we use in our products and the technologies in each of them.',
  layers: [
    {
      title: '1. Client Layer',
      badge: 'Next.js & React',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobile'],
      description: 'Web interfaces are built with the Next.js App Router and React 19, mobile apps with Expo / React Native. In HaritaPlan, the 3D building envelope is rendered directly in the browser with Three.js.',
    },
    {
      title: '2. API Layer & Sockets',
      badge: 'Real-Time Messaging',
      tech: ['Node.js & Express', 'Socket.IO Real-Time Messaging', 'REST API', 'Rate Limiting & CORS'],
      description: 'In Panelde and DMyacht an Express-based REST API works together with Socket.IO; live notifications, virtual POS payments and accounting records are handled in this layer.',
    },
    {
      title: '3. Robot & AI Layer',
      badge: 'Automation',
      tech: ['Node.js + Playwright UYAP Robot', 'OCR Document Reading (Tesseract)', 'AI Assistant on the Claude API', 'Skin Analysis & Product Advice'],
      description: 'In KGLEX, a robot scans UYAP (Turkey’s e-justice system) using the law firm’s own authorized session; in Flamantyou, a skin analysis tool recommends products from a photo and a short quiz, alongside an AI advisor.',
    },
    {
      title: '4. Data Layer',
      badge: 'Relational Database',
      tech: ['MySQL / MariaDB', 'Prisma ORM', 'Sequelize', 'Schema Management with Migrations'],
      description: 'UYAP document records, cadastral parcel data and e-commerce orders are stored in MySQL / MariaDB. Schema changes are managed with migration files; in KGLEX a database backup is taken before every release.',
    },
    {
      title: '5. Security & KVKK',
      badge: 'Encrypted Connections',
      tech: ['TLS (HTTPS)', 'JWT & bcrypt Authentication', 'AES-256-GCM Field Encryption (KGLEX)', 'KEP Integration (KGLEX)'],
      description: 'Connections are encrypted with TLS and passwords are stored hashed (bcrypt). KVKK and GDPR requirements are assessed separately for each project.',
    },
  ],
  activeLabel: 'Active Layer Details',
  techLabel: 'Libraries & Engines Used:',
  callout: 'Each layer has its own responsibility',
  uptime: 'Layered Architecture',
};

const de: Messages = {
  eyebrow: 'Engineering & Systemarchitektur',
  titleA: 'Die Schichtenarchitektur',
  titleB: 'hinter unseren Live-Produkten.',
  lead: 'Erkunden Sie die 5 Schichten, die wir in unseren Produkten einsetzen, und die Technologien jeder Schicht.',
  layers: [
    {
      title: '1. Client-Schicht',
      badge: 'Next.js & React',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobile'],
      description: 'Weboberflächen entstehen mit dem Next.js App Router und React 19, mobile Apps mit Expo / React Native. In HaritaPlan wird die 3D-Baukörperdarstellung mit Three.js direkt im Browser gerendert.',
    },
    {
      title: '2. API-Schicht & Sockets',
      badge: 'Echtzeitkommunikation',
      tech: ['Node.js & Express', 'Socket.IO Echtzeitkommunikation', 'REST-API', 'Rate Limiting & CORS'],
      description: 'In Panelde und DMyacht arbeitet eine Express-basierte REST-API mit Socket.IO zusammen; Live-Benachrichtigungen, Zahlungen über virtuelles POS und Buchhaltungsdaten laufen über diese Schicht.',
    },
    {
      title: '3. Roboter- & KI-Schicht',
      badge: 'Automatisierung',
      tech: ['UYAP-Roboter mit Node.js + Playwright', 'OCR-Dokumentenerkennung (Tesseract)', 'KI-Assistent über die Claude API', 'Hautanalyse & Produktempfehlung'],
      description: 'In KGLEX durchsucht ein Roboter UYAP (türkisches Justizportal) mit der eigenen autorisierten Sitzung der Kanzlei; in Flamantyou empfiehlt ein Hautanalyse-Tool anhand eines Fotos und eines kurzen Fragebogens Produkte, ergänzt durch einen KI-Berater.',
    },
    {
      title: '4. Datenschicht',
      badge: 'Relationale Datenbank',
      tech: ['MySQL / MariaDB', 'Prisma ORM', 'Sequelize', 'Schemaverwaltung mit Migrationen'],
      description: 'UYAP-Dokumentdaten, Katasterflurstücksdaten und E-Commerce-Bestellungen liegen in MySQL / MariaDB. Schemaänderungen werden über Migrationsdateien verwaltet; bei KGLEX wird vor jeder Veröffentlichung ein Datenbank-Backup erstellt.',
    },
    {
      title: '5. Sicherheit & KVKK',
      badge: 'Verschlüsselte Verbindung',
      tech: ['TLS (HTTPS)', 'Authentifizierung mit JWT & bcrypt', 'AES-256-GCM-Feldverschlüsselung (KGLEX)', 'KEP-Anbindung (KGLEX)'],
      description: 'Verbindungen werden mit TLS verschlüsselt, Passwörter als Hash (bcrypt) gespeichert. Die Anforderungen von KVKK und DSGVO werden bei jedem Projekt gesondert bewertet.',
    },
  ],
  activeLabel: 'Merkmale der aktiven Schicht',
  techLabel: 'Eingesetzte Bibliotheken & Engines:',
  callout: 'Jede Schicht hat ihre eigene Aufgabe',
  uptime: 'Schichtenarchitektur',
};

const ru: Messages = {
  eyebrow: 'Инженерия и системная архитектура',
  titleA: 'Многоуровневая архитектура',
  titleB: 'наших работающих продуктов.',
  lead: 'Изучите 5 уровней, которые мы используем в своих продуктах, и технологии каждого уровня.',
  layers: [
    {
      title: '1. Клиентский уровень',
      badge: 'Next.js & React',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native для мобильных'],
      description: 'Веб-интерфейсы создаются на Next.js App Router и React 19, мобильные приложения — на Expo / React Native. В HaritaPlan трёхмерные габариты застройки отрисовываются с помощью Three.js прямо в браузере.',
    },
    {
      title: '2. Уровень API и сокеты',
      badge: 'Связь в реальном времени',
      tech: ['Node.js & Express', 'Socket.IO: связь в реальном времени', 'REST API', 'Rate Limiting & CORS'],
      description: 'В Panelde и DMyacht REST API на Express работает вместе с Socket.IO; через этот уровень проходят мгновенные уведомления, платежи через виртуальный POS и бухгалтерские записи.',
    },
    {
      title: '3. Уровень роботов и ИИ',
      badge: 'Автоматизация',
      tech: ['Робот UYAP на Node.js + Playwright', 'Распознавание документов OCR (Tesseract)', 'ИИ-ассистент на Claude API', 'Анализ кожи и подбор средств'],
      description: 'В KGLEX робот сканирует UYAP (турецкая система электронного правосудия) в собственной авторизованной сессии бюро; в Flamantyou инструмент анализа кожи подбирает средства по фотографии и короткой анкете, а также работает ИИ-консультант.',
    },
    {
      title: '4. Уровень данных',
      badge: 'Реляционная база данных',
      tech: ['MySQL / MariaDB', 'Prisma ORM', 'Sequelize', 'Управление схемой через миграции'],
      description: 'Записи о документах UYAP, кадастровые данные участков и заказы интернет-магазинов хранятся в MySQL / MariaDB. Изменения схемы ведутся через файлы миграций; в KGLEX перед каждым выпуском создаётся резервная копия базы данных.',
    },
    {
      title: '5. Безопасность и KVKK',
      badge: 'Шифрованное соединение',
      tech: ['TLS (HTTPS)', 'Аутентификация JWT и bcrypt', 'Шифрование полей AES-256-GCM (KGLEX)', 'Интеграция с KEP (KGLEX)'],
      description: 'Соединения шифруются по TLS, пароли хранятся в виде хеша (bcrypt). Требования KVKK и GDPR оцениваются отдельно в каждом проекте.',
    },
  ],
  activeLabel: 'Характеристики активного уровня',
  techLabel: 'Используемые библиотеки и движки:',
  callout: 'У каждого уровня своя зона ответственности',
  uptime: 'Многоуровневая архитектура',
};

const ar: Messages = {
  eyebrow: 'الهندسة ومعمارية الأنظمة',
  titleA: 'المعمارية متعددة الطبقات',
  titleB: 'خلف منتجاتنا العاملة.',
  lead: 'استكشفوا الطبقات الخمس التي نستخدمها في منتجاتنا والتقنيات المستخدمة في كل طبقة.',
  layers: [
    {
      title: '1. طبقة العميل',
      badge: 'Next.js & React',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native للهاتف'],
      description: 'تُبنى واجهات الويب باستخدام Next.js App Router و React 19، وتطبيقات الهاتف باستخدام Expo / React Native. وفي HaritaPlan يُعرض الحجم العمراني ثلاثي الأبعاد بواسطة Three.js مباشرة في المتصفح.',
    },
    {
      title: '2. طبقة API والمقابس',
      badge: 'تواصل لحظي',
      tech: ['Node.js & Express', 'Socket.IO للتواصل اللحظي', 'REST API', 'Rate Limiting & CORS'],
      description: 'في Panelde و DMyacht تعمل واجهة REST API المبنية على Express مع Socket.IO؛ وتُدار عبر هذه الطبقة الإشعارات اللحظية ومدفوعات نقاط البيع الافتراضية والسجلات المحاسبية.',
    },
    {
      title: '3. طبقة الروبوت والذكاء الاصطناعي',
      badge: 'أتمتة',
      tech: ['روبوت UYAP بـ Node.js + Playwright', 'قراءة المستندات OCR (Tesseract)', 'مساعد ذكاء اصطناعي عبر Claude API', 'تحليل البشرة واقتراح المنتجات'],
      description: 'في KGLEX يمسح روبوت نظام UYAP (نظام القضاء الإلكتروني التركي) عبر الجلسة المصرّح بها الخاصة بالمكتب؛ وفي Flamantyou تقترح أداة تحليل البشرة المنتجات اعتمادًا على صورة واستبيان قصير، إلى جانب مستشار بالذكاء الاصطناعي.',
    },
    {
      title: '4. طبقة البيانات',
      badge: 'قاعدة بيانات علائقية',
      tech: ['MySQL / MariaDB', 'Prisma ORM', 'Sequelize', 'إدارة المخطط عبر ملفات الترحيل'],
      description: 'تُحفظ سجلات مستندات UYAP وبيانات القطع المساحية وطلبات التجارة الإلكترونية في MySQL / MariaDB. تُدار تغييرات المخطط عبر ملفات الترحيل؛ وفي KGLEX تؤخذ نسخة احتياطية من قاعدة البيانات قبل كل إصدار.',
    },
    {
      title: '5. الأمن و KVKK',
      badge: 'اتصال مشفّر',
      tech: ['TLS (HTTPS)', 'مصادقة JWT و bcrypt', 'تشفير الحقول AES-256-GCM (KGLEX)', 'تكامل KEP (KGLEX)'],
      description: 'تُشفَّر الاتصالات عبر TLS وتُحفظ كلمات المرور على شكل تجزئة (bcrypt). أما متطلبات KVKK و GDPR فتُقيَّم في كل مشروع على حدة.',
    },
  ],
  activeLabel: 'خصائص الطبقة النشطة',
  techLabel: 'المكتبات والمحركات المستخدمة:',
  callout: 'لكل طبقة مسؤوليتها الخاصة',
  uptime: 'معمارية متعددة الطبقات',
};

export const architectureBlueprint: Record<Locale, Messages> = { tr, en, de, ru, ar };
