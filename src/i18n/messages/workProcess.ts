import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Şeffaf & Hızlı İş Süreci',
  titleA: 'Fikirden canlı sisteme,',
  titleB: '4 adımda pürüzsüz geçiş.',
  lead: 'Projeyi dört adımda yürütüyoruz. Kapsam, bütçe ve takvim teklifte yazılı olarak belirlenir; ilerlemeyi test ortamında düzenli olarak izlersiniz.',
  steps: [
    {
      title: 'Teknik Keşif & Süreç Analizi',
      badge: 'İlk Adım',
      summary: 'Mevcut verilerinizi, muhasebe/UYAP/CAD iş akışlarınızı ve hedeflerinizi dinleyip şirketinize özel mimari yol haritası çıkarıyoruz.',
      deliverables: [
        'Mevcut veritabanı ve veri aktarım fizibilite raporu',
        'Önerilen bulut/sunucu mimarisi ve güvenlik planı',
        'Yazılı bütçe teklifi ve aşamalı iş takvimi',
      ],
    },
    {
      title: 'Apple UI/UX & İnteraktif Prototip',
      badge: 'Tasarım',
      summary: 'Tasarladığımız ekranları doğrudan tarayıcınızda tıklanabilir prototip olarak testinize sunuyoruz.',
      deliverables: [
        'Masaüstü, tablet ve mobil uyumlu squircle arayüzler',
        'Kullanıcı rol ve yetkilendirme akış şemaları',
        'Geri bildirimlerinize göre revizyon ve tam tasarım onayı',
      ],
    },
    {
      title: 'Çevik (Agile) Geliştirme & Canlı Sprintler',
      badge: 'Düzenli Demolar',
      summary: 'Kodlama Next.js, Node.js ve TypeScript ile başlar; ilerlemeyi test ortamında düzenli olarak izlersiniz. Demo sıklığı teklifte belirlenir.',
      deliverables: [
        'Temiz, belgelenmiş ve tip güvenli (TypeScript) kod tabanı',
        'UYAP, Sanal POS, E-Fatura veya CAD API entegrasyonları',
        'Proje kapsamına göre otomatik birim ve uçtan uca (Playwright) testler',
      ],
    },
    {
      title: 'Canlıya Geçiş & Destek',
      badge: 'Yayın',
      summary: 'Mevcut sisteminizden eski veriler aktarılır, SSL sertifikası devreye alınır; ekibiniz eğitimle kullanmaya başlar.',
      deliverables: [
        'Eski sistemden (Logo/Mikro vb.) veri aktarımı ve kontrolü',
        'Ekip eğitim videoları ve yönetici kullanım kılavuzları',
        'Sözleşmede belirlenen kapsamda bakım ve teknik destek',
      ],
    },
  ],
  seeDetails: 'Ayrıntıları Gör',
  stepLabel: 'Adım {step}',
  deliverablesTitle: '{title} — Teslim Edilecek Çıktılar',
  guarantee: 'Kapsam teklifte yazılıdır',
  ctaText: 'Projeniz için ücretsiz teknik fizibilite toplantısı talep edin.',
  ctaButton: 'Süreci Başlatın',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'A Transparent & Fast Process',
  titleA: 'From idea to live system,',
  titleB: 'a smooth transition in 4 steps.',
  lead: 'We run a project in four steps. Scope, budget and schedule are set out in writing in the quote, and you follow the progress regularly in a test environment.',
  steps: [
    {
      title: 'Technical Discovery & Process Analysis',
      badge: 'First Step',
      summary: 'We listen to your goals and review your existing data and your accounting, UYAP (Turkish e-justice system) and CAD workflows, then draw up an architecture roadmap tailored to your company.',
      deliverables: [
        'Feasibility report on your existing database and data migration',
        'Proposed cloud/server architecture and security plan',
        'Written budget quote and a phased work schedule',
      ],
    },
    {
      title: 'Apple UI/UX & Interactive Prototype',
      badge: 'Design',
      summary: 'We hand over the screens we design as a clickable prototype you can test right in your browser.',
      deliverables: [
        'Squircle interfaces for desktop, tablet and mobile',
        'User role and permission flow diagrams',
        'Revisions based on your feedback and full design sign-off',
      ],
    },
    {
      title: 'Agile Development & Live Sprints',
      badge: 'Regular Demos',
      summary: 'Coding begins with Next.js, Node.js and TypeScript; you follow the progress regularly in a test environment. How often demos take place is set out in the quote.',
      deliverables: [
        'Clean, documented and type-safe (TypeScript) codebase',
        'UYAP, virtual POS, e-invoice or CAD API integrations',
        'Automated unit and end-to-end (Playwright) tests, depending on the project scope',
      ],
    },
    {
      title: 'Go-Live & Support',
      badge: 'Launch',
      summary: 'Legacy data is migrated from your current system, the SSL certificate is set up, and after training your team starts using the system.',
      deliverables: [
        'Data migration from your old system (Logo/Mikro etc.) and verification',
        'Team training videos and administrator user guides',
        'Maintenance and technical support within the scope set out in the contract',
      ],
    },
  ],
  seeDetails: 'View Details',
  stepLabel: 'Step {step}',
  deliverablesTitle: '{title} — Deliverables',
  guarantee: 'Scope is set out in the quote',
  ctaText: 'Request a free technical feasibility meeting for your project.',
  ctaButton: 'Start the Process',
};

