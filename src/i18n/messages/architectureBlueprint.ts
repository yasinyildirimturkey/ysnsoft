import type { Locale } from '@/i18n/config';

/** layers dizisi ArchitectureBlueprint.tsx içindeki katman sırasıyla aynıdır (id, ikon ve renk bileşende kalır). */
const tr = {
  eyebrow: 'Mühendislik & Sistem Mimarisi',
  titleA: 'Büyük ölçekler için',
  titleB: 'kaya gibi sağlam mimari.',
  lead: 'Sistemlerimizin arkasındaki 5 katmanlı yüksek performanslı bulut topolojisini interaktif olarak inceleyin.',
  layers: [
    {
      title: '1. İstemci & Edge Katmanı',
      badge: 'Turbopack Edge',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobil'],
      description: 'Kullanıcının karşılaştığı tüm ekranlar coğrafi olarak en yakın sunucudan milisaniyeler içinde yüklenir. Three.js ile 3D harita gabarisi doğrudan tarayıcıda işlenir.',
    },
    {
      title: '2. API Ağ Geçidi & Soketler',
      badge: 'Ultra Düşük Gecikme',
      tech: ['Node.js & Express 4', 'Socket.IO Canlı İletişim', 'RESTful & GraphQL', 'Rate Limiting & CORS'],
      description: 'Panelde’nin emlak danışmanlarını anlık senkronize eden, sanal POS ve e-fatura hareketlerini yöneten yüksek verimli servis mimarisi.',
    },
    {
      title: '3. Robotik & Yapay Zeka Çekirdeği',
      badge: 'Otonom Otomasyon',
      tech: ['Python UYAP Botu', 'OCR Belge Ayrıştırıcı', 'Yerel LLM RAG', 'Cilt Analizi & Ürün Önerisi'],
      description: 'KGLEX için UYAP portallarını 7/24 tarayan otonom robotlar ve Flamantyou için fotoğraf ve kısa anketle ürün öneren cilt analizi aracı.',
    },
    {
      title: '4. Veri & Önbellek Mimarisi',
      badge: 'Yüksek Erişilebilirlik',
      tech: ['PostgreSQL & Prisma ORM', 'MariaDB (Sequelize)', 'Redis In-Memory Cache', 'Cloudflare R2 / S3'],
      description: 'Milyonlarca UYAP evrakını, kadastro parsel verilerini ve e-ticaret siparişlerini mikrosaniyeler içinde indeksleyen, otomatik çoğaltmalı veri tabanı kümesi.',
    },
    {
      title: '5. Kurumsal Güvenlik & KVKK',
      badge: 'Şifreli Bağlantı',
      tech: ['TLS 1.3 & AES-256', 'Cloudflare WAF / Anti-DDoS', 'KVKK & GDPR Denetim Logları', 'Mobil E-İmza & KEP'],
      description: 'Avukatların müvekkil sırları ve e-ticaret kullanıcılarının ödeme bilgileri banka düzeyinde şifreleme ve sürekli güvenlik izleme protokolleriyle korunur.',
    },
  ],
  activeLabel: 'Aktif Katman Özellikleri',
  techLabel: 'Kullanılan Kütüphaneler & Motorlar:',
  callout: 'Sıfır Güven (Zero-Trust) & Otomatik Yedeklilik',
  uptime: 'Katmanlı Mimari',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Engineering & System Architecture',
  titleA: 'Rock-solid architecture',
  titleB: 'built for large scale.',
  lead: 'Explore interactively the 5-layer, high-performance cloud topology behind our systems.',
  layers: [
    {
      title: '1. Client & Edge Layer',
      badge: 'Turbopack Edge',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobile'],
      description: 'Every screen the user sees loads within milliseconds from the geographically nearest server. With Three.js, the 3D building envelope on the map is rendered directly in the browser.',
    },
    {
      title: '2. API Gateway & Sockets',
      badge: 'Ultra-Low Latency',
      tech: ['Node.js & Express 4', 'Socket.IO Real-Time Messaging', 'RESTful & GraphQL', 'Rate Limiting & CORS'],
      description: 'A high-throughput service architecture that keeps Panelde’s real estate agents in sync in real time and handles virtual POS and e-invoice transactions.',
    },
    {
      title: '3. Robotics & AI Core',
      badge: 'Autonomous Automation',
      tech: ['Python UYAP Bot', 'OCR Document Parser', 'Local LLM RAG', 'Skin Analysis & Product Advice'],
      description: 'Autonomous bots that scan the UYAP portals (Turkey’s e-justice system) 24/7 for KGLEX, and a skin analysis tool for Flamantyou that recommends products from a photo and a short quiz.',
    },
    {
      title: '4. Data & Cache Architecture',
      badge: 'High Availability',
      tech: ['PostgreSQL & Prisma ORM', 'MariaDB (Sequelize)', 'Redis In-Memory Cache', 'Cloudflare R2 / S3'],
      description: 'A database cluster with automatic replication that indexes millions of UYAP documents, cadastral parcel data and e-commerce orders within microseconds.',
    },
    {
      title: '5. Enterprise Security & KVKK',
      badge: 'Encrypted Connections',
      tech: ['TLS 1.3 & AES-256', 'Cloudflare WAF / Anti-DDoS', 'KVKK & GDPR Audit Logs', 'Mobile E-Signature & KEP'],
      description: 'Lawyers’ client confidences and e-commerce users’ payment details are protected by bank-grade encryption and continuous security monitoring protocols.',
    },
  ],
  activeLabel: 'Active Layer Details',
  techLabel: 'Libraries & Engines Used:',
  callout: 'Zero-Trust & Automatic Redundancy',
  uptime: 'Layered Architecture',
};

