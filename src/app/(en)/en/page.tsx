import LocalizedHome, { homeMetadata } from '@/components/LocalizedHome';

// Ana sayfanın en sürümü; içerik src/i18n/messages ve src/data/*.i18n.ts
export const metadata = homeMetadata('en');

export default function Home() {
  return <LocalizedHome locale="en" />;
}
