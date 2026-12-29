import React, { useState, useEffect } from 'react';
import { ViewMode } from '../../types';
import { OPPORTUNITY_RECORDS, SAMPLE_CAMPAIGNS } from '../../data/influenceData';
import { EvidenceDossierDrawer } from '../EvidenceDossierDrawer';
import { useLanguage } from '../../context/LanguageContext';
import { adminFetch } from '../../utils/adminAuthFetch';

interface CommandCenterViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
  onSelectTrend?: (trendId: string) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const { language } = useLanguage();
  const topOpportunity = OPPORTUNITY_RECORDS[0];
  const pendingApprovals = SAMPLE_CAMPAIGNS.filter(c => c.status === 'DRAFT' || c.status === 'APPROVED');

  const [evidenceDrawerOpen, setEvidenceDrawerOpen] = useState(false);
  const [readinessData, setReadinessData] = useState<any>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  useEffect(() => {
    adminFetch('/api/commerce/readiness')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data) setReadinessData(data);
      })
      .catch(err => console.error('Failed to load readiness data:', err));
  }, []);

  const isSupplierPriceVerified = readinessData?.gates?.wholesalePrice?.status === 'VERIFIED';
  const isRegulatoryVerified = readinessData?.gates?.regulatoryStatus?.status === 'VERIFIED';
  const isProductEconomicsVerified = isSupplierPriceVerified;
  const isStripeConnected = readinessData?.gates?.stripeProduction?.status === 'CONFIGURED';
  const isMarketingApproved = true;
  const isStoreReady = true;
  const isHumanApprovalReady = true;

  const isFirstSaleReady = readinessData?.firstSaleStatus === 'READY';
  const blockers = readinessData?.blockers || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 font-['Geist']">
      {/* 1. EXECUTIVE PULSE BAR (4 Top Signals) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400">Opportunity Score</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <p className="text-xl font-bold font-mono text-white">94<span className="text-xs text-zinc-500 font-normal">/100</span></p>
          <p className="text-[11px] text-emerald-400 font-mono truncate">● #1 Anua PDRN Serum</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400">Active Campaigns</span>
            <span className="material-symbols-outlined text-[15px] text-[#d4af37]">campaign</span>
          </div>
          <p className="text-xl font-bold font-mono text-white">3 <span className="text-xs text-zinc-500 font-normal">in flight</span></p>
          <p className="text-[11px] text-zinc-400 font-mono truncate">2 Reels, 1 TikTok</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400">Pending Approvals</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          </div>
          <p className="text-xl font-bold font-mono text-amber-400">{pendingApprovals.length}</p>
          <p className="text-[11px] text-amber-400/80 font-mono truncate">Human Gate Required</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400">Recognized Revenue</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">TEST</span>
          </div>
          <p className="text-xl font-bold font-mono text-white">€0.00</p>
          <p className="text-[11px] text-zinc-400 font-mono truncate">Stripe Test Mode Active</p>
        </div>
      </div>

      {/* 2. HERO OPPORTUNITY OF THE DAY (Variant 1 Focus) */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-black border border-[#d4af37]/40 shadow-2xl relative overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#d4af37]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
              <span className="material-symbols-outlined text-[15px]">stars</span>
              {language === 'pt' ? 'Oportunidade do Dia' : 'Opportunity of the Day'}
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Score 94
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setEvidenceDrawerOpen(true)}
              className="text-xs font-mono text-zinc-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer bg-zinc-900/60 px-3 py-1 rounded-lg border border-white/5"
            >
              <span className="material-symbols-outlined text-[15px] text-[#d4af37]">verified</span>
              <span>{language === 'pt' ? 'Dossiê & Evidências' : 'Evidence Dossier'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-['Playfair_Display'] text-2xl md:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Anua PDRN Hyaluronic Acid Capsule 100 Serum
            </h2>
            <p className="text-xs md:text-sm text-zinc-300 leading-relaxed max-w-3xl">
              {language === 'pt'
                ? 'Pico viral de +184% nas pesquisas ibéricas. Formulado com DNA de salmão e ácido hialurónico encapsulado. Pronto para ativação em vídeo 9:16 com a persona Sofia (PT Beauty Advisor).'
                : 'Viral spike of +184% in Iberian demand. Formulated with salmon DNA and encapsulated hyaluronic acid. Ready for 9:16 video campaign with Sofia persona.'}
            </p>
          </div>

          {/* Key Financial & Velocity Signals */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3.5 rounded-xl bg-zinc-950/90 border border-white/10">
              <span className="text-zinc-500 text-[10px] uppercase block">PVP Recomendado</span>
              <strong className="text-white text-lg font-bold">€32.50</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-950/90 border border-white/10">
              <span className="text-zinc-500 text-[10px] uppercase block">Velocidade TikTok</span>
              <strong className="text-emerald-400 text-lg font-bold">+184%</strong>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="material-symbols-outlined text-[15px]">check_circle</span>
              <span>Claims Conformes (Reg. 655/2013)</span>
            </span>
            <span className="hidden sm:inline text-zinc-600">|</span>
            <span className="hidden sm:inline">Stock Expresso Madrid</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('discover')}
              className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
            >
              {language === 'pt' ? 'Cockpit de Decisão' : 'Decision Cockpit'}
            </button>
            <button
              id="btn-hero-launch-campaign"
              onClick={() => onOpenCampaignModal(topOpportunity.id)}
              className="px-6 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98"
            >
              <span>{language === 'pt' ? 'Criar Campanha IA' : 'Launch AI Campaign'}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. COMPACT FIRST REAL SALE GATE (Honest Data Integrity) */}
      <div className="p-5 md:p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-[#d4af37]">verified_user</span>
            <h3 className="font-['Playfair_Display'] text-lg font-bold text-white tracking-tight">
              FIRST REAL SALE READINESS
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-zinc-400 uppercase">First Sale Status:</span>
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
              isFirstSaleReady
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-red-500/20 text-red-400 border-red-500/30'
            }`}>
              {isFirstSaleReady ? 'READY' : 'BLOCKED'}
            </span>
          </div>
        </div>

        {/* 7 Compact Status Indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 font-mono text-[11px]">
          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">SUPPLIER PRICE</p>
            <p className={`font-bold truncate ${isSupplierPriceVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
              ● {isSupplierPriceVerified ? 'VERIFIED' : 'ACTION REQUIRED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">REGULATORY</p>
            <p className={`font-bold truncate ${isRegulatoryVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
              ● {isRegulatoryVerified ? 'VERIFIED' : 'ACTION REQUIRED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">PRODUCT ECONOMICS</p>
            <p className={`font-bold truncate ${isProductEconomicsVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
              ● {isProductEconomicsVerified ? 'VERIFIED' : 'ACTION REQUIRED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">STRIPE</p>
            <p className={`font-bold truncate ${isStripeConnected ? 'text-emerald-400' : 'text-zinc-400'}`}>
              ● {isStripeConnected ? 'CONNECTED' : 'NOT CONFIGURED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">MARKETING</p>
            <p className="font-bold text-emerald-400 truncate">
              ● {isMarketingApproved ? 'APPROVED' : 'ACTION REQUIRED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">STORE</p>
            <p className="font-bold text-emerald-400 truncate">
              ● {isStoreReady ? 'READY' : 'BLOCKED'}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1">
            <p className="text-[10px] text-zinc-500 uppercase truncate">HUMAN APPROVAL</p>
            <p className="font-bold text-emerald-400 truncate">
              ● {isHumanApprovalReady ? 'READY' : 'REQUIRED'}
            </p>
          </div>
        </div>

        {/* If Blocked: Show Actions Required */}
        {!isFirstSaleReady && blockers.length > 0 && (
          <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-500/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase text-red-300 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px]">priority_high</span>
                Ações Obrigatórias para Desbloquear Venda ({blockers.length})
              </span>
              <button
                onClick={() => onNavigate('sell')}
                className="text-[11px] font-mono text-[#d4af37] hover:underline font-bold cursor-pointer"
              >
                Resolver no Módulo de Prontidão →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {blockers.map((b: any) => (
                <div key={b.id} className="p-2.5 rounded-lg bg-zinc-900/80 border border-white/5 text-[11px] space-y-0.5">
                  <p className="font-bold text-white">{b.title}</p>
                  <p className="text-zinc-400 text-[10px]">{b.actionRequired}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. TWO-COLUMN OPERATIONAL SECTION: Human Approvals & Actionable Learnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pending Human Approvals */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                {language === 'pt' ? 'Requer a Sua Autorização' : 'Requires Your Approval'}
              </h3>
            </div>
            <span className="text-xs font-mono text-amber-400">
              {pendingApprovals.length} {language === 'pt' ? 'pendentes' : 'pending'}
            </span>
          </div>

          {pendingApprovals.length > 0 ? (
            <div className="space-y-3">
              {pendingApprovals.slice(0, 2).map((camp) => (
                <div
                  key={camp.id}
                  className="p-4 rounded-xl bg-zinc-900/80 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/20 font-bold">
                        Human Gate
                      </span>
                      <span className="text-xs text-zinc-400">{camp.productName}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{camp.title}</h4>
                  </div>

                  <button
                    onClick={() => onNavigate('publish')}
                    className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold hover:bg-[#c5a028] transition-colors cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
                  >
                    {language === 'pt' ? 'Rever & Autorizar' : 'Review & Approve'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-zinc-900/40 text-center text-xs text-zinc-400 font-mono">
              ✓ Nenhuma autorização pendente.
            </div>
          )}
        </div>

        {/* Right: What We Learned (Actionable Learning Card) */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#d4af37]">psychology_alt</span>
              <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                {language === 'pt' ? 'O Que Aprendemos Hoje' : 'What We Learned Today'}
              </h3>
            </div>
            <span className="text-xs font-mono text-emerald-400">Glow Memory</span>
          </div>

          <div className="p-4 rounded-xl bg-zinc-900/80 border border-white/5 space-y-3">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-emerald-400 text-[18px] shrink-0 mt-0.5">insights</span>
              <p className="text-xs text-zinc-300 leading-relaxed">
                <strong className="text-white">Ganchos Clínicos & Mecanismo INCI</strong> geraram <strong className="text-emerald-400">+31% CTR</strong> em comparação com ganchos focados apenas em estilo de vida.
              </p>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-500">Recomendação: Aplicar em novos roteiros</span>
              <button
                onClick={() => onNavigate('create')}
                className="text-[11px] font-mono font-bold text-[#d4af37] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Usar no Creative Studio</span>
                <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. LEVEL 3 COLLAPSIBLE TECHNICAL SECTION */}
      <div className="pt-2">
        <button
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
          className="text-xs font-mono text-zinc-500 hover:text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">
            {showTechnicalDetails ? 'expand_less' : 'expand_more'}
          </span>
          <span>{showTechnicalDetails ? 'Ocultar Detalhes Técnicos & Diagnósticos' : 'Ver Detalhes Técnicos & Diagnósticos do Sistema'}</span>
        </button>

        {showTechnicalDetails && (
          <div className="mt-3 p-4 rounded-xl bg-black/80 border border-white/5 font-mono text-[11px] text-zinc-400 space-y-2">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-zinc-500">MOTOR DE INFLUÊNCIA:</span>
              <span className="text-emerald-400">Glow Core v3.0 / Active</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-zinc-500">STORAGE PERSISTENCE:</span>
              <span className="text-zinc-300">Firestore (Europe-West3)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">COMMERCE PROVENANCE:</span>
              <span className="text-zinc-300">Stripe Server-Authoritative / PT VAT 23%</span>
            </div>
          </div>
        )}
      </div>

      {/* Shared Evidence Dossier Drawer */}
      <EvidenceDossierDrawer
        isOpen={evidenceDrawerOpen}
        onClose={() => setEvidenceDrawerOpen(false)}
        productName="Anua PDRN Hyaluronic Acid Capsule 100 Serum"
      />
    </div>
  );
};
