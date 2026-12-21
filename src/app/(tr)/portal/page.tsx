'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, CheckCircle2, Clock, ShieldCheck,
  FileText, Download, GitCommit, Users, Info,
  Send, Sparkles, Server, Layers, Check
} from 'lucide-react';

interface ProjectMilestone {
  title: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  date: string;
  description: string;
  deliverables: string[];
}

interface ProjectData {
  code: string;
  clientName: string;
  projectName: string;
  category: string;
  overallProgress: number;
  currentSprint: string;
  startDate: string;
  targetLaunch: string;
  techStack: string[];
  team: { name: string; role: string; avatar: string }[];
  milestones: ProjectMilestone[];
  gitActivity: { hash: string; msg: string; time: string; branch: string }[];
  invoices: { no: string; title: string; amount: string; status: 'paid' | 'pending' }[];
}

/**
 * ÖRNEK VERİ. Buradaki müşteriler, ekip, tarihler, fatura numaraları ve tutarlar KURGUSALDIR;
 * hiçbir gerçek müşteriye, projeye veya çalışana karşılık gelmez. Sayfa, hazırlanan müşteri portalının
 * nasıl görüneceğini gösteren bir önizlemedir. Gerçek müşteri adı, gerçek proje alan adı, kullanıcı/sipariş
 * sayısı, uptime oranı gibi ölçülmemiş rakamlar veya gerçek projede olmayan özellikler buraya EKLENMEMELİ.
 */
