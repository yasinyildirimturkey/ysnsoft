import type { Metadata } from 'next';
import { Breadcrumbs, chromeText, SiteFooter, SiteHeader } from '@/components/SiteChrome';
import { localeAlternates, localeRobots } from '@/components/LocalizedHome';
import { localePath, OG_LOCALES, type Locale } from '@/i18n/config';
import { CONTACT, OG_IMAGE, SITE_NAME } from '@/lib/seo';

/**
 * Gizlilik sayfası (beş dil). Metin yalnız kodun gerçekten yaptığını anlatır; şu dosyalar değişirse burası da güncellenmeli:
 * api/leads, api/appointments (alanlar), api/ai/chat (GLM_BASE_URL), i18n/LanguageSwitcher ve lib/admin-auth (çerezler),
 * lib/yedek (yedek süresi). Hukuki metindir: yayından önce hukukçu incelemeli.
 */
export const PRIVACY_PATH = '/gizlilik';

interface PrivacyText { title: string; description: string; updated: string; sections: { id: string; h: string; p?: string[]; li?: string[] }[] }

const T: Record<Locale, PrivacyText> = {
  tr: {
    title: 'Gizlilik ve KVKK Aydınlatma Metni',
    description: 'ysnsoft.com hangi kişisel verileri, neden ve ne kadar süreyle işler; yapay zekâ asistanı, çerezler ve KVKK kapsamındaki haklarınız.',
    updated: 'Son güncelleme: 23 Aralık 2026',
    sections: [
      { id: 'sorumlu', h: 'Veri sorumlusu', p: ['Bu sitede toplanan kişisel verilerin sorumlusu YSNSOFT’tur (Pendik / İstanbul). Bize aşağıdaki e-posta ve telefondan ulaşabilirsiniz.'] },
      { id: 'veriler', h: 'Hangi verileri alıyoruz?', li: [
        'Teklif formu: ad, e-posta, proje türü; isterseniz telefon, şirket, bütçe ve mesajınız.',
        'Randevu formu: ad, e-posta, seçtiğiniz gün ve saat, görüşme konusu; isterseniz telefon ve not.',
        'Yapay zekâ asistanı: sohbete yazdığınız mesajlar.',
        'Teknik veriler: IP adresiniz, formların ve asistanın kötüye kullanılmasını önlemek için kısa süreli olarak kullanılır. Web sunucusu erişim kayıtları tutabilir.',
      ] },
      { id: 'amac', h: 'Neden kullanıyoruz?', p: ['Form bilgilerini talebinizi yanıtlamak, teklif hazırlamak ve randevunuzu düzenlemek için kullanırız. Hukuki dayanak, talebiniz üzerine sözleşme öncesi işlemlerin yapılması; güvenlik amaçlı teknik verilerde ise meşru menfaatimizdir (KVKK m. 5/2-c ve f, GDPR m. 6/1-b ve f). Bilgilerinizi reklam için kullanmayız ve satmayız.'] },
      { id: 'asistan', h: 'Yapay zekâ asistanı', p: ['Asistana yazdığınız mesajlar ve sohbetin son bölümü, yanıt üretilmesi için harici bir yapay zekâ hizmetine gönderilir. Kullandığımız hizmet Zhipu AI’dır (BigModel, open.bigmodel.cn); mesajlarınız bu nedenle Türkiye ve Avrupa Birliği dışında, Çin’de işlenebilir. Sitemiz sohbetleri kendi veritabanına kaydetmez.', 'Asistana kişisel, gizli ya da sağlık ve dava bilgisi gibi hassas veriler yazmayın. Asistanı kullanmak zorunda değilsiniz: aynı soruları form, telefon veya e-posta ile sorabilirsiniz.'] },
      { id: 'paylasim', h: 'Kimler erişebilir?', p: ['Form bilgilerinizi yalnız YSNSOFT’un yetkili ekibi görür. Yeni talep geldiğinde ekibin cihazlarına ad, varsa şirket ve konu içeren bir bildirim gider; bildirim, cihazın tarayıcı üreticisinin iletim hizmetinden geçer. Verileriniz sitenin çalıştığı barındırma sunucusunda tutulur. Yasal zorunluluk dışında başka kimseyle paylaşmayız.', 'WhatsApp düğmesine basarsanız görüşme WhatsApp üzerinden yürür ve WhatsApp’ın kendi koşulları geçerli olur. Proje önizlemeleri başka siteleri açar; o siteler kendi çerezlerini kullanabilir.'] },
      { id: 'sure', h: 'Ne kadar saklıyoruz?', p: ['Talep ve randevu bilgileri, talebiniz ve olası iş ilişkisi sürdüğü sürece saklanır; şu anda kendiliğinden silinmez. Daha erken silinmesini isterseniz bize yazın. Yedek kopyalar sunucuda 14 gün tutulur.'] },
      { id: 'cerezler', h: 'Çerezler', p: ['Reklam, izleme veya analiz çerezi kullanmıyoruz.'], li: [
        'ysn_lang: dil seçerseniz tercihinizi bir yıl hatırlar.',
        'ysn_admin_session ve ysn_own_device: yalnız yönetim paneline giren YSNSOFT kullanıcılarında oluşur.',
      ] },
      { id: 'haklar', h: 'Haklarınız', p: ['KVKK’nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme hakkınız vardır. Avrupa Birliği’ndeyseniz GDPR kapsamında verilerinizin bir kopyasını alma, taşınmasını isteme ve işlemeyi kısıtlama haklarına da sahipsiniz. Yanıtımızdan memnun kalmazsanız Kişisel Verileri Koruma Kurulu’na veya bulunduğunuz ülkenin veri koruma kurumuna başvurabilirsiniz.'] },
      { id: 'iletisim', h: 'Başvuru' , p: ['Haklarınızı kullanmak için bize yazmanız yeterlidir:'] },
    ],
  },
  en: {
    title: 'Privacy Policy',
    description: 'Which personal data ysnsoft.com processes, why and for how long; the AI assistant, cookies and your rights under the GDPR and Turkish KVKK.',
    updated: 'Last updated: 23 December 2026',
    sections: [
      { id: 'sorumlu', h: 'Who is responsible', p: ['YSNSOFT (Pendik, Istanbul, Turkey) is the controller of the personal data collected on this website. You can reach us at the e-mail address and phone number below.'] },
      { id: 'veriler', h: 'What data we collect', li: [
        'Quote form: name, e-mail, project type; optionally phone, company, budget and your message.',
        'Appointment form: name, e-mail, chosen day and time, topic; optionally phone and notes.',
        'AI assistant: the messages you type into the chat.',
        'Technical data: your IP address is used for a short time to prevent abuse of the forms and the assistant. The web server may keep access logs.',
      ] },
      { id: 'amac', h: 'Why we use it', p: ['We use form data to answer your request, prepare a quote and arrange your appointment. The legal basis is taking steps at your request before a contract and, for technical security data, our legitimate interest (GDPR Art. 6(1)(b) and (f); KVKK Art. 5(2)(c) and (f)). We do not use your data for advertising and do not sell it.'] },
      { id: 'asistan', h: 'AI assistant', p: ['The messages you write to the assistant and the latest part of the conversation are sent to an external AI service to generate the reply. We use Zhipu AI (BigModel, open.bigmodel.cn), so your messages may be processed in China, outside Turkey and the European Union. Our website does not store the chats in its own database.', 'Please do not enter personal, confidential or sensitive information such as health or legal case details. You do not have to use the assistant: you can ask the same questions by form, phone or e-mail.'] },
      { id: 'paylasim', h: 'Who can access it', p: ['Only authorised YSNSOFT staff see your form data. When a new request arrives, a notification with the name, the company if given and the topic is sent to the team’s devices; it passes through the delivery service of the device’s browser vendor. Your data is stored on the hosting server that runs this website. We share it with no one else unless the law requires it.', 'If you press the WhatsApp button, the conversation takes place on WhatsApp under WhatsApp’s own terms. Project previews open other websites, which may use their own cookies.'] },
      { id: 'sure', h: 'How long we keep it', p: ['Request and appointment data is kept for as long as your request and a possible business relationship last; at present it is not deleted automatically. Write to us if you want it deleted sooner. Backup copies are kept on the server for 14 days.'] },
      { id: 'cerezler', h: 'Cookies', p: ['We use no advertising, tracking or analytics cookies.'], li: [
        'ysn_lang: remembers your language for one year if you choose one.',
        'ysn_admin_session and ysn_own_device: set only for YSNSOFT users who sign in to the admin panel.',
      ] },
      { id: 'haklar', h: 'Your rights', p: ['Under the GDPR and Article 11 of the Turkish data protection law (KVKK) you can ask whether we process your data, receive a copy, have it corrected or deleted, restrict or object to its processing and, where the GDPR applies, have it transferred. If you are not satisfied with our answer, you can complain to the Turkish Personal Data Protection Board or to the data protection authority of your country.'] },
      { id: 'iletisim', h: 'Contact', p: ['To use your rights, simply write to us:'] },
    ],
  },
  de: {
    title: 'Datenschutzerklärung',
    description: 'Welche personenbezogenen Daten ysnsoft.com verarbeitet, wozu und wie lange; KI-Assistent, Cookies und Ihre Rechte nach DSGVO und KVKK.',
    updated: 'Stand: 23. Dezember 2026',
    sections: [
      { id: 'sorumlu', h: 'Verantwortlicher', p: ['Verantwortlich für die auf dieser Website erhobenen personenbezogenen Daten ist YSNSOFT (Pendik, Istanbul, Türkei). Sie erreichen uns über die unten genannte E-Mail-Adresse und Telefonnummer.'] },
      { id: 'veriler', h: 'Welche Daten wir erheben', li: [
        'Angebotsformular: Name, E-Mail, Projektart; freiwillig Telefon, Firma, Budget und Ihre Nachricht.',
        'Terminformular: Name, E-Mail, gewählter Tag und Uhrzeit, Thema; freiwillig Telefon und Notiz.',
        'KI-Assistent: die Nachrichten, die Sie in den Chat schreiben.',
        'Technische Daten: Ihre IP-Adresse wird kurzzeitig verwendet, um Missbrauch der Formulare und des Assistenten zu verhindern. Der Webserver kann Zugriffsprotokolle führen.',
      ] },
      { id: 'amac', h: 'Wozu wir sie verwenden', p: ['Formulardaten verwenden wir, um Ihre Anfrage zu beantworten, ein Angebot zu erstellen und Ihren Termin zu vereinbaren. Rechtsgrundlage sind vorvertragliche Maßnahmen auf Ihre Anfrage und bei technischen Sicherheitsdaten unser berechtigtes Interesse (Art. 6 Abs. 1 lit. b und f DSGVO; Art. 5 Abs. 2 lit. c und f KVKK). Wir nutzen Ihre Daten nicht für Werbung und verkaufen sie nicht.'] },
      { id: 'asistan', h: 'KI-Assistent', p: ['Ihre Nachrichten an den Assistenten und der letzte Teil des Gesprächs werden zur Erzeugung der Antwort an einen externen KI-Dienst übermittelt. Wir nutzen Zhipu AI (BigModel, open.bigmodel.cn); Ihre Nachrichten können daher in China, außerhalb der Türkei und der Europäischen Union, verarbeitet werden. Unsere Website speichert die Chats nicht in einer eigenen Datenbank.', 'Bitte geben Sie keine persönlichen, vertraulichen oder sensiblen Angaben ein, etwa zu Gesundheit oder Rechtsstreitigkeiten. Sie müssen den Assistenten nicht nutzen: Dieselben Fragen können Sie per Formular, Telefon oder E-Mail stellen.'] },
      { id: 'paylasim', h: 'Wer Zugriff hat', p: ['Ihre Formulardaten sehen nur berechtigte Mitarbeitende von YSNSOFT. Bei einer neuen Anfrage erhalten die Geräte des Teams eine Benachrichtigung mit Name, gegebenenfalls Firma und Thema; sie läuft über den Zustelldienst des jeweiligen Browserherstellers. Gespeichert werden Ihre Daten auf dem Hosting-Server dieser Website. An andere geben wir sie nur weiter, wenn wir gesetzlich dazu verpflichtet sind.', 'Wenn Sie die WhatsApp-Schaltfläche nutzen, läuft das Gespräch über WhatsApp und es gelten dessen Bedingungen. Projektvorschauen öffnen andere Websites, die eigene Cookies verwenden können.'] },
      { id: 'sure', h: 'Wie lange wir sie speichern', p: ['Anfrage- und Termindaten speichern wir, solange Ihre Anfrage und eine mögliche Geschäftsbeziehung bestehen; derzeit werden sie nicht automatisch gelöscht. Wenn Sie eine frühere Löschung wünschen, schreiben Sie uns. Sicherungskopien bleiben 14 Tage auf dem Server.'] },
      { id: 'cerezler', h: 'Cookies', p: ['Wir verwenden keine Werbe-, Tracking- oder Analyse-Cookies.'], li: [
        'ysn_lang: merkt sich ein Jahr lang Ihre Sprache, wenn Sie eine auswählen.',
        'ysn_admin_session und ysn_own_device: nur bei YSNSOFT-Nutzern, die sich im Verwaltungsbereich anmelden.',
      ] },
      { id: 'haklar', h: 'Ihre Rechte', p: ['Sie haben nach der DSGVO und Artikel 11 des türkischen Datenschutzgesetzes (KVKK) das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch sowie, soweit die DSGVO gilt, auf Datenübertragbarkeit. Sind Sie mit unserer Antwort nicht zufrieden, können Sie sich bei der türkischen Datenschutzbehörde oder bei der Aufsichtsbehörde Ihres Landes beschweren.'] },
      { id: 'iletisim', h: 'Kontakt', p: ['Um Ihre Rechte auszuüben, genügt eine Nachricht an uns:'] },
    ],
  },
  ru: {
    title: 'Политика конфиденциальности',
    description: 'Какие персональные данные обрабатывает ysnsoft.com, зачем и как долго; ИИ-ассистент, файлы cookie и ваши права по GDPR и KVKK.',
    updated: 'Последнее обновление: 23 декабря 2026 г.',
    sections: [
      { id: 'sorumlu', h: 'Кто отвечает за данные', p: ['Оператором персональных данных, собираемых на этом сайте, является YSNSOFT (Пендик, Стамбул, Турция). Связаться с нами можно по указанным ниже адресу электронной почты и телефону.'] },
      { id: 'veriler', h: 'Какие данные мы получаем', li: [
        'Форма заявки: имя, e-mail, тип проекта; по желанию телефон, компания, бюджет и сообщение.',
        'Форма записи на встречу: имя, e-mail, выбранные день и время, тема; по желанию телефон и примечание.',
        'ИИ-ассистент: сообщения, которые вы пишете в чате.',
        'Технические данные: ваш IP-адрес кратковременно используется для защиты форм и ассистента от злоупотреблений. Веб-сервер может вести журналы доступа.',
      ] },
      { id: 'amac', h: 'Зачем мы их используем', p: ['Данные форм нужны, чтобы ответить на заявку, подготовить предложение и согласовать встречу. Правовое основание: действия до заключения договора по вашему запросу, а для технических данных безопасности — наш законный интерес (ст. 6(1)(b) и (f) GDPR; ст. 5(2)(c) и (f) KVKK). Мы не используем ваши данные для рекламы и не продаём их.'] },
      { id: 'asistan', h: 'ИИ-ассистент', p: ['Ваши сообщения ассистенту и последняя часть беседы передаются внешнему ИИ-сервису для подготовки ответа. Мы используем Zhipu AI (BigModel, open.bigmodel.cn), поэтому сообщения могут обрабатываться в Китае, за пределами Турции и Европейского союза. Наш сайт не сохраняет чаты в своей базе данных.', 'Не вводите личные, конфиденциальные или чувствительные сведения, например о здоровье или судебных делах. Пользоваться ассистентом не обязательно: те же вопросы можно задать через форму, по телефону или e-mail.'] },
      { id: 'paylasim', h: 'Кто имеет доступ', p: ['Данные форм видят только уполномоченные сотрудники YSNSOFT. При новой заявке на устройства команды приходит уведомление с именем, компанией (если указана) и темой; оно проходит через службу доставки производителя браузера. Данные хранятся на сервере хостинга этого сайта. Другим лицам мы передаём их только по требованию закона.', 'Если вы нажмёте кнопку WhatsApp, общение пойдёт в WhatsApp на его условиях. Предпросмотр проектов открывает другие сайты, которые могут использовать собственные cookie.'] },
      { id: 'sure', h: 'Как долго мы их храним', p: ['Данные заявок и встреч хранятся, пока актуальны ваш запрос и возможные деловые отношения; сейчас они не удаляются автоматически. Если вы хотите удалить их раньше, напишите нам. Резервные копии хранятся на сервере 14 дней.'] },
      { id: 'cerezler', h: 'Файлы cookie', p: ['Мы не используем рекламные, отслеживающие и аналитические cookie.'], li: [
        'ysn_lang: если вы выбрали язык, запоминает его на один год.',
        'ysn_admin_session и ysn_own_device: создаются только у пользователей YSNSOFT, входящих в панель управления.',
      ] },
      { id: 'haklar', h: 'Ваши права', p: ['Согласно GDPR и статье 11 закона Турции о защите персональных данных (KVKK) вы можете узнать, обрабатываем ли мы ваши данные, получить их копию, потребовать исправления или удаления, ограничить обработку или возразить против неё, а там, где действует GDPR, — перенести данные. Если наш ответ вас не устроит, вы можете обратиться в Совет по защите персональных данных Турции или в надзорный орган вашей страны.'] },
      { id: 'iletisim', h: 'Контакты', p: ['Чтобы воспользоваться правами, просто напишите нам:'] },
    ],
  },
  ar: {
    title: 'سياسة الخصوصية',
    description: 'ما البيانات الشخصية التي يعالجها موقع ysnsoft.com ولماذا ولأي مدة، ومساعد الذكاء الاصطناعي وملفات الارتباط وحقوقكم وفق GDPR وKVKK.',
    updated: 'آخر تحديث: 23 ديسمبر 2026',
    sections: [
      { id: 'sorumlu', h: 'الجهة المسؤولة', p: ['‏YSNSOFT (بنديك، إسطنبول، تركيا) هي الجهة المسؤولة عن البيانات الشخصية التي يجمعها هذا الموقع. يمكنكم التواصل معنا عبر البريد الإلكتروني والهاتف أدناه.'] },
      { id: 'veriler', h: 'ما البيانات التي نجمعها؟', li: [
        'نموذج طلب العرض: الاسم والبريد الإلكتروني ونوع المشروع، واختياريًا الهاتف والشركة والميزانية ورسالتكم.',
        'نموذج الموعد: الاسم والبريد الإلكتروني واليوم والوقت والموضوع، واختياريًا الهاتف والملاحظات.',
        'مساعد الذكاء الاصطناعي: الرسائل التي تكتبونها في المحادثة.',
        'البيانات التقنية: يُستخدم عنوان IP لفترة قصيرة لمنع إساءة استخدام النماذج والمساعد. وقد يحتفظ خادم الويب بسجلات الوصول.',
      ] },
      { id: 'amac', h: 'لماذا نستخدمها؟', p: ['نستخدم بيانات النماذج للرد على طلبكم وإعداد عرض السعر وترتيب موعدكم. الأساس القانوني هو اتخاذ خطوات سابقة للتعاقد بناءً على طلبكم، ومصلحتنا المشروعة في ما يخص بيانات الأمان التقنية (المادة 6(1)(b) و(f) من GDPR والمادة 5(2)(c) و(f) من KVKK). لا نستخدم بياناتكم للإعلانات ولا نبيعها.'] },
      { id: 'asistan', h: 'مساعد الذكاء الاصطناعي', p: ['تُرسل رسائلكم إلى المساعد والجزء الأخير من المحادثة إلى خدمة ذكاء اصطناعي خارجية لإعداد الرد. نستخدم خدمة Zhipu AI (BigModel، open.bigmodel.cn)، ولذلك قد تُعالج رسائلكم في الصين، خارج تركيا والاتحاد الأوروبي. لا يحفظ موقعنا المحادثات في قاعدة بياناته.', 'يُرجى عدم إدخال معلومات شخصية أو سرية أو حساسة، مثل المعلومات الصحية أو تفاصيل القضايا. استخدام المساعد ليس إلزاميًا، ويمكنكم طرح الأسئلة نفسها عبر النموذج أو الهاتف أو البريد الإلكتروني.'] },
      { id: 'paylasim', h: 'من يمكنه الوصول إليها؟', p: ['لا يطّلع على بيانات النماذج إلا فريق YSNSOFT المخوّل. عند وصول طلب جديد يُرسل إلى أجهزة الفريق إشعار يتضمن الاسم والشركة إن ذُكرت والموضوع، ويمر عبر خدمة التوصيل التابعة للشركة المطوّرة للمتصفح. تُحفظ البيانات على خادم استضافة هذا الموقع، ولا نشاركها مع غيرنا إلا إذا ألزمنا القانون بذلك.', 'إذا ضغطتم زر واتساب فستجري المحادثة عبر واتساب ووفق شروطه. كما تفتح معاينات المشاريع مواقع أخرى قد تستخدم ملفات ارتباط خاصة بها.'] },
      { id: 'sure', h: 'مدة الاحتفاظ', p: ['نحتفظ ببيانات الطلبات والمواعيد ما دام طلبكم أو علاقة العمل المحتملة قائمة، ولا تُحذف تلقائيًا في الوقت الحالي. إذا رغبتم في حذفها قبل ذلك فراسلونا. تُحفظ النسخ الاحتياطية على الخادم لمدة 14 يومًا.'] },
      { id: 'cerezler', h: 'ملفات الارتباط', p: ['لا نستخدم ملفات ارتباط للإعلانات أو التتبع أو التحليلات.'], li: [
        '‏ysn_lang: يتذكر لغتكم لمدة سنة إذا اخترتم لغة.',
        '‏ysn_admin_session وysn_own_device: لمستخدمي YSNSOFT الذين يسجلون الدخول إلى لوحة الإدارة فقط.',
      ] },
      { id: 'haklar', h: 'حقوقكم', p: ['بموجب GDPR والمادة 11 من قانون حماية البيانات التركي (KVKK) يحق لكم معرفة ما إذا كنا نعالج بياناتكم والحصول على نسخة منها وطلب تصحيحها أو حذفها أو تقييد معالجتها أو الاعتراض عليها، وكذلك نقلها حيث ينطبق GDPR. وإذا لم يرضِكم ردنا يمكنكم تقديم شكوى إلى هيئة حماية البيانات الشخصية التركية أو إلى الجهة المختصة في بلدكم.'] },
      { id: 'iletisim', h: 'التواصل', p: ['لممارسة حقوقكم يكفي أن تراسلونا:'] },
    ],
  },
};

