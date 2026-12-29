import React, { useState } from 'react';
import { ComplianceItem, ViewMode } from '../types';
import { COMPLIANCE_ALERTS } from '../data/mockData';
import { DataIntegrityBadge } from './DataIntegrityBadge';
import { EvidenceDetailModal } from './EvidenceDetailModal';

interface ComplianceViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAnalysisModal: (query?: string) => void;
}

export const ComplianceView: React.FC<ComplianceViewProps> = ({
  onNavigate,
  onOpenAnalysisModal,
}) => {
  const [items, setItems] = useState<ComplianceItem[]>(COMPLIANCE_ALERTS);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [evidenceModalData, setEvidenceModalData] = useState<{
    isOpen: boolean;
    item?: any;
  }>({ isOpen: false });

  const handleResolve = (id: string, name: string) => {
    setResolvingId(id);
    setTimeout(() => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'Compliant' as const, dataMode: 'VERIFIED' as const } : item
        )
      );
      setResolvingId(null);
      setToast(`Compliance dossier for "${name}" submitted and verified under CPNP #2026-EU`);
      setTimeout(() => setToast(null), 3500);
    }, 1200);
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-zinc-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-3 border border-emerald-400/40 animate-fadeIn">
          <span className="material-symbols-outlined text-emerald-400">verified</span>
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono text-red-400 font-semibold bg-red-950/80 border border-red-700/40 px-2 py-0.5 rounded">
              EU COSMETICS REGULATION (EC) NO 1223/2009
            </span>
            <DataIntegrityBadge dataMode="DEMO" size="sm" />
            <span className="text-xs font-mono text-zinc-400">
              European Portal Sync (Demo Sandbox)
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            Compliance &amp; Safety Dossiers
          </h2>
          <p className="text-zinc-400 font-['Geist'] text-[15px]">
            Automated PIF generation, safety assessor sign-offs, and CPNP regulatory submissions.
          </p>
        </div>

        <button
          onClick={() => onOpenAnalysisModal('CPNP Ingredient Screening')}
          className="px-4 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">verified_user</span>
          Screen New Formulation
        </button>
      </div>

      {/* Regulatory Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-zinc-900 p-5 rounded-xl border border-white/10 shadow-xl text-zinc-300">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <span className="material-symbols-outlined">verified</span>
              <span className="text-xs font-bold font-mono uppercase">CPNP Validated</span>
            </div>
            <DataIntegrityBadge dataMode="DEMO" size="sm" />
          </div>
          <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
            94.2%
          </div>
          <p className="text-xs text-zinc-400 mt-1">Catalog EU Market Cleared</p>
        </div>

        <div className="bg-zinc-900 p-5 rounded-xl border border-white/10 shadow-xl text-zinc-300">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-red-400">
              <span className="material-symbols-outlined">warning</span>
              <span className="text-xs font-bold font-mono uppercase">Action Pending</span>
            </div>
            <DataIntegrityBadge dataMode="DEMO" size="sm" />
          </div>
          <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
            {items.filter((i) => i.status !== 'Compliant').length} Files
          </div>
          <p className="text-xs text-zinc-400 mt-1">Dossiers needing safety sign-off</p>
        </div>

        <div className="bg-zinc-900 p-5 rounded-xl border border-white/10 shadow-xl text-zinc-300">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-[#d4af37]">
              <span className="material-symbols-outlined">gavel</span>
              <span className="text-xs font-bold font-mono uppercase">Assessor SLA</span>
            </div>
            <DataIntegrityBadge dataMode="SIMULATED" size="sm" />
          </div>
          <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
            48 Hours
          </div>
          <p className="text-xs text-zinc-400 mt-1">Average turnaround with Eurofins</p>
        </div>
      </div>

      {/* Compliance Items Table */}
      <div className="bg-zinc-900 rounded-2xl border border-white/10 shadow-xl overflow-hidden text-zinc-300">
        <div className="p-5 border-b border-white/5 bg-zinc-900/90 flex justify-between items-center">
          <h3 className="font-['Playfair_Display'] text-[20px] font-semibold text-white">
            Active Compliance Alerts &amp; Dossiers
          </h3>
          <span className="text-xs font-mono text-zinc-400">EU Cosmetics Portal Database</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-zinc-800/50 text-[11px] font-mono uppercase text-zinc-400">
                <th className="p-4">Product Name</th>
                <th className="p-4">Regulation Standard</th>
                <th className="p-4">Status</th>
                <th className="p-4">Integrity</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Deadline</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-['Geist']">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-800/40 transition-colors">
                  <td className="p-4 font-medium text-white">
                    <div>{item.productName}</div>
                    <div className="text-[11px] text-zinc-400 font-normal">{item.issue}</div>
                  </td>
                  <td className="p-4 font-mono text-zinc-300">{item.regulation}</td>
                  <td className="p-4">
                    {item.status === 'Compliant' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-700/40">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        COMPLIANT
                      </span>
                    ) : item.status === 'Action Required' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-950/80 text-red-400 border border-red-700/40">
                        <span className="material-symbols-outlined text-[14px]">warning</span>
                        ACTION REQUIRED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30">
                        <span className="material-symbols-outlined text-[14px]">hourglass_top</span>
                        IN PROGRESS
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <DataIntegrityBadge dataMode={item.dataMode || 'DEMO'} size="sm" />
                  </td>
                  <td className="p-4 font-mono uppercase text-[10px]">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        item.severity === 'high'
                          ? 'bg-red-950/80 text-red-400 border border-red-700/40'
                          : item.severity === 'medium'
                          ? 'bg-amber-950/80 text-amber-400 border border-amber-700/40'
                          : 'bg-zinc-800 text-zinc-400 border border-white/5'
                      }`}
                    >
                      {item.severity}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-zinc-300">{item.deadline}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() =>
                          setEvidenceModalData({
                            isOpen: true,
                            item: {
                              title: `Compliance Dossier: ${item.productName}`,
                              dataMode: item.dataMode || 'DEMO',
                              source: item.source || 'EU CPNP Notification Portal & Safety Assessor Lab',
                              sourceUrl: item.sourceUrl,
                              capturedAt: item.capturedAt,
                              confidence: 90,
                              evidence: item.evidence || [
                                {
                                  claim: 'CPNP Cosmetic Notification Registration Status',
                                  source: 'European Commission CPNP Portal',
                                  url: 'https://ec.europa.eu/growth/sectors/cosmetics/cpnp_en',
                                  retrievedAt: '2026-03-01T10:00:00Z',
                                  confidence: 90,
                                  verificationMethod: 'REGULATORY_PORTAL_QUERY'
                                }
                              ],
                              verificationStatus: item.verificationStatus || 'PARTIALLY_VERIFIED'
                            }
                          })
                        }
                        className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded border border-white/10 font-mono"
                      >
                        Evidence
                      </button>
                      {item.status !== 'Compliant' ? (
                        <button
                          onClick={() => handleResolve(item.id, item.productName)}
                          disabled={resolvingId === item.id}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors cursor-pointer"
                        >
                          {resolvingId === item.id ? 'Verifying...' : 'Resolve & Sign'}
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-mono font-semibold text-xs">
                          ✓ Approved
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
        />
      )}
    </div>
  );
};
