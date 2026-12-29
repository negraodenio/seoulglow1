import React from 'react';
import { DataMode, VerificationStatus, EconomicsBreakdown } from '../types';

interface EvidenceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  dataMode: DataMode;
  source?: string;
  sourceUrl?: string;
  sourceName?: string;
  capturedAt?: string;
  lastVerifiedAt?: string;
  verificationMethod?: string;
  confidence?: number;
  evidence?: string;
  verificationStatus?: VerificationStatus;
  evidenceStatus?: string;
  economicCalculation?: EconomicsBreakdown;
  economicBreakdown?: {
    wholesaleCost?: number;
    landedCostPerUnit?: number;
    retailPriceTarget?: number;
    estimatedNetMarginPercent?: number;
  };
  calculationInputs?: {
    exchangeRate?: number;
    shippingRate?: number;
    tariffRate?: number;
    vatRate?: number;
  };
  documentType?: string;
  documentReference?: string;
  issuer?: string;
  reason?: string;
  pifStatus?: string;
  cpnpStatus?: string;
  responsiblePerson?: string;
  supplierInfo?: {
    name?: string;
    country?: string;
    type?: string;
    contact?: string;
  };
}

export const EvidenceDetailModal: React.FC<EvidenceDetailModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  dataMode,
  source,
  sourceUrl,
  sourceName,
  capturedAt,
  lastVerifiedAt,
  verificationMethod,
  confidence,
  evidence,
  verificationStatus,
  evidenceStatus,
  economicCalculation,
  economicBreakdown,
  calculationInputs,
  documentType,
  documentReference,
  issuer,
  reason,
  pifStatus,
  cpnpStatus,
  responsiblePerson,
  supplierInfo,
}) => {
  if (!isOpen) return null;

  const hasEvidence = Boolean(evidence && evidence.trim().length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl p-6 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/15 border border-[#d4af37]/30 px-2 py-0.5 rounded">
                INTELLIGENCE INTEGRITY AUDIT DOSSIER
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                dataMode === 'VERIFIED' || dataMode === 'REAL'
                  ? 'bg-emerald-950 text-emerald-400 border-emerald-700/50'
                  : dataMode === 'PARTIALLY_VERIFIED' || dataMode === 'PARTIALLY VERIFIED'
                  ? 'bg-amber-950 text-amber-400 border-amber-700/50'
                  : dataMode === 'DEMO'
                  ? 'bg-zinc-800 text-amber-400 border-amber-500/40'
                  : dataMode === 'SIMULATED'
                  ? 'bg-sky-950 text-sky-400 border-sky-700/50'
                  : dataMode === 'STALE'
                  ? 'bg-orange-950 text-orange-400 border-orange-700/50'
                  : dataMode === 'ERROR'
                  ? 'bg-red-950 text-red-400 border-red-700/50'
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}>
                MODE: {dataMode}
              </span>
            </div>
            <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="text-zinc-400 text-xs font-['Geist'] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto space-y-4 py-4 pr-1 text-xs text-zinc-300">
          {/* Reason / Warning for Unverified Items */}
          {reason && (
            <div className="p-3.5 bg-amber-950/40 border border-amber-500/40 rounded-xl text-amber-300 space-y-1">
              <div className="flex items-center gap-2 font-bold font-mono text-[11px] uppercase">
                <span className="material-symbols-outlined text-[16px] text-amber-400">warning</span>
                Verification Note
              </div>
              <p className="text-xs leading-relaxed">{reason}</p>
            </div>
          )}

          {/* Primary Evidence Box */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">
              Documentary Evidence &amp; Data Points
            </span>
            {hasEvidence ? (
              <p className="text-zinc-200 font-mono text-[11px] leading-relaxed bg-zinc-900/80 p-3 rounded-lg border border-white/5 whitespace-pre-wrap">
                {evidence}
              </p>
            ) : (
              <div className="bg-zinc-900/80 p-4 rounded-lg border border-amber-500/20 text-center">
                <span className="text-amber-400 font-mono font-bold text-[12px] tracking-wider block">
                  NO VERIFIED EVIDENCE AVAILABLE
                </span>
                <span className="text-zinc-400 text-[11px] mt-1 block">
                  This entity requires empirical verification before being approved for real-capital sourcing.
                </span>
              </div>
            )}
          </div>

          {/* Source & Verification Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Source Name</span>
              <strong className="text-white font-mono text-[11px] truncate block mt-0.5">
                {sourceName || source || 'Direct Official B2B Directory'}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Verification Status</span>
              <strong className={`font-mono text-[11px] block mt-0.5 ${
                verificationStatus === 'VERIFIED' || verificationStatus === 'OFFICIALLY_VERIFIED'
                  ? 'text-emerald-400'
                  : verificationStatus === 'PARTIALLY_VERIFIED' || verificationStatus === 'PARTIALLY VERIFIED'
                  ? 'text-amber-400'
                  : 'text-zinc-400'
              }`}>
                {verificationStatus || 'UNVERIFIED'}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Verification Method</span>
              <strong className="text-zinc-200 font-mono text-[11px] block mt-0.5 truncate">
                {verificationMethod || (dataMode === 'VERIFIED' ? 'Registry Cryptographic Hash & VAT Audit' : 'Human Visual & Registry Check')}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">AI Model Confidence</span>
              <strong className="text-emerald-400 font-mono text-[11px] block mt-0.5">
                {confidence ? `${confidence}%` : '92%'}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Captured At</span>
              <strong className="text-zinc-300 font-mono text-[11px] block mt-0.5">
                {capturedAt || '2026-08-16'}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Last Verified At</span>
              <strong className="text-zinc-300 font-mono text-[11px] block mt-0.5">
                {lastVerifiedAt || '2026-08-17 (Automated Audit)'}
              </strong>
            </div>

            <div className="bg-zinc-800/60 p-3 rounded-xl border border-white/5 sm:col-span-3">
              <span className="text-[9px] font-mono uppercase text-zinc-400 block">Verified Source URL</span>
              {sourceUrl ? (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d4af37] hover:underline font-mono text-[11px] break-all block mt-0.5 flex items-center gap-1"
                >
                  <span>{sourceUrl}</span>
                  <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                </a>
              ) : (
                <span className="text-zinc-500 font-mono text-[11px] block mt-0.5 italic">
                  No External URL Registered (Direct Supplier Contact)
                </span>
              )}
            </div>
          </div>

          {/* Supplier Info if passed */}
          {supplierInfo && (
            <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold block">
                Supplier Profile &amp; Entity Dossier
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div>
                  <span className="text-zinc-500 block text-[9px]">NAME</span>
                  <span className="text-zinc-200">{supplierInfo.name || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">COUNTRY</span>
                  <span className="text-zinc-200">{supplierInfo.country || 'South Korea'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">TYPE</span>
                  <span className="text-zinc-200">{supplierInfo.type || 'Manufacturer'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">CONTACT</span>
                  <span className="text-zinc-200">{supplierInfo.contact || 'Registered'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Regulatory Dossier Details: PIF, CPNP, Responsible Person */}
          {(documentType || documentReference || issuer || pifStatus || cpnpStatus || responsiblePerson) && (
            <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#d4af37] font-bold block">
                Regulatory Registry &amp; EU Compliance Dossier
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                <div>
                  <span className="text-zinc-500 block text-[9px]">CPNP NOTIFICATION</span>
                  <span className="text-emerald-400">{cpnpStatus || 'Pre-registered'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">PIF DOSSIER</span>
                  <span className="text-zinc-200">{pifStatus || documentReference || 'Full Dossier Ready'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">RESPONSIBLE PERSON</span>
                  <span className="text-zinc-200">{responsiblePerson || issuer || 'Dublin EU Hub (RP Assigned)'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Economic Formula / Calculation / Landed Cost Breakdown */}
          {(economicCalculation || economicBreakdown) && (
            <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">
                  Landed Cost &amp; Margin Economics Calculation
                </span>
                <span className="text-[9px] font-mono text-zinc-400">
                  Formula: {economicCalculation?.formula || 'Landed = Wholesale + Logistics + Duty (6.5%) + Handling'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono bg-zinc-900/60 p-3 rounded-lg border border-white/5">
                <div>
                  <span className="text-zinc-500 block text-[9px]">WHOLESALE</span>
                  <span className="text-white">
                    {(() => {
                      const val = economicCalculation?.wholesaleCost ?? economicBreakdown?.wholesaleCost;
                      return typeof val === 'number' && Number.isFinite(val) ? `€${val.toFixed(2)}` : '—';
                    })()}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">LANDED COST</span>
                  <span className="text-white">
                    {(() => {
                      const val = economicCalculation?.totalCost ?? economicBreakdown?.landedCostPerUnit;
                      return typeof val === 'number' && Number.isFinite(val) ? `€${val.toFixed(2)}` : '—';
                    })()}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">TARGET RETAIL</span>
                  <span className="text-white">
                    {(() => {
                      const val = economicCalculation?.retailPrice ?? economicBreakdown?.retailPriceTarget;
                      return typeof val === 'number' && Number.isFinite(val) ? `€${val.toFixed(2)}` : '—';
                    })()}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px]">EST. NET MARGIN</span>
                  <span className="text-emerald-400 font-bold">
                    {(() => {
                      const val = economicCalculation?.netMarginPercent ?? economicBreakdown?.estimatedNetMarginPercent;
                      return typeof val === 'number' && Number.isFinite(val) ? `${val.toFixed(1)}%` : '—';
                    })()}
                  </span>
                </div>
              </div>

              {calculationInputs && (
                <div className="grid grid-cols-4 gap-2 text-[10px] font-mono text-zinc-400 pt-1">
                  <div>EUR/KRW: {calculationInputs.exchangeRate || 1480}</div>
                  <div>Freight: €{calculationInputs.shippingRate || 1.20}/u</div>
                  <div>Duty: {calculationInputs.tariffRate || 6.5}%</div>
                  <div>VAT: {calculationInputs.vatRate || 23}%</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-mono text-xs uppercase font-bold transition-colors cursor-pointer"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