export function privacyMetadata(locale: Locale): Metadata {
  const { title, description } = T[locale];
  const url = localePath(locale, PRIVACY_PATH);
  return {
    title,
    description,
    alternates: { canonical: url, languages: localeAlternates(PRIVACY_PATH) },
    robots: localeRobots(locale),
    openGraph: { title, description, url, siteName: SITE_NAME, locale: OG_LOCALES[locale], type: 'website', images: [OG_IMAGE] },
  };
}

export default function PrivacyPage({ locale }: { locale: Locale }) {
  const t = T[locale];
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <SiteHeader lang={locale} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <Breadcrumbs lang={locale} items={[{ name: chromeText(locale).home, href: localePath(locale, '/') }, { name: t.title }]} />
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">{t.title}</h1>
          <p className="text-sm text-[#6E6E73] mt-3">{t.updated}</p>
        </div>
        {t.sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-24 space-y-3 text-[15px] leading-relaxed text-[#424245]">
            <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">{s.h}</h2>
            {s.p?.map((p) => <p key={p}>{p}</p>)}
            {s.li && <ul className="list-disc ps-5 space-y-1.5">{s.li.map((l) => <li key={l}>{l}</li>)}</ul>}
            {s.id === 'iletisim' && (
              <p>
                <a href={`mailto:${CONTACT.email}`} dir="ltr" className="text-[#0071E3] hover:underline">{CONTACT.email}</a>
                <br />
                <a href={CONTACT.phoneHref} dir="ltr" className="text-[#0071E3] hover:underline">{locale === 'tr' ? CONTACT.phoneDisplay : '+90 532 725 50 98'}</a>
              </p>
            )}
          </section>
        ))}
      </main>
      <SiteFooter lang={locale} />
    </div>
  );
}
