import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Fark Yaratan Mühendislik',
  titleA: 'Eski nesil çözümler vs.',
  titleB: 'YSNSOFT Canlı Ürün Ekosistemi.',
  lead: 'Şirketinizi geleceğe taşırken operasyonel verimi nasıl 10 katına çıkardığımızı gerçek ürün kabiliyetlerimizle görün.',
  colCriterion: 'Sektörel Kriter',
  colTraditional: 'Geleneksel Yazılımlar',
  colYsnsoft: 'YSNSOFT Çözümleri',
  items: [
    {
      feature: 'Hukuk & UYAP Entegrasyonu (KGLEX)',
      traditional: 'Manuel portal taraması, kaçan tebligatlar ve süreli duruşma riskleri',
      ysnsoft: 'Otonom Python UYAP robotu ile 7/24 otomatik tarama ve anlık SMS',
    },
    {
      feature: 'Harita & İmar CAD Desteği (HaritaPlan)',
      traditional: 'Pahalı masaüstü CAD lisansları, saatler süren manuel DOP hesabı',
      ysnsoft: 'Tarayıcıda Netcad (.ncn) & DXF okuma, 1.2 saniyede resmi 3194 Md. 18 çıktısı',
    },
    {
      feature: 'Çok Kiracılı Portal Mimarisi (Panelde)',
      traditional: 'Her şubeye ayrı veritabanı kurma masrafı ve senkronizasyon kopukluğu',
      ysnsoft: 'Tek altyapıda binlerce bağımsız ofis/acente, Socket.IO ve Expo mobil API',
    },
    {
      feature: 'E-Ticarette Yapay Zeka (Flamantyou)',
      traditional: 'Standart ürün listesi, statik filtreler ve %70 sepet terk oranı',
      ysnsoft: 'Kamerayla AI Cilt Analizi, kişiye özel reçete ve %42 sepet dönüşüm artışı',
    },
    {
      feature: 'Açılış & İşlem Hızı',
      traditional: 'Hantal monolitik eski kodlar (3 ila 8 saniye)',
      ysnsoft: 'Next.js 16 + React 19 Turbopack mimarisi ile < 0.2 saniye',
    },
    {
      feature: 'Sunucu ve Bakım Masrafları',
      traditional: 'Fahiş yıllık yenileme ücretleri ve şirket içi sunucu elektrik masrafı',
      ysnsoft: 'Sıfır donanım masrafı; otomatik yedekli bulut ve kesintisiz arka plan güncellemeleri',
    },
  ],
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Engineering That Makes a Difference',
  titleA: 'Legacy solutions vs.',
  titleB: 'the YSNSOFT Live Product Ecosystem.',
  lead: 'See, through the real capabilities of our products, how we multiply operational efficiency tenfold while taking your company into the future.',
  colCriterion: 'Industry Criterion',
  colTraditional: 'Traditional Software',
  colYsnsoft: 'YSNSOFT Solutions',
  items: [
    {
      feature: 'Legal & UYAP Integration (KGLEX)',
      traditional: 'Manual checks of the UYAP court portal, missed notifications and the risk of missing time-limited hearings',
      ysnsoft: 'Autonomous Python UYAP robot with 24/7 automatic scanning and instant SMS alerts',
    },
    {
      feature: 'Surveying & Zoning CAD Support (HaritaPlan)',
      traditional: 'Expensive desktop CAD licences and manual DOP (land contribution) calculations that take hours',
      ysnsoft: 'Reads Netcad (.ncn) & DXF in the browser; official output under Zoning Law 3194, Art. 18 in 1.2 seconds',
    },
    {
      feature: 'Multi-Tenant Portal Architecture (Panelde)',
      traditional: 'The cost of a separate database for every branch, and broken synchronisation',
      ysnsoft: 'Thousands of independent offices/agencies on one infrastructure, with Socket.IO and an Expo mobile API',
    },
    {
      feature: 'AI in E-Commerce (Flamantyou)',
      traditional: 'Standard product listings, static filters and a 70% cart abandonment rate',
      ysnsoft: 'Camera-based AI skin analysis, personalised regimens and a 42% increase in cart conversion',
    },
    {
      feature: 'Load & Processing Speed',
      traditional: 'Sluggish monolithic legacy code (3 to 8 seconds)',
      ysnsoft: '< 0.2 seconds with the Next.js 16 + React 19 Turbopack architecture',
    },
    {
      feature: 'Server & Maintenance Costs',
      traditional: 'Exorbitant annual renewal fees and the electricity cost of on-premise servers',
      ysnsoft: 'Zero hardware costs; cloud with automatic backups and uninterrupted background updates',
    },
  ],
};

