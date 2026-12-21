import type { Locale } from '@/i18n/config';

const tr = {
  badgeLive: 'Canlıda',
  badgeText: '{n} proje gerçek alan adlarında yayında',
  titleA: 'Hukuktan haritaya, e‑ticaretten SaaS’a',
  titleB: 'canlıda çalışan yazılımlar.',
  lead: 'KGLEX UYAP robotu, HaritaPlan 3D CBS, Panelde çok kiracılı SaaS ve daha fazlası — fikri, canlıda çalışan ürüne dönüştürüyoruz.',
  ctaPrimary: 'Projenizi Konuşalım',
  ctaSecondary: 'Ürünleri Canlı Deneyin',
  tablistLabel: 'Ürün vitrini',
  suites: [
    {
      tab: 'KGLEX',
      title: 'Avukatlar ve hukuk büroları için büro yönetim platformu',
      desc: 'Duruşma ajandası, müvekkil sanal POS tahsilatı, KEP entegrasyonu ve yapay zekâ mevzuat arama robotu.',
      cta: 'KGLEX detayları',
      stats: [
        { label: 'Dava & icra takibi', value: 'Tek panel', note: 'büro ekibi için' },
        { label: 'UYAP evrak taraması', value: 'Otomatik', note: 'arka planda' },
        { label: 'Müvekkil alanı', value: 'Web & mobil', note: 'dosya durumu' },
      ],
    },
    {
      tab: 'HaritaPlan',
      title: 'İmar, kadastro ve kamulaştırma mühendisliği SaaS',
      desc: 'İfraz, tevhid, terk hesapları, tapu harcı dökümü, kentsel dönüşüm %50+1 ve HKMO antetli teklif modülleri.',
      cta: 'HaritaPlan detayları',
      stats: [
        { label: '3194 Md. 18 DOP hesabı', value: 'Otomatik', note: 'çıktılar kontrol edilmeli' },
        { label: 'CAD dosya desteği', value: 'Netcad & DXF', note: 'çift yönlü' },
        { label: '3D gabari & kesit', value: 'Three.js WebGL', note: 'tarayıcıda' },
      ],
    },
    {
      tab: 'Panelde',
      title: 'Çok kiracılı emlak, ilan ve kurumsal müşteri yönetim platformu',
      desc: 'Müşteri talep eşleme motoru, sanal POS, çoklu şube yetkilendirme ve otomatik e-fatura altyapısı.',
      cta: 'Panelde detayları',
      stats: [
        { label: 'Ofis & şube yapısı', value: 'Çok kiracılı', note: 'her ofis ayrı' },
        { label: 'Canlı güncelleme', value: 'Socket.IO', note: 'anlık bildirim' },
        { label: 'Mobil & web senkronu', value: 'Expo / RN', note: 'tek API' },
      ],
    },
    {
      tab: 'E-Ticaret',
      title: 'Özel e-ticaret, restoran ve turizm çözümleri',
      desc: 'Fotoğraf ve kısa anketle cilt analizi, QR menü ve online sipariş, Bodrum villa/transfer rezervasyon sitesi.',
      cta: 'Flamantyou & Samatya detayları',
      stats: [
        { label: 'Cilt analizi · Flamantyou', value: 'Fotoğraf & anket', note: 'ürün önerisi' },
        { label: 'QR menü · Samatya', value: 'Online sipariş', note: 'B2B + B2C' },
        { label: 'Rezervasyon · Dolphin Bodrum', value: 'Villa & transfer', note: 'çok dilli' },
      ],
    },
  ],
  proof: [
    { value: 'Web & mobil', label: 'özel yazılım geliştirme' },
    { value: 'Canlıda', label: 'kendi alan adında ürün ve portallar' },
    { value: 'TR / EN / DE', label: 'çok dilli projeler' },
    { value: 'Doğrudan', label: 'geliştiriciyle iletişim' },
  ],
};

export type Messages = typeof tr;

