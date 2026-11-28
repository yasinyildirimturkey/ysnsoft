import LocalizedHome, { homeMetadata } from '@/components/LocalizedHome';

// Ana sayfanın ar sürümü; içerik src/i18n/messages ve src/data/*.i18n.ts
export const metadata = homeMetadata('ar');

export default function Home() {
  return <LocalizedHome locale="ar" />;
}