const de: Messages = {
  eyebrow: 'Engineering, das den Unterschied macht',
  titleA: 'Lösungen der alten Generation vs.',
  titleB: 'das YSNSOFT Live-Produkt-Ökosystem.',
  lead: 'Sehen Sie anhand der realen Fähigkeiten unserer Produkte, wie wir Ihr Unternehmen in die Zukunft führen und dabei die operative Effizienz verzehnfachen.',
  colCriterion: 'Branchenkriterium',
  colTraditional: 'Herkömmliche Software',
  colYsnsoft: 'YSNSOFT-Lösungen',
  items: [
    {
      feature: 'Recht & UYAP-Integration (KGLEX)',
      traditional: 'Manuelles Durchsuchen des UYAP-Justizportals, verpasste Zustellungen und das Risiko versäumter fristgebundener Verhandlungen',
      ysnsoft: 'Autonomer Python-UYAP-Roboter mit automatischer Abfrage rund um die Uhr und sofortiger SMS',
    },
    {
      feature: 'Vermessungs- & Bauleitplanungs-CAD (HaritaPlan)',
      traditional: 'Teure Desktop-CAD-Lizenzen, stundenlange manuelle DOP-Berechnung (Flächenabzug)',
      ysnsoft: 'Netcad (.ncn) & DXF direkt im Browser lesen, amtliche Ausgabe nach Gesetz 3194 Art. 18 in 1,2 Sekunden',
    },
    {
      feature: 'Mandantenfähige Portal-Architektur (Panelde)',
      traditional: 'Kosten für eine eigene Datenbank je Filiale und Synchronisationsbrüche',
      ysnsoft: 'Tausende unabhängige Büros/Agenturen auf einer Infrastruktur, Socket.IO und mobile Expo-API',
    },
    {
      feature: 'Künstliche Intelligenz im E-Commerce (Flamantyou)',
      traditional: 'Standard-Produktliste, statische Filter und 70 % Warenkorbabbruchrate',
      ysnsoft: 'KI-Hautanalyse per Kamera, persönliche Pflegeempfehlung und 42 % mehr Warenkorb-Conversion',
    },
    {
      feature: 'Lade- & Verarbeitungsgeschwindigkeit',
      traditional: 'Schwerfälliger monolithischer Altcode (3 bis 8 Sekunden)',
      ysnsoft: '< 0,2 Sekunden mit der Next.js 16 + React 19 Turbopack-Architektur',
    },
    {
      feature: 'Server- und Wartungskosten',
      traditional: 'Überhöhte jährliche Verlängerungsgebühren und Stromkosten für firmeneigene Server',
      ysnsoft: 'Keine Hardwarekosten; Cloud mit automatischen Backups und unterbrechungsfreien Hintergrund-Updates',
    },
  ],
};

const ru: Messages = {
  eyebrow: 'Инженерия, которая создаёт разницу',
  titleA: 'Решения прошлого поколения vs.',
  titleB: 'экосистема работающих продуктов YSNSOFT.',
  lead: 'Посмотрите на реальных возможностях наших продуктов, как мы ведём вашу компанию в будущее и в 10 раз повышаем операционную эффективность.',
  colCriterion: 'Отраслевой критерий',
  colTraditional: 'Традиционное ПО',
  colYsnsoft: 'Решения YSNSOFT',
  items: [
    {
      feature: 'Право и интеграция с UYAP (KGLEX)',
      traditional: 'Ручной просмотр судебного портала UYAP, пропущенные уведомления и риск пропустить заседания с жёсткими сроками',
      ysnsoft: 'Автономный Python-робот UYAP: автоматическая проверка 24/7 и мгновенные SMS',
    },
    {
      feature: 'CAD для геодезии и градостроительства (HaritaPlan)',
      traditional: 'Дорогие лицензии на настольные CAD и многочасовой ручной расчёт DOP (доли изъятия земли)',
      ysnsoft: 'Чтение Netcad (.ncn) и DXF в браузере, официальный документ по ст. 18 закона № 3194 за 1,2 секунды',
    },
    {
      feature: 'Мультиарендная архитектура портала (Panelde)',
      traditional: 'Расходы на отдельную базу данных для каждого филиала и сбои синхронизации',
      ysnsoft: 'Тысячи независимых офисов и агентств на единой инфраструктуре, Socket.IO и мобильный API на Expo',
    },
    {
      feature: 'Искусственный интеллект в e-commerce (Flamantyou)',
      traditional: 'Стандартный список товаров, статичные фильтры и 70 % брошенных корзин',
      ysnsoft: 'ИИ-анализ кожи через камеру, персональные рекомендации по уходу и рост конверсии корзины на 42 %',
    },
    {
      feature: 'Скорость загрузки и обработки',
      traditional: 'Громоздкий монолитный устаревший код (от 3 до 8 секунд)',
      ysnsoft: '< 0,2 секунды на архитектуре Next.js 16 + React 19 Turbopack',
    },
    {
      feature: 'Расходы на серверы и обслуживание',
      traditional: 'Завышенные ежегодные платежи за продление и расходы на электричество для собственных серверов',
      ysnsoft: 'Ноль расходов на оборудование; облако с автоматическим резервным копированием и обновления в фоне без простоев',
    },
  ],
};

