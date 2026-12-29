import React from 'react';
import { ViewMode } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { LanguageToggle } from './LanguageToggle';
import { BrandLogo } from './BrandLogo';
import { APP_VERSION, getClientVersionInfo } from '../config/version';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  onOpenAnalysisModal: () => void;
  onOpenSocialModal?: (productName?: string) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  onOpenAnalysisModal,
  onOpenSocialModal,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { t, language } = useLanguage();

  const navSections = [
    {
      group: language === 'pt' ? 'MÁQUINA DE VENDAS' : 'SALES ENGINE',
      items: [
        { id: 'influence' as ViewMode, label: language === 'pt' ? 'Máquina de Vendas IA' : 'AI Sales Machine', icon: 'trending_up', badge: 'Argon AI', fillIcon: true },
        { id: 'home' as ViewMode, label: language === 'pt' ? 'Painel de Comando' : 'Command Center', icon: 'dashboard', fillIcon: true },
        { id: 'sell' as ViewMode, label: language === 'pt' ? 'Caixa, Pedidos & Stripe' : 'Cash, Orders & Stripe', icon: 'payments', badge: 'Stripe Live', fillIcon: true },
        { id: 'create' as ViewMode, label: language === 'pt' ? 'Fábrica de Criativos' : 'Creative Factory', icon: 'auto_fix_high', fillIcon: false },
        { id: 'discover' as ViewMode, label: language === 'pt' ? 'Radar de Produtos Virais' : 'Viral Product Radar', icon: 'radar', fillIcon: false },
      ],
    },
    {
      group: language === 'pt' ? 'OPERAÇÃO COMERCIAL' : 'COMMERCIAL OPERATIONS',
      items: [
        { id: 'product-mgmt' as ViewMode, label: language === 'pt' ? 'Produtos & Margem Real' : 'Products & Real Margins', icon: 'inventory_2', fillIcon: false },
        { id: 'supplier-intel' as ViewMode, label: language === 'pt' ? 'Fornecedores (Stock Expresso)' : 'Suppliers (Express Stock)', icon: 'factory', fillIcon: false },
        { id: 'compliance' as ViewMode, label: language === 'pt' ? 'Conformidade CPNP (Garantia UE)' : 'CPNP Compliance (EU Safe)', icon: 'verified_user', fillIcon: false },
        { id: 'publish' as ViewMode, label: language === 'pt' ? 'Fila de Publicação' : 'Publishing Queue', icon: 'share', badge: 'Queue', fillIcon: false },
      ],
    },
    {
      group: language === 'pt' ? 'LOJA & SISTEMA' : 'STORE & SYSTEM',
      items: [
        { id: 'retail' as ViewMode, label: language === 'pt' ? 'Boutique Storefront' : 'Boutique Storefront', icon: 'storefront', badge: 'Live', fillIcon: true },
        { id: 'ai-agents' as ViewMode, label: language === 'pt' ? 'Equipa de Agentes IA' : 'AI Agent Team', icon: 'smart_toy', badge: '9 Ativos', fillIcon: false },
        { id: 'learn' as ViewMode, label: language === 'pt' ? 'Glow Memory & Métricas' : 'Glow Memory & Metrics', icon: 'psychology_alt', fillIcon: false },
        { id: 'curso' as ViewMode, label: language === 'pt' ? 'Academia K-Beauty' : 'K-Beauty Academy', icon: 'school', fillIcon: false },
        { id: 'settings' as ViewMode, label: language === 'pt' ? 'Configurações & Chaves' : 'Settings & Keys', icon: 'settings', fillIcon: false },
      ],
    },
  ];

  const handleNavClick = (view: ViewMode) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isMobileOpen && (
        <div
          id="sidebar-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed top-0 left-0 h-screen w-64 bg-[#0d0d0d] border-r border-white/5 shadow-2xl flex flex-col z-50 transition-transform duration-300 md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 pt-6 pb-3">
          <div className="flex items-center justify-between mb-4">
            <BrandLogo variant="horizontal" size="sm" showSubtitle={true} />
          </div>

          {/* Single Primary Action */}
          <button
            id="btn-run-analysis"
            onClick={() => {
              onOpenAnalysisModal();
              onCloseMobile();
            }}
            className="w-full bg-[#d4af37] hover:bg-[#c5a028] text-black py-2 px-3 rounded-xl font-['Geist'] text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            <span>{t('nav.run_analysis')}</span>
          </button>
        </div>

        {/* Grouped 4-Pillar Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-3.5 custom-scrollbar">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-0.5">
              <div className="px-3 pb-1 pt-1">
                <span className="text-[9.5px] font-bold text-zinc-500 tracking-[0.2em] uppercase font-mono">
                  {section.group}
                </span>
              </div>

              {section.items.map((item) => {
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center px-3 py-1.5 rounded-xl text-left text-[12.5px] font-medium transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'text-white font-semibold bg-zinc-900 border border-[#d4af37]/40 shadow-xs'
                        : 'text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-200 border border-transparent'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined mr-2.5 text-[17px] transition-colors ${
                        isActive ? 'text-[#d4af37]' : 'text-zinc-500'
                      }`}
                      style={isActive && item.fillIcon ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {item.icon}
                    </span>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        item.badge === 'Live'
                          ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30'
                          : 'bg-zinc-800 text-zinc-400 border border-white/5'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Status */}
        <div className="mt-auto px-4 py-3 border-t border-white/5 flex items-center justify-between text-xs font-mono">
          <button
            onClick={() => handleNavClick('settings')}
            title={`Seoul Glow ${APP_VERSION} (Build: ${getClientVersionInfo().buildId}) - Click for System Health`}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left cursor-pointer group"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                getClientVersionInfo().releaseChannel === 'PRODUCTION'
                  ? 'bg-emerald-400 animate-pulse'
                  : getClientVersionInfo().releaseChannel === 'PREVIEW'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-cyan-400'
              }`}
            />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-zinc-400 group-hover:text-white">
                {APP_VERSION}
              </span>
              <span className="text-[8px] text-zinc-500 tracking-wider">
                ● {getClientVersionInfo().releaseChannel}
              </span>
            </div>
          </button>
          <LanguageToggle variant="compact" />
        </div>
      </aside>
    </>
  );
};
