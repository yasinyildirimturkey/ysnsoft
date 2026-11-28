import { ProjectsIndex, projectsIndexMetadata } from '@/components/LocalizedPages';

export const metadata = projectsIndexMetadata('ru');

export default function Page() {
  return <ProjectsIndex locale="ru" />;
}