const ar: Messages = {
  eyebrow: 'هندسة تصنع الفارق',
  titleA: 'حلول الجيل القديم مقابل',
  titleB: 'منظومة منتجات YSNSOFT العاملة فعليًا.',
  lead: 'شاهدوا من خلال القدرات الحقيقية لمنتجاتنا كيف نضاعف الكفاءة التشغيلية 10 مرات ونحن ننقل شركتكم إلى المستقبل.',
  colCriterion: 'المعيار القطاعي',
  colTraditional: 'البرمجيات التقليدية',
  colYsnsoft: 'حلول YSNSOFT',
  items: [
    {
      feature: 'القانون والتكامل مع UYAP ‏(KGLEX)',
      traditional: 'فحص يدوي لبوابة القضاء UYAP، وتبليغات فائتة، وخطر تفويت الجلسات المحددة بمهل',
      ysnsoft: 'روبوت UYAP مستقل مبني بلغة Python يفحص تلقائيًا على مدار الساعة ويرسل رسائل SMS فورية',
    },
    {
      feature: 'دعم CAD للمساحة والتنظيم العمراني (HaritaPlan)',
      traditional: 'تراخيص CAD مكتبية باهظة، وحساب يدوي لحصة DOP (اقتطاع الأراضي) يستغرق ساعات',
      ysnsoft: 'قراءة ملفات Netcad (.ncn) و DXF في المتصفح، ومخرجات رسمية وفق المادة 18 من القانون 3194 خلال 1.2 ثانية',
    },
    {
      feature: 'بنية بوابة متعددة المستأجرين (Panelde)',
      traditional: 'تكلفة إنشاء قاعدة بيانات مستقلة لكل فرع وانقطاع المزامنة',
      ysnsoft: 'آلاف المكاتب والوكالات المستقلة على بنية واحدة، مع Socket.IO وواجهة API للجوال عبر Expo',
    },
    {
      feature: 'الذكاء الاصطناعي في التجارة الإلكترونية (Flamantyou)',
      traditional: 'قائمة منتجات عادية، وفلاتر ثابتة، ونسبة تخلٍّ عن السلة تبلغ 70%',
      ysnsoft: 'تحليل البشرة بالذكاء الاصطناعي عبر الكاميرا، وروتين عناية مخصص، وزيادة 42% في تحويل السلة',
    },
    {
      feature: 'سرعة التحميل والمعالجة',
      traditional: 'شيفرة قديمة متراصة وثقيلة (من 3 إلى 8 ثوانٍ)',
      ysnsoft: 'أقل من 0.2 ثانية ببنية Next.js 16 + React 19 Turbopack',
    },
    {
      feature: 'تكاليف الخوادم والصيانة',
      traditional: 'رسوم تجديد سنوية باهظة وتكلفة كهرباء الخوادم داخل الشركة',
      ysnsoft: 'صفر تكاليف عتاد؛ سحابة بنسخ احتياطي تلقائي وتحديثات في الخلفية دون انقطاع',
    },
  ],
};

export const comparisonTable: Record<Locale, Messages> = { tr, en, de, ru, ar };
