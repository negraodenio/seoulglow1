import React, { useState, useEffect } from 'react';
import { analyzeTrendQuery, AnalysisResult } from '../services/geminiService';
import { useLanguage } from '../context/LanguageContext';

interface RunAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const RunAnalysisModal: React.FC<RunAnalysisModalProps> = ({
  isOpen,
  onClose,
  initialQuery,
}) => {
  const [query, setQuery] = useState(initialQuery || 'PDRN Salmon DNA');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { language } = useLanguage();

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  if (!isOpen) return null;

  const handleRunAnalysis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await analyzeTrendQuery(query);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const presetQueries = [
    'PDRN Salmon DNA',
    'VT Reedle Shot Spicules',
    'Galactomyces 84% Ferment',
    'Artemisia Cold Brew Extract',
    'Ectoin + Ceramide 1:3:1 Barrier',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl border border-white/10 relative animate-scaleIn text-zinc-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">auto_awesome</span>
          </div>
          <div>
            <h2 className="font-['Playfair_Display'] text-[24px] font-semibold text-white">
              {language === 'pt' ? 'IA de Formulação & Inteligência de Mercado' : 'AI Formulation & Market Intelligence'}
            </h2>
            <p className="text-xs text-zinc-400 font-['Geist']">
              {language === 'pt'
                ? 'Sintetize pesquisa clínica coreana, conformidade regulatória CPNP da UE e viabilidade comercial.'
                : 'Synthesize Korean clinical active research, EU regulatory CPNP safety, and commercial feasibility.'}
            </p>
          </div>
        </div>

        {/* Search input form */}
        <form onSubmit={handleRunAnalysis} className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold font-mono text-zinc-300 uppercase mb-1.5">
              {language === 'pt' ? 'Insira Ativo, Tendência ou Conceito de Produto' : 'Enter Ingredient, Trend, or Product Concept'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={language === 'pt' ? 'ex: PDRN Salmon DNA, Peptídeos Exossomos...' : 'e.g., PDRN Salmon DNA, Exosome Peptides...'}
                className="flex-1 p-3 bg-zinc-800 border border-white/10 rounded-xl text-sm font-['Geist'] text-white focus:outline-none focus:border-[#d4af37] placeholder-zinc-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>{language === 'pt' ? 'Analisando...' : 'Analyzing...'}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">psychology</span>
                    <span>{language === 'pt' ? 'Executar Análise' : 'Execute Analysis'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-zinc-400 mr-1">
              {language === 'pt' ? 'Sugestões:' : 'Presets:'}
            </span>
            {presetQueries.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setQuery(preset);
                }}
                className="text-[11px] bg-zinc-800/80 text-zinc-300 hover:text-[#d4af37] hover:bg-zinc-700 px-2.5 py-1 rounded-md border border-white/10 transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </form>

        {/* Loading skeleton */}
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-zinc-800 border-t-[#d4af37] animate-spin" />
            <p className="text-sm font-['Geist'] text-zinc-400">
              {language === 'pt'
                ? 'Cruzando bases dermatológicas de Seul, índice Olive Young e regulamentos CosIng da UE...'
                : 'Cross-referencing Seoul dermatology databases, Olive Young retail index, and EU CosIng regulations...'}
            </p>
          </div>
        )}

        {/* Results Container */}
        {result && !loading && (
          <div className="space-y-6 pt-4 border-t border-white/5 animate-fadeIn">
            {/* Top metrics summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-zinc-800/60 rounded-xl border border-white/5">
                <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">
                  {language === 'pt' ? 'Índice de Confiança' : 'Confidence Score'}
                </span>
                <div className="text-2xl font-bold font-mono text-[#d4af37]">
                  {result.confidenceScore}%
                </div>
                <span className="text-[11px] text-zinc-400">{result.category}</span>
              </div>

              <div className="p-4 bg-zinc-800/60 rounded-xl border border-white/5">
                <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">
                  {language === 'pt' ? 'Velocidade Global' : 'Global Velocity'}
                </span>
                <div className="text-2xl font-bold font-mono text-emerald-400">
                  {result.marketMomentum}
                </div>
                <span className="text-[11px] text-zinc-400">
                  {language === 'pt' ? 'Alta aceleração de viralidade' : 'High virality velocity'}
                </span>
              </div>

              <div className="p-4 bg-zinc-800/60 rounded-xl border border-white/5">
                <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">
                  {language === 'pt' ? 'Margem Bruta Estimada' : 'Estimated Gross Margin'}
                </span>
                <div className="text-2xl font-bold font-mono text-white">
                  {result.estimatedMargin}
                </div>
                <span className="text-[11px] text-zinc-400">
                  {language === 'pt' ? 'Lote OEM de 5k+ unidades' : 'OEM Batch of 5k+ units'}
                </span>
              </div>
            </div>

            {/* Strategic Summary */}
            <div className="bg-zinc-800/40 p-4 rounded-xl border border-white/5">
              <h4 className="font-['Playfair_Display'] text-[18px] font-semibold text-white mb-2">
                {language === 'pt' ? 'Síntese Executiva' : 'Executive Synthesis'}
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed">{result.summary}</p>
            </div>

            {/* Regulatory & Actives Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Key Actives */}
              <div className="p-4 bg-zinc-800/60 rounded-xl border border-white/5">
                <h5 className="font-mono text-xs font-bold text-white uppercase mb-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#d4af37]">science</span>
                  {language === 'pt' ? 'Ativos Sinérgicos Recomendados' : 'Recommended Synergistic Actives'}
                </h5>
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {result.keyActives.map((act, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* EU Compliance Check */}
              <div className="p-4 bg-zinc-800/60 rounded-xl border border-white/5">
                <h5 className="font-mono text-xs font-bold text-white uppercase mb-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-emerald-400">
                    verified_user
                  </span>
                  {language === 'pt' ? 'Conformidade Regulatória UE (CPNP)' : 'EU Regulatory CPNP Readiness'}
                </h5>
                <div className="space-y-2 text-xs">
                  {result.euComplianceCheck.map((chk, i) => (
                    <div key={i} className="border-b border-white/5 pb-1.5 last:border-none">
                      <div className="flex justify-between font-semibold">
                        <span className="text-zinc-200">{chk.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                            chk.status === 'APPROVED'
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/40'
                              : 'bg-red-950/80 text-red-400 border border-red-700/40'
                          }`}
                        >
                          {chk.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{chk.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Strategic Advice */}
            <div className="p-4 bg-zinc-800/40 rounded-xl border border-white/5">
              <h5 className="font-mono text-xs font-bold text-[#d4af37] uppercase mb-2 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                {language === 'pt' ? 'Roteiro Comercial' : 'Commercial Roadmap'}
              </h5>
              <ul className="space-y-1.5 text-xs text-zinc-300">
                {result.strategicAdvice.map((adv, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">0{i + 1}.</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Action */}
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-[#d4af37] text-black text-xs font-semibold rounded-lg hover:bg-[#c5a028] uppercase tracking-wider cursor-pointer"
              >
                {language === 'pt' ? 'Salvar no Portfólio de Tendências' : 'Save to Trend Portfolio'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