const mockProjects: Record<string, ProjectData> = {
  'YSN-HUKUK-2026': {
    code: 'YSN-HUKUK-2026',
    clientName: 'Örnek Hukuk Bürosu (kurgusal)',
    projectName: 'Hukuk Bürosu Dava Takip Yazılımı',
    category: 'Hukuk Yazılımı',
    overallProgress: 92,
    currentSprint: 'Sprint 6 / 6 (Canlıya Alım Hazırlığı)',
    startDate: '15 Ağustos 2026',
    targetLaunch: '10 Kasım 2026',
    techStack: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'TypeScript'],
    team: [
      { name: 'Proje Yöneticisi', role: 'Tek iletişim noktanız', avatar: '👤' },
      { name: 'Backend Geliştirici', role: 'API ve veritabanı', avatar: '⚙️' },
      { name: 'Arayüz Geliştirici', role: 'Web arayüzü', avatar: '🎨' }
    ],
    milestones: [
      {
        title: 'İhtiyaç Analizi & Mimari Tasarım',
        status: 'completed',
        date: '20 Ağustos 2026',
        description: 'Büronun dosya takip süreci incelendi, ekranlar ve veri yapısı belirlendi.',
        deliverables: ['Kapsam Belgesi', 'Veritabanı Şeması', 'Ekran Taslakları']
      },
      {
        title: 'Dava & İcra Dosya Takibi',
        status: 'completed',
        date: '10 Eylül 2026',
        description: 'Dosya kartları, duruşma ajandası ve hatırlatmalar tamamlandı.',
        deliverables: ['Dosya Yönetimi', 'Duruşma Ajandası', 'Hatırlatma Bildirimleri']
      },
      {
        title: 'Müvekkil Portalı',
        status: 'completed',
        date: '05 Ekim 2026',
        description: 'Müvekkilin kendi şifresiyle dosya durumunu gördüğü web arayüzü kuruldu.',
        deliverables: ['Müvekkil Girişi', 'Belge Paylaşımı']
      },
      {
        title: 'Test & Canlıya Alım Hazırlığı',
        status: 'in_progress',
        date: '30 Ekim 2026',
        description: 'Uçtan uca testler ve büro ekibiyle kabul testleri sürüyor.',
        deliverables: ['Test Raporu', 'Hata Düzeltmeleri']
      },
      {
        title: 'Canlıya Geçiş & Ekip Eğitimi',
        status: 'upcoming',
        date: '10 Kasım 2026',
        description: 'Büro ekibine kullanım eğitimi ve canlı sisteme geçiş.',
        deliverables: ['Kullanım Kılavuzu', 'Eğitim Oturumu']
      }
    ],
    gitActivity: [
      { hash: 'e9a4f21', msg: 'fix(ajanda): duruşma hatırlatmasında saat dilimi düzeltmesi', time: '2 saat önce', branch: 'main' },
      { hash: '7c8b10d', msg: 'feat(portal): duruşma takvimi için PDF çıktısı', time: '6 saat önce', branch: 'release/v1.0' },
      { hash: '3a1f94e', msg: 'perf(db): dosya numarası araması için indeks', time: '1 gün önce', branch: 'main' }
    ],
    invoices: [
      { no: 'ORNEK-0001', title: 'Geliştirme Bedeli (1. Hakediş)', amount: '₺ 00.000', status: 'paid' },
      { no: 'ORNEK-0002', title: 'Canlıya Alım & Bakım', amount: '₺ 00.000', status: 'pending' }
    ]
  },
  'YSN-HARITA-2026': {
    code: 'YSN-HARITA-2026',
    clientName: 'Örnek Harita Mühendislik (kurgusal)',
    projectName: 'İmar Uygulaması Hesap ve 3D Görüntüleme Yazılımı',
    category: 'Harita & CBS',
    overallProgress: 85,
    currentSprint: 'Sprint 5 / 6 (3D Görüntüleyici & Çıktılar)',
    startDate: '01 Eylül 2026',
    targetLaunch: '25 Kasım 2026',
    techStack: ['Next.js', 'Three.js', 'Leaflet', 'Node.js', 'TypeScript'],
    team: [
      { name: 'Proje Yöneticisi', role: 'Tek iletişim noktanız', avatar: '👤' },
      { name: '3D & Harita Geliştirici', role: 'Görüntüleyici ve hesap modülleri', avatar: '📐' }
    ],
    milestones: [
      {
        title: 'Düzenleme Ortaklık Payı (DOP) Hesap Modülü',
        status: 'completed',
        date: '15 Eylül 2026',
        description: 'DOP hesabı ve dağıtım tabloları oluşturuldu; çıktılar mühendis tarafından kontrol edilir.',
        deliverables: ['DOP Hesap Modülü', 'Dağıtım Tablosu', 'Birim Testleri']
      },
      {
        title: 'DXF Dosya İçe Aktarma',
        status: 'completed',
        date: '08 Ekim 2026',
        description: 'CAD dosyalarının tarayıcıda açılıp parsel verisine dönüştürülmesi sağlandı.',
        deliverables: ['DXF Okuyucu', 'Koordinat Dönüşümü']
      },
      {
        title: '3D Parsel Görüntüleyici',
        status: 'in_progress',
        date: '28 Ekim 2026',
        description: 'Parsel ve bina kütlelerini tarayıcıda 3D gösteren görüntüleyici ekleniyor.',
        deliverables: ['3D Sahne', 'Parsel Kütle Gösterimi']
      },
      {
        title: 'PDF Çıktıları',
        status: 'upcoming',
        date: '15 Kasım 2026',
        description: 'Hesap sonuçlarının yazdırılabilir PDF olarak alınması.',
        deliverables: ['A3/A4 PDF Çıktı']
      }
    ],
    gitActivity: [
      { hash: 'f21a89c', msg: 'feat(cad): düzensiz parsel sınırları için çizgi yumuşatma', time: '4 saat önce', branch: 'feature/cad' },
      { hash: '109dbca', msg: 'fix(dop): yuvarlama hassasiyeti düzeltmesi', time: '1 gün önce', branch: 'main' }
    ],
    invoices: [
      { no: 'ORNEK-0003', title: 'Hesap Modülü (Sprint 1-3)', amount: '₺ 00.000', status: 'paid' },
      { no: 'ORNEK-0004', title: '3D Görüntüleyici & Çıktılar', amount: '₺ 00.000', status: 'pending' }
    ]
  },
  'YSN-EMLAK-2026': {
    code: 'YSN-EMLAK-2026',
    clientName: 'Örnek Emlak Ofisi (kurgusal)',
    projectName: 'Emlak Ofisi İlan ve Müşteri Yönetimi',
    category: 'Emlak Yazılımı',
    overallProgress: 100,
    currentSprint: 'Tamamlandı (Canlıda, Bakım Aşamasında)',
    startDate: '10 Mayıs 2026',
    targetLaunch: '15 Eylül 2026',
    techStack: ['Next.js', 'Express', 'MariaDB', 'Socket.IO'],
    team: [
      { name: 'Proje Yöneticisi', role: 'Tek iletişim noktanız', avatar: '👤' },
      { name: 'Backend Geliştirici', role: 'API ve veritabanı', avatar: '⚙️' }
    ],
    milestones: [
      {
        title: 'Ofis & Kullanıcı Yapısı',
        status: 'completed',
        date: '01 Haziran 2026',
        description: 'Her ofisin kendi kullanıcıları ve yetkileriyle çalıştığı yapı kuruldu.',
        deliverables: ['Ofis Hesapları', 'Rol ve Yetkiler']
      },
      {
        title: 'İlan & Portföy Yönetimi',
        status: 'completed',
        date: '20 Temmuz 2026',
        description: 'İlan girişi, fotoğraf yükleme ve müşteri talebi eşleştirme ekranları tamamlandı.',
        deliverables: ['İlan Yönetimi', 'Talep Eşleştirme']
      },
      {
        title: 'Canlıya Geçiş',
        status: 'completed',
        date: '15 Eylül 2026',
        description: 'Sistem canlıya alındı; bakım ve destek sözleşme kapsamında sürüyor.',
        deliverables: ['Canlı Kurulum', 'Bakım Planı']
      }
    ],
    gitActivity: [
      { hash: 'a1b2c3d', msg: 'chore: bağımlılık güvenlik güncellemeleri', time: '3 gün önce', branch: 'main' }
    ],
    invoices: [
      { no: 'ORNEK-0005', title: 'Geliştirme Bedeli', amount: '₺ 00.000', status: 'paid' }
    ]
  },
  'YSN-SITE-2026': {
    code: 'YSN-SITE-2026',
    clientName: 'Örnek Avukatlık Bürosu (kurgusal)',
    projectName: 'Çok Dilli Kurumsal Web Sitesi',
    category: 'Kurumsal Web Sitesi',
    overallProgress: 96,
    currentSprint: 'Sprint 4 / 4 (Çeviriler & Canlıya Geçiş)',
    startDate: '10 Temmuz 2026',
    targetLaunch: '05 Kasım 2026',
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript'],
    team: [
      { name: 'Proje Yöneticisi', role: 'Tek iletişim noktanız', avatar: '👤' },
      { name: 'Arayüz Geliştirici', role: 'Tasarım ve çok dilli sayfalar', avatar: '🌐' }
    ],
    milestones: [
      {
        title: 'Tasarım & Çok Dilli Yapı',
        status: 'completed',
        date: '25 Temmuz 2026',
        description: 'Sayfa tasarımları onaylandı, dil altyapısı kuruldu.',
        deliverables: ['Tasarım Onayı', 'Dil Altyapısı']
      },
      {
        title: 'İçerik Sayfaları & İletişim Formu',
        status: 'completed',
        date: '15 Ağustos 2026',
        description: 'Uzmanlık alanları, ekip ve sık sorulan sorular sayfaları ile danışmanlık talep formu eklendi.',
        deliverables: ['İçerik Sayfaları', 'Talep Formu']
      },
      {
        title: 'Çeviriler & Arama Motoru Ayarları',
        status: 'completed',
        date: '20 Eylül 2026',
        description: 'Çeviriler yerleştirildi; başlık, açıklama ve site haritası düzenlendi.',
        deliverables: ['Çeviri Kontrolü', 'Site Haritası']
      },
      {
        title: 'Canlıya Geçiş',
        status: 'in_progress',
        date: '02 Kasım 2026',
        description: 'Alan adı yönlendirmesi ve SSL kurulumu yapılıyor.',
        deliverables: ['Alan Adı Yönlendirmesi', 'SSL Kurulumu']
      }
    ],
    gitActivity: [
      { hash: 'b4c5d6e', msg: 'feat(i18n): Almanca ve Arapça yasal uyarı metinleri', time: '1 saat önce', branch: 'main' },
      { hash: '8e9f0a1', msg: 'fix(form): talep formunda telefon doğrulaması', time: '12 saat önce', branch: 'main' }
    ],
    invoices: [
      { no: 'ORNEK-0006', title: 'Tasarım & Geliştirme', amount: '₺ 00.000', status: 'paid' },
      { no: 'ORNEK-0007', title: 'Çeviri & Canlıya Geçiş', amount: '₺ 00.000', status: 'pending' }
    ]
  },
  'YSN-RESTORAN-2026': {
    code: 'YSN-RESTORAN-2026',
    clientName: 'Örnek Restoran (kurgusal)',
    projectName: 'QR Menü & Online Sipariş Sitesi',
    category: 'Restoran & E-Ticaret',
    overallProgress: 100,
    currentSprint: 'Tamamlandı (Canlıda, Bakım Aşamasında)',
    startDate: '10 Haziran 2026',
    targetLaunch: '15 Ekim 2026',
    techStack: ['Next.js', 'React', 'Node.js', 'Tailwind CSS'],
    team: [
      { name: 'Proje Yöneticisi', role: 'Tek iletişim noktanız', avatar: '👤' },
      { name: 'Web Geliştirici', role: 'Menü, sipariş ve yönetim paneli', avatar: '🍽️' }
    ],
    milestones: [
      {
        title: 'QR Menü',
        status: 'completed',
        date: '01 Temmuz 2026',
        description: 'Müşterinin telefon kamerasıyla açtığı, kategorili ve fotoğraflı menü.',
        deliverables: ['QR Menü Sayfası', 'QR Kod İndirme']
      },
      {
        title: 'Online Sipariş & Ödeme Adımı',
        status: 'completed',
        date: '10 Ağustos 2026',
        description: 'Sepet, sipariş verme ve müşterinin siparişini izlediği takip sayfası.',
        deliverables: ['Sepet & Sipariş', 'Sipariş Takip Sayfası']
      },
      {
        title: 'Yönetim Paneli & Mutfak Sipariş Ekranı',
        status: 'completed',
        date: '15 Eylül 2026',
        description: 'Ürün, kategori ve stok yönetimi; yeni siparişi sesli uyarıyla gösteren mutfak ekranı.',
        deliverables: ['Ürün & Stok Yönetimi', 'Mutfak Sipariş Ekranı']
      },
      {
        title: 'Canlıya Geçiş',
        status: 'completed',
        date: '15 Ekim 2026',
        description: 'Site işletmenin kendi alan adında yayına alındı.',
        deliverables: ['Alan Adı & SSL']
      }
    ],
    gitActivity: [
      { hash: 'c7d8e9f', msg: 'fix(mutfak): yeni sipariş uyarı sesinin tekrar çalması', time: '5 gün önce', branch: 'main' }
    ],
    invoices: [
      { no: 'ORNEK-0008', title: 'QR Menü & Sipariş Sitesi', amount: '₺ 00.000', status: 'paid' }
    ]
  }
};

