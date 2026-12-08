'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import LiveTrustStrip from '@/components/LiveTrustStrip';
import ProductBentoGrid from '@/components/ProductBentoGrid';
import LiveSiteShowcase from '@/components/LiveSiteShowcase';
import InteractiveSandbox from '@/components/InteractiveSandbox';
import WorkProcess from '@/components/WorkProcess';
import ProjectCalculator from '@/components/ProjectCalculator';
import EngineeringShowcase from '@/components/EngineeringShowcase';
import ComparisonTable from '@/components/ComparisonTable';
import RoiCalculator from '@/components/RoiCalculator';
import MeetingScheduler from '@/components/MeetingScheduler';
import Testimonials from '@/components/Testimonials';
import FaqSection from '@/components/FaqSection';
import Footer from '@/components/Footer';
import ProductModal from '@/components/ProductModal';
import ContactModal from '@/components/ContactModal';
import FloatingActions from '@/components/FloatingActions';
import AiAssistant from '@/components/AiAssistant';
import MobileBottomNav from '@/components/MobileBottomNav';
import Reveal from '@/components/Reveal';
import type { Product } from '@/data/products';
import type { Locale } from '@/i18n/config';
import { useLocale, useProducts } from '@/i18n/I18nProvider';

// İletişim formuna ön doldurulan konu başlıkları
const TOPICS: Record<Locale, { process: string; general: string }> = {
  tr: { process: 'İş Süreci & Proje Başlatma', general: 'Genel Danışmanlık' },
  en: { process: 'Work process & project kickoff', general: 'General consulting' },
  de: { process: 'Ablauf & Projektstart', general: 'Allgemeine Beratung' },
  ru: { process: 'Процесс работы и запуск проекта', general: 'Общая консультация' },
  ar: { process: 'آلية العمل وبدء المشروع', general: 'استشارة عامة' },
};

export default function HomeClient() {
  const locale = useLocale();
  const PRODUCTS = useProducts();
  const topics = TOPICS[locale];
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [prefilledContactProduct, setPrefilledContactProduct] = useState<string>('');

  const handleOpenContact = (productName?: string) => {
    setPrefilledContactProduct(productName || '');
    setContactModalOpen(true);
  };

  const handleSelectProductById = (productId: string) => {
    const prod = PRODUCTS.find(p => p.id === productId);
    if (prod) {
      setSelectedProduct(prod);
    }
  };

  const handleConfigureSubmit = (summary: string) => {
    setPrefilledContactProduct(summary);
    setContactModalOpen(true);
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#0071E3] selection:text-white pb-20 lg:pb-0">
      {/* 1. Frosted Glass Sticky Navbar */}
      <Navbar 
        onOpenContact={handleOpenContact}
        onScrollTo={handleScrollTo}
      />

      {/* 2. Apple Studio Display Hero Section */}
      <Hero 
        onOpenContact={handleOpenContact}
        onScrollTo={handleScrollTo}
        onSelectProduct={handleSelectProductById}
      />

      {/* 2.5. Canlıda Çalışan Projeler Güven Şeridi */}
      <LiveTrustStrip />

      {/* 3. Real Product Bento Grid (KGLEX, HaritaPlan, Panelde, Flamantyou, Samatya, Bodrum) */}
      <Reveal><ProductBentoGrid 
        onSelectProduct={setSelectedProduct}
        onOpenContact={handleOpenContact}
      /></Reveal>

      {/* 4. Canlı Web Siteleri İstasyonu & Cihaz Konsolu */}
      <Reveal><LiveSiteShowcase /></Reveal>

      {/* 5. Live Interactive Experience Simulator */}
      <Reveal><InteractiveSandbox /></Reveal>

      {/* 6. 4-Step Agile Work & Delivery Process */}
      <Reveal><WorkProcess onOpenContact={() => handleOpenContact(topics.process)} /></Reveal>

      {/* 7. Interactive Scope & Cost Configurator */}
      <Reveal><ProjectCalculator 
        onConfigureSubmit={handleConfigureSubmit}
      /></Reveal>

      {/* 8. Sekmeli Mühendislik, Mimari & Teknoloji Vitrini */}
      <Reveal><EngineeringShowcase /></Reveal>

      {/* 9. Comparison Matrix: Traditional Software vs YSNSOFT */}
      <Reveal><ComparisonTable /></Reveal>

      {/* 10. Interactive Financial ROI Simulator */}
      <Reveal><RoiCalculator 
        onOpenContact={handleOpenContact}
      /></Reveal>

      {/* 11. 30-Minute Live 1-on-1 Google Meet Scheduler */}
      <Reveal><MeetingScheduler /></Reveal>

      {/* 12. Client Stories & Ratings */}

      {/* 15. FAQ Accordion */}
      {/* Yalnız müşterinin izin verdiği ve panelde onaylanan gerçek yorumlar; yoksa görünmez */}
      <Reveal><Testimonials /></Reveal>

      <Reveal><FaqSection 
        onOpenContact={() => handleOpenContact(topics.general)}
      /></Reveal>

      {/* 16. Footer & High-Conversion Banner */}
      <Footer 
        onOpenContact={handleOpenContact}
        onScrollTo={handleScrollTo}
      />

      {/* 17. Product Details Sheet Modal */}
      <ProductModal 
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onRequestQuote={handleOpenContact}
      />

      {/* 18. Fast Lead Capture Modal */}
      <ContactModal 
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        prefilledProduct={prefilledContactProduct}
      />

      {/* 19. Floating Fast Action Bar (WhatsApp & Fast Quote) */}
      <FloatingActions 
        onOpenContact={() => handleOpenContact()}
      />

      {/* 20. Apple Intelligence AI Assistant Widget */}
      <AiAssistant />

      {/* 21. Mobil Alt Gezinme Çubuğu */}
      <MobileBottomNav
        onOpenContact={() => handleOpenContact()}
        onScrollTo={handleScrollTo}
      />
    </main>
  );
}
