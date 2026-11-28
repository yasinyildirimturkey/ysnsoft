import LocalizedHome, { homeMetadata } from '@/components/LocalizedHome';

export const metadata = homeMetadata('tr');

export default function Home() {
  return <LocalizedHome locale="tr" />;
}
