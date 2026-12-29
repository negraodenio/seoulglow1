import React, { useState } from 'react';
import { AIAgent, ViewMode } from '../types';
import { AI_AGENTS } from '../data/mockData';

interface AIAgentStatusViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAnalysisModal: (query?: string) => void;
}

export const AIAgentStatusView: React.FC<AIAgentStatusViewProps> = ({
  onNavigate,
  onOpenAnalysisModal,
}) => {
  const [agents, setAgents] = useState<AIAgent[]>(AI_AGENTS);
  const [runningAgentId, setRunningAgentId] = useState<string | null>(null);

  const handleTriggerAgent = (id: string) => {
    setRunningAgentId(id);
    setTimeout(() => {
      setAgents((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                lastRun: 'Just now',
                processedItems: a.processedItems + 42,
              }
            : a
        )
      );
      setRunningAgentId(null);
    }, 1500);
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-[#d4af37] font-semibold bg-[#d4af37]/15 border border-[#d4af37]/30 px-2 py-0.5 rounded">
              AUTONOMOUS AI ORCHESTRATION PIPELINE
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            AI Agent Fleet Status
          </h2>
          <p className="text-zinc-400 font-['Geist'] text-[15px]">
            Live multi-agent coordination monitoring K-Beauty market signals, regulatory registries, and margins.
          </p>
        </div>

        <button
          onClick={() => onOpenAnalysisModal()}
          className="px-4 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">psychology</span>
          Prompt Intelligence Fleet
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="bg-zinc-900 rounded-2xl p-6 border border-white/10 shadow-xl flex flex-col justify-between text-zinc-300"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">smart_toy</span>
                  </div>
                  <div>
                    <h3 className="font-['Playfair_Display'] text-[20px] font-semibold text-white">
                      {agent.name}
                    </h3>
                    <p className="text-xs font-mono text-[#d4af37]">{agent.role}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-700/40">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {agent.status}
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed mb-4">{agent.description}</p>

              <div className="grid grid-cols-3 gap-2 p-3 bg-zinc-800/60 rounded-xl border border-white/5 text-center font-mono text-xs mb-4">
                <div>
                  <span className="text-[10px] text-zinc-400 block uppercase">Last Sync</span>
                  <strong className="text-white">{agent.lastRun}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 block uppercase">Processed</span>
                  <strong className="text-white">{agent.processedItems.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 block uppercase">Accuracy</span>
                  <strong className="text-emerald-400">{agent.accuracy}%</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex gap-2">
              <button
                onClick={() => handleTriggerAgent(agent.id)}
                disabled={runningAgentId === agent.id}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
              >
                <span className="material-symbols-outlined text-[16px] text-[#d4af37]">play_arrow</span>
                {runningAgentId === agent.id ? 'Running Cycle...' : 'Trigger Immediate Cycle'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
