/* Pati Koy: arama sonucu (ana sayfa) ve örnek rezervasyon sayfasının ortak metinleri ve yardımcıları. */
(function () {
  "use strict";
  // Evcil hayvan ücreti: hayvan başına gecelik, otelde ödenir. Bilgi tabanıyla aynı olduğunu bir test denetler.
  var PET_FEE = 400;

  var TEXT = {
    tr: {
      nights: { other: "{n} gece" }, pets: "Evcil hayvan", age: "{n}. çocuğun yaşı", pick: "Seçin", adults: "Yetişkin", children: "Çocuk", ages: "yaş",
      searching: "Müsaitlik sorgulanıyor…", found: "Müsait odalar", total: "{n} toplamı", left: "Müsait: {n}", book: "Rezervasyona geç", askBot: "Asistana sor",
      none: "Bu tarihlerde uygun oda yok.", minStay: "Bu dönemde en az {n} konaklanabiliyor.", tryAlt: "Şu tarihler müsait:", from: "en düşük {p}", noAlt: "Yakın tarihlerde de uygun oda bulamadık. Başka tarih ya da kişi sayısı deneyin veya asistanımıza sorun.",
      petFee: "Evcil hayvan ücreti", petPay: "otelde ödenir", petNote: "Fiyatlara dahil değildir: {p} evcil hayvan ücreti otelde ödenir.",
      errDates: "Tarihleri kontrol edin: en çok 30 gece ve yaklaşık 18 ay sonrası sorgulanabilir.", errRate: "Çok fazla sorgu yapıldı. Lütfen bir dakika sonra tekrar deneyin.", errPms: "Rezervasyon sistemine şu anda ulaşılamıyor. Biraz sonra tekrar deneyin ya da bize yazın.",
      title: "Rezervasyon", h1: "Rezervasyonunuzu tamamlayın", back: "Otel sitesine dön", stay: "Konaklama", checkIn: "Giriş", checkOut: "Çıkış", guests: "Misafirler", choosePlan: "Fiyat seçeneği", chooseRoom: "Odanızı seçin", select: "Seç", otherRoom: "Başka oda seç",
      roomTotal: "Oda toplamı", breakfast: "Kahvaltı dahil", pay: "Ödemeye geç", gone: "Seçtiğiniz oda bu tarihlerde artık müsait değil.", bad: "Bu bağlantıdaki konaklama bilgileri eksik ya da geçersiz.", newSearch: "Yeni arama yap",
      sample: "Bu, kurgusal bir otelin örnek rezervasyon sayfasıdır. Gerçek rezervasyon yapılmaz, ödeme alınmaz.",
      demo: "Örnek akış burada biter. Gerçek kurulumda misafir bu adımda otelin kendi rezervasyon motorunda bilgilerini girip ödemesini yapar. Hiçbir bilgi kaydedilmedi."
    },
    en: {
      nights: { one: "{n} night", other: "{n} nights" }, pets: "Pets", age: "Age of child {n}", pick: "Select", adults: "Adults", children: "Children", ages: "age",
      searching: "Checking availability…", found: "Available rooms", total: "Total for {n}", left: "Available: {n}", book: "Continue to booking", askBot: "Ask the assistant",
      none: "No suitable room for these dates.", minStay: "The minimum stay in this period is {n}.", tryAlt: "These dates are available:", from: "from {p}", noAlt: "We found nothing on nearby dates either. Try other dates or a different party size, or ask our assistant.",
      petFee: "Pet fee", petPay: "paid at the hotel", petNote: "Not included in the prices: a pet fee of {p} is paid at the hotel.",
      errDates: "Please check the dates: up to 30 nights and about 18 months ahead can be searched.", errRate: "Too many searches. Please try again in a minute.", errPms: "The reservation system cannot be reached right now. Please try again shortly or write to us.",
      title: "Booking", h1: "Complete your booking", back: "Back to the hotel site", stay: "Your stay", checkIn: "Check-in", checkOut: "Check-out", guests: "Guests", choosePlan: "Rate", chooseRoom: "Choose your room", select: "Select", otherRoom: "Choose another room",
      roomTotal: "Room total", breakfast: "Breakfast included", pay: "Continue to payment", gone: "The room you chose is no longer available for these dates.", bad: "The stay details in this link are missing or invalid.", newSearch: "Start a new search",
      sample: "This is a sample booking page for a fictional hotel. No real booking is made and no payment is taken.",
      demo: "The sample flow ends here. On a real site, the guest enters their details and pays in the hotel's own booking engine at this step. Nothing was saved."
    },
    de: {
      nights: { one: "{n} Nacht", other: "{n} Nächte" }, pets: "Haustiere", age: "Alter von Kind {n}", pick: "Wählen", adults: "Erwachsene", children: "Kinder", ages: "Alter",
      searching: "Verfügbarkeit wird geprüft…", found: "Verfügbare Zimmer", total: "Gesamt für {n}", left: "Verfügbar: {n}", book: "Weiter zur Buchung", askBot: "Assistenten fragen",
      none: "Für diese Daten ist kein passendes Zimmer frei.", minStay: "Der Mindestaufenthalt in diesem Zeitraum beträgt {n}.", tryAlt: "Diese Termine sind frei:", from: "ab {p}", noAlt: "Auch an benachbarten Terminen ist nichts frei. Versuchen Sie andere Daten oder eine andere Personenzahl oder fragen Sie unseren Assistenten.",
      petFee: "Haustiergebühr", petPay: "zahlbar im Hotel", petNote: "Nicht im Preis enthalten: Die Haustiergebühr von {p} wird im Hotel bezahlt.",
      errDates: "Bitte prüfen Sie die Daten: Suchbar sind bis zu 30 Nächte und etwa 18 Monate im Voraus.", errRate: "Zu viele Anfragen. Bitte versuchen Sie es in einer Minute erneut.", errPms: "Das Reservierungssystem ist derzeit nicht erreichbar. Bitte versuchen Sie es gleich noch einmal oder schreiben Sie uns.",
      title: "Buchung", h1: "Buchung abschließen", back: "Zurück zur Hotelseite", stay: "Ihr Aufenthalt", checkIn: "Anreise", checkOut: "Abreise", guests: "Gäste", choosePlan: "Tarif", chooseRoom: "Zimmer wählen", select: "Wählen", otherRoom: "Anderes Zimmer wählen",
      roomTotal: "Zimmer gesamt", breakfast: "Frühstück inklusive", pay: "Weiter zur Zahlung", gone: "Das gewählte Zimmer ist für diese Daten nicht mehr verfügbar.", bad: "Die Angaben zum Aufenthalt in diesem Link fehlen oder sind ungültig.", newSearch: "Neue Suche",
      sample: "Dies ist eine Beispiel-Buchungsseite eines fiktiven Hotels. Es wird nichts gebucht und keine Zahlung eingezogen.",
      demo: "Hier endet der Beispielablauf. Auf einer echten Website gibt der Gast in diesem Schritt seine Daten in der Buchungsmaschine des Hotels ein und bezahlt dort. Es wurde nichts gespeichert."
    },
    ru: {
      nights: { one: "{n} ночь", few: "{n} ночи", many: "{n} ночей", other: "{n} ночи" }, pets: "Питомцы", age: "Возраст ребёнка {n}", pick: "Выберите", adults: "Взрослые", children: "Дети", ages: "возраст",
      searching: "Проверяем наличие…", found: "Свободные номера", total: "Итого за {n}", left: "Свободно: {n}", book: "Перейти к бронированию", askBot: "Спросить ассистента",
      none: "На эти даты подходящих номеров нет.", minStay: "Минимальный срок проживания в этот период: {n}.", tryAlt: "Есть места на другие даты:", from: "от {p}", noAlt: "На соседние даты мест тоже нет. Попробуйте другие даты или число гостей либо спросите ассистента.",
      petFee: "Плата за питомцев", petPay: "оплачивается в отеле", petNote: "Не входит в стоимость: плата за питомцев {p} вносится в отеле.",
      errDates: "Проверьте даты: поиск возможен максимум на 30 ночей и примерно на 18 месяцев вперёд.", errRate: "Слишком много запросов. Повторите через минуту.", errPms: "Система бронирования сейчас недоступна. Попробуйте чуть позже или напишите нам.",
      title: "Бронирование", h1: "Завершите бронирование", back: "Вернуться на сайт отеля", stay: "Проживание", checkIn: "Заезд", checkOut: "Выезд", guests: "Гости", choosePlan: "Тариф", chooseRoom: "Выберите номер", select: "Выбрать", otherRoom: "Выбрать другой номер",
      roomTotal: "Стоимость номера", breakfast: "Завтрак включён", pay: "Перейти к оплате", gone: "Выбранный номер на эти даты уже недоступен.", bad: "В ссылке не хватает данных о проживании или они неверны.", newSearch: "Новый поиск",
      sample: "Это демонстрационная страница бронирования вымышленного отеля. Бронь не создаётся, оплата не взимается.",
      demo: "Демонстрация заканчивается здесь. На реальном сайте гость на этом шаге вводит данные и оплачивает проживание в системе бронирования отеля. Ничего не сохранено."
    },
    ar: {
      nights: { one: "ليلة واحدة", two: "ليلتان", few: "{n} ليالٍ", other: "{n} ليلة" }, pets: "الحيوانات الأليفة", age: "عمر الطفل {n}", pick: "اختر", adults: "البالغون", children: "الأطفال", ages: "العمر",
      searching: "جارٍ التحقق من التوفر…", found: "الغرف المتاحة", total: "الإجمالي: {n}", left: "المتاح: {n}", book: "متابعة الحجز", askBot: "اسأل المساعد",
      none: "لا توجد غرفة مناسبة في هذه التواريخ.", minStay: "الحد الأدنى للإقامة في هذه الفترة: {n}.", tryAlt: "التواريخ التالية متاحة:", from: "ابتداءً من {p}", noAlt: "لم نجد غرفًا في التواريخ القريبة أيضًا. جرّبوا تواريخ أخرى أو عدد ضيوف مختلفًا، أو اسألوا مساعدنا.",
      petFee: "رسوم الحيوانات الأليفة", petPay: "تُدفع في الفندق", petNote: "غير مشمول في الأسعار: رسوم الحيوانات الأليفة {p} تُدفع في الفندق.",
      errDates: "يُرجى مراجعة التواريخ: يمكن البحث حتى 30 ليلة وقبل نحو 18 شهرًا.", errRate: "عمليات بحث كثيرة. يُرجى المحاولة بعد دقيقة.", errPms: "تعذّر الوصول إلى نظام الحجز حاليًا. حاولوا بعد قليل أو راسلونا.",
      title: "الحجز", h1: "أكملوا حجزكم", back: "العودة إلى موقع الفندق", stay: "الإقامة", checkIn: "الوصول", checkOut: "المغادرة", guests: "الضيوف", choosePlan: "خيار السعر", chooseRoom: "اختاروا غرفتكم", select: "اختيار", otherRoom: "اختيار غرفة أخرى",
      roomTotal: "إجمالي الغرفة", breakfast: "الفطور مشمول", pay: "متابعة إلى الدفع", gone: "الغرفة التي اخترتموها لم تعد متاحة في هذه التواريخ.", bad: "بيانات الإقامة في هذا الرابط ناقصة أو غير صالحة.", newSearch: "بحث جديد",
      sample: "هذه صفحة حجز تجريبية لفندق خيالي. لا يتم أي حجز فعلي ولا تُحصَّل أي مدفوعات.",
      demo: "ينتهي العرض التجريبي هنا. في الموقع الفعلي يُدخل الضيف بياناته ويدفع في نظام الحجز الخاص بالفندق في هذه الخطوة. لم يُحفظ أي شيء."
    }
  };

  function fill(s, map) { return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }

  window.PatiStay = {
    PET_FEE: PET_FEE,
    TEXT: TEXT,
    fill: fill,
    create: function (lang) {
      var x = TEXT[lang];
      // Arapçada da Latin rakamları kullanılır; sayfanın geri kalanıyla aynı.
      var locale = lang === "ar" ? "ar-u-nu-latn" : lang;
      return {
        x: x,
        nights: function (n) { return fill(x.nights[new Intl.PluralRules(lang).select(n)] || x.nights.other, { n: n }); },
        money: function (n, currency) { return new Intl.NumberFormat(locale, { style: "currency", currency: currency, maximumFractionDigits: 0 }).format(n); },
        date: function (iso) { return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", weekday: "short", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z")); },
        petFee: function (pets, nights) { return pets * nights * PET_FEE; },
        /** Sonuç: {ok:true,data} ya da {ok:false,message}. Hiçbir zaman reddetmez. */
        search: function (q) {
          return fetch("/api/availability", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hotelId: "pati-koy", checkIn: q.checkIn, checkOut: q.checkOut, adults: q.adults, childAges: q.childAges, language: lang }) })
            .then(function (res) {
              if (res.ok) return res.json().then(function (data) { return { ok: true, data: data }; });
              return { ok: false, status: res.status, message: res.status === 400 ? x.errDates : res.status === 429 ? x.errRate : x.errPms };
            })
            .catch(function () { return { ok: false, status: 0, message: x.errPms }; });
        },
        /** Rezervasyon linki. Sayfa bu sunucudaysa göreli adres kullanılır ki yerelde de çalışsın. */
        bookingHref: function (url, pets) {
          var u = new URL(url);
          u.searchParams.set("utm_source", "site-arama");
          if (u.pathname !== "/rezervasyon") return u.toString();
          if (pets) u.searchParams.set("pets", pets);
          return u.pathname + u.search;
        }
      };
    }
  };
})();
