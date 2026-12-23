/** Kural tabanlı asistanın sabit cümleleri. Her dilde aynı anahtarlar bulunur (bir test denetler). */
export interface RuleTexts {
  greeting: string;
  thanks: string;
  askDates: string;
  askCheckout: string;
  askAdults: string;
  askAges: string;
  badDates: string;
  found: string;
  total: string;
  perNight: string;
  seeCards: string;
  none: string;
  minStay: string;
  alternatives: string;
  from: string;
  noAlternatives: string;
  down: string;
  link: string;
  handoff: string;
  handoffAway: string;
  unknown: string;
  topicsAre: string;
  card: string;
  prices: string;
  human: string;
  people: string[];
  stay: string;
}

export const RULE_TEXTS: Record<string, RuleTexts> = {
  tr: {
    greeting: "Merhaba! Aşağıdaki konulardan birini seçebilir ya da tarihlerinizi yazıp fiyat sorabilirsiniz.",
    thanks: "Rica ederim! Başka bir konuda yardımcı olabilirsem yazmanız yeterli.",
    askDates: "Fiyat ve müsaitlik için giriş ve çıkış tarihlerinizi yazar mısınız? (Örneğin: 15–18 Mart)",
    askCheckout: "Kaç gece kalacaksınız ya da çıkış tarihiniz nedir?",
    askAdults: "Kaç yetişkin kalacak?",
    askAges: "Çocukların yaşları kaç? (Fiyat yaşa göre değişir.)",
    badDates: "Bu tarihlerle sorgu yapamıyorum. Giriş bugünden önce olamaz; en çok 30 gece ve yaklaşık 18 ay sonrası sorgulanabilir.",
    found: "{dates} için {n} oda tipi müsait. En düşük fiyat {price} ({room}, {plan}).",
    total: "Fiyatlar konaklamanın toplamıdır.",
    perNight: "Fiyatlar geceliktir.",
    seeCards: "Ayrıntıları ve diğer seçenekleri aşağıda görebilirsiniz.",
    none: "{dates} için uygun oda bulunmuyor.",
    minStay: "Bu dönemde en az {n} gece konaklanabiliyor.",
    alternatives: "Şu tarihler müsait:",
    from: "en düşük {price}",
    noAlternatives: "Yakın tarihlerde de uygun oda bulamadım. Başka tarih ya da kişi sayısı deneyebilirsiniz.",
    down: "Rezervasyon sistemine şu anda ulaşamıyorum, bu yüzden fiyat ya da müsaitlik söyleyemem. Biraz sonra tekrar deneyebilir ya da otel ekibimize yazabilirsiniz.",
    link: "Rezervasyonunuzu ve ödemenizi bu sayfadan tamamlayabilirsiniz:",
    handoff: "Elbette. İletişim bilgilerinizi onayladığınızda talebinizi otel ekibimize ileteceğim.",
    handoffAway: "Ekibimiz şu anda mesai dışında; mesai başladığında size dönecekler.",
    unknown: "Bu konuda bilgim yok. İsterseniz sorunuzu otel ekibimize iletebilirim; bunun için “yetkili” yazmanız yeterli.",
    topicsAre: "Yardımcı olabileceğim konular:",
    card: "Güvenliğiniz için lütfen sohbette kart bilgisi paylaşmayın. Ödeme yalnızca rezervasyon sayfasında yapılır.",
    prices: "Müsaitlik ve fiyat",
    human: "Bir yetkiliyle görüşmek istiyorum",
    people: ["1 yetişkin", "2 yetişkin", "3 yetişkin"],
    stay: "{in} – {out}, {a} yetişkin",
  },
  en: {
    greeting: "Hello! Pick one of the topics below, or send me your dates to get prices.",
    thanks: "You're welcome! Just write if there is anything else I can help with.",
    askDates: "What are your check-in and check-out dates? (For example: 15–18 March)",
    askCheckout: "How many nights will you stay, or what is your check-out date?",
    askAdults: "How many adults will be staying?",
    askAges: "How old are the children? (The price depends on their age.)",
    badDates: "I can't search those dates. Check-in can't be in the past, and I can search up to 30 nights and about 18 months ahead.",
    found: "{n} room type(s) available for {dates}. The lowest price is {price} ({room}, {plan}).",
    total: "Prices are for the whole stay.",
    perNight: "Prices are per night.",
    seeCards: "Details and other options are below.",
    none: "There is no suitable room for {dates}.",
    minStay: "The minimum stay in this period is {n} nights.",
    alternatives: "These dates are available:",
    from: "from {price}",
    noAlternatives: "I found nothing on nearby dates either. You could try other dates or a different number of guests.",
    down: "I can't reach the reservation system right now, so I can't give you prices or availability. Please try again shortly or write to our hotel team.",
    link: "You can complete your booking and payment on this page:",
    handoff: "Of course. Once you confirm your contact details, I will pass your request to our hotel team.",
    handoffAway: "Our team is currently off duty and will get back to you when they return.",
    unknown: "I don't have that information. I can pass your question to our hotel team if you like; just type “human”.",
    topicsAre: "Topics I can help with:",
    card: "For your security, please don't share card details in this chat. Payment is made only on the booking page.",
    prices: "Availability and prices",
    human: "I would like to speak to a human",
    people: ["1 adult", "2 adults", "3 adults"],
    stay: "{in} – {out}, {a} adults",
  },
  de: {
    greeting: "Hallo! Wählen Sie eines der Themen unten oder nennen Sie mir Ihre Reisedaten für Preise.",
    thanks: "Gern geschehen! Schreiben Sie einfach, wenn ich noch helfen kann.",
    askDates: "Wann möchten Sie an- und abreisen? (Zum Beispiel: 15.–18. März)",
    askCheckout: "Wie viele Nächte bleiben Sie, oder wann reisen Sie ab?",
    askAdults: "Wie viele Erwachsene reisen an?",
    askAges: "Wie alt sind die Kinder? (Der Preis hängt vom Alter ab.)",
    badDates: "Für diese Daten kann ich nicht suchen. Die Anreise darf nicht in der Vergangenheit liegen; möglich sind bis zu 30 Nächte und etwa 18 Monate im Voraus.",
    found: "Für {dates} sind {n} Zimmertypen frei. Der günstigste Preis ist {price} ({room}, {plan}).",
    total: "Die Preise gelten für den gesamten Aufenthalt.",
    perNight: "Die Preise gelten pro Nacht.",
    seeCards: "Details und weitere Optionen sehen Sie unten.",
    none: "Für {dates} ist kein passendes Zimmer frei.",
    minStay: "Der Mindestaufenthalt in diesem Zeitraum beträgt {n} Nächte.",
    alternatives: "Diese Termine sind frei:",
    from: "ab {price}",
    noAlternatives: "Auch an benachbarten Terminen ist nichts frei. Versuchen Sie andere Daten oder eine andere Personenzahl.",
    down: "Ich erreiche das Reservierungssystem gerade nicht und kann daher keine Preise oder Verfügbarkeit nennen. Bitte versuchen Sie es gleich noch einmal oder schreiben Sie unserem Hotelteam.",
    link: "Buchung und Zahlung schließen Sie auf dieser Seite ab:",
    handoff: "Gern. Sobald Sie Ihre Kontaktdaten bestätigen, leite ich Ihre Anfrage an unser Hotelteam weiter.",
    handoffAway: "Unser Team ist gerade nicht im Dienst und meldet sich, sobald es zurück ist.",
    unknown: "Dazu habe ich keine Information. Gern leite ich Ihre Frage an unser Hotelteam weiter; schreiben Sie dafür einfach „Mitarbeiter“.",
    topicsAre: "Bei diesen Themen kann ich helfen:",
    card: "Bitte teilen Sie zu Ihrer Sicherheit keine Kartendaten im Chat. Bezahlt wird nur auf der Buchungsseite.",
    prices: "Verfügbarkeit und Preise",
    human: "Ich möchte mit einem Mitarbeiter sprechen",
    people: ["1 Erwachsener", "2 Erwachsene", "3 Erwachsene"],
    stay: "{in} – {out}, {a} Erwachsene",
  },
  ru: {
    greeting: "Здравствуйте! Выберите тему ниже или напишите даты, чтобы узнать цены.",
    thanks: "Пожалуйста! Напишите, если понадобится что-то ещё.",
    askDates: "Напишите, пожалуйста, даты заезда и выезда. (Например: 15–18 марта)",
    askCheckout: "Сколько ночей вы планируете или какая дата выезда?",
    askAdults: "Сколько будет взрослых?",
    askAges: "Сколько лет детям? (Цена зависит от возраста.)",
    badDates: "По этим датам поиск невозможен. Заезд не может быть в прошлом; доступно до 30 ночей и примерно на 18 месяцев вперёд.",
    found: "На {dates} свободных типов номеров: {n}. Самая низкая цена {price} ({room}, {plan}).",
    total: "Цены указаны за всё проживание.",
    perNight: "Цены указаны за ночь.",
    seeCards: "Подробности и другие варианты ниже.",
    none: "На {dates} подходящих номеров нет.",
    minStay: "Минимальный срок проживания в этот период, ночей: {n}.",
    alternatives: "Есть места на другие даты:",
    from: "от {price}",
    noAlternatives: "На соседние даты мест тоже нет. Попробуйте другие даты или число гостей.",
    down: "Система бронирования сейчас недоступна, поэтому я не могу назвать цены и наличие. Попробуйте чуть позже или напишите нашей команде.",
    link: "Завершить бронирование и оплату можно на этой странице:",
    handoff: "Конечно. Как только вы подтвердите контактные данные, я передам запрос команде отеля.",
    handoffAway: "Сейчас нерабочее время; команда ответит, когда вернётся.",
    unknown: "У меня нет этой информации. Могу передать вопрос команде отеля — просто напишите «оператор».",
    topicsAre: "Темы, с которыми я могу помочь:",
    card: "Ради вашей безопасности не отправляйте данные карты в чат. Оплата производится только на странице бронирования.",
    prices: "Наличие и цены",
    human: "Хочу поговорить с сотрудником",
    people: ["1 взрослый", "2 взрослых", "3 взрослых"],
    stay: "{in} – {out}, взрослых: {a}",
  },
  ar: {
    greeting: "مرحبًا! اختاروا أحد المواضيع أدناه أو اكتبوا تواريخ إقامتكم لمعرفة الأسعار.",
    thanks: "على الرحب والسعة! اكتبوا لنا إن احتجتم إلى أي شيء آخر.",
    askDates: "ما تاريخ الوصول وتاريخ المغادرة؟ (مثال: 15–18 مارس)",
    askCheckout: "كم ليلة ستقيمون، أو ما تاريخ المغادرة؟",
    askAdults: "كم عدد البالغين؟",
    askAges: "كم أعمار الأطفال؟ (يختلف السعر حسب العمر.)",
    badDates: "لا يمكنني البحث في هذه التواريخ. لا يمكن أن يكون الوصول في الماضي، ويمكن البحث حتى 30 ليلة وقبل نحو 18 شهرًا.",
    found: "أنواع الغرف المتاحة في {dates}: {n}. أقل سعر {price} ({room}، {plan}).",
    total: "الأسعار لكامل مدة الإقامة.",
    perNight: "الأسعار لليلة الواحدة.",
    seeCards: "التفاصيل والخيارات الأخرى أدناه.",
    none: "لا توجد غرفة مناسبة في {dates}.",
    minStay: "الحد الأدنى لعدد الليالي في هذه الفترة: {n}.",
    alternatives: "التواريخ التالية متاحة:",
    from: "ابتداءً من {price}",
    noAlternatives: "لم أجد غرفًا في التواريخ القريبة أيضًا. جرّبوا تواريخ أخرى أو عدد ضيوف مختلفًا.",
    down: "لا أستطيع الوصول إلى نظام الحجز الآن، لذا لا يمكنني ذكر الأسعار أو التوفر. حاولوا بعد قليل أو راسلوا فريق الفندق.",
    link: "يمكنكم إتمام الحجز والدفع في هذه الصفحة:",
    handoff: "بالتأكيد. بعد تأكيد بيانات الاتصال سأحوّل طلبكم إلى فريق الفندق.",
    handoffAway: "فريقنا خارج أوقات العمل حاليًا وسيتواصل معكم عند عودته.",
    unknown: "ليست لدي هذه المعلومة. يمكنني تحويل سؤالكم إلى فريق الفندق؛ يكفي أن تكتبوا «موظف».",
    topicsAre: "يمكنني المساعدة في المواضيع التالية:",
    card: "حفاظًا على أمانكم، يُرجى عدم مشاركة بيانات البطاقة في المحادثة. يتم الدفع فقط في صفحة الحجز.",
    prices: "التوفر والأسعار",
    human: "أرغب في التحدث مع موظف",
    people: ["عدد البالغين: 1", "عدد البالغين: 2", "عدد البالغين: 3"],
    stay: "{in} – {out}، عدد البالغين: {a}",
  },
};
