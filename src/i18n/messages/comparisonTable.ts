import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Fark Yaratan Mühendislik',
  titleA: 'Eski nesil çözümler vs.',
  titleB: 'YSNSOFT Canlı Ürün Ekosistemi.',
  lead: 'Şirketinizin işini nasıl kolaylaştırdığımızı canlıda çalışan ürünlerimizin gerçek özellikleriyle görün.',
  colCriterion: 'Sektörel Kriter',
  colTraditional: 'Geleneksel Yazılımlar',
  colYsnsoft: 'YSNSOFT Çözümleri',
  items: [
    {
      feature: 'Hukuk & UYAP Entegrasyonu (KGLEX)',
      traditional: 'Manuel portal taraması, kaçan tebligatlar ve süreli duruşma riskleri',
      ysnsoft: 'UYAP robotuyla otomatik evrak taraması ve büro ekibine bildirim',
    },
    {
      feature: 'Harita & İmar CAD Desteği (HaritaPlan)',
      traditional: 'Pahalı masaüstü CAD lisansları, saatler süren manuel DOP hesabı',
      ysnsoft: 'Tarayıcıda Netcad (.ncn) & DXF okuma ve 3194 Md. 18 hesap çıktısı',
    },
    {
      feature: 'Çok Kiracılı Portal Mimarisi (Panelde)',
      traditional: 'Her şubeye ayrı veritabanı kurma masrafı ve senkronizasyon kopukluğu',
      ysnsoft: 'Tek altyapıda çok sayıda bağımsız ofis/acente, Socket.IO ve Expo mobil API',
    },
    {
      feature: 'E-Ticarette Yapay Zeka (Flamantyou)',
      traditional: 'Standart ürün listesi ve statik filtreler',
      ysnsoft: 'Fotoğraf ve kısa anketle cilt analizi, yapay zekâ danışmanıyla ürün önerisi',
    },
    {
      feature: 'Açılış & İşlem Hızı',
      traditional: 'Hantal monolitik eski kodlar ve yavaş açılan sayfalar',
      ysnsoft: 'Next.js 16 + React 19 ile önceden hazırlanan, hızlı açılan sayfalar',
    },
    {
      feature: 'Sunucu ve Bakım Masrafları',
      traditional: 'Fahiş yıllık yenileme ücretleri ve şirket içi sunucu elektrik masrafı',
      ysnsoft: 'Kendi sunucunuzu almanız gerekmez; barındırma, yedekleme ve güncellemeler sözleşme kapsamında yürütülür',
    },
  ],
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Engineering That Makes a Difference',
  titleA: 'Legacy solutions vs.',
  titleB: 'the YSNSOFT Live Product Ecosystem.',
  lead: 'See how we make your business easier through the real features of our products running in production.',
  colCriterion: 'Industry Criterion',
  colTraditional: 'Traditional Software',
  colYsnsoft: 'YSNSOFT Solutions',
  items: [
    {
      feature: 'Legal & UYAP Integration (KGLEX)',
      traditional: 'Manual checks of the UYAP court portal, missed notifications and the risk of missing time-limited hearings',
      ysnsoft: 'Automatic document scanning with the UYAP robot and notifications for the firm’s team',
    },
    {
      feature: 'Surveying & Zoning CAD Support (HaritaPlan)',
      traditional: 'Expensive desktop CAD licences and manual DOP (land contribution) calculations that take hours',
      ysnsoft: 'Reads Netcad (.ncn) & DXF in the browser and produces calculations under Zoning Law 3194, Art. 18',
    },
    {
      feature: 'Multi-Tenant Portal Architecture (Panelde)',
      traditional: 'The cost of a separate database for every branch, and broken synchronisation',
      ysnsoft: 'Many independent offices/agencies on one infrastructure, with Socket.IO and an Expo mobile API',
    },
    {
      feature: 'AI in E-Commerce (Flamantyou)',
      traditional: 'Standard product listings and static filters',
      ysnsoft: 'Skin analysis from a photo and a short quiz, with product advice from an AI advisor',
    },
    {
      feature: 'Load & Processing Speed',
      traditional: 'Sluggish monolithic legacy code and slow-loading pages',
      ysnsoft: 'Pre-rendered, fast-loading pages with Next.js 16 + React 19',
    },
    {
      feature: 'Server & Maintenance Costs',
      traditional: 'Exorbitant annual renewal fees and the electricity cost of on-premise servers',
      ysnsoft: 'No need to buy your own server; hosting, backups and updates are handled within the scope of the contract',
    },
  ],
};

