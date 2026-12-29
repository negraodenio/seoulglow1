import React, { useState } from 'react';
import { generateSocialMediaContent, SocialMediaContentResult } from '../services/geminiService';
import { PRODUCTS } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';

interface SocialMediaGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: string;
}

export const SocialMediaGeneratorModal: React.FC<SocialMediaGeneratorModalProps> = ({
  isOpen,
  onClose,
  initialProduct,
}) => {
  const { language } = useLanguage();
  const isPt = language === 'pt';

  const [selectedProduct, setSelectedProduct] = useState(initialProduct || PRODUCTS[0].name);
  const [selectedAngle, setSelectedAngle] = useState<'Glass Skin Secret' | 'Ingredient Deep Dive' | 'Korean Clinic Hack' | 'Transformation Routine'>('Korean Clinic Hack');
  const [isLoading, setIsLoading] = useState(false);
  const [contentResult, setContentResult] = useState<SocialMediaContentResult | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'reels' | 'carousel' | 'caption'>('reels');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const targetProd = PRODUCTS.find((p) => p.name === selectedProduct);
      const res = await generateSocialMediaContent({
        productName: selectedProduct,
        category: targetProd?.category || 'Serum',
        keyIngredient: targetProd?.keyIngredients?.[0] || 'PDRN + Galactomyces',
        angle: selectedAngle,
        language: isPt ? 'pt' : 'en',
      });
      setContentResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 md:p-8 shadow-2xl border border-white/10 relative animate-scaleIn text-zinc-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold text-[#d4af37] tracking-widest uppercase bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
              {isPt ? 'ESTÚDIO CRIATIVO & MARKETING K-BEAUTY' : 'K-BEAUTY SOCIAL & VIRAL CONTENT STUDIO'}
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[26px] font-semibold text-white">
            {isPt ? 'Gerador de Mídia & Roteiros para Redes Sociais' : 'Viral Social Media & Ad Creative Studio'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {isPt
              ? 'Gere roteiros virais para TikTok / Reels, carrosséis educativos de Glass Skin e legendas com ganchos de alta conversão para o público europeu.'
              : 'Generate high-converting TikTok/Reels video scripts, educational Glass Skin carousels, and European market ad copy.'}
          </p>
        </div>

        {/* Generator Controls */}
        <div className="bg-zinc-800/60 p-4 rounded-xl border border-white/10 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5">
                {isPt ? '1. Escolha o Produto / Ativo' : '1. Select Product / Bio-Active'}
              </label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.name} className="bg-zinc-900 text-white">
                    {p.name} ({p.brand}) — Margem: {p.margin}%
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5">
                {isPt ? '2. Ângulo de Comunicação' : '2. Creative Marketing Angle'}
              </label>
              <select
                value={selectedAngle}
                onChange={(e) => setSelectedAngle(e.target.value as any)}
                className="w-full p-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
              >
                <option value="Korean Clinic Hack">
                  {isPt ? 'Segredo das Clínicas de Seul (Gangnam)' : 'Seoul Clinic Gangnam Secret'}
                </option>
                <option value="Glass Skin Secret">
                  {isPt ? 'Pele de Vidro sem 10 Passos (Minimalista)' : '3-Step Glass Skin Formula'}
                </option>
                <option value="Ingredient Deep Dive">
                  {isPt ? 'Análise Científica do Ingrediente Ativo' : 'Bio-Active Scientific Deep Dive'}
                </option>
                <option value="Transformation Routine">
                  {isPt ? 'Transformação da Barreira em 72 Horas' : '72h Skin Barrier Transformation'}
                </option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full py-3 bg-[#d4af37] hover:bg-[#c5a028] text-black font-['Geist'] text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>{isPt ? 'Gerando Conteúdo Estratégico...' : 'Synthesizing Creative Strategy...'}</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                <span>{isPt ? 'Gerar Roteiros & Criativos com IA' : 'Generate Viral Scripts & Ad Copies'}</span>
              </>
            )}
          </button>
        </div>

        {/* Content Display */}
        {contentResult && (
          <div className="space-y-4">
            {/* Sub-Tabs */}
            <div className="flex border-b border-white/10 gap-2">
              <button
                onClick={() => setActiveSubTab('reels')}
                className={`pb-2.5 px-3 text-xs font-semibold font-mono uppercase transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'reels'
                    ? 'border-[#d4af37] text-[#d4af37]'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">videocam</span>
                {isPt ? 'Roteiro Reels / TikTok' : 'TikTok / Reels Script'}
              </button>

              <button
                onClick={() => setActiveSubTab('carousel')}
                className={`pb-2.5 px-3 text-xs font-semibold font-mono uppercase transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'carousel'
                    ? 'border-[#d4af37] text-[#d4af37]'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">view_carousel</span>
                {isPt ? 'Carrossel Instagram (5 Slides)' : 'Carousel Slides'}
              </button>

              <button
                onClick={() => setActiveSubTab('caption')}
                className={`pb-2.5 px-3 text-xs font-semibold font-mono uppercase transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'caption'
                    ? 'border-[#d4af37] text-[#d4af37]'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">description</span>
                {isPt ? 'Legenda & Anúncio de Venda' : 'Captions & Ad Copy'}
              </button>
            </div>

            {/* Sub-Tab 1: Reels Script */}
            {activeSubTab === 'reels' && (
              <div className="bg-zinc-800/60 p-5 rounded-2xl border border-white/10 space-y-4 text-xs">
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <div>
                    <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold">
                      {isPt ? 'GANCHO DE RETENÇÃO (PRIMEIROS 3 SEGUNDOS)' : '3-SECOND RETENTION HOOK'}
                    </span>
                    <h4 className="font-semibold text-white text-sm mt-0.5">"{contentResult.hook}"</h4>
                  </div>
                  <button
                    onClick={() =>
                      handleCopy(
                        `HOOK: ${contentResult.hook}\n\nVOICEOVER: ${contentResult.reelsScript.voiceover}\n\nON SCREEN: ${contentResult.reelsScript.onScreenText}\n\nCTA: ${contentResult.reelsScript.callToAction}`,
                        'reels'
                      )
                    }
                    className="px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg text-xs flex items-center gap-1 cursor-pointer font-mono"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {copiedKey === 'reels' ? 'check' : 'content_copy'}
                    </span>
                    {copiedKey === 'reels' ? (isPt ? 'Copiado!' : 'Copied!') : (isPt ? 'Copiar Roteiro' : 'Copy Script')}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="p-3 bg-zinc-900 rounded-xl border border-white/5">
                      <strong className="text-[#d4af37] block font-mono uppercase text-[10px] mb-1">
                        🎬 {isPt ? 'Direção Visual do Vídeo:' : 'Visual Direction:'}
                      </strong>
                      <p className="text-zinc-300">{contentResult.reelsScript.hookVisual}</p>
                    </div>

                    <div className="p-3 bg-zinc-900 rounded-xl border border-white/5">
                      <strong className="text-emerald-400 block font-mono uppercase text-[10px] mb-1">
                        💬 {isPt ? 'Texto na Tela (Legenda Rápida):' : 'On-Screen Overlay:'}
                      </strong>
                      <p className="text-zinc-200 font-semibold">{contentResult.reelsScript.onScreenText}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-zinc-900 rounded-xl border border-white/5">
                      <strong className="text-[#d4af37] block font-mono uppercase text-[10px] mb-1">
                        🎙️ {isPt ? 'Áudio / Locução (Voz Suave & Confiante):' : 'Voiceover Script:'}
                      </strong>
                      <p className="text-zinc-200 leading-relaxed">{contentResult.reelsScript.voiceover}</p>
                    </div>

                    <div className="p-3 bg-zinc-900 rounded-xl border border-[#d4af37]/30">
                      <strong className="text-[#d4af37] block font-mono uppercase text-[10px] mb-1">
                        ⚡ {isPt ? 'Chamada para Ação (CTA):' : 'Call To Action:'}
                      </strong>
                      <p className="text-white font-medium">{contentResult.reelsScript.callToAction}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Tab 2: Carousel Slides */}
            {activeSubTab === 'carousel' && (
              <div className="space-y-3 text-xs">
                <div className="flex justify-end mb-2">
                  <button
                    onClick={() =>
                      handleCopy(
                        contentResult.carouselSlides
                          .map((s) => `SLIDE ${s.slideNumber}: ${s.title}\n${s.content}\n[Direção Visual: ${s.visualDirection}]`)
                          .join('\n\n---\n\n'),
                        'carousel'
                      )
                    }
                    className="px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg text-xs flex items-center gap-1 cursor-pointer font-mono"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {copiedKey === 'carousel' ? 'check' : 'content_copy'}
                    </span>
                    {copiedKey === 'carousel' ? (isPt ? 'Copiado!' : 'Copied!') : (isPt ? 'Copiar Todos os 5 Slides' : 'Copy All Slides')}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {contentResult.carouselSlides.map((slide) => (
                    <div
                      key={slide.slideNumber}
                      className="p-4 bg-zinc-800/80 rounded-xl border border-white/10 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
                            SLIDE {slide.slideNumber}
                          </span>
                        </div>
                        <h5 className="font-semibold text-white text-sm mb-2">{slide.title}</h5>
                        <p className="text-zinc-300 text-[11px] whitespace-pre-line leading-relaxed mb-3">
                          {slide.content}
                        </p>
                      </div>

                      <div className="p-2 bg-zinc-900/90 rounded-lg text-[10px] text-zinc-400 border border-white/5">
                        <strong className="text-zinc-300 block mb-0.5">📸 {isPt ? 'Arte / Visual:' : 'Visual Art:'}</strong>
                        {slide.visualDirection}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Tab 3: Caption & Ad Copy */}
            {activeSubTab === 'caption' && (
              <div className="bg-zinc-800/60 p-5 rounded-2xl border border-white/10 space-y-4 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold">
                    {isPt ? 'LEGENDA DE ALTA CONVERSÃO (INSTAGRAM / TIKTOK / META ADS)' : 'HIGH-CONVERTING AD CAPTION'}
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(`${contentResult.caption}\n\n${contentResult.hashtags.join(' ')}`, 'caption')
                    }
                    className="px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg text-xs flex items-center gap-1 cursor-pointer font-mono"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {copiedKey === 'caption' ? 'check' : 'content_copy'}
                    </span>
                    {copiedKey === 'caption' ? (isPt ? 'Copiado!' : 'Copied!') : (isPt ? 'Copiar Legenda Completa' : 'Copy Caption')}
                  </button>
                </div>

                <div className="p-4 bg-zinc-900 rounded-xl border border-white/5 text-zinc-200 whitespace-pre-line leading-relaxed font-sans text-xs">
                  {contentResult.caption}
                </div>

                <div>
                  <strong className="text-zinc-400 font-mono text-[10px] uppercase block mb-1.5">
                    {isPt ? 'Hashtags Estratégicas de K-Beauty na Europa:' : 'Curated Hashtags:'}
                  </strong>
                  <div className="flex flex-wrap gap-1.5">
                    {contentResult.hashtags.map((tag, i) => (
                      <span key={i} className="px-2.5 py-1 bg-[#d4af37]/10 text-[#d4af37] rounded-lg text-xs font-mono">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