const de: Messages = {
  eyebrow: 'Engineering & Systemarchitektur',
  titleA: 'Felsenfeste Architektur',
  titleB: 'für große Dimensionen.',
  lead: 'Erkunden Sie interaktiv die 5-schichtige Hochleistungs-Cloud-Topologie hinter unseren Systemen.',
  layers: [
    {
      title: '1. Client- & Edge-Schicht',
      badge: 'Turbopack Edge',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native Mobile'],
      description: 'Alle Oberflächen, die der Nutzer sieht, werden in Millisekunden vom geografisch nächstgelegenen Server geladen. Mit Three.js wird die 3D-Baukörperdarstellung auf der Karte direkt im Browser gerendert.',
    },
    {
      title: '2. API-Gateway & Sockets',
      badge: 'Extrem geringe Latenz',
      tech: ['Node.js & Express 4', 'Socket.IO Echtzeitkommunikation', 'RESTful & GraphQL', 'Rate Limiting & CORS'],
      description: 'Eine hocheffiziente Servicearchitektur, die die Immobilienberater von Panelde in Echtzeit synchronisiert und Transaktionen über virtuelles POS und E-Rechnung steuert.',
    },
    {
      title: '3. Robotik- & KI-Kern',
      badge: 'Autonome Automatisierung',
      tech: ['Python-UYAP-Bot', 'OCR-Dokumentenparser', 'Lokales LLM mit RAG', 'Hautanalyse & Produktempfehlung'],
      description: 'Autonome Bots, die für KGLEX rund um die Uhr die UYAP-Portale (türkisches Justizportal) durchsuchen, und ein Hautanalyse-Tool für Flamantyou, das anhand eines Fotos und eines kurzen Fragebogens Produkte empfiehlt.',
    },
    {
      title: '4. Daten- & Cache-Architektur',
      badge: 'Hochverfügbarkeit',
      tech: ['PostgreSQL & Prisma ORM', 'MariaDB (Sequelize)', 'Redis In-Memory Cache', 'Cloudflare R2 / S3'],
      description: 'Ein Datenbankcluster mit automatischer Replikation, der Millionen von UYAP-Dokumenten, Katasterflurstücksdaten und E-Commerce-Bestellungen in Mikrosekunden indexiert.',
    },
    {
      title: '5. Unternehmenssicherheit & KVKK',
      badge: 'Verschlüsselte Verbindung',
      tech: ['TLS 1.3 & AES-256', 'Cloudflare WAF / Anti-DDoS', 'KVKK- & DSGVO-Audit-Logs', 'Mobile E-Signatur & KEP'],
      description: 'Mandantengeheimnisse von Anwälten und Zahlungsdaten von E-Commerce-Nutzern werden durch Verschlüsselung auf Bankniveau und Protokolle zur kontinuierlichen Sicherheitsüberwachung geschützt.',
    },
  ],
  activeLabel: 'Merkmale der aktiven Schicht',
  techLabel: 'Eingesetzte Bibliotheken & Engines:',
  callout: 'Zero-Trust & automatische Redundanz',
  uptime: 'Schichtenarchitektur',
};

