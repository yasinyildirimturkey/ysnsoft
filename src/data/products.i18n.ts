import type { ForeignLocale } from '@/i18n/config';
import type { Product } from '@/data/products';

/** Bir ürünün çevrilen alanları. Türkçe asıl metin src/data/products.ts içindedir. */
export type ProductText = Pick<Product, 'tagline' | 'categoryLabel' | 'badge' | 'shortDesc' | 'longDesc' | 'metrics' | 'features'> & {
  /** Yalnız ad da çevrilecekse (ör. "Otel Asistanı") */
  name?: string;
  /** Yalnız içinde Türkçe kalem varsa (ör. "Harita Entegrasyonu"); verilmezse asıl liste kullanılır */
  techStack?: string[];
};

/** Anahtar: ürün id'si */
export const PRODUCT_TEXT: Record<ForeignLocale, Record<string, ProductText>> = {
  en: {
    'kglex-hukuk': {
      tagline: 'UYAP Robot, Case & Enforcement Tracking and AI Legal Assistant',
      categoryLabel: 'Legal Technology',
      badge: 'Live in Production',
      shortDesc: 'A new-generation LegalTech SaaS ecosystem that brings together automation for UYAP (Turkey’s national judiciary e-filing system), debt enforcement and case tracking, a client portal, mediation and law firm accounting under one roof.',
      longDesc: 'KGLEX is an integrated legal practice management platform for lawyers and corporate legal departments. It automates queries on UYAP (Turkey’s national judiciary e-filing system), tracks hearings and official service of documents, and uses AI to search legislation and case law. It is used through the web interface, the mobile app and a robot that runs on the firm’s computer.',
      metrics: [
        { label: 'Users', value: 'Law firms' },
        { label: 'Scope', value: 'Cases & enforcement' },
        { label: 'Access', value: 'Web browser' }
      ],
      features: [
        'Autonomous UYAP Robot for Real-Time Document, Service Notice & Case File Scanning',
        'Enforcement & Case Management, Hearing Calendar with Deadlines & SMS/E-Mail Reminders',
        'Client Portal with Secure File Sharing & Virtual POS Collections',
        'Mediation & Attorney Substitution Network Integration, Registered E-Mail (KEP) & Mobile E-Signature Support'
      ]
    },
    'hgavukatlik': {
      tagline: 'Legal News, Official Gazette Bulletin and Legal Software Guides',
      categoryLabel: 'Legal Content Site',
      badge: 'Linked to KGLEX',
      shortDesc: 'A content site for lawyers with current legal news, an Official Gazette bulletin, calculators and petition templates. It is developed by YSNSOFT; KGLEX, which appears in its content, is also a YSNSOFT product, and the site states this relationship openly.',
      longDesc: 'HG Hukuk Gündem is a Next.js-based legal content site published at hgavukatlik.com: news, Official Gazette and Court of Cassation summaries, calculators, petition templates and guides for choosing law office software. Because it is developed by YSNSOFT, the maker of KGLEX, every page shows a disclosure of this link.',
      metrics: [
        { label: 'Type', value: 'Legal content site' },
        { label: 'Content', value: 'News & guides' },
        { label: 'Link', value: 'KGLEX (YSNSOFT)' }
      ],
      features: [
        'Legal News and Official Gazette Bulletin',
        'Calculators and Petition Templates',
        'Guides for Choosing Law Office Software',
        'KGLEX / YSNSOFT Disclosure on Every Page'
      ]
    },
    'acikellaw': {
      tagline: 'International Trade & Arbitration Law Firm Web Portal',
      categoryLabel: 'Law Firm Portals',
      badge: 'Live in Production',
      shortDesc: 'A prestigious law office portal offering international arbitration, immigration law and corporate advisory services.',
      longDesc: 'Developed for Açıkel Law, this infrastructure includes search-engine-friendly Turkish pages, an online appointment calendar and a client document sharing area.',
      metrics: [
        { label: 'Type', value: 'Law firm website' },
        { label: 'Language', value: 'Turkish' },
        { label: 'Focus', value: 'Trade & arbitration' }
      ],
      features: [
        'Corporate Legal Department Presentation and Articles',
        'Client Contact & Online Consultation Appointment Form',
        'Mobile-Friendly Modern Cupertino UI Design',
        'SSL-Secured Communication Channels Compliant with KVKK (Turkey’s Personal Data Protection Law)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D Map Studio, Zoning Planning & GIS Engineering SaaS',
      categoryLabel: 'Surveying & GIS',
      badge: 'Powered by Three.js 3D',
      shortDesc: 'A browser-based cloud platform for survey engineering, producing land readjustment contribution share (DOP) calculations under Article 18 of Turkish Zoning Law No. 3194, parcel subdivision, parcel amalgamation, expropriation, spot-height plans and 3D building envelopes.',
      longDesc: 'Designed for survey engineers, urban planners and municipalities, HaritaPlan is a professional GIS ecosystem that reads and processes Netcad (.ncn) and AutoCAD (.dxf) files directly in the browser, calculates title deed fees and produces official allocation tables with a single click.',
      metrics: [
        { label: 'Subject', value: 'Land readjustment' },
        { label: 'Files', value: 'Netcad & DXF' },
        { label: 'View', value: '3D in the browser' }
      ],
      features: [
        'Land Readjustment under Article 18 of Law No. 3194 and Automatic Land Readjustment Contribution Share (DOP)',
        '3D Map Studio with Building Envelopes, Sun-Shadow Analysis and Cross-Sections',
        'Two-Way File Conversion between Netcad (.NCN) and AutoCAD (.DXF)',
        'Expropriation, Urban Transformation (50%+1 Protocol) and Quotations on the Letterhead of HKMO (Chamber of Survey and Cadastre Engineers)'
      ]
    },
    'panelde-saas': {
      tagline: 'Advanced Multi-Tenant Real Estate, Listings & Corporate Management Portal',
      categoryLabel: 'Management Portals',
      badge: 'Multi-Tenant Architecture',
      shortDesc: 'A platform for listing portals, CRM, client request matching and accounting, in which independent offices and agencies are managed from a single infrastructure.',
      longDesc: 'Panelde is a multi-tenant enterprise platform running on an Express 4 API, the Next.js App Router and a React Native mobile stack. It features socket-based real-time messaging, a MariaDB/Sequelize data architecture and a server layer running on IIS (iisnode).',
      metrics: [
        { label: 'Users', value: 'Real estate offices' },
        { label: 'Architecture', value: 'Multi-tenant' },
        { label: 'Scope', value: 'Listings & office admin' }
      ],
      features: [
        'Multi-Tenant Console for Listings, Portfolio and Branch Management',
        'Smart Algorithm Matching Client Requests with Properties',
        'Integrated Virtual POS, Collections, Account Tracking and Automatic E-Invoicing',
        'Full Synchronization across Web, Mobile (Expo / React Native) and RESTful API'
      ]
    },
    'samatya-mezecisi': {
      tagline: 'B2B & B2C Gourmet Food E-Commerce, QR Menu & Ordering Platform',
      categoryLabel: 'Food & Restaurant SaaS',
      badge: 'B2B + B2C + QR',
      shortDesc: 'An e-commerce and restaurant platform on the business’s own domain that combines wholesale and retail gourmet meze sales, a QR menu, online ordering and order tracking.',
      longDesc: 'Custom-built for Tarihi Samatya Mezecisi, the platform is a Next.js 16 e-commerce system, tested end to end with Playwright, with Google sign-in, a QR menu, online ordering, a kitchen order screen with sound alerts and order tracking.',
      metrics: [
        { label: 'Sales', value: 'B2B + B2C' },
        { label: 'Menu', value: 'QR menu' },
        { label: 'Orders', value: 'Online ordering' }
      ],
      features: [
        'B2B Wholesale Supply for Restaurants/Hotels & B2C Gourmet Retail Module',
        'Menu Opened from the QR Code on the Table and a Kitchen Order Screen with Sound Alerts',
        'Product, Category and Stock Management; Order Tracking Page for Customers',
        'One-Click Google Sign-In & Online Card Payment'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'Skin Analysis and AI Advisor, B2B Dealer & Influencer E-Commerce',
      categoryLabel: 'E-Commerce & AI',
      badge: 'Skin Analysis & AI Advisor',
      shortDesc: 'A cosmetics e-commerce system featuring a skin analysis tool that recommends suitable products from an uploaded photo and a short quiz, an AI advisor chat, a dealer discount matrix and an influencer affiliate network.',
      longDesc: 'The Flamantyou project is an end-to-end e-commerce system developed for a cosmetics brand, spanning Next.js, Express, Prisma ORM and a mobile app. It offers skin diary tracking, dealer pricing and shipping integration.',
      metrics: [
        { label: 'Type', value: 'E-commerce' },
        { label: 'Feature', value: 'Skin analysis & AI advisor' },
        { label: 'Channel', value: 'Dealers & influencers' }
      ],
      features: [
        'Skin Analysis from an Uploaded Photo and a Short Quiz, Matching Product Recommendations and an AI Advisor Chat',
        'Influencer Custom Link & Commission Tracking System (Affiliate)',
        'B2B Corporate Dealer Discount & Installment Virtual POS Portal',
        'Yurtiçi Kargo Integration, Shipment Tracking Links and SMS Notifications'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Bodrum Villa and Yacht Rental, Transfer Booking Website',
      categoryLabel: 'Tourism & Booking',
      badge: 'Multilingual Booking',
      shortDesc: 'A multilingual booking website that brings together villa rentals, yacht charters and transfer requests in Bodrum.',
      longDesc: 'A multilingual booking website developed for villa rental, yacht charter and transfer services in Bodrum.',
      metrics: [
        { label: 'Type', value: 'Villa & yacht rentals' },
        { label: 'Service', value: 'Transfer' },
        { label: 'Region', value: 'Bodrum' }
      ],
      features: [
        'Villa Rentals',
        'Yacht Charters',
        'Transfer Booking Requests',
        'Multilingual Interface'
      ],
      techStack: ['Multilingual website']
    },
    'dmyacht': {
      tagline: 'Yacht Charter, Gulet and Boat Tour Marketplace',
      categoryLabel: 'Tourism & Marketplace',
      badge: 'Booking in 6 Languages',
      shortDesc: 'A boat charter platform that brings together hourly, daily and weekly yacht charters, blue cruises by gulet and daily boat tours in Bodrum, Göcek, Fethiye and Marmaris in one place.',
      longDesc: 'DMyacht is a marketplace where boat companies publish their listings and guests check availability and book online. Guests enter their route and budget, and companies in the region send offers. It includes map-based search, marine weather (wind, rain, waves), a company management panel and an interface in Turkish, English, German, Russian, Arabic and French.',
      metrics: [
        { label: 'Type', value: 'Boat charter marketplace' },
        { label: 'Languages', value: 'TR / EN / DE / RU / AR / FR' },
        { label: 'Region', value: 'Aegean & Mediterranean' }
      ],
      features: [
        'Hourly, Daily and Weekly Charters, Blue Cruise and Daily Boat Tour Listings',
        '“Describe Your Route, Let Companies Send Offers” Reverse Marketplace Flow',
        'Map-Based Search and Marine Weather (Wind, Rain, Waves)',
        'Company Panel, 3D Secure Payment and Digital Boarding Pass'
      ],
      techStack: ['Next.js', 'React', 'Map Integration', '3D Secure Payment', '5 Languages (incl. RTL)']
    },
    'kenangumusten': {
      tagline: 'Law and Consultancy Firm Website, Client Portal',
      categoryLabel: 'Law Firm Portals',
      badge: '5 Languages (TR/EN/DE/RU/AR)',
      shortDesc: 'A five-language corporate website and client portal for a law office in Istanbul practicing commercial and corporate law, debt enforcement and bankruptcy, employment, real estate, contracts and criminal law.',
      longDesc: 'Developed for the law and consultancy office of Av. Kenan Gümüşten, the site presents its practice areas, corporate advisory model, working process and frequently asked questions sections in Turkish, English, German, Russian and Arabic. Clients can log in to the portal, and visitors can request a meeting through the consultation request form.',
      metrics: [
        { label: 'Type', value: 'Law firm website' },
        { label: 'Languages', value: 'TR / EN / DE / RU / AR' },
        { label: 'Section', value: 'Client portal' }
      ],
      features: [
        'Five-Language Corporate Pages in TR, EN, DE, RU and AR (Arabic Right-to-Left)',
        'Client Portal Login',
        'Consultation Request Form and Meeting Scheduling',
        'Practice Areas, Working Process and Frequently Asked Questions Sections'
      ],
      techStack: ['Next.js', 'React', 'Tailwind CSS', '5 Languages (incl. RTL)']
    },
    'otel-asistani': {
      name: 'Hotel Assistant',
      tagline: '24/7 AI Reception for Hotel Websites and WhatsApp',
      categoryLabel: 'Tourism & Booking',
      badge: 'Live Demo',
      shortDesc: 'An assistant that answers guests’ questions in their own language, takes prices and availability from the booking system and directs guests to the booking page. You can try it right away on a fictional sample hotel.',
      longDesc: 'Hotel Assistant answers from the knowledge base approved by the hotel; it does not generate prices or availability itself but relays them from the booking system. It does not create bookings and does not ask for card details; it directs the guest to the hotel’s own booking page and, with explicit consent, forwards any request it cannot answer to the team. The demo runs on the fictional Pati Koy hotel with sample price data.',
      metrics: [
        { label: 'Type', value: 'Guest assistant' },
        { label: 'Channel', value: 'Web & WhatsApp' },
        { label: 'Languages', value: 'TR / EN / DE / RU / AR' }
      ],
      features: [
        'Live Prices by Date and Number of Guests, Room Cards with Photos',
        'Answers Only from the Hotel’s Knowledge Base; Hands Over What It Doesn’t Know to the Team',
        'Added to an Existing Site with One Line of Code, Interface in 5 Languages',
        'Admin Panel: Conversations, Unanswered Questions, Weekly Report'
      ]
    }
  },

  de: {
    'kglex-hukuk': {
      tagline: 'UYAP-Roboter, Verfahrens- und Vollstreckungsverfolgung sowie KI-Rechtsassistent',
      categoryLabel: 'Legal Tech',
      badge: 'Live im Einsatz',
      shortDesc: 'Ein LegalTech-SaaS-Ökosystem der neuen Generation, das die Automatisierung von UYAP (dem nationalen elektronischen Justizsystem der Türkei), die Verfolgung von Zwangsvollstreckungs- und Gerichtsverfahren, ein Mandantenportal, Mediation und die Kanzleibuchhaltung unter einem Dach vereint.',
      longDesc: 'KGLEX ist eine integrierte Plattform für das Rechtsmanagement von Anwälten und Rechtsabteilungen von Unternehmen. Sie automatisiert Abfragen in UYAP (dem nationalen elektronischen Justizsystem der Türkei), verfolgt Verhandlungstermine und amtliche Zustellungen und durchsucht mit künstlicher Intelligenz Gesetzgebung und Rechtsprechung. Genutzt wird sie über die Weboberfläche, die mobile App und einen Roboter, der auf dem Rechner der Kanzlei läuft.',
      metrics: [
        { label: 'Nutzer', value: 'Anwaltskanzleien' },
        { label: 'Umfang', value: 'Verfahren & Vollstreckung' },
        { label: 'Zugang', value: 'Webbrowser' }
      ],
      features: [
        'Autonomer UYAP-Roboter für die sofortige Prüfung von Schriftstücken, Zustellungen und Akten',
        'Verwaltung von Vollstreckungs- und Gerichtsverfahren, Terminkalender mit Fristen sowie Erinnerungen per SMS/E-Mail',
        'Mandantenportal mit sicherem Dateiaustausch und Zahlungseinzug über virtuelles POS',
        'Anbindung an Mediation und Netzwerk für Untervollmachten, Unterstützung für registrierte E-Mail (KEP) und mobile E-Signatur'
      ]
    },
    'hgavukatlik': {
      tagline: 'Rechtsnachrichten, Amtsblatt-Bulletin und Ratgeber zu Kanzleisoftware',
      categoryLabel: 'Juristische Inhaltsseite',
      badge: 'Mit KGLEX verbunden',
      shortDesc: 'Eine Inhaltsseite für Anwälte mit aktuellen Rechtsnachrichten, einem Bulletin zum türkischen Amtsblatt, Rechnern und Schriftsatzvorlagen. Sie wird von YSNSOFT entwickelt; das in den Inhalten genannte KGLEX ist ebenfalls ein YSNSOFT-Produkt, worauf die Seite offen hinweist.',
      longDesc: 'HG Hukuk Gündem ist eine auf Next.js basierende juristische Inhaltsseite unter hgavukatlik.com: Nachrichten, Zusammenfassungen von Amtsblatt und Kassationshof, Rechner, Schriftsatzvorlagen und Ratgeber zur Auswahl von Kanzleisoftware. Da sie von YSNSOFT, dem Hersteller von KGLEX, entwickelt wird, zeigt jede Seite einen Hinweis auf diese Verbindung.',
      metrics: [
        { label: 'Art', value: 'Juristische Inhaltsseite' },
        { label: 'Inhalt', value: 'Nachrichten & Ratgeber' },
        { label: 'Verbindung', value: 'KGLEX (YSNSOFT)' }
      ],
      features: [
        'Rechtsnachrichten und Amtsblatt-Bulletin',
        'Rechner und Schriftsatzvorlagen',
        'Ratgeber zur Auswahl von Kanzleisoftware',
        'Hinweis auf die Verbindung KGLEX / YSNSOFT auf jeder Seite'
      ]
    },
    'acikellaw': {
      tagline: 'Webportal einer Kanzlei für internationales Handels- und Schiedsrecht',
      categoryLabel: 'Kanzleiportale',
      badge: 'Live im Einsatz',
      shortDesc: 'Ein repräsentatives Kanzleiportal mit Leistungen in den Bereichen internationale Schiedsverfahren, Ausländerrecht und Unternehmensberatung.',
      longDesc: 'Die für Açıkel Law entwickelte Infrastruktur umfasst suchmaschinenfreundliche türkischsprachige Seiten, einen Online-Terminkalender und einen Bereich für den Austausch von Mandantenunterlagen.',
      metrics: [
        { label: 'Art', value: 'Kanzlei-Website' },
        { label: 'Sprache', value: 'Türkisch' },
        { label: 'Schwerpunkt', value: 'Handel & Schiedsverfahren' }
      ],
      features: [
        'Vorstellung der Rechtsabteilung für Unternehmen und Fachartikel',
        'Kontaktformular für Mandanten und Terminanfrage für die Online-Beratung',
        'Modernes, für Mobilgeräte optimiertes Cupertino-UI-Design',
        'SSL-gesicherte Kommunikationskanäle gemäß KVKK (dem türkischen Datenschutzgesetz)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D-Kartenstudio, Bauleitplanung und GIS-Ingenieurwesen als SaaS',
      categoryLabel: 'Vermessung & GIS',
      badge: 'Mit Three.js in 3D',
      shortDesc: 'Eine browserbasierte Cloud-Plattform für Vermessungsingenieurwesen: Sie berechnet den Umlegungsbeitrag (DOP) nach Art. 18 des türkischen Bebauungsgesetzes Nr. 3194 und erstellt Parzellenteilungen, Parzellenvereinigungen, Enteignungsunterlagen, Höhenpunktpläne und 3D-Gebäudehüllen.',
      longDesc: 'HaritaPlan wurde für Vermessungsingenieure, Stadtplaner und Kommunen entwickelt und ist ein professionelles GIS-Ökosystem, das Netcad- (.ncn) und AutoCAD-Dateien (.dxf) direkt im Browser liest und verarbeitet, Grundbuchgebühren berechnet und amtliche Verteilungstabellen mit einem Klick erzeugt.',
      metrics: [
        { label: 'Thema', value: 'Baulandumlegung' },
        { label: 'Dateien', value: 'Netcad & DXF' },
        { label: 'Ansicht', value: '3D im Browser' }
      ],
      features: [
        'Baulandumlegung nach Art. 18 des Gesetzes Nr. 3194 und automatischer Umlegungsbeitrag (DOP)',
        '3D-Kartenstudio mit Gebäudehülle, Sonnen- und Schattenanalyse und Querprofil',
        'Dateikonvertierung zwischen Netcad (.NCN) und AutoCAD (.DXF) in beide Richtungen',
        'Enteignung, Stadterneuerung (50-%-plus-1-Protokoll) und Angebote mit Briefkopf der HKMO (Kammer der Vermessungs- und Katasteringenieure)'
      ]
    },
    'panelde-saas': {
      tagline: 'Leistungsstarkes mandantenfähiges Portal für Immobilien, Inserate und Unternehmensverwaltung',
      categoryLabel: 'Verwaltungsportale',
      badge: 'Multi-Tenant-Architektur',
      shortDesc: 'Eine Plattform für Inseratsportale, CRM, den Abgleich von Kundenanfragen und Buchhaltung, auf der voneinander unabhängige Büros und Agenturen über eine einzige Infrastruktur verwaltet werden.',
      longDesc: 'Panelde ist eine mandantenfähige Unternehmensplattform auf Basis einer Express-4-API, des Next.js App Router und einer mobilen React-Native-Infrastruktur. Sie bietet Socket-basiertes Echtzeit-Messaging, eine MariaDB/Sequelize-Datenarchitektur und eine Serverschicht, die unter IIS (iisnode) läuft.',
      metrics: [
        { label: 'Nutzer', value: 'Immobilienbüros' },
        { label: 'Architektur', value: 'Mandantenfähig' },
        { label: 'Umfang', value: 'Inserate & Büroverwaltung' }
      ],
      features: [
        'Mandantenfähige (Multi-Tenant) Verwaltungskonsole für Inserate, Portfolio und Filialen',
        'Intelligenter Algorithmus zum Abgleich von Kundenanfragen und Immobilien',
        'Integriertes virtuelles POS, Zahlungseinzug, Kontokorrentverwaltung und automatische E-Rechnung',
        'Vollständige Synchronisierung von Web, Mobil (Expo / React Native) und RESTful API'
      ]
    },
    'samatya-mezecisi': {
      tagline: 'B2B- und B2C-E-Commerce für Feinkost, QR-Speisekarte und Bestellplattform',
      categoryLabel: 'Lebensmittel & Gastro-SaaS',
      badge: 'B2B + B2C + QR',
      shortDesc: 'Eine E-Commerce- und Restaurantplattform auf der eigenen Domain des Betriebs, die den Groß- und Einzelhandelsverkauf von Feinkost-Meze, eine QR-Speisekarte, Online-Bestellung und Bestellverfolgung verbindet.',
      longDesc: 'Die eigens für Tarihi Samatya Mezecisi entwickelte Plattform ist ein E-Commerce-System auf Basis von Next.js 16: mit Playwright durchgängig getestet, mit Google-Anmeldung, QR-Speisekarte, Online-Bestellung, einem Küchen-Bestellbildschirm mit Tonsignal und Bestellverfolgung.',
      metrics: [
        { label: 'Vertrieb', value: 'B2B + B2C' },
        { label: 'Speisekarte', value: 'QR-Speisekarte' },
        { label: 'Bestellung', value: 'Online-Bestellung' }
      ],
      features: [
        'B2B-Großhandelsbelieferung für Restaurants/Hotels und B2C-Modul für den Feinkostverkauf an Privatkunden',
        'Speisekarte über den QR-Code am Tisch und Küchen-Bestellbildschirm mit Tonsignal',
        'Produkt-, Kategorie- und Lagerverwaltung; Bestellverfolgung für Kunden',
        'Google-Anmeldung mit einem Klick und Online-Kartenzahlung'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'Hautanalyse und KI-Berater, B2B-Händler- und Influencer-E-Commerce',
      categoryLabel: 'E-Commerce & KI',
      badge: 'Hautanalyse & KI-Berater',
      shortDesc: 'Ein Kosmetik-E-Commerce-System mit einem Hautanalyse-Tool, das anhand eines hochgeladenen Fotos und eines kurzen Fragebogens passende Produkte empfiehlt, einem KI-Berater-Chat, einer Rabattmatrix für Händler und einem Affiliate-Netzwerk für Influencer.',
      longDesc: 'Das Projekt Flamantyou ist ein durchgängiges E-Commerce-System für eine Kosmetikmarke, das Next.js, Express, Prisma ORM und eine mobile App umfasst. Es bietet ein Hauttagebuch, Händlerpreise und eine Versandanbindung.',
      metrics: [
        { label: 'Art', value: 'E-Commerce' },
        { label: 'Funktion', value: 'Hautanalyse & KI-Berater' },
        { label: 'Kanal', value: 'Händler & Influencer' }
      ],
      features: [
        'Hautanalyse per hochgeladenem Foto und kurzem Fragebogen, passende Produktempfehlungen und KI-Berater-Chat',
        'Individuelle Links für Influencer und Provisionsverfolgung (Affiliate)',
        'B2B-Portal für Händlerrabatte und virtuelles POS mit Ratenzahlung',
        'Anbindung an Yurtiçi Kargo, Links zur Sendungsverfolgung und SMS-Benachrichtigungen'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Villen- und Yachtvermietung in Bodrum, Buchungswebsite für Transfers',
      categoryLabel: 'Tourismus & Buchung',
      badge: 'Mehrsprachige Buchung',
      shortDesc: 'Eine mehrsprachige Buchungswebsite, die Villenvermietung, Yachtcharter und Transferanfragen in Bodrum an einem Ort bündelt.',
      longDesc: 'Eine mehrsprachige Buchungswebsite, entwickelt für Villenvermietung, Yachtcharter und Transferdienste in Bodrum.',
      metrics: [
        { label: 'Art', value: 'Villen- & Yachtvermietung' },
        { label: 'Leistung', value: 'Transfer' },
        { label: 'Region', value: 'Bodrum' }
      ],
      features: [
        'Villenvermietung',
        'Yachtcharter',
        'Buchungsanfragen für Transfers',
        'Mehrsprachige Oberfläche'
      ],
      techStack: ['Mehrsprachige Website']
    },
    'dmyacht': {
      tagline: 'Marktplatz für Yachtcharter, Gulets und Bootstouren',
      categoryLabel: 'Tourismus & Marktplatz',
      badge: 'Buchung in 6 Sprachen',
      shortDesc: 'Eine Bootscharter-Plattform, die stunden-, tage- und wochenweise Yachtcharter, Blaue Reisen mit der Gulet und Tagesbootstouren in Bodrum, Göcek, Fethiye und Marmaris an einem Ort bündelt.',
      longDesc: 'DMyacht ist ein Marktplatz, auf dem Bootsunternehmen ihre Angebote veröffentlichen und Gäste die Verfügbarkeit prüfen und online buchen. Der Gast gibt seine Route und sein Budget an, und Unternehmen aus der Region senden Angebote. Enthalten sind eine Kartensuche, das Seewetter (Wind, Regen, Wellen), ein Verwaltungsbereich für Unternehmen sowie eine Oberfläche auf Türkisch, Englisch, Deutsch, Russisch und Arabisch.',
      metrics: [
        { label: 'Art', value: 'Bootscharter-Marktplatz' },
        { label: 'Sprachen', value: 'TR / EN / DE / RU / AR / FR' },
        { label: 'Region', value: 'Ägäis & Mittelmeer' }
      ],
      features: [
        'Angebote für stunden-, tage- und wochenweise Charter, Blaue Reisen und Tagesbootstouren',
        'Umgekehrter Marktplatz: „Route beschreiben, Unternehmen senden Angebote“',
        'Kartensuche und Seewetter (Wind, Regen, Wellen)',
        'Unternehmensbereich, Zahlung mit 3D Secure und digitale Bordkarte'
      ],
      techStack: ['Next.js', 'React', 'Kartenintegration', 'Zahlung mit 3D Secure', '5 Sprachen (inkl. RTL)']
    },
    'kenangumusten': {
      tagline: 'Website einer Rechts- und Beratungskanzlei, Mandantenportal',
      categoryLabel: 'Kanzleiportale',
      badge: '5 Sprachen (TR/EN/DE/RU/AR)',
      shortDesc: 'Fünfsprachige Unternehmenswebsite mit Mandantenportal für eine Anwaltskanzlei in Istanbul, die in den Bereichen Handels- und Gesellschaftsrecht, Zwangsvollstreckung und Insolvenz, Arbeitsrecht, Immobilienrecht, Vertragsrecht und Strafrecht tätig ist.',
      longDesc: 'Die für die Rechts- und Beratungskanzlei von Av. Kenan Gümüşten entwickelte Website stellt die Bereiche Tätigkeitsschwerpunkte, Beratungsmodell für Unternehmen, Arbeitsweise und häufig gestellte Fragen auf Türkisch, Englisch, Deutsch, Russisch und Arabisch vor. Mandanten können sich im Portal anmelden, Besucher können über das Formular für Beratungsanfragen ein Gespräch anfragen.',
      metrics: [
        { label: 'Art', value: 'Kanzlei-Website' },
        { label: 'Sprachen', value: 'TR / EN / DE / RU / AR' },
        { label: 'Bereich', value: 'Mandantenportal' }
      ],
      features: [
        'Fünfsprachige Unternehmensseiten in TR, EN, DE, RU und AR (Arabisch von rechts nach links)',
        'Login zum Mandantenportal',
        'Formular für Beratungsanfragen und Terminplanung',
        'Bereiche für Tätigkeitsschwerpunkte, Arbeitsweise und häufig gestellte Fragen'
      ],
      techStack: ['Next.js', 'React', 'Tailwind CSS', '5 Sprachen (inkl. RTL)']
    },
    'otel-asistani': {
      name: 'Hotel-Assistent',
      tagline: 'KI-Rezeption rund um die Uhr für Hotelwebsite und WhatsApp',
      categoryLabel: 'Tourismus & Buchung',
      badge: 'Live-Demo',
      shortDesc: 'Ein Assistent, der die Fragen der Gäste in ihrer eigenen Sprache beantwortet, Preise und Verfügbarkeit aus dem Buchungssystem bezieht und auf die Buchungsseite weiterleitet. Sie können ihn sofort an einem fiktiven Beispielhotel ausprobieren.',
      longDesc: 'Der Hotel-Assistent antwortet aus der vom Hotel freigegebenen Wissensdatenbank; Preise und Verfügbarkeit erzeugt er nicht selbst, sondern übernimmt sie aus dem Buchungssystem. Er legt keine Buchungen an und fragt nicht nach Kartendaten; er leitet den Gast auf die hoteleigene Buchungsseite weiter und gibt Anfragen, die er nicht beantworten kann, mit ausdrücklicher Einwilligung an das Team weiter. Die Demo läuft mit dem fiktiven Hotel Pati Koy und Beispielpreisdaten.',
      metrics: [
        { label: 'Art', value: 'Gästeassistent' },
        { label: 'Kanal', value: 'Web & WhatsApp' },
        { label: 'Sprachen', value: 'TR / EN / DE / RU / AR' }
      ],
      features: [
        'Live-Preise nach Datum und Personenzahl, Zimmerkarten mit Fotos',
        'Antwortet nur aus der Wissensdatenbank des Hotels; was er nicht weiß, übergibt er an das Team',
        'Mit einer Zeile Code in die bestehende Website eingebunden, Oberfläche in 5 Sprachen',
        'Verwaltungsbereich: Chats, unbeantwortete Fragen, Wochenbericht'
      ]
    }
  },

  ru: {
    'kglex-hukuk': {
      tagline: 'Робот для UYAP, контроль судебных и исполнительных дел и юридический ИИ-ассистент',
      categoryLabel: 'Юридические технологии',
      badge: 'В эксплуатации',
      shortDesc: 'LegalTech SaaS-экосистема нового поколения, которая объединяет автоматизацию работы с UYAP (национальной системой электронного правосудия Турции), контроль исполнительных производств и судебных дел, клиентский портал, медиацию и бухгалтерию юридической фирмы.',
      longDesc: 'KGLEX — интегрированная платформа управления юридической практикой для адвокатов и юридических департаментов компаний. Она автоматизирует запросы в UYAP (национальной системе электронного правосудия Турции), отслеживает заседания и официальные уведомления и с помощью искусственного интеллекта ищет по законодательству и судебной практике. Работать с ней можно через веб-интерфейс, мобильное приложение и робота, запущенного на компьютере бюро.',
      metrics: [
        { label: 'Пользователи', value: 'Юридические фирмы' },
        { label: 'Охват', value: 'Судебные дела и взыскание' },
        { label: 'Доступ', value: 'Веб-браузер' }
      ],
      features: [
        'Автономный робот UYAP: мгновенная проверка документов, уведомлений и дел',
        'Управление исполнительными и судебными делами, календарь заседаний со сроками и напоминания по SMS и e-mail',
        'Клиентский портал с безопасным обменом файлами и приёмом платежей через виртуальный POS',
        'Интеграция с медиацией и сетью передоверия полномочий адвоката, поддержка зарегистрированной электронной почты (KEP) и мобильной электронной подписи'
      ]
    },
    'hgavukatlik': {
      tagline: 'Юридические новости, бюллетень Официальной газеты и обзоры юридических программ',
      categoryLabel: 'Юридический контент-сайт',
      badge: 'Связан с KGLEX',
      shortDesc: 'Контент-сайт для юристов: актуальные юридические новости, бюллетень Официальной газеты, калькуляторы и шаблоны заявлений. Сайт разрабатывает YSNSOFT; упоминаемый в материалах KGLEX — тоже продукт YSNSOFT, и сайт открыто сообщает об этой связи.',
      longDesc: 'HG Hukuk Gündem — юридический контент-сайт на Next.js по адресу hgavukatlik.com: новости, обзоры Официальной газеты и решений Кассационного суда, калькуляторы, шаблоны заявлений и руководства по выбору программ для юридических фирм. Поскольку его разрабатывает YSNSOFT, создатель KGLEX, на каждой странице показано раскрытие этой связи.',
      metrics: [
        { label: 'Тип', value: 'Юридический контент-сайт' },
        { label: 'Содержание', value: 'Новости и руководства' },
        { label: 'Связь', value: 'KGLEX (YSNSOFT)' }
      ],
      features: [
        'Юридические новости и бюллетень Официальной газеты',
        'Калькуляторы и шаблоны заявлений',
        'Руководства по выбору программ для юрфирм',
        'Раскрытие связи KGLEX / YSNSOFT на каждой странице'
      ]
    },
    'acikellaw': {
      tagline: 'Веб-портал юридической фирмы по международной торговле и арбитражу',
      categoryLabel: 'Юридические порталы',
      badge: 'В эксплуатации',
      shortDesc: 'Престижный портал юридического бюро, оказывающего услуги в сфере международного арбитража, права иностранцев и корпоративного консалтинга.',
      longDesc: 'Инфраструктура, разработанная для Açıkel Law, включает оптимизированные для поисковых систем страницы на турецком языке, онлайн-календарь записи на приём и раздел обмена документами с клиентами.',
      metrics: [
        { label: 'Тип', value: 'Сайт юридической фирмы' },
        { label: 'Язык', value: 'Турецкий' },
        { label: 'Сфера', value: 'Торговля и арбитраж' }
      ],
      features: [
        'Презентация корпоративного юридического департамента и статьи',
        'Форма связи для клиентов и записи на онлайн-консультацию',
        'Современный дизайн Cupertino UI, адаптированный для мобильных устройств',
        'Каналы связи с защитой SSL, соответствующие KVKK (турецкому закону о защите персональных данных)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D-студия карт, градостроительное планирование и ГИС-инженерия в формате SaaS',
      categoryLabel: 'Геодезия и ГИС',
      badge: '3D на базе Three.js',
      shortDesc: 'Облачная платформа для инженерной геодезии, работающая в браузере: расчёт доли участия в перераспределении земель (DOP) по статье 18 турецкого Закона о градостроительстве № 3194, раздел и объединение участков, изъятие земель для общественных нужд, планы высотных отметок и 3D-модели габаритов зданий.',
      longDesc: 'HaritaPlan создана для инженеров-геодезистов, градостроителей и муниципалитетов. Это профессиональная ГИС-экосистема, которая читает и обрабатывает файлы Netcad (.ncn) и AutoCAD (.dxf) прямо в браузере, рассчитывает сборы за регистрацию прав на недвижимость и в один клик формирует официальные ведомости распределения.',
      metrics: [
        { label: 'Тема', value: 'Перераспределение земель' },
        { label: 'Файлы', value: 'Netcad и DXF' },
        { label: 'Вид', value: '3D в браузере' }
      ],
      features: [
        'Перераспределение земель по статье 18 Закона № 3194 и автоматический расчёт доли участия в перераспределении (DOP)',
        '3D-студия карт: габариты зданий, анализ инсоляции и теней, поперечный разрез',
        'Двусторонняя конвертация файлов Netcad (.NCN) и AutoCAD (.DXF)',
        'Изъятие земель, реновация городской застройки (протокол «50 % + 1») и коммерческие предложения на бланке HKMO (Палаты инженеров-геодезистов и кадастровых инженеров)'
      ]
    },
    'panelde-saas': {
      tagline: 'Развитый мультитенантный портал для недвижимости, объявлений и корпоративного управления',
      categoryLabel: 'Порталы управления',
      badge: 'Мультитенантная архитектура',
      shortDesc: 'Платформа, объединяющая порталы объявлений, CRM, подбор объектов по запросам клиентов и бухгалтерию; независимые друг от друга офисы и агентства управляются на единой инфраструктуре.',
      longDesc: 'Panelde — мультитенантная корпоративная платформа, работающая на Express 4 API, Next.js App Router и мобильной инфраструктуре React Native. Включает обмен сообщениями в реальном времени на сокетах, архитектуру данных MariaDB/Sequelize и серверный слой, работающий под IIS (iisnode).',
      metrics: [
        { label: 'Пользователи', value: 'Агентства недвижимости' },
        { label: 'Архитектура', value: 'Мультитенантная' },
        { label: 'Охват', value: 'Объявления и работа офиса' }
      ],
      features: [
        'Мультитенантная (Multi-Tenant) консоль управления объявлениями, портфелем и филиалами',
        'Интеллектуальный алгоритм подбора недвижимости по запросам клиентов',
        'Встроенный виртуальный POS, приём платежей, учёт взаиморасчётов и автоматические электронные счета',
        'Полная синхронизация веба, мобильных приложений (Expo / React Native) и RESTful API'
      ]
    },
    'samatya-mezecisi': {
      tagline: 'B2B- и B2C-интернет-торговля деликатесами, QR-меню и платформа заказов',
      categoryLabel: 'SaaS для еды и ресторанов',
      badge: 'B2B + B2C + QR',
      shortDesc: 'Платформа интернет-торговли и ресторана на собственном домене заведения, которая объединяет оптовую и розничную продажу деликатесных мезе, QR-меню, онлайн-заказ и отслеживание заказов.',
      longDesc: 'Платформа, специально разработанная для Tarihi Samatya Mezecisi, — система интернет-торговли на Next.js 16: сквозное тестирование с помощью Playwright, вход через Google, QR-меню, онлайн-заказ, кухонный экран заказов со звуковым сигналом и отслеживание заказов.',
      metrics: [
        { label: 'Продажи', value: 'B2B + B2C' },
        { label: 'Меню', value: 'QR-меню' },
        { label: 'Заказы', value: 'Онлайн-заказ' }
      ],
      features: [
        'Модуль оптовых B2B-поставок для ресторанов и отелей и розничных B2C-продаж деликатесов',
        'Меню по QR-коду на столике и кухонный экран заказов со звуковым сигналом',
        'Управление товарами, категориями и остатками; страница отслеживания заказа для клиентов',
        'Вход через Google в один клик и онлайн-оплата картой'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'Анализ кожи и ИИ-консультант, B2B-продажи для дилеров и интернет-торговля с инфлюенсерами',
      categoryLabel: 'Интернет-торговля и ИИ',
      badge: 'Анализ кожи и ИИ-консультант',
      shortDesc: 'Система интернет-торговли косметикой: инструмент анализа кожи, который подбирает подходящие средства по загруженной фотографии и короткой анкете, чат с ИИ-консультантом, матрица скидок для дилеров и партнёрская сеть инфлюенсеров.',
      longDesc: 'Проект Flamantyou — сквозная система интернет-торговли для косметического бренда, включающая Next.js, Express, Prisma ORM и мобильное приложение. Предлагает дневник состояния кожи, дилерские цены и интеграцию со службой доставки.',
      metrics: [
        { label: 'Тип', value: 'Интернет-магазин' },
        { label: 'Функция', value: 'Анализ кожи и ИИ-консультант' },
        { label: 'Канал', value: 'Дилеры и инфлюенсеры' }
      ],
      features: [
        'Анализ кожи по загруженной фотографии и короткой анкете, подбор подходящих средств и чат с ИИ-консультантом',
        'Персональные ссылки для инфлюенсеров и учёт комиссий (партнёрская программа)',
        'B2B-портал корпоративных дилеров: скидки и виртуальный POS с рассрочкой',
        'Интеграция с Yurtiçi Kargo, ссылки для отслеживания отправлений и SMS-уведомления'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Аренда вилл и яхт в Бодруме, сайт бронирования трансферов',
      categoryLabel: 'Туризм и бронирование',
      badge: 'Многоязычное бронирование',
      shortDesc: 'Многоязычный сайт бронирования, объединяющий аренду вилл, чартер яхт и заявки на трансфер в Бодруме.',
      longDesc: 'Многоязычный сайт бронирования, разработанный для услуг аренды вилл, чартера яхт и трансфера в Бодруме.',
      metrics: [
        { label: 'Тип', value: 'Аренда вилл и яхт' },
        { label: 'Услуга', value: 'Трансфер' },
        { label: 'Регион', value: 'Бодрум' }
      ],
      features: [
        'Аренда вилл',
        'Чартер яхт',
        'Заявки на бронирование трансфера',
        'Многоязычный интерфейс'
      ],
      techStack: ['Многоязычный сайт']
    },
    'dmyacht': {
      tagline: 'Маркетплейс аренды яхт, гулетов и морских прогулок',
      categoryLabel: 'Туризм и маркетплейс',
      badge: 'Бронирование на 6 языках',
      shortDesc: 'Платформа аренды судов, которая собирает в одном месте почасовую, посуточную и понедельную аренду яхт, голубой круиз на гулете и однодневные морские прогулки в Бодруме, Гёджеке, Фетхие и Мармарисе.',
      longDesc: 'DMyacht — маркетплейс, где компании-судовладельцы публикуют объявления, а гости проверяют доступность и бронируют онлайн. Гость указывает маршрут и бюджет, а компании региона присылают предложения. Есть поиск по карте, морской прогноз погоды (ветер, дождь, волны), панель управления для компаний и интерфейс на турецком, английском, немецком, русском и арабском языках.',
      metrics: [
        { label: 'Тип', value: 'Маркетплейс аренды яхт' },
        { label: 'Языки', value: 'TR / EN / DE / RU / AR / FR' },
        { label: 'Регион', value: 'Эгеида и Средиземноморье' }
      ],
      features: [
        'Объявления о почасовой, посуточной и понедельной аренде, голубых круизах и однодневных морских прогулках',
        'Обратный маркетплейс: «Опишите маршрут — компании пришлют предложения»',
        'Поиск по карте и морской прогноз погоды (ветер, дождь, волны)',
        'Панель компании, оплата с 3D Secure и цифровой посадочный талон'
      ],
      techStack: ['Next.js', 'React', 'Интеграция карт', 'Оплата с 3D Secure', '5 языков (включая RTL)']
    },
    'kenangumusten': {
      tagline: 'Сайт юридического и консалтингового бюро, клиентский портал',
      categoryLabel: 'Юридические порталы',
      badge: '5 языков (TR/EN/DE/RU/AR)',
      shortDesc: 'Корпоративный сайт на пяти языках и клиентский портал для адвокатского бюро в Стамбуле, которое работает в сфере торгового и корпоративного права, исполнительного производства и банкротства, трудового права, недвижимости, договоров и уголовного права.',
      longDesc: 'Сайт разработан для юридического и консалтингового бюро Av. Kenan Gümüşten. Разделы о направлениях практики, модели корпоративного консультирования, порядке работы и частых вопросах представлены на турецком, английском, немецком, русском и арабском языках. Клиенты могут войти в портал, а посетители — запросить встречу через форму заявки на консультацию.',
      metrics: [
        { label: 'Тип', value: 'Сайт юридической фирмы' },
        { label: 'Языки', value: 'TR / EN / DE / RU / AR' },
        { label: 'Раздел', value: 'Клиентский портал' }
      ],
      features: [
        'Корпоративные страницы на пяти языках: TR, EN, DE, RU и AR (арабский — справа налево)',
        'Вход в клиентский портал',
        'Форма заявки на консультацию и планирование встречи',
        'Разделы «Направления практики», «Порядок работы» и «Частые вопросы»'
      ],
      techStack: ['Next.js', 'React', 'Tailwind CSS', '5 языков (включая RTL)']
    },
    'otel-asistani': {
      name: 'Ассистент отеля',
      tagline: 'Круглосуточная ИИ-стойка регистрации для сайта отеля и WhatsApp',
      categoryLabel: 'Туризм и бронирование',
      badge: 'Живое демо',
      shortDesc: 'Ассистент, который отвечает на вопросы гостя на его языке, получает цены и доступность из системы бронирования и направляет на страницу бронирования. Вы можете сразу попробовать его на вымышленном отеле-примере.',
      longDesc: 'Ассистент отеля отвечает на основе базы знаний, утверждённой отелем; цены и доступность он не придумывает сам, а передаёт из системы бронирования. Он не создаёт бронирования и не запрашивает данные карты: направляет гостя на собственную страницу бронирования отеля, а запрос, на который не может ответить, с явного согласия гостя передаёт команде. Демо работает на вымышленном отеле Pati Koy и примерных данных о ценах.',
      metrics: [
        { label: 'Тип', value: 'Ассистент для гостей' },
        { label: 'Канал', value: 'Сайт и WhatsApp' },
        { label: 'Языки', value: 'TR / EN / DE / RU / AR' }
      ],
      features: [
        'Актуальные цены по датам и числу гостей, карточки номеров с фотографиями',
        'Отвечает только по базе знаний отеля; то, чего не знает, передаёт команде',
        'Добавляется на существующий сайт одной строкой кода, интерфейс на 5 языках',
        'Панель управления: диалоги, вопросы без ответа, еженедельный отчёт'
      ]
    }
  },

  ar: {
    'kglex-hukuk': {
      tagline: 'روبوت UYAP، متابعة الدعاوى والتنفيذ، ومساعد قانوني بالذكاء الاصطناعي',
      categoryLabel: 'التقنيات القانونية',
      badge: 'قيد التشغيل الفعلي',
      shortDesc: 'منظومة LegalTech SaaS من الجيل الجديد تجمع تحت سقف واحد أتمتة نظام UYAP (النظام الوطني للمعلوماتية القضائية في تركيا)، ومتابعة ملفات التنفيذ والدعاوى، وبوابة الموكلين، والوساطة، ومحاسبة مكاتب المحاماة.',
      longDesc: 'KGLEX منصة متكاملة لإدارة العمل القانوني موجّهة للمحامين والإدارات القانونية في الشركات؛ تؤتمت الاستعلامات في نظام UYAP (النظام الوطني للمعلوماتية القضائية في تركيا)، وتتابع الجلسات والتبليغات الرسمية، وتبحث في التشريعات والاجتهادات القضائية بالذكاء الاصطناعي. تُستخدم عبر واجهة الويب وتطبيق الهاتف المحمول وروبوت يعمل على حاسوب المكتب.',
      metrics: [
        { label: 'المستخدمون', value: 'مكاتب المحاماة' },
        { label: 'النطاق', value: 'متابعة الدعاوى والتنفيذ' },
        { label: 'الوصول', value: 'متصفح الويب' }
      ],
      features: [
        'روبوت UYAP ذاتي التشغيل لفحص المستندات والتبليغات والملفات فور صدورها',
        'إدارة ملفات التنفيذ والدعاوى، وأجندة جلسات بالمواعيد النهائية، وتذكير عبر الرسائل القصيرة والبريد الإلكتروني',
        'بوابة الموكلين لمشاركة الملفات بأمان والتحصيل عبر نقطة بيع افتراضية',
        'تكامل مع الوساطة وشبكة إنابة المحامين، ودعم البريد الإلكتروني المسجّل (KEP) والتوقيع الإلكتروني عبر الهاتف المحمول'
      ]
    },
    'hgavukatlik': {
      tagline: 'أخبار قانونية ونشرة الجريدة الرسمية وأدلة البرمجيات القانونية',
      categoryLabel: 'موقع محتوى قانوني',
      badge: 'مرتبط بـ KGLEX',
      shortDesc: 'موقع محتوى للمحامين يقدّم الأخبار القانونية الحديثة ونشرة الجريدة الرسمية وأدوات حساب ونماذج عرائض. يطوّره YSNSOFT، كما أن KGLEX المذكور في محتواه من منتجات YSNSOFT، ويصرّح الموقع بهذه العلاقة بوضوح.',
      longDesc: 'HG Hukuk Gündem موقع محتوى قانوني مبني على Next.js ومنشور على hgavukatlik.com: أخبار، وملخصات الجريدة الرسمية ومحكمة النقض، وأدوات حساب، ونماذج عرائض، وأدلة لاختيار برمجيات مكاتب المحاماة. ولأن YSNSOFT، مطوّر KGLEX، هو من يطوّره، تعرض كل صفحة إفصاحًا عن هذه العلاقة.',
      metrics: [
        { label: 'النوع', value: 'موقع محتوى قانوني' },
        { label: 'المحتوى', value: 'أخبار وأدلة' },
        { label: 'العلاقة', value: 'KGLEX (YSNSOFT)' }
      ],
      features: [
        'أخبار قانونية ونشرة الجريدة الرسمية',
        'أدوات حساب ونماذج عرائض',
        'أدلة لاختيار برمجيات مكاتب المحاماة',
        'إفصاح عن علاقة KGLEX / YSNSOFT في كل صفحة'
      ]
    },
    'acikellaw': {
      tagline: 'بوابة ويب لمكتب محاماة متخصص في التجارة الدولية والتحكيم',
      categoryLabel: 'البوابات القانونية',
      badge: 'قيد التشغيل الفعلي',
      shortDesc: 'بوابة مرموقة لمكتب محاماة يقدّم خدمات التحكيم الدولي وقانون الأجانب والاستشارات المؤسسية.',
      longDesc: 'تتضمن هذه البنية، التي طُوّرت لصالح Açıkel Law، صفحات باللغة التركية متوافقة مع محركات البحث، وتقويمًا لحجز المواعيد عبر الإنترنت، ومساحة لمشاركة مستندات الموكلين.',
      metrics: [
        { label: 'النوع', value: 'موقع مكتب محاماة' },
        { label: 'اللغة', value: 'التركية' },
        { label: 'المجال', value: 'التجارة والتحكيم' }
      ],
      features: [
        'تعريف بالقسم القانوني المؤسسي مع المقالات',
        'نموذج تواصل للموكلين وحجز موعد استشارة عبر الإنترنت',
        'تصميم عصري بواجهة Cupertino UI متوافق مع الهاتف المحمول',
        'قنوات تواصل مؤمّنة بـ SSL ومتوافقة مع KVKK (قانون حماية البيانات الشخصية التركي)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: 'استوديو خرائط ثلاثي الأبعاد، وتخطيط عمراني، وهندسة نظم المعلومات الجغرافية بنموذج SaaS',
      categoryLabel: 'المساحة ونظم GIS',
      badge: 'ثلاثي الأبعاد عبر Three.js',
      shortDesc: 'منصة سحابية لهندسة المساحة تعمل في المتصفح؛ تحسب حصة المشاركة في التنظيم (DOP) وفق المادة 18 من قانون الإعمار التركي رقم 3194، وتنجز إفراز العقارات وتوحيدها، ونزع الملكية، ومخططات المناسيب، والحدود الحجمية للمباني بالأبعاد الثلاثة.',
      longDesc: 'صُمّمت HaritaPlan لمهندسي المساحة ومخططي المدن والبلديات، وهي منظومة احترافية لنظم المعلومات الجغرافية تقرأ ملفات Netcad (.ncn) و AutoCAD (.dxf) وتعالجها مباشرة في المتصفح، وتحسب رسوم السجل العقاري، وتُصدر جداول التوزيع الرسمية بنقرة واحدة.',
      metrics: [
        { label: 'الموضوع', value: 'إعادة تنظيم الأراضي' },
        { label: 'الملفات', value: 'Netcad و DXF' },
        { label: 'العرض', value: 'ثلاثي الأبعاد في المتصفح' }
      ],
      features: [
        'إعادة تنظيم الأراضي وفق المادة 18 من القانون رقم 3194 مع الحساب الآلي لحصة المشاركة في التنظيم (DOP)',
        'استوديو خرائط ثلاثي الأبعاد للحدود الحجمية للمباني، وتحليل الشمس والظل، والمقطع العرضي',
        'تحويل الملفات في الاتجاهين بين Netcad (.NCN) و AutoCAD (.DXF)',
        'نزع الملكية، والتحول الحضري (بروتوكول 50%+1)، وعروض أسعار بترويسة HKMO (غرفة مهندسي المساحة والكاداسترو)'
      ]
    },
    'panelde-saas': {
      tagline: 'بوابة متطورة متعددة المستأجرين لإدارة العقارات والإعلانات والمؤسسات',
      categoryLabel: 'بوابات الإدارة',
      badge: 'بنية متعددة المستأجرين',
      shortDesc: 'منصة لبوابات الإعلانات وإدارة علاقات العملاء (CRM) ومطابقة طلبات العملاء والمحاسبة، تُدار فيها المكاتب والوكالات المستقلة من بنية واحدة.',
      longDesc: 'Panelde منصة مؤسسية متعددة المستأجرين تعمل على Express 4 API و Next.js App Router وبنية الهاتف المحمول React Native. تضم مراسلة فورية قائمة على المقابس (sockets)، وبنية بيانات MariaDB/Sequelize، وطبقة خادم تعمل على IIS (iisnode).',
      metrics: [
        { label: 'المستخدمون', value: 'مكاتب العقارات' },
        { label: 'البنية', value: 'متعددة المستأجرين' },
        { label: 'النطاق', value: 'الإعلانات وإدارة المكتب' }
      ],
      features: [
        'لوحة تحكم متعددة المستأجرين (Multi-Tenant) لإدارة الإعلانات والمحفظة العقارية والفروع',
        'خوارزمية ذكية لمطابقة طلبات العملاء مع العقارات',
        'نقطة بيع افتراضية متكاملة، وتحصيل، ومتابعة الحسابات الجارية، وفواتير إلكترونية آلية',
        'مزامنة كاملة بين الويب والهاتف المحمول (Expo / React Native) و RESTful API'
      ]
    },
    'samatya-mezecisi': {
      tagline: 'تجارة إلكترونية B2B و B2C للأغذية الفاخرة، وقائمة QR، ومنصة طلبات',
      categoryLabel: 'SaaS للأغذية والمطاعم',
      badge: 'B2B + B2C + QR',
      shortDesc: 'منصة تجارة إلكترونية ومطعم على النطاق الخاص بالمنشأة تجمع بين بيع المزة الفاخرة بالجملة والتجزئة، وقائمة QR، والطلب عبر الإنترنت، وتتبّع الطلبات.',
      longDesc: 'المنصة المطوَّرة خصيصًا لـ Tarihi Samatya Mezecisi نظام تجارة إلكترونية مبني على Next.js 16، اختُبر من البداية إلى النهاية بواسطة Playwright، ويوفّر تسجيل الدخول عبر Google وقائمة QR والطلب عبر الإنترنت وشاشة طلبات للمطبخ بتنبيه صوتي وتتبّع الطلبات.',
      metrics: [
        { label: 'البيع', value: 'B2B + B2C' },
        { label: 'القائمة', value: 'قائمة QR' },
        { label: 'الطلبات', value: 'طلب عبر الإنترنت' }
      ],
      features: [
        'وحدة توريد بالجملة B2B للمطاعم والفنادق وبيع الأغذية الفاخرة للأفراد B2C',
        'قائمة تُفتح برمز QR على الطاولة وشاشة طلبات للمطبخ بتنبيه صوتي',
        'إدارة المنتجات والفئات والمخزون، وصفحة تتبّع الطلب للعملاء',
        'تسجيل الدخول عبر Google بنقرة واحدة والدفع بالبطاقة عبر الإنترنت'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'تحليل البشرة ومستشار بالذكاء الاصطناعي، وتجارة إلكترونية للموزعين B2B والمؤثرين',
      categoryLabel: 'التجارة الإلكترونية و AI',
      badge: 'تحليل البشرة ومستشار AI',
      shortDesc: 'نظام تجارة إلكترونية لمستحضرات التجميل يضم أداة لتحليل البشرة تقترح المنتجات المناسبة اعتمادًا على صورة مرفوعة واستبيان قصير، ومحادثة مع مستشار بالذكاء الاصطناعي، ومصفوفة خصومات للموزعين، وشبكة تسويق بالعمولة للمؤثرين.',
      longDesc: 'مشروع Flamantyou نظام تجارة إلكترونية متكامل من البداية إلى النهاية طُوّر لعلامة مستحضرات تجميل، ويشمل Next.js و Express و Prisma ORM وتطبيقًا للهاتف المحمول. يوفّر متابعة يوميات البشرة، وأسعار الموزعين، وتكاملًا مع شركة الشحن.',
      metrics: [
        { label: 'النوع', value: 'تجارة إلكترونية' },
        { label: 'الميزة', value: 'تحليل البشرة ومستشار AI' },
        { label: 'القناة', value: 'الموزعون والمؤثرون' }
      ],
      features: [
        'تحليل البشرة عبر صورة مرفوعة واستبيان قصير، واقتراح المنتجات المناسبة، ومحادثة مع مستشار بالذكاء الاصطناعي',
        'نظام روابط خاصة بالمؤثرين وتتبّع العمولات (Affiliate)',
        'بوابة B2B لخصومات الموزعين المؤسسيين ونقطة بيع افتراضية بالتقسيط',
        'تكامل مع Yurtiçi Kargo وروابط تتبّع الشحنات وإشعارات SMS'
      ]
    },
    'bodrum-luxury': {
      tagline: 'تأجير الفلل واليخوت في بودروم وموقع لحجز خدمات النقل',
      categoryLabel: 'السياحة والحجوزات',
      badge: 'حجز متعدد اللغات',
      shortDesc: 'موقع حجز متعدد اللغات يجمع تأجير الفلل وتأجير اليخوت وطلبات النقل في بودروم في مكان واحد.',
      longDesc: 'موقع حجز متعدد اللغات طُوّر لخدمات تأجير الفلل وتأجير اليخوت والنقل في بودروم.',
      metrics: [
        { label: 'النوع', value: 'تأجير الفلل واليخوت' },
        { label: 'الخدمة', value: 'النقل' },
        { label: 'المنطقة', value: 'بودروم' }
      ],
      features: [
        'تأجير الفلل',
        'تأجير اليخوت',
        'طلبات حجز النقل',
        'واجهة متعددة اللغات'
      ],
      techStack: ['موقع متعدد اللغات']
    },
    'dmyacht': {
      tagline: 'سوق إلكتروني لتأجير اليخوت وقوارب الغوليت والجولات البحرية',
      categoryLabel: 'السياحة والسوق الإلكتروني',
      badge: 'حجز بـ 6 لغات',
      shortDesc: 'منصة لتأجير القوارب تجمع في مكان واحد تأجير اليخوت بالساعة واليوم والأسبوع، والرحلة الزرقاء على متن قوارب الغوليت، والجولات البحرية اليومية في بودروم وغوجك وفتحية ومرمريس.',
      longDesc: 'DMyacht سوق إلكتروني تنشر فيه شركات القوارب إعلاناتها، ويطّلع فيه الضيوف على التوافر ويحجزون عبر الإنترنت. يكتب الضيف مساره وميزانيته فترسل إليه شركات المنطقة عروضها. يتضمن البحث عبر الخريطة، وحالة الطقس في البحر (الرياح والأمطار والأمواج)، ولوحة إدارة للشركات، وواجهة بالتركية والإنجليزية والألمانية والروسية والعربية.',
      metrics: [
        { label: 'النوع', value: 'سوق تأجير القوارب' },
        { label: 'اللغات', value: 'TR / EN / DE / RU / AR / FR' },
        { label: 'المنطقة', value: 'إيجة والمتوسط' }
      ],
      features: [
        'إعلانات التأجير بالساعة واليوم والأسبوع، والرحلة الزرقاء، والجولات البحرية اليومية',
        'مسار السوق العكسي: «اكتب مسارك ودع الشركات تقدّم عروضها»',
        'البحث عبر الخريطة وحالة الطقس في البحر (الرياح والأمطار والأمواج)',
        'لوحة الشركة، والدفع عبر 3D Secure، وبطاقة صعود رقمية'
      ],
      techStack: ['Next.js', 'React', 'تكامل الخرائط', 'الدفع عبر 3D Secure', '5 لغات (تشمل RTL)']
    },
    'kenangumusten': {
      tagline: 'موقع مكتب محاماة واستشارات، وبوابة الموكلين',
      categoryLabel: 'البوابات القانونية',
      badge: '5 لغات (TR/EN/DE/RU/AR)',
      shortDesc: 'موقع مؤسسي بخمس لغات وبوابة موكلين لمكتب محاماة في إسطنبول يعمل في مجالات القانون التجاري وقانون الشركات، والتنفيذ والإفلاس، وقانون العمل، والعقارات، والعقود، والقانون الجنائي.',
      longDesc: 'يعرض الموقع، الذي طُوّر لمكتب Av. Kenan Gümüşten للمحاماة والاستشارات، أقسام مجالات التخصص ونموذج الاستشارات المؤسسية وآلية العمل والأسئلة الشائعة بالتركية والإنجليزية والألمانية والروسية والعربية. يستطيع الموكلون الدخول إلى البوابة، ويستطيع الزوار طلب لقاء عبر نموذج طلب الاستشارة.',
      metrics: [
        { label: 'النوع', value: 'موقع مكتب محاماة' },
        { label: 'اللغات', value: 'TR / EN / DE / RU / AR' },
        { label: 'القسم', value: 'بوابة الموكلين' }
      ],
      features: [
        'صفحات مؤسسية بخمس لغات: TR و EN و DE و RU و AR (العربية من اليمين إلى اليسار)',
        'تسجيل الدخول إلى بوابة الموكلين',
        'نموذج طلب استشارة وتحديد موعد اللقاء',
        'أقسام مجالات التخصص وآلية العمل والأسئلة الشائعة'
      ],
      techStack: ['Next.js', 'React', 'Tailwind CSS', '5 لغات (تشمل RTL)']
    },
    'otel-asistani': {
      name: 'مساعد الفندق',
      tagline: 'استقبال بالذكاء الاصطناعي على مدار الساعة لموقع الفندق و WhatsApp',
      categoryLabel: 'السياحة والحجوزات',
      badge: 'عرض تجريبي حي',
      shortDesc: 'مساعد يجيب عن أسئلة الضيف بلغته، ويأخذ الأسعار والتوافر من نظام الحجز، ويوجّه الضيف إلى صفحة الحجز. يمكنكم تجربته فورًا على فندق نموذجي خيالي.',
      longDesc: 'يجيب مساعد الفندق من قاعدة المعرفة التي اعتمدها الفندق؛ لا يختلق الأسعار ولا التوافر بل ينقلها من نظام الحجز. لا ينشئ حجوزات ولا يطلب بيانات البطاقة؛ بل يوجّه الضيف إلى صفحة الحجز الخاصة بالفندق، ويحيل الطلب الذي لا يستطيع الإجابة عنه إلى الفريق بموافقة صريحة. يعمل العرض التجريبي على فندق Pati Koy الخيالي وببيانات أسعار نموذجية.',
      metrics: [
        { label: 'النوع', value: 'مساعد النزلاء' },
        { label: 'القناة', value: 'الويب و WhatsApp' },
        { label: 'اللغات', value: 'TR / EN / DE / RU / AR' }
      ],
      features: [
        'أسعار حية بحسب التاريخ وعدد الأشخاص، وبطاقات غرف مصوّرة',
        'يجيب من قاعدة معرفة الفندق فقط، ويحيل ما لا يعرفه إلى الفريق',
        'يُضاف إلى الموقع القائم بسطر واحد من الكود، وواجهة بـ 5 لغات',
        'لوحة الإدارة: المحادثات، والأسئلة غير المجاب عنها، والتقرير الأسبوعي'
      ]
    }
  }
};
