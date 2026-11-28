import { BlogIndex, blogIndexMetadata } from '@/components/LocalizedPages';

export const metadata = blogIndexMetadata('en');

export default function Page() {
  return <BlogIndex locale="en" />;
}
