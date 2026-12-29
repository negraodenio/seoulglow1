import React, { useState } from 'react';
import { OpportunityScoreRecord, AIInfluencerPersona, CreativeConceptAngle, InfluenceCampaign } from '../../types';
import { OPPORTUNITY_RECORDS, AI_PERSONAS, CREATIVE_CONCEPTS_SAMPLE } from '../../data/influenceData';
import { influenceRepository } from '../../services/influenceRepository';
import { useLanguage } from '../../context/LanguageContext';

interface CampaignStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOpportunityId?: string;
  onCampaignCreated: (campaign: InfluenceCampaign) => void;
}

export const CampaignStudioModal: React.FC<CampaignStudioModalProps> = ({
  isOpen,
  onClose,
  initialOpportunityId,
  onCampaignCreated,
}) => {
  const { language } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [selectedOppId, setSelectedOppId] = useState<string>(
    initialOpportunityId || OPPORTUNITY_RECORDS[0].id
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(AI_PERSONAS[2].id); // Sofia default
  const [selectedAngle, setSelectedAngle] = useState<CreativeConceptAngle>('UGC');
  const [selectedChannels, setSelectedChannels] = useState<('instagram' | 'tiktok' | 'youtube' | 'pinterest' | 'facebook')[]>([
    'tiktok',
    'instagram',
  ]);
  const [campaignTitle, setCampaignTitle] = useState('');
  const [customHook, setCustomHook] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentOpp =
    OPPORTUNITY_RECORDS.find((o) => o.id === selectedOppId) || OPPORTUNITY_RECORDS[0];
  const currentPersona =
    AI_PERSONAS.find((p) => p.id === selectedPersonaId) || AI_PERSONAS[2];
  const sampleConcepts =
    CREATIVE_CONCEPTS_SAMPLE[currentOpp.id] || CREATIVE_CONCEPTS_SAMPLE['opp-pdrn-01'];
  const activeConcept =
    sampleConcepts.find((c) => c.angle === selectedAngle) || sampleConcepts[0];

  const handleLaunchCampaign = async () => {
    setIsSubmitting(true);
    const newCamp: InfluenceCampaign = {
      id: `camp-${Date.now()}`,
      title: campaignTitle || `Campanha ${currentOpp.trendName} — ${currentPersona.name}`,
      productId: currentOpp.productId || 'prod-pdrn-01',
      productName: currentOpp.productName,
      trendId: currentOpp.trendId || 'trend-pdrn',
      trendName: currentOpp.trendName,
      personaId: currentPersona.id,
      personaName: currentPersona.name,
      creativeConceptAngle: selectedAngle,
      hook: customHook || activeConcept.hook,
      script: activeConcept.script,
      mediaType: 'VIDEO',
      targetChannels: selectedChannels,
      status: 'SCHEDULED',
      estimatedPotentialEur: currentOpp.estimatedPotentialEur || 1850,
      actualRevenueEur: 0,
      humanApprovalRequired: true,
      approvedBy: 'Operador Principal',
      approvedAt: new Date().toISOString(),
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date().toISOString(),
      dataMode: 'VERIFIED',
    };

    await influenceRepository.saveCampaign(newCamp);
    setIsSubmitting(false);
    onCampaignCreated(newCamp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-['Geist']">
      <div className="relative w-full max-w-3xl bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header with 4-Step Flight Deck Tracker */}
        <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#d4af37]">
              4-Step Campaign Flight Deck
            </span>
            <h2 className="font-['Playfair_Display'] text-xl font-bold text-white">
              {language === 'pt' ? 'Estúdio de Lançamento de Campanha' : 'Campaign Launch Studio'}
            </h2>
          </div>

          {/* 4 Step Pills */}
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            {[
              { num: 1, label: '01 PRODUCT' },
              { num: 2, label: '02 CREATIVE' },
              { num: 3, label: '03 AUDIENCE' },
              { num: 4, label: '04 SIGN-OFF' },
            ].map((s) => (
              <span
                key={s.num}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  step === s.num
                    ? 'bg-[#d4af37] text-black font-bold'
                    : step > s.num
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-900 text-zinc-500'
                }`}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex-1 space-y-6">
          {/* STEP 1: PRODUCT & ECONOMICS */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                  {language === 'pt' ? 'Selecione a Oportunidade Comercial' : 'Select Commercial Opportunity'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === 'pt' ? 'Escolha o produto com maior potencial e margem líquida para impulsionar.' : 'Choose the product with the highest potential and margin.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {OPPORTUNITY_RECORDS.map((opp) => {
                  const isSelected = opp.id === selectedOppId;
                  return (
                    <div
                      key={opp.id}
                      onClick={() => setSelectedOppId(opp.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                        isSelected
                          ? 'bg-zinc-900 border-[#d4af37] shadow-md'
                          : 'bg-zinc-900/40 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-zinc-500 uppercase">{opp.brand}</span>
                          <span className="text-emerald-400 font-bold">Score {opp.opportunityScore}</span>
                        </div>
                        <h4 className="font-['Playfair_Display'] text-sm font-bold text-white mt-1 line-clamp-1">
                          {opp.productName}
                        </h4>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-zinc-400">Margem:</span>
                        <strong className="text-white">{opp.decision.marginPercent}%</strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Economic Summary Banner */}
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 flex items-center justify-between font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#d4af37]">payments</span>
                  <span className="text-zinc-300">PVP: 32,50 € | Custo Tradegate: 8,90 €</span>
                </div>
                <span className="text-emerald-400 font-bold">Margem Líquida: 68.3%</span>
              </div>
            </div>
          )}

          {/* STEP 2: CREATIVE & PERSONA */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                  {language === 'pt' ? 'Persona IA & Direção Criativa' : 'AI Persona & Creative Angle'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === 'pt' ? 'Emparelhe a melhor criadora sintética com o formato de vídeo ideal.' : 'Pair the synthetic creator with the ideal short-form format.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Persona Choices */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 block">Persona</span>
                  {AI_PERSONAS.map((p) => {
                    const isSelected = p.id === selectedPersonaId;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPersonaId(p.id)}
                        className={`p-3 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 border-[#d4af37]'
                            : 'bg-zinc-900/40 border-white/5 hover:border-white/15'
                        }`}
                      >
                        <img
                          src={p.avatarUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <div className="flex-1 truncate">
                          <p className="text-xs font-bold text-white truncate">{p.name}</p>
                          <p className="text-[10px] text-zinc-400 truncate">{p.moniker}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Creative Angle & Hook */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 block">Ângulo Criativo</span>
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    {(['UGC', 'CLINICAL', 'ROUTINE', 'TREND'] as CreativeConceptAngle[]).map((angle) => (
                      <button
                        key={angle}
                        onClick={() => setSelectedAngle(angle)}
                        className={`py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                          selectedAngle === angle
                            ? 'bg-[#d4af37] text-black'
                            : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                        }`}
                      >
                        {angle}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1 pt-2">
                    <span className="text-[10px] font-mono text-zinc-400 block">Gancho dos Primeiros 3s</span>
                    <input
                      type="text"
                      value={customHook || activeConcept.hook}
                      onChange={(e) => setCustomHook(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: AUDIENCE & CHANNELS */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                  {language === 'pt' ? 'Canais & Distribuição' : 'Channels & Distribution'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === 'pt' ? 'Defina os canais de publicação social e o orçamento de arranque.' : 'Select social channels and test budget allocation.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'tiktok' as const, label: 'TikTok' },
                  { id: 'instagram' as const, label: 'Instagram Reels' },
                  { id: 'youtube' as const, label: 'YouTube Shorts' },
                  { id: 'facebook' as const, label: 'Facebook / Meta' }
                ].map((ch) => {
                  const isChecked = selectedChannels.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        setSelectedChannels((prev) =>
                          isChecked ? prev.filter((c) => c !== ch.id) : [...prev, ch.id]
                        );
                      }}
                      className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-zinc-900 border-[#d4af37] text-white'
                          : 'bg-zinc-900/40 border-white/5 text-zinc-500 hover:border-white/15'
                      }`}
                    >
                      <span className="text-xs font-bold font-mono">{ch.label}</span>
                      <span className="material-symbols-outlined text-[18px] text-[#d4af37]">
                        {isChecked ? 'check_box' : 'check_box_outline_blank'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-2">
                <span className="text-[10px] font-mono uppercase text-zinc-400 block">Público-Alvo Geográfico</span>
                <p className="text-xs text-zinc-300">
                  Portugal (Lisboa, Porto, Coimbra, Braga) & Espanha (Madrid, Barcelona, Valência).
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: SIGN-OFF & LAUNCH REVIEW */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-['Playfair_Display'] text-base font-bold text-white">
                  {language === 'pt' ? 'Revisão Executiva & Autorização' : 'Executive Review & Sign-Off'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === 'pt' ? 'Confirme o plano de lançamento para aprovar o agendamento no Publish OS.' : 'Confirm campaign parameters to release to Publish OS.'}
                </p>
              </div>

              {/* Summary Flight Board */}
              <div className="p-5 rounded-2xl bg-zinc-900/90 border border-[#d4af37]/30 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-zinc-400 uppercase">PRODUTO</span>
                  <strong className="text-white font-bold">{currentOpp.productName}</strong>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-zinc-400 uppercase">PERSONA IA</span>
                  <strong className="text-[#d4af37] font-bold">{currentPersona.name} ({currentPersona.moniker})</strong>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-zinc-400 uppercase">CANAIS</span>
                  <strong className="text-white">{selectedChannels.join(', ')}</strong>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-zinc-400 uppercase">CONFORMIDADE UE</span>
                  <strong className="text-emerald-400 font-bold">100% REG. 655/2013</strong>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-zinc-400 uppercase">MARGEM LÍQUIDA PROJETADA</span>
                  <strong className="text-emerald-400 text-sm font-bold">+{currentOpp.decision.marginPercent}%</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Controls */}
        <div className="p-6 border-t border-white/10 flex items-center justify-between bg-zinc-950">
          <button
            onClick={() => {
              if (step > 1) setStep((prev) => (prev - 1) as any);
              else onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            {step === 1 ? 'Cancelar' : '← Voltar'}
          </button>

          {step < 4 ? (
            <button
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="px-6 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold font-mono transition-all cursor-pointer shadow-md flex items-center gap-1.5"
            >
              <span>Avançar</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          ) : (
            <button
              id="btn-signoff-launch-campaign"
              onClick={handleLaunchCampaign}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg flex items-center gap-1.5 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>{isSubmitting ? 'A Autorizar...' : 'Autorizar & Lançar Campanha'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
