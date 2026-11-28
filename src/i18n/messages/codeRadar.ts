import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Mühendisler İçin Kod Radarı',
  titleA: 'Temiz, tip güvenli ve',
  titleB: 'üretimde çalışan kaynak kodlar.',
  lead: 'Sadece tasarım değil, arka planda en güncel yazılım standartlarına sadık kalan modüler ve test edilmiş bir mühendislik mimarisi sunuyoruz.',
  // SNIPPETS dizisiyle aynı sırada
  snippetTitles: [
    'Next.js 16 Edge Cache',
    'Python UYAP Robot Worker',
    'Three.js 3D Harita Stüdyosu',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Kodu Kopyala',
  copied: 'Kopyalandı',
  language: 'Dil: {lang}',
  footerNote: 'Zero-Downtime Deployment Ready',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Code Radar for Engineers',
  titleA: 'Clean, type-safe source code',
  titleB: 'that runs in production.',
  lead: 'It is not only about design: behind the scenes we deliver a modular, tested engineering architecture that stays true to the latest software standards.',
  snippetTitles: [
    'Next.js 16 Edge Cache',
    'Python UYAP Robot Worker',
    'Three.js 3D Map Studio',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Copy code',
  copied: 'Copied',
  language: 'Language: {lang}',
  footerNote: 'Zero-Downtime Deployment Ready',
};

const de: Messages = {
  eyebrow: 'Code-Radar für Entwickler',
  titleA: 'Sauberer, typsicherer Quellcode,',
  titleB: 'der in Produktion läuft.',
  lead: 'Es geht nicht nur um Design: Im Hintergrund liefern wir eine modulare, getestete Engineering-Architektur, die den aktuellsten Softwarestandards treu bleibt.',
  snippetTitles: [
    'Next.js 16 Edge Cache',
    'Python UYAP Robot Worker',
    'Three.js 3D-Kartenstudio',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Code kopieren',
  copied: 'Kopiert',
  language: 'Sprache: {lang}',
  footerNote: 'Bereit für Zero-Downtime-Deployment',
};

const ru: Messages = {
  eyebrow: 'Код-радар для инженеров',
  titleA: 'Чистый, типобезопасный исходный код,',
  titleB: 'который работает в продакшене.',
  lead: 'Мы предлагаем не только дизайн: за ним стоит модульная, протестированная инженерная архитектура, соответствующая самым актуальным стандартам разработки.',
  snippetTitles: [
    'Next.js 16 Edge Cache',
    'Python UYAP Robot Worker',
    '3D-студия карт на Three.js',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Скопировать код',
  copied: 'Скопировано',
  language: 'Язык: {lang}',
  footerNote: 'Готово к развёртыванию без простоев',
};

const ar: Messages = {
  eyebrow: 'رادار الشيفرة للمهندسين',
  titleA: 'شيفرة مصدرية نظيفة وآمنة الأنواع',
  titleB: 'تعمل في بيئة الإنتاج.',
  lead: 'لا نقدّم التصميم فحسب، بل نقدّم في الخلفية بنية هندسية معيارية ومختبَرة تلتزم بأحدث معايير تطوير البرمجيات.',
  snippetTitles: [
    'Next.js 16 Edge Cache',
    'Python UYAP Robot Worker',
    'استوديو الخرائط ثلاثي الأبعاد بـ Three.js',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'نسخ الشيفرة',
  copied: 'تم النسخ',
  language: 'اللغة: {lang}',
  footerNote: 'جاهز للنشر دون توقف',
};

export const codeRadar: Record<Locale, Messages> = { tr, en, de, ru, ar };
