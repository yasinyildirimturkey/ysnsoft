import type { Locale } from '@/i18n/config';
import { getFaqs, getProducts } from '@/data/localized';
import { hero } from '@/i18n/messages/hero';
import { productBentoGrid } from '@/i18n/messages/productBentoGrid';
import { productModal } from '@/i18n/messages/productModal';
import { liveSiteShowcase } from '@/i18n/messages/liveSiteShowcase';
import { techStack } from '@/i18n/messages/techStack';
import { testimonials } from '@/i18n/messages/testimonials';
import { comparisonTable } from '@/i18n/messages/comparisonTable';
import { interactiveSandbox } from '@/i18n/messages/interactiveSandbox';
import { codeRadar } from '@/i18n/messages/codeRadar';
import { workProcess } from '@/i18n/messages/workProcess';
import { projectCalculator } from '@/i18n/messages/projectCalculator';
import { roiCalculator } from '@/i18n/messages/roiCalculator';
import { architectureBlueprint } from '@/i18n/messages/architectureBlueprint';
import { meetingScheduler } from '@/i18n/messages/meetingScheduler';
import { contactModal } from '@/i18n/messages/contactModal';
import { floatingActions } from '@/i18n/messages/floatingActions';
import { aiAssistant } from '@/i18n/messages/aiAssistant';
import { faqSection } from '@/i18n/messages/faqSection';
import { navbar } from '@/i18n/messages/navbar';
import { footer } from '@/i18n/messages/footer';

/**
 * Bir dilin tüm metinleri. YALNIZ sunucuda çağrılır (sayfa → I18nProvider);
 * istemci bileşenleri bu dosyadan yalnız `Dict` tipini alır.
 * Değerler düz veri olmalıdır (metin, dizi, nesne): fonksiyon veya JSX olamaz.
 */
export function getDict(locale: Locale) {
  return {
    hero: hero[locale],
    productBentoGrid: productBentoGrid[locale],
    productModal: productModal[locale],
    liveSiteShowcase: liveSiteShowcase[locale],
    techStack: techStack[locale],
    testimonials: testimonials[locale],
    comparisonTable: comparisonTable[locale],
    interactiveSandbox: interactiveSandbox[locale],
    codeRadar: codeRadar[locale],
    workProcess: workProcess[locale],
    projectCalculator: projectCalculator[locale],
    roiCalculator: roiCalculator[locale],
    architectureBlueprint: architectureBlueprint[locale],
    meetingScheduler: meetingScheduler[locale],
    contactModal: contactModal[locale],
    floatingActions: floatingActions[locale],
    aiAssistant: aiAssistant[locale],
    faqSection: faqSection[locale],
    navbar: navbar[locale],
    footer: footer[locale],
    products: getProducts(locale),
    faqs: getFaqs(locale),
  };
}

export type Dict = ReturnType<typeof getDict>;
