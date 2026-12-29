import React from 'react';
import { OpportunityScoreRecord } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ActiveOpportunityBarProps {
  activeOpportunity: OpportunityScoreRecord;
  onChangeOpportunity?: () => void;
  onNavigateToCampaign?: () => void;
}

export const ActiveOpportunityBar: React.FC<ActiveOpportunityBarProps> = ({
  activeOpportunity,
  onChangeOpportunity,
  onNavigateToCampaign,
}) => {
  const { language } = useLanguage();

  if (!activeOpportunity) return null;

  return (
    <div className="mb-6 p-3 px-4 rounded-xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-black border border-[#d4af37]/30 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-['Geist'] transition-all">
      {/* Left: Indicator & Active Opportunity Identity */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#d4af37]">
          <span className="material-symbols-outlined text-[18px]">verified</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400">
              {language === 'pt' ? 'OPORTUNIDADE ATIVA' : 'ACTIVE OPPORTUNITY'}
            </span>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Score {activeOpportunity.opportunityScore}/100
            </span>
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
            <span>{activeOpportunity.productName}</span>
            <span className="text-zinc-400 font-normal text-xs">({activeOpportunity.brand})</span>
          </h4>
        </div>
      </div>

      {/* Center/Right: Scores & Quick Action */}
      <div className="flex items-center gap-3 self-end sm:self-center">
        <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
          <div className="px-2.5 py-1 rounded-md bg-zinc-900/90 border border-white/5 text-zinc-300">
            <span className="text-zinc-500 text-[10px] mr-1">COM</span>
            <span className="font-bold text-[#d4af37]">91</span>
          </div>
          <div className="px-2.5 py-1 rounded-md bg-zinc-900/90 border border-white/5 text-zinc-300">
            <span className="text-zinc-500 text-[10px] mr-1">TRUST</span>
            <span className="font-bold text-emerald-400">94</span>
          </div>
          <div className="px-2.5 py-1 rounded-md bg-zinc-900/90 border border-white/5 text-zinc-300">
            <span className="text-zinc-500 text-[10px] mr-1">READY</span>
            <span className="font-bold text-emerald-400">92</span>
          </div>
        </div>

        {onChangeOpportunity && (
          <button
            onClick={onChangeOpportunity}
            className="text-[11px] font-mono text-zinc-400 hover:text-zinc-200 px-2.5 py-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {language === 'pt' ? 'Trocar' : 'Switch'}
          </button>
        )}

        {onNavigateToCampaign && (
          <button
            onClick={onNavigateToCampaign}
            className="text-[11px] font-bold bg-[#d4af37] text-black hover:bg-[#c5a028] px-3 py-1.5 rounded-lg transition-all shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">rocket_launch</span>
            <span>{language === 'pt' ? 'Campanha' : 'Campaign'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
