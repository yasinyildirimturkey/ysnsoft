import type { Locale } from '@/i18n/config';

const tr = {
  toTopLabel: 'Sayfa başına dön',
  toTop: 'Yukarı çık',
  whatsappLabel: 'WhatsApp üzerinden destek alın (yeni sekmede açılır)',
  whatsapp: 'WhatsApp destek',
};

export type Messages = typeof tr;

const en: Messages = {
  toTopLabel: 'Back to top',
  toTop: 'Back to top',
  whatsappLabel: 'Get support on WhatsApp (opens in a new tab)',
  whatsapp: 'WhatsApp support',
};

const de: Messages = {
  toTopLabel: 'Zurück zum Seitenanfang',
  toTop: 'Nach oben',
  whatsappLabel: 'Support über WhatsApp erhalten (öffnet in neuem Tab)',
  whatsapp: 'WhatsApp-Support',
};

const ru: Messages = {
  toTopLabel: 'Вернуться в начало страницы',
  toTop: 'Наверх',
  whatsappLabel: 'Получить поддержку в WhatsApp (откроется в новой вкладке)',
  whatsapp: 'Поддержка в WhatsApp',
};

const ar: Messages = {
  toTopLabel: 'العودة إلى أعلى الصفحة',
  toTop: 'إلى الأعلى',
  whatsappLabel: 'احصلوا على الدعم عبر واتساب (يفتح في علامة تبويب جديدة)',
  whatsapp: 'الدعم عبر واتساب',
};

export const floatingActions: Record<Locale, Messages> = { tr, en, de, ru, ar };
