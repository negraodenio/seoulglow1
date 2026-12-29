import React from 'react';
import { DataMode, VerificationStatus } from '../types';

interface DataIntegrityBadgeProps {
  mode?: DataMode;
  dataMode?: DataMode; // Backward compatibility
  source?: string;
  sourceUrl?: string;
  verifiedAt?: string;
  confidence?: number;
  evidence?: string;
  verificationStatus?: VerificationStatus;
  size?: 'xs' | 'sm' | 'md';
  showDetailsOnClick?: boolean;
  onOpenEvidence?: () => void;
}

export const DataIntegrityBadge: React.FC<DataIntegrityBadgeProps> = ({
  mode,
  dataMode,
  source,
  sourceUrl,
  verifiedAt,
  confidence,
  evidence,
  verificationStatus,
  size = 'xs',
  onOpenEvidence,
}) => {
  const activeMode: DataMode = mode || dataMode || 'UNKNOWN';

  const getBadgeStyle = () => {
    switch (activeMode) {
      case 'REAL':
        return {
          bg: 'bg-emerald-950/40 hover:bg-emerald-950/60',
          text: 'text-emerald-400',
          border: 'border-emerald-500/30',
          dot: 'bg-emerald-400',
          label: 'REAL',
        };
      case 'VERIFIED':
        return {
          bg: 'bg-emerald-950/40 hover:bg-emerald-950/60',
          text: 'text-emerald-400',
          border: 'border-emerald-500/30',
          dot: 'bg-emerald-400',
          label: 'VERIFIED',
        };
      case 'PARTIALLY_VERIFIED':
        return {
          bg: 'bg-amber-950/40 hover:bg-amber-950/60',
          text: 'text-amber-400',
          border: 'border-amber-500/30',
          dot: 'bg-amber-400',
          label: 'PARTIAL',
        };
      case 'DEMO':
        return {
          bg: 'bg-zinc-900/60 hover:bg-zinc-800/60',
          text: 'text-amber-300',
          border: 'border-amber-500/30',
          dot: 'bg-amber-400',
          label: 'DEMO',
        };
      case 'SIMULATED':
        return {
          bg: 'bg-blue-950/40 hover:bg-blue-950/60',
          text: 'text-blue-300',
          border: 'border-blue-500/30',
          dot: 'bg-blue-400',
          label: 'ESTIMATE',
        };
      case 'STALE':
        return {
          bg: 'bg-orange-950/40 hover:bg-orange-950/60',
          text: 'text-orange-300',
          border: 'border-orange-500/30',
          dot: 'bg-orange-400',
          label: 'STALE',
        };
      case 'ERROR':
      case 'FAILED':
        return {
          bg: 'bg-red-950/50 hover:bg-red-950/70',
          text: 'text-red-400',
          border: 'border-red-500/40',
          dot: 'bg-red-400',
          label: 'ERROR',
        };
      case 'NOT_CONFIGURED':
        return {
          bg: 'bg-zinc-900/60 hover:bg-zinc-800/60',
          text: 'text-zinc-400',
          border: 'border-zinc-700/40',
          dot: 'bg-zinc-500',
          label: 'OFFLINE',
        };
      case 'UNKNOWN':
      default:
        return {
          bg: 'bg-zinc-900/50 hover:bg-zinc-800/50',
          text: 'text-zinc-400',
          border: 'border-white/10',
          dot: 'bg-zinc-500',
          label: 'UNVERIFIED',
        };
    }
  };

  const config = getBadgeStyle();
  const sizeClasses = {
    xs: 'text-[9px] px-2 py-0.5 gap-1.5',
    sm: 'text-[10px] px-2.5 py-0.5 gap-1.5',
    md: 'text-[11px] px-3 py-1 gap-2',
  }[size];

  return (
    <div className="inline-flex items-center group relative">
      <button
        type="button"
        onClick={(e) => {
          if (onOpenEvidence) {
            e.stopPropagation();
            onOpenEvidence();
          }
        }}
        className={`inline-flex items-center font-mono font-bold uppercase rounded-full border transition-all ${config.bg} ${config.text} ${config.border} ${sizeClasses} ${
          onOpenEvidence ? 'cursor-pointer hover:border-white/30' : 'cursor-default'
        }`}
        title={evidence || `Integrity Status: ${activeMode}${source ? ` • Fonte: ${source}` : ''} • Clique para ver evidência`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${activeMode === 'VERIFIED' ? 'animate-pulse' : ''}`} />
        <span className="tracking-wider">{config.label}</span>
        {onOpenEvidence && (
          <span className="material-symbols-outlined text-[10px] opacity-60 group-hover:opacity-100 transition-opacity">
            chevron_right
          </span>
        )}
      </button>
    </div>
  );
};

