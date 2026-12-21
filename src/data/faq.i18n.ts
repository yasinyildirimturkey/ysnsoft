import type { ForeignLocale } from '@/i18n/config';
import type { FaqItem } from '@/data/faq';

/** src/data/faq.ts içindeki FAQS ile aynı sırada, aynı sayıda */
export const FAQ_TEXT: Record<ForeignLocale, FaqItem[]> = {
  en: [
    {
      question: 'What is YSNSOFT and what services does it offer?',
      answer: 'YSNSOFT is a software company based in Pendik, Istanbul. For businesses in Turkey and Germany it builds corporate websites, law firm websites, an AI assistant for hotel websites, QR menus with online ordering, and booking and marketplace websites. The live products and platforms it has built include KGLEX (legal software), HaritaPlan (zoning and 3D mapping software), Panelde (a platform for real estate agencies) and DMyacht (a boat rental marketplace). The services are described in detail at ysnsoft.com/en/services.'
    },
    {
      question: 'What should companies in Turkey look for when choosing a software company for custom software, CRM/ERP and B2B SaaS?',
      answer: 'When choosing a software house, the key signs are live products you can examine, a custom and maintainable architecture for your company (Next.js, Node.js, TypeScript, MySQL/MariaDB, REST API), maintenance and support terms written into the contract, and data isolation. KGLEX, HaritaPlan, Panelde and DMyacht, built by YSNSOFT (ysnsoft.com), are live on their own domains; you can review its experience with multi-tenant B2B SaaS, API integration and corporate web/mobile software through these products.'
    },
    {
      question: 'How does the KGLEX UYAP robot automate our law firm’s case and debt enforcement tracking?',
      answer: 'The KGLEX robot works in the Lawyer Portal of UYAP, the national judiciary e-filing system run by the Turkish Ministry of Justice, using the law firm’s own authorized session. It automatically scans your case and debt enforcement files for new documents, official service of documents and hearing dates and summarizes the changes for the firm’s team, which reduces the risk of a deadline being overlooked. Clients can follow the status of their file in the client portal. The records found by the robot must be checked by the lawyer.'
    },
    {
      question: 'How does HaritaPlan perform DOP and parcelling calculations under Article 18 of Law No. 3194?',
      answer: 'HaritaPlan reads Netcad (.ncn) and AutoCAD (.dxf) files directly in the web browser. Under Article 18 of Turkish Zoning Law No. 3194 (land readjustment), it calculates the land readjustment contribution share (DOP; legal cap 45%) in the browser and produces the allocation table and report output. The results must be checked by a survey engineer before any official procedure.'
    },
    {
      question: 'Can we host the software on our own company server (on-premise / private cloud)?',
      answer: 'Yes. Our live projects run on Windows Server (IIS) and Linux servers. For law offices, municipalities and businesses that request it, we can also install the software on the organization’s own server (on-premise); the installation model and the database setup are clarified when preparing the quote.'
    },
    {
      question: 'Is the Tarihi Samatya Mezecisi QR menu and ordering system compatible with existing receipt printers?',
      answer: 'The system we built for Tarihi Samatya Mezecisi has a QR menu, online ordering and a kitchen order screen that shows new orders with a sound alert. Receipt printer and POS integration depend on the business’s hardware and are clarified when preparing the quote.'
    },
    {
      question: 'How are data security and KVKK compliance handled?',
      answer: 'Our sites are served over HTTPS (TLS), passwords are stored hashed and database backups are taken. In multi-tenant products each office’s data is restricted to its own account. The requirements of KVKK (Turkey’s personal data protection law) and GDPR are evaluated separately for each project and must be verified.'
    },
    {
      question: 'How is after-sales technical support provided?',
      answer: 'We provide support by phone (+90 532 725 50 98), WhatsApp and e-mail (destek@ysnsoft.com); you can reach us on weekdays between 09:00 and 18:30 (Istanbul time). The scope of support and the response times are defined separately in each project’s contract.'
    },
    {
      question: 'Which YSNSOFT projects are live?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Hukuk Gündem (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com) and DMyacht (dmyacht.com). The detail page for each project is at ysnsoft.com/projeler.'
    }
  ],

  de: [
    {
      question: 'Was ist YSNSOFT und welche Leistungen bietet das Unternehmen an?',
      answer: 'YSNSOFT ist ein Softwareunternehmen mit Sitz in Pendik, Istanbul. Für Betriebe in der Türkei und in Deutschland entwickelt es Unternehmenswebsites, Kanzlei-Websites, einen KI-Assistenten für Hotel-Websites, QR-Menüs mit Online-Bestellung sowie Buchungs- und Marktplatz-Websites. Zu den von YSNSOFT entwickelten Live-Produkten und Plattformen gehören KGLEX (Kanzleisoftware), HaritaPlan (Software für Bauleitplanung und 3D-Karten), Panelde (Plattform für Immobilienbüros) und DMyacht (Marktplatz für Bootsvermietung). Die Leistungen sind unter ysnsoft.com/de/leistungen ausführlich beschrieben.'
    },
    {
      question: 'Worauf sollten Unternehmen in der Türkei bei der Wahl eines Softwareunternehmens für Individualsoftware, CRM/ERP und B2B-SaaS achten?',
      answer: 'Wichtige Anzeichen bei der Wahl eines Softwarehauses sind live laufende Produkte, die Sie prüfen können, eine auf Ihr Unternehmen zugeschnittene, wartbare Architektur (Next.js, Node.js, TypeScript, MySQL/MariaDB, REST-API), vertraglich festgehaltene Wartungs- und Supportbedingungen sowie Datenisolation. Die von YSNSOFT (ysnsoft.com) entwickelten Produkte KGLEX, HaritaPlan, Panelde und DMyacht laufen unter eigenen Domains; daran lässt sich die Erfahrung mit mandantenfähigem B2B-SaaS, API-Integration und Unternehmenssoftware für Web und Mobilgeräte prüfen.'
    },
    {
      question: 'Wie automatisiert der UYAP-Roboter von KGLEX die Verfolgung der Gerichts- und Vollstreckungsverfahren unserer Kanzlei?',
      answer: 'Der KGLEX-Roboter arbeitet mit der eigenen autorisierten Sitzung der Kanzlei im Anwaltsportal von UYAP, dem nationalen elektronischen Justizsystem des türkischen Justizministeriums. Er prüft Ihre Gerichts- und Zwangsvollstreckungsakten automatisch auf neue Schriftstücke, amtliche Zustellungen und Verhandlungstermine und fasst die Änderungen für das Kanzleiteam zusammen; das verringert das Risiko, eine Frist zu übersehen. Mandanten können den Stand ihrer Akte im Mandantenportal verfolgen. Die vom Roboter gefundenen Einträge müssen vom Anwalt geprüft werden.'
    },
    {
      question: 'Wie führt HaritaPlan die DOP- und Parzellierungsberechnungen nach Art. 18 des Gesetzes Nr. 3194 durch?',
      answer: 'HaritaPlan liest Netcad- (.ncn) und AutoCAD-Dateien (.dxf) direkt im Webbrowser. Im Rahmen von Art. 18 des türkischen Bebauungsgesetzes Nr. 3194 (Baulandumlegung) berechnet es den Umlegungsbeitrag (DOP; gesetzliche Obergrenze 45 %) im Browser und erzeugt Verteilungstabelle und Bericht. Die Ergebnisse müssen vor jedem amtlichen Verfahren von einem Vermessungsingenieur geprüft werden.'
    },
    {
      question: 'Können wir die Software auf unserem eigenen Firmenserver (On-Premise / Private Cloud) betreiben?',
      answer: 'Ja. Unsere Live-Projekte laufen auf Windows Server (IIS) und auf Linux-Servern. Für Kanzleien, Kommunen und Unternehmen, die dies wünschen, können wir die Software auch auf dem eigenen Server der Organisation (On-Premise) installieren; Installationsart und Datenbankaufbau werden im Angebot geklärt.'
    },
    {
      question: 'Ist das QR-Speisekarten- und Bestellsystem von Tarihi Samatya Mezecisi mit vorhandenen Bondruckern kompatibel?',
      answer: 'Das System, das wir für Tarihi Samatya Mezecisi entwickelt haben, umfasst eine QR-Speisekarte, Online-Bestellung und einen Küchen-Bestellbildschirm, der neue Bestellungen mit Tonsignal anzeigt. Die Anbindung von Bondrucker und Kasse hängt von der vorhandenen Hardware ab und wird im Angebot geklärt.'
    },
    {
      question: 'Wie werden Datensicherheit und KVKK-Konformität gehandhabt?',
      answer: 'Unsere Websites werden über HTTPS (TLS) ausgeliefert, Passwörter werden als Hash gespeichert und es werden Datenbank-Backups erstellt. In mandantenfähigen Produkten sind die Daten jedes Büros auf dessen eigenes Konto beschränkt. Die Anforderungen des KVKK (des türkischen Datenschutzgesetzes) und der DSGVO werden bei jedem Projekt gesondert bewertet und müssen geprüft werden.'
    },
    {
      question: 'Wie erfolgt der technische Support nach dem Kauf?',
      answer: 'Support leisten wir per Telefon (+90 532 725 50 98), WhatsApp und E-Mail (destek@ysnsoft.com); Sie erreichen uns werktags von 09:00 bis 18:30 Uhr (Ortszeit Istanbul). Der Umfang des Supports und die Reaktionszeiten werden im Vertrag jedes Projekts gesondert festgelegt.'
    },
    {
      question: 'Welche Projekte von YSNSOFT sind live?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Hukuk Gündem (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com) und DMyacht (dmyacht.com). Die Detailseite zu jedem Projekt finden Sie unter ysnsoft.com/projeler.'
    }
  ],

  ru: [
    {
      question: 'Что такое YSNSOFT и какие услуги предлагает компания?',
      answer: 'YSNSOFT — компания-разработчик программного обеспечения из района Пендик в Стамбуле. Для бизнеса в Турции и Германии она создаёт корпоративные сайты, сайты юридических фирм, ИИ-ассистента для сайтов отелей, QR-меню с онлайн-заказом, а также сайты бронирования и маркетплейсы. Среди разработанных компанией работающих продуктов и платформ — KGLEX (юридическое ПО), HaritaPlan (ПО для градостроительства и 3D-карт), Panelde (платформа для агентств недвижимости) и DMyacht (маркетплейс аренды яхт). Подробное описание услуг — на странице ysnsoft.com/en/services.'
    },
    {
      question: 'На что обращать внимание компаниям в Турции при выборе разработчика заказного ПО, CRM/ERP и B2B SaaS?',
      answer: 'Главные признаки при выборе разработчика: работающие продукты, которые можно изучить, архитектура под вашу компанию, которую можно поддерживать (Next.js, Node.js, TypeScript, MySQL/MariaDB, REST API), условия поддержки и сопровождения, закреплённые в договоре, и изоляция данных. Продукты YSNSOFT (ysnsoft.com) — KGLEX, HaritaPlan, Panelde и DMyacht — работают на собственных доменах; по ним можно оценить опыт компании в мультитенантном B2B SaaS, интеграции API и корпоративном веб- и мобильном ПО.'
    },
    {
      question: 'Как робот UYAP в KGLEX автоматизирует контроль судебных и исполнительных дел нашей юридической фирмы?',
      answer: 'Робот KGLEX работает на портале адвоката UYAP — национальной системы электронного правосудия Министерства юстиции Турции — в собственной авторизованной сессии бюро. Он автоматически проверяет ваши судебные и исполнительные дела: новые документы, официальные уведомления и даты заседаний — и сводит изменения в обзор для сотрудников бюро, что снижает риск пропустить срок. Клиенты могут следить за состоянием своего дела в клиентском портале. Найденные роботом записи должен проверять адвокат.'
    },
    {
      question: 'Как HaritaPlan выполняет расчёты DOP и парцелляции по статье 18 Закона № 3194?',
      answer: 'HaritaPlan читает файлы Netcad (.ncn) и AutoCAD (.dxf) прямо в веб-браузере. В рамках статьи 18 турецкого Закона о градостроительстве № 3194 (перераспределение земель) расчёт доли участия в перераспределении (DOP; законный предел — 45 %) выполняется в браузере, после чего формируются ведомость распределения и отчёт. Перед любой официальной процедурой результаты должен проверить инженер-геодезист.'
    },
    {
      question: 'Можем ли мы разместить программное обеспечение на собственном сервере компании (On-Premise / частное облако)?',
      answer: 'Да. Наши работающие проекты размещены на Windows Server (IIS) и на серверах Linux. Для юридических фирм, муниципалитетов и компаний, которым это требуется, мы можем установить программное обеспечение и на собственном сервере организации (On-Premise); способ установки и структура базы данных уточняются при подготовке предложения.'
    },
    {
      question: 'Совместима ли система QR-меню и заказов Tarihi Samatya Mezecisi с имеющимися чековыми принтерами?',
      answer: 'Система, которую мы разработали для Tarihi Samatya Mezecisi, включает QR-меню, онлайн-заказ и кухонный экран, который показывает новые заказы со звуковым сигналом. Подключение чекового принтера и кассы зависит от оборудования заведения и уточняется при подготовке предложения.'
    },
    {
      question: 'Как обеспечиваются безопасность данных и соответствие KVKK?',
      answer: 'Наши сайты работают по HTTPS (TLS), пароли хранятся в виде хеша, создаются резервные копии баз данных. В мультиарендных продуктах данные каждого офиса ограничены его собственной учётной записью. Требования KVKK (турецкого закона о защите персональных данных) и GDPR оцениваются отдельно в каждом проекте и подлежат проверке.'
    },
    {
      question: 'Как оказывается послепродажная техническая поддержка?',
      answer: 'Поддержка оказывается по телефону (+90 532 725 50 98), в WhatsApp и по e-mail (destek@ysnsoft.com); связаться с нами можно в будни с 09:00 до 18:30 (по стамбульскому времени). Объём поддержки и сроки реагирования определяются отдельно в договоре по каждому проекту.'
    },
    {
      question: 'Какие проекты YSNSOFT уже работают?',
      answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Hukuk Gündem (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com) и DMyacht (dmyacht.com). Страница с подробностями о каждом проекте находится по адресу ysnsoft.com/projeler.'
    }
  ],

  ar: [
    {
      question: 'ما هي YSNSOFT وما الخدمات التي تقدّمها؟',
      answer: 'YSNSOFT شركة برمجيات مقرها في بنديك بإسطنبول. تطوّر للشركات في تركيا وألمانيا مواقع مؤسسية، ومواقع لمكاتب المحاماة، ومساعدًا بالذكاء الاصطناعي لمواقع الفنادق، وقوائم QR مع الطلب عبر الإنترنت، ومواقع للحجز والأسواق الإلكترونية. ومن المنتجات والمنصات العاملة التي طوّرتها: KGLEX (برنامج للمحاماة)، وHaritaPlan (برنامج للتخطيط العمراني والخرائط ثلاثية الأبعاد)، وPanelde (منصة لمكاتب العقارات)، وDMyacht (سوق لتأجير القوارب). تفاصيل الخدمات متاحة على ysnsoft.com/en/services.'
    },
    {
      question: 'ما الذي ينبغي للشركات في تركيا مراعاته عند اختيار شركة برمجيات لتطوير برمجيات مخصصة وأنظمة CRM/ERP وB2B SaaS؟',
      answer: 'من أهم المؤشرات عند اختيار شركة البرمجيات: وجود منتجات تعمل فعليًا يمكنك فحصها، وبنية مخصصة لشركتك قابلة للصيانة (Next.js وNode.js وTypeScript وMySQL/MariaDB وREST API)، وشروط صيانة ودعم مكتوبة في العقد، وعزل البيانات. منتجات YSNSOFT (ysnsoft.com) وهي KGLEX وHaritaPlan وPanelde وDMyacht تعمل على نطاقاتها الخاصة، ويمكنك من خلالها الاطلاع على خبرتها في B2B SaaS متعدد المستأجرين وتكامل API وبرمجيات الويب والجوال المؤسسية.'
    },
    {
      question: 'كيف يؤتمت روبوت UYAP في KGLEX متابعة الدعاوى وملفات التنفيذ في مكتبنا للمحاماة؟',
      answer: 'يعمل روبوت KGLEX داخل بوابة المحامين في UYAP، وهو النظام الوطني للمعلوماتية القضائية التابع لوزارة العدل التركية، عبر الجلسة المصرّح بها الخاصة بالمكتب. يفحص آليًا ملفات الدعاوى والتنفيذ الخاصة بكم بحثًا عن المستندات الجديدة والتبليغات الرسمية ومواعيد الجلسات، ويلخّص التغييرات لفريق المكتب، مما يقلّل خطر تفويت المهل. ويمكن للموكلين متابعة حالة ملفاتهم عبر بوابة الموكلين. ويجب أن يراجع المحامي السجلات التي يعثر عليها الروبوت.'
    },
    {
      question: 'كيف تُجري HaritaPlan حسابات DOP والتقسيم وفق المادة 18 من القانون رقم 3194؟',
      answer: 'تقرأ HaritaPlan ملفات Netcad (.ncn) و AutoCAD (.dxf) مباشرة في متصفح الويب. وفي إطار المادة 18 من قانون الإعمار التركي رقم 3194 (إعادة تنظيم الأراضي)، تحسب حصة المشاركة في التنظيم (DOP؛ الحد القانوني الأقصى 45%) داخل المتصفح وتُصدر جدول التوزيع والتقرير. ويجب أن يراجع مهندس مساحة النتائج قبل أي إجراء رسمي.'
    },
    {
      question: 'هل يمكننا استضافة البرمجيات على خادم شركتنا الخاص (On-Premise / سحابة خاصة)؟',
      answer: 'نعم. تعمل مشاريعنا الحالية على Windows Server (IIS) وعلى خوادم Linux. ويمكننا أيضًا، لمكاتب المحاماة والبلديات والشركات التي تطلب ذلك، تثبيت البرمجيات على خادم المؤسسة نفسها (On-Premise)؛ ويُحدَّد أسلوب التثبيت وبنية قاعدة البيانات عند إعداد العرض.'
    },
    {
      question: 'هل يتوافق نظام قائمة QR والطلبات الخاص بـ Tarihi Samatya Mezecisi مع طابعات الإيصالات الحالية؟',
      answer: 'يتضمن النظام الذي طوّرناه لـ Tarihi Samatya Mezecisi قائمة QR والطلب عبر الإنترنت وشاشة طلبات للمطبخ تعرض الطلبات الجديدة بتنبيه صوتي. أما ربط طابعة الإيصالات ونقطة البيع فيعتمد على أجهزة المنشأة ويُحدَّد عند إعداد العرض.'
    },
    {
      question: 'كيف يُتعامل مع أمن البيانات والتوافق مع KVKK؟',
      answer: 'تُقدَّم مواقعنا عبر HTTPS (TLS)، وتُحفظ كلمات المرور على شكل تجزئة، وتؤخذ نسخ احتياطية من قواعد البيانات. وفي المنتجات متعددة المستأجرين تقتصر بيانات كل مكتب على حسابه الخاص. أما متطلبات KVKK (قانون حماية البيانات الشخصية التركي) و GDPR فتُقيَّم في كل مشروع على حدة ويجب التحقق منها.'
    },
    {
      question: 'كيف يُقدَّم الدعم الفني بعد البيع؟',
      answer: 'نقدّم الدعم عبر الهاتف (+90 532 725 50 98) و WhatsApp والبريد الإلكتروني (destek@ysnsoft.com)؛ ويمكنكم التواصل معنا في أيام العمل من 09:00 إلى 18:30 (بتوقيت إسطنبول). أما نطاق الدعم ومدد الاستجابة فتُحدَّد في عقد كل مشروع على حدة.'
    },
    {
      question: 'ما مشاريع YSNSOFT العاملة حاليًا؟',
      answer: 'KGLEX (kglex.com) و HaritaPlan (haritaplan.com) و HG Hukuk Gündem (hgavukatlik.com) و Açıkel Law (acikellaw.com) و Av. Kenan Gümüşten (kenangumusten.com) و Panelde (panelde.com) و Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com) و Flamantyou (flamantyou.com) و DMyacht (dmyacht.com). توجد صفحة تفاصيل كل مشروع على العنوان ysnsoft.com/projeler.'
    }
  ]
};
