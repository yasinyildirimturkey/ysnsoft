'use client';

import React, { useState } from 'react';
import { 
  X, 
  Send, 
  CheckCircle2, 
  Phone, 
  Mail, 
  ArrowRight, 
  ShieldCheck 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitLead } from '@/lib/crm-client';
import { useT, useLocale, useLocalePath } from '@/i18n/I18nProvider';

// Sunucuya giden değerler dilden bağımsızdır; görünen metinler t.products / t.budgets içinde aynı sırayla durur
const PRODUCT_VALUES = [
  'KGLEX LegalTech AI',
  'Açıkel Law',
  'HaritaPlan / GeoPlan',
  'Panelde Multi-Tenant SaaS',
  'Flamantyou Kozmetik AI',
  'Tarihi Samatya Mezecisi',
  'DMyacht',
  'Şirketimize Özel Yazılım',
];
const BUDGET_VALUES = ['₺50.000 - ₺100.000', '₺100.000 - ₺300.000', '₺300.000 - ₺750.000', '₺750.000+'];

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledProduct?: string;
}

export default function ContactModal({ isOpen, onClose, prefilledProduct }: ContactModalProps) {
  const t = useT('contactModal');
  const locale = useLocale();
  const lp = useLocalePath();
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    product: prefilledProduct || 'KGLEX LegalTech AI',
    budget: '₺100.000 - ₺300.000',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pencere her açıldığında istenen konu seçilir (aynı ürünle yeniden açılsa da); yazılmış diğer alanlar korunur
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        // Konusuz açılışta önceki hesaplayıcı özeti taşınmaz; listeden seçilmiş ürün korunur
        product: prefilledProduct || (PRODUCT_VALUES.includes(prev.product) ? prev.product : PRODUCT_VALUES[0]),
      }));
    }
  }

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await submitLead({
      name: formData.name,
      company: formData.company,
      email: formData.email,
      phone: formData.phone,
      product: formData.product,
      budget: formData.budget,
      message: formData.message
    });
    } catch (err) {
      // Sunucu hata metinleri Türkçedir; diğer dillerde çevrilmiş genel mesaj gösterilir
      setError(locale === 'tr' && err instanceof Error ? err.message : t.error);
      setLoading(false);
      return;
    }
    setLoading(false);
    setSubmitted(true);
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-black/[0.08] overflow-hidden my-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-black/[0.06] flex items-center justify-between bg-[#F5F5F7]/80">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#0071E3]" />
            <h3 className="text-base font-semibold text-[#1D1D1F]">
              {t.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#515154] hover:text-[#1D1D1F] rounded-full hover:bg-black/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-[#10B981]/10 text-[#10B981] rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-2xl font-semibold text-[#1D1D1F] mb-2">
                {t.successTitle}
              </h4>
              <p className="text-sm text-[#515154] max-w-md mx-auto mb-6">
                {t.successBody}
              </p>
              
              <div className="bg-[#F5F5F7] p-4 rounded-2xl border border-black/[0.04] text-xs text-[#1D1D1F] max-w-sm mx-auto mb-6">
                <span className="text-[#6E6E73] block mb-1">{t.directContact}</span>
                <strong dir="ltr">destek@ysnsoft.com</strong> | <strong dir="ltr">+90 532 725 50 98</strong>
              </div>

              <button
                onClick={handleReset}
                className="apple-pill-btn px-8 py-3 text-sm font-medium"
              >
                {t.done}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.namePlaceholder}
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.companyLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.companyPlaceholder}
                    value={formData.company}
                    onChange={e => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={t.emailPlaceholder}
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={t.phonePlaceholder}
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.productLabel}
                  </label>
                  <select
                    value={formData.product}
                    onChange={e => setFormData({ ...formData, product: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  >
                    {/* Hesaplayıcı özeti gibi listede olmayan konu: gönderilecek değer ziyaretçiye de görünsün */}
                    {!PRODUCT_VALUES.includes(formData.product) && (
                      <option value={formData.product}>{formData.product}</option>
                    )}
                    {PRODUCT_VALUES.map((value, i) => (
                      <option key={value} value={value}>{t.products[i]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                    {t.budgetLabel}
                  </label>
                  <select
                    value={formData.budget}
                    onChange={e => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  >
                    {BUDGET_VALUES.map((value, i) => (
                      <option key={value} value={value}>{t.budgets[i]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1D1D1F] block mb-1">
                  {t.messageLabel}
                </label>
                <textarea
                  rows={3}
                  placeholder={t.messagePlaceholder}
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all resize-none"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#6E6E73] pt-1">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>{t.privacy} <a href={lp('/gizlilik')} target="_blank" rel="noopener" className="underline hover:text-[#1D1D1F]">{t.privacyLink}</a></span>
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">{error}</p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full apple-pill-btn py-3.5 text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-[#0071E3]/25 disabled:opacity-70"
                >
                  {loading ? (
                    <span>{t.sending}</span>
                  ) : (
                    <>
                      <span>{t.submit}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
