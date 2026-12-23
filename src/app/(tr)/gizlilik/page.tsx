import PrivacyPage, { privacyMetadata } from '@/components/PrivacyPage';

export const metadata = privacyMetadata('tr');

export default function Page() {
  return <PrivacyPage locale="tr" />;
}
