import type { Metadata } from "next";
import RootDocument from "@/components/RootDocument";
import { OG_IMAGE } from "@/lib/seo";

// Türkçe sayfaların kök düzeni (öneksiz adresler). <html lang="tr">, yazı tipleri ve kurum JSON-LD: src/components/RootDocument.tsx

export const metadata: Metadata = {
  metadataBase: new URL("https://ysnsoft.com"),
  title: {
    default: "YSNSOFT | Kurumsal SaaS, Hukuk Teknolojileri & Bilişim Çözümleri",
    template: "%s | YSNSOFT",
  },
  description: "YSNSOFT, İstanbul Pendik merkezli yazılım şirketi: KGLEX hukuk yazılımı, HaritaPlan 3D CBS, Panelde emlak SaaS, DMyacht tekne kiralama pazaryeri, hukuk bürosu siteleri, e-ticaret ve QR menü sistemleri.",
  applicationName: "YSNSOFT",
  keywords: [
    "YSNSOFT",
    "YSNSOFT Bilişim",
    "KGLEX",
    "KGLEX UYAP Robotu",
    "UYAP Otomasyonu",
    "Hukuk Yazılımı",
    "Dava ve İcra Takip Sistemi",
    "HaritaPlan",
    "3194 Madde 18",
    "DOP Hesabı",
    "Parselasyon Hesap Motoru",
    "Netcad NCN DXF Dönüştürücü",
    "3D CBS Harita",
    "Panelde",
    "Multi-Tenant Emlak Portalı",
    "Tarihi Samatya Mezecisi",
    "Restoran QR Menü",
    "Mutfak POS Sistemi",
    "Flamantyou",
    "DMyacht",
    "Yat Kiralama Pazaryeri",
    "Av. Kenan Gümüşten",
    "Hukuk Bürosu Web Sitesi",
    "Avukat Web Sitesi",
    "AI Cilt Analizi",
    "HG Avukatlık",
    "Açıkel Hukuk",
    "Next.js 16",
    "React 19",
    "Bilişim Şirketi İstanbul",
    "Pendik Yazılım Şirketi",
    "Kurumsal Web Portalı"
  ],
  authors: [{ name: "YSNSOFT Mühendislik Ekibi", url: "https://ysnsoft.com" }],
  creator: "Yasin Yıldırım",
  publisher: "YSNSOFT",
  // canonical her sayfada ayrı tanımlanır; burada verilirse alt sayfalar da ana sayfayı gösterir
  openGraph: {
    title: "YSNSOFT | Kurumsal SaaS, Hukuk Teknolojileri & Bilişim Çözümleri",
    description: "Canlıda çalışan projeler: KGLEX, HaritaPlan 3D CBS, Panelde Emlak SaaS, DMyacht tekne kiralama pazaryeri, hukuk bürosu siteleri ve e-ticaret.",
    url: "https://ysnsoft.com",
    siteName: "YSNSOFT",
    locale: "tr_TR",
    type: "website",
    // Görsel public/opengraph-image.png: dosya tabanlı görsel rota grubunda adına ek alıyordu; sabit adres için public'te
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "YSNSOFT | Kurumsal SaaS & Bilişim Ekosistemi",
    description: "Canlıda çalışan projeler: KGLEX, HaritaPlan, Panelde, DMyacht, Flamantyou ve hukuk bürosu siteleri.",
    creator: "@ysnsoft",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  manifest: "/manifest.webmanifest",
  other: {
    // GEO & Yerel Konum Hedefleme Meta Etiketleri
    "geo.region": "TR-34",
    "geo.placename": "Pendik, İstanbul, Türkiye",
    "geo.position": "40.8795;29.2578",
    "ICBM": "40.8795, 29.2578",
    "geo.country": "TR",
    "target_country": "tr",
    "DC.title": "YSNSOFT | Kurumsal SaaS, Hukuk Teknolojileri & Bilişim Çözümleri",
    "DC.creator": "YSNSOFT",
    "DC.language": "tr-TR",
    "rating": "general",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument locale="tr">{children}</RootDocument>;
}
