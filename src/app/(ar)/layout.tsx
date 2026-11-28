import RootDocument, { foreignRootMetadata } from '@/components/RootDocument';

// /ar altındaki sayfaların kök düzeni: <html lang="ar"> sunucuda yazılır (dir="rtl")
export const metadata = foreignRootMetadata('ar');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="ar">{children}</RootDocument>;
}