const DEFAULT_CODE = 'YSN-HUKUK-2026';

export default function ClientPortalPage() {
  const [projectCodeInput, setProjectCodeInput] = useState(DEFAULT_CODE);
  const [selectedCode, setSelectedCode] = useState(DEFAULT_CODE);
  const [feedback, setFeedback] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [notice, setNotice] = useState('');
  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 4000);
  };

  const currentProject = mockProjects[selectedCode] || mockProjects[DEFAULT_CODE];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = projectCodeInput.trim().toUpperCase();
    if (mockProjects[clean]) {
      setSelectedCode(clean);
      setCodeError('');
    } else {
      setCodeError(`"${clean}" kodlu örnek proje yok. Bu sayfa yalnız yukarıdaki örnek projeleri gösterir.`);
    }
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setFeedbackSuccess(true);
    setFeedback('');
    setTimeout(() => setFeedbackSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-blue-500 selection:text-white pb-24">
      {/* Bildirim */}
      {notice && (
        <div role="status" aria-live="polite" className="fixed bottom-6 inset-x-4 z-[70] flex justify-center pointer-events-none">
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-3xl pointer-events-auto bg-[#1D1D1F] text-white text-[13px] font-medium shadow-[0_12px_40px_rgba(0,0,0,0.25)] animate-in fade-in slide-in-from-bottom-3 duration-200">
            <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        </div>
      )}

      {/* Üst çubuk */}
      <nav aria-label="Portal" className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl backdrop-saturate-150 border-b border-black/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="Ana sayfaya dön"
              className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.05] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-semibold tracking-tight text-[17px]">
                YSN<span className="text-[#0071E3]">SOFT</span>
              </span>
              <span className="text-[13px] text-[#6E6E73] font-medium truncate">Müşteri Portalı</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/admin/login"
              className="text-[13px] font-medium text-[#515154] hover:text-[#1D1D1F] px-3 py-2 rounded-full hover:bg-black/[0.04] transition-colors hidden sm:block"
            >
              Yönetici Girişi
            </Link>
            <a
              href="https://wa.me/905327255098"
              target="_blank"
              rel="noreferrer"
              className="apple-pill-btn text-[13px] font-semibold px-4 py-2 flex items-center gap-1.5"
            >
              Destek Alın
            </a>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Örnek veri uyarısı: sayfadaki her şey kurgusal */}
        <div role="note" className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-[13px] leading-relaxed text-amber-900">
          <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Örnek gösterim.</strong> Bu sayfa, hazırlanmakta olan müşteri portalının önizlemesidir. Buradaki
            müşteriler, ekip, tarihler, faturalar ve tüm rakamlar kurgusaldır; gerçek bir müşteriye veya projeye ait
            değildir. Fatura indirme ve geri bildirim düğmeleri gerçek bir işlem yapmaz.
          </p>
        </div>

        {/* Header & Code Switcher */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
              <Sparkles className="w-4 h-4" /> Müşteri Portalı Önizlemesi · Örnek Veri
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
              {currentProject.projectName}
            </h1>
            <p className="text-sm text-[#6E6E73] mt-1 flex items-center gap-3 flex-wrap">
              <span>Müşteri: <strong>{currentProject.clientName}</strong></span>
              <span>•</span>
              <span>Proje Kodu: <code className="bg-gray-100 px-2 py-0.5 rounded text-xs font-mono font-bold text-blue-600">{currentProject.code}</code></span>
              <span>•</span>
              <span>{currentProject.category}</span>
            </p>
          </div>

          {/* Quick Demo Switcher & Code Form */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-2xl overflow-x-auto no-scrollbar max-w-full">
              {Object.keys(mockProjects).map(code => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={selectedCode === code}
                  onClick={() => {
                    setSelectedCode(code);
                    setProjectCodeInput(code);
                    setCodeError('');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    selectedCode === code
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {code.replace('YSN-', '').replace('-2026', '')}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="relative flex items-center gap-2" noValidate>
              <label htmlFor="project-code" className="sr-only">Proje kodu</label>
              <input
                id="project-code"
                type="text"
                value={projectCodeInput}
                onChange={e => {
                  setProjectCodeInput(e.target.value);
                  if (codeError) setCodeError('');
                }}
                placeholder="YSN-XXXX-2026"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={codeError ? true : undefined}
                aria-describedby={codeError ? 'project-code-error' : undefined}
                className={`flex-1 sm:flex-none px-3.5 py-2.5 bg-[#F5F5F7] border rounded-xl text-[13px] font-mono uppercase w-full sm:w-44 transition-colors ${
                  codeError ? 'border-red-400 bg-red-50' : 'border-black/[0.08] focus:border-[#0071E3]'
                }`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#1D1D1F] hover:bg-black text-white text-[13px] font-semibold rounded-xl transition-colors"
              >
                Getir
              </button>
              {codeError && (
                <p
                  id="project-code-error"
                  role="alert"
                  className="absolute top-full right-0 mt-2 w-max max-w-[min(22rem,calc(100vw-3rem))] px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium z-10 animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  {codeError}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Progress & KPI Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-2xs">
            <div className="text-xs text-[#6E6E73] font-medium flex items-center justify-between">
              Genel Tamamlanma
              <span className="font-bold text-blue-600">{currentProject.overallProgress}%</span>
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-[#1D1D1F]">
              {currentProject.overallProgress >= 100 ? 'Lansman Yapıldı' : '% ' + currentProject.overallProgress}
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-[#0071E3] h-full rounded-full transition-all duration-700"
                style={{ width: `${currentProject.overallProgress}%` }}
              />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-2xs">
            <div className="text-xs text-[#6E6E73] font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500" /> Aktif Sprint & Aşama
            </div>
            <div className="mt-2 text-sm font-bold text-[#1D1D1F] line-clamp-1">
              {currentProject.currentSprint}
            </div>
            <div className="text-xs text-[#6E6E73] mt-2">
              Hedef Canlıya Alım: <strong className="text-[#1D1D1F]">{currentProject.targetLaunch}</strong>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-2xs">
            <div className="text-xs text-[#6E6E73] font-medium flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-500" /> Başlangıç Tarihi
            </div>
            <div className="mt-2 text-sm font-bold text-[#1D1D1F]">
              {currentProject.startDate}
            </div>
            <div className="text-xs text-[#6E6E73] mt-2">
              Örnek tarih
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-2xs">
            <div className="text-xs text-[#6E6E73] font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Teslimat Durumu
            </div>
            <div className="mt-2 text-sm font-bold text-[#1D1D1F]">
              {currentProject.milestones.filter(m => m.status === 'completed').length} / {currentProject.milestones.length} aşama tamamlandı
            </div>
            <div className="text-xs text-[#6E6E73] mt-2">
              Örnek veri
            </div>
          </div>
        </div>

        {/* 2-Column Grid: Milestones & Project Team/Tech Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Milestone Roadmap */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1D1D1F]">Proje Fazları & Aşama Detayları</h2>
                  <p className="text-xs text-[#6E6E73] mt-0.5">Örnek aşamalar ve teslimatlar</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
                  Örnek Veri
                </span>
              </div>

              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:top-3 before:bottom-3 before:left-3 sm:before:left-4 before:w-[2px] before:bg-gray-200">
                {currentProject.milestones.map((m, idx) => (
                  <div key={idx} className="relative group">
                    {/* Status Dot */}
                    <div
                      className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs shadow-xs transition-transform group-hover:scale-110 ${
                        m.status === 'completed'
                          ? 'bg-emerald-500'
                          : m.status === 'in_progress'
                          ? 'bg-blue-600 ring-4 ring-blue-100 animate-pulse'
                          : 'bg-gray-300'
                      }`}
                    >
                      {m.status === 'completed' ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : m.status === 'in_progress' ? (
                        <Clock className="w-3.5 h-3.5" />
                      ) : (
                        <span className="text-[11px] font-bold">{idx + 1}</span>
                      )}
                    </div>

                    <div className="bg-[#F5F5F7] hover:bg-gray-50 border border-gray-200/70 p-5 rounded-2xl transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2">
                          {m.title}
                          {m.status === 'completed' && (
                            <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800 rounded-md">
                              Tamamlandı
                            </span>
                          )}
                          {m.status === 'in_progress' && (
                            <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-100 text-blue-800 rounded-md">
                              Geliştiriliyor
                            </span>
                          )}
                          {m.status === 'upcoming' && (
                            <span className="px-2 py-0.5 text-[11px] font-semibold bg-gray-200 text-gray-700 rounded-md">
                              Sıradaki Faz
                            </span>
                          )}
                        </h3>
                        <span className="text-xs text-[#6E6E73] font-medium">{m.date}</span>
                      </div>
                      <p className="text-xs text-[#555] leading-relaxed mb-3">{m.description}</p>
                      
                      {/* Deliverables tags */}
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-200/60">
                        {m.deliverables.map((d, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-medium px-2 py-0.5 bg-white border border-gray-200 text-[#1D1D1F] rounded-md flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Git Changelog / Commit Stream */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <GitCommit className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-[#1D1D1F]">Geliştirme Akışı (Örnek)</h3>
                </div>
                <span className="text-xs text-[#6E6E73] font-mono">Örnek kayıtlar</span>
              </div>
              <div className="space-y-2.5">
                {currentProject.gitActivity.map((git, i) => (
                  <div
                    key={i}
                    className="p-3 bg-[#F5F5F7] rounded-xl flex items-center justify-between text-xs font-mono border border-gray-200/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded font-semibold text-[11px]">
                        {git.hash}
                      </span>
                      <span className="text-[#1D1D1F] font-sans font-medium line-clamp-1">{git.msg}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-[#6E6E73]">
                      <span className="hidden sm:inline bg-gray-200 px-2 py-0.5 rounded text-[11px]">
                        {git.branch}
                      </span>
                      <span>{git.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Col: Team, Tech Stack, Invoices & Revision Form */}
          <div className="space-y-6">
            {/* Assigned Team */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-xs">
              <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-blue-600" /> Proje Ekibi (Örnek Roller)
              </h3>
              <div className="space-y-3">
                {currentProject.team.map((member, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F5F5F7]">
                    <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-lg shadow-2xs">
                      {member.avatar}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#1D1D1F]">{member.name}</div>
                      <div className="text-[11px] text-[#6E6E73]">{member.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-xs">
              <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-indigo-600" /> Kullanılan Teknolojiler
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {currentProject.techStack.map((tech, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-[#1D1D1F] rounded-lg border border-gray-200/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Project Invoices / E-Fatura */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" /> Proje Faturaları
                </h3>
                <span className="text-xs text-[#6E6E73]">Örnek</span>
              </div>
              <div className="space-y-2.5">
                {currentProject.invoices.map((inv, i) => (
                  <div key={i} className="p-3 bg-[#F5F5F7] rounded-xl border border-gray-200/60 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#6E6E73] font-semibold">{inv.no}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          inv.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {inv.status === 'paid' ? 'Ödendi' : 'Ödeme Bekliyor'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#1D1D1F]">{inv.title}</div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-bold text-blue-600">{inv.amount}</span>
                      <button
                        type="button"
                        onClick={() => showNotice('Örnek gösterim: gerçek bir fatura indirilmez.')}
                        className="text-[11px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" /> PDF İndir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revision / Feedback Form */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-xs">
              <h3 className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2 mb-2">
                <Send className="w-4 h-4 text-blue-600" /> Revizyon & Geri Bildirim Talebi
              </h3>
              <p className="text-xs text-[#6E6E73] mb-3">
                Bu önizlemede mesaj gönderilmez. Gerçek talepleriniz için WhatsApp veya destek@ysnsoft.com.
              </p>
              {feedbackSuccess ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  Örnek gösterim: mesajınız gönderilmedi. Bize WhatsApp veya destek@ysnsoft.com üzerinden ulaşabilirsiniz.
                </div>
              ) : (
                <form onSubmit={handleSendFeedback} className="space-y-3">
                  <textarea
                    rows={3}
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    placeholder="Örn: Ana sayfadaki iletişim formuna telefon alanı eklenmesini rica ederiz..."
                    className="w-full p-3 bg-[#F5F5F7] border border-gray-200 rounded-xl text-xs text-[#1D1D1F] focus:outline-none focus:border-blue-500 resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#0071E3] hover:bg-blue-600 text-white font-semibold text-xs rounded-xl transition-all shadow-xs"
                  >
                    Örnek Talep Gönder
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
