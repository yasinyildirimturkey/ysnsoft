import { BlogPost, postMetadata, postStaticParams } from '@/components/LocalizedPages';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = postStaticParams;

export async function generateMetadata({ params }: Props) {
  return postMetadata('de', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPost locale="de" slug={(await params).slug} />;
}