const en: Messages = {
  badgeLive: 'Live',
  badgeText: '{n} projects running on real domains',
  titleA: 'From law to land surveying, e‑commerce to SaaS:',
  titleB: 'software that runs in production.',
  lead: 'The KGLEX UYAP bot, HaritaPlan 3D GIS, Panelde multi-tenant SaaS and more — we turn ideas into products that run in production.',
  ctaPrimary: 'Let’s Talk About Your Project',
  ctaSecondary: 'Try the Products Live',
  tablistLabel: 'Product showcase',
  suites: [
    {
      tab: 'KGLEX',
      title: 'A practice management platform for lawyers and law firms',
      desc: 'Hearing calendar, client payments via virtual POS, KEP (registered e-mail) integration and an AI legislation search bot.',
      cta: 'KGLEX details',
      stats: [
        { label: 'Case & enforcement tracking', value: 'One dashboard', note: 'for the whole firm' },
        { label: 'UYAP document scanning', value: 'Automatic', note: 'in the background' },
        { label: 'Client area', value: 'Web & mobile', note: 'case status' },
      ],
    },
    {
      tab: 'HaritaPlan',
      title: 'SaaS for zoning, cadastre and expropriation engineering',
      desc: 'Subdivision, amalgamation and land-cession calculations, title deed fee breakdowns, the 50%+1 rule in urban renewal and quotes on HKMO letterhead.',
      cta: 'HaritaPlan details',
      stats: [
        { label: 'DOP calculation (Law 3194, Art. 18)', value: 'Automatic', note: 'outputs must be checked' },
        { label: 'CAD file support', value: 'Netcad & DXF', note: 'import and export' },
        { label: '3D building envelope & section', value: 'Three.js WebGL', note: 'in the browser' },
      ],
    },
    {
      tab: 'Panelde',
      title: 'Multi-tenant platform for real estate, listings and corporate client management',
      desc: 'Client request matching engine, virtual POS, multi-branch permissions and automated e-invoicing.',
      cta: 'Panelde details',
      stats: [
        { label: 'Office & branch structure', value: 'Multi-tenant', note: 'each office separate' },
        { label: 'Live updates', value: 'Socket.IO', note: 'instant notifications' },
        { label: 'Mobile & web sync', value: 'Expo / RN', note: 'one API' },
      ],
    },
    {
      tab: 'E-Commerce',
      title: 'Custom e-commerce, restaurant and tourism solutions',
      desc: 'Skin analysis from a photo and a short quiz, QR menus and online ordering, and a booking website for villas and transfers in Bodrum.',
      cta: 'Flamantyou & Samatya details',
      stats: [
        { label: 'Skin analysis · Flamantyou', value: 'Photo & quiz', note: 'product recommendations' },
        { label: 'QR menu · Samatya', value: 'Online ordering', note: 'B2B + B2C' },
        { label: 'Bookings · Dolphin Bodrum', value: 'Villas & transfers', note: 'multilingual' },
      ],
    },
  ],
  proof: [
    { value: 'Web & mobile', label: 'custom software development' },
    { value: 'Live', label: 'products and portals on their own domains' },
    { value: 'TR / EN / DE', label: 'multilingual projects' },
    { value: 'Direct', label: 'contact with the developer' },
  ],
};

