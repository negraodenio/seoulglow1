import React, { useState } from 'react';
import { ViewMode } from '../types';
import { IMAGES, PRODUCTS, CONNECTED_SERVICES, INTELLIGENCE_HEALTH } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { DataIntegrityBadge } from './DataIntegrityBadge';
import { EvidenceDetailModal } from './EvidenceDetailModal';
import { HumanApprovalModal } from './HumanApprovalModal';

interface OverviewViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAnalysisModal: () => void;
  onOpenSocialModal?: (productName?: string) => void;
  onSelectTrend: (trendId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onNavigate,
  onOpenAnalysisModal,
  onOpenSocialModal,
  onSelectTrend,
}) => {
  const [approvedTest, setApprovedTest] = useState(false);
  const [approvedMessage, setApprovedMessage] = useState('');
  const [evidenceModalData, setEvidenceModalData] = useState<{
    isOpen: boolean;
    item?: any;
  }>({ isOpen: false });
  const [approvalModalData, setApprovalModalData] = useState<{
    isOpen: boolean;
    data?: any;
  }>({ isOpen: false });

  const { t, language } = useLanguage();

  const handleOpenApproveModal = () => {
    setApprovalModalData({
      isOpen: true,
      data: {
        actionType: 'BUY_MICRO_STOCK',
        title: language === 'pt' ? 'Autorização de Compra: Lote Piloto PDRN' : 'Purchase Authorization: PDRN Micro-Stock Pilot',
        productName: 'PDRN Salmon DNA Dermal Serum (20 units)',
        supplierName: 'SilkRoad K-Beauty EU Distrib (Rotterdam Hub)',
        quantity: 20,
        capitalRequired: 182.00,
        estimatedMargin: 69,
        riskLevel: 'LOW',
        unitLandedCost: 9.10,
        targetRetail: 48.00,
        reasoning: language === 'pt' 
          ? 'Validação de demanda em pequena escala com capital de baixo risco antes de contrato OEM de 1.000 unidades.'
          : 'Low-risk pilot validation batch prior to placing 1,000 unit direct Seoul OEM contract.'
      }
    });
  };

  const handleConfirmApproval = (approvedRecord: any) => {
    setApprovedTest(true);
    setApprovedMessage(
      language === 'pt'
        ? `Lote piloto aprovado por ${approvedRecord.approvedBy}! RFQ emitido para o armazém EU.`
        : `Pilot batch approved by ${approvedRecord.approvedBy}! Sourcing order queued.`
    );
    setTimeout(() => {
      setApprovedMessage('');
    }, 5000);
  };

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto pb-16">
      {/* Toast message if approved */}
      {approvedMessage && (
        <div
          id="toast-approved-rec"
          className="fixed top-6 right-6 z-50 bg-zinc-900 text-white px-5 py-3 rounded-lg shadow-2xl flex items-center gap-3 border border-[#d4af37]/40 animate-bounce"
        >
          <span className="material-symbols-outlined text-[#d4af37]">check_circle</span>
          <span className="text-sm font-medium">{approvedMessage}</span>
        </div>
      )}

      {/* 0. Intelligence Integrity Mode Status Bar */}
      <div className="bg-zinc-900/90 border border-white/10 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
            {language === 'pt' ? 'MODO DE INTEGRIDADE:' : 'INTELLIGENCE AUDIT:'}
          </span>
          <DataIntegrityBadge dataMode="DEMO" size="sm" />
          <span className="text-zinc-500">•</span>
          <span className="text-[11px] font-mono text-zinc-300">
            Gemini AI: <strong className="text-emerald-400">ONLINE</strong>
          </span>
          <span className="text-zinc-500">•</span>
          <span className="text-[11px] font-mono text-zinc-300">
            Google Trends / TikTok: <strong className="text-amber-400">DEMO FEED</strong>
          </span>
          <span className="text-zinc-500">•</span>
          <span className="text-[11px] font-mono text-zinc-300">
            Health Score: <strong className="text-[#d4af37]">{INTELLIGENCE_HEALTH.overallScore}%</strong>
          </span>
        </div>

        <button
          onClick={() => onNavigate('ai-agents')}
          className="text-xs font-mono text-[#d4af37] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>{language === 'pt' ? 'Ver Conectores & Auditoria' : 'System Connectivity Status'}</span>
          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
        </button>
      </div>

      {/* 1. Daily Briefing Hero Banner */}
      <section
        id="overview-daily-briefing"
        className="glass-panel rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl"
      >
        <div className="absolute inset-0 z-0">
          <div
            className="bg-cover bg-center w-full h-full opacity-20"
            style={{ backgroundImage: `url('${IMAGES.heroAbstract}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0d] via-[#0d0d0d]/90 to-[#0a0a0a]/70" />
        </div>

        <div className="relative z-10 p-8 md:p-12 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="flex-1 max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-widest uppercase font-semibold bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                <span className="material-symbols-outlined text-[13px]">verified</span>
                {language === 'pt' ? 'INTEGRIDADE VERIFICADA' : 'AUDITED INTELLIGENCE'}
              </span>
              <span className="text-xs font-mono text-zinc-400">Seoul HQ • 09:30 KST</span>
            </div>

            <h2 className="font-['Playfair_Display'] text-[32px] md:text-[38px] font-semibold text-white leading-tight mb-2 tracking-tight">
              {t('overview.title')}
            </h2>
            <p className="font-['Geist'] text-[15px] md:text-[16px] text-zinc-400 mb-8 leading-relaxed">
              {t('overview.subtitle')}
            </p>

            {/* Operational Summary 6-Stats Grid with Integrity Labels */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 font-['Geist'] text-[13px] font-medium">
              <button
                onClick={() => onNavigate('trend-scout')}
                className="flex items-center text-zinc-300 hover:text-[#d4af37] transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-amber-400 group-hover:scale-110 transition-transform">
                  trending_up
                </span>
                <div>
                  <div>{language === 'pt' ? '4 Sinais de Tendência' : '4 Trend Signals'}</div>
                  <div className="text-[10px] font-mono text-amber-400/80 uppercase">Demo Data Mode</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('product-mgmt')}
                className="flex items-center text-zinc-300 hover:text-[#d4af37] transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-[#d4af37] group-hover:scale-110 transition-transform">
                  category
                </span>
                <div>
                  <div>{language === 'pt' ? '6 Itens no Catálogo' : '6 Product Profiles'}</div>
                  <div className="text-[10px] font-mono text-zinc-400 uppercase">3 Verified / 3 Demo</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('supplier-intel')}
                className="flex items-center text-zinc-300 hover:text-[#d4af37] transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-emerald-400 group-hover:scale-110 transition-transform">
                  factory
                </span>
                <div>
                  <div>{language === 'pt' ? '8 Fornecedores Registrados' : '8 Suppliers Mapped'}</div>
                  <div className="text-[10px] font-mono text-emerald-400/90 uppercase">6 Verified / 2 In-Audit</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('compliance')}
                className="flex items-center text-red-400 hover:underline transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-red-400 group-hover:scale-110 transition-transform">
                  gavel
                </span>
                <div>
                  <div>{language === 'pt' ? '1 Auditoria CPNP' : '1 Compliance Review'}</div>
                  <div className="text-[10px] font-mono text-red-400/90 uppercase">Unverified Note</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('retail')}
                className="flex items-center text-zinc-300 hover:text-[#d4af37] transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-zinc-400 group-hover:text-[#d4af37] group-hover:scale-110 transition-transform">
                  storefront
                </span>
                <div>
                  <div>{language === 'pt' ? 'Boutique Ativa' : 'Retail Boutique'}</div>
                  <div className="text-[10px] font-mono text-emerald-400 uppercase">Live Preview</div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('supplier-intel')}
                className="flex items-center text-zinc-300 hover:text-[#d4af37] transition-colors text-left group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] mr-2 text-purple-400 group-hover:scale-110 transition-transform">
                  science
                </span>
                <div>
                  <div>{language === 'pt' ? 'Laboratório Micro-Stock' : 'Micro-Stock Lab'}</div>
                  <div className="text-[10px] font-mono text-purple-400 uppercase">2 Pilot Batches</div>
                </div>
              </button>
            </div>
          </div>

          {/* Top Recommendation Floating Card with Mandatory Integrity Badge */}
          <div
            id="card-top-recommendation"
            className="w-full lg:w-84 bg-zinc-900/95 backdrop-blur-md rounded-xl p-6 border border-[#d4af37]/30 shadow-xl ai-glow flex-shrink-0"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-['Geist'] text-[11px] font-semibold tracking-widest text-[#d4af37] uppercase flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                {language === 'pt' ? 'DESTAQUE IA' : 'AI SOURCING VERDICT'}
              </span>
              <DataIntegrityBadge dataMode="SIMULATED" size="sm" />
            </div>

            <h3 className="font-['Playfair_Display'] text-[22px] font-semibold text-white mb-1 tracking-tight">
              PDRN SALMON DNA
            </h3>
            <p className="text-xs text-zinc-400 mb-3">
              {language === 'pt' ? 'Estratégia recomendada:' : 'Recommended Strategy:'}{' '}
              <strong className="text-emerald-400 uppercase font-mono">Micro-Stock (20 units)</strong>
            </p>

            <div className="bg-zinc-800/60 p-3 rounded-lg border border-white/5 space-y-1.5 font-mono text-[12px] text-zinc-300 mb-4">
              <div className="flex justify-between">
                <span className="text-zinc-400">Estimated Landed Cost:</span>
                <span className="text-white font-bold">€9.10 / unit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Target Retail:</span>
                <span className="text-white font-bold">€48.00</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-1.5">
                <span className="text-zinc-400">Est. Contribution Margin:</span>
                <span className="text-emerald-400 font-bold">69% (Simulation)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Risk Capital:</span>
                <span className="text-[#d4af37] font-bold">€182.00 (20 units)</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                id="btn-approve-test"
                onClick={handleOpenApproveModal}
                disabled={approvedTest}
                className={`w-full py-2.5 rounded-lg font-['Geist'] text-[11px] font-semibold tracking-widest uppercase transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 ${
                  approvedTest
                    ? 'bg-emerald-700 text-white cursor-default'
                    : 'bg-[#d4af37] hover:bg-[#c5a028] text-black active:scale-98'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {approvedTest ? 'check_circle' : 'gavel'}
                </span>
                {approvedTest
                  ? (language === 'pt' ? '✓ APROVADO & ENVIADO' : '✓ APPROVED & QUEUED')
                  : (language === 'pt' ? 'AUTORIZAR COM HUMAN APPROVAL' : 'AUTHORIZE WITH HUMAN APPROVAL')}
              </button>

              <button
                onClick={() =>
                  setEvidenceModalData({
                    isOpen: true,
                    item: {
                      title: 'PDRN Salmon DNA Dermal Serum',
                      dataMode: 'SIMULATED',
                      source: 'Micro-Stock Economic Model v2.4',
                      confidence: 94,
                      verificationStatus: 'VERIFIED',
                      evidence: 'Unit wholesale cost €9.20 verified via SilkRoad EU catalog. Landed freight €0.90/u. Estimated retail €48.00 yields 69% net margin under standard €7.50 CAC benchmark.',
                      economics: {
                        wholesalePrice: 9.20,
                        freightEstimate: 0.90,
                        tariffsAndDuty: 0.60,
                        packagingAndPrep: 0.40,
                        landedCostPerUnit: 11.10,
                        retailPriceTarget: 48.00,
                        estimatedCac: 7.50,
                        paymentProcessingFee: 1.39,
                        estimatedNetMarginPercent: 69
                      }
                    }
                  })
                }
                className="w-full py-1.5 text-[11px] font-mono text-zinc-400 hover:text-white flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">visibility</span>
                {language === 'pt' ? 'Inspecionar Fontes & Fórmulas' : 'Inspect Evidence & Formula'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Fast Access Multi-Module Row with Transparent Data Mode Labeling */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Module 1: High Velocity Trends */}
        <div className="bg-zinc-900/60 rounded-xl p-6 border border-white/10 shadow-xs flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[10px] font-semibold font-mono tracking-widest uppercase text-[#d4af37] bg-[#d4af37]/15 px-2 py-0.5 rounded border border-[#d4af37]/20">
                {t('nav.trend_scout')}
              </span>
              <DataIntegrityBadge dataMode="DEMO" size="sm" />
            </div>
            <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white mb-1">
              Reedle Shot & Micro-needles
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              {language === 'pt'
                ? 'Sinal de tendência em modo de demonstração. Conectores de API ao vivo (Google Trends / TikTok) desconectados.'
                : 'Demonstration trend signal profile. Real external APIs (Google Trends, Naver DataLab, TikTok) disconnected.'}
            </p>
            <div className="text-[10px] font-mono text-zinc-500 mb-4">
              Source: <span className="text-zinc-400">Simulated Market Signal Engine (Demo)</span>
            </div>
          </div>
          <button
            onClick={() => {
              onSelectTrend('trend-1');
              onNavigate('trend-scout');
            }}
            className="text-xs font-semibold text-[#d4af37] hover:text-white flex items-center gap-1 group pt-2 border-t border-white/5 cursor-pointer"
          >
            {language === 'pt' ? 'Explorar Dossiê da Tendência' : 'Explore Trend Deep Dive'}
            <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Module 2: Compliance Sentinel Alert */}
        <div className="bg-zinc-900/60 rounded-xl p-6 border border-white/10 shadow-xs flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[10px] font-semibold font-mono tracking-widest uppercase text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/40">
                {language === 'pt' ? 'Auditoria de Conformidade' : 'Compliance Audit'}
              </span>
              <DataIntegrityBadge dataMode="DEMO" size="sm" />
            </div>
            <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white mb-1">
              COSRX Centella PIF Status
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              {language === 'pt'
                ? 'Afirmação não verificada substituída por auditoria documental oficial. Sem fontes para o problema alegado.'
                : 'Unverified claim replaced with official documentary audit requirement. No verified source for claimed issue.'}
            </p>
            <div className="text-[10px] font-mono text-amber-400 mb-4">
              Status: <strong>UNVERIFIED (Verify Documentation)</strong>
            </div>
          </div>
          <button
            onClick={() => onNavigate('compliance')}
            className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 group pt-2 border-t border-white/5 cursor-pointer"
          >
            {language === 'pt' ? 'Ver Painel de Conformidade' : 'Inspect Compliance Audit'}
            <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Module 3: Verified Supplier Sourcing */}
        <div className="bg-zinc-900/60 rounded-xl p-6 border border-white/10 shadow-xs flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[10px] font-semibold font-mono tracking-widest uppercase text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded border border-white/10">
                OEM / ODM Seul
              </span>
              <DataIntegrityBadge dataMode="VERIFIED" size="sm" />
            </div>
            <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white mb-1">
              Cosmax Inc. & Kolmar Korea
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              {language === 'pt'
                ? 'Fabricantes registrados com certificações ISO 22716 e registros oficiais no MFDS coreano auditados.'
                : 'Direct Korean manufacturers verified via MFDS registry & ISO 22716 certification dossiers.'}
            </p>
            <div className="text-[10px] font-mono text-emerald-400 mb-4">
              Source: <span className="text-zinc-300">Korean MFDS & ISO 22716 Register</span>
            </div>
          </div>
          <button
            onClick={() => onNavigate('supplier-intel')}
            className="text-xs font-semibold text-[#d4af37] hover:text-white flex items-center gap-1 group pt-2 border-t border-white/5 cursor-pointer"
          >
            {language === 'pt' ? 'Ver Matriz de Fornecedores' : 'View Supplier Matrix'}
            <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>
      </div>

      {/* 2.5: WHAT SHOULD WE DO TODAY? Sourcing & Store Owner Action Center */}
      <section className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-[#d4af37]/10 rounded-2xl p-6 md:p-8 border border-[#d4af37]/30 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/10">
          <div>
            <span className="text-[10px] font-mono font-bold text-[#d4af37] tracking-widest uppercase bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
              {language === 'pt' ? 'CENTRO DE DECISÃO DO PROPRIETÁRIO' : 'STORE OWNER DAILY ACTION ENGINE'}
            </span>
            <h3 className="font-['Playfair_Display'] text-[24px] font-bold text-white mt-1">
              {language === 'pt' ? 'O que devemos fazer hoje?' : 'What Should We Do Today?'}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {language === 'pt'
                ? 'Decisões priorizadas pela IA com requisitos explícitos de Human In The Loop.'
                : 'AI-prioritized actions with explicit Human-In-The-Loop approval gates.'}
            </p>
          </div>

          <button
            onClick={() => onNavigate('supplier-intel')}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/10 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#d4af37]">science</span>
            {language === 'pt' ? 'Ver Laboratório de Testes' : 'Open Product Test Lab'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Action 1 */}
          <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/10 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-mono font-bold rounded text-[9px] uppercase border border-emerald-800">
                  MICRO-STOCK VALIDATION
                </span>
                <DataIntegrityBadge dataMode="SIMULATED" size="sm" />
              </div>
              <h4 className="font-['Playfair_Display'] text-[16px] font-bold text-white">
                PDRN Salmon DNA 20u Pilot
              </h4>
              <p className="text-zinc-400 text-[11px] mt-1">
                Order 20-unit sample batch (€182 risk capital) to test 14-day conversion rate before committing to 1,000u OEM line.
              </p>
            </div>
            <button
              onClick={handleOpenApproveModal}
              className="w-full py-2 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold uppercase rounded-lg text-[10px] tracking-wider cursor-pointer"
            >
              Authorize Pilot Batch
            </button>
          </div>

          {/* Action 2 */}
          <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/10 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="px-2 py-0.5 bg-blue-950 text-blue-400 font-mono font-bold rounded text-[9px] uppercase border border-blue-800">
                  DIRECT OEM NEGOTIATION
                </span>
                <DataIntegrityBadge dataMode="VERIFIED" size="sm" />
              </div>
              <h4 className="font-['Playfair_Display'] text-[16px] font-bold text-white">
                Cosmax Inc. Direct RFQ
              </h4>
              <p className="text-zinc-400 text-[11px] mt-1">
                Transition verified PDRN formulation from EU distributor (€9.20) to Seoul factory direct (€5.10), elevating margin to 78%.
              </p>
            </div>
            <button
              onClick={() => onNavigate('supplier-intel')}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase rounded-lg text-[10px] tracking-wider cursor-pointer"
            >
              Request OEM Quote
            </button>
          </div>

          {/* Action 3 */}
          <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/10 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="px-2 py-0.5 bg-amber-950 text-amber-400 font-mono font-bold rounded text-[9px] uppercase border border-amber-800">
                  REGULATORY AUDIT
                </span>
                <DataIntegrityBadge dataMode="DEMO" size="sm" />
              </div>
              <h4 className="font-['Playfair_Display'] text-[16px] font-bold text-white">
                Verify Centella PIF File
              </h4>
              <p className="text-zinc-400 text-[11px] mt-1">
                Request official lab stability certificate directly from COSRX / Korean export agent before approving wholesale restock.
              </p>
            </div>
            <button
              onClick={() => onNavigate('compliance')}
              className="w-full py-2 bg-zinc-700 hover:bg-zinc-600 text-white font-bold uppercase rounded-lg text-[10px] tracking-wider cursor-pointer"
            >
              Audit Dossier
            </button>
          </div>
        </div>
      </section>

      {/* 3. Featured Active Inventory with Data Integrity Badges */}
      <div className="bg-zinc-900/60 rounded-xl border border-white/10 p-6 shadow-xs backdrop-blur-md">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-white/5">
          <div>
            <h3 className="font-['Playfair_Display'] text-[22px] font-semibold text-white">
              {language === 'pt' ? 'Produtos em Alta Velocidade' : 'Product Inventory & Integrity'}
            </h3>
            <p className="text-xs text-zinc-400">
              {language === 'pt'
                ? 'Cada produto exibe com transparência seu status de verificação e fonte de dados.'
                : 'Every catalog item transparently displays its data integrity state and verification source.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onNavigate('product-mgmt')}
              className="px-3.5 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {language === 'pt' ? 'Ver Estoque Completo' : 'Full Inventory Table'}
            </button>
            <button
              onClick={onOpenAnalysisModal}
              className="px-3.5 py-1.5 rounded-lg bg-[#d4af37] text-black text-xs font-semibold hover:bg-[#c5a028] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
              {t('overview.action.screen_ing')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRODUCTS.slice(0, 4).map((product) => (
            <div
              key={product.id}
              onClick={() =>
                setEvidenceModalData({
                  isOpen: true,
                  item: {
                    title: `${product.brand} - ${product.name}`,
                    dataMode: product.dataMode || 'DEMO',
                    source: product.source || 'Internal Demo Matrix',
                    sourceUrl: product.sourceUrl,
                    confidence: product.confidence || 90,
                    verificationStatus: product.verificationStatus || 'PARTIALLY_VERIFIED',
                    evidence: product.evidence || 'Standard demonstration profile based on K-Beauty benchmarks.',
                    economics: {
                      wholesalePrice: product.supplierOptions[0]?.unitCost || 5.00,
                      freightEstimate: product.supplierOptions[0]?.shippingCostPerUnit || 1.10,
                      landedCostPerUnit: product.supplierOptions[0]?.estimatedLandedCost || 6.80,
                      retailPriceTarget: product.price,
                      estimatedNetMarginPercent: product.margin
                    }
                  }
                })
              }
              className="group cursor-pointer p-3.5 rounded-xl border border-white/5 hover:border-[#d4af37]/40 hover:shadow-lg transition-all bg-zinc-900/40 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-3 bg-zinc-950">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {product.badge && (
                      <span className="bg-black/80 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-semibold text-[#d4af37] border border-[#d4af37]/30">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <div className="absolute top-2 right-2">
                    <DataIntegrityBadge dataMode={product.dataMode || 'DEMO'} size="sm" />
                  </div>
                </div>

                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-['Playfair_Display'] text-[15px] font-semibold text-white group-hover:text-[#d4af37] transition-colors line-clamp-1">
                      {product.name}
                    </h4>
                    <p className="text-[11px] text-zinc-400">{product.brand}</p>
                  </div>
                  <span className="text-xs font-bold font-mono text-white">
                    {product.price != null && Number.isFinite(product.price) && product.price > 0
                      ? `€${product.price.toFixed(2)}`
                      : 'Indisponível'}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-white/5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>
                    {language === 'pt' ? 'Margem:' : 'Margin:'}{' '}
                    <strong className="text-emerald-400">
                      {product.price != null && product.margin != null ? `${product.margin}%` : '—'}
                    </strong>
                  </span>
                  <span className="text-zinc-500 font-mono text-[10px]">
                    {product.verificationStatus === 'VERIFIED' ? '✓ CPNP Verified' : 'Demo Profile'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-[#d4af37] font-mono hover:underline flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[12px]">search</span>
                    Evidence
                  </span>
                  {onOpenSocialModal && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSocialModal(product.name);
                      }}
                      className="text-zinc-400 hover:text-[#d4af37] flex items-center gap-1 text-[10px] uppercase font-bold"
                    >
                      <span className="material-symbols-outlined text-[12px]">campaign</span>
                      Ads AI
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Evidence Detail Modal */}
      {evidenceModalData.isOpen && evidenceModalData.item && (
        <EvidenceDetailModal
          isOpen={evidenceModalData.isOpen}
          onClose={() => setEvidenceModalData({ isOpen: false })}
          title={evidenceModalData.item.title}
          dataMode={evidenceModalData.item.dataMode}
          source={evidenceModalData.item.source}
          sourceUrl={evidenceModalData.item.sourceUrl}
          sourceName={evidenceModalData.item.sourceName}
          capturedAt={evidenceModalData.item.capturedAt}
          lastVerifiedAt={evidenceModalData.item.lastVerifiedAt}
          confidence={evidenceModalData.item.confidence}
          evidence={evidenceModalData.item.evidence}
          verificationStatus={evidenceModalData.item.verificationStatus}
          economicBreakdown={evidenceModalData.item.economics}
        />
      )}

      {/* Human In The Loop Approval Modal */}
      {approvalModalData.isOpen && approvalModalData.data && (
        <HumanApprovalModal
          isOpen={approvalModalData.isOpen}
          onClose={() => setApprovalModalData({ isOpen: false })}
          onConfirm={handleConfirmApproval}
          actionType={approvalModalData.data.actionType}
          title={approvalModalData.data.title}
          productName={approvalModalData.data.productName}
          supplierName={approvalModalData.data.supplierName}
          quantity={approvalModalData.data.quantity}
          capitalRequired={approvalModalData.data.capitalRequired}
          estimatedMargin={approvalModalData.data.estimatedMargin}
          riskLevel={approvalModalData.data.riskLevel}
          unitLandedCost={approvalModalData.data.unitLandedCost}
          targetRetail={approvalModalData.data.targetRetail}
          reasoning={approvalModalData.data.reasoning}
        />
      )}
    </div>
  );
};

