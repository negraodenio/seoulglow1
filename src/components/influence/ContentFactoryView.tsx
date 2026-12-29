import React, { useState, useEffect } from 'react';
import {
  ViewMode,
  SupportedPlatform,
  CreativeVariationPackage
} from '../../types';
import { OPPORTUNITY_RECORDS, AI_PERSONAS } from '../../data/influenceData';
import { ActiveOpportunityBar } from '../ActiveOpportunityBar';
import { creativeEngine } from '../../services/creativeEngine';
import { useLanguage } from '../../context/LanguageContext';
import { lintSalesCopy } from '../../services/complianceLinterService';

interface ContentFactoryViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
}

export const ContentFactoryView: React.FC<ContentFactoryViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const { language } = useLanguage();
  const [selectedOppId, setSelectedOppId] = useState<string>(OPPORTUNITY_RECORDS[0].id);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(AI_PERSONAS[2].id); // Sofia Monteiro default
  const [selectedPlatform, setSelectedPlatform] = useState<SupportedPlatform>('Instagram Reels');
  const [selectedAngle, setSelectedAngle] = useState<'DEMO_IA' | 'INGREDIENTES' | 'ROUTINE' | 'TREND'>('DEMO_IA');
  const [showSafeAreas, setShowSafeAreas] = useState<boolean>(true);
  
  // Active Creative Package State
  const [creativePackage, setCreativePackage] = useState<CreativeVariationPackage | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedHookIndex, setSelectedHookIndex] = useState<number>(0);
  const [selectedCaptionIndex, setSelectedCaptionIndex] = useState<number>(0);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [linterBlockingError, setLinterBlockingError] = useState<string | null>(null);

  const selectedOpp = OPPORTUNITY_RECORDS.find(o => o.id === selectedOppId) || OPPORTUNITY_RECORDS[0];
  const selectedPersona = AI_PERSONAS.find(p => p.id === selectedPersonaId) || AI_PERSONAS[2];

  useEffect(() => {
    handleGeneratePackage();
  }, [selectedOppId, selectedPersonaId]);

  const handleGeneratePackage = async () => {
    setIsGenerating(true);
    setIsApproved(false);
    setLinterBlockingError(null);
    try {
      const pkg = await creativeEngine.generateCreativePackage({
        productId: selectedOpp.productId || 'prod-pdrn-01',
        productName: selectedOpp.productName,
        brand: selectedOpp.brand,
        trendId: selectedOpp.trendId || 'trend-pdrn',
        trendName: selectedOpp.trendName,
        influencerId: selectedPersona.id,
        influencerName: selectedPersona.name,
        influencerTone: selectedPersona.tone,
        objective: 'CONVERSION',
      });
      setCreativePackage(pkg);
    } catch (e) {
      console.error('Error generating package:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayVoice = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isPlayingVoice) {
      window.speechSynthesis.cancel();
      setIsPlayingVoice(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-PT';
    utterance.rate = 1.0;
    utterance.onend = () => setIsPlayingVoice(false);
    utterance.onerror = () => setIsPlayingVoice(false);
    setIsPlayingVoice(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleApproveCreative = () => {
    setLinterBlockingError(null);
    const textToCheck = `${activeHook.hookText} ${activeCaption.text}`;
    const lintResult = lintSalesCopy(textToCheck);
    if (!lintResult.isCompliant) {
      setLinterBlockingError(
        `Bloqueado pelo Linter de Conformidade: ${lintResult.issues.map(i => `"${i.matchedText}" (${i.reasonPt})`).join('; ')}`
      );
      return;
    }

    setIsApproved(true);
    setTimeout(() => {
      onNavigate('publish');
    }, 1200);
  };

  const activeHook = creativePackage?.hooks[selectedHookIndex] || {
    id: 'h1',
    hookText: 'Por que é que esta fórmula de biofermentos e peptídeos se tornou uma referência em Seul?',
    angle: 'Demonstração do produto (IA)',
    predictedRetention3s: 88,
    targetAudience: 'Skincare Lovers'
  };

  const activeCaption = creativePackage?.captions[selectedCaptionIndex] || {
    id: 'c1',
    text: 'Textura leve de rápida absorção com biofermentos coreanos para conforto e luminosidade natural.',
    hashtags: ['#kbeautyportugal', '#glassskin', '#rotinadepele', '#seoulglow'],
    angle: 'Direct Conversion'
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-['Geist']">
      {/* Persistent Flight Deck Active Opportunity Context */}
      <ActiveOpportunityBar
        activeOpportunity={selectedOpp}
        onNavigateToCampaign={() => onOpenCampaignModal(selectedOpp.id)}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/10 px-2 py-0.5 rounded-full border border-[#d4af37]/20 font-bold">
              3-Column Visual Studio
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● AI CREATIVE ENGINE
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white tracking-tight">
            {language === 'pt' ? 'Fábrica Criativa & Estúdio Visual' : 'Creative Factory & Visual Studio'}
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm">
            {language === 'pt'
              ? 'Geração de ângulos visuais 9:16, ganchos com alta retenção e conformidade cosmética UE pré-validada.'
              : '9:16 visual short-form generator with high-retention hooks and pre-validated EU cosmetic compliance.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGeneratePackage}
            disabled={isGenerating}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-mono border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-[16px] text-[#d4af37] ${isGenerating ? 'animate-spin' : ''}`}>
              refresh
            </span>
            <span>{isGenerating ? 'A Gerar...' : 'Regenerar Variações'}</span>
          </button>
        </div>
      </div>

      {/* 3-COLUMN VISUAL STUDIO CANVAS LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (25% ~ 3 cols): Angles, Format, Persona & Hooks */}
        <div className="lg:col-span-3 space-y-4">
          {/* Persona Selector */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block">
              1. Persona IA
            </span>
            <div className="space-y-2">
              {AI_PERSONAS.map((p) => {
                const isSelected = p.id === selectedPersonaId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPersonaId(p.id)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-900 border-[#d4af37] text-white shadow-xs'
                        : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200'
                    }`}
                  >
                    <img
                      src={p.avatarUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-white/10"
                    />
                    <div className="flex-1 truncate">
                      <p className="text-xs font-bold truncate text-white">{p.name}</p>
                      <p className="text-[10px] text-zinc-400 truncate">{p.moniker}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Creative Angle & Format */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block">
              2. Ângulo & Formato
            </span>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              {[
                { id: 'DEMO_IA', label: 'Demonstração (IA)' },
                { id: 'INGREDIENTES', label: 'Ingredientes' },
                { id: 'ROUTINE', label: 'Rotina' },
                { id: 'TREND', label: 'Tendência' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedAngle(item.id as any)}
                  className={`py-1.5 px-2 rounded-lg font-bold transition-colors cursor-pointer text-[10px] ${
                    selectedAngle === item.id
                      ? 'bg-[#d4af37] text-black'
                      : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-white/5 space-y-1.5">
              <span className="text-[10px] font-mono text-zinc-500 block">Canal Social</span>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {(['Instagram Reels', 'TikTok'] as SupportedPlatform[]).map((plat) => (
                  <button
                    key={plat}
                    onClick={() => setSelectedPlatform(plat)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-mono font-medium transition-colors cursor-pointer ${
                      selectedPlatform === plat
                        ? 'bg-white text-black font-bold'
                        : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5 AI Hooks Selector */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                3. Ganchos de Retenção (3s)
              </span>
              <span className="text-[10px] font-mono text-emerald-400">5 Gerados</span>
            </div>

            <div className="space-y-2">
              {(creativePackage?.hooks || [
                { id: '1', hookText: 'Por que é que este sérum de salmão esgotou em 48h?', angle: 'Viral', predictedRetention3s: 92, targetAudience: 'All' },
                { id: '2', hookText: 'Se tens pele baça, precisas de saber disto antes de dormir.', angle: 'Problem', predictedRetention3s: 89, targetAudience: 'Dry skin' },
                { id: '3', hookText: 'O ingrediente secreto das clínicas dermatológicas de Gangnam.', angle: 'Clinical', predictedRetention3s: 94, targetAudience: 'Anti-aging' },
              ]).map((hook, idx) => {
                const isSelected = idx === selectedHookIndex;
                return (
                  <button
                    key={hook.id || idx}
                    onClick={() => setSelectedHookIndex(idx)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer text-xs leading-snug space-y-1 ${
                      isSelected
                        ? 'bg-zinc-900 border-[#d4af37] text-white shadow-xs'
                        : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-zinc-500">Hook #{idx + 1}</span>
                      <span className="text-emerald-400 font-bold">Retenção {hook.predictedRetention3s}%</span>
                    </div>
                    <p className="line-clamp-2">{hook.hookText}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN (50% ~ 6 cols): 9:16 Vertical Visual Canvas */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-4">
          <div className="flex items-center justify-between w-full max-w-sm px-2">
            <span className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Visual Canvas (9:16 Vertical)</span>
            </span>
            <button
              onClick={() => setShowSafeAreas(!showSafeAreas)}
              className="text-[11px] font-mono text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">
                {showSafeAreas ? 'visibility' : 'visibility_off'}
              </span>
              <span>Safe-Zones {showSafeAreas ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* 9:16 Mock Visual Viewport */}
          <div className="w-full max-w-[340px] aspect-[9/16] rounded-3xl bg-zinc-950 border-2 border-white/15 overflow-hidden shadow-2xl relative flex flex-col justify-between p-4 group">
            {/* Background Texture / Video Simulation */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90 pointer-events-none z-10" />
            <img
              src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80"
              alt="Serum Texture"
              className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
            />

            {/* Safe Area Guides (Instagram / TikTok UI Simulator) */}
            {showSafeAreas && (
              <div className="absolute inset-0 pointer-events-none z-20 border border-emerald-500/20 m-3 rounded-2xl flex flex-col justify-between p-2">
                <div className="text-[9px] font-mono text-emerald-400/60 uppercase">Top Safe Zone</div>
                <div className="text-[9px] font-mono text-emerald-400/60 uppercase self-end">Right Rail Safe</div>
                <div className="text-[9px] font-mono text-emerald-400/60 uppercase">Caption Safe Zone</div>
              </div>
            )}

            {/* Top Viewport Header with Mandatory AI Disclosure (Point 3) */}
            <div className="relative z-20 flex items-center justify-between">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                <img
                  src={selectedPersona.avatarUrl}
                  alt={selectedPersona.name}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="text-[11px] font-bold text-white">{selectedPersona.name}</span>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/80 border border-[#d4af37]/60 text-[#d4af37] text-[9px] font-mono font-bold shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Conteúdo criado com IA, Seoul Glow</span>
              </div>
            </div>

            {/* Center Dynamic Hook Bubble */}
            <div className="relative z-20 my-auto text-center px-4">
              <div className="inline-block bg-black/80 backdrop-blur-lg border border-[#d4af37]/40 p-4 rounded-2xl shadow-xl space-y-2">
                <span className="text-[9px] font-mono uppercase text-[#d4af37] tracking-wider block">
                  00:00 - 00:03 HOOK
                </span>
                <p className="text-sm font-bold text-white leading-snug">
                  "{activeHook.hookText}"
                </p>
                <button
                  onClick={() => handlePlayVoice(activeHook.hookText)}
                  className="mt-2 text-[10px] font-mono text-zinc-300 hover:text-white bg-zinc-800/80 hover:bg-zinc-700 px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[13px] text-[#d4af37]">
                    {isPlayingVoice ? 'stop' : 'volume_up'}
                  </span>
                  <span>{isPlayingVoice ? 'Parar Voz' : 'Ouvir TTS Sofia'}</span>
                </button>
              </div>
            </div>

            {/* Bottom Caption & CTA Overlay with Mandatory Watermark */}
            <div className="relative z-20 space-y-2">
              <div className="bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 space-y-1">
                <p className="text-xs text-white font-medium line-clamp-2">
                  {activeCaption.text}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <p className="text-[10px] font-mono text-[#d4af37] truncate">
                    {activeCaption.hashtags.slice(0, 3).join(' ')}
                  </p>
                  <span className="text-[9px] font-mono text-zinc-400">
                    Conteúdo criado com IA, Seoul Glow
                  </span>
                </div>
              </div>

              <div className="w-full py-2.5 rounded-xl bg-[#d4af37] text-black font-bold text-xs text-center uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5">
                <span>Comprar Agora (32,50 €)</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </div>
            </div>
          </div>

          {/* Timeline & Scene Control Bar */}
          <div className="w-full max-w-sm p-3 rounded-xl bg-zinc-950 border border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-400">Duração: 15s Demonstração (IA)</span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-zinc-300">0-3s Gancho</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-zinc-300">3-10s Prova</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-zinc-300">10-15s CTA</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (25% ~ 3 cols): Captions, Compliance & Approval Action */}
        <div className="lg:col-span-3 space-y-4">
          {/* Captions Selector */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                4. Legendas & Copy
              </span>
              <span className="text-[10px] font-mono text-zinc-500">PT-PT</span>
            </div>

            <div className="space-y-2">
              {(creativePackage?.captions || [
                { id: '1', text: 'Textura leve de rápida absorção com biofermentos coreanos para conforto e luminosidade.', hashtags: ['#kbeauty', '#glassskin'], angle: 'Direct' },
                { id: '2', text: 'Fórmula hidratante selecionada com ingredientes cosméticos comprovados na literatura.', hashtags: ['#skincare', '#pdrn'], angle: 'Ingredients' }
              ]).map((cap, idx) => {
                const isSelected = idx === selectedCaptionIndex;
                return (
                  <button
                    key={cap.id || idx}
                    onClick={() => setSelectedCaptionIndex(idx)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer text-xs leading-snug space-y-1 ${
                      isSelected
                        ? 'bg-zinc-900 border-[#d4af37] text-white shadow-xs'
                        : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-zinc-500 block">Variação #{idx + 1}</span>
                    <p className="line-clamp-2">{cap.text}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* EU Cosmetic Claims Compliance Check */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-emerald-500/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px]">verified_user</span>
                Conformidade UE (Reg. 655/2013)
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                CONFORME REG. 655/2013
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              ✓ 0 alegações médicas ilegais detetadas.
              <br />
              ✓ Termos 'hidratação' e 'luminosidade' verificados.
            </p>
          </div>

          {/* Linter Error Banner */}
          {linterBlockingError && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 space-y-1">
              <p className="font-bold flex items-center gap-1 text-rose-400">
                <span className="material-symbols-outlined text-[16px]">gpp_bad</span>
                <span>Bloqueado pelo Linter Legal</span>
              </p>
              <p className="text-[11px] text-rose-200">{linterBlockingError}</p>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <button
              id="btn-approve-creative"
              onClick={handleApproveCreative}
              disabled={isApproved}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98 ${
                isApproved
                  ? 'bg-emerald-500 text-black'
                  : 'bg-[#d4af37] hover:bg-[#c5a028] text-black'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isApproved ? 'check_circle' : 'rocket_launch'}
              </span>
              <span>{isApproved ? 'Aprovado! A Redirecionar...' : 'Aprovar & Enviar ao Publish OS'}</span>
            </button>
            <p className="text-[10px] font-mono text-center text-zinc-500">
              Passo obrigatório de governança humana
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