const de: Messages = {
  eyebrow: 'Transparenter & schneller Ablauf',
  titleA: 'Von der Idee zum Live-System,',
  titleB: 'reibungslos in 4 Schritten.',
  lead: 'Wir führen ein Projekt in vier Schritten durch. Umfang, Budget und Zeitplan werden im Angebot schriftlich festgelegt; den Fortschritt verfolgen Sie regelmäßig in einer Testumgebung.',
  steps: [
    {
      title: 'Technische Bestandsaufnahme & Prozessanalyse',
      badge: 'Erster Schritt',
      summary: 'Wir hören uns Ihre Ziele an, sichten Ihre vorhandenen Daten sowie Ihre Buchhaltungs-, UYAP- (türkisches Justizportal) und CAD-Abläufe und erstellen eine auf Ihr Unternehmen zugeschnittene Architektur-Roadmap.',
      deliverables: [
        'Machbarkeitsbericht zu bestehender Datenbank und Datenmigration',
        'Vorgeschlagene Cloud-/Serverarchitektur und Sicherheitskonzept',
        'Schriftliches Budgetangebot und gestaffelter Arbeitsplan',
      ],
    },
    {
      title: 'Apple UI/UX & interaktiver Prototyp',
      badge: 'Design',
      summary: 'Die von uns gestalteten Oberflächen erhalten Sie als klickbaren Prototyp zum Testen direkt in Ihrem Browser.',
      deliverables: [
        'Squircle-Oberflächen für Desktop, Tablet und Mobilgeräte',
        'Ablaufdiagramme für Benutzerrollen und Berechtigungen',
        'Überarbeitung nach Ihrem Feedback und vollständige Designfreigabe',
      ],
    },
    {
      title: 'Agile Entwicklung & Live-Sprints',
      badge: 'Regelmäßige Demos',
      summary: 'Die Programmierung beginnt mit Next.js, Node.js und TypeScript; den Fortschritt verfolgen Sie regelmäßig in einer Testumgebung. Wie oft Demos stattfinden, wird im Angebot festgelegt.',
      deliverables: [
        'Saubere, dokumentierte und typsichere (TypeScript) Codebasis',
        'API-Integrationen für UYAP, virtuelles POS, E-Rechnung oder CAD',
        'Automatisierte Unit- und End-to-End-Tests (Playwright), je nach Projektumfang',
      ],
    },
    {
      title: 'Go-Live & Support',
      badge: 'Start',
      summary: 'Die Altdaten aus Ihrem bisherigen System werden übernommen, das SSL-Zertifikat wird eingerichtet; nach der Schulung arbeitet Ihr Team mit dem System.',
      deliverables: [
        'Datenübernahme aus dem Altsystem (Logo/Mikro usw.) und Prüfung',
        'Schulungsvideos für das Team und Handbücher für Administratoren',
        'Wartung und technischer Support im vertraglich vereinbarten Umfang',
      ],
    },
  ],
  seeDetails: 'Details ansehen',
  stepLabel: 'Schritt {step}',
  deliverablesTitle: '{title} — Liefergegenstände',
  guarantee: 'Umfang steht im Angebot',
  ctaText: 'Fordern Sie ein kostenloses technisches Machbarkeitsgespräch für Ihr Projekt an.',
  ctaButton: 'Prozess starten',
};

