import { ProjectsIndex, projectsIndexMetadata } from '@/components/LocalizedPages';

export const metadata = projectsIndexMetadata('en');

export default function Page() {
  return <ProjectsIndex locale="en" />;
}
