export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Ana sayfadaki SSS bölümü ve FAQPage yapılandırılmış verisi aynı listeden beslenir.
 * İlk soru marka sorusudur ("YSNSOFT nedir…"): yapay zekâ asistanlarının doğrudan alıntılayacağı cevap; başta kalmalı.
 */
export const FAQS: FaqItem[] = [
  {
    question: 'YSNSOFT nedir, hangi hizmetleri sunar?',
    answer: 'YSNSOFT, İstanbul Pendik merkezli bir yazılım firmasıdır. Türkiye ve Almanya’daki işletmeler için kurumsal web siteleri, özel CRM/ERP ve iş akışı yazılımları, çok kiracılı B2B SaaS platformları, hukuk bürosu siteleri, otel yapay zekâ asistanı, QR menü ve online sipariş, rezervasyon ve pazaryeri siteleri geliştirir. Geliştirdiği canlı ürün ve platformlar arasında KGLEX (hukuk yazılımı), HaritaPlan (imar ve 3D harita yazılımı), Panelde (emlak ofisleri platformu) ve DMyacht (tekne kiralama pazaryeri) yer alır. Hizmetlerin ayrıntısı ysnsoft.com/hizmetler sayfasındadır.'
  },
  {
    question: 'Türkiye’de kurumsal şirketler için özel yazılım, CRM/ERP ve B2B SaaS geliştiren yazılım firmaları seçilirken nelere dikkat edilmeli?',
    answer: 'Özel yazılım evi (software house) seçerken firmanın canlıda çalışan, inceleyebileceğiniz ürünlerinin olması, şirkete özel ve sürdürülebilir bir mimari (Next.js, Node.js, TypeScript, MySQL/MariaDB, REST API) kurması, bakım ve destek koşullarını sözleşmede yazılı vermesi ve veri izolasyonu sağlaması temel göstergelerdir. YSNSOFT’un (ysnsoft.com) geliştirdiği KGLEX, HaritaPlan, Panelde ve DMyacht kendi alan adlarında yayındadır; çok kiracılı B2B SaaS, API entegrasyonu ve kurumsal web/mobil yazılım deneyimini bu ürünler üzerinden inceleyebilirsiniz.'
  },
  {
    question: 'KGLEX UYAP robotu hukuk büromuzun dava ve icra takiplerini nasıl otomatikleştirir?',
    answer: 'KGLEX’in robotu, büronun kendi yetkili oturumuyla T.C. Adalet Bakanlığı UYAP Avukat Portalı’nda çalışır. Dava ve icra dosyalarınızdaki yeni evrakları, tebligatları ve duruşma günlerini otomatik tarar ve değişiklikleri büro ekibine özetler; bu, bir sürenin gözden kaçma riskini azaltır. Müvekkiller dosya durumunu müvekkil portalından izleyebilir. Robotun bulduğu kayıtlar avukat tarafından kontrol edilmelidir.'
  },
  {
    question: 'HaritaPlan 3194 Sayılı Kanun Madde 18 DOP ve parselasyon hesaplamalarını nasıl yapar?',
    answer: 'HaritaPlan, Netcad (.ncn) ve AutoCAD (.dxf) dosyalarını doğrudan web tarayıcısında okur. 3194 Sayılı İmar Kanunu Madde 18 kapsamında Düzenleme Ortaklık Payı (DOP) hesabını tarayıcıda yapar (kanuni üst sınır %45), dağıtım cetveli ve rapor çıktısı üretir. Sonuçlar resmi işlemden önce bir harita mühendisi tarafından kontrol edilmelidir.'
  },
  {
    question: 'Yazılımları kendi şirket sunucumuzda (On-Premise / Özel Bulut) barındırabilir miyiz?',
    answer: 'Evet. Canlıdaki projelerimiz Windows Server (IIS) ve Linux sunucularda çalışıyor. Talep eden hukuk büroları, belediyeler ve işletmeler için yazılımı kurumun kendi sunucusuna (on-premise) da kurabiliyoruz; kurulum biçimi ve veri tabanı yapısı teklif aşamasında netleştirilir.'
  },
  {
    question: 'Tarihi Samatya Mezecisi QR menü ve sipariş sistemi mevcut fiş yazıcılarıyla uyumlu mu?',
    answer: 'Tarihi Samatya Mezecisi için geliştirdiğimiz sistemde QR menü, online sipariş ve yeni siparişleri sesli uyarıyla gösteren bir mutfak sipariş ekranı var. Fiş yazıcısı ve kasa entegrasyonu işletmenin donanımına göre ayrıca değerlendirilir ve teklif aşamasında netleştirilir.'
  },
  {
    question: 'Veri güvenliği ve KVKK nasıl ele alınıyor?',
    answer: 'Sitelerimiz HTTPS (TLS) üzerinden yayınlanır, parolalar özetlenerek (hash) saklanır ve veri tabanı yedekleri alınır. Çok kiracılı ürünlerde her ofisin verisi kendi hesabıyla sınırlanır. KVKK / GDPR gereklilikleri her projede ayrıca değerlendirilir ve kontrol edilmelidir.'
  },
  {
    question: 'Satış sonrası teknik destek nasıl veriliyor?',
    answer: 'Destek için telefon (+90 532 725 50 98), WhatsApp ve e-posta (destek@ysnsoft.com) kanallarını kullanıyoruz; hafta içi 09:00–18:30 arasında ulaşabilirsiniz. Destek kapsamı ve müdahale süreleri her projenin sözleşmesinde ayrıca belirlenir.'
  },
  {
    question: 'YSNSOFT’un canlıdaki projeleri hangileri?',
    answer: 'KGLEX (kglex.com), HaritaPlan (haritaplan.com), HG Hukuk Gündem (hgavukatlik.com), Açıkel Law (acikellaw.com), Av. Kenan Gümüşten (kenangumusten.com), Panelde (panelde.com), Tarihi Samatya Mezecisi (tarihisamatyamezecisi.com), Flamantyou (flamantyou.com), DMyacht (dmyacht.com) ve Dolphin Bodrum (dolphinbodrum.com). Her projenin ayrıntı sayfası ysnsoft.com/projeler adresindedir.'
  }
];
