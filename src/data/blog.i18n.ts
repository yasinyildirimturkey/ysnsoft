import type { ForeignLocale } from '@/i18n/config';

/** Bir blog yazısının çevrilen alanları. Kod kesiti, etiketler, tarih ve slug çevrilmez. */
export type BlogText = {
  title: string;
  category: string;
  readTime: string;
  summary: string;
  authorName?: string;
  authorRole: string;
  problem: string;
  solution: string;
};

/** Anahtar: yazının slug'ı */
export const BLOG_TEXT: Record<ForeignLocale, Record<string, BlogText>> = {
  en: {
    'uyap-bot-otomasyonu-kglex-mimari': {
      title: 'UYAP Bot Automation: Automating Case File Scanning in Law Firms',
      category: 'LegalTech & Bot Architecture',
      readTime: '6 min read',
      summary: 'Instead of scanning files on UYAP (Turkey’s national judiciary e-filing system) by hand every day, we explain how changes are summarized using background robots that run on the firm’s own authorized session and a queue architecture.',
      authorRole: 'Chief Software Architect & Founder',
      problem: 'When lawyers query preliminary proceedings reports (tensip zaptı), enforcement attachment writs and hearing dates on UYAP one by one by hand, it takes considerable time every day and increases the risk of something being overlooked.',
      solution: 'In KGLEX, worker robots running in the background scan the files at set times using the firm’s authorized session, isolate the changes by comparing them with the previous scan, and present them as a summary on the lawyer’s screen in the morning. The records found by the robot must be checked by the lawyer.'
    },
    '3194-madde-18-dop-haritaplan-webgl': {
      title: 'Article 18 of Turkish Zoning Law No. 3194: A Web-Based 3D Parcelling and DOP Calculation Algorithm',
      category: 'GIS & Computational Geometry',
      readTime: '8 min read',
      summary: 'Our WebGL-based approach to parcelling zoning blocks in the browser and visualizing the land readjustment contribution share (DOP) calculation in 3D, without being tied to desktop CAD programs.',
      authorName: 'Survey Engineering Consultant & YSN Team',
      authorRole: 'GIS Lead',
      problem: 'In conventional land readjustment practice, the calculation of the DOP (land readjustment contribution share) is mostly done with Excel and old CAD plug-ins; rounding and data transfer errors can later become the subject of objections.',
      solution: 'In HaritaPlan, the DOP rate is calculated from the cadastral parcels and the areas ceded for public use, and the allocation results are instantly visualized in 3D. The calculation results must be checked by a survey engineer before any official procedure.'
    },
    'nextjs-16-edge-react-19-flamantyou': {
      title: 'Fast Page Loads with Next.js 16 & React 19: Performance in E-Commerce',
      category: 'Frontend Performance & AI',
      readTime: '5 min read',
      summary: 'How we used a server-side data cache (revalidate) and an in-browser skin analysis to speed up product and blog pages on the Flamantyou cosmetics platform.',
      authorRole: 'Frontend & Cloud Architect',
      problem: 'On image-heavy e-commerce sites, slow-loading pages can lead to lost visitors and higher advertising costs.',
      solution: 'In the Next.js 16 App Router we fetch the title and meta data of product and blog pages on the server with a cache that is refreshed at set intervals (revalidate), so the page data is prepared without going back to the API on every request. In the skin analysis tool the photo is processed in the browser; the image is not uploaded to the server.'
    }
  },

  de: {
    'uyap-bot-otomasyonu-kglex-mimari': {
      title: 'UYAP-Bot-Automatisierung: Aktenprüfung in Anwaltskanzleien automatisieren',
      category: 'Legal Tech & Bot-Architektur',
      readTime: '6 Min. Lesezeit',
      summary: 'Statt die Akten in UYAP (dem nationalen elektronischen Justizsystem der Türkei) jeden Tag von Hand durchzusehen: Wir erläutern, wie Änderungen mit Hintergrundrobotern, die mit der eigenen autorisierten Sitzung der Kanzlei arbeiten, und einer Warteschlangenarchitektur zusammengefasst werden.',
      authorRole: 'Chief Software Architect & Gründer',
      problem: 'Dass Anwälte Protokolle des vorbereitenden Verfahrens (tensip zaptı), Pfändungsersuchen in Vollstreckungsverfahren und Verhandlungstermine in UYAP einzeln von Hand abfragen, kostet jeden Tag erheblich Zeit und erhöht das Risiko, etwas zu übersehen.',
      solution: 'In KGLEX prüfen im Hintergrund laufende Worker-Roboter die Akten zu festgelegten Zeiten mit der autorisierten Sitzung der Kanzlei, ermitteln die Änderungen durch den Vergleich mit dem vorherigen Durchlauf und zeigen sie dem Anwalt morgens als Zusammenfassung auf dem Bildschirm an. Die vom Roboter gefundenen Einträge müssen vom Anwalt überprüft werden.'
    },
    '3194-madde-18-dop-haritaplan-webgl': {
      title: 'Art. 18 des türkischen Bebauungsgesetzes Nr. 3194: Webbasierter Algorithmus für 3D-Parzellierung und DOP-Berechnung',
      category: 'GIS & algorithmische Geometrie',
      readTime: '8 Min. Lesezeit',
      summary: 'Unser Ansatz auf Basis von WebGL, mit dem Baublöcke ohne Bindung an Desktop-CAD-Programme im Browser parzelliert werden und die Berechnung des Umlegungsbeitrags (DOP) in 3D visualisiert wird.',
      authorName: 'Berater für Vermessungsingenieurwesen & YSN-Team',
      authorRole: 'GIS Lead',
      problem: 'In der herkömmlichen Baulandumlegung wird der DOP (Umlegungsbeitrag) meist mit Excel und alten CAD-Erweiterungen berechnet; Rundungs- und Datenübertragungsfehler können später Gegenstand von Einsprüchen werden.',
      solution: 'In HaritaPlan wird der DOP-Satz aus den Katasterparzellen und den für öffentliche Zwecke abzutretenden Flächen berechnet, und die Verteilungsergebnisse werden sofort in 3D visualisiert. Die Berechnungsergebnisse müssen vor dem amtlichen Verfahren von einem Vermessungsingenieur überprüft werden.'
    },
    'nextjs-16-edge-react-19-flamantyou': {
      title: 'Schneller Seitenaufbau mit Next.js 16 & React 19: Performance im E-Commerce',
      category: 'Frontend-Performance & KI',
      readTime: '5 Min. Lesezeit',
      summary: 'Wie wir einen serverseitigen Daten-Cache (revalidate) und eine Hautanalyse im Browser genutzt haben, um Produkt- und Blogseiten der Kosmetikplattform Flamantyou zu beschleunigen.',
      authorRole: 'Frontend & Cloud Architect',
      problem: 'Bei bildlastigen E-Commerce-Websites können langsam ladende Seiten zu Besucherverlusten und höheren Werbekosten führen.',
      solution: 'Im Next.js 16 App Router rufen wir Titel- und Metadaten der Produkt- und Blogseiten serverseitig mit einem Cache ab, der in festen Abständen erneuert wird (revalidate); so stehen die Seitendaten bereit, ohne bei jeder Anfrage erneut die API aufzurufen. Im Hautanalyse-Tool wird das Foto im Browser verarbeitet; das Bild wird nicht auf den Server hochgeladen.'
    }
  },

  ru: {
    'uyap-bot-otomasyonu-kglex-mimari': {
      title: 'Автоматизация с ботом UYAP: как автоматизировать проверку дел в юридических фирмах',
      category: 'LegalTech и архитектура ботов',
      readTime: '6 мин чтения',
      summary: 'Рассказываем, как вместо ежедневной ручной проверки дел в UYAP (национальной системе электронного правосудия Турции) изменения сводятся в краткую сводку с помощью фоновых роботов, работающих в собственной авторизованной сессии фирмы, и архитектуры очередей.',
      authorRole: 'Главный архитектор ПО и основатель',
      problem: 'Адвокаты вручную, по одному, запрашивают в UYAP протоколы подготовительного заседания (tensip zaptı), запросы о наложении ареста в исполнительном производстве и даты заседаний — это каждый день отнимает много времени и повышает риск что-то упустить.',
      solution: 'В KGLEX рабочие роботы в фоновом режиме проверяют дела в заданные часы в авторизованной сессии фирмы, выделяют изменения, сравнивая результат с предыдущей проверкой, и утром выводят сводку на экран адвоката. Записи, найденные роботом, должны быть проверены адвокатом.'
    },
    '3194-madde-18-dop-haritaplan-webgl': {
      title: 'Статья 18 турецкого Закона о градостроительстве № 3194: веб-алгоритм 3D-парцелляции и расчёта DOP',
      category: 'ГИС и вычислительная геометрия',
      readTime: '8 мин чтения',
      summary: 'Наш подход на базе WebGL: разбивка градостроительных кварталов на участки прямо в браузере и 3D-визуализация расчёта доли участия в перераспределении земель (DOP) без привязки к настольным CAD-программам.',
      authorName: 'Консультант по инженерной геодезии и команда YSN',
      authorRole: 'Руководитель направления ГИС',
      problem: 'В традиционной практике перераспределения земель расчёт DOP (доли участия в перераспределении) чаще всего выполняют в Excel и старых CAD-надстройках; ошибки округления и переноса данных впоследствии могут стать предметом возражений.',
      solution: 'В HaritaPlan ставка DOP рассчитывается по кадастровым участкам и площадям, отводимым под общественные нужды, а результаты распределения сразу визуализируются в 3D. Перед официальной процедурой результаты расчёта должен проверить инженер-геодезист.'
    },
    'nextjs-16-edge-react-19-flamantyou': {
      title: 'Быстрая загрузка страниц с Next.js 16 и React 19: производительность в интернет-торговле',
      category: 'Производительность фронтенда и ИИ',
      readTime: '5 мин чтения',
      summary: 'Как мы использовали серверный кеш данных (revalidate) и анализ кожи в браузере, чтобы ускорить страницы товаров и блога косметической платформы Flamantyou.',
      authorRole: 'Архитектор фронтенда и облачных решений',
      problem: 'На сайтах интернет-торговли с большим количеством изображений медленно загружающиеся страницы могут приводить к потере посетителей и росту расходов на рекламу.',
      solution: 'В Next.js 16 App Router мы получаем заголовки и метаданные страниц товаров и блога на сервере с кешем, который обновляется через заданные интервалы (revalidate), поэтому данные страницы готовятся без обращения к API при каждом запросе. В инструменте анализа кожи фотография обрабатывается в браузере; изображение не загружается на сервер.'
    }
  },

  ar: {
    'uyap-bot-otomasyonu-kglex-mimari': {
      title: 'أتمتة روبوت UYAP: أتمتة فحص الملفات في مكاتب المحاماة',
      category: 'التقنية القانونية وبنية الروبوتات',
      readTime: '6 دقائق قراءة',
      summary: 'نشرح كيف تُلخَّص التغييرات، بدلًا من فحص ملفات UYAP (النظام الوطني للمعلوماتية القضائية في تركيا) يدويًا كل يوم، بواسطة روبوتات تعمل في الخلفية بجلسة المكتب المصرَّح بها وبنية قائمة على طوابير المهام.',
      authorRole: 'كبير معماريي البرمجيات والمؤسس',
      problem: 'استعلام المحامين يدويًا وواحدًا تلو الآخر عبر UYAP عن محاضر الإجراءات التمهيدية (tensip zaptı) ومذكرات الحجز في ملفات التنفيذ ومواعيد الجلسات يستهلك وقتًا كبيرًا كل يوم ويزيد خطر السهو.',
      solution: 'في KGLEX تفحص الروبوتات العاملة في الخلفية الملفات في الأوقات المحددة بجلسة المكتب المصرَّح بها، وتستخلص التغييرات بمقارنتها مع الفحص السابق، ثم تعرضها ملخّصةً على شاشة المحامي صباحًا. ويجب أن يراجع المحامي السجلات التي يعثر عليها الروبوت.'
    },
    '3194-madde-18-dop-haritaplan-webgl': {
      title: 'المادة 18 من قانون الإعمار التركي رقم 3194: خوارزمية ويب للتقسيم ثلاثي الأبعاد وحساب DOP',
      category: 'نظم المعلومات الجغرافية والهندسة الحسابية',
      readTime: '8 دقائق قراءة',
      summary: 'منهجنا القائم على WebGL لتقسيم الجزر التنظيمية إلى قطع داخل المتصفح وعرض حساب حصة المشاركة في التنظيم (DOP) بالأبعاد الثلاثة، من دون الارتباط ببرامج CAD المكتبية.',
      authorName: 'مستشار في هندسة المساحة وفريق YSN',
      authorRole: 'قائد فريق نظم المعلومات الجغرافية',
      problem: 'في تطبيقات التنظيم العمراني التقليدية يُجرى حساب DOP (حصة المشاركة في التنظيم) غالبًا باستخدام Excel وإضافات CAD القديمة؛ وقد تصبح أخطاء التقريب ونقل البيانات لاحقًا موضوعًا للاعتراضات.',
      solution: 'في HaritaPlan تُحسب نسبة DOP من القطع المساحية والمساحات المتروكة للمنفعة العامة، وتُعرض نتائج التوزيع فورًا بالأبعاد الثلاثة. ويجب أن يراجع مهندس مساحة نتائج الحساب قبل الإجراء الرسمي.'
    },
    'nextjs-16-edge-react-19-flamantyou': {
      title: 'تحميل سريع للصفحات مع Next.js 16 و React 19: الأداء في التجارة الإلكترونية',
      category: 'أداء الواجهات الأمامية والذكاء الاصطناعي',
      readTime: '5 دقائق قراءة',
      summary: 'كيف استفدنا من ذاكرة مؤقتة للبيانات من جهة الخادم (revalidate) ومن تحليل البشرة داخل المتصفح لتسريع صفحات المنتجات والمدونة في منصة Flamantyou لمستحضرات التجميل.',
      authorRole: 'معماري الواجهات الأمامية والسحابة',
      problem: 'في مواقع التجارة الإلكترونية الغنية بالصور قد تؤدي الصفحات البطيئة التحميل إلى فقدان الزوار وارتفاع تكاليف الإعلانات.',
      solution: 'في Next.js 16 App Router نجلب عناوين وبيانات الميتا لصفحات المنتجات والمدونة من جهة الخادم مع ذاكرة مؤقتة تُحدَّث على فترات محددة (revalidate)، فتُجهَّز بيانات الصفحة دون الرجوع إلى API في كل طلب. وفي أداة تحليل البشرة تُعالَج الصورة داخل المتصفح ولا تُرفع إلى الخادم.'
    }
  }
};
