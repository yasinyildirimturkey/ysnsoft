import LocalizedHome, { homeMetadata } from '@/components/LocalizedHome';

// Ana sayfanın de sürümü; içerik src/i18n/messages ve src/data/*.i18n.ts
export const metadata = homeMetadata('de');

export default function Home() {
  return <LocalizedHome locale="de" />;
}
