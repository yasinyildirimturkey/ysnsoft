import { BlogPost, postMetadata, postStaticParams } from '@/components/LocalizedPages';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = postStaticParams;

export async function generateMetadata({ params }: Props) {
  return postMetadata('ru', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPost locale="ru" slug={(await params).slug} />;
}