const de: Messages = {
  eyebrow: 'Engineering, das den Unterschied macht',
  titleA: 'Lösungen der alten Generation vs.',
  titleB: 'das YSNSOFT Live-Produkt-Ökosystem.',
  lead: 'Sehen Sie anhand der realen Funktionen unserer laufenden Produkte, wie wir Ihre Arbeit erleichtern.',
  colCriterion: 'Branchenkriterium',
  colTraditional: 'Herkömmliche Software',
  colYsnsoft: 'YSNSOFT-Lösungen',
  items: [
    {
      feature: 'Recht & UYAP-Integration (KGLEX)',
      traditional: 'Manuelles Durchsuchen des UYAP-Justizportals, verpasste Zustellungen und das Risiko versäumter fristgebundener Verhandlungen',
      ysnsoft: 'Automatische Abfrage neuer Schriftstücke mit dem UYAP-Roboter und Benachrichtigung des Kanzleiteams',
    },
    {
      feature: 'Vermessungs- & Bauleitplanungs-CAD (HaritaPlan)',
      traditional: 'Teure Desktop-CAD-Lizenzen, stundenlange manuelle DOP-Berechnung (Flächenabzug)',
      ysnsoft: 'Netcad (.ncn) & DXF direkt im Browser lesen und Berechnungen nach Gesetz 3194 Art. 18 erstellen',
    },
    {
      feature: 'Mandantenfähige Portal-Architektur (Panelde)',
      traditional: 'Kosten für eine eigene Datenbank je Filiale und Synchronisationsbrüche',
      ysnsoft: 'Viele unabhängige Büros/Agenturen auf einer Infrastruktur, Socket.IO und mobile Expo-API',
    },
    {
      feature: 'Künstliche Intelligenz im E-Commerce (Flamantyou)',
      traditional: 'Standard-Produktliste und statische Filter',
      ysnsoft: 'Hautanalyse per Foto und kurzem Fragebogen, Produktempfehlung durch einen KI-Berater',
    },
    {
      feature: 'Lade- & Verarbeitungsgeschwindigkeit',
      traditional: 'Schwerfälliger monolithischer Altcode und langsam ladende Seiten',
      ysnsoft: 'Vorab erzeugte, schnell ladende Seiten mit Next.js 16 + React 19',
    },
    {
      feature: 'Server- und Wartungskosten',
      traditional: 'Überhöhte jährliche Verlängerungsgebühren und Stromkosten für firmeneigene Server',
      ysnsoft: 'Kein eigener Server nötig; Hosting, Backups und Updates erfolgen im vertraglich vereinbarten Umfang',
    },
  ],
};

