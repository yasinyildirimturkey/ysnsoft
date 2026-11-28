import RootDocument, { foreignRootMetadata } from '@/components/RootDocument';

// /en altındaki sayfaların kök düzeni: <html lang="en"> sunucuda yazılır
export const metadata = foreignRootMetadata('en');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
