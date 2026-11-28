import { ProjectsIndex, projectsIndexMetadata } from '@/components/LocalizedPages';

export const metadata = projectsIndexMetadata('ar');

export default function Page() {
  return <ProjectsIndex locale="ar" />;
}
