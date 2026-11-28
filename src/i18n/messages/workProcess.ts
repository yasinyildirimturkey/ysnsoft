import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Şeffaf & Hızlı İş Süreci',
  titleA: 'Fikirden canlı sisteme,',
  titleB: '4 adımda pürüzsüz geçiş.',
  lead: 'Sürpriz maliyetler veya aylar süren belirsizlikler yok. Şeffaf sprintler ve haftalık canlı test ortamlarıyla projenizi zamanında teslim ediyoruz.',
  steps: [
    {
      title: 'Teknik Keşif & Süreç Analizi',
      badge: '24-48 Saat',
      summary: 'Mevcut verilerinizi, muhasebe/UYAP/CAD iş akışlarınızı ve hedeflerinizi dinleyip şirketinize özel mimari yol haritası çıkarıyoruz.',
      deliverables: [
        'Mevcut veritabanı ve veri aktarım fizibilite raporu',
        'Önerilen bulut/sunucu mimarisi ve güvenlik planı',
        'Kesin bütçe ve aşamalı sprint takvimi dökümü',
      ],
    },
    {
      title: 'Apple UI/UX & İnteraktif Prototip',
      badge: '1. Hafta',
      summary: 'Figma üzerinde tasarlanan akıcı ekranları doğrudan tarayıcınızda tıklanabilir prototip olarak testinize sunuyoruz.',
      deliverables: [
        'Masaüstü, tablet ve mobil uyumlu squircle arayüzler',
        'Kullanıcı rol ve yetkilendirme akış şemaları',
        'Geri bildirimlerinize göre revizyon ve tam tasarım onayı',
      ],
    },
    {
      title: 'Çevik (Agile) Geliştirme & Canlı Sprintler',
      badge: 'Haftalık Demolar',
      summary: 'Next.js 16, Python robotları ve mikroservislerle kodlama başlar; her cuma canlı test ortamında ilerlemeyi izlersiniz.',
      deliverables: [
        'Temiz, belgelenmiş ve tip güvenli (TypeScript) kod tabanı',
        'UYAP, Sanal POS, E-Fatura veya CAD API entegrasyonları',
        'Otomatik birim ve uçtan uca (Playwright) güvenlik testleri',
      ],
    },
    {
      title: 'Kayıpsız Canlıya Geçiş & 7/24 Destek',
      badge: 'Kesintisiz Yayım',
      summary: 'Mevcut sisteminizden eski veriler aktarılır, SSL ve bulut kalkanları devreye alınır; ekibiniz eğitimle hemen kullanmaya başlar.',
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
  guarantee: 'Sözleşmeli Garanti',
  ctaText: 'Projeniz için ücretsiz teknik fizibilite toplantısı talep edin.',
  ctaButton: 'Süreci Başlatın',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'A Transparent & Fast Process',
  titleA: 'From idea to live system,',
  titleB: 'a smooth transition in 4 steps.',
  lead: 'No surprise costs and no months of uncertainty. With transparent sprints and weekly live test environments, we deliver your project on time.',
  steps: [
    {
      title: 'Technical Discovery & Process Analysis',
      badge: '24–48 Hours',
      summary: 'We listen to your goals and review your existing data and your accounting, UYAP (Turkish e-justice system) and CAD workflows, then draw up an architecture roadmap tailored to your company.',
      deliverables: [
        'Feasibility report on your existing database and data migration',
        'Proposed cloud/server architecture and security plan',
        'Fixed budget and a phased sprint schedule breakdown',
      ],
    },
    {
      title: 'Apple UI/UX & Interactive Prototype',
      badge: 'Week 1',
      summary: 'We design fluid screens in Figma and hand them over as a clickable prototype you can test right in your browser.',
      deliverables: [
        'Squircle interfaces for desktop, tablet and mobile',
        'User role and permission flow diagrams',
        'Revisions based on your feedback and full design sign-off',
      ],
    },
    {
      title: 'Agile Development & Live Sprints',
      badge: 'Weekly Demos',
      summary: 'Coding begins with Next.js 16, Python bots and microservices; every Friday you follow the progress in a live test environment.',
      deliverables: [
        'Clean, documented and type-safe (TypeScript) codebase',
        'UYAP, virtual POS, e-invoice or CAD API integrations',
        'Automated unit and end-to-end (Playwright) security tests',
      ],
    },
    {
      title: 'Lossless Go-Live & 24/7 Support',
      badge: 'Zero-Downtime Launch',
      summary: 'Legacy data is migrated from your current system, SSL and cloud shields are switched on, and after training your team starts using it right away.',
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
  guarantee: 'Contractual Guarantee',
  ctaText: 'Request a free technical feasibility meeting for your project.',
  ctaButton: 'Start the Process',
};

const de: Messages = {
  eyebrow: 'Transparenter & schneller Ablauf',
  titleA: 'Von der Idee zum Live-System,',
  titleB: 'reibungslos in 4 Schritten.',
  lead: 'Keine überraschenden Kosten, keine monatelange Ungewissheit. Mit transparenten Sprints und wöchentlichen Live-Testumgebungen liefern wir Ihr Projekt termingerecht.',
  steps: [
    {
      title: 'Technische Bestandsaufnahme & Prozessanalyse',
      badge: '24–48 Stunden',
      summary: 'Wir hören uns Ihre Ziele an, sichten Ihre vorhandenen Daten sowie Ihre Buchhaltungs-, UYAP- (türkisches Justizportal) und CAD-Abläufe und erstellen eine auf Ihr Unternehmen zugeschnittene Architektur-Roadmap.',
      deliverables: [
        'Machbarkeitsbericht zu bestehender Datenbank und Datenmigration',
        'Vorgeschlagene Cloud-/Serverarchitektur und Sicherheitskonzept',
        'Verbindliches Budget und gestaffelter Sprint-Zeitplan',
      ],
    },
    {
      title: 'Apple UI/UX & interaktiver Prototyp',
      badge: '1. Woche',
      summary: 'Die in Figma gestalteten, flüssigen Oberflächen erhalten Sie als klickbaren Prototyp zum Testen direkt in Ihrem Browser.',
      deliverables: [
        'Squircle-Oberflächen für Desktop, Tablet und Mobilgeräte',
        'Ablaufdiagramme für Benutzerrollen und Berechtigungen',
        'Überarbeitung nach Ihrem Feedback und vollständige Designfreigabe',
      ],
    },
    {
      title: 'Agile Entwicklung & Live-Sprints',
      badge: 'Wöchentliche Demos',
      summary: 'Die Programmierung beginnt mit Next.js 16, Python-Bots und Microservices; jeden Freitag verfolgen Sie den Fortschritt in der Live-Testumgebung.',
      deliverables: [
        'Saubere, dokumentierte und typsichere (TypeScript) Codebasis',
        'API-Integrationen für UYAP, virtuelles POS, E-Rechnung oder CAD',
        'Automatisierte Unit- und End-to-End-Sicherheitstests (Playwright)',
      ],
    },
    {
      title: 'Verlustfreier Go-Live & Support rund um die Uhr',
      badge: 'Unterbrechungsfreier Start',
      summary: 'Die Altdaten aus Ihrem bisherigen System werden übernommen, SSL und Cloud-Schutzschilde aktiviert; nach der Schulung arbeitet Ihr Team sofort damit.',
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
  guarantee: 'Vertraglich garantiert',
  ctaText: 'Fordern Sie ein kostenloses technisches Machbarkeitsgespräch für Ihr Projekt an.',
  ctaButton: 'Prozess starten',
};

const ru: Messages = {
  eyebrow: 'Прозрачный и быстрый процесс',
  titleA: 'От идеи до работающей системы —',
  titleB: 'плавный переход за 4 шага.',
  lead: 'Никаких неожиданных расходов и месяцев неопределённости. Благодаря прозрачным спринтам и еженедельным живым тестовым средам мы сдаём ваш проект в срок.',
  steps: [
    {
      title: 'Техническое обследование и анализ процессов',
      badge: '24–48 часов',
      summary: 'Мы выслушиваем ваши цели, изучаем имеющиеся данные и рабочие процессы в бухгалтерии, UYAP (турецкая система электронного правосудия) и CAD и составляем архитектурную дорожную карту именно для вашей компании.',
      deliverables: [
        'Отчёт о существующей базе данных и возможности переноса данных',
        'Предлагаемая облачная/серверная архитектура и план безопасности',
        'Точный бюджет и поэтапный график спринтов',
      ],
    },
    {
      title: 'Apple UI/UX и интерактивный прототип',
      badge: '1-я неделя',
      summary: 'Плавные экраны, спроектированные в Figma, вы получаете в виде кликабельного прототипа для проверки прямо в браузере.',
      deliverables: [
        'Squircle-интерфейсы для компьютера, планшета и смартфона',
        'Схемы пользовательских ролей и прав доступа',
        'Доработка по вашим замечаниям и полное утверждение дизайна',
      ],
    },
    {
      title: 'Гибкая (Agile) разработка и живые спринты',
      badge: 'Еженедельные демо',
      summary: 'Начинается разработка на Next.js 16, Python-роботах и микросервисах; каждую пятницу вы следите за ходом работ в живой тестовой среде.',
      deliverables: [
        'Чистая, документированная и типобезопасная (TypeScript) кодовая база',
        'API-интеграции с UYAP, виртуальным POS, электронными счетами или CAD',
        'Автоматические модульные и сквозные (Playwright) тесты безопасности',
      ],
    },
    {
      title: 'Запуск без потерь и поддержка 24/7',
      badge: 'Запуск без простоев',
      summary: 'Старые данные переносятся из вашей текущей системы, подключаются SSL и облачная защита; после обучения ваша команда сразу приступает к работе.',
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
  guarantee: 'Гарантия по договору',
  ctaText: 'Запросите бесплатную встречу по технической оценке вашего проекта.',
  ctaButton: 'Начать процесс',
};

const ar: Messages = {
  eyebrow: 'سير عمل شفاف وسريع',
  titleA: 'من الفكرة إلى نظام يعمل فعليًا،',
  titleB: 'انتقال سلس في 4 خطوات.',
  lead: 'لا تكاليف مفاجئة ولا شهور من الغموض. بفضل دورات عمل (Sprints) شفافة وبيئات اختبار حية أسبوعية نسلّم مشروعكم في موعده.',
  steps: [
    {
      title: 'الاستكشاف التقني وتحليل سير العمل',
      badge: '24-48 ساعة',
      summary: 'نستمع إلى أهدافكم وندرس بياناتكم الحالية وسير عملكم في المحاسبة ونظام UYAP (نظام القضاء الإلكتروني التركي) وCAD، ثم نضع خارطة طريق معمارية خاصة بشركتكم.',
      deliverables: [
        'تقرير جدوى عن قاعدة البيانات الحالية ونقل البيانات',
        'البنية السحابية/الخادمية المقترحة وخطة الأمان',
        'ميزانية نهائية وجدول زمني مرحلي لدورات العمل',
      ],
    },
    {
      title: 'واجهات Apple UI/UX ونموذج أولي تفاعلي',
      badge: 'الأسبوع الأول',
      summary: 'نقدّم لكم الشاشات الانسيابية المصممة على Figma كنموذج أولي قابل للنقر لتختبروه مباشرة في متصفحكم.',
      deliverables: [
        'واجهات Squircle متوافقة مع الحاسوب والجهاز اللوحي والهاتف',
        'مخططات أدوار المستخدمين وصلاحياتهم',
        'تعديلات وفق ملاحظاتكم واعتماد كامل للتصميم',
      ],
    },
    {
      title: 'تطوير رشيق (Agile) ودورات عمل حية',
      badge: 'عروض أسبوعية',
      summary: 'تبدأ البرمجة باستخدام Next.js 16 وروبوتات Python والخدمات المصغّرة، وتتابعون التقدم كل يوم جمعة في بيئة اختبار حية.',
      deliverables: [
        'قاعدة شيفرة نظيفة وموثّقة وآمنة الأنواع (TypeScript)',
        'تكاملات API مع UYAP أو نقاط البيع الافتراضية أو الفوترة الإلكترونية أو CAD',
        'اختبارات أمان آلية للوحدات ومن طرف إلى طرف (Playwright)',
      ],
    },
    {
      title: 'إطلاق بلا فقدان بيانات ودعم 24/7',
      badge: 'إطلاق بلا انقطاع',
      summary: 'تُنقل البيانات القديمة من نظامكم الحالي، وتُفعَّل شهادة SSL ودروع الحماية السحابية، ويبدأ فريقكم الاستخدام فورًا بعد التدريب.',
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
  guarantee: 'ضمان تعاقدي',
  ctaText: 'اطلبوا اجتماعًا مجانيًا لدراسة الجدوى التقنية لمشروعكم.',
  ctaButton: 'ابدؤوا المسار',
};

export const workProcess: Record<Locale, Messages> = { tr, en, de, ru, ar };
