import RootDocument, { foreignRootMetadata } from '@/components/RootDocument';

// /ru altındaki sayfaların kök düzeni: <html lang="ru"> sunucuda yazılır
export const metadata = foreignRootMetadata('ru');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="ru">{children}</RootDocument>;
}
