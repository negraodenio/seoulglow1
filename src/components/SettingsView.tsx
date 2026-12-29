import React, { useState, useEffect } from 'react';
import { ViewMode } from '../types';
import { APP_VERSION, DESIGN_VERSION, SCHEMA_VERSION, CURRENT_BUILD, getClientVersionInfo, VersionInfo } from '../config/version';

interface SettingsViewProps {
  onNavigate: (view: ViewMode) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate }) => {
  const [savedToast, setSavedToast] = useState(false);
  const [currency, setCurrency] = useState('EUR (€)');
  const [syncInterval, setSyncInterval] = useState('15 Minutes');
  const [enablePdrnAlerts, setEnablePdrnAlerts] = useState(true);
  const [enableCpnpAlerts, setEnableCpnpAlerts] = useState(true);

  // Live Server Version State
  const [serverVersion, setServerVersion] = useState<VersionInfo | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [expectedVersion, setExpectedVersion] = useState<string>(APP_VERSION);

  const clientInfo = getClientVersionInfo();

  const fetchServerVersion = async () => {
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch('/api/system/version');
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data = await res.json();
      setServerVersion(data);
    } catch (err: any) {
      setVerifyError(err.message || 'Failed to connect to /api/system/version');
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    fetchServerVersion();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const isVersionMatch = serverVersion ? serverVersion.version === clientInfo.version : true;
  const isBuildMatch = serverVersion ? serverVersion.buildId === clientInfo.buildId : true;
  const isExpectedMatch = expectedVersion.trim() === clientInfo.version;

  return (
    <div className="space-y-8 max-w-[1000px] mx-auto pb-12 font-['Geist']">
      {/* Toast */}
      {savedToast && (
        <div className="fixed top-6 right-6 z-50 bg-zinc-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-3 border border-[#d4af37]/40 animate-fadeIn">
          <span className="material-symbols-outlined text-[#d4af37]">check_circle</span>
          <span className="text-sm font-medium">Settings successfully persisted!</span>
        </div>
      )}

      {/* Header */}
      <div className="border-b border-white/5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#d4af37]">
            Platform Governance &amp; Configuration
          </span>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            System Settings &amp; Health
          </h2>
          <p className="text-zinc-400 text-[15px]">
            Configure intelligence thresholds, verify build integrity, and audit live release channels.
          </p>
        </div>

        {/* Live Channel Badge */}
        <div className="flex items-center gap-2 p-2 px-3 rounded-xl bg-zinc-900 border border-white/10 font-mono text-xs">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              clientInfo.releaseChannel === 'PRODUCTION'
                ? 'bg-emerald-400 animate-pulse'
                : clientInfo.releaseChannel === 'PREVIEW'
                ? 'bg-amber-400 animate-pulse'
                : 'bg-cyan-400'
            }`}
          />
          <span className="text-white font-bold">{APP_VERSION}</span>
          <span className="text-zinc-500">|</span>
          <span className="text-[#d4af37] font-bold">{clientInfo.releaseChannel}</span>
        </div>
      </div>

      {/* SECTION 0: VERSION & BUILD IDENTITY */}
      <div className="bg-zinc-900/90 rounded-2xl p-6 border border-[#d4af37]/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#d4af37] text-[22px]">verified_user</span>
              <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                Release Version &amp; Build Identity
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Deterministic release fingerprinting to guarantee production and development parity.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchServerVersion}
            disabled={isVerifying}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-[16px] ${isVerifying ? 'animate-spin' : ''}`}>
              sync
            </span>
            <span>{isVerifying ? 'Verifying...' : 'Re-verify Endpoint'}</span>
          </button>
        </div>

        {/* Identity Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="p-3 rounded-xl bg-zinc-950 border border-white/5 space-y-1">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Application Version</span>
            <strong className="text-white font-bold text-sm block">{APP_VERSION}</strong>
            <span className="text-[9px] text-emerald-400">Semantic Release</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-white/5 space-y-1">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Build ID</span>
            <strong className="text-[#d4af37] font-bold text-xs truncate block" title={clientInfo.buildId}>
              {clientInfo.buildId}
            </strong>
            <span className="text-[9px] text-zinc-400">Deterministic Fingerprint</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-white/5 space-y-1">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Environment / Channel</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <strong className="text-white font-bold uppercase">{clientInfo.releaseChannel}</strong>
            </div>
            <span className="text-[9px] text-zinc-400">{clientInfo.environment}</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-white/5 space-y-1">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Design &amp; Schema</span>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">Design:</span>
              <strong className="text-white">{DESIGN_VERSION}</strong>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">Schema:</span>
              <strong className="text-white">v{SCHEMA_VERSION}</strong>
            </div>
          </div>
        </div>

        {/* Live Consistency Matrix (Client vs Server Endpoint) */}
        <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-300 uppercase flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-400">fact_check</span>
              Live Client / Server Parity Audit (/api/system/version)
            </span>
            {serverVersion && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                isVersionMatch && isBuildMatch
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {isVersionMatch && isBuildMatch ? '✓ IDENTICAL BUILD MATCH' : '⚠ VERSION MISMATCH'}
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-white/10 text-zinc-500">
                  <th className="pb-1 font-normal">LAYER</th>
                  <th className="pb-1 font-normal">VERSION</th>
                  <th className="pb-1 font-normal">BUILD ID</th>
                  <th className="pb-1 font-normal">CHANNEL</th>
                  <th className="pb-1 font-normal text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr>
                  <td className="py-2 text-zinc-400">Client Runtime</td>
                  <td className="py-2 text-white font-bold">{clientInfo.version}</td>
                  <td className="py-2 text-zinc-300 truncate max-w-[140px]">{clientInfo.buildId}</td>
                  <td className="py-2 text-[#d4af37]">{clientInfo.releaseChannel}</td>
                  <td className="py-2 text-right text-emerald-400 font-bold">READY</td>
                </tr>
                <tr>
                  <td className="py-2 text-zinc-400">Server Backend</td>
                  <td className="py-2 text-white font-bold">{serverVersion?.version || 'Querying...'}</td>
                  <td className="py-2 text-zinc-300 truncate max-w-[140px]">{serverVersion?.buildId || 'Querying...'}</td>
                  <td className="py-2 text-[#d4af37]">{serverVersion?.releaseChannel || '...'}</td>
                  <td className="py-2 text-right">
                    {verifyError ? (
                      <span className="text-amber-400">OFFLINE</span>
                    ) : serverVersion ? (
                      <span className="text-emerald-400 font-bold">✓ VERIFIED</span>
                    ) : (
                      <span className="text-zinc-500">CHECKING</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Expected vs Running Comparator */}
          <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-zinc-400 text-[11px]">Expected Target Release:</span>
              <input
                type="text"
                value={expectedVersion}
                onChange={(e) => setExpectedVersion(e.target.value)}
                className="w-24 px-2 py-1 bg-zinc-900 border border-white/10 rounded text-xs text-white focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-400 text-[11px]">Release Conformance:</span>
              <span className={`font-bold ${isExpectedMatch ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isExpectedMatch ? '✓ 100% MATCH' : '⚠ TARGET DIVERGENCE'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Sync & Localization */}
        <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 shadow-xl space-y-4 text-zinc-300">
          <h3 className="font-['Playfair_Display'] text-[20px] font-semibold text-white pb-2 border-b border-white/5">
            Data Synchronization &amp; Market Feeds
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono text-zinc-300 uppercase mb-1">
                Display Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full p-2.5 bg-zinc-800 border border-white/10 rounded-lg text-sm text-white font-['Geist'] focus:outline-none focus:border-[#d4af37]"
              >
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>KRW (₩)</option>
                <option>GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-zinc-300 uppercase mb-1">
                Trend Crawl Frequency
              </label>
              <select
                value={syncInterval}
                onChange={(e) => setSyncInterval(e.target.value)}
                className="w-full p-2.5 bg-zinc-800 border border-white/10 rounded-lg text-sm text-white font-['Geist'] focus:outline-none focus:border-[#d4af37]"
              >
                <option>5 Minutes (Real-Time)</option>
                <option>15 Minutes</option>
                <option>1 Hour</option>
                <option>Daily Digest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Alert Rules */}
        <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 shadow-xl space-y-4 text-zinc-300">
          <h3 className="font-['Playfair_Display'] text-[20px] font-semibold text-white pb-2 border-b border-white/5">
            Intelligence Triggers &amp; Regulatory Sentinel
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/60 border border-white/5 cursor-pointer hover:bg-zinc-800 transition-colors">
              <div>
                <span className="font-semibold text-sm text-white block">
                  High-Velocity Active Alert (&gt;400% 30d spike)
                </span>
                <span className="text-xs text-zinc-400">
                  Notify immediately when a new K-Beauty formulation surges on TikTok/Naver.
                </span>
              </div>
              <input
                type="checkbox"
                checked={enablePdrnAlerts}
                onChange={(e) => setEnablePdrnAlerts(e.target.checked)}
                className="w-5 h-5 accent-[#d4af37]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/60 border border-white/5 cursor-pointer hover:bg-zinc-800 transition-colors">
              <div>
                <span className="font-semibold text-sm text-white block">
                  EU CPNP &amp; PIF Expiry Sentinel
                </span>
                <span className="text-xs text-zinc-400">
                  Flag products with upcoming 30-day safety assessor deadlines or CosIng changes.
                </span>
              </div>
              <input
                type="checkbox"
                checked={enableCpnpAlerts}
                onChange={(e) => setEnableCpnpAlerts(e.target.checked)}
                className="w-5 h-5 accent-[#d4af37]"
              />
            </label>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="px-5 py-2.5 border border-white/10 text-xs font-semibold rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs cursor-pointer transition-colors"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

