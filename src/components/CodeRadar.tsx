'use client';

import React, { useState } from 'react';
import { Terminal, Copy, Check, Code2, Sparkles, Cpu } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import { fmt } from '@/i18n/format';

const SNIPPETS = [
  // Kesitler sadeleştirilmiş ÖRNEKLERDİR (bölüm metni de bunu söyler); canlı sistemlerin kaynak kodu değildir.
  // Yalnız projelerde gerçekten kullanılan teknolojileri göstermeli (ör. Redis, edge runtime, Python robotu YOK).
  {
    id: 'nextjs-route',
    title: 'Next.js 16 Route Handler',
    language: 'typescript',
    file: 'app/api/v1/cases/route.ts',
    code: `import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/lib/auth';

// Sadeleştirilmiş örnek: oturum doğrulama + büroya ait dosyaların listesi
export async function GET(req: NextRequest) {
  const session = await verifyAuthToken(req);
  if (!session?.lawOfficeId) {
    return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
  }

  // Her büro yalnız kendi kayıtlarını görür
  const res = await fetch(\`\${process.env.API_URL}/offices/\${session.lawOfficeId}/cases\`, {
    headers: { Authorization: \`Bearer \${session.token}\` },
    cache: 'no-store', // kişiye özel veri önbelleğe alınmaz
  });
  if (!res.ok) {
    return NextResponse.json({ error: 'Liste alınamadı' }, { status: 502 });
  }

  return NextResponse.json({ data: await res.json() });
}`
  },
  {
    id: 'node-robot',
    title: 'Node.js UYAP Robot Worker',
    language: 'javascript',
    file: 'robot/lib/tarama.js',
    code: `const { chromium } = require('playwright-core');

// Sadeleştirilmiş örnek: robot büronun bilgisayarında, avukatın kendi
// yetkili oturumuyla çalışır ve yeni evrakları sunucuya bildirir.
async function yeniEvraklariTara(dosyalar, { bildir, gunluk }) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  for (const dosya of dosyalar) {
    const evraklar = await dosyaEvraklariniOku(page, dosya);
    const yeniler = evraklar.filter((e) => !dosya.bilinenEvraklar.has(e.id));

    if (yeniler.length > 0) {
      await bildir(dosya.id, yeniler);
      gunluk('YENI_EVRAK', { dosya: dosya.no, adet: yeniler.length });
    }
    await insanTemposundaBekle(); // istekler arasında bekleme
  }

  await browser.close();
}`
  },
  {
    id: 'threejs-cad',
    title: 'Three.js 3D Map Studio',
    language: 'typescript',
    file: 'components/cad/ThreeDStudio.tsx',
    code: `import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// 3194 Md. 18 Bina Gabarisi ve Enine Kesit 3D Render Motoru
export function init3DMapStudio(container: HTMLDivElement, parselData: any) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f5f7); // Apple Light Canvas

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(100, 150, 200);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // Parsel Poligonu & 3D Gabari Hacim Ekstrüzyonu
  const shape = new THREE.Shape();
  parselData.points.forEach((pt: [number, number], i: number) => {
    i === 0 ? shape.moveTo(pt[0], pt[1]) : shape.lineTo(pt[0], pt[1]);
  });

  const extrudeSettings = { depth: parselData.gabariYukseklik, bevelEnabled: false };
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  const material = new THREE.MeshStandardMaterial({ color: 0x0071e3, roughness: 0.3 });
  const buildingMesh = new THREE.Mesh(geometry, material);
  scene.add(buildingMesh);

  return { scene, camera, renderer };
}`
  },
  {
    id: 'socket-tenant',
    title: 'Multi-Tenant Socket Gateway',
    language: 'javascript',
    file: 'server/sockets/multiTenantGateway.js',
    code: `const socketIO = require('socket.io');

// Panelde: Acente ve danışmanlar için canlı iletişim hattı
function setupTenantSockets(server) {
  const io = socketIO(server, { cors: { origin: "*" } });

  io.use(async (socket, next) => {
    const { tenantId, userId } = socket.handshake.auth;
    if (!tenantId) return next(new Error("Geçersiz Tenant"));
    socket.tenantId = tenantId;
    socket.userId = userId;
    next();
  });

  io.on('connection', (socket) => {
    // Şubeye özel güvenli odaya katılma
    socket.join(\`tenant:\${socket.tenantId}\`);

    // Yeni gayrimenkul talebi düştüğünde anlık eşleşme sinyali
    socket.on('demand:created', (demandData) => {
      socket.to(\`tenant:\${socket.tenantId}\`).emit('demand:matched', demandData);
    });
  });
}`
  }
];

export default function CodeRadar() {
  const t = useT('codeRadar');
  const [activeSnippet, setActiveSnippet] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = SNIPPETS[activeSnippet];

  const handleCopy = () => {
    navigator.clipboard.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-16 sm:py-24 bg-[#F5F5F7] border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow">
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </div>
          <h2 className="section-title">
            {t.titleA} <br />
            <span>{t.titleB}</span>
          </h2>
          <p className="section-lead">
            {t.lead}
          </p>

          {/* Snippet Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {SNIPPETS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setActiveSnippet(idx)}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-all ${
                  activeSnippet === idx
                    ? 'bg-[#1D1D1F] text-white shadow-xs'
                    : 'bg-white text-[#515154] hover:text-[#1D1D1F] border border-black/[0.06]'
                }`}
              >
                {t.snippetTitles[idx] ?? s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Code Terminal Box */}
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#1D1D1F] text-white border border-black/[0.1] shadow-2xl overflow-hidden">
          {/* Terminal Window Bar */}
          <div className="px-5 py-3.5 bg-black/40 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
              <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
              <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
              <span className="ms-3 text-xs font-mono text-[#6E6E73] hidden sm:inline">
                <span dir="ltr">{current.file}</span>
              </span>
            </div>

            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.copied : t.copy}</span>
            </button>
          </div>

          {/* Code Viewer Body */}
          <div dir="ltr" className="p-5 sm:p-6 overflow-x-auto text-xs font-mono leading-relaxed text-[#D2D2D7]">
            <pre>
              <code>{current.code}</code>
            </pre>
          </div>

          {/* Terminal Footer */}
          <div className="px-5 py-2.5 bg-black/30 border-t border-white/5 flex items-center justify-between text-[11px] text-[#6E6E73]">
            <span>{fmt(t.language, { lang: current.language.toUpperCase() })}</span>
            <span>{t.footerNote}</span>
          </div>
        </div>

      </div>
    </section>
  );
}
