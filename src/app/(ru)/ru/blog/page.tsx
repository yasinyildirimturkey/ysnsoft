import { BlogIndex, blogIndexMetadata } from '@/components/LocalizedPages';

export const metadata = blogIndexMetadata('ru');

export default function Page() {
  return <BlogIndex locale="ru" />;
}
