import { BlogIndex, blogIndexMetadata } from '@/components/LocalizedPages';

export const metadata = blogIndexMetadata('ar');

export default function Page() {
  return <BlogIndex locale="ar" />;
}
