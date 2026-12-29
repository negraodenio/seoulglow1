import React, { useState, useEffect } from 'react';
import { ViewMode, Product } from '../../types';
import { SALES_AGENTS_PLAYBOOKS, SalesAgentPlaybook, SEOUL_GLOW_MASTER_PROMPT_V2 } from '../../data/salesAgentPlaybooks';
import { dataIntegrityService } from '../../services/dataIntegrityService';
import { useLanguage } from '../../context/LanguageContext';
import {
  lintSalesCopy,
  checkMarginGuard,
  buildRoutineTiers,
  ComplianceLintResult,
  MarginGuardResult,
  RoutineTiers,
} from '../../services/complianceLinterService';

interface InfluencerNetworkViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal?: (oppId?: string) => void;
}

type TabMode = 'agentes' | 'linter' | 'rotinas' | 'whatsapp' | 'argon-generator' | 'checkout';

export const InfluencerNetworkView: React.FC<InfluencerNetworkViewProps> = ({
  onNavigate,
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabMode>('agentes');
  const [selectedAgentId, setSelectedAgentId] = useState<string>('persona-sofia');
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  // Dynamic Product Catalog from dataIntegrityService (synced with Admin & LP)
  const [products, setProducts] = useState<Product[]>(() => dataIntegrityService.getProducts());

  useEffect(() => {
    const unsub = dataIntegrityService.subscribe((updated) => {
      setProducts(updated);
    });
    return () => unsub();
  }, []);

  // Live Compliance Linter & Margin Guard State
  const [sampleCopyText, setSampleCopyText] = useState<string>(
    'Olá! Sou o assistente virtual da Seoul Glow (IA). A nossa rotina hidratante ajuda a suavizar a sensação de pele repuxada. Prazo de entrega real de 2 a 4 dias úteis conforme o fornecedor.'
  );
  const [marginPvp, setMarginPvp] = useState<number>(32.0);
  const [marginDiscount, setMarginDiscount] = useState<number>(10);
  const [marginCost, setMarginCost] = useState<number>(9.5);
  const [minMarginPercent, setMinMarginPercent] = useState<number>(35);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mbway' | 'multibanco'>('card');
  const [returnsProvisionPercent, setReturnsProvisionPercent] = useState<number>(2.0);
  const [channelCac, setChannelCac] = useState<number>(4.50);
  const [selectedSkinProfile, setSelectedSkinProfile] = useState<string>('Mista a Oleosa');

  // Opt-in Guard for Proactive WhatsApp Outreach (Point 5)
  const [hasCustomerOptIn, setHasCustomerOptIn] = useState<boolean>(true);
  const [optInTimestamp] = useState<string>('2026-11-05 14:15 UTC (Canal: Checkout Análise)');

  // Compute Linter and Margin Guard
  const lintResult: ComplianceLintResult = lintSalesCopy(sampleCopyText);
  const marginResult: MarginGuardResult = checkMarginGuard(marginPvp, marginDiscount, marginCost, {
    minAllowedMarginPercent: minMarginPercent,
    paymentMethod,
    returnsProvisionPercent,
    channelCacEur: channelCac,
  });
  const routineTiers: RoutineTiers = buildRoutineTiers(selectedSkinProfile, products);

  // Argon Live Generator State (Sales Engine v2.0)
  const [generatorAgentId, setGeneratorAgentId] = useState<string>('persona-sofia');
  const [generatorProductName, setGeneratorProductName] = useState<string>(() => {
    const initialList = dataIntegrityService.getProducts();
    return initialList.length > 0 ? initialList[0].name : 'Barrier Comfort Cream (Centella & Ceramidas)';
  });
  const [generatorProductPrice, setGeneratorProductPrice] = useState<number>(() => {
    const initialList = dataIntegrityService.getProducts();
    return initialList.length > 0 ? (initialList[0].price ?? 0) : 0;
  });
  const [generatorObjective, setGeneratorObjective] = useState<string>('Diagnóstico Individual & Fecho Mínimo Eficaz (2 a 4 Produtos)');
  const [generatorStock, setGeneratorStock] = useState<number>(6);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [argonStrategy, setArgonStrategy] = useState<any | null>(null);
  const [argonModelUsed, setArgonModelUsed] = useState<string>('');

  // WhatsApp Simulator State v2.0 (Compliant, AI Transparent, Dynamic Logistics)
  const [simulatedMessages, setSimulatedMessages] = useState<Array<{ sender: 'client' | 'sofia'; text: string; time: string; actionUrl?: string }>>([
    {
      sender: 'sofia',
      text: 'Olá! Sou o assistente virtual da Seoul Glow (IA). Vi que concluiu a sua análise visual de pele na nossa app. Depois de lavar o rosto, a sua pele tende a repuxar ou mantém-se confortável? 🌿',
      time: '14:20'
    },
    {
      sender: 'client',
      text: 'Olá! Fica repuxada nas maçãs do rosto mas com brilho na zona T... e tenho receio de encomendar por causa dos prazos e alfândega.',
      time: '14:22'
    },
    {
      sender: 'sofia',
      text: 'Compreendo perfeitamente! Para essa combinação de zona T com desidratação, a nossa sugestão cosmética suave começa pela rotina essencial de 2 passos: creme com Centella e protetor de acabamento leve.\n\nSobre a entrega e alfândega: os envios decorrem inteiramente no espaço comunitário europeu, com prazo estimado de 2 a 4 dias úteis e tracking em tempo real. Além disso, dispõe de 14 dias para devolução nos termos da lei.',
      time: '14:23'
    },
    {
      sender: 'sofia',
      text: 'Ativei o cupom de canal WHATSAPP10 com 10% de desconto (validado pela guarda de margem). Pode rever a lista de ingredientes e concluir com segurança por MB WAY ou Cartão aqui: /checkout?coupon=WHATSAPP10 . Alguma dúvida sobre os ingredientes?',
      time: '14:24',
      actionUrl: '/checkout?coupon=WHATSAPP10'
    }
  ]);

  const selectedAgent = SALES_AGENTS_PLAYBOOKS.find((a) => a.id === selectedAgentId) || SALES_AGENTS_PLAYBOOKS[0];

  const handleCopy = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(identifier);
    setTimeout(() => {
      setCopiedItem(null);
    }, 2500);
  };

  const runArgonGeneration = async () => {
    setIsGenerating(true);
    try {
      const selectedAg = SALES_AGENTS_PLAYBOOKS.find((a) => a.id === generatorAgentId) || SALES_AGENTS_PLAYBOOKS[0];
      const res = await fetch('/api/sales-engine/argon-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: generatorAgentId,
          productName: generatorProductName,
          productPrice: generatorProductPrice,
          channel: selectedAg.primaryChannel,
          salesObjective: generatorObjective,
          urgencyStock: generatorStock,
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }

      const data = await res.json();
      if (data.strategy) {
        setArgonStrategy(data.strategy);
        setArgonModelUsed(data.modelUsed || 'gemini-4-argon');
      }
    } catch (err) {
      console.error('Error running Argon sales engine:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSimulateClientQuestion = (clientQuestion: string, sofiaAnswer: string) => {
    const timeNow = new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    setSimulatedMessages((prev) => [
      ...prev,
      { sender: 'client', text: clientQuestion, time: timeNow },
      { sender: 'sofia', text: sofiaAnswer, time: timeNow }
    ]);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 font-['Geist'] text-zinc-100">
      {/* Top Banner: Sales Machine Identity v2.0 */}
      <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-black border border-[#d4af37]/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#d4af37] bg-[#d4af37]/15 px-3 py-1 rounded-full border border-[#d4af37]/40 font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse" />
                SISTEMA DE VENDAS V2.0 • MOTOR DE ANÁLISE DE PELE & COMPLIANCE
              </span>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                ✓ 1 MOTOR CENTRAL · 4 MODOS DE COMUNICAÇÃO
              </span>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-white/10">
                ⚖️ REG. CE 1223/2009 & AI ACT CONFORME
              </span>
            </div>

            <h1 className="font-['Playfair_Display'] text-2xl md:text-4xl font-bold text-white tracking-tight">
              Quartel-General de Vendas: Assistente Virtual Seoul Glow (IA)
            </h1>
            <p className="text-zinc-300 text-xs md:text-sm leading-relaxed">
              Substituição definitiva das personas por um sistema de vendas sustentável por análise de pele. Converte através de relevância, diagnóstico facial, rotinas em 3 níveis (Essencial / Completa / Reposição) e blindagem legal contra alegações médicas proibidas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              onClick={() => setActiveTab('linter')}
              className="px-5 py-3 rounded-2xl bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <span className="material-symbols-outlined text-[18px]">verified_user</span>
              <span>Linter & Margem</span>
            </button>
            <button
              onClick={() => setActiveTab('rotinas')}
              className="px-5 py-3 rounded-2xl bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">inventory_2</span>
              <span>Rotinas 3 Níveis</span>
            </button>
          </div>
        </div>

        {/* 4 Modes Summary Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-emerald-400 block font-bold">1. Modo Conversa</span>
            <span className="text-xs text-white font-semibold">WhatsApp & DMs (com opt-in)</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Qualifica em 2 perguntas • Fecho 1-a-1</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-rose-400 block font-bold">2. Modo Rápido</span>
            <span className="text-xs text-white font-semibold">TikTok & Reels Virais</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Ganchos de 3s • Convite à Análise Facial</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-sky-400 block font-bold">3. Modo Ingredientes</span>
            <span className="text-xs text-white font-semibold">YouTube Shorts & INCI</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Leitura de Rótulos • Compatibilidade</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5">
            <span className="text-[10px] font-mono uppercase text-[#d4af37] block font-bold">4. Modo Rotina Premium</span>
            <span className="text-xs text-white font-semibold">Pinterest & Meta Ads</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Packs 4 Passos • Reposição aos 60d</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-zinc-950 border border-white/10">
        <button
          onClick={() => setActiveTab('agentes')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'agentes' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">psychology</span>
          <span>1. Os 4 Modos</span>
        </button>

        <button
          onClick={() => setActiveTab('linter')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'linter' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">verified_user</span>
          <span>2. Linter & Margem</span>
        </button>

        <button
          onClick={() => setActiveTab('rotinas')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'rotinas' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">inventory_2</span>
          <span>3. Rotinas 3 Níveis</span>
        </button>

        <button
          onClick={() => setActiveTab('whatsapp')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'whatsapp' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">chat</span>
          <span>4. Fecho WhatsApp</span>
        </button>

        <button
          onClick={() => setActiveTab('argon-generator')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'argon-generator' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">bolt</span>
          <span>5. Gerador Argon</span>
        </button>

        <button
          onClick={() => setActiveTab('checkout')}
          className={`flex-1 min-w-[150px] py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'checkout' ? 'bg-[#d4af37] text-black shadow-md' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">payments</span>
          <span>6. Links Stripe</span>
        </button>
      </div>

      {/* TAB 1: OS 4 MODOS DE COMUNICAÇÃO */}
      {activeTab === 'agentes' && (
        <div className="space-y-8">
          {/* Mode Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SALES_AGENTS_PLAYBOOKS.map((agent) => {
              const isSelected = agent.id === selectedAgentId;
              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 cursor-pointer relative ${
                    isSelected
                      ? 'bg-zinc-900 border-[#d4af37] shadow-xl shadow-[#d4af37]/10'
                      : 'bg-zinc-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={agent.avatarUrl}
                      alt={agent.name}
                      className="w-12 h-12 rounded-xl object-cover border border-white/10"
                    />
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-black" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-bold text-[#d4af37] block uppercase truncate">
                      {agent.modeKey}
                    </span>
                    <h3 className="font-['Playfair_Display'] text-sm font-bold text-white truncate">
                      {agent.name}
                    </h3>
                    <p className="text-[11px] text-zinc-400 truncate">{agent.primaryChannel.split(' ')[0]}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Mode Deep Dive */}
          <div className="p-6 md:p-8 rounded-3xl bg-zinc-950 border border-white/10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="flex items-center gap-4">
                <img
                  src={selectedAgent.avatarUrl}
                  alt={selectedAgent.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#d4af37]/40"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                      {selectedAgent.name}
                    </h2>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                      {selectedAgent.aiDisclosureText}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{selectedAgent.moniker}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-zinc-300">
                  Cupom: <strong className="text-[#d4af37]">{selectedAgent.couponCode}</strong> ({selectedAgent.discountValue})
                </span>
                <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-zinc-300">
                  AOV Alvo: <strong className="text-emerald-400">{selectedAgent.targetAOV}</strong>
                </span>
              </div>
            </div>

            {/* Market Thesis & Sales Angle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
                <span className="text-[10px] font-mono uppercase text-zinc-400 block font-bold">
                  Tese de Mercado & Porquê Converte
                </span>
                <p className="text-xs text-zinc-200 leading-relaxed">{selectedAgent.marketThesisPt}</p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] block font-bold">
                  Ângulo de Venda Direta
                </span>
                <p className="text-xs text-zinc-200 leading-relaxed">{selectedAgent.directSalesAnglePt}</p>
              </div>
            </div>

            {/* Ganchos de Abertura (Pattern Interrupts) */}
            <div className="space-y-4">
              <h3 className="font-['Playfair_Display'] text-lg font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d4af37] text-[20px]">bolt</span>
                <span>Ganchos de 3 Segundos (Todos Conformes com a Lei & Sem Falsas Promessas)</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedAgent.hookFormulas.map((h, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-zinc-900 border border-white/5 space-y-2">
                    <span className="text-[10px] font-mono uppercase text-emerald-400 block font-bold">
                      {h.title}
                    </span>
                    <p className="text-xs text-zinc-100 italic leading-relaxed">"{h.hookText}"</p>
                    <button
                      onClick={() => handleCopy(h.hookText, `hook-${i}`)}
                      className="text-[11px] text-[#d4af37] hover:underline flex items-center gap-1 font-mono pt-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {copiedItem === `hook-${i}` ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedItem === `hook-${i}` ? 'Copiado!' : 'Copiar Gancho'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Script Completo Pronto para Gravar ou Ler */}
            <div className="p-6 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-rose-400 text-[18px]">mic</span>
                  <span>Script de Vendas Pronto (Com Aviso Obrigatório de IA e Foco em Rotina)</span>
                </h3>
                <button
                  onClick={() => handleCopy(selectedAgent.salesScriptTemplate.fullScriptPt, 'full-script')}
                  className="px-3 py-1.5 rounded-lg bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 text-xs font-mono text-[#d4af37] flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {copiedItem === 'full-script' ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedItem === 'full-script' ? 'Script Copiado!' : 'Copiar Script'}</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-black/60 border border-white/5 text-xs text-zinc-200 whitespace-pre-line leading-relaxed font-mono">
                {selectedAgent.salesScriptTemplate.fullScriptPt}
              </div>
            </div>

            {/* Inoculador de Objeções Reais */}
            <div className="space-y-4">
              <h3 className="font-['Playfair_Display'] text-lg font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-sky-400 text-[20px]">shield</span>
                <span>Quebra de Objeções Factual (Sem Enganos, com Foco em Saúde e Logística)</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedAgent.objectionHandlers.map((obj, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-zinc-900 border border-white/5 space-y-2">
                    <span className="text-[11px] font-bold text-rose-300 block">Objeção: "{obj.objection}"</span>
                    <p className="text-xs text-zinc-300 leading-relaxed">{obj.responsePt}</p>
                    <button
                      onClick={() => handleCopy(obj.responsePt, `obj-${idx}`)}
                      className="text-[11px] text-[#d4af37] hover:underline flex items-center gap-1 font-mono pt-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {copiedItem === `obj-${idx}` ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedItem === `obj-${idx}` ? 'Copiado!' : 'Copiar Resposta'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LINTER DE CONFORMIDADE & GUARDA DE MARGEM */}
      {activeTab === 'linter' && (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                Linter de Conformidade de Linguagem & Guarda de Margem
              </h2>
              <p className="text-xs text-zinc-400">
                Verificador obrigatório antes de publicar nas redes ou enviar no WhatsApp. Bloqueia termos médicos ilegais e assegura que nenhum desconto viola a margem líquida mínima de 35%.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Textarea & Issues */}
            <div className="lg:col-span-2 space-y-5">
              <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono uppercase text-zinc-400 font-bold flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#d4af37]">spellcheck</span>
                    <span>Texto Promocional para Análise</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                      lintResult.isCompliant ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {lintResult.isCompliant ? 'Conforme com as Regras' : `${lintResult.issues.length} Problemas Detetados`}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      Score: <strong className={lintResult.score > 70 ? 'text-emerald-400' : 'text-rose-400'}>{lintResult.score}/100</strong>
                    </span>
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={sampleCopyText}
                  onChange={(e) => setSampleCopyText(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3.5 text-xs text-white outline-none focus:border-[#d4af37] font-mono leading-relaxed"
                  placeholder="Escreve ou cola aqui a mensagem de vendas..."
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    onClick={() => setSampleCopyText(lintResult.cleanedText)}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                  >
                    <span className="material-symbols-outlined text-[16px]">rule</span>
                    <span>Sugerir correções. A revisão final é sua.</span>
                  </button>

                  <span className="text-[11px] font-mono text-zinc-400">
                    {lintResult.transparencyBadge}
                  </span>
                </div>
              </div>

              {/* Detected Issues List */}
              <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 space-y-4">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-400 text-[18px]">warning</span>
                  <span>Relatório de Auditoria de Linguagem (Reg. CE 1223/2009 e Reg. UE 655/2013)</span>
                </h3>

                {lintResult.issues.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-3">
                    <span className="material-symbols-outlined text-emerald-400 text-[22px]">check_circle</span>
                    <div>
                      <p className="font-bold">Texto validado segundo as regras do linter.</p>
                      <p className="text-[11px] text-emerald-400/80">Sem alegações médicas ilegais, sem promessas absolutas, sem números fixos de escassez e com aviso de IA.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lintResult.issues.map((issue, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-zinc-900 border border-rose-500/30 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded text-[11px]">
                            Termo bloqueado: "{issue.matchedText}"
                          </span>
                          <span className="text-[10px] font-mono uppercase text-zinc-500">{issue.type}</span>
                        </div>
                        <p className="text-zinc-300 text-[11px] leading-relaxed">{issue.reasonPt}</p>
                        <p className="text-[#d4af37] text-[11px] font-mono pt-1">
                          👉 Sugestão legal: <strong className="text-white">{issue.suggestedAlternativePt}</strong>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Margin Guard Simulator */}
            <div className="space-y-5">
              <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 space-y-4">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d4af37] text-[18px]">account_balance_wallet</span>
                  <span>Guarda de Margem Operacional</span>
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Cálculo discriminado: Custo, IVA 23%, Portes, Taxa Gateway (Cartão/MB WAY/Multibanco), Devoluções e CAC.
                </p>

                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">PVP (€)</label>
                    <input
                      type="number"
                      value={marginPvp}
                      onChange={(e) => setMarginPvp(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Desconto (%)</label>
                    <input
                      type="number"
                      value={marginDiscount}
                      onChange={(e) => setMarginDiscount(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Custo Atacado (€)</label>
                    <input
                      type="number"
                      value={marginCost}
                      onChange={(e) => setMarginCost(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Margem Mín. (%)</label>
                    <input
                      type="number"
                      value={minMarginPercent}
                      onChange={(e) => setMinMarginPercent(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Método</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2 py-1.5 text-white text-xs"
                    >
                      <option value="card">Cartão (1.5%+0.25€)</option>
                      <option value="mbway">MB WAY (1.4%+0.20€)</option>
                      <option value="multibanco">Multibanco (1.6%+0.22€)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">Devoluções (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={returnsProvisionPercent}
                      onChange={(e) => setReturnsProvisionPercent(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-400 block mb-1">CAC por Canal (€)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={channelCac}
                      onChange={(e) => setChannelCac(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>

                {/* Decomposição Completa de Cada Parcela */}
                <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-zinc-400">
                    <span>Preço com Desconto:</span>
                    <strong className="text-white">€{marginResult.discountedPrice.toFixed(2)}</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- Custo Atacado Produto:</span>
                    <span className="text-zinc-300">€{marginResult.wholesaleCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- IVA (23% incluído):</span>
                    <span className="text-zinc-300">€{marginResult.vatAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- Portes Suportados (Loja):</span>
                    <span className="text-zinc-300">€{marginResult.shippingCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- Taxa Gateway ({marginResult.breakdown.paymentMethodName}):</span>
                    <span className="text-zinc-300">€{marginResult.stripeFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- Provisão Devoluções ({returnsProvisionPercent}%):</span>
                    <span className="text-zinc-300">€{marginResult.returnsProvision.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>- Custo Aquisição (CAC Canal):</span>
                    <span className="text-zinc-300">€{marginResult.channelCac.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 pt-1 border-t border-white/5">
                    <span>Total Deduções:</span>
                    <span className="text-amber-300 font-bold">€{marginResult.totalDeductions.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-white/10">
                    <span className="font-bold text-white">Margem Líquida Real:</span>
                    <strong className={`${marginResult.isAllowed ? 'text-emerald-400 font-bold' : 'text-rose-400'}`}>
                      €{marginResult.netProfit.toFixed(2)} ({marginResult.netMarginPercent}%)
                    </strong>
                  </div>
                  <div className="flex justify-between text-[11px] text-zinc-500">
                    <span>Mínimo Configurado:</span>
                    <span>{minMarginPercent}%</span>
                  </div>
                </div>

                <div className={`p-3 rounded-xl text-xs font-mono ${
                  marginResult.isAllowed ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30' : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                }`}>
                  {marginResult.reasonPt}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROTINAS EM 3 NÍVEIS & REPOSIÇÃO */}
      {activeTab === 'rotinas' && (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                Rotinas em 3 Níveis & Reposição Programada
              </h2>
              <p className="text-xs text-zinc-400">
                Substitui a venda de produtos avulsos por pacotes baseados na análise de pele. Reduz a paralisia de escolha da cliente e cria receita recorrente automática.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-mono">Perfil de Pele:</span>
              <select
                value={selectedSkinProfile}
                onChange={(e) => setSelectedSkinProfile(e.target.value)}
                className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-[#d4af37]"
              >
                <option value="Mista a Oleosa">Mista a Oleosa</option>
                <option value="Seca / Desidratada">Seca / Desidratada</option>
                <option value="Sensível / Reativa">Sensível / Reativa</option>
                <option value="Luminosidade / Anti-Manchas">Luminosidade / Anti-Manchas</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Nível 1: Essencial */}
            <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-white/10 font-bold">
                    Nível 1 · Começar Pequeno
                  </span>
                  <span className="text-xs font-mono text-zinc-400">2 Produtos</span>
                </div>

                <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  {routineTiers.essential.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {routineTiers.essential.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  {routineTiers.essential.products.map((p, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1">
                      <span className="text-zinc-200 truncate pr-2">{p.name}</span>
                      <span className="text-zinc-400 font-mono shrink-0">{p.price != null && p.price > 0 ? `€${p.price.toFixed(2)}` : 'Indisponível'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-zinc-400">Total com 5% Pack:</span>
                  <div className="text-right">
                    <span className="text-xs line-through text-zinc-500 mr-2">€{routineTiers.essential.rawPrice.toFixed(2)}</span>
                    <strong className="text-lg font-mono text-white">€{routineTiers.essential.finalPrice.toFixed(2)}</strong>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(
                    `Olá! Para a tua pele ${selectedSkinProfile}, montei a Rotina Essencial de 2 passos (${routineTiers.essential.products.map(p => p.name).join(' + ')}). O valor total é €${routineTiers.essential.finalPrice.toFixed(2)} e dura cerca de 2 meses e meio. Podes encomendar aqui com código WHATSAPP10: /checkout?coupon=WHATSAPP10`,
                    'copy-essential'
                  )}
                  className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-colors border border-white/10 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {copiedItem === 'copy-essential' ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedItem === 'copy-essential' ? 'Mensagem Copiada!' : 'Copiar Texto para WhatsApp'}</span>
                </button>
              </div>
            </div>

            {/* Nível 2: Completa Glass Skin */}
            <div className="p-6 rounded-3xl bg-zinc-950 border-2 border-[#d4af37] relative flex flex-col justify-between space-y-6 shadow-2xl shadow-[#d4af37]/5">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#d4af37] text-black text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-md">
                Mais Recomendada · Portes Incluídos
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 font-bold">
                    Nível 2 · Ritual Completo
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">4 Produtos</span>
                </div>

                <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  {routineTiers.complete.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {routineTiers.complete.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  {routineTiers.complete.products.map((p, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1">
                      <span className="text-zinc-200 truncate pr-2">{p.name}</span>
                      <span className="text-zinc-400 font-mono shrink-0">{p.price != null && p.price > 0 ? `€${p.price.toFixed(2)}` : 'Indisponível'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-zinc-400 block">Total com 10% Pack:</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Portes de Envio Incluídos</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs line-through text-zinc-500 mr-2">€{routineTiers.complete.rawPrice.toFixed(2)}</span>
                    <strong className="text-xl font-mono text-[#d4af37]">€{routineTiers.complete.finalPrice.toFixed(2)}</strong>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(
                    `Olá! O teu ritual completo Glass Skin de 4 passos reúne limpeza botânica, essência biofermentada, creme barreira e protetor solar com 10% de desconto automático (€${routineTiers.complete.finalPrice.toFixed(2)}) e portes de envio incluídos. Conclui com segurança aqui: /checkout?coupon=PINTEREST10`,
                    'copy-complete'
                  )}
                  className="w-full py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-lg"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {copiedItem === 'copy-complete' ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedItem === 'copy-complete' ? 'Mensagem Copiada!' : 'Copiar Texto para WhatsApp'}</span>
                </button>
              </div>
            </div>

            {/* Nível 3: Reposição aos 60 Dias */}
            <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                    Nível 3 · Recorrência
                  </span>
                  <span className="text-xs font-mono text-zinc-400">A cada 60 dias</span>
                </div>

                <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  {routineTiers.replenishment60d.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {routineTiers.replenishment60d.description}
                </p>

                <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Desconto Recorrente:</span>
                    <strong className="text-emerald-400">15% OFF</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Poupança Anual Estimada:</span>
                    <strong className="text-white">€{routineTiers.replenishment60d.savingsPerYearEur.toFixed(2)} / ano</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Fidelização / Contrato:</span>
                    <strong className="text-emerald-400">Zero (Cancela com 1 clique)</strong>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-zinc-400">Preço a cada 60 dias:</span>
                  <strong className="text-lg font-mono text-emerald-400">€{routineTiers.replenishment60d.finalPrice.toFixed(2)}</strong>
                </div>

                <button
                  onClick={() => handleCopy(
                    `Olá! A tua rotina da Seoul Glow deve estar quase a terminar. Queres ativar a reposição automática com 15% de poupança garantida (€${routineTiers.replenishment60d.finalPrice.toFixed(2)}) e receber o novo envio express em tua casa sem parar o teu cuidado? Responde SIM para reexpedir com 1 clique.`,
                    'copy-replenish'
                  )}
                  className="w-full py-2.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {copiedItem === 'copy-replenish' ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedItem === 'copy-replenish' ? 'Lembrete Copiado!' : 'Copiar Lembrete aos 55d'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SIMULADOR WHATSAPP V2.0 */}
      {activeTab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Chat Simulator Window */}
          <div className="lg:col-span-2 rounded-3xl bg-[#0b141a] border border-white/10 overflow-hidden flex flex-col h-[650px] shadow-2xl">
            {/* WhatsApp Header */}
            <div className="bg-[#202c33] p-4 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80"
                    alt="Assistente IA"
                    className="w-10 h-10 rounded-full object-cover border border-white/20"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#202c33]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    Seoul Glow • Assistente Virtual
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-normal">IA Oficial</span>
                  </h4>
                  <p className="text-[11px] text-zinc-400">online agora • consultoria por análise facial 🇵🇹</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-zinc-400">
                <span className="material-symbols-outlined text-[20px]">videocam</span>
                <span className="material-symbols-outlined text-[20px]">call</span>
              </div>
            </div>

            {/* Chat Message Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 font-['Geist'] text-xs">
              {simulatedMessages.map((msg, idx) => {
                const isSofia = msg.sender === 'sofia';
                return (
                  <div
                    key={idx}
                    className={`flex flex-col ${isSofia ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 shadow-sm ${
                        isSofia
                          ? 'bg-[#202c33] text-zinc-100 rounded-tl-xs border border-white/5'
                          : 'bg-[#005c4b] text-white rounded-tr-xs'
                      }`}
                    >
                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                      {msg.actionUrl && (
                        <div className="pt-2 border-t border-white/10">
                          <a
                            href={msg.actionUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#d4af37] bg-black/40 hover:bg-black/60 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-[14px]">shopping_cart_checkout</span>
                            <span>Concluir Encomenda no Carrinho (10% OFF)</span>
                          </a>
                        </div>
                      )}

                      <span className="text-[9px] text-zinc-400 block text-right font-mono">{msg.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Proactive Opt-In Guard Indicator (Point 5) */}
            <div className="p-3 bg-[#182229] border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${hasCustomerOptIn ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                <span className="text-zinc-300">
                  {hasCustomerOptIn 
                    ? `Consentimento WhatsApp Ativo: ${optInTimestamp}` 
                    : 'Bloqueado: sem consentimento prévio registado do contacto'}
                </span>
              </div>
              <button
                onClick={() => setHasCustomerOptIn(!hasCustomerOptIn)}
                className="text-[10px] text-[#d4af37] underline hover:text-white cursor-pointer"
              >
                {hasCustomerOptIn ? 'Simular Sem Opt-in' : 'Simular Com Opt-in'}
              </button>
            </div>

            {/* Quick Action Triggers */}
            <div className="p-3 bg-[#202c33] border-t border-white/5 space-y-2">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block font-bold">
                Testar Respostas Rápidas do Assistente (v2.0 Conforme):
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={!hasCustomerOptIn}
                  onClick={() =>
                    handleSimulateClientQuestion(
                      'Acho um bocadinho caro para o meu orçamento neste momento...',
                      'Olá! Sou o assistente virtual da Seoul Glow (IA). Percebo perfeitamente. Em vez da rotina de 4 passos, podemos começar pela versão essencial de 2 passos por €48. Cada frasco dura cerca de 2 a 3 meses. Se quiser experimentar, o cupom de canal WHATSAPP10 com 10% de desconto está disponível!'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-zinc-300 text-[11px] border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  💬 "Acho caro"
                </button>
                <button
                  disabled={!hasCustomerOptIn}
                  onClick={() =>
                    handleSimulateClientQuestion(
                      'Tenho a pele muito sensível com rosácea diagnosticada, posso usar?',
                      'Olá! Sou o assistente virtual da Seoul Glow (IA). Como nos indica um diagnóstico clínico de rosácea ou sensibilidade médica, não fazemos qualquer recomendação de produtos ou substituições de ativos cosméticos. Recomendamos sempre consultar o seu médico ou dermatologista assistente. Se desejar, posso transferir esta conversa diretamente para um elemento da nossa equipa humana!'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-zinc-300 text-[11px] border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  💬 "Pele sensível / rosácea"
                </button>
                <button
                  disabled={!hasCustomerOptIn}
                  onClick={() =>
                    handleSimulateClientQuestion(
                      'Tenho receio da alfândega e taxas surpresa...',
                      'Olá! Sou o assistente virtual da Seoul Glow (IA). As nossas expedições decorrem inteiramente no espaço comunitário europeu com prazo real estimado de 2 a 4 dias úteis, sem qualquer procedimento alfandegário ou taxa imprevista. Adicionalmente, nos termos da lei, dispõe de 14 dias seguidos para devolução de artigos cosméticos selados e intactos.'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-zinc-300 text-[11px] border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  💬 "Medo da alfândega"
                </button>
                <button
                  disabled={!hasCustomerOptIn}
                  onClick={() =>
                    handleSimulateClientQuestion(
                      'Quanto tempo demora a chegar ao Porto e como pago?',
                      'Olá! Sou o assistente virtual da Seoul Glow (IA). A expedição para o Porto tem prazo estimado de 2 a 4 dias úteis com tracking em tempo real. Pode pagar com total comodidade por MB WAY, Cartão seguro ou Referência Multibanco!'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-zinc-300 text-[11px] border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  💬 "Prazo & MB WAY"
                </button>
              </div>
            </div>
          </div>

          {/* Right: Master Rules v2.0 Accordion */}
          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-zinc-950 border border-white/10 space-y-4">
              <h3 className="font-['Playfair_Display'] text-base font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d4af37] text-[18px]">verified</span>
                <span>As 10 Regras Absolutas da Versão 2.0</span>
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                O assistente nunca promete cura nem finge ser uma pessoa real. A conversão baseia-se em transparência e dados reais.
              </p>

              <div className="space-y-2 text-xs font-mono text-zinc-300">
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/5">
                  <span className="text-[#d4af37] font-bold block mb-0.5">1. Transparência de IA:</span>
                  Identifica-se como IA na primeira mensagem e nunca inventa vivências humanas.
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/5">
                  <span className="text-emerald-400 font-bold block mb-0.5">2. Linguagem Cosmética Legal:</span>
                  Usa "ajuda no conforto" e "toque leve"; nunca "trata", "cura" ou "repara barreira".
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/5">
                  <span className="text-sky-400 font-bold block mb-0.5">3. Saúde em Primeiro Lugar:</span>
                  Gravidez, rosácea e tratamentos prescritos são encaminhados para médico.
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/5">
                  <span className="text-rose-400 font-bold block mb-0.5">4. Escassez e Prazos Reais:</span>
                  Só menciona unidades se o stock for real; nunca inventa números.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MOTOR ARGON V2.0 */}
      {activeTab === 'argon-generator' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-zinc-950 border border-white/10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                  Motor Argon v2.0: Gerador de Copys & Estratégias por Modo
                </h2>
                <p className="text-xs text-zinc-400">
                  Gera scripts e ganchos em segundos com base no Master Prompt v2.0, com auditoria de linguagem e alinhamento com a análise de pele.
                </p>
              </div>

              <button
                onClick={runArgonGeneration}
                disabled={isGenerating}
                className="px-6 py-3 rounded-2xl bg-[#d4af37] hover:bg-[#c5a028] disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg self-start md:self-auto"
              >
                <span className={`material-symbols-outlined text-[18px] ${isGenerating ? 'animate-spin' : ''}`}>
                  {isGenerating ? 'sync' : 'bolt'}
                </span>
                <span>{isGenerating ? 'Argon v2.0 a Gerar...' : 'Acionar Inteligência Argon'}</span>
              </button>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1.5 font-bold">
                  Modo de Comunicação
                </label>
                <select
                  value={generatorAgentId}
                  onChange={(e) => setGeneratorAgentId(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
                >
                  <option value="persona-sofia">Modo Conversa (WhatsApp / DMs)</option>
                  <option value="persona-hana">Modo Rápido (TikTok / Reels 9:16)</option>
                  <option value="persona-mina">Modo Ingredientes (YouTube / INCI)</option>
                  <option value="persona-yuna">Modo Rotina Premium (Pinterest / Packs)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1.5 font-bold">
                  Produto para Recomendar
                </label>
                <select
                  value={generatorProductName}
                  onChange={(e) => {
                    setGeneratorProductName(e.target.value);
                    const prod = products.find((p) => p.name === e.target.value);
                    if (prod) setGeneratorProductPrice(prod.price ?? 0);
                  }}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
                >
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.name}>
                      {prod.name} ({prod.price != null && prod.price > 0 ? `€${prod.price.toFixed(2)}` : 'Indisponível'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1.5 font-bold">
                  Objetivo da Mensagem
                </label>
                <select
                  value={generatorObjective}
                  onChange={(e) => setGeneratorObjective(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
                >
                  <option value="Diagnóstico Individual & Fecho Mínimo Eficaz (2 a 4 Produtos)">Diagnóstico e Fecho 1-a-1</option>
                  <option value="Atração Dinâmica & Convite à Análise Facial">Gancho TikTok para Análise Facial</option>
                  <option value="Transparência Científica, Fórmulas & Compatibilidade">Desconstruir INCI & Compatibilidade</option>
                  <option value="Rituais em 3 Níveis & Reposição aos 60 Dias">Upsell de Rotina Completa (Pack)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1.5 font-bold">
                  Stock Real no Fornecedor (Unidades)
                </label>
                <input
                  type="number"
                  min="3"
                  max="50"
                  value={generatorStock}
                  onChange={(e) => setGeneratorStock(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            {/* Argon Generated Output */}
            {argonStrategy && (
              <div className="space-y-6 pt-6 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    Estratégia Gerada com Sucesso via {argonModelUsed || 'gemini-4-argon'} · Versão 2.0
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    Cupom: <strong className="text-[#d4af37]">{argonStrategy.checkoutRecommendation?.coupon}</strong>
                  </span>
                </div>

                {/* Market Thesis from Argon */}
                <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5 space-y-2">
                  <span className="text-[10px] font-mono uppercase text-[#d4af37] block font-bold">
                    Tese Comercial & Psicologia da Compra em Portugal
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {argonStrategy.marketAnalysis?.whyItSellsNow}
                  </p>
                </div>

                {/* Generated Script */}
                <div className="p-5 rounded-2xl bg-zinc-900 border border-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                      Script de Recomendação Personalizada
                    </span>
                    <button
                      onClick={() => handleCopy(argonStrategy.salesScript?.fullVoiceoverScript, 'argon-script')}
                      className="text-xs text-[#d4af37] hover:underline font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {copiedItem === 'argon-script' ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedItem === 'argon-script' ? 'Copiado!' : 'Copiar Script'}</span>
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-black/50 text-xs text-zinc-200 whitespace-pre-line font-mono leading-relaxed">
                    {argonStrategy.salesScript?.fullVoiceoverScript}
                  </div>
                </div>

                {/* 3 WhatsApp Closing Steps */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase text-sky-400 block font-bold">
                    Sequência de Fecho em 3 Etapas no WhatsApp
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/5 space-y-1 text-xs">
                      <span className="text-[10px] font-mono text-[#d4af37] block">Etapa 1 · Abertura</span>
                      <p className="text-zinc-300">{argonStrategy.whatsAppClosingSequence?.stage1_icebreaker}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/5 space-y-1 text-xs">
                      <span className="text-[10px] font-mono text-emerald-400 block">Etapa 2 · Prova INCI</span>
                      <p className="text-zinc-300">{argonStrategy.whatsAppClosingSequence?.stage2_objection_dismantle}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/5 space-y-1 text-xs">
                      <span className="text-[10px] font-mono text-rose-400 block">Etapa 3 · Link & Stock</span>
                      <p className="text-zinc-300">{argonStrategy.whatsAppClosingSequence?.stage3_direct_checkout_drop}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: LINKS STRIPE COM ATRIBUIÇÃO */}
      {activeTab === 'checkout' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                Links de Pagamento Direto no Stripe com Atribuição
              </h2>
              <p className="text-xs text-zinc-400">
                Copie os links diretos para colocar na Bio do Instagram, TikTok ou enviar diretamente nas mensagens privadas do WhatsApp para receber pagamentos por Cartão ou MB WAY.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SALES_AGENTS_PLAYBOOKS.map((agent) => (
              <div
                key={agent.id}
                className="p-5 rounded-2xl bg-zinc-950 border border-white/10 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={agent.avatarUrl}
                      alt={agent.name}
                      className="w-10 h-10 rounded-xl object-cover border border-white/10"
                    />
                    <div>
                      <h4 className="font-['Playfair_Display'] text-sm font-bold text-white">{agent.name}</h4>
                      <p className="text-[11px] text-[#d4af37] font-mono">{agent.couponCode} ({agent.discountValue})</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 font-mono text-xs space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase block">Canal Atribuído</span>
                    <span className="text-zinc-300 block">{agent.primaryChannel}</span>
                    <span className="text-emerald-400 text-[10px] block pt-1">Expedição: {agent.directSalesAnglePt}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() =>
                      handleCopy(
                        `/checkout?coupon=${agent.couponCode}&${agent.liveTrackingUtm}`,
                        `checkout-link-${agent.id}`
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {copiedItem === `checkout-link-${agent.id}` ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedItem === `checkout-link-${agent.id}` ? 'Link Copiado!' : 'Copiar Link Stripe'}</span>
                  </button>

                  <a
                    href={`/checkout?coupon=${agent.couponCode}&${agent.liveTrackingUtm}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-mono flex items-center justify-center gap-1 transition-colors border border-white/10"
                  >
                    <span>Testar Checkout</span>
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