const ru: Messages = {
  eyebrow: 'Инженерия, которая создаёт разницу',
  titleA: 'Решения прошлого поколения vs.',
  titleB: 'экосистема работающих продуктов YSNSOFT.',
  lead: 'Посмотрите на реальных функциях наших работающих продуктов, как мы упрощаем работу вашей компании.',
  colCriterion: 'Отраслевой критерий',
  colTraditional: 'Традиционное ПО',
  colYsnsoft: 'Решения YSNSOFT',
  items: [
    {
      feature: 'Право и интеграция с UYAP (KGLEX)',
      traditional: 'Ручной просмотр судебного портала UYAP, пропущенные уведомления и риск пропустить заседания с жёсткими сроками',
      ysnsoft: 'Автоматическая проверка документов роботом UYAP и уведомления для сотрудников бюро',
    },
    {
      feature: 'CAD для геодезии и градостроительства (HaritaPlan)',
      traditional: 'Дорогие лицензии на настольные CAD и многочасовой ручной расчёт DOP (доли изъятия земли)',
      ysnsoft: 'Чтение Netcad (.ncn) и DXF в браузере и расчёты по ст. 18 закона № 3194',
    },
    {
      feature: 'Мультиарендная архитектура портала (Panelde)',
      traditional: 'Расходы на отдельную базу данных для каждого филиала и сбои синхронизации',
      ysnsoft: 'Множество независимых офисов и агентств на единой инфраструктуре, Socket.IO и мобильный API на Expo',
    },
    {
      feature: 'Искусственный интеллект в e-commerce (Flamantyou)',
      traditional: 'Стандартный список товаров и статичные фильтры',
      ysnsoft: 'Анализ кожи по фотографии и короткой анкете, подбор средств с ИИ-консультантом',
    },
    {
      feature: 'Скорость загрузки и обработки',
      traditional: 'Громоздкий монолитный устаревший код и медленно загружающиеся страницы',
      ysnsoft: 'Заранее сгенерированные, быстро загружающиеся страницы на Next.js 16 + React 19',
    },
    {
      feature: 'Расходы на серверы и обслуживание',
      traditional: 'Завышенные ежегодные платежи за продление и расходы на электричество для собственных серверов',
      ysnsoft: 'Собственный сервер покупать не нужно; хостинг, резервное копирование и обновления выполняются в рамках договора',
    },
  ],
};

const ar: Messages = {
  eyebrow: 'هندسة تصنع الفارق',
  titleA: 'حلول الجيل القديم مقابل',
  titleB: 'منظومة منتجات YSNSOFT العاملة فعليًا.',
  lead: 'شاهدوا من خلال الميزات الحقيقية لمنتجاتنا العاملة فعليًا كيف نسهّل عمل شركتكم.',
  colCriterion: 'المعيار القطاعي',
  colTraditional: 'البرمجيات التقليدية',
  colYsnsoft: 'حلول YSNSOFT',
  items: [
    {
      feature: 'القانون والتكامل مع UYAP ‏(KGLEX)',
      traditional: 'فحص يدوي لبوابة القضاء UYAP، وتبليغات فائتة، وخطر تفويت الجلسات المحددة بمهل',
      ysnsoft: 'فحص تلقائي للمستندات بروبوت UYAP وإشعارات لفريق المكتب',
    },
    {
      feature: 'دعم CAD للمساحة والتنظيم العمراني (HaritaPlan)',
      traditional: 'تراخيص CAD مكتبية باهظة، وحساب يدوي لحصة DOP (اقتطاع الأراضي) يستغرق ساعات',
      ysnsoft: 'قراءة ملفات Netcad (.ncn) و DXF في المتصفح وإجراء الحسابات وفق المادة 18 من القانون 3194',
    },
    {
      feature: 'بنية بوابة متعددة المستأجرين (Panelde)',
      traditional: 'تكلفة إنشاء قاعدة بيانات مستقلة لكل فرع وانقطاع المزامنة',
      ysnsoft: 'عدد كبير من المكاتب والوكالات المستقلة على بنية واحدة، مع Socket.IO وواجهة API للجوال عبر Expo',
    },
    {
      feature: 'الذكاء الاصطناعي في التجارة الإلكترونية (Flamantyou)',
      traditional: 'قائمة منتجات عادية وفلاتر ثابتة',
      ysnsoft: 'تحليل البشرة عبر صورة واستبيان قصير، واقتراح المنتجات عبر مستشار بالذكاء الاصطناعي',
    },
    {
      feature: 'سرعة التحميل والمعالجة',
      traditional: 'شيفرة قديمة متراصة وثقيلة وصفحات بطيئة التحميل',
      ysnsoft: 'صفحات مُعدّة مسبقًا وسريعة التحميل باستخدام Next.js 16 + React 19',
    },
    {
      feature: 'تكاليف الخوادم والصيانة',
      traditional: 'رسوم تجديد سنوية باهظة وتكلفة كهرباء الخوادم داخل الشركة',
      ysnsoft: 'لا حاجة لشراء خادم خاص؛ تُنفَّذ الاستضافة والنسخ الاحتياطي والتحديثات ضمن نطاق العقد',
    },
  ],
};

export const comparisonTable: Record<Locale, Messages> = { tr, en, de, ru, ar };