const de: Messages = {
  badgeLive: 'Live',
  badgeText: '{n} Projekte laufen auf echten Domains',
  titleA: 'Von Recht bis Vermessung, von E‑Commerce bis SaaS:',
  titleB: 'Software, die im Live-Betrieb läuft.',
  lead: 'Der KGLEX-UYAP-Bot, HaritaPlan 3D-GIS, Panelde als mandantenfähiges SaaS und mehr – wir machen aus Ideen Produkte, die im Live-Betrieb laufen.',
  ctaPrimary: 'Sprechen wir über Ihr Projekt',
  ctaSecondary: 'Produkte live testen',
  tablistLabel: 'Produktübersicht',
  suites: [
    {
      tab: 'KGLEX',
      title: 'Eine Kanzleimanagement-Plattform für Anwälte und Kanzleien',
      desc: 'Terminkalender für Verhandlungen, Mandantenzahlungen per virtuellem POS, KEP-Integration (registrierte E-Mail) und ein KI-Bot für die Rechtsrecherche.',
      cta: 'Details zu KGLEX',
      stats: [
        { label: 'Verfahren & Vollstreckung', value: 'Ein Dashboard', note: 'für das Kanzleiteam' },
        { label: 'UYAP-Dokumentenabruf', value: 'Automatisch', note: 'im Hintergrund' },
        { label: 'Mandantenbereich', value: 'Web & mobil', note: 'Aktenstatus' },
      ],
    },
    {
      tab: 'HaritaPlan',
      title: 'SaaS für Bauleitplanung, Kataster und Enteignungsverfahren',
      desc: 'Berechnungen für Teilung, Vereinigung und Flächenabtretung, Aufstellung der Grundbuchgebühren, die 50%+1-Regel der Stadterneuerung und Angebote mit HKMO-Briefkopf.',
      cta: 'Details zu HaritaPlan',
      stats: [
        { label: 'DOP-Berechnung (Gesetz 3194, Art. 18)', value: 'Automatisch', note: 'Ergebnisse sind zu prüfen' },
        { label: 'CAD-Dateiformate', value: 'Netcad & DXF', note: 'Import und Export' },
        { label: '3D-Baukörper & Schnitt', value: 'Three.js WebGL', note: 'im Browser' },
      ],
    },
    {
      tab: 'Panelde',
      title: 'Mandantenfähige Plattform für Immobilien, Inserate und Firmenkundenverwaltung',
      desc: 'Matching-Engine für Kundenanfragen, virtueller POS, Berechtigungen für mehrere Filialen und automatische E-Rechnung.',
      cta: 'Details zu Panelde',
      stats: [
        { label: 'Büro- & Filialstruktur', value: 'Mandantenfähig', note: 'jedes Büro getrennt' },
        { label: 'Live-Aktualisierung', value: 'Socket.IO', note: 'Benachrichtigung in Echtzeit' },
        { label: 'Mobil- & Web-Synchronisierung', value: 'Expo / RN', note: 'eine API' },
      ],
    },
    {
      tab: 'E-Commerce',
      title: 'Individuelle Lösungen für E-Commerce, Gastronomie und Tourismus',
      desc: 'Hautanalyse per Foto und kurzem Fragebogen, QR-Speisekarte und Online-Bestellung sowie eine Buchungswebsite für Villen und Transfers in Bodrum.',
      cta: 'Details zu Flamantyou & Samatya',
      stats: [
        { label: 'Hautanalyse · Flamantyou', value: 'Foto & Fragebogen', note: 'Produktempfehlung' },
        { label: 'QR-Speisekarte · Samatya', value: 'Online-Bestellung', note: 'B2B + B2C' },
        { label: 'Buchung · Dolphin Bodrum', value: 'Villa & Transfer', note: 'mehrsprachig' },
      ],
    },
  ],
  proof: [
    { value: 'Web & mobil', label: 'individuelle Softwareentwicklung' },
    { value: 'Live', label: 'Produkte und Portale unter eigener Domain' },
    { value: 'TR / EN / DE', label: 'mehrsprachige Projekte' },
    { value: 'Direkt', label: 'Kontakt zum Entwickler' },
  ],
};

