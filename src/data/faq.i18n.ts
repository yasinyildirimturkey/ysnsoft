import type { ForeignLocale } from '@/i18n/config';
import type { FaqItem } from '@/data/faq';

/** src/data/faq.ts içindeki FAQS ile aynı sırada, aynı sayıda */
export const FAQ_TEXT: Record<ForeignLocale, FaqItem[]> = {
  en: [
    {
      question: 'What is YSNSOFT and what services does it offer?',
      answer: 'YSNSOFT is a software company based in Pendik, Istanbul. For businesses in Turkey and Germany it builds corporate websites, law firm websites, an AI assistant for hotel websites, QR menus with online ordering, and booking and marketplace websites. Its own products are KGLEX (legal software), HaritaPlan (zoning and 3D mapping software), Panelde (a platform for real estate agencies) and DMyacht (a boat rental marketplace). The services are described in detail at ysnsoft.com/en/services.'
    },
    {
      question: 'How does the KGLEX UYAP robot automate our law firm’s case and debt enforcement tracking?',
      answer: 'KGLEX has smart background robot services that work in integration with the Lawyer Portal of UYAP, the national judiciary e-filing system run by the Turkish Ministry of Justice. They automatically scan your case and debt enforcement files day and night for preliminary proceedings reports (tensip zaptı), new documents, official service of documents and hearing dates; this reduces the risk of missing a deadline to zero, and updates are sent instantly through the client portal and by SMS/e-mail.'
    },
    {
      question: 'How does HaritaPlan perform DOP and parcelling calculations under Article 18 of Law No. 3194?',
      answer: 'HaritaPlan reads Netcad (.ncn) and AutoCAD (.dxf) files when you drag them straight into the web browser. Under Article 18 of Turkish Zoning Law No. 3194 (land readjustment), it completes the calculation of the land readjustment contribution share (DOP), capped at 45%, within milliseconds, and produces title deed allocation tables and official cadastral reports as A3/A4 vector PDFs.'
    },
    {
      question: 'Can we host the software on our own company server (on-premise / private cloud)?',
      answer: 'Absolutely. By default, our solutions are hosted on our high-security cloud infrastructure (IIS, Docker, Kubernetes, Cloudflare); however, for corporate law offices, municipalities and businesses that request it, we provide on-premise (in-house server) installation and dedicated database isolation.'
    },
    {
      question: 'Is the Tarihi Samatya Mezecisi QR menu and restaurant POS system compatible with existing receipt printers?',
      answer: 'Yes. The restaurant automation we developed for Tarihi Samatya Mezecisi includes QR menu ordering from the table with a phone camera, a kitchen and bar display (KDS), a handheld waiter terminal and two-way WebSocket integration with all standard ESC/POS thermal receipt printers on the market.'
    },
    {
      question: 'How are data security, KVKK compliance and 256-bit SSL encryption ensured?',
      answer: 'The entire YSNSOFT infrastructure is protected with TLS 1.3 and 256-bit SSL encryption. Row-Level Security (RLS) is applied in our databases, daily automatic backups are geographically isolated, and the requirements of KVKK (Turkey’s personal data protection law) and GDPR are evaluated separately for each project and must be verified.'
    },
    {
      question: 'What are the terms for after-sales technical support, SLA guarantees and emergency response?',
      answer: 'We offer all our corporate customers uninterrupted 24/7 support by phone (+90 532 725 50 98), WhatsApp and e-mail. The scope of support and the response times are defined separately in each project’s contract.'
    },
    {
      question: 'Which YSNSOFT projects are live?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Avukatlık (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com), DMyacht (dmyacht.com) and Dolphin Bodrum (dolphinbodrum.com). The detail page for each project is at ysnsoft.com/projeler.'
    }
  ],

  de: [
    {
      question: 'Was ist YSNSOFT und welche Leistungen bietet das Unternehmen an?',
      answer: 'YSNSOFT ist ein Softwareunternehmen mit Sitz in Pendik, Istanbul. Für Betriebe in der Türkei und in Deutschland entwickelt es Unternehmenswebsites, Kanzlei-Websites, einen KI-Assistenten für Hotel-Websites, QR-Menüs mit Online-Bestellung sowie Buchungs- und Marktplatz-Websites. Eigene Produkte sind KGLEX (Kanzleisoftware), HaritaPlan (Software für Bauleitplanung und 3D-Karten), Panelde (Plattform für Immobilienbüros) und DMyacht (Marktplatz für Bootsvermietung). Die Leistungen sind unter ysnsoft.com/de/leistungen ausführlich beschrieben.'
    },
    {
      question: 'Wie automatisiert der UYAP-Roboter von KGLEX die Verfolgung der Gerichts- und Vollstreckungsverfahren unserer Kanzlei?',
      answer: 'KGLEX verfügt über intelligente Roboterdienste im Hintergrund, die mit dem Anwaltsportal von UYAP, dem nationalen elektronischen Justizsystem des türkischen Justizministeriums, integriert arbeiten. Sie prüfen Ihre Gerichts- und Zwangsvollstreckungsakten Tag und Nacht automatisch auf Protokolle des vorbereitenden Verfahrens (tensip zaptı), neue Schriftstücke, amtliche Zustellungen und Verhandlungstermine; das Risiko einer Fristversäumnis wird damit auf null reduziert, und die Benachrichtigung erfolgt sofort über das Mandantenportal sowie per SMS/E-Mail.'
    },
    {
      question: 'Wie führt HaritaPlan die DOP- und Parzellierungsberechnungen nach Art. 18 des Gesetzes Nr. 3194 durch?',
      answer: 'HaritaPlan liest Netcad- (.ncn) und AutoCAD-Dateien (.dxf), indem Sie sie direkt in den Webbrowser ziehen. Im Rahmen von Art. 18 des türkischen Bebauungsgesetzes Nr. 3194 (Baulandumlegung) wird der Umlegungsbeitrag (DOP) von höchstens 45 % innerhalb von Millisekunden berechnet; Verteilungstabellen für das Grundbuch und amtliche Katasterberichte werden als vektorbasierte PDF-Dateien im Format A3/A4 erzeugt.'
    },
    {
      question: 'Können wir die Software auf unserem eigenen Firmenserver (On-Premise / Private Cloud) betreiben?',
      answer: 'Selbstverständlich. Unsere Lösungen werden standardmäßig in unserer hochsicheren Cloud-Infrastruktur (IIS, Docker, Kubernetes, Cloudflare) betrieben; für Wirtschaftskanzleien, Kommunen und Unternehmen, die dies wünschen, bieten wir jedoch eine On-Premise-Installation (auf dem unternehmenseigenen Server) und eine dedizierte Datenbankisolierung an.'
    },
    {
      question: 'Ist das QR-Speisekarten- und Restaurant-POS-System von Tarihi Samatya Mezecisi mit vorhandenen Bondruckern kompatibel?',
      answer: 'Ja. Die Restaurantautomatisierung, die wir für Tarihi Samatya Mezecisi entwickelt haben, umfasst die Bestellung über die QR-Speisekarte am Tisch mit der Handykamera, ein Küchen- und Bardisplay (KDS), ein Handterminal für das Servicepersonal sowie eine bidirektionale WebSocket-Anbindung an alle marktüblichen ESC/POS-Thermobondrucker.'
    },
    {
      question: 'Wie werden Datensicherheit, KVKK-Konformität und 256-Bit-SSL-Verschlüsselung gewährleistet?',
      answer: 'Die gesamte YSNSOFT-Infrastruktur ist mit TLS 1.3 und 256-Bit-SSL-Verschlüsselung geschützt. In unseren Datenbanken wird Row-Level Security (RLS) angewendet, die täglichen automatischen Backups werden geografisch getrennt aufbewahrt, und die Anforderungen des KVKK (des türkischen Datenschutzgesetzes) und der DSGVO werden bei jedem Projekt gesondert bewertet und müssen geprüft werden.'
    },
    {
      question: 'Welche Bedingungen gelten für technischen Support nach dem Kauf, SLA-Garantie und Notfalleinsätze?',
      answer: 'Wir bieten allen unseren Unternehmenskunden rund um die Uhr durchgehenden Support per Telefon (+90 532 725 50 98), WhatsApp und E-Mail. Der Umfang des Supports und die Reaktionszeiten werden im Vertrag jedes Projekts gesondert festgelegt.'
    },
    {
      question: 'Welche Projekte von YSNSOFT sind live?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Avukatlık (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com), DMyacht (dmyacht.com) und Dolphin Bodrum (dolphinbodrum.com). Die Detailseite zu jedem Projekt finden Sie unter ysnsoft.com/projeler.'
    }
  ],

  ru: [
    {
      question: 'Что такое YSNSOFT и какие услуги предлагает компания?',
      answer: 'YSNSOFT — компания-разработчик программного обеспечения из района Пендик в Стамбуле. Для бизнеса в Турции и Германии она создаёт корпоративные сайты, сайты юридических фирм, ИИ-ассистента для сайтов отелей, QR-меню с онлайн-заказом, а также сайты бронирования и маркетплейсы. Собственные продукты компании — KGLEX (юридическое ПО), HaritaPlan (ПО для градостроительства и 3D-карт), Panelde (платформа для агентств недвижимости) и DMyacht (маркетплейс аренды яхт). Подробное описание услуг — на странице ysnsoft.com/en/services.'
    },
    {
      question: 'Как робот UYAP в KGLEX автоматизирует контроль судебных и исполнительных дел нашей юридической фирмы?',
      answer: 'В KGLEX есть интеллектуальные фоновые сервисы-роботы, которые работают в интеграции с порталом адвоката UYAP — национальной системы электронного правосудия Министерства юстиции Турции. Они днём и ночью автоматически проверяют ваши судебные и исполнительные дела: протоколы подготовительного заседания (tensip zaptı), новые документы, официальные уведомления и даты заседаний. Это сводит риск пропуска срока к нулю, а оповещения мгновенно поступают через клиентский портал, по SMS и e-mail.'
    },
    {
      question: 'Как HaritaPlan выполняет расчёты DOP и парцелляции по статье 18 Закона № 3194?',
      answer: 'HaritaPlan читает файлы Netcad (.ncn) и AutoCAD (.dxf): достаточно перетащить их прямо в веб-браузер. В рамках статьи 18 турецкого Закона о градостроительстве № 3194 (перераспределение земель) расчёт доли участия в перераспределении (DOP), не превышающей 45 %, выполняется за миллисекунды; ведомости распределения для регистрации прав и официальные кадастровые отчёты формируются в виде векторных PDF формата A3/A4.'
    },
    {
      question: 'Можем ли мы разместить программное обеспечение на собственном сервере компании (On-Premise / частное облако)?',
      answer: 'Безусловно. По умолчанию наши решения размещаются в нашей облачной инфраструктуре с высоким уровнем защиты (IIS, Docker, Kubernetes, Cloudflare); однако для корпоративных юридических фирм, муниципалитетов и компаний, которым это требуется, мы обеспечиваем установку On-Premise (на внутреннем сервере компании) и отдельную изоляцию базы данных.'
    },
    {
      question: 'Совместима ли система QR-меню и ресторанного POS Tarihi Samatya Mezecisi с имеющимися чековыми принтерами?',
      answer: 'Да. Система автоматизации ресторана, которую мы разработали для Tarihi Samatya Mezecisi, включает заказ из QR-меню со столика с помощью камеры телефона, экран кухни и бара (KDS), ручной терминал официанта и двустороннюю интеграцию по WebSocket со всеми стандартными термопринтерами чеков ESC/POS, представленными на рынке.'
    },
    {
      question: 'Как обеспечиваются безопасность данных, соответствие KVKK и 256-битное SSL-шифрование?',
      answer: 'Вся инфраструктура YSNSOFT защищена TLS 1.3 и 256-битным SSL-шифрованием. В наших базах данных применяется Row-Level Security (RLS), ежедневные автоматические резервные копии географически изолированы, а требования KVKK (турецкого закона о защите персональных данных) и GDPR оцениваются отдельно в каждом проекте и подлежат проверке.'
    },
    {
      question: 'Каковы условия послепродажной технической поддержки, гарантии SLA и экстренного реагирования?',
      answer: 'Всем корпоративным клиентам мы предоставляем бесперебойную круглосуточную поддержку по телефону (+90 532 725 50 98), в WhatsApp и по e-mail. Объём поддержки и сроки реагирования определяются отдельно в договоре по каждому проекту.'
    },
    {
      question: 'Какие проекты YSNSOFT уже работают?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Avukatlık (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com), DMyacht (dmyacht.com) и Dolphin Bodrum (dolphinbodrum.com). Страница с подробностями о каждом проекте находится по адресу ysnsoft.com/projeler.'
    }
  ],

  ar: [
    {
      question: 'ما هي YSNSOFT وما الخدمات التي تقدّمها؟',
      answer: 'YSNSOFT شركة برمجيات مقرها في بنديك بإسطنبول. تطوّر للشركات في تركيا وألمانيا مواقع مؤسسية، ومواقع لمكاتب المحاماة، ومساعدًا بالذكاء الاصطناعي لمواقع الفنادق، وقوائم QR مع الطلب عبر الإنترنت، ومواقع للحجز والأسواق الإلكترونية. ومنتجاتها الخاصة هي KGLEX (برنامج للمحاماة)، وHaritaPlan (برنامج للتخطيط العمراني والخرائط ثلاثية الأبعاد)، وPanelde (منصة لمكاتب العقارات)، وDMyacht (سوق لتأجير القوارب). تفاصيل الخدمات متاحة على ysnsoft.com/en/services.'
    },
    {
      question: 'كيف يؤتمت روبوت UYAP في KGLEX متابعة الدعاوى وملفات التنفيذ في مكتبنا للمحاماة؟',
      answer: 'تملك KGLEX خدمات روبوتية ذكية تعمل في الخلفية بالتكامل مع بوابة المحامين في UYAP، وهو النظام الوطني للمعلوماتية القضائية التابع لوزارة العدل التركية. تفحص هذه الخدمات آليًا، ليلًا ونهارًا، ملفات الدعاوى والتنفيذ الخاصة بكم بحثًا عن محاضر الإجراءات التمهيدية (tensip zaptı) والمستندات الجديدة والتبليغات الرسمية ومواعيد الجلسات؛ فتخفض خطر تفويت المهل إلى الصفر، وترسل إشعارات فورية عبر بوابة الموكلين والرسائل القصيرة والبريد الإلكتروني.'
    },
    {
      question: 'كيف تُجري HaritaPlan حسابات DOP والتقسيم وفق المادة 18 من القانون رقم 3194؟',
      answer: 'تقرأ HaritaPlan ملفات Netcad (.ncn) و AutoCAD (.dxf) بسحبها مباشرة إلى متصفح الويب. وفي إطار المادة 18 من قانون الإعمار التركي رقم 3194 (إعادة تنظيم الأراضي)، تُنجز حسابات حصة المشاركة في التنظيم (DOP)، التي لا تتجاوز 45% كحد أقصى، خلال أجزاء من الثانية، وتُصدر جداول التوزيع الخاصة بالسجل العقاري والتقارير المساحية الرسمية بصيغة PDF متجهية بمقاس A3/A4.'
    },
    {
      question: 'هل يمكننا استضافة البرمجيات على خادم شركتنا الخاص (On-Premise / سحابة خاصة)؟',
      answer: 'بكل تأكيد. تُستضاف حلولنا افتراضيًا على بنيتنا السحابية عالية الأمان (IIS, Docker, Kubernetes, Cloudflare)؛ لكننا نوفّر لمكاتب المحاماة المؤسسية والبلديات والشركات التي تطلب ذلك تثبيتًا محليًا On-Premise (على خادم داخل الشركة) وعزلًا خاصًا لقاعدة البيانات.'
    },
    {
      question: 'هل يتوافق نظام قائمة QR ونقاط البيع للمطاعم الخاص بـ Tarihi Samatya Mezecisi مع طابعات الإيصالات الحالية؟',
      answer: 'نعم. تتضمن أتمتة المطعم التي طوّرناها لـ Tarihi Samatya Mezecisi الطلب من قائمة QR على الطاولة بكاميرا الهاتف المحمول، وشاشة للمطبخ والبار (KDS)، وجهازًا يدويًا للنادل، وتكاملًا في الاتجاهين عبر WebSocket مع جميع طابعات الإيصالات الحرارية القياسية ESC/POS المتوفرة في السوق.'
    },
    {
      question: 'كيف يُضمن أمن البيانات والتوافق مع KVKK والتشفير SSL بقوة 256 بت؟',
      answer: 'جميع بنية YSNSOFT محمية بـ TLS 1.3 وتشفير SSL بقوة 256 بت. يُطبَّق في قواعد بياناتنا أمان على مستوى الصف Row-Level Security (RLS)، وتُعزل النسخ الاحتياطية الآلية اليومية جغرافيًا، أما متطلبات KVKK (قانون حماية البيانات الشخصية التركي) و GDPR فتُقيَّم في كل مشروع على حدة ويجب التحقق منها.'
    },
    {
      question: 'ما شروط الدعم الفني بعد البيع وضمان SLA والتدخل العاجل؟',
      answer: 'نقدّم لجميع عملائنا من المؤسسات دعمًا متواصلًا على مدار الساعة عبر الهاتف (+90 532 725 50 98) و WhatsApp والبريد الإلكتروني. أما نطاق الدعم ومدد الاستجابة فتُحدَّد في عقد كل مشروع على حدة.'
    },
    {
      question: 'ما مشاريع YSNSOFT العاملة حاليًا؟',
      answer: 'KGLEX (kglex.com) و HaritaPlan (haritaplan.com) و HG Avukatlık (hgavukatlik.com) و Açıkel Law (acikellaw.com) و Av. Kenan Gümüşten (kenangumusten.com) و Panelde (panelde.com) و Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com) و Flamantyou (flamantyou.com) و DMyacht (dmyacht.com) و Dolphin Bodrum (dolphinbodrum.com). توجد صفحة تفاصيل كل مشروع على العنوان ysnsoft.com/projeler.'
    }
  ]
};
