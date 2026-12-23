import PrivacyPage, { privacyMetadata } from '@/components/PrivacyPage';

export const metadata = privacyMetadata('ar');

export default function Page() {
  return <PrivacyPage locale="ar" />;
}