const ru: Messages = {
  badgeLive: 'В работе',
  badgeText: 'Проектов на реальных доменах: {n}',
  titleA: 'От права до геодезии, от e‑commerce до SaaS —',
  titleB: 'программные продукты, которые уже работают.',
  lead: 'Робот KGLEX для UYAP, 3D ГИС HaritaPlan, мультиарендный SaaS Panelde и многое другое — мы превращаем идею в работающий продукт.',
  ctaPrimary: 'Обсудим ваш проект',
  ctaSecondary: 'Попробуйте продукты вживую',
  tablistLabel: 'Витрина продуктов',
  suites: [
    {
      tab: 'KGLEX',
      title: 'Платформа управления практикой для адвокатов и юридических бюро',
      desc: 'Календарь заседаний, приём платежей от клиентов через виртуальный POS, интеграция с KEP (зарегистрированная эл. почта) и ИИ-робот для поиска по законодательству.',
      cta: 'Подробнее о KGLEX',
      stats: [
        { label: 'Судебные и исполнительные дела', value: 'Единая панель', note: 'для команды бюро' },
        { label: 'Проверка документов в UYAP', value: 'Автоматически', note: 'в фоновом режиме' },
        { label: 'Кабинет клиента', value: 'Веб и мобильный', note: 'статус дела' },
      ],
    },
    {
      tab: 'HaritaPlan',
      title: 'SaaS для инженерных работ: градостроительство, кадастр и изъятие земель',
      desc: 'Расчёты раздела, объединения и безвозмездной передачи участков, разбивка пошлин за регистрацию права, правило 50%+1 при реновации и модуль предложений на бланке HKMO.',
      cta: 'Подробнее о HaritaPlan',
      stats: [
        { label: 'Расчёт DOP (закон 3194, ст. 18)', value: 'Автоматически', note: 'результаты нужно проверять' },
        { label: 'Поддержка файлов CAD', value: 'Netcad и DXF', note: 'импорт и экспорт' },
        { label: '3D-габариты и разрез', value: 'Three.js WebGL', note: 'в браузере' },
      ],
    },
    {
      tab: 'Panelde',
      title: 'Мультиарендная платформа для недвижимости, объявлений и работы с корпоративными клиентами',
      desc: 'Механизм подбора по запросам клиентов, виртуальный POS, права доступа для нескольких филиалов и автоматические электронные счета.',
      cta: 'Подробнее о Panelde',
      stats: [
        { label: 'Офисы и филиалы', value: 'Мультиарендность', note: 'каждый офис отдельно' },
        { label: 'Обновления в реальном времени', value: 'Socket.IO', note: 'мгновенные уведомления' },
        { label: 'Синхронизация веба и мобильного', value: 'Expo / RN', note: 'единый API' },
      ],
    },
    {
      tab: 'E-commerce',
      title: 'Индивидуальные решения для e-commerce, ресторанов и туризма',
      desc: 'Анализ кожи по фотографии и короткой анкете, QR-меню и онлайн-заказ, а также сайт бронирования вилл и трансферов в Бодруме.',
      cta: 'Подробнее о Flamantyou и Samatya',
      stats: [
        { label: 'Анализ кожи · Flamantyou', value: 'Фото и анкета', note: 'подбор продуктов' },
        { label: 'QR-меню · Samatya', value: 'Онлайн-заказ', note: 'B2B + B2C' },
        { label: 'Бронирование · Dolphin Bodrum', value: 'Виллы и трансферы', note: 'на нескольких языках' },
      ],
    },
  ],
  proof: [
    { value: 'Веб и мобильные', label: 'разработка ПО на заказ' },
    { value: 'В работе', label: 'продукты и порталы на своих доменах' },
    { value: 'TR / EN / DE', label: 'многоязычные проекты' },
    { value: 'Напрямую', label: 'общение с разработчиком' },
  ],
};

