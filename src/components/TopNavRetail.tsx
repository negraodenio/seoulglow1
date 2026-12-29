import React, { useState, useRef, useEffect } from 'react';
import { useLanguage, Currency } from '../context/LanguageContext';
import { LanguageToggle } from './LanguageToggle';
import { BrandLogo } from './BrandLogo';
import { pushPublicSeoPath } from '../utils/seoClientManager';

interface TopNavRetailProps {
  currentCategory: string;
  onSelectCategory: (category: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSkinAnalysis: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isAdminSession?: boolean;
  onOpenAdminPanel?: () => void;
}

export const TopNavRetail: React.FC<TopNavRetailProps> = ({
  currentCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onOpenSkinAnalysis,
  searchQuery,
  onSearchChange,
  isAdminSession = false,
  onOpenAdminPanel,
}) => {
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const { t, language, currency, setCurrency } = useLanguage();
  const isPt = language === 'pt';

  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setShowCurrencyMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currencies: { code: Currency; symbol: string; label: string }[] = [
    { code: 'EUR', symbol: '€', label: 'Portugal / UE (EUR €)' },
    { code: 'BRL', symbol: 'R$', label: 'Brasil (BRL R$)' },
    { code: 'USD', symbol: '$', label: 'International (USD $)' },
  ];

  const currentCurrencyInfo = currencies.find((c) => c.code === currency) || currencies[0];

  const navCategories = [
    { id: 'All', label: isPt ? 'Coleção' : 'Collection' },
    { id: 'Serum', label: isPt ? 'Séruns' : 'Serums' },
    { id: 'Cream', label: isPt ? 'Hidratantes' : 'Creams' },
    { id: 'Cleanser', label: isPt ? 'Limpeza' : 'Cleansers' },
    { id: 'Sunscreen', label: 'FPS 50+' },
  ];

  const handleSelectNavCategory = (categoryId: string) => {
    onSelectCategory(categoryId);
    if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/produto/')) {
      pushPublicSeoPath('/');
    }
    setTimeout(() => {
      const el = document.getElementById('colecao');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleScrollToGuide = () => {
    pushPublicSeoPath('/guia-glass-skin');
    setTimeout(() => {
      const el = document.getElementById('guia-aplicacao');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleScrollToTranslator = () => {
    pushPublicSeoPath('/tradutor-k-beauty');
    setTimeout(() => {
      const el = document.getElementById('tradutor-rotina');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleScrollToLexicon = () => {
    if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/produto/')) {
      pushPublicSeoPath('/');
    }
    setTimeout(() => {
      const el = document.getElementById('enciclopedia-kbeauty');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0C0B0A]/94 backdrop-blur-xl border-b border-[#EAE3D5]/10 font-['Plus_Jakarta_Sans'] transition-colors duration-200">
      {/* Slim Dismissible Editorial Bar (<= 36px height) */}
      {showAnnouncement && (
        <div className="bg-[#141210] border-b border-[#EAE3D5]/8 h-8 px-4 sm:px-8 flex items-center justify-between text-[11px] text-[#B8B0A4]">
          <div className="w-5 hidden sm:block" aria-hidden="true" />
          <p className="truncate tracking-[0.04em] mx-auto sm:mx-0">
            {isPt
              ? 'Expedição intracomunitária 2–5 dias úteis · Portes grátis desde €75 · IVA incluído'
              : 'EU dispatch in 2–5 business days · Complimentary shipping from €75 · VAT included'}
          </p>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            className="text-[#8E867B] hover:text-[#F5F1EA] p-1 transition-colors cursor-pointer shrink-0"
            aria-label={isPt ? 'Fechar aviso' : 'Dismiss'}
          >
            <span className="material-symbols-outlined text-[14px] leading-none block">close</span>
          </button>
        </div>
      )}

      {/* Main Architectural Navigation Row */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        {/* LEFT: Clean Brand Wordmark (No Subtitle Clutter) */}
        <div className="flex items-center gap-8 shrink-0">
          <button
            type="button"
            onClick={() => {
              pushPublicSeoPath('/');
              onSelectCategory('All');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center cursor-pointer transition-opacity hover:opacity-90 text-left"
            title="Seoul Glow"
          >
            <BrandLogo variant="compact" size="sm" showSubtitle={false} />
          </button>

          {/* Desktop Category Links */}
          <nav className="hidden xl:flex items-center gap-6" aria-label="Categorias da loja">
            {navCategories.map((item) => {
              const isActive = currentCategory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNavCategory(item.id)}
                  className={`relative py-1 text-[13px] tracking-[0.02em] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#F5F1EA] font-medium'
                      : 'text-[#A8A196] hover:text-[#F5F1EA]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C9A96E]" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleScrollToTranslator}
              className="relative py-1 text-[13px] tracking-[0.02em] text-[#C9A96E] hover:text-[#F5F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPt ? 'Paralelo K-Beauty' : 'K-Beauty Match'}
            </button>
            <button
              type="button"
              onClick={handleScrollToGuide}
              className="relative py-1 text-[13px] tracking-[0.02em] text-[#A8A196] hover:text-[#F5F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPt ? 'Guia Prático' : 'Ritual Guide'}
            </button>
            <button
              type="button"
              onClick={handleScrollToLexicon}
              className="relative py-1 text-[13px] tracking-[0.02em] text-[#A8A196] hover:text-[#F5F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPt ? 'Guias & INCI' : 'Routines & INCI'}
            </button>
          </nav>
        </div>

        {/* CENTER: Architectural Inline Search (Desktop) */}
        <div className="hidden lg:flex items-center flex-1 max-w-xs mx-4">
          <div className="relative w-full">
            <span className="material-symbols-outlined text-[16px] text-[#8E867B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('retail.top.search_placeholder')}
              className="w-full bg-[#151311] border border-[#EAE3D5]/12 rounded-sm pl-9 pr-7 py-1.5 text-xs text-[#F5F1EA] placeholder-[#7D766C] focus:outline-none focus:border-[#C9A96E]/70 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E867B] hover:text-[#F5F1EA] text-xs cursor-pointer"
                aria-label={isPt ? 'Limpar pesquisa' : 'Clear search'}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* RIGHT: Disciplined B2C Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Primary B2C AI Skin Analysis Action */}
          <button
            type="button"
            id="btn-top-skin-diagnostic"
            onClick={onOpenSkinAnalysis}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-sm text-xs font-semibold tracking-[0.04em] uppercase text-[#0C0B0A] bg-[#C9A96E] hover:bg-[#D8BA82] transition-colors cursor-pointer shrink-0"
            title={t('retail.top.skin_diagnostic')}
          >
            <span className="hidden sm:inline">{t('retail.top.skin_diagnostic')}</span>
            <span className="sm:hidden">{isPt ? 'Análise IA' : 'AI Skin'}</span>
          </button>

          {/* Currency Selector */}
          <div className="relative hidden sm:block" ref={currencyRef}>
            <button
              type="button"
              id="btn-currency-selector"
              onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-['JetBrains_Mono'] tabular-nums font-medium bg-[#151311] border border-[#EAE3D5]/12 text-[#D6CFC4] hover:text-[#F5F1EA] hover:border-[#C9A96E]/50 transition-colors cursor-pointer"
              title={isPt ? 'Selecionar Moeda' : 'Select Currency'}
            >
              <span>{currentCurrencyInfo.code}</span>
              <span className="text-[#8E867B]">{currentCurrencyInfo.symbol}</span>
            </button>

            {showCurrencyMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-[#141210] border border-[#EAE3D5]/15 rounded-sm shadow-2xl p-1.5 z-50">
                <div className="px-2.5 py-1.5 text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#8E867B] border-b border-[#EAE3D5]/8 mb-1">
                  {isPt ? 'Moeda de Apresentação' : 'Display Currency'}
                </div>
                {currencies.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCurrency(c.code);
                      setShowCurrencyMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-sm text-xs transition-colors cursor-pointer ${
                      currency === c.code
                        ? 'bg-[#C9A96E]/15 text-[#C9A96E] font-semibold'
                        : 'text-[#D6CFC4] hover:bg-[#1C1917] hover:text-[#F5F1EA]'
                    }`}
                  >
                    <span>{c.label}</span>
                    {currency === c.code && <span className="font-['JetBrains_Mono']">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="hidden sm:block">
            <LanguageToggle variant="compact" />
          </div>

          {/* Owner-only Backoffice Return Button (Rendered ONLY for authenticated admin) */}
          {isAdminSession && onOpenAdminPanel && (
            <button
              type="button"
              id="btn-owner-return-b2b"
              onClick={onOpenAdminPanel}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium bg-[#151311] text-[#C9A96E] border border-[#C9A96E]/35 hover:bg-[#1D1A17] transition-colors cursor-pointer shrink-0"
              title="Voltar ao Backoffice Privado (/b2b)"
            >
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>Admin</span>
            </button>
          )}

          {/* Shopping Bag */}
          <button
            type="button"
            id="btn-open-cart"
            onClick={onOpenCart}
            className="text-[#E6DFD3] hover:text-[#C9A96E] p-2 rounded-sm hover:bg-[#EAE3D5]/5 transition-colors relative cursor-pointer"
            title={t('retail.top.cart')}
          >
            <span className="material-symbols-outlined text-[21px] block">shopping_bag</span>
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-[#C9A96E] text-[#0C0B0A] text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-sm flex items-center justify-center font-['JetBrains_Mono'] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile & Split-Preview Menu Toggle */}
          <button
            type="button"
            id="btn-mobile-nav-toggle"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="xl:hidden text-[#E6DFD3] hover:text-[#F5F1EA] p-1.5 rounded-sm hover:bg-[#EAE3D5]/5 transition-colors cursor-pointer"
            aria-label={isPt ? 'Abrir menu' : 'Toggle menu'}
          >
            <span className="material-symbols-outlined text-[23px] block">
              {showMobileMenu ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* MOBILE / COMPACT FLYOUT MENU */}
      {showMobileMenu && (
        <div className="xl:hidden bg-[#0F0E0C] border-b border-[#EAE3D5]/12 px-4 py-5 space-y-4 shadow-2xl">
          {/* Mobile Search */}
          <div className="relative">
            <span className="material-symbols-outlined text-[17px] text-[#8E867B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('retail.top.search_placeholder')}
              className="w-full bg-[#171513] border border-[#EAE3D5]/12 rounded-sm pl-9 pr-4 py-2.5 text-xs text-[#F5F1EA] placeholder-[#7D766C] focus:outline-none focus:border-[#C9A96E]"
            />
          </div>

          {/* Mobile Category Quick Links */}
          <div className="flex flex-wrap gap-2 pt-1">
            {navCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  handleSelectNavCategory(item.id);
                  setShowMobileMenu(false);
                }}
                className={`px-3 py-1.5 text-xs rounded-sm border transition-colors cursor-pointer ${
                  currentCategory === item.id
                    ? 'border-[#C9A96E] text-[#C9A96E] bg-[#C9A96E]/10 font-medium'
                    : 'border-[#EAE3D5]/10 text-[#B8B0A4] bg-[#151311]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile Guide & Primary CTA */}
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                handleScrollToTranslator();
              }}
              className="w-full py-2.5 px-4 rounded-sm bg-[#161412] border border-[#C9A96E]/45 text-[#C9A96E] font-medium text-xs uppercase tracking-[0.06em] cursor-pointer"
            >
              {isPt
                ? 'Tradutor: Teu Creme Atual → Paralelo K-Beauty'
                : 'Translator: Your Current Cream → K-Beauty Match'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                handleScrollToGuide();
              }}
              className="w-full py-2.5 px-4 rounded-sm bg-[#161412] border border-[#EAE3D5]/18 text-[#EAE3D5] font-medium text-xs uppercase tracking-[0.06em] cursor-pointer"
            >
              {isPt ? 'Guia Prático de Aplicação (4 Aulas)' : 'Application Mini-Course (4 Lessons)'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                handleScrollToLexicon();
              }}
              className="w-full py-2.5 px-4 rounded-sm bg-[#161412] border border-[#EAE3D5]/15 text-[#D6CFC4] font-medium text-xs uppercase tracking-[0.06em] cursor-pointer"
            >
              {isPt ? 'Rotinas por Pele & Glossário INCI' : 'Skin Routines & INCI Glossary'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                onOpenSkinAnalysis();
              }}
              className="w-full py-3 px-4 rounded-sm bg-[#C9A96E] text-[#0C0B0A] font-semibold text-xs uppercase tracking-[0.06em] cursor-pointer"
            >
              {isPt ? 'Iniciar Análise Facial de Pele com IA' : 'Start AI Facial Skin Analysis'}
            </button>
          </div>

          {/* Regional Settings */}
          <div className="p-3.5 bg-[#151311] rounded-sm border border-[#EAE3D5]/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#A8A196]">{isPt ? 'Idioma' : 'Language'}</span>
              <LanguageToggle variant="compact" />
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE3D5]/8">
              <span className="text-xs text-[#A8A196]">{isPt ? 'Moeda' : 'Currency'}</span>
              <div className="flex items-center gap-1.5">
                {currencies.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`px-2.5 py-1 rounded-sm text-xs font-['JetBrains_Mono'] tabular-nums font-medium transition-colors cursor-pointer ${
                      currency === c.code
                        ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                        : 'bg-[#1E1B18] text-[#A8A196] hover:text-[#F5F1EA]'
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Discreet Owner Backoffice Entry Link */}
          {onOpenAdminPanel && (
            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                onOpenAdminPanel();
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-sm text-[#8E867B] hover:text-[#C9A96E] font-['JetBrains_Mono'] text-[11px] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>
                {isAdminSession
                  ? 'Voltar ao Painel Admin (/b2b)'
                  : isPt
                  ? 'Gestão Reservada (/b2b)'
                  : 'Management Access (/b2b)'}
              </span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
