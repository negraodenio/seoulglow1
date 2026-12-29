import React, { useState } from 'react';
import { TrendSignal, ViewMode } from '../types';
import { TREND_SIGNALS } from '../data/mockData';
import { DataIntegrityBadge } from './DataIntegrityBadge';
import { EvidenceDetailModal } from './EvidenceDetailModal';

interface TrendScoutViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAnalysisModal: (initialQuery?: string) => void;
  onOpenSocialModal?: (productName?: string) => void;
  selectedTrendId?: string;
  onSelectTrendId?: (id: string) => void;
}

export const TrendScoutView: React.FC<TrendScoutViewProps> = ({
  onNavigate,
  onOpenAnalysisModal,
  onOpenSocialModal,
  selectedTrendId,
  onSelectTrendId,
}) => {
  const [activeTrendId, setActiveTrendId] = useState<string>(selectedTrendId || 'trend-1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sourcingToast, setSourcingToast] = useState<string | null>(null);
  const [evidenceModalData, setEvidenceModalData] = useState<{
    isOpen: boolean;
    item?: any;
  }>({ isOpen: false });

  const activeTrend = TREND_SIGNALS.find((t) => t.id === activeTrendId) || TREND_SIGNALS[0];

  const handleSelect = (id: string) => {
    setActiveTrendId(id);
    if (onSelectTrendId) onSelectTrendId(id);
  };

  const handleStartSourcing = () => {
    setSourcingToast(`Sourcing dossier generated for ${activeTrend.title}. Redirecting to Supplier Intelligence...`);
    setTimeout(() => {
      setSourcingToast(null);
      onNavigate('supplier-intel');
    }, 1800);
  };

  const filteredSignals = TREND_SIGNALS.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* Toast */}
      {sourcingToast && (
        <div className="fixed top-6 right-6 z-50 bg-zinc-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-3 border border-[#d4af37]/40 animate-fadeIn">
          <span className="material-symbols-outlined text-[#d4af37]">factory</span>
          <span className="text-sm font-medium">{sourcingToast}</span>
        </div>
      )}

      {/* Header with Data Integrity Notice */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-['Geist'] text-[11px] font-semibold text-[#d4af37] px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">auto_awesome</span>
              TREND ENGINE ACTIVE
            </span>
            <DataIntegrityBadge dataMode="DEMO" size="sm" />
            <span className="font-mono text-[12px] text-zinc-400">
              Live APIs Disconnected (Showing Sample Signals)
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            Trend Explorer
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trends, ingredients..."
              className="pl-10 pr-4 py-2 bg-zinc-900 border border-white/10 rounded-lg font-['Geist'] text-[14px] text-white focus:outline-none focus:border-[#d4af37] w-full sm:w-64 placeholder-zinc-500"
            />
          </div>
          <button
            onClick={() => onOpenAnalysisModal(activeTrend.title)}
            className="bg-zinc-900 border border-white/10 hover:border-[#d4af37] p-2 rounded-lg text-white hover:bg-zinc-800 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            title="AI Formulation Deep Dive"
          >
            <span className="material-symbols-outlined text-[18px] text-[#d4af37]">auto_awesome</span>
            <span className="hidden md:inline">Analyze</span>
          </button>
        </div>
      </header>

      {/* 12-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Active Trend Signals Feed */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#d4af37]">sensors</span>
              Active Signals
            </h3>
            <span className="font-mono text-[12px] font-bold text-[#d4af37] bg-[#d4af37]/20 border border-[#d4af37]/30 px-2 py-0.5 rounded">
              {filteredSignals.length} SIGNALS
            </span>
          </div>

          <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
            {filteredSignals.map((item) => {
              const isSelected = item.id === activeTrend.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`rounded-xl p-4 transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-zinc-900 border-2 border-[#d4af37] shadow-lg'
                      : 'bg-zinc-900/60 border border-white/5 hover:border-white/20'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#d4af37] rounded-l-xl" />
                  )}

                  <div className="flex justify-between items-start mb-2 pl-2">
                    <span
                      className={`font-['Geist'] text-[11px] font-semibold tracking-wider flex items-center gap-1 uppercase ${
                        item.badgeType === 'HIGH VELOCITY'
                          ? 'text-[#d4af37]'
                          : item.badgeType === 'EMERGING'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {item.badgeType === 'HIGH VELOCITY'
                          ? 'trending_up'
                          : item.badgeType === 'EMERGING'
                          ? 'psychology'
                          : 'water_drop'}
                      </span>
                      {item.badgeType}
                    </span>
                    <DataIntegrityBadge dataMode={item.dataMode || 'DEMO'} size="sm" />
                  </div>

                  <h4 className="font-['Playfair_Display'] text-[19px] font-semibold text-white mb-1 pl-2">
                    {item.title}
                  </h4>
                  <p className="font-['Geist'] text-[13px] text-zinc-400 mb-3 pl-2 line-clamp-2 leading-relaxed">
                    {item.subtitle}
                  </p>

                  <div className="flex items-center justify-between pl-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] bg-zinc-800 text-zinc-300 py-1 px-2.5 rounded font-mono font-medium flex items-center gap-1 border border-white/5">
                        <span className="material-symbols-outlined text-[12px] text-[#d4af37]">search</span>
                        {item.searchMomentum}
                      </span>
                      <span className="text-[11px] bg-zinc-800 text-zinc-300 py-1 px-2.5 rounded font-mono font-medium flex items-center gap-1 border border-white/5">
                        <span className="material-symbols-outlined text-[12px] text-[#d4af37]">tag</span>
                        {item.source}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEvidenceModalData({
                          isOpen: true,
                          item: {
                            title: item.title,
                            dataMode: item.dataMode || 'DEMO',
                            source: item.source,
                            sourceUrl: item.sourceUrl,
                            capturedAt: item.capturedAt,
                            confidence: item.confidence,
                            evidence: item.evidence,
                            verificationStatus: item.verificationStatus,
                            economics: item.marginRange ? {
                              landedCostPerUnit: 11.20,
                              retailPriceTarget: 45.00,
                              estimatedNetMarginPercent: item.marginPercent || 64
                            } : undefined
                          }
                        });
                      }}
                      className="text-[10px] font-mono text-[#d4af37] hover:underline"
                    >
                      Evidence
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN SET: Deep Dive & Analysis */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Top Row: Deep Dive & Commercial Potential */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trend Deep Dive (Left Box) */}
            <div className="rounded-2xl p-6 bg-zinc-900 border border-white/10 shadow-xl flex flex-col relative overflow-hidden text-zinc-300">
              <div className="flex justify-between items-start mb-6 z-10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <DataIntegrityBadge dataMode={activeTrend.dataMode || 'DEMO'} size="sm" />
                    <span className="text-[11px] font-mono text-zinc-400">Confidence: {activeTrend.confidence}%</span>
                  </div>
                  <h2 className="font-['Playfair_Display'] text-[28px] md:text-[32px] font-semibold text-white mb-1">
                    {activeTrend.title}
                  </h2>
                  <p className="font-['Geist'] text-[14px] text-zinc-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
                    Category: {activeTrend.category}
                  </p>
                </div>

                {/* Circular Score Gauge */}
                <div className="w-16 h-16 rounded-full border-4 border-zinc-800 flex items-center justify-center bg-zinc-950 relative flex-shrink-0">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-zinc-800"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <path
                      className="text-[#d4af37]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={`${activeTrend.score}, 100`}
                      strokeLinecap="round"
                      strokeWidth="3"
                    />
                  </svg>
                  <span className="font-mono text-[15px] font-bold text-white z-10">
                    {activeTrend.score}
                  </span>
                </div>
              </div>

              {/* Momentum stats with Demo data label */}
              <div className="grid grid-cols-2 gap-4 mb-4 z-10">
                <div className="bg-zinc-800/60 p-4 rounded-xl border border-white/5">
                  <span className="font-['Geist'] text-[10px] font-semibold text-zinc-400 tracking-wider uppercase block mb-1">
                    SEARCH MOMENTUM (DEMO)
                  </span>
                  <div className="flex items-end gap-2">
                    <span className="font-['Playfair_Display'] text-[24px] font-semibold text-white">
                      {activeTrend.searchMomentum}
                    </span>
                    <span className="font-mono text-[12px] text-[#d4af37] mb-1 font-semibold">
                      {activeTrend.searchMomentumPeriod}
                    </span>
                  </div>
                </div>

                <div className="bg-zinc-800/60 p-4 rounded-xl border border-white/5">
                  <span className="font-['Geist'] text-[10px] font-semibold text-zinc-400 tracking-wider uppercase block mb-1">
                    SOCIAL ENGAGEMENT (DEMO)
                  </span>
                  <div className="flex items-end gap-2">
                    <span className="font-['Playfair_Display'] text-[24px] font-semibold text-white">
                      {activeTrend.engagementViews}
                    </span>
                    <span className="font-mono text-[12px] text-emerald-400 mb-1 font-semibold">
                      Views
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 bg-zinc-950/60 p-2.5 rounded-lg border border-white/5 mb-4 z-10">
                <span>Source: {activeTrend.source}</span>
                <button
                  onClick={() =>
                    setEvidenceModalData({
                      isOpen: true,
                      item: {
                        title: activeTrend.title,
                        dataMode: activeTrend.dataMode || 'DEMO',
                        source: activeTrend.source,
                        sourceUrl: activeTrend.sourceUrl,
                        capturedAt: activeTrend.capturedAt,
                        confidence: activeTrend.confidence,
                        evidence: activeTrend.evidence,
                        verificationStatus: activeTrend.verificationStatus,
                      }
                    })
                  }
                  className="text-[#d4af37] hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">visibility</span>
                  View Evidence
                </button>
              </div>

              {/* Minimal Trajectory Chart Area */}
              <div className="mt-auto z-10">
                <span className="font-['Geist'] text-[10px] font-semibold text-zinc-400 tracking-wider uppercase block mb-2">
                  PROJECTED TRAJECTORY (SIMULATED)
                </span>
                <div className="h-20 w-full bg-gradient-to-t from-[#d4af37]/15 to-transparent rounded-lg border-b-2 border-[#d4af37] relative overflow-hidden flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <path
                      d="M0,40 L0,32 Q25,36 50,18 T100,4 L100,40 Z"
                      fill="rgba(212, 175, 55, 0.15)"
                    />
                    <path
                      d="M0,32 Q25,36 50,18 T100,4"
                      fill="none"
                      stroke="#d4af37"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Right Stack: EU Readiness & Commercial Potential */}
            <div className="flex flex-col gap-6">
              {/* Readiness Check */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 shadow-xl text-zinc-300">
                <h3 className="font-['Playfair_Display'] text-[18px] font-semibold mb-4 flex items-center justify-between text-white">
                  <span>EU Regulatory Pre-Screening</span>
                  <span className="material-symbols-outlined text-zinc-400">verified_user</span>
                </h3>

                <div className="space-y-4">
                  {activeTrend.readiness.map((r, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            r.status === 'APPROVED' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/40' : 'bg-red-950/80 text-red-400 border border-red-700/40'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {r.status === 'APPROVED' ? 'science' : 'warning'}
                          </span>
                        </div>
                        <div>
                          <p className="font-['Geist'] text-[14px] font-medium text-white">
                            {r.name}
                          </p>
                          <p className="font-mono text-[11px] text-zinc-400">{r.type}</p>
                        </div>
                      </div>

                      <span
                        className={`font-['Geist'] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
                          r.status === 'APPROVED'
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/40'
                            : 'bg-red-950/80 text-red-400 border border-red-700/40'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Commercial Potential */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 shadow-xl flex-1 flex flex-col justify-between text-zinc-300">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white">
                      Commercial Potential
                    </h3>
                    <DataIntegrityBadge dataMode="SIMULATED" size="sm" />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between font-mono text-[12px] mb-1">
                        <span className="text-zinc-400">Est. Margin</span>
                        <span className="font-bold text-white">{activeTrend.marginRange}</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#d4af37] h-full rounded-full transition-all duration-500"
                          style={{ width: `${activeTrend.marginPercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between font-mono text-[12px] mb-1">
                        <span className="text-zinc-400">Market Saturation (EU)</span>
                        <span className="font-bold text-white">
                          {activeTrend.saturationRate}
                        </span>
                      </div>
                      <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${activeTrend.saturationPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 mt-5">
                  <button
                    id="btn-start-sourcing"
                    onClick={handleStartSourcing}
                    className="flex-1 bg-[#d4af37] text-black hover:bg-[#c5a028] rounded-lg py-2.5 font-['Geist'] text-[12px] font-bold tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span className="material-symbols-outlined text-[16px]">domain</span>
                    SUPPLIER SOURCING
                  </button>

                  {onOpenSocialModal && (
                    <button
                      id="btn-create-trend-ad"
                      onClick={() => onOpenSocialModal(activeTrend.title)}
                      className="px-3.5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-[#d4af37] border border-[#d4af37]/30 rounded-lg font-['Geist'] text-[12px] font-bold tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      title="Gerar Vídeos, Roteiros e Anúncios para esta Tendência"
                    >
                      <span className="material-symbols-outlined text-[16px]">campaign</span>
                      MÍDIA & ANÚNCIOS
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sourcing Pathway & Best Supplier Match Panel */}
          <div className="bg-gradient-to-r from-zinc-900 to-[#d4af37]/10 border border-[#d4af37]/30 rounded-2xl p-6 shadow-xl text-zinc-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-[#d4af37] tracking-wider">
                  OPTIMAL SOURCING PATHWAY (CAPITAL EFFICIENCY)
                </span>
                <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white mt-0.5">
                  Best Sourcing Match: Cosmax Inc. (Gyeonggi Lab)
                </h4>
                <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                  Recommended strategy: <strong>MICRO-STOCK PILOT (20-50 units)</strong> via EU Hub with 90-day CPNP stability dossier. Avoid heavy 500u commitments until test lab confirms &gt;3.0x ROAS.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('supplier-intel')}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/10 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#d4af37]">compare_arrows</span>
                  Compare 3 Suppliers
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Row: AI Synthesis & Strategy Panel */}
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-xl text-zinc-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d4af37]">
                  auto_awesome
                </span>
                <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white">
                  AI Synthesis & Strategy
                </h3>
              </div>
              <DataIntegrityBadge dataMode="SIMULATED" size="sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <p className="font-['Geist'] text-[15px] text-zinc-200 leading-relaxed">
                  {activeTrend.description}
                </p>
                <p className="font-['Geist'] text-[14px] text-zinc-400 leading-relaxed">
                  <strong className="text-white font-semibold">The Catalyst:</strong>{' '}
                  {activeTrend.catalyst}
                </p>
              </div>

              <div className="bg-zinc-800/70 p-4 rounded-xl border border-white/5">
                <span className="font-['Geist'] text-[11px] font-semibold text-[#d4af37] tracking-wider uppercase block mb-3">
                  RECOMMENDED STRATEGY
                </span>
                <ul className="space-y-2.5 font-['Geist'] text-[13px] text-zinc-300">
                  {activeTrend.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[16px] text-[#d4af37] mt-0.5 flex-shrink-0">
                        check_circle
                      </span>
                      <span className="leading-snug">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Evidence Modal */}
      {evidenceModalData.isOpen && evidenceModalData.item && (
        <EvidenceDetailModal
          isOpen={evidenceModalData.isOpen}
          onClose={() => setEvidenceModalData({ isOpen: false })}
          title={evidenceModalData.item.title}
          dataMode={evidenceModalData.item.dataMode}
          source={evidenceModalData.item.source}
          sourceUrl={evidenceModalData.item.sourceUrl}
          capturedAt={evidenceModalData.item.capturedAt}
          confidence={evidenceModalData.item.confidence}
          evidence={evidenceModalData.item.evidence}
          verificationStatus={evidenceModalData.item.verificationStatus}
          economicBreakdown={evidenceModalData.item.economics}
        />
      )}
    </div>
  );
};
