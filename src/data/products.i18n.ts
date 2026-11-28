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
      longDesc: 'KGLEX is an integrated legal practice management platform for lawyers and corporate legal departments. It makes queries on UYAP (Turkey’s national judiciary e-filing system) autonomous, does not miss hearings or official service of documents, and uses AI to search legislation and case law. It runs 24/7 across web, mobile and background robot agents.',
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
      tagline: 'Corporate Law Firm Website, Multilingual Client Portal',
      categoryLabel: 'Law Firm Portals',
      badge: 'Multilingual (TR/EN/DE/AR)',
      shortDesc: 'A prestigious law firm portal built for international arbitration, corporate law and case tracking, where clients review their files securely and pay online.',
      longDesc: 'Developed for HG Avukatlık and Açıkel Law, this system includes a multilingual architecture in English, German, Arabic and Russian, a secure client login area, online approval of powers of attorney and contracts, and an integrated virtual POS collection module.',
      metrics: [
        { label: 'Type', value: 'Law firm website' },
        { label: 'Languages', value: 'TR / EN / DE / AR' },
        { label: 'Section', value: 'Client area' }
      ],
      features: [
        'Multilingual, SEO-Friendly Corporate Pages in TR, EN, DE, AR and RU',
        'Password-Protected Client Portal for Viewing Case Files & Expert Reports',
        'One-Click Online Credit Card Payment of Attorney Fees & Court Fees',
        'Legal Newsletter, Article Publishing Panel and Consultation Request Form'
      ]
    },
    'acikellaw': {
      tagline: 'International Trade & Arbitration Law Firm Web Portal',
      categoryLabel: 'Law Firm Portals',
      badge: 'Live in Production',
      shortDesc: 'A prestigious multilingual law office portal offering international arbitration, immigration law and corporate advisory services.',
      longDesc: 'Developed for Açıkel Law, this infrastructure includes full SEO compatibility in English, German and Russian, an online appointment calendar and a client document sharing area.',
      metrics: [
        { label: 'Type', value: 'Law firm website' },
        { label: 'Languages', value: 'TR / EN / DE' },
        { label: 'Focus', value: 'Trade & arbitration' }
      ],
      features: [
        'Multilingual Corporate Legal Department Presentation and Articles',
        'Client Contact & Online Consultation Appointment Form',
        'Mobile-Friendly Modern Cupertino UI Design',
        'SSL-Secured Communication Channels Compliant with KVKK (Turkey’s Personal Data Protection Law)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D Map Studio, Zoning Planning & GIS Engineering SaaS',
      categoryLabel: 'Surveying & GIS',
      badge: 'Powered by Three.js 3D',
      shortDesc: 'Turkey’s most advanced cloud platform for survey engineering, producing land readjustment contribution share (DOP) calculations under Article 18 of Turkish Zoning Law No. 3194, parcel subdivision, parcel amalgamation, expropriation, spot-height plans and 3D building envelopes.',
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
      shortDesc: 'A platform for listing portals, CRM, client request matching and automated accounting, managed from a single infrastructure for hundreds of independent offices and agencies.',
      longDesc: 'Panelde is a very large multi-tenant enterprise platform running on an Express 4 API, the Next.js App Router and a React Native mobile stack. It features socket-based real-time messaging, a MariaDB/Sequelize data architecture and a high-performance, iisnode-compatible engine.',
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
      shortDesc: 'A full-scope e-commerce solution that combines high-volume cold-chain gourmet meze sales, QR ordering from restaurant tables and real-time courier tracking.',
      longDesc: 'Custom-built for Tarihi Samatya Mezecisi, the platform is a modern Next.js 16 e-commerce ecosystem, tested end to end with Playwright, with Google OAuth integration, QR-code ordering from the table and multi-channel cold-chain logistics tracking.',
      metrics: [
        { label: 'Sales', value: 'B2B + B2C' },
        { label: 'Menu', value: 'QR menu' },
        { label: 'Orders', value: 'Online ordering' }
      ],
      features: [
        'B2B Wholesale Supply for Restaurants/Hotels & B2C Gourmet Retail Module',
        'Contactless QR Menu at the Table with Instant Kitchen Printer and Cash Register Integration',
        'Real-Time Map Tracking of Couriers & Cold-Chain Temperature',
        'One-Click Google Sign-In & Secure Virtual POS with Installment Payments'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'AI-Powered Skin Analysis, B2B Dealer & Influencer E-Commerce',
      categoryLabel: 'E-Commerce & AI',
      badge: 'AI Skin Analysis',
      shortDesc: 'A luxury e-commerce system featuring an AI tool that analyzes the user’s face and produces a personalized product regimen, a dealer discount matrix and an influencer affiliate network.',
      longDesc: 'The Flamantyou project is an end-to-end digital sales engine developed for luxury cosmetics brands, spanning Prisma ORM, Next.js and mobile apps. It offers skin diary tracking, multi-currency support and automated shipping integration.',
      metrics: [
        { label: 'Type', value: 'E-commerce' },
        { label: 'Feature', value: 'AI skin analysis' },
        { label: 'Channel', value: 'Dealers & influencers' }
      ],
      features: [
        'Instant AI Skin Analysis by Camera and a Personalized Care Regimen',
        'Influencer Custom Link & Commission Tracking System (Affiliate)',
        'B2B Corporate Dealer Discount & Installment Virtual POS Portal',
        'Automatic Barcodes for Yurtiçi Kargo & MNG Kargo and Two-Way SMS Notifications'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Bodrum Luxury Villa Rental, VIP Transfer & Concierge Booking',
      categoryLabel: 'Tourism & Booking',
      badge: 'Luxury Segment',
      shortDesc: 'A multilingual booking engine that manages ultra-luxury villa rentals, private yacht charters and VIP transfers in Bodrum, at Mandarin Oriental and in the surrounding bays.',
      longDesc: 'Developed for Bodrum’s most select tourism and real estate operations, this system offers real-time calendar availability, online deposit payments in foreign currency, a VIP vehicle tracking module with route optimization and a multilingual (EN, RU, AR, TR) luxury interface.',
      metrics: [
        { label: 'Type', value: 'Villa & yacht rentals' },
        { label: 'Service', value: 'VIP transfer' },
        { label: 'Region', value: 'Bodrum' }
      ],
      features: [
        'Villa/Yacht Selection on an Interactive Map of Bodrum & the Coastline',
        'Real-Time Booking Calendar & Multi-Currency Support (EUR/USD/GBP/TRY)',
        'Online Package Builder for VIP Chauffeured Transfers and Luxury Boat Tours',
        'Direct Concierge Integration with Mandarin Oriental & Bodrum Marina'
      ]
    },
    'dmyacht': {
      tagline: 'Yacht Charter, Gulet and Boat Tour Marketplace',
      categoryLabel: 'Tourism & Marketplace',
      badge: 'Booking in 5 Languages',
      shortDesc: 'A boat charter platform that brings together hourly, daily and weekly yacht charters, blue cruises by gulet and daily boat tours in Bodrum, Göcek, Fethiye and Marmaris in one place.',
      longDesc: 'DMyacht is a marketplace where boat companies publish their listings and guests check availability and book online. Guests enter their route and budget, and companies in the region send offers. It includes map-based search, marine weather (wind, rain, waves), a company management panel and an interface in Turkish, English, German, Russian and Arabic.',
      metrics: [
        { label: 'Type', value: 'Boat charter marketplace' },
        { label: 'Languages', value: 'TR / EN / DE / RU / AR' },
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
      longDesc: 'KGLEX ist eine integrierte Plattform für das Rechtsmanagement von Anwälten und Rechtsabteilungen von Unternehmen. Sie führt Abfragen in UYAP (dem nationalen elektronischen Justizsystem der Türkei) autonom aus, versäumt keine Verhandlungstermine und amtlichen Zustellungen und durchsucht mit künstlicher Intelligenz Gesetzgebung und Rechtsprechung. Sie arbeitet rund um die Uhr über Web, Mobilgeräte und Roboteragenten im Hintergrund.',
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
      tagline: 'Website für Wirtschaftskanzleien, mehrsprachiges Mandantenportal',
      categoryLabel: 'Kanzleiportale',
      badge: 'Mehrsprachig (TR/EN/DE/AR)',
      shortDesc: 'Ein repräsentatives Kanzleiportal für internationale Schiedsverfahren, Gesellschaftsrecht und Verfahrensverfolgung, in dem Mandanten ihre Akten sicher einsehen und online bezahlen.',
      longDesc: 'Das für HG Avukatlık und Açıkel Law entwickelte System umfasst eine mehrsprachige Architektur in Englisch, Deutsch, Arabisch und Russisch, einen sicheren Login-Bereich für Mandanten, die Online-Bestätigung von Vollmachten und Verträgen sowie ein integriertes Modul für den Zahlungseinzug über virtuelles POS.',
      metrics: [
        { label: 'Art', value: 'Kanzlei-Website' },
        { label: 'Sprachen', value: 'TR / EN / DE / AR' },
        { label: 'Bereich', value: 'Mandantenbereich' }
      ],
      features: [
        'Mehrsprachige, SEO-optimierte Unternehmensseiten in TR, EN, DE, AR und RU',
        'Passwortgeschütztes Mandantenportal zur Einsicht in Akten und Sachverständigengutachten',
        'Online-Zahlung von Anwaltshonorar und Gerichtsgebühren per Kreditkarte mit einem Klick',
        'Rechts-Newsletter, Redaktionsbereich für Fachartikel und Formular für Beratungsanfragen'
      ]
    },
    'acikellaw': {
      tagline: 'Webportal einer Kanzlei für internationales Handels- und Schiedsrecht',
      categoryLabel: 'Kanzleiportale',
      badge: 'Live im Einsatz',
      shortDesc: 'Ein repräsentatives, mehrsprachiges Kanzleiportal mit Leistungen in den Bereichen internationale Schiedsverfahren, Ausländerrecht und Unternehmensberatung.',
      longDesc: 'Die für Açıkel Law entwickelte Infrastruktur umfasst vollständige SEO-Konformität in Englisch, Deutsch und Russisch, einen Online-Terminkalender und einen Bereich für den Austausch von Mandantenunterlagen.',
      metrics: [
        { label: 'Art', value: 'Kanzlei-Website' },
        { label: 'Sprachen', value: 'TR / EN / DE' },
        { label: 'Schwerpunkt', value: 'Handel & Schiedsverfahren' }
      ],
      features: [
        'Mehrsprachige Vorstellung der Rechtsabteilung für Unternehmen und Fachartikel',
        'Kontaktformular für Mandanten und Terminanfrage für die Online-Beratung',
        'Modernes, für Mobilgeräte optimiertes Cupertino-UI-Design',
        'SSL-gesicherte Kommunikationskanäle gemäß KVKK (dem türkischen Datenschutzgesetz)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D-Kartenstudio, Bauleitplanung und GIS-Ingenieurwesen als SaaS',
      categoryLabel: 'Vermessung & GIS',
      badge: 'Mit Three.js in 3D',
      shortDesc: 'Die fortschrittlichste Cloud-Plattform der Türkei für Vermessungsingenieurwesen: Sie berechnet den Umlegungsbeitrag (DOP) nach Art. 18 des türkischen Bebauungsgesetzes Nr. 3194 und erstellt Parzellenteilungen, Parzellenvereinigungen, Enteignungsunterlagen, Höhenpunktpläne und 3D-Gebäudehüllen.',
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
      shortDesc: 'Eine Plattform für Inseratsportale, CRM, den Abgleich von Kundenanfragen und automatisierte Buchhaltung, die für Hunderte unabhängiger Büros und Agenturen über eine einzige Infrastruktur verwaltet wird.',
      longDesc: 'Panelde ist eine sehr umfangreiche mandantenfähige Unternehmensplattform auf Basis einer Express-4-API, des Next.js App Router und einer mobilen React-Native-Infrastruktur. Sie bietet Socket-basiertes Echtzeit-Messaging, eine MariaDB/Sequelize-Datenarchitektur und eine leistungsstarke, iisnode-kompatible Engine.',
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
      shortDesc: 'Eine umfassende E-Commerce-Lösung, die den volumenstarken Verkauf von Feinkost-Meze in der Kühlkette, QR-Bestellungen am Restauranttisch und Kurierverfolgung in Echtzeit verbindet.',
      longDesc: 'Die eigens für Tarihi Samatya Mezecisi entwickelte Plattform ist ein modernes E-Commerce-Ökosystem auf Basis von Next.js 16: mit Playwright durchgängig getestet, mit Google-OAuth-Integration, Bestellung per QR-Code am Tisch und kanalübergreifender Verfolgung der Kühlkettenlogistik.',
      metrics: [
        { label: 'Vertrieb', value: 'B2B + B2C' },
        { label: 'Speisekarte', value: 'QR-Speisekarte' },
        { label: 'Bestellung', value: 'Online-Bestellung' }
      ],
      features: [
        'B2B-Großhandelsbelieferung für Restaurants/Hotels und B2C-Modul für den Feinkostverkauf an Privatkunden',
        'Kontaktlose QR-Speisekarte am Tisch mit direkter Anbindung an Küchendrucker und Kasse',
        'Kurierverfolgung und Überwachung der Kühlkettentemperatur in Echtzeit auf der Karte',
        'Google-Anmeldung mit einem Klick und sicheres virtuelles POS mit Ratenzahlung'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'KI-gestützte Hautanalyse, B2B-Händler- und Influencer-E-Commerce',
      categoryLabel: 'E-Commerce & KI',
      badge: 'KI-Hautanalyse',
      shortDesc: 'Ein Luxus-E-Commerce-System mit einem KI-Werkzeug, das das Gesicht der Nutzerin oder des Nutzers analysiert und eine persönliche Produktempfehlung erstellt, einer Rabattmatrix für Händler und einem Affiliate-Netzwerk für Influencer.',
      longDesc: 'Das Projekt Flamantyou ist eine durchgängige digitale Vertriebsplattform für Luxuskosmetikmarken, die Prisma ORM, Next.js und mobile Apps umfasst. Sie bietet ein Hauttagebuch, mehrere Währungen und eine automatische Versandanbindung.',
      metrics: [
        { label: 'Art', value: 'E-Commerce' },
        { label: 'Funktion', value: 'KI-Hautanalyse' },
        { label: 'Kanal', value: 'Händler & Influencer' }
      ],
      features: [
        'Sofortige KI-Hautanalyse per Kamera und persönlicher Pflegeplan',
        'Individuelle Links für Influencer und Provisionsverfolgung (Affiliate)',
        'B2B-Portal für Händlerrabatte und virtuelles POS mit Ratenzahlung',
        'Automatische Barcodes für Yurtiçi Kargo und MNG Kargo sowie SMS-Benachrichtigungen in beide Richtungen'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Vermietung von Luxusvillen in Bodrum, VIP-Transfer und Concierge-Buchung',
      categoryLabel: 'Tourismus & Buchung',
      badge: 'Luxussegment',
      shortDesc: 'Ein mehrsprachiges Buchungssystem, das die Vermietung von Villen der obersten Luxusklasse, private Yachtcharter und VIP-Transfers in Bodrum, im Mandarin Oriental und in den umliegenden Buchten steuert.',
      longDesc: 'Das für die exklusivsten Tourismus- und Immobilienbetriebe Bodrums entwickelte System bietet Kalenderverfügbarkeit in Echtzeit, Online-Anzahlungen in Fremdwährung, ein Modul zur Verfolgung von VIP-Fahrzeugen mit Routenoptimierung und eine mehrsprachige (EN, RU, AR, TR) Oberfläche im Luxusdesign.',
      metrics: [
        { label: 'Art', value: 'Villen- & Yachtvermietung' },
        { label: 'Leistung', value: 'VIP-Transfer' },
        { label: 'Region', value: 'Bodrum' }
      ],
      features: [
        'Auswahl von Villa/Yacht auf einer interaktiven Karte von Bodrum und der Küste',
        'Buchungskalender in Echtzeit und mehrere Währungen (EUR/USD/GBP/TRY)',
        'Online-Paketkonfigurator für VIP-Transfers mit Chauffeur und luxuriöse Bootstouren',
        'Direkte Concierge-Anbindung an Mandarin Oriental und Bodrum Marina'
      ]
    },
    'dmyacht': {
      tagline: 'Marktplatz für Yachtcharter, Gulets und Bootstouren',
      categoryLabel: 'Tourismus & Marktplatz',
      badge: 'Buchung in 5 Sprachen',
      shortDesc: 'Eine Bootscharter-Plattform, die stunden-, tage- und wochenweise Yachtcharter, Blaue Reisen mit der Gulet und Tagesbootstouren in Bodrum, Göcek, Fethiye und Marmaris an einem Ort bündelt.',
      longDesc: 'DMyacht ist ein Marktplatz, auf dem Bootsunternehmen ihre Angebote veröffentlichen und Gäste die Verfügbarkeit prüfen und online buchen. Der Gast gibt seine Route und sein Budget an, und Unternehmen aus der Region senden Angebote. Enthalten sind eine Kartensuche, das Seewetter (Wind, Regen, Wellen), ein Verwaltungsbereich für Unternehmen sowie eine Oberfläche auf Türkisch, Englisch, Deutsch, Russisch und Arabisch.',
      metrics: [
        { label: 'Art', value: 'Bootscharter-Marktplatz' },
        { label: 'Sprachen', value: 'TR / EN / DE / RU / AR' },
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
      longDesc: 'KGLEX — интегрированная платформа управления юридической практикой для адвокатов и юридических департаментов компаний. Она автономно выполняет запросы в UYAP (национальной системе электронного правосудия Турции), не пропускает заседания и официальные уведомления и с помощью искусственного интеллекта ищет по законодательству и судебной практике. Работает круглосуточно: в вебе, на мобильных устройствах и через фоновых роботов-агентов.',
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
      tagline: 'Корпоративный сайт юридической фирмы, многоязычный клиентский портал',
      categoryLabel: 'Юридические порталы',
      badge: 'Многоязычный (TR/EN/DE/AR)',
      shortDesc: 'Престижный юридический портал, созданный для международного арбитража, корпоративного права и ведения дел: клиенты безопасно просматривают свои дела и платят онлайн.',
      longDesc: 'Система, разработанная для HG Avukatlık и Açıkel Law, включает многоязычную архитектуру на английском, немецком, арабском и русском языках, защищённую зону входа для клиентов, онлайн-подтверждение доверенностей и договоров и встроенный модуль приёма платежей через виртуальный POS.',
      metrics: [
        { label: 'Тип', value: 'Сайт юридической фирмы' },
        { label: 'Языки', value: 'TR / EN / DE / AR' },
        { label: 'Раздел', value: 'Клиентский раздел' }
      ],
      features: [
        'Многоязычные корпоративные страницы с SEO-оптимизацией на TR, EN, DE, AR и RU',
        'Защищённый паролем клиентский портал для просмотра дел и заключений экспертов',
        'Онлайн-оплата адвокатского гонорара и пошлин банковской картой в один клик',
        'Юридический бюллетень, панель публикации статей и форма заявки на консультацию'
      ]
    },
    'acikellaw': {
      tagline: 'Веб-портал юридической фирмы по международной торговле и арбитражу',
      categoryLabel: 'Юридические порталы',
      badge: 'В эксплуатации',
      shortDesc: 'Престижный многоязычный портал юридического бюро, оказывающего услуги в сфере международного арбитража, права иностранцев и корпоративного консалтинга.',
      longDesc: 'Инфраструктура, разработанная для Açıkel Law, включает полную SEO-совместимость на английском, немецком и русском языках, онлайн-календарь записи на приём и раздел обмена документами с клиентами.',
      metrics: [
        { label: 'Тип', value: 'Сайт юридической фирмы' },
        { label: 'Языки', value: 'TR / EN / DE' },
        { label: 'Сфера', value: 'Торговля и арбитраж' }
      ],
      features: [
        'Многоязычная презентация корпоративного юридического департамента и статьи',
        'Форма связи для клиентов и записи на онлайн-консультацию',
        'Современный дизайн Cupertino UI, адаптированный для мобильных устройств',
        'Каналы связи с защитой SSL, соответствующие KVKK (турецкому закону о защите персональных данных)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: '3D-студия карт, градостроительное планирование и ГИС-инженерия в формате SaaS',
      categoryLabel: 'Геодезия и ГИС',
      badge: '3D на базе Three.js',
      shortDesc: 'Самая продвинутая в Турции облачная платформа для инженерной геодезии: расчёт доли участия в перераспределении земель (DOP) по статье 18 турецкого Закона о градостроительстве № 3194, раздел и объединение участков, изъятие земель для общественных нужд, планы высотных отметок и 3D-модели габаритов зданий.',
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
      shortDesc: 'Платформа, объединяющая порталы объявлений, CRM, подбор объектов по запросам клиентов и автоматическую бухгалтерию; сотни независимых офисов и агентств управляются на единой инфраструктуре.',
      longDesc: 'Panelde — очень крупная мультитенантная корпоративная платформа, работающая на Express 4 API, Next.js App Router и мобильной инфраструктуре React Native. Включает обмен сообщениями в реальном времени на сокетах, архитектуру данных MariaDB/Sequelize и высокопроизводительный движок, совместимый с iisnode.',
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
      shortDesc: 'Комплексное решение для интернет-торговли, которое объединяет продажу деликатесных мезе в больших объёмах с соблюдением холодовой цепи, заказы по QR-коду со столика в ресторане и отслеживание курьеров в реальном времени.',
      longDesc: 'Платформа, специально разработанная для Tarihi Samatya Mezecisi, — современная экосистема интернет-торговли на Next.js 16: сквозное тестирование с помощью Playwright, интеграция с Google OAuth, заказ со столика по QR-коду и многоканальное отслеживание логистики холодовой цепи.',
      metrics: [
        { label: 'Продажи', value: 'B2B + B2C' },
        { label: 'Меню', value: 'QR-меню' },
        { label: 'Заказы', value: 'Онлайн-заказ' }
      ],
      features: [
        'Модуль оптовых B2B-поставок для ресторанов и отелей и розничных B2C-продаж деликатесов',
        'Бесконтактное QR-меню на столике с мгновенной передачей заказа на кухонный принтер и кассу',
        'Отслеживание курьеров и температуры холодовой цепи на карте в реальном времени',
        'Вход через Google в один клик и безопасный виртуальный POS с оплатой в рассрочку'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'ИИ-анализ кожи, B2B-продажи для дилеров и интернет-торговля с инфлюенсерами',
      categoryLabel: 'Интернет-торговля и ИИ',
      badge: 'ИИ-анализ кожи',
      shortDesc: 'Система интернет-торговли премиум-класса: ИИ-инструмент, который анализирует лицо пользователя и составляет персональный набор средств, матрица скидок для дилеров и партнёрская сеть инфлюенсеров.',
      longDesc: 'Проект Flamantyou — сквозная платформа цифровых продаж для люксовых косметических брендов, включающая Prisma ORM, Next.js и мобильные приложения. Предлагает дневник состояния кожи, поддержку нескольких валют и автоматическую интеграцию со службами доставки.',
      metrics: [
        { label: 'Тип', value: 'Интернет-магазин' },
        { label: 'Функция', value: 'ИИ-анализ кожи' },
        { label: 'Канал', value: 'Дилеры и инфлюенсеры' }
      ],
      features: [
        'Мгновенный ИИ-анализ кожи по камере и персональная программа ухода',
        'Персональные ссылки для инфлюенсеров и учёт комиссий (партнёрская программа)',
        'B2B-портал корпоративных дилеров: скидки и виртуальный POS с рассрочкой',
        'Автоматические штрихкоды для Yurtiçi Kargo и MNG Kargo и двусторонние SMS-уведомления'
      ]
    },
    'bodrum-luxury': {
      tagline: 'Аренда роскошных вилл в Бодруме, VIP-трансфер и бронирование услуг консьержа',
      categoryLabel: 'Туризм и бронирование',
      badge: 'Люкс-сегмент',
      shortDesc: 'Многоязычная система бронирования, которая управляет арендой вилл ультралюкс-класса, частным чартером яхт и VIP-трансферами в Бодруме, в Mandarin Oriental и окрестных бухтах.',
      longDesc: 'Система разработана для самых элитных туристических компаний и операторов недвижимости Бодрума. Она предлагает календарь доступности в реальном времени, онлайн-оплату задатка в иностранной валюте, модуль отслеживания VIP-автомобилей с оптимизацией маршрутов и многоязычный (EN, RU, AR, TR) интерфейс премиум-класса.',
      metrics: [
        { label: 'Тип', value: 'Аренда вилл и яхт' },
        { label: 'Услуга', value: 'VIP-трансфер' },
        { label: 'Регион', value: 'Бодрум' }
      ],
      features: [
        'Выбор виллы или яхты на интерактивной карте Бодрума и побережья',
        'Календарь бронирования в реальном времени и несколько валют (EUR/USD/GBP/TRY)',
        'Онлайн-конструктор пакетов: VIP-трансфер с личным водителем и роскошные морские прогулки',
        'Прямая интеграция с консьерж-службами Mandarin Oriental и Bodrum Marina'
      ]
    },
    'dmyacht': {
      tagline: 'Маркетплейс аренды яхт, гулетов и морских прогулок',
      categoryLabel: 'Туризм и маркетплейс',
      badge: 'Бронирование на 5 языках',
      shortDesc: 'Платформа аренды судов, которая собирает в одном месте почасовую, посуточную и понедельную аренду яхт, голубой круиз на гулете и однодневные морские прогулки в Бодруме, Гёджеке, Фетхие и Мармарисе.',
      longDesc: 'DMyacht — маркетплейс, где компании-судовладельцы публикуют объявления, а гости проверяют доступность и бронируют онлайн. Гость указывает маршрут и бюджет, а компании региона присылают предложения. Есть поиск по карте, морской прогноз погоды (ветер, дождь, волны), панель управления для компаний и интерфейс на турецком, английском, немецком, русском и арабском языках.',
      metrics: [
        { label: 'Тип', value: 'Маркетплейс аренды яхт' },
        { label: 'Языки', value: 'TR / EN / DE / RU / AR' },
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
      longDesc: 'KGLEX منصة متكاملة لإدارة العمل القانوني موجّهة للمحامين والإدارات القانونية في الشركات؛ تنفّذ الاستعلامات في نظام UYAP (النظام الوطني للمعلوماتية القضائية في تركيا) بصورة ذاتية، ولا تفوّت الجلسات ولا التبليغات الرسمية، وتبحث في التشريعات والاجتهادات القضائية بالذكاء الاصطناعي. تعمل على مدار الساعة عبر الويب والهاتف المحمول والروبوتات العاملة في الخلفية.',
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
      tagline: 'موقع مؤسسي لمكتب محاماة، وبوابة موكلين متعددة اللغات',
      categoryLabel: 'البوابات القانونية',
      badge: 'متعدد اللغات (TR/EN/DE/AR)',
      shortDesc: 'بوابة قانونية مرموقة طُوّرت للتحكيم الدولي وقانون الشركات ومتابعة الدعاوى، يطّلع فيها الموكلون على ملفاتهم بأمان ويدفعون عبر الإنترنت.',
      longDesc: 'يتضمن هذا النظام، الذي طُوّر لصالح HG Avukatlık و Açıkel Law، بنية متعددة اللغات بالإنجليزية والألمانية والعربية والروسية، ومنطقة دخول آمنة للموكلين، واعتماد الوكالات والعقود عبر الإنترنت، ووحدة تحصيل متكاملة عبر نقطة بيع افتراضية.',
      metrics: [
        { label: 'النوع', value: 'موقع مكتب محاماة' },
        { label: 'اللغات', value: 'TR / EN / DE / AR' },
        { label: 'القسم', value: 'منطقة الموكلين' }
      ],
      features: [
        'صفحات مؤسسية متعددة اللغات ومتوافقة مع SEO بلغات TR و EN و DE و AR و RU',
        'بوابة موكلين محمية بكلمة مرور لعرض الملفات وتقارير الخبراء',
        'دفع أتعاب المحاماة والرسوم عبر الإنترنت ببطاقة الائتمان بنقرة واحدة',
        'نشرة قانونية، ولوحة لنشر المقالات، ونموذج طلب استشارة'
      ]
    },
    'acikellaw': {
      tagline: 'بوابة ويب لمكتب محاماة متخصص في التجارة الدولية والتحكيم',
      categoryLabel: 'البوابات القانونية',
      badge: 'قيد التشغيل الفعلي',
      shortDesc: 'بوابة مرموقة متعددة اللغات لمكتب محاماة يقدّم خدمات التحكيم الدولي وقانون الأجانب والاستشارات المؤسسية.',
      longDesc: 'تتضمن هذه البنية، التي طُوّرت لصالح Açıkel Law، توافقًا كاملًا مع SEO باللغات الإنجليزية والألمانية والروسية، وتقويمًا لحجز المواعيد عبر الإنترنت، ومساحة لمشاركة مستندات الموكلين.',
      metrics: [
        { label: 'النوع', value: 'موقع مكتب محاماة' },
        { label: 'اللغات', value: 'TR / EN / DE' },
        { label: 'المجال', value: 'التجارة والتحكيم' }
      ],
      features: [
        'تعريف متعدد اللغات بالقسم القانوني المؤسسي مع المقالات',
        'نموذج تواصل للموكلين وحجز موعد استشارة عبر الإنترنت',
        'تصميم عصري بواجهة Cupertino UI متوافق مع الهاتف المحمول',
        'قنوات تواصل مؤمّنة بـ SSL ومتوافقة مع KVKK (قانون حماية البيانات الشخصية التركي)'
      ]
    },
    'haritaplan-geoplan': {
      tagline: 'استوديو خرائط ثلاثي الأبعاد، وتخطيط عمراني، وهندسة نظم المعلومات الجغرافية بنموذج SaaS',
      categoryLabel: 'المساحة ونظم GIS',
      badge: 'ثلاثي الأبعاد عبر Three.js',
      shortDesc: 'أكثر منصات هندسة المساحة السحابية تطورًا في تركيا؛ تحسب حصة المشاركة في التنظيم (DOP) وفق المادة 18 من قانون الإعمار التركي رقم 3194، وتنجز إفراز العقارات وتوحيدها، ونزع الملكية، ومخططات المناسيب، والحدود الحجمية للمباني بالأبعاد الثلاثة.',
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
      shortDesc: 'منصة لبوابات الإعلانات وإدارة علاقات العملاء (CRM) ومطابقة طلبات العملاء والمحاسبة الآلية، تُدار من بنية واحدة لمئات المكاتب والوكالات المستقلة.',
      longDesc: 'Panelde منصة مؤسسية ضخمة متعددة المستأجرين تعمل على Express 4 API و Next.js App Router وبنية الهاتف المحمول React Native. تضم مراسلة فورية قائمة على المقابس (sockets)، وبنية بيانات MariaDB/Sequelize، ومحركًا عالي الأداء متوافقًا مع iisnode.',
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
      shortDesc: 'حل متكامل للتجارة الإلكترونية يجمع بين بيع المزة الفاخرة بكميات كبيرة ضمن سلسلة التبريد، وإدارة الطلب من طاولة المطعم عبر رمز QR، وتتبّع المندوبين لحظيًا.',
      longDesc: 'المنصة المطوَّرة خصيصًا لـ Tarihi Samatya Mezecisi منظومة تجارة إلكترونية حديثة مبنية على Next.js 16، اختُبرت من البداية إلى النهاية بواسطة Playwright، وتتكامل مع Google OAuth، وتتيح الطلب من الطاولة برمز QR وتتبّع لوجستيات سلسلة التبريد عبر قنوات متعددة.',
      metrics: [
        { label: 'البيع', value: 'B2B + B2C' },
        { label: 'القائمة', value: 'قائمة QR' },
        { label: 'الطلبات', value: 'طلب عبر الإنترنت' }
      ],
      features: [
        'وحدة توريد بالجملة B2B للمطاعم والفنادق وبيع الأغذية الفاخرة للأفراد B2C',
        'قائمة QR بلا تلامس من الطاولة مع ربط فوري بطابعة المطبخ والصندوق',
        'تتبّع المندوبين ودرجة حرارة سلسلة التبريد على الخريطة في الوقت الفعلي',
        'تسجيل الدخول عبر Google بنقرة واحدة ونقطة بيع افتراضية آمنة تدعم التقسيط'
      ]
    },
    'flamantyou-kozmetik': {
      tagline: 'تحليل البشرة بالذكاء الاصطناعي، وتجارة إلكترونية للموزعين B2B والمؤثرين',
      categoryLabel: 'التجارة الإلكترونية و AI',
      badge: 'تحليل البشرة بـ AI',
      shortDesc: 'نظام تجارة إلكترونية فاخر يضم أداة ذكاء اصطناعي تحلّل وجه المستخدم وتعدّ له وصفة منتجات مخصصة، ومصفوفة خصومات للموزعين، وشبكة تسويق بالعمولة للمؤثرين.',
      longDesc: 'مشروع Flamantyou محرّك مبيعات رقمي متكامل من البداية إلى النهاية طُوّر لعلامات مستحضرات التجميل الفاخرة، ويشمل Prisma ORM و Next.js وتطبيقات الهاتف المحمول. يوفّر متابعة يوميات البشرة، ودعم العملات المتعددة، وتكاملًا آليًا مع شركات الشحن.',
      metrics: [
        { label: 'النوع', value: 'تجارة إلكترونية' },
        { label: 'الميزة', value: 'تحليل البشرة بـ AI' },
        { label: 'القناة', value: 'الموزعون والمؤثرون' }
      ],
      features: [
        'تحليل فوري للبشرة بالذكاء الاصطناعي عبر الكاميرا ووصفة عناية مخصصة',
        'نظام روابط خاصة بالمؤثرين وتتبّع العمولات (Affiliate)',
        'بوابة B2B لخصومات الموزعين المؤسسيين ونقطة بيع افتراضية بالتقسيط',
        'باركود آلي لشركتي Yurtiçi Kargo و MNG Kargo وإشعارات SMS في الاتجاهين'
      ]
    },
    'bodrum-luxury': {
      tagline: 'تأجير الفلل الفاخرة في بودروم، ونقل VIP، وحجز خدمات الكونسيرج',
      categoryLabel: 'السياحة والحجوزات',
      badge: 'الفئة الفاخرة',
      shortDesc: 'محرّك حجز متعدد اللغات يدير تأجير الفلل فائقة الفخامة وتأجير اليخوت الخاصة وخدمات نقل VIP في بودروم و Mandarin Oriental والخلجان المحيطة.',
      longDesc: 'طُوّر هذا النظام لأرقى عمليات السياحة والعقارات في بودروم، ويوفّر توافر التقويم لحظيًا، ودفع العربون عبر الإنترنت بالعملات الأجنبية، ووحدة لتتبّع مركبات VIP مع تحسين المسارات، وواجهة فاخرة متعددة اللغات (EN, RU, AR, TR).',
      metrics: [
        { label: 'النوع', value: 'تأجير الفلل واليخوت' },
        { label: 'الخدمة', value: 'نقل VIP' },
        { label: 'المنطقة', value: 'بودروم' }
      ],
      features: [
        'اختيار الفيلا أو اليخت عبر خريطة تفاعلية لبودروم والشريط الساحلي',
        'تقويم حجوزات في الوقت الفعلي وعملات متعددة (EUR/USD/GBP/TRY)',
        'أداة إلكترونية لتجميع باقات نقل VIP بسائق خاص وجولات القوارب الفاخرة',
        'تكامل مباشر مع خدمات الكونسيرج في Mandarin Oriental و Bodrum Marina'
      ]
    },
    'dmyacht': {
      tagline: 'سوق إلكتروني لتأجير اليخوت وقوارب الغوليت والجولات البحرية',
      categoryLabel: 'السياحة والسوق الإلكتروني',
      badge: 'حجز بـ 5 لغات',
      shortDesc: 'منصة لتأجير القوارب تجمع في مكان واحد تأجير اليخوت بالساعة واليوم والأسبوع، والرحلة الزرقاء على متن قوارب الغوليت، والجولات البحرية اليومية في بودروم وغوجك وفتحية ومرمريس.',
      longDesc: 'DMyacht سوق إلكتروني تنشر فيه شركات القوارب إعلاناتها، ويطّلع فيه الضيوف على التوافر ويحجزون عبر الإنترنت. يكتب الضيف مساره وميزانيته فترسل إليه شركات المنطقة عروضها. يتضمن البحث عبر الخريطة، وحالة الطقس في البحر (الرياح والأمطار والأمواج)، ولوحة إدارة للشركات، وواجهة بالتركية والإنجليزية والألمانية والروسية والعربية.',
      metrics: [
        { label: 'النوع', value: 'سوق تأجير القوارب' },
        { label: 'اللغات', value: 'TR / EN / DE / RU / AR' },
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