const ru: Messages = {
  eyebrow: 'Инженерия и системная архитектура',
  titleA: 'Надёжная как скала архитектура',
  titleB: 'для больших масштабов.',
  lead: 'Изучите в интерактивном режиме 5-уровневую высокопроизводительную облачную топологию, на которой построены наши системы.',
  layers: [
    {
      title: '1. Клиентский и Edge-уровень',
      badge: 'Turbopack Edge',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native для мобильных'],
      description: 'Все экраны, которые видит пользователь, загружаются за миллисекунды с географически ближайшего сервера. С помощью Three.js трёхмерные габариты застройки на карте отрисовываются прямо в браузере.',
    },
    {
      title: '2. API-шлюз и сокеты',
      badge: 'Сверхнизкая задержка',
      tech: ['Node.js & Express 4', 'Socket.IO: связь в реальном времени', 'RESTful & GraphQL', 'Rate Limiting & CORS'],
      description: 'Высокоэффективная сервисная архитектура, которая мгновенно синхронизирует риелторов Panelde и управляет операциями виртуального POS и электронных счетов.',
    },
    {
      title: '3. Ядро роботизации и ИИ',
      badge: 'Автономная автоматизация',
      tech: ['Python-бот для UYAP', 'OCR-парсер документов', 'Локальная LLM с RAG', 'Анализ кожи и подбор средств'],
      description: 'Автономные роботы, которые для KGLEX круглосуточно сканируют порталы UYAP (турецкая система электронного правосудия), и инструмент анализа кожи для Flamantyou, который подбирает средства по фотографии и короткой анкете.',
    },
    {
      title: '4. Архитектура данных и кэша',
      badge: 'Высокая доступность',
      tech: ['PostgreSQL & Prisma ORM', 'MariaDB (Sequelize)', 'Redis In-Memory Cache', 'Cloudflare R2 / S3'],
      description: 'Кластер баз данных с автоматической репликацией, который за микросекунды индексирует миллионы документов UYAP, кадастровые данные участков и заказы электронной коммерции.',
    },
    {
      title: '5. Корпоративная безопасность и KVKK',
      badge: 'Шифрованное соединение',
      tech: ['TLS 1.3 & AES-256', 'Cloudflare WAF / Anti-DDoS', 'Журналы аудита KVKK и GDPR', 'Мобильная э-подпись и KEP'],
      description: 'Тайны клиентов адвокатов и платёжные данные пользователей интернет-магазинов защищены шифрованием банковского уровня и протоколами непрерывного мониторинга безопасности.',
    },
  ],
  activeLabel: 'Характеристики активного уровня',
  techLabel: 'Используемые библиотеки и движки:',
  callout: 'Нулевое доверие (Zero-Trust) и автоматическое резервирование',
  uptime: 'Многоуровневая архитектура',
};

const ar: Messages = {
  eyebrow: 'الهندسة ومعمارية الأنظمة',
  titleA: 'معمارية راسخة كالصخر',
  titleB: 'للأحجام الكبيرة.',
  lead: 'استكشفوا بشكل تفاعلي الطوبولوجيا السحابية عالية الأداء المكوّنة من 5 طبقات التي تقف خلف أنظمتنا.',
  layers: [
    {
      title: '1. طبقة العميل و Edge',
      badge: 'Turbopack Edge',
      tech: ['Next.js 16 App Router', 'React 19', 'Three.js 3D WebGL', 'Expo / React Native للهاتف'],
      description: 'تُحمَّل جميع الشاشات التي يراها المستخدم خلال أجزاء من الثانية من أقرب خادم جغرافيًا. وبواسطة Three.js يُعرض الحجم العمراني ثلاثي الأبعاد على الخريطة مباشرة في المتصفح.',
    },
    {
      title: '2. بوابة API والمقابس',
      badge: 'زمن استجابة منخفض للغاية',
      tech: ['Node.js & Express 4', 'Socket.IO للتواصل اللحظي', 'RESTful & GraphQL', 'Rate Limiting & CORS'],
      description: 'معمارية خدمات عالية الكفاءة تُزامن مستشاري Panelde العقاريين لحظيًا وتدير حركات نقاط البيع الافتراضية والفواتير الإلكترونية.',
    },
    {
      title: '3. نواة الروبوتات والذكاء الاصطناعي',
      badge: 'أتمتة ذاتية التشغيل',
      tech: ['روبوت Python لـ UYAP', 'محلل مستندات OCR', 'LLM محلي مع RAG', 'تحليل البشرة واقتراح المنتجات'],
      description: 'روبوتات ذاتية التشغيل تمسح بوابات UYAP (نظام القضاء الإلكتروني التركي) على مدار الساعة لصالح KGLEX، وأداة لتحليل البشرة لصالح Flamantyou تقترح المنتجات اعتمادًا على صورة واستبيان قصير.',
    },
    {
      title: '4. معمارية البيانات والتخزين المؤقت',
      badge: 'توافر عالٍ',
      tech: ['PostgreSQL & Prisma ORM', 'MariaDB (Sequelize)', 'Redis In-Memory Cache', 'Cloudflare R2 / S3'],
      description: 'عنقود قواعد بيانات بنسخ متماثل تلقائي يفهرس ملايين مستندات UYAP وبيانات القطع المساحية وطلبات التجارة الإلكترونية خلال ميكروثوانٍ.',
    },
    {
      title: '5. أمن المؤسسات و KVKK',
      badge: 'اتصال مشفّر',
      tech: ['TLS 1.3 & AES-256', 'Cloudflare WAF / Anti-DDoS', 'سجلات تدقيق KVKK و GDPR', 'توقيع إلكتروني عبر الهاتف و KEP'],
      description: 'تُحمى أسرار موكلي المحامين وبيانات الدفع لمستخدمي التجارة الإلكترونية بتشفير بمستوى البنوك وبروتوكولات مراقبة أمنية مستمرة.',
    },
  ],
  activeLabel: 'خصائص الطبقة النشطة',
  techLabel: 'المكتبات والمحركات المستخدمة:',
  callout: 'انعدام الثقة (Zero-Trust) واحتياط تلقائي',
  uptime: 'معمارية متعددة الطبقات',
};

export const architectureBlueprint: Record<Locale, Messages> = { tr, en, de, ru, ar };
