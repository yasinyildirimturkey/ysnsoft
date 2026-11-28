import { ProjectDetail, projectMetadata, projectStaticParams } from '@/components/LocalizedPages';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = projectStaticParams;

export async function generateMetadata({ params }: Props) {
  return projectMetadata('de', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ProjectDetail locale="de" slug={(await params).slug} />;
}