const ar: Messages = {
  badgeLive: 'قيد التشغيل',
  badgeText: 'عدد المشاريع العاملة على نطاقات حقيقية: {n}',
  titleA: 'من القانون إلى المساحة، ومن التجارة الإلكترونية إلى SaaS:',
  titleB: 'برمجيات تعمل فعليًا.',
  lead: 'روبوت KGLEX لنظام UYAP، ونظم المعلومات الجغرافية ثلاثية الأبعاد في HaritaPlan، ومنصة Panelde متعددة المستأجرين وغيرها — نحوّل الفكرة إلى منتج يعمل فعليًا.',
  ctaPrimary: 'لنتحدث عن مشروعكم',
  ctaSecondary: 'جرّبوا المنتجات مباشرة',
  tablistLabel: 'عرض المنتجات',
  suites: [
    {
      tab: 'KGLEX',
      title: 'منصة لإدارة العمل للمحامين ومكاتب المحاماة',
      desc: 'أجندة الجلسات، وتحصيل مدفوعات الموكلين عبر نقطة بيع افتراضية، والتكامل مع KEP (البريد الإلكتروني المسجّل)، وروبوت بحث في التشريعات بالذكاء الاصطناعي.',
      cta: 'تفاصيل KGLEX',
      stats: [
        { label: 'متابعة الدعاوى والتنفيذ', value: 'لوحة واحدة', note: 'لفريق المكتب' },
        { label: 'فحص مستندات UYAP', value: 'تلقائي', note: 'في الخلفية' },
        { label: 'مساحة الموكل', value: 'الويب والجوال', note: 'حالة الملف' },
      ],
    },
    {
      tab: 'HaritaPlan',
      title: 'منصة SaaS لهندسة التنظيم العمراني والسجل العقاري ونزع الملكية',
      desc: 'حسابات الإفراز والتوحيد والتنازل عن الأراضي، وتفصيل رسوم السجل العقاري، وقاعدة 50%+1 في التجديد الحضري، ووحدة عروض الأسعار بترويسة HKMO.',
      cta: 'تفاصيل HaritaPlan',
      stats: [
        { label: 'حساب DOP (القانون 3194، المادة 18)', value: 'تلقائي', note: 'يجب التحقق من النتائج' },
        { label: 'دعم ملفات CAD', value: 'Netcad و DXF', note: 'استيراد وتصدير' },
        { label: 'حدود البناء والمقطع ثلاثي الأبعاد', value: 'Three.js WebGL', note: 'في المتصفح' },
      ],
    },
    {
      tab: 'Panelde',
      title: 'منصة متعددة المستأجرين لإدارة العقارات والإعلانات وعملاء الشركات',
      desc: 'محرك مطابقة طلبات العملاء، ونقطة بيع افتراضية، وصلاحيات متعددة الفروع، وبنية فوترة إلكترونية تلقائية.',
      cta: 'تفاصيل Panelde',
      stats: [
        { label: 'هيكل المكاتب والفروع', value: 'متعدد المستأجرين', note: 'كل مكتب على حدة' },
        { label: 'تحديث مباشر', value: 'Socket.IO', note: 'إشعارات فورية' },
        { label: 'مزامنة الجوال والويب', value: 'Expo / RN', note: 'واجهة API واحدة' },
      ],
    },
    {
      tab: 'التجارة الإلكترونية',
      title: 'حلول مخصصة للتجارة الإلكترونية والمطاعم والسياحة',
      desc: 'تحليل البشرة عبر صورة واستبيان قصير، وقائمة QR والطلب عبر الإنترنت، وموقع لحجز الفلل وخدمات النقل في بودروم.',
      cta: 'تفاصيل Flamantyou و Samatya',
      stats: [
        { label: 'تحليل البشرة · Flamantyou', value: 'صورة واستبيان', note: 'اقتراح المنتجات' },
        { label: 'قائمة QR · Samatya', value: 'الطلب عبر الإنترنت', note: 'B2B + B2C' },
        { label: 'الحجز · Dolphin Bodrum', value: 'فلل ونقل', note: 'متعدد اللغات' },
      ],
    },
  ],
  proof: [
    { value: 'الويب والجوال', label: 'تطوير برمجيات مخصصة' },
    { value: 'قيد التشغيل', label: 'منتجات وبوابات على نطاقاتها الخاصة' },
    { value: 'TR / EN / DE', label: 'مشاريع متعددة اللغات' },
    { value: 'مباشرة', label: 'تواصل مع المطوّر' },
  ],
};

export const hero: Record<Locale, Messages> = { tr, en, de, ru, ar };
