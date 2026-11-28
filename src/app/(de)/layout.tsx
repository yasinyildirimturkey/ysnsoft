import RootDocument, { foreignRootMetadata } from '@/components/RootDocument';

// /de altındaki sayfaların kök düzeni: <html lang="de"> sunucuda yazılır
export const metadata = foreignRootMetadata('de');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="de">{children}</RootDocument>;
}
