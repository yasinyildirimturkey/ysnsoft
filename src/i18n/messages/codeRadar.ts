import type { Locale } from '@/i18n/config';

const tr = {
  eyebrow: 'Mühendisler İçin Kod Radarı',
  titleA: 'Temiz, tip güvenli ve',
  titleB: 'okunabilir örnek kod kesitleri.',
  lead: 'Aşağıdakiler, ürünlerimizde kullandığımız yaklaşımı gösteren sadeleştirilmiş örnek kod kesitleridir; canlı sistemlerin kaynak kodu değildir.',
  // SNIPPETS dizisiyle aynı sırada
  snippetTitles: [
    'Next.js 16 Route Handler',
    'Node.js UYAP Robot Worker',
    'Three.js 3D Harita Stüdyosu',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Kodu Kopyala',
  copied: 'Kopyalandı',
  language: 'Dil: {lang}',
  footerNote: 'Sadeleştirilmiş örnek kod',
};

export type Messages = typeof tr;

const en: Messages = {
  eyebrow: 'Code Radar for Engineers',
  titleA: 'Clean, type-safe source code',
  titleB: 'in simplified examples.',
  lead: 'The snippets below are simplified examples that illustrate the approach we use in our products; they are not the source code of the live systems.',
  snippetTitles: [
    'Next.js 16 Route Handler',
    'Node.js UYAP Robot Worker',
    'Three.js 3D Map Studio',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Copy code',
  copied: 'Copied',
  language: 'Language: {lang}',
  footerNote: 'Simplified sample code',
};

const de: Messages = {
  eyebrow: 'Code-Radar für Entwickler',
  titleA: 'Sauberer, typsicherer Quellcode,',
  titleB: 'gezeigt an vereinfachten Beispielen.',
  lead: 'Die folgenden Ausschnitte sind vereinfachte Beispiele, die den Ansatz in unseren Produkten veranschaulichen; sie sind nicht der Quellcode der Live-Systeme.',
  snippetTitles: [
    'Next.js 16 Route Handler',
    'Node.js UYAP Robot Worker',
    'Three.js 3D-Kartenstudio',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Code kopieren',
  copied: 'Kopiert',
  language: 'Sprache: {lang}',
  footerNote: 'Vereinfachter Beispielcode',
};

const ru: Messages = {
  eyebrow: 'Код-радар для инженеров',
  titleA: 'Чистый, типобезопасный исходный код,',
  titleB: 'показанный на упрощённых примерах.',
  lead: 'Ниже приведены упрощённые примеры, которые иллюстрируют подход, применяемый в наших продуктах; это не исходный код работающих систем.',
  snippetTitles: [
    'Next.js 16 Route Handler',
    'Node.js UYAP Robot Worker',
    '3D-студия карт на Three.js',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'Скопировать код',
  copied: 'Скопировано',
  language: 'Язык: {lang}',
  footerNote: 'Упрощённый пример кода',
};

const ar: Messages = {
  eyebrow: 'رادار الشيفرة للمهندسين',
  titleA: 'شيفرة مصدرية نظيفة وآمنة الأنواع',
  titleB: 'في أمثلة مبسّطة.',
  lead: 'المقاطع أدناه أمثلة مبسّطة توضّح النهج الذي نتبعه في منتجاتنا، وليست الشيفرة المصدرية للأنظمة العاملة.',
  snippetTitles: [
    'Next.js 16 Route Handler',
    'Node.js UYAP Robot Worker',
    'استوديو الخرائط ثلاثي الأبعاد بـ Three.js',
    'Multi-Tenant Socket Gateway',
  ],
  copy: 'نسخ الشيفرة',
  copied: 'تم النسخ',
  language: 'اللغة: {lang}',
  footerNote: 'مثال مبسّط للشيفرة',
};

export const codeRadar: Record<Locale, Messages> = { tr, en, de, ru, ar };
