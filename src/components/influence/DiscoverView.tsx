import React, { useState } from 'react';
import { ViewMode, OpportunityScoreRecord } from '../../types';
import { OPPORTUNITY_RECORDS } from '../../data/influenceData';
import { EvidenceDossierDrawer } from '../EvidenceDossierDrawer';
import { ActiveOpportunityBar } from '../ActiveOpportunityBar';
import { useLanguage } from '../../context/LanguageContext';

interface DiscoverViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const { language } = useLanguage();
  const [selectedOppId, setSelectedOppId] = useState<string>(OPPORTUNITY_RECORDS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [evidenceDrawerOpen, setEvidenceDrawerOpen] = useState(false);

  const selectedOpp =
    OPPORTUNITY_RECORDS.find((o) => o.id === selectedOppId) || OPPORTUNITY_RECORDS[0];

  const filteredOpportunities = OPPORTUNITY_RECORDS.filter((opp) => {
    const matchesSearch =
      opp.trendName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = filterCategory === 'All' || opp.category.includes(filterCategory);
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 font-['Geist']">
      {/* Persistent Flight Deck Active Opportunity Context */}
      <ActiveOpportunityBar
        activeOpportunity={selectedOpp}
        onNavigateToCampaign={() => onOpenCampaignModal(selectedOpp.id)}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/10 px-2.5 py-0.5 rounded-full border border-[#d4af37]/20 font-bold">
              Executive Opportunity Cockpit
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● VERIFIED DATA
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white tracking-tight">
            {language === 'pt' ? 'Descoberta & Decisão Comercial' : 'Discover & Commercial Decision'}
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm font-['Geist'] mt-1">
            {language === 'pt'
              ? 'Análise com convicção executiva: Da deteção da tendência ao cálculo de margem e lançamento de campanha.'
              : 'Executive conviction analysis: From trend detection to margin calculus and campaign launch.'}
          </p>
        </div>

        <button
          id="btn-discover-launch"
          onClick={() => onOpenCampaignModal(selectedOpp.id)}
          className="px-6 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
          <span>{language === 'pt' ? `Lançar Campanha (Score ${selectedOpp.opportunityScore})` : `Launch Campaign (Score ${selectedOpp.opportunityScore})`}</span>
        </button>
      </div>

      {/* 1. EXECUTIVE COCKPIT: What did we find? Why it matters? What next? */}
      <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-white/10 space-y-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase text-zinc-500">PRODUTO SELECIONADO</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                SCORE {selectedOpp.opportunityScore}/100
              </span>
            </div>
            <h2 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white">
              {selectedOpp.productName}
            </h2>
            <p className="text-xs text-[#d4af37] font-mono mt-0.5">
              {selectedOpp.brand} • {selectedOpp.category}
            </p>
          </div>

          <button
            onClick={() => setEvidenceDrawerOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-mono border border-white/10 flex items-center gap-2 transition-colors cursor-pointer self-start lg:self-auto shrink-0"
          >
            <span className="material-symbols-outlined text-[16px] text-[#d4af37]">folder_managed</span>
            <span>{language === 'pt' ? 'Ver Dossiê Forense' : 'View Evidence Dossier'}</span>
          </button>
        </div>

        {/* 3 Core Executive Questions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Question 1: What did we find? */}
          <div className="p-5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-300 uppercase">
              <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center text-[11px]">1</span>
              <span>{language === 'pt' ? 'O Que Encontrámos?' : 'What Did We Find?'}</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {selectedOpp.decision.whyNow}
            </p>
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-500">Velocidade da Procura:</span>
              <span className="text-emerald-400 font-bold">+{selectedOpp.trendVelocity}%</span>
            </div>
          </div>

          {/* Question 2: Why does it matter? */}
          <div className="p-5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-300 uppercase">
              <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center text-[11px]">2</span>
              <span>{language === 'pt' ? 'Porque É Importante?' : 'Why It Matters?'}</span>
            </div>
            <div className="space-y-2 text-xs text-zinc-300">
              <div className="flex items-center justify-between font-mono">
                <span className="text-zinc-400">PVP Recomendado:</span>
                <strong className="text-white">32,50 €</strong>
              </div>
              <div className="flex items-center justify-between font-mono">
                <span className="text-zinc-400">Custo Fornecedor (TG):</span>
                <strong className="text-zinc-300">8,90 €</strong>
              </div>
              <div className="flex items-center justify-between font-mono">
                <span className="text-zinc-400">Margem Líquida Prevista:</span>
                <strong className="text-emerald-400 font-bold">{selectedOpp.decision.marginPercent}%</strong>
              </div>
            </div>
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-500">Conformidade EU:</span>
              <span className="text-emerald-400 font-bold">CPNP REGULATED</span>
            </div>
          </div>

          {/* Question 3: What should we do next? */}
          <div className="p-5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-300 uppercase">
              <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center text-[11px]">3</span>
              <span>{language === 'pt' ? 'O Que Fazer a Seguir?' : 'What Next?'}</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {language === 'pt'
                ? 'Lançar campanha de vídeo curto 9:16 com a persona Sofia (PT). O roteiro e os 5 ganchos clínicos já foram validados contra alegações cosméticas.'
                : 'Launch 9:16 UGC video campaign with Sofia persona. Script and 5 clinical hooks pre-validated against cosmetic claims regulation.'}
            </p>
            <div className="pt-2">
              <button
                onClick={() => onOpenCampaignModal(selectedOpp.id)}
                className="w-full py-2 rounded-lg bg-[#d4af37] text-black text-xs font-bold font-mono hover:bg-[#c5a028] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{language === 'pt' ? 'Abrir Campaign Studio' : 'Open Campaign Studio'}</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SECONDARY CANDIDATES DECK */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
              {language === 'pt' ? 'Catálogo de Candidatos & Oportunidades' : 'Opportunity Candidates Deck'}
            </h3>
            <p className="text-xs text-zinc-400 font-mono">
              {filteredOpportunities.length} {language === 'pt' ? 'produtos pontuados pelo Glow Engine' : 'products scored by Glow Engine'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-2 text-zinc-500 text-[16px]">
                search
              </span>
              <input
                type="text"
                placeholder={language === 'pt' ? 'Filtrar oportunidades...' : 'Filter opportunities...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-950 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>
        </div>

        {/* Opportunity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOpportunities.map((opp) => {
            const isSelected = opp.id === selectedOpp.id;
            return (
              <div
                key={opp.id}
                onClick={() => setSelectedOppId(opp.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-zinc-900 border-[#d4af37] shadow-lg'
                    : 'bg-zinc-950 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 truncate">{opp.brand}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      opp.opportunityScore >= 90
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-zinc-800 text-zinc-300 border-white/10'
                    }`}>
                      Score {opp.opportunityScore}/100
                    </span>
                  </div>

                  <h4 className="font-['Playfair_Display'] text-base font-bold text-white line-clamp-1">
                    {opp.productName}
                  </h4>

                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed font-['Geist']">
                    {opp.decision.whyNow}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Margem</span>
                    <strong className="text-white">{opp.decision.marginPercent}%</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Velocidade</span>
                    <strong className="text-emerald-400">+{opp.trendVelocity}%</strong>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOppId(opp.id);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-[#d4af37] text-black'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {isSelected ? (language === 'pt' ? 'Ativo' : 'Active') : (language === 'pt' ? 'Selecionar' : 'Select')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Forensic Evidence Drawer */}
      <EvidenceDossierDrawer
        isOpen={evidenceDrawerOpen}
        onClose={() => setEvidenceDrawerOpen(false)}
        productName={selectedOpp.productName}
      />
    </div>
  );
};
