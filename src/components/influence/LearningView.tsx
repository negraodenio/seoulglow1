import React from 'react';
import { ViewMode } from '../../types';
import { CREATIVE_EXPERIMENTS, VARIANCE_RECORDS, OPPORTUNITY_RECORDS } from '../../data/influenceData';
import { ActiveOpportunityBar } from '../ActiveOpportunityBar';
import { useLanguage } from '../../context/LanguageContext';

interface LearningViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
}

export const LearningView: React.FC<LearningViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const { language } = useLanguage();
  const activeOpp = OPPORTUNITY_RECORDS[0];

  const ACTIONABLE_INSIGHTS = [
    {
      id: 'ins-1',
      title: 'Ganchos Clínicos com Foco em INCI geram +31% CTR',
      description: 'Vídeos que explicam o mecanismo do PDRN e Ácido Hialurónico nos primeiros 3 segundos superaram abordagens genéricas de estilo de vida em Portugal e Espanha.',
      impact: '+31% CTR',
      category: 'Creative Hook',
      recommendedAction: 'Aplicar na persona Sofia & Dra. Mina',
      targetAngle: 'CLINICAL'
    },
    {
      id: 'ins-2',
      title: 'Badge de Envio 24h CTT/DPD aumenta Conversão em +18%',
      description: 'A inclusão de etiqueta visual "Envio Expresso 24h de Portugal" na zona segura do criativo 9:16 reduziu a hesitação de compra no checkout.',
      impact: '+18% Conv.',
      category: 'Conversion Asset',
      recommendedAction: 'Injetar em todos os overlays 9:16',
      targetAngle: 'UGC'
    },
    {
      id: 'ins-3',
      title: 'Formato Curto (15s) vs Longo (30s): +42% Retenção Total',
      description: 'Vídeos curtos de 12 a 15 segundos retêm 68% do público até à demonstração de compra, enquanto criativos de 30s perdem 55% aos 7 segundos.',
      impact: '+42% Retenção',
      category: 'Video Pacing',
      recommendedAction: 'Fixar padrão de 15s no Visual Studio',
      targetAngle: 'ROUTINE'
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 font-['Geist']">
      {/* Persistent Flight Deck Active Opportunity Context */}
      <ActiveOpportunityBar
        activeOpportunity={activeOpp}
        onNavigateToCampaign={() => onOpenCampaignModal(activeOpp.id)}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/10 px-2.5 py-0.5 rounded-full border border-[#d4af37]/20 font-bold">
              Insight-to-Action Decision Feed
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● MEMORY LOOP ACTIVE
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white tracking-tight">
            {language === 'pt' ? 'Aprendizagem Contínua & Inteligência de Mercado' : 'Continuous Learning & Market Intelligence'}
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm">
            {language === 'pt'
              ? 'Transforme dados de variância e performance em decisões criativas e comerciais acionáveis com 1 clique.'
              : 'Transform variance and real sales data into high-conviction creative actions with 1 click.'}
          </p>
        </div>

        <button
          onClick={() => onOpenCampaignModal()}
          className="px-6 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
          <span>{language === 'pt' ? 'Aplicar em Nova Campanha' : 'Apply to New Campaign'}</span>
        </button>
      </div>

      {/* 1. TOP ACTIONABLE INSIGHTS FEED */}
      <div className="space-y-4">
        <h3 className="font-['Playfair_Display'] text-xl font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#d4af37]">insights</span>
          {language === 'pt' ? 'Decisões & Aprendizados Prioritários' : 'Top Actionable Insights'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ACTIONABLE_INSIGHTS.map((ins) => (
            <div
              key={ins.id}
              className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-4 flex flex-col justify-between hover:border-[#d4af37]/40 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-zinc-500 uppercase">{ins.category}</span>
                  <span className="font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {ins.impact}
                  </span>
                </div>

                <h4 className="font-['Playfair_Display'] text-base font-bold text-white leading-snug">
                  {ins.title}
                </h4>

                <p className="text-xs text-zinc-400 leading-relaxed font-['Geist']">
                  {ins.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 space-y-2 font-mono text-xs">
                <p className="text-[11px] text-zinc-500">
                  Ação: <span className="text-zinc-300">{ins.recommendedAction}</span>
                </p>

                <button
                  onClick={() => onNavigate('create')}
                  className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-[#d4af37] text-zinc-200 hover:text-black font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 border border-white/10"
                >
                  <span>{language === 'pt' ? 'Aplicar no Creative Studio' : 'Apply in Creative Studio'}</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. VARIANCE ANALYSIS: PREDICTION VS ACTUALS */}
      <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-['Playfair_Display'] text-xl font-bold text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d4af37]">compare_arrows</span>
            {language === 'pt' ? 'Previsão vs. Resultado Real (Análise de Variância)' : 'Prediction vs. Real Outcomes (Variance Analysis)'}
          </h3>
          <span className="text-xs font-mono text-emerald-400">Memory Calibrated</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {VARIANCE_RECORDS.map((rec) => (
            <div
              key={rec.id}
              className="p-5 rounded-xl bg-zinc-900/80 border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-zinc-500">{rec.campaignName}</span>
                <span
                  className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                    rec.variancePercent >= 0
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}
                >
                  {rec.variancePercent >= 0 ? `+${rec.variancePercent.toFixed(1)}%` : `${rec.variancePercent.toFixed(1)}%`}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white">{rec.metricName}</h4>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="p-2 rounded-lg bg-zinc-950 border border-white/5">
                  <span className="text-[9px] text-zinc-500 uppercase block">Previsto</span>
                  <strong className="text-zinc-300">
                    {rec.predictedValue} {rec.unit}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-zinc-950 border border-white/5">
                  <span className="text-[9px] text-zinc-500 uppercase block">Real</span>
                  <strong className="text-[#d4af37]">
                    {rec.actualValue} {rec.unit}
                  </strong>
                </div>
              </div>

              <div className="pt-1 text-[11px] text-zinc-400 leading-relaxed">
                <strong className="text-zinc-300 block mb-0.5">Aprendizado:</strong>
                {rec.learningTakeaway}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
