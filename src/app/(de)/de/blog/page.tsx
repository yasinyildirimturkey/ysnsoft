import { BlogIndex, blogIndexMetadata } from '@/components/LocalizedPages';

export const metadata = blogIndexMetadata('de');

export default function Page() {
  return <BlogIndex locale="de" />;
}
