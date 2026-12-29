import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  SEO_PILLAR_GUIDES,
  SEO_ROUTINE_GUIDES,
  SEO_INGREDIENT_GUIDES,
  SEO_FAQS,
  getSeoProductById,
} from '../data/seoKnowledgeGraph';
import {
  resolveLpAssetByFilename,
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';
import { pushPublicSeoPath } from '../utils/seoClientManager';
import { SeoEditorialViewTarget } from './SeoEditorialPage';

export type SeoHubTab = 'guides' | 'routines' | 'ingredients' | 'faq';

interface OrganicSeoHubSectionProps {
  products: Product[];
  initialTab?: SeoHubTab;
  initialGuideSlug?: string;
  initialRoutineSlug?: string;
  initialIngredientSlug?: string;
  onAddToCart: (product: Product) => void;
  onAddRoutineBundle: (routineProducts: Product[], routineTitle: string) => void;
  onInspectProduct: (product: Product) => void;
  onOpenEditorialPage?: (target: SeoEditorialViewTarget) => void;
  onOpenSkinAnalysis: () => void;
}

export const OrganicSeoHubSection: React.FC<OrganicSeoHubSectionProps> = ({
  products,
  initialTab = 'guides',
  initialGuideSlug,
  initialRoutineSlug,
  initialIngredientSlug,
  onAddToCart,
  onAddRoutineBundle,
  onInspectProduct,
  onOpenEditorialPage,
  onOpenSkinAnalysis,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  const [activeTab, setActiveTab] = useState<SeoHubTab>(initialTab);
  const [selectedGuideSlug, setSelectedGuideSlug] = useState<string>(
    initialGuideSlug || SEO_PILLAR_GUIDES[0].slug
  );
  const [selectedRoutineSlug, setSelectedRoutineSlug] = useState<string>(
    initialRoutineSlug || SEO_ROUTINE_GUIDES[0].slug
  );
  const [selectedIngredientSlug, setSelectedIngredientSlug] = useState<string>(
    initialIngredientSlug || SEO_INGREDIENT_GUIDES[0].slug
  );
  const [openFaqId, setOpenFaqId] = useState<string>(SEO_FAQS[0].id);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialGuideSlug) {
      setSelectedGuideSlug(initialGuideSlug);
      setActiveTab('guides');
    }
  }, [initialGuideSlug]);

  useEffect(() => {
    if (initialRoutineSlug) {
      setSelectedRoutineSlug(initialRoutineSlug);
      setActiveTab('routines');
    }
  }, [initialRoutineSlug]);

  useEffect(() => {
    if (initialIngredientSlug) {
      setSelectedIngredientSlug(initialIngredientSlug);
      setActiveTab('ingredients');
    }
  }, [initialIngredientSlug]);

  const activeGuide =
    SEO_PILLAR_GUIDES.find((g) => g.slug === selectedGuideSlug) || SEO_PILLAR_GUIDES[0];

  const activeRoutine =
    SEO_ROUTINE_GUIDES.find((r) => r.slug === selectedRoutineSlug) || SEO_ROUTINE_GUIDES[0];

  const activeIngredient =
    SEO_INGREDIENT_GUIDES.find((i) => i.slug === selectedIngredientSlug) ||
    SEO_INGREDIENT_GUIDES[0];

  const resolveCatalogProduct = (productId: string): Product | undefined =>
    products.find((p) => p.id === productId);

  const handleSelectGuide = (slug: string) => {
    setSelectedGuideSlug(slug);
  };

  const handleSelectRoutine = (slug: string) => {
    setSelectedRoutineSlug(slug);
  };

  const handleSelectIngredient = (slug: string) => {
    setSelectedIngredientSlug(slug);
  };

  const handleSwitchTab = (tab: SeoHubTab) => {
    setActiveTab(tab);
  };

  const handleOpenFullEditorial = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: SeoEditorialViewTarget,
    href: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    pushPublicSeoPath(href);
    if (onOpenEditorialPage) {
      onOpenEditorialPage(target);
    }
  };

  const handleCopyDeepLink = async (relativePath: string, key: string) => {
    if (typeof window === 'undefined') return;
    const fullUrl = `${window.location.origin}${relativePath}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedSlug(key);
      setTimeout(() => setCopiedSlug(null), 2400);
    } catch {
      pushPublicSeoPath(relativePath);
    }
  };

  const routineBundleProducts = activeRoutine.productIds
    .map((id) => resolveCatalogProduct(id))
    .filter((p): p is Product => Boolean(p));

  const routineSubtotal = routineBundleProducts.reduce((sum, item) => sum + item.price, 0);

  const handleProductAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    prod: Product
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onInspectProduct(prod);
  };

  return (
    <section
      id="enciclopedia-kbeauty"
      aria-labelledby="seo-hub-heading"
      className="border-t border-[#EAE3D5]/10 bg-[#0E0D0B] scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 lg:py-24">
        {/* Section Editorial Header & Clean Underline Tab Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-10 border-b border-[#EAE3D5]/10">
          <div>
            <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.2em] text-[#C9A96E] mb-2">
              {isPt
                ? 'BIBLIOTECA DE FORMULAÇÃO · PORTUGAL & UE'
                : 'FORMULATION LEXICON · PORTUGAL & EU'}
            </span>
            <h2
              id="seo-hub-heading"
              className="font-['Playfair_Display'] text-[28px] sm:text-[34px] font-medium text-[#F5F1EA] tracking-[-0.015em] [text-wrap:balance]"
            >
              {isPt
                ? 'Guias de Rotina por Tipo de Pele, Glossário INCI & Dúvidas Frequentes'
                : 'Skin-Type Routine Guides, INCI Active Lexicon & Store FAQ'}
            </h2>
            <p className="text-sm text-[#A8A196] mt-1.5 max-w-[65ch] leading-[1.65]">
              {isPt
                ? 'Explore protocolos cosméticos adaptados ao clima português, consulte a função de cada ingrediente coreano (INCI) e esclareça dúvidas sobre envios e conformidade europeia.'
                : 'Explore cosmetic routines tailored to Iberian climates, verify Korean INCI ingredients, and review European shipping and compliance details.'}
            </p>
          </div>

          {/* Architectural Underline Tabs (Zero Pills) */}
          <div
            role="tablist"
            aria-label={isPt ? 'Secções do guia K-Beauty' : 'K-Beauty guide sections'}
            className="flex items-center gap-6 sm:gap-8 overflow-x-auto pb-1 scrollbar-none shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'guides'}
              onClick={() => handleSwitchTab('guides')}
              className={`relative pb-2.5 text-xs sm:text-[13px] tracking-[0.02em] whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'guides'
                  ? 'text-[#F5F1EA] font-semibold'
                  : 'text-[#9E968B] hover:text-[#EAE3D5]'
              }`}
            >
              {isPt ? '01. Guias Práticos PT/UE' : '01. Practical Guides'}
              {activeTab === 'guides' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C9A96E]" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'routines'}
              onClick={() => handleSwitchTab('routines')}
              className={`relative pb-2.5 text-xs sm:text-[13px] tracking-[0.02em] whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'routines'
                  ? 'text-[#F5F1EA] font-semibold'
                  : 'text-[#9E968B] hover:text-[#EAE3D5]'
              }`}
            >
              {isPt ? '02. Rotinas por Perfil' : '02. Skin-Type Routines'}
              {activeTab === 'routines' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C9A96E]" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ingredients'}
              onClick={() => handleSwitchTab('ingredients')}
              className={`relative pb-2.5 text-xs sm:text-[13px] tracking-[0.02em] whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'ingredients'
                  ? 'text-[#F5F1EA] font-semibold'
                  : 'text-[#9E968B] hover:text-[#EAE3D5]'
              }`}
            >
              {isPt ? '03. Glossário INCI Coreano' : '03. Korean INCI Glossary'}
              {activeTab === 'ingredients' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C9A96E]" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'faq'}
              onClick={() => handleSwitchTab('faq')}
              className={`relative pb-2.5 text-xs sm:text-[13px] tracking-[0.02em] whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'faq'
                  ? 'text-[#F5F1EA] font-semibold'
                  : 'text-[#9E968B] hover:text-[#EAE3D5]'
              }`}
            >
              {isPt ? '04. Perguntas Frequentes' : '04. Store FAQ'}
              {activeTab === 'faq' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C9A96E]" />
              )}
            </button>
          </div>
        </div>

        {/* ===================================================================
            TAB 0: NICHE PRACTICAL GUIDES (/guias/:slug — AI-Citable Direct Answers)
        =================================================================== */}
        {activeTab === 'guides' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <nav
              aria-label={isPt ? 'Guias práticos K-Beauty em Portugal' : 'K-Beauty practical guides'}
              className="lg:col-span-4 divide-y divide-[#EAE3D5]/10 border-y border-[#EAE3D5]/10"
            >
              {SEO_PILLAR_GUIDES.map((guide, idx) => {
                const isSelected = guide.slug === activeGuide.slug;
                return (
                  <button
                    key={guide.slug}
                    type="button"
                    onClick={() => handleSelectGuide(guide.slug)}
                    className={`w-full text-left py-4 px-3 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-[#151310]' : 'hover:bg-[#13110F]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">
                        {`0${idx + 1}`} · {isPt ? guide.categoryTagPt : guide.categoryTagEn}
                      </span>
                      <span
                        className={`block font-['Playfair_Display'] text-[17px] leading-snug ${
                          isSelected ? 'text-[#F5F1EA] font-medium' : 'text-[#B8B0A4]'
                        }`}
                      >
                        {isPt ? guide.directQuestionPt : guide.directQuestionEn}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] mt-1 shrink-0 transition-transform ${
                        isSelected ? 'text-[#C9A96E] translate-x-0.5' : 'text-[#6E675E]'
                      }`}
                    >
                      arrow_forward
                    </span>
                  </button>
                );
              })}
            </nav>

            <article className="lg:col-span-8 bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm p-6 sm:p-8 lg:p-10 space-y-7">
              <header className="space-y-3 pb-6 border-b border-[#EAE3D5]/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#C9A96E]">
                  <span>
                    {isPt ? activeGuide.categoryTagPt : activeGuide.categoryTagEn} ·{' '}
                    {activeGuide.readingTimeMinutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyDeepLink(`/guias/${activeGuide.slug}`, activeGuide.slug)
                    }
                    className="inline-flex items-center gap-1.5 text-[#A8A196] hover:text-[#F5F1EA] transition-colors cursor-pointer normal-case tracking-normal"
                  >
                    <span className="material-symbols-outlined text-[15px]">link</span>
                    <span>
                      {copiedSlug === activeGuide.slug
                        ? isPt
                          ? 'Link copiado'
                          : 'Link copied'
                        : `/guias/${activeGuide.slug}`}
                    </span>
                  </button>
                </div>

                <h3 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA] leading-tight [text-wrap:balance]">
                  {isPt ? activeGuide.h1Pt : activeGuide.h1En}
                </h3>
              </header>

              {/* Direct Answer Preview + Studio Visual */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-2.5 p-5 bg-[#171512] border border-[#C9A96E]/30 rounded-sm">
                  <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">
                    {isPt ? activeGuide.directQuestionPt : activeGuide.directQuestionEn}
                  </span>
                  <p className="text-[14.5px] text-[#EAE3D5] leading-[1.7]">
                    {isPt ? activeGuide.directAnswerPt : activeGuide.directAnswerEn}
                  </p>
                </div>

                <div className="md:col-span-5 overflow-hidden rounded-sm border border-[#EAE3D5]/10 bg-[#191714] aspect-[4/3]">
                  <img
                    src={resolveLpAssetByFilename(activeGuide.studioAssetFilename)}
                    alt={isPt ? activeGuide.imageAltPt : activeGuide.imageAltEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Numbered Steps Preview */}
              <div className="space-y-3">
                <h4 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#9E968B]">
                  {isPt ? activeGuide.numberedStepsTitlePt : activeGuide.numberedStepsTitleEn}
                </h4>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  {activeGuide.numberedSteps.map((st, sIdx) => (
                    <li
                      key={sIdx}
                      className="p-3.5 bg-[#171512] border border-[#EAE3D5]/8 rounded-sm space-y-1"
                    >
                      <span className="font-['JetBrains_Mono'] text-[10px] text-[#C9A96E] block">
                        {`0${sIdx + 1}.`} {isPt ? st.titlePt : st.titleEn}
                      </span>
                      <p className="text-[#B8B0A4] leading-relaxed">
                        {isPt ? st.detailPt : st.detailEn}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-5 border-t border-[#EAE3D5]/10 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`/guias/${activeGuide.slug}`}
                  onClick={(e) =>
                    handleOpenFullEditorial(
                      e,
                      { kind: 'guide', slug: activeGuide.slug },
                      `/guias/${activeGuide.slug}`
                    )
                  }
                  className="px-5 py-3 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors inline-flex items-center gap-2"
                >
                  <span>
                    {isPt
                      ? 'Ler Guia Completo, Fontes UE & FAQs'
                      : 'Read Full Guide, EU Citations & FAQs'}
                  </span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </a>

                <button
                  type="button"
                  onClick={onOpenSkinAnalysis}
                  className="text-xs font-medium text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {isPt ? 'Fazer Análise Facial Cosmética Gratuita' : 'Try Free AI Skin Analysis'}
                </button>
              </div>
            </article>
          </div>
        )}

        {/* ===================================================================
            TAB 1: PROGRAMMATIC ROUTINE GUIDES (/rotina/:slug)
        =================================================================== */}
        {activeTab === 'routines' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Index Column */}
            <nav
              aria-label={isPt ? 'Perfis de rotina K-Beauty' : 'K-Beauty routine profiles'}
              className="lg:col-span-4 divide-y divide-[#EAE3D5]/10 border-y border-[#EAE3D5]/10"
            >
              {SEO_ROUTINE_GUIDES.map((routine, idx) => {
                const isSelected = routine.slug === activeRoutine.slug;
                return (
                  <button
                    key={routine.slug}
                    type="button"
                    onClick={() => handleSelectRoutine(routine.slug)}
                    className={`w-full text-left py-4 px-3 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-[#151310]' : 'hover:bg-[#13110F]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">
                        {`0${idx + 1}`} · {isPt ? routine.skinProfilePt : routine.skinProfileEn}
                      </span>
                      <span
                        className={`block font-['Playfair_Display'] text-[18px] leading-snug ${
                          isSelected ? 'text-[#F5F1EA] font-medium' : 'text-[#B8B0A4]'
                        }`}
                      >
                        {isPt ? routine.titlePt : routine.titleEn}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] mt-1 shrink-0 transition-transform ${
                        isSelected ? 'text-[#C9A96E] translate-x-0.5' : 'text-[#6E675E]'
                      }`}
                    >
                      arrow_forward
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Right Editorial Blueprint */}
            <article className="lg:col-span-8 bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm p-6 sm:p-8 lg:p-10 space-y-8">
              <header className="space-y-3 pb-6 border-b border-[#EAE3D5]/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#C9A96E]">
                  <span>{isPt ? activeRoutine.skinProfilePt : activeRoutine.skinProfileEn}</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyDeepLink(`/rotina/${activeRoutine.slug}`, activeRoutine.slug)
                    }
                    className="inline-flex items-center gap-1.5 text-[#A8A196] hover:text-[#F5F1EA] transition-colors cursor-pointer normal-case tracking-normal"
                  >
                    <span className="material-symbols-outlined text-[15px]">link</span>
                    <span>
                      {copiedSlug === activeRoutine.slug
                        ? isPt
                          ? 'Link copiado'
                          : 'Link copied'
                        : `/rotina/${activeRoutine.slug}`}
                    </span>
                  </button>
                </div>

                <h3 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA] leading-tight">
                  {isPt ? activeRoutine.titlePt : activeRoutine.titleEn}
                </h3>

                <p className="text-[14.5px] text-[#D6CFC4] leading-[1.7] max-w-[68ch]">
                  {isPt ? activeRoutine.summaryPt : activeRoutine.summaryEn}
                </p>

                <p className="text-xs text-[#9E968B] pt-1">
                  {isPt ? activeRoutine.climateNotePt : activeRoutine.climateNoteEn}
                </p>
              </header>

              {/* Morning & Evening Split Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Morning Routine */}
                <div className="space-y-4">
                  <h4 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#C9A96E] pb-2 border-b border-[#EAE3D5]/10">
                    {isPt ? 'Sequência da Manhã (AM)' : 'Morning Sequence (AM)'}
                  </h4>
                  <div className="space-y-4">
                    {activeRoutine.morningSteps.map((step) => {
                      const prod = resolveCatalogProduct(step.productId);
                      const seoProd = getSeoProductById(step.productId);
                      if (!prod) return null;
                      const prodHref = seoProd ? `/produto/${seoProd.slug}` : '/#colecao';
                      return (
                        <div
                          key={`am-${step.productId}`}
                          className="flex items-start gap-3.5 pb-4 border-b border-[#EAE3D5]/8 last:border-b-0 last:pb-0"
                        >
                          <a
                            href={prodHref}
                            onClick={(e) => handleProductAnchorClick(e, prod)}
                            className="w-14 h-18 shrink-0 overflow-hidden rounded-sm bg-[#191714] border border-[#EAE3D5]/12 block"
                          >
                            <img
                              src={resolveLpProductImage(prod)}
                              alt={isPt && seoProd ? seoProd.imageAltPt : prod.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = resolveLpFallbackImage(prod.category);
                              }}
                              className="w-full h-full object-cover"
                            />
                          </a>
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.12em] text-[#9E968B]">
                              {isPt ? step.stepLabelPt : step.stepLabelEn}
                            </span>
                            <a
                              href={prodHref}
                              onClick={(e) => handleProductAnchorClick(e, prod)}
                              className="text-left font-['Playfair_Display'] text-[16px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors block leading-snug"
                            >
                              {prod.name}
                            </a>
                            <p className="text-xs text-[#A8A196] leading-relaxed">
                              {isPt ? step.rationalePt : step.rationaleEn}
                            </p>
                            <div className="pt-1 flex items-center gap-3 text-[11px] font-['JetBrains_Mono'] tabular-nums">
                              <span className="text-[#EAE3D5]">{formatPrice(prod.price)}</span>
                              <span className="text-[#6E675E]">·</span>
                              <button
                                type="button"
                                onClick={() => onAddToCart(prod)}
                                className="text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 cursor-pointer"
                              >
                                {isPt ? 'Adicionar' : 'Add'}
                              </button>
                              {seoProd && (
                                <>
                                  <span className="text-[#6E675E]">·</span>
                                  <a
                                    href={prodHref}
                                    onClick={(e) => handleProductAnchorClick(e, prod)}
                                    className="text-[#8E867B] hover:text-[#EAE3D5]"
                                  >
                                    {isPt ? 'Ficha & INCI' : 'Details & INCI'}
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Evening Routine */}
                <div className="space-y-4">
                  <h4 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#EAE3D5] pb-2 border-b border-[#EAE3D5]/10">
                    {isPt ? 'Sequência da Noite (PM)' : 'Evening Sequence (PM)'}
                  </h4>
                  <div className="space-y-4">
                    {activeRoutine.eveningSteps.map((step) => {
                      const prod = resolveCatalogProduct(step.productId);
                      const seoProd = getSeoProductById(step.productId);
                      if (!prod) return null;
                      const prodHref = seoProd ? `/produto/${seoProd.slug}` : '/#colecao';
                      return (
                        <div
                          key={`pm-${step.productId}`}
                          className="flex items-start gap-3.5 pb-4 border-b border-[#EAE3D5]/8 last:border-b-0 last:pb-0"
                        >
                          <a
                            href={prodHref}
                            onClick={(e) => handleProductAnchorClick(e, prod)}
                            className="w-14 h-18 shrink-0 overflow-hidden rounded-sm bg-[#191714] border border-[#EAE3D5]/12 block"
                          >
                            <img
                              src={resolveLpProductImage(prod)}
                              alt={isPt && seoProd ? seoProd.imageAltPt : prod.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = resolveLpFallbackImage(prod.category);
                              }}
                              className="w-full h-full object-cover"
                            />
                          </a>
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.12em] text-[#9E968B]">
                              {isPt ? step.stepLabelPt : step.stepLabelEn}
                            </span>
                            <a
                              href={prodHref}
                              onClick={(e) => handleProductAnchorClick(e, prod)}
                              className="text-left font-['Playfair_Display'] text-[16px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors block leading-snug"
                            >
                              {prod.name}
                            </a>
                            <p className="text-xs text-[#A8A196] leading-relaxed">
                              {isPt ? step.rationalePt : step.rationaleEn}
                            </p>
                            <div className="pt-1 flex items-center gap-3 text-[11px] font-['JetBrains_Mono'] tabular-nums">
                              <span className="text-[#EAE3D5]">{formatPrice(prod.price)}</span>
                              <span className="text-[#6E675E]">·</span>
                              <button
                                type="button"
                                onClick={() => onAddToCart(prod)}
                                className="text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 cursor-pointer"
                              >
                                {isPt ? 'Adicionar' : 'Add'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Conversion Footer Bar */}
              <div className="pt-6 border-t border-[#EAE3D5]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#9E968B]">
                    {isPt
                      ? `${routineBundleProducts.length} Cuidados Essenciais Complementares`
                      : `${routineBundleProducts.length} Complementary Formulations`}
                  </span>
                  <span className="font-['JetBrains_Mono'] tabular-nums text-[17px] text-[#F5F1EA] font-medium">
                    {formatPrice(routineSubtotal)}
                  </span>
                  <span className="text-xs text-[#8E867B] ml-2">
                    {routineSubtotal >= 75
                      ? isPt
                        ? '· Portes grátis incluídos em PT & UE'
                        : '· Complimentary EU shipping included'
                      : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onAddRoutineBundle(
                        routineBundleProducts,
                        isPt ? activeRoutine.titlePt : activeRoutine.titleEn
                      )
                    }
                    className="px-5 py-3 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer inline-flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                    <span>
                      {isPt ? 'Adicionar Rotina ao Cesto' : 'Add Full Routine to Bag'}
                    </span>
                  </button>

                  <a
                    href={`/rotina/${activeRoutine.slug}`}
                    onClick={(e) =>
                      handleOpenFullEditorial(
                        e,
                        { kind: 'routine', slug: activeRoutine.slug },
                        `/rotina/${activeRoutine.slug}`
                      )
                    }
                    className="px-3 py-3 text-xs font-medium text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
                  >
                    {isPt ? 'Página dedicada da rotina →' : 'Dedicated routine page →'}
                  </a>
                </div>
              </div>
            </article>
          </div>
        )}

        {/* ===================================================================
            TAB 2: INCI INGREDIENT ENCYCLOPEDIA (/ingrediente/:slug)
        =================================================================== */}
        {activeTab === 'ingredients' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Ingredient Directory */}
            <nav
              aria-label={isPt ? 'Índice de ingredientes INCI' : 'INCI ingredient directory'}
              className="lg:col-span-4 divide-y divide-[#EAE3D5]/10 border-y border-[#EAE3D5]/10"
            >
              {SEO_INGREDIENT_GUIDES.map((ing) => {
                const isSelected = ing.slug === activeIngredient.slug;
                return (
                  <button
                    key={ing.slug}
                    type="button"
                    onClick={() => handleSelectIngredient(ing.slug)}
                    className={`w-full text-left py-4 px-3 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-[#151310]' : 'hover:bg-[#13110F]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                        {isPt ? ing.originCategoryPt : ing.originCategoryEn}
                      </span>
                      <span
                        className={`block font-['Playfair_Display'] text-[18px] leading-snug ${
                          isSelected ? 'text-[#F5F1EA] font-medium' : 'text-[#B8B0A4]'
                        }`}
                      >
                        {isPt ? ing.namePt : ing.nameEn}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] mt-1 shrink-0 ${
                        isSelected ? 'text-[#C9A96E]' : 'text-[#6E675E]'
                      }`}
                    >
                      arrow_forward
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Right Active Dossier */}
            <article className="lg:col-span-8 bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm p-6 sm:p-8 lg:p-10 space-y-7">
              <header className="space-y-2.5 pb-6 border-b border-[#EAE3D5]/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-['JetBrains_Mono'] text-[#C9A96E]">
                  <span className="uppercase tracking-[0.15em]">
                    INCI: {activeIngredient.inciName}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyDeepLink(
                        `/ingrediente/${activeIngredient.slug}`,
                        activeIngredient.slug
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-[#A8A196] hover:text-[#F5F1EA] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">link</span>
                    <span>
                      {copiedSlug === activeIngredient.slug
                        ? isPt
                          ? 'Link copiado'
                          : 'Link copied'
                        : `/ingrediente/${activeIngredient.slug}`}
                    </span>
                  </button>
                </div>

                <h3 className="font-['Playfair_Display'] text-[26px] sm:text-[30px] font-medium text-[#F5F1EA] leading-tight">
                  {isPt ? activeIngredient.namePt : activeIngredient.nameEn}
                </h3>

                <p className="text-[15px] text-[#D6CFC4] leading-[1.7] max-w-[66ch]">
                  {isPt ? activeIngredient.whatItDoesPt : activeIngredient.whatItDoesEn}
                </p>
              </header>

              {/* Structured Cosmetic Specifications */}
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-[#EAE3D5]/10 text-xs">
                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Perfis Indicados' : 'Recommended Profiles'}
                  </dt>
                  <dd className="text-[#EAE3D5] leading-relaxed">
                    {isPt
                      ? activeIngredient.idealSkinProfilesPt
                      : activeIngredient.idealSkinProfilesEn}
                  </dd>
                </div>

                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Sinergia Cosmética' : 'Pairs Well With'}
                  </dt>
                  <dd className="text-[#EAE3D5] leading-relaxed">
                    {isPt ? activeIngredient.pairsWellWithPt : activeIngredient.pairsWellWithEn}
                  </dd>
                </div>

                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Boas Práticas de Uso' : 'Usage Guidance'}
                  </dt>
                  <dd className="text-[#A8A196] leading-relaxed">
                    {isPt ? activeIngredient.cautionNotePt : activeIngredient.cautionNoteEn}
                  </dd>
                </div>
              </dl>

              {/* Formulations Featuring This Active */}
              <div className="space-y-4">
                <h4 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#9E968B]">
                  {isPt
                    ? 'Fórmulas Seoul Glow com este Ingrediente'
                    : 'Seoul Glow Formulations Featuring This Active'}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeIngredient.productIds.map((prodId) => {
                    const prod = resolveCatalogProduct(prodId);
                    const seoProd = getSeoProductById(prodId);
                    if (!prod) return null;
                    const prodHref = seoProd ? `/produto/${seoProd.slug}` : '/#colecao';
                    return (
                      <div
                        key={prod.id}
                        className="flex items-center gap-4 p-4 bg-[#171512] border border-[#EAE3D5]/10 hover:border-[#C9A96E]/45 rounded-sm transition-colors"
                      >
                        <a
                          href={prodHref}
                          onClick={(e) => handleProductAnchorClick(e, prod)}
                          className="w-16 h-20 shrink-0 rounded-sm overflow-hidden bg-[#191714] block"
                        >
                          <img
                            src={resolveLpProductImage(prod)}
                            alt={isPt && seoProd ? seoProd.imageAltPt : prod.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = resolveLpFallbackImage(prod.category);
                            }}
                            className="w-full h-full object-cover"
                          />
                        </a>
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.12em] text-[#9E968B]">
                            {prod.brand} · {prod.volume}
                          </span>
                          <a
                            href={prodHref}
                            onClick={(e) => handleProductAnchorClick(e, prod)}
                            className="text-left font-['Playfair_Display'] text-[17px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors block truncate"
                          >
                            {prod.name}
                          </a>
                          <div className="flex items-center justify-between pt-1">
                            <span className="font-['JetBrains_Mono'] tabular-nums text-xs text-[#EAE3D5]">
                              {formatPrice(prod.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAddToCart(prod)}
                              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C9A96E] hover:text-[#F5F1EA] cursor-pointer"
                            >
                              {isPt ? '+ Cesto' : '+ Bag'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAE3D5]/10 flex items-center justify-between gap-4">
                <a
                  href={`/ingrediente/${activeIngredient.slug}`}
                  onClick={(e) =>
                    handleOpenFullEditorial(
                      e,
                      { kind: 'ingredient', slug: activeIngredient.slug },
                      `/ingrediente/${activeIngredient.slug}`
                    )
                  }
                  className="text-xs font-medium text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 transition-colors"
                >
                  {isPt
                    ? `Abrir página dedicada de ${activeIngredient.namePt} →`
                    : `Open dedicated ${activeIngredient.nameEn} page →`}
                </a>
                <button
                  type="button"
                  onClick={onOpenSkinAnalysis}
                  className="text-xs text-[#9E968B] hover:text-[#EAE3D5] underline underline-offset-4 cursor-pointer"
                >
                  {isPt ? 'Testar compatibilidade na Análise IA' : 'Check match in AI Analysis'}
                </button>
              </div>
            </article>
          </div>
        )}

        {/* ===================================================================
            TAB 3: STRUCTURED COMMERCIAL & REGULATORY FAQ (FAQPage Schema Sync)
        =================================================================== */}
        {activeTab === 'faq' && (
          <div className="max-w-4xl divide-y divide-[#EAE3D5]/12 border-y border-[#EAE3D5]/12">
            {SEO_FAQS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full flex items-start justify-between gap-6 text-left cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-['JetBrains_Mono'] text-xs text-[#C9A96E] tabular-nums shrink-0">
                        {`0${idx + 1}.`}
                      </span>
                      <h3 className="font-['Playfair_Display'] text-[19px] sm:text-[21px] font-medium text-[#F5F1EA] group-hover:text-[#C9A96E] transition-colors leading-snug">
                        {isPt ? faq.questionPt : faq.questionEn}
                      </h3>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] text-[#9E968B] shrink-0 transition-transform duration-200 mt-1 ${
                        isOpen ? 'rotate-180 text-[#C9A96E]' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pl-8 sm:pl-9 pr-4 pt-3 text-[14.5px] text-[#B8B0A4] leading-[1.72] max-w-[70ch]">
                      <p>{isPt ? faq.answerPt : faq.answerEn}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Quiet Crawlable Discovery Feeds Index (Sitemap XML, GEO llms.txt & Google Merchant XML) */}
        <div className="mt-12 pt-6 border-t border-[#EAE3D5]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-[#8E867B]">
          <p>
            {isPt
              ? 'Índices públicos estruturados para motores de pesquisa, Google Shopping Orgânico e assistentes de IA:'
              : 'Public structured discovery feeds for search engines, Google Free Listings, and AI search assistants:'}
          </p>
          <nav
            aria-label={isPt ? 'Feeds públicos de indexação' : 'Public indexing feeds'}
            className="flex flex-wrap items-center gap-3 font-['JetBrains_Mono']"
          >
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
            >
              sitemap.xml
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
            >
              llms.txt (GEO IA)
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/llms-full.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
            >
              llms-full.txt
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/merchant-feed.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
            >
              merchant-feed.xml
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
};
