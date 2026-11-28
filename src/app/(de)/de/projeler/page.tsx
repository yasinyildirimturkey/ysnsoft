import { ProjectsIndex, projectsIndexMetadata } from '@/components/LocalizedPages';

export const metadata = projectsIndexMetadata('de');

export default function Page() {
  return <ProjectsIndex locale="de" />;
}
