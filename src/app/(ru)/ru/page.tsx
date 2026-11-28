import LocalizedHome, { homeMetadata } from '@/components/LocalizedHome';

// Ana sayfanın ru sürümü; içerik src/i18n/messages ve src/data/*.i18n.ts
export const metadata = homeMetadata('ru');

export default function Home() {
  return <LocalizedHome locale="ru" />;
}
