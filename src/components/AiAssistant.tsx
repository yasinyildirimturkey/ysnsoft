'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, ArrowRight, ExternalLink, Calendar, Calculator, CheckCircle2 } from 'lucide-react';
import { useT, useLocale, useLocalePath } from '@/i18n/I18nProvider';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
  provider?: string;
  actions?: { label: string; action: string; url?: string }[];
  /** Hata bildirimi: sohbet geçmişi olarak modele gönderilmez. */
  error?: boolean;
}

let messageSeq = 0;
const newMessageId = (prefix: string) => `${prefix}-${++messageSeq}`;
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function AiAssistant() {
  const t = useT('aiAssistant');
  const locale = useLocale();
  const lp = useLocalePath();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Eski sürüm ziyaretçinin tarayıcısında "özel API anahtarı" saklıyordu; artık yalnız sunucu anahtarı kullanılır.
  useEffect(() => {
    try { localStorage.removeItem('ysn_glm_api_key'); localStorage.removeItem('ysn_glm_model'); } catch { /* yok say */ }
  }, []);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: t.greeting,
      time: t.now,
      provider: 'YSNSOFT AI',
      actions: [
        { label: t.starters.kglex, action: 'ask_kglex' },
        { label: t.starters.hg, action: 'ask_hg' },
        { label: t.starters.harita, action: 'ask_harita' },
        { label: t.starters.samatya, action: 'ask_samatya' },
        { label: t.starters.panelde, action: 'ask_panelde' },
        { label: t.starters.demo, action: 'schedule_demo' }
      ]
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    const userMsg: Message = {
      id: newMessageId('usr'),
      sender: 'user',
      text: query,
      time: clock()
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const apiMessages = nextMessages.filter(m => !m.error).map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, lang: locale })
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || typeof data.reply !== 'string') {
        setMessages(prev => [...prev, {
          id: newMessageId('ai-err'),
          sender: 'ai',
          error: true,
          // Sunucu hata metinleri Türkçedir; diğer dillerde çevrilmiş genel mesaj gösterilir
          text: (locale === 'tr' ? data?.error : null) || t.errorUnavailable,
          time: clock(),
          actions: [
            { label: t.actions.quote, action: 'quote_modal' },
            { label: t.actions.appointment, action: 'schedule_demo' }
          ]
        }]);
        return;
      }
      const replyText: string = data.reply;

      const q = (query + ' ' + replyText).toLowerCase();
      const actions: { label: string; action: string; url?: string }[] = [];
      const has = (words: string[]) => words.some((w) => q.includes(w));

      if (has(t.keywords.legal)) {
        actions.push({ label: t.actions.viewKglex, action: 'link', url: 'https://kglex.com' });
        actions.push({ label: t.actions.legalAppointment, action: 'schedule_demo' });
      } else if (has(t.keywords.map)) {
        actions.push({ label: t.actions.viewHarita, action: 'link', url: 'https://haritaplan.com' });
        actions.push({ label: t.actions.openSimulator, action: 'jump_sandbox' });
      } else if (has(t.keywords.realEstate)) {
        actions.push({ label: t.actions.viewPanelde, action: 'link', url: 'https://panelde.com' });
        actions.push({ label: t.actions.architecture, action: 'jump_architecture' });
      } else if (has(t.keywords.price)) {
        actions.push({ label: t.actions.estimate, action: 'jump_calculator' });
        actions.push({ label: t.actions.quote, action: 'quote_modal' });
      } else {
        actions.push({ label: t.actions.demo30, action: 'schedule_demo' });
        actions.push({ label: t.actions.priceCalc, action: 'jump_calculator' });
      }

      const aiMsg: Message = {
        id: newMessageId('ai'),
        sender: 'ai',
        text: replyText,
        time: clock(),
        provider: 'YSNSOFT AI',
        actions
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: newMessageId('ai-err'),
          sender: 'ai',
          error: true,
          text: t.errorConnection,
          time: clock()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAction = (act: { label: string; action: string; url?: string }) => {
    if (act.url) {
      window.open(act.url, '_blank');
      return;
    }

    if (act.action === 'ask_kglex') {
      handleSend(t.questions.kglex);
    } else if (act.action === 'ask_hg') {
      handleSend(t.questions.hg);
    } else if (act.action === 'ask_harita') {
      handleSend(t.questions.harita);
    } else if (act.action === 'ask_samatya') {
      handleSend(t.questions.samatya);
    } else if (act.action === 'ask_panelde') {
      handleSend(t.questions.panelde);
    } else if (act.action === 'schedule_demo' || act.action === 'jump_scheduler') {
      setIsOpen(false);
      document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
    } else if (act.action === 'jump_calculator') {
      setIsOpen(false);
      document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
    } else if (act.action === 'jump_sandbox') {
      setIsOpen(false);
      document.getElementById('sandbox')?.scrollIntoView({ behavior: 'smooth' });
    } else if (act.action === 'jump_architecture') {
      setIsOpen(false);
      document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
    } else if (act.action === 'quote_modal') {
      setIsOpen(false);
      const contactTrigger = document.querySelector('[data-contact-trigger]') as HTMLElement;
      if (contactTrigger) contactTrigger.click();
    }
  };

  return (
    <>
      {/* Floating Apple Intelligence Orb */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t.ariaLabel}
        aria-expanded={isOpen}
        className={`fixed bottom-[4.75rem] lg:bottom-6 end-4 sm:end-6 z-40 flex items-center gap-2.5 p-2.5 sm:ps-3 sm:pe-4 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.14)] transition-all duration-300 ${
          isOpen
            ? 'bg-[#1D1D1F] text-white scale-95'
            : 'bg-white/95 backdrop-blur-xl border border-blue-200/60 text-[#1D1D1F] hover:shadow-[0_12px_36px_rgba(0,113,227,0.22)] group'
        }`}
      >
        <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 text-white shadow-sm">
          <Sparkles className="w-4 h-4" />
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 opacity-40 blur-sm group-hover:opacity-75 transition-opacity" />
        </div>
        <div className="text-start hidden sm:block">
          <div className="text-xs font-semibold leading-tight flex items-center gap-1.5">
            YSNSOFT AI
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" aria-hidden="true" />
          </div>
          <div className="text-[11px] text-[#6E6E73] font-medium leading-none">{t.orbSubtitle}</div>
        </div>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div role="dialog" aria-label={t.ariaLabel} className="fixed bottom-[4.75rem] lg:bottom-24 end-4 sm:end-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[640px] h-[calc(100dvh-9rem)] lg:h-[calc(100dvh-7rem)] flex flex-col bg-white/95 backdrop-blur-2xl rounded-3xl border border-gray-200/80 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-gray-100 bg-gradient-to-r from-[#F5F5F7] to-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
                  YSNSOFT AI
                  <span className="px-1.5 py-0.5 text-[11px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-md shadow-2xs">
                    Intelligence
                  </span>
                </h3>
                <p className="text-xs text-[#6E6E73]">{t.headerSubtitle}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-2xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div className={`max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  {/* dir="auto": mesajın yönü kendi diline göre (Arapça sayfada İngilizce soru, ya da tersi) */}
                  <div
                    dir="auto"
                    className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                      msg.sender === 'user'
                        ? 'bg-[#0071E3] text-white rounded-ee-none shadow-sm'
                        : 'bg-[#F5F5F7] text-[#1D1D1F] rounded-es-none border border-gray-200/50'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Action suggestions */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.actions.map((act, i) => (
                        <button
                          key={i}
                          onClick={() => handleAction(act)}
                          className="text-xs px-2.5 py-1.5 bg-white hover:bg-blue-50 border border-gray-200 text-[#1D1D1F] hover:text-blue-600 hover:border-blue-200 rounded-xl transition-all shadow-2xs font-medium flex items-center gap-1.5"
                        >
                          {act.label}
                          {act.url && <ExternalLink className="w-3 h-3 opacity-60" />}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] text-[#6E6E73] mt-1 px-1 flex items-center justify-between gap-3">
                    <span>{msg.time}</span>
                    {/* Gönderen etiketi yalnız asistan mesajında (eskiden ziyaretçinin mesajında da "YSNSOFT AI" yazıyordu) */}
                    {msg.sender !== 'user' && (
                      <span className="font-semibold text-blue-600">YSNSOFT AI</span>
                    )}
                  </div>
                </div>
                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2.5 items-center">
                <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-[#F5F5F7] px-4 py-3 rounded-2xl rounded-es-none border border-gray-200/50 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs text-[#6E6E73] ms-2">{t.thinking}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Input Form */}
          <div className="p-3 bg-white border-t border-gray-100">
            <p className="text-[11px] leading-snug text-[#6E6E73] mb-2">{t.privacy} <a href={lp('/gizlilik')} target="_blank" rel="noopener" className="underline hover:text-[#1D1D1F]">{t.privacyLink}</a></p>
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 bg-[#F5F5F7] rounded-2xl px-3 py-2 border border-gray-200/80 focus-within:border-blue-500 focus-within:bg-white transition-all"
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={t.placeholder}
                className="flex-1 bg-transparent text-xs text-[#1D1D1F] placeholder-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-7 h-7 rounded-xl bg-[#0071E3] hover:bg-blue-600 disabled:opacity-40 text-white flex items-center justify-center transition-opacity shrink-0"
              >
                <Send className="w-3.5 h-3.5 rtl:-scale-x-100" />
              </button>
            </form>
            <div className="text-[11px] text-center text-gray-400 mt-2 flex items-center justify-center gap-1.5">
              <span>{t.footerNote}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