const ru: Messages = {
  eyebrow: 'Прозрачный и быстрый процесс',
  titleA: 'От идеи до работающей системы —',
  titleB: 'плавный переход за 4 шага.',
  lead: 'Мы ведём проект в четыре этапа. Объём работ, бюджет и сроки фиксируются письменно в предложении, а за ходом работ вы регулярно следите в тестовой среде.',
  steps: [
    {
      title: 'Техническое обследование и анализ процессов',
      badge: 'Первый шаг',
      summary: 'Мы выслушиваем ваши цели, изучаем имеющиеся данные и рабочие процессы в бухгалтерии, UYAP (турецкая система электронного правосудия) и CAD и составляем архитектурную дорожную карту именно для вашей компании.',
      deliverables: [
        'Отчёт о существующей базе данных и возможности переноса данных',
        'Предлагаемая облачная/серверная архитектура и план безопасности',
        'Письменное бюджетное предложение и поэтапный график работ',
      ],
    },
    {
      title: 'Apple UI/UX и интерактивный прототип',
      badge: 'Дизайн',
      summary: 'Спроектированные нами экраны вы получаете в виде кликабельного прототипа для проверки прямо в браузере.',
      deliverables: [
        'Squircle-интерфейсы для компьютера, планшета и смартфона',
        'Схемы пользовательских ролей и прав доступа',
        'Доработка по вашим замечаниям и полное утверждение дизайна',
      ],
    },
    {
      title: 'Гибкая (Agile) разработка и живые спринты',
      badge: 'Регулярные демо',
      summary: 'Разработка начинается на Next.js, Node.js и TypeScript; за ходом работ вы регулярно следите в тестовой среде. Периодичность демонстраций указывается в предложении.',
      deliverables: [
        'Чистая, документированная и типобезопасная (TypeScript) кодовая база',
        'API-интеграции с UYAP, виртуальным POS, электронными счетами или CAD',
        'Автоматические модульные и сквозные (Playwright) тесты — в зависимости от объёма проекта',
      ],
    },
    {
      title: 'Запуск и поддержка',
      badge: 'Запуск',
      summary: 'Старые данные переносятся из вашей текущей системы, устанавливается SSL-сертификат; после обучения ваша команда приступает к работе.',
      deliverables: [
        'Перенос данных из старой системы (Logo/Mikro и др.) и их проверка',
        'Обучающие видео для команды и руководства для администраторов',
        'Сопровождение и техническая поддержка в объёме, определённом договором',
      ],
    },
  ],
  seeDetails: 'Подробнее',
  stepLabel: 'Шаг {step}',
  deliverablesTitle: '{title} — результаты этапа',
  guarantee: 'Объём работ указан в предложении',
  ctaText: 'Запросите бесплатную встречу по технической оценке вашего проекта.',
  ctaButton: 'Начать процесс',
};

const ar: Messages = {
  eyebrow: 'سير عمل شفاف وسريع',
  titleA: 'من الفكرة إلى نظام يعمل فعليًا،',
  titleB: 'انتقال سلس في 4 خطوات.',
  lead: 'ننفّذ المشروع في أربع خطوات. يُحدَّد النطاق والميزانية والجدول الزمني كتابيًا في العرض، وتتابعون التقدم بانتظام في بيئة اختبار.',
  steps: [
    {
      title: 'الاستكشاف التقني وتحليل سير العمل',
      badge: 'الخطوة الأولى',
      summary: 'نستمع إلى أهدافكم وندرس بياناتكم الحالية وسير عملكم في المحاسبة ونظام UYAP (نظام القضاء الإلكتروني التركي) وCAD، ثم نضع خارطة طريق معمارية خاصة بشركتكم.',
      deliverables: [
        'تقرير جدوى عن قاعدة البيانات الحالية ونقل البيانات',
        'البنية السحابية/الخادمية المقترحة وخطة الأمان',
        'عرض ميزانية مكتوب وجدول عمل مرحلي',
      ],
    },
    {
      title: 'واجهات Apple UI/UX ونموذج أولي تفاعلي',
      badge: 'التصميم',
      summary: 'نقدّم لكم الشاشات التي نصممها كنموذج أولي قابل للنقر لتختبروه مباشرة في متصفحكم.',
      deliverables: [
        'واجهات Squircle متوافقة مع الحاسوب والجهاز اللوحي والهاتف',
        'مخططات أدوار المستخدمين وصلاحياتهم',
        'تعديلات وفق ملاحظاتكم واعتماد كامل للتصميم',
      ],
    },
    {
      title: 'تطوير رشيق (Agile) ودورات عمل حية',
      badge: 'عروض منتظمة',
      summary: 'تبدأ البرمجة باستخدام Next.js و Node.js و TypeScript، وتتابعون التقدم بانتظام في بيئة اختبار. ويُحدَّد عدد مرات العروض في العرض المكتوب.',
      deliverables: [
        'قاعدة شيفرة نظيفة وموثّقة وآمنة الأنواع (TypeScript)',
        'تكاملات API مع UYAP أو نقاط البيع الافتراضية أو الفوترة الإلكترونية أو CAD',
        'اختبارات آلية للوحدات ومن طرف إلى طرف (Playwright) بحسب نطاق المشروع',
      ],
    },
    {
      title: 'الإطلاق والدعم',
      badge: 'الإطلاق',
      summary: 'تُنقل البيانات القديمة من نظامكم الحالي، وتُفعَّل شهادة SSL، ويبدأ فريقكم الاستخدام بعد التدريب.',
      deliverables: [
        'نقل البيانات من النظام القديم (Logo/Mikro وغيرهما) والتحقق منها',
        'فيديوهات تدريبية للفريق وأدلة استخدام للمديرين',
        'صيانة ودعم فني ضمن النطاق المحدد في العقد',
      ],
    },
  ],
  seeDetails: 'عرض التفاصيل',
  stepLabel: 'الخطوة {step}',
  deliverablesTitle: '{title} — المخرجات التي ستُسلَّم',
  guarantee: 'النطاق محدَّد في العرض',
  ctaText: 'اطلبوا اجتماعًا مجانيًا لدراسة الجدوى التقنية لمشروعكم.',
  ctaButton: 'ابدؤوا المسار',
};

export const workProcess: Record<Locale, Messages> = { tr, en, de, ru, ar };
