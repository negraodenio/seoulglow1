import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { isCpnpVerified, formatVerifiedIngredient } from '../services/geminiService';
import {
  SEO_COMPANY_IDENTITY,
  SeoProductEntry,
  getSeoProductById,
  getSeoRoutineBySlug,
  getSeoIngredientBySlug,
} from '../data/seoKnowledgeGraph';
import { resolveLpProductImage, resolveLpFallbackImage } from '../data/lpVisualAssets';

interface ProductDetailPageProps {
  product: Product;
  seoEntry?: SeoProductEntry;
  allProducts: Product[];
  onBackToCollection: (categoryFilter?: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateToRoutine: (routineSlug: string) => void;
  onNavigateToIngredient: (ingredientSlug: string) => void;
  onNavigateToCourse: () => void;
  onOpenSkinAnalysis: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  seoEntry,
  allProducts,
  onBackToCollection,
  onAddToCart,
  onSelectProduct,
  onNavigateToRoutine,
  onNavigateToIngredient,
  onNavigateToCourse,
  onOpenSkinAnalysis,
}) => {
  const { language, currency, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    setOpenFaqIndex(0);
    setCopiedLink(false);
  }, [product.id]);

  const cpnpVerified = isCpnpVerified(product);
  const studioImage = resolveLpProductImage(product);

  const categoryLabel = isPt
    ? seoEntry?.categoryLabelPt || product.category
    : seoEntry?.categoryLabelEn || product.category;

  const seoHeadline = isPt
    ? seoEntry?.seoHeadlinePt ||
      `${product.brand} — Cosmética Coreana Autêntica para Portugal e União Europeia`
    : seoEntry?.seoHeadlineEn ||
      `${product.brand} — Authentic Korean Formulation for Daily Skincare`;

  const longParagraphs = isPt
    ? seoEntry?.seoLongDescriptionPt || [product.description]
    : seoEntry?.seoLongDescriptionEn || [product.description];

  const highlights = isPt
    ? seoEntry?.seoHighlightsPt || []
    : seoEntry?.seoHighlightsEn || [];

  const targetSkinTypes = isPt
    ? seoEntry?.targetSkinTypesPt || product.skinType
    : seoEntry?.targetSkinTypesEn || product.skinType;

  const usageCopy = isPt
    ? seoEntry?.usagePt || product.usageInstructions || ''
    : seoEntry?.usageEn || product.usageInstructions || '';

  const precautionsCopy = isPt
    ? seoEntry?.precautionsPt || product.precautionsWarning || ''
    : seoEntry?.precautionsEn || product.precautionsWarning || '';

  const imageAlt = isPt
    ? seoEntry?.imageAltPt || `${product.brand} — ${product.name} (${product.volume})`
    : seoEntry?.imageAltEn || `${product.brand} — ${product.name} (${product.volume})`;

  const specifiedRelated = (seoEntry?.relatedProductIds || [])
    .map((id) => allProducts.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is Product => Boolean(candidate));

  const relatedProducts =
    specifiedRelated.length > 0
      ? specifiedRelated
      : allProducts.filter((candidate) => candidate.id !== product.id).slice(0, 3);

  const relatedRoutines = (seoEntry?.relatedRoutineSlugs || [])
    .map((slug) => getSeoRoutineBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedIngredients = (seoEntry?.relatedIngredientSlugs || [])
    .map((slug) => getSeoIngredientBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const qualifiesFreeShipping =
    product.price >= SEO_COMPANY_IDENTITY.freeShippingThresholdEur;
  const remainingForFreeShipping = Math.max(
    0,
    SEO_COMPANY_IDENTITY.freeShippingThresholdEur - product.price
  );

  const handleCopyProductUrl = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    callback: () => void
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    callback();
  };

  return (
    <article
      aria-labelledby="pdp-main-title"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-4 pb-20 lg:pt-8 lg:pb-28"
    >
      {/* ===================================================================
          1. SEMANTIC BREADCRUMB BAR & RETURN LINK
      =================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 lg:mb-12 border-b border-[#EAE3D5]/10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#9E968B]"
        >
          <a
            href="/"
            onClick={(e) => handleAnchorClick(e, () => onBackToCollection())}
            className="hover:text-[#F5F1EA] transition-colors"
          >
            Seoul Glow
          </a>
          <span className="text-[#5E584F]" aria-hidden="true">
            /
          </span>
          <a
            href="/#colecao"
            onClick={(e) =>
              handleAnchorClick(e, () => onBackToCollection(product.category))
            }
            className="hover:text-[#F5F1EA] transition-colors"
          >
            {categoryLabel}
          </a>
          <span className="text-[#5E584F]" aria-hidden="true">
            /
          </span>
          <span className="text-[#EAE3D5] font-medium" aria-current="page">
            {product.name}
          </span>
        </nav>

        <a
          href="/#colecao"
          onClick={(e) => handleAnchorClick(e, () => onBackToCollection())}
          className="inline-flex items-center gap-1.5 text-xs font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#C9A96E] hover:text-[#F5F1EA] transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>{isPt ? 'Voltar à Coleção' : 'Back to Collection'}</span>
        </a>
      </div>

      {/* ===================================================================
          2. CONTIGUOUS ARCHITECTURAL PDP SPLIT (Gallery + Purchase & SEO Copy)
      =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* LEFT COLUMN (Sticky Studio Travertine Frame + EU 1223/2009 Ledger) */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
          <figure className="relative rounded-sm overflow-hidden bg-[#171512] border border-[#EAE3D5]/12">
            <div className="aspect-[3/4] w-full overflow-hidden">
              <img
                src={studioImage}
                alt={imageAlt}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = resolveLpFallbackImage(product.category);
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.src = fallback;
                  }
                }}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {cpnpVerified && (
              <span className="absolute top-4 left-4 bg-[#0C0B0A]/88 backdrop-blur-md px-3 py-1.5 text-[10px] font-['JetBrains_Mono'] tracking-[0.14em] uppercase text-[#EAE3D5] border border-[#EAE3D5]/18">
                {isPt ? 'NOTIFICADO CPNP UE' : 'EU CPNP NOTIFIED'}
              </span>
            )}
          </figure>

          {/* Mandatory EU Regulation (EC) 1223/2009 Technical & Provenance Ledger */}
          <section
            aria-label={
              isPt
                ? 'Ficha regulamentar europeia CE 1223/2009'
                : 'EU Regulation 1223/2009 technical ledger'
            }
            className="p-5 rounded-sm bg-[#13110F] border border-[#EAE3D5]/10 text-[11px] space-y-2.5 font-['JetBrains_Mono']"
          >
            <div className="flex justify-between gap-3">
              <span className="text-[#8E867B]">
                {isPt ? 'País de origem' : 'Country of origin'}
              </span>
              <span className="text-[#EAE3D5] text-right">
                {product.countryOfOrigin || (isPt ? 'Coreia do Sul' : 'South Korea')}
              </span>
            </div>
            {seoEntry?.sku && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8E867B]">{isPt ? 'Referência SKU' : 'SKU'}</span>
                <span className="text-[#EAE3D5] tabular-nums">{seoEntry.sku}</span>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <span className="text-[#8E867B]">
                {isPt ? 'Conteúdo nominal' : 'Nominal volume'}
              </span>
              <span className="text-[#EAE3D5] tabular-nums">{product.volume}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8E867B]">
                {isPt ? 'Validade após abertura (PAO)' : 'Period after opening (PAO)'}
              </span>
              <span className="text-[#EAE3D5] tabular-nums">
                {product.paoMonths || seoEntry?.paoMonths || '12M'}
              </span>
            </div>

            {cpnpVerified && (
              <div className="pt-3 border-t border-[#EAE3D5]/10 space-y-1 text-[#C9A96E]">
                <div className="flex justify-between gap-3">
                  <span>{isPt ? 'Notificação CPNP UE' : 'EU CPNP Notification'}</span>
                  <span className="font-semibold tabular-nums">
                    {product.cpnpNotificationNumber}
                  </span>
                </div>
                <p className="text-[11px] text-[#A8A196] font-['Plus_Jakarta_Sans'] leading-relaxed">
                  {isPt ? 'Pessoa Responsável UE: ' : 'EU Responsible Person: '}
                  {product.responsiblePersonEU}
                </p>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (Contiguous Purchase Module + SEO Editorial Architecture) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Header & Price Block */}
          <header className="space-y-4 pb-6 border-b border-[#EAE3D5]/10">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.16em] text-[#C9A96E]">
              <span>{product.brand}</span>
              <span className="text-[#5E584F]" aria-hidden="true">
                ·
              </span>
              <span>{categoryLabel}</span>
              {product.sensitiveSafe && (
                <>
                  <span className="text-[#5E584F]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#D6CFC4]">
                    {isPt ? 'ADEQUADO A PELE SENSÍVEL' : 'SENSITIVE-SAFE'}
                  </span>
                </>
              )}
            </div>

            <h1
              id="pdp-main-title"
              className="font-['Playfair_Display'] text-[clamp(2rem,3.3vw,2.9rem)] font-medium text-[#F5F1EA] leading-[1.1] tracking-[-0.015em] [text-wrap:balance]"
            >
              {product.name}
            </h1>

            <p className="text-[14px] sm:text-[15px] text-[#C9A96E] font-medium leading-snug max-w-[64ch]">
              {seoHeadline}
            </p>

            {/* Rating & Price Row */}
            <div className="pt-2 flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-['JetBrains_Mono'] tabular-nums text-[26px] sm:text-[30px] font-medium text-[#F5F1EA]">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs font-['JetBrains_Mono'] text-[#9E968B]">
                  {isPt ? 'IVA incluído · Sem taxas alfandegárias' : 'VAT included · EU duty-free'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-['JetBrains_Mono'] tabular-nums text-[#D6CFC4]">
                <span className="text-[#C9A96E]">★ {(product.rating ?? 0).toFixed(1)}</span>
                <span className="text-[#6E675E]">·</span>
                <a href="#avaliacoes-produto" className="underline underline-offset-4 decoration-[#EAE3D5]/25 hover:text-[#C9A96E]">
                  {product.reviewCount} {isPt ? 'avaliações' : 'reviews'}
                </a>
              </div>
            </div>

            {/* Contiguous Conversion Actions */}
            <div className="pt-3 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="py-4 px-5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] font-semibold rounded-sm text-xs uppercase tracking-[0.09em] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span className="tabular-nums">
                    {isPt ? 'Adicionar ao Cesto' : 'Add to Bag'} · {formatPrice(product.price)}
                  </span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Olá! Gostaria de encomendar o ${product.name} (${product.brand} · ${
                      product.volume
                    }) por ${formatPrice(product.price)} com entrega em ${
                      currency === 'BRL'
                        ? 'Brasil'
                        : currency === 'USD'
                        ? 'EUA'
                        : 'Portugal / UE'
                    }.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 px-5 bg-[#161411] hover:bg-[#1E1B17] text-[#EAE3D5] border border-[#EAE3D5]/18 font-semibold rounded-sm text-xs uppercase tracking-[0.09em] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#C9A96E]">
                    chat
                  </span>
                  <span>{isPt ? 'Encomendar por WhatsApp' : 'Order via WhatsApp'}</span>
                </a>
              </div>

              {/* Delivery & Free Shipping Micro-Summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#A8A196]">
                <span className="font-['JetBrains_Mono'] text-[11px] tabular-nums">
                  {qualifiesFreeShipping
                    ? isPt
                      ? 'Elegível para portes gratuitos em Portugal e UE (2–5 dias úteis)'
                      : 'Qualifies for complimentary EU shipping (2–5 business days)'
                    : isPt
                    ? `Expedição 2–5 dias úteis · Portes grátis a partir de €75 (faltam €${remainingForFreeShipping.toFixed(
                        2
                      )})`
                    : `2–5 day EU dispatch · Free shipping from €75 (€${remainingForFreeShipping.toFixed(
                        2
                      )} away)`}
                </span>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={onOpenSkinAnalysis}
                    className="text-xs text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 decoration-[#EAE3D5]/25 transition-colors cursor-pointer"
                  >
                    {isPt ? 'Testar compatibilidade com IA' : 'Check AI skin match'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyProductUrl}
                    className="text-[11px] font-['JetBrains_Mono'] text-[#8E867B] hover:text-[#F5F1EA] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">link</span>
                    <span>
                      {copiedLink
                        ? isPt
                          ? 'Link copiado'
                          : 'Copied'
                        : isPt
                        ? 'Partilhar'
                        : 'Share'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* =================================================================
              SECTION A: SEO-OPTIMIZED EDITORIAL PRODUCT DESCRIPTION
          ================================================================= */}
          <section aria-labelledby="pdp-editorial-desc" className="space-y-4">
            <h2
              id="pdp-editorial-desc"
              className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#C9A96E]"
            >
              {isPt
                ? 'Sobre esta Fórmula de Cosmética Coreana Autêntica'
                : 'About this Authentic Korean Formulation'}
            </h2>

            <div className="space-y-3.5 text-[14px] sm:text-[15px] text-[#D6CFC4] leading-[1.72] max-w-[66ch]">
              {longParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {highlights.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {highlights.map((note, idx) => (
                  <li
                    key={idx}
                    className="p-3.5 rounded-sm bg-[#13110F] border border-[#EAE3D5]/10 flex items-start gap-2.5 text-xs text-[#EAE3D5] leading-relaxed"
                  >
                    <span className="font-['JetBrains_Mono'] text-[11px] text-[#C9A96E] tabular-nums shrink-0 mt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* =================================================================
              SECTION B: KEY ACTIVES, SKIN SUITABILITY & INTERNAL TOPIC LINKS
          ================================================================= */}
          <section
            aria-labelledby="pdp-actives-heading"
            className="pt-6 border-t border-[#EAE3D5]/10 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h2
                  id="pdp-actives-heading"
                  className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#9E968B] mb-2.5"
                >
                  {isPt ? 'Ativos & Ingredientes-Chave' : 'Key Highlighted Actives'}
                </h2>
                <ul className="space-y-1.5 text-xs text-[#EAE3D5]">
                  {product.keyIngredients.map((ing, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-px bg-[#C9A96E]" aria-hidden="true" />
                      <span>
                        {formatVerifiedIngredient(ing, product.ingredientClaimsVerified)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#9E968B] mb-2.5">
                  {isPt ? 'Perfis de Pele Indicados' : 'Recommended Skin Profiles'}
                </h3>
                <p className="text-xs text-[#D6CFC4] leading-relaxed">
                  {targetSkinTypes.join(' · ')}
                </p>
              </div>
            </div>

            {/* Internal Semantic Topic Links (Ingredients & Routines) */}
            {(relatedIngredients.length > 0 || relatedRoutines.length > 0) && (
              <div className="p-4 rounded-sm bg-[#13110F] border border-[#EAE3D5]/10 space-y-3">
                <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">
                  {isPt
                    ? 'Aprofundar no Glossário INCI & Guias de Rotina'
                    : 'Explore in INCI Glossary & Routine Guides'}
                </span>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
                  {relatedIngredients.map((ing) => (
                    <a
                      key={ing.slug}
                      href={`/ingrediente/${ing.slug}`}
                      onClick={(e) =>
                        handleAnchorClick(e, () => onNavigateToIngredient(ing.slug))
                      }
                      className="text-[#EAE3D5] hover:text-[#C9A96E] underline underline-offset-4 decoration-[#EAE3D5]/25 inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isPt ? ing.namePt : ing.nameEn}</span>
                      <span className="material-symbols-outlined text-[14px]">north_east</span>
                    </a>
                  ))}
                  {relatedRoutines.map((routine) => (
                    <a
                      key={routine.slug}
                      href={`/rotina/${routine.slug}`}
                      onClick={(e) =>
                        handleAnchorClick(e, () => onNavigateToRoutine(routine.slug))
                      }
                      className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 decoration-[#EAE3D5]/20 inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isPt ? routine.titlePt : routine.titleEn}</span>
                      <span className="material-symbols-outlined text-[14px]">north_east</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* =================================================================
              SECTION C: STEP-BY-STEP APPLICATION, PRECAUTIONS & FULL INCI
          ================================================================= */}
          <section
            aria-labelledby="pdp-usage-heading"
            className="pt-6 border-t border-[#EAE3D5]/10 space-y-5 text-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h2
                  id="pdp-usage-heading"
                  className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#F5F1EA]"
                >
                  {isPt ? 'Modo de Utilização na Rotina Coreana' : 'How to Apply in Your Routine'}
                </h2>
                <a
                  href="/guia-glass-skin"
                  onClick={(e) => handleAnchorClick(e, onNavigateToCourse)}
                  className="text-[11px] text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 transition-colors"
                >
                  {isPt ? 'Ver Guia Visual de 4 Passos' : 'View 4-Step Visual Guide'}
                </a>
              </div>
              <p className="text-[13px] text-[#B8B0A4] leading-[1.68] max-w-[66ch]">
                {usageCopy}
              </p>
            </div>

            <div>
              <h3 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#C9A96E] mb-1.5">
                {isPt
                  ? 'Precauções de Utilização (Regulamento CE 1223/2009)'
                  : 'Safety Precautions (EU Regulation 1223/2009)'}
              </h3>
              <p className="text-xs text-[#9E968B] leading-relaxed max-w-[66ch]">
                {precautionsCopy}
              </p>
            </div>

            <div>
              <h3 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#D6CFC4] mb-2">
                {isPt ? 'Lista Completa de Ingredientes (INCI)' : 'Full Ingredients Disclosure (INCI)'}
              </h3>
              <p className="text-[11px] font-['JetBrains_Mono'] text-[#A8A196] bg-[#13110F] p-4 rounded-sm border border-[#EAE3D5]/10 leading-relaxed">
                {seoEntry?.inciList || product.inciList || product.keyIngredients.join(', ')}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* ===================================================================
          3. PRODUCT-SPECIFIC ORGANIC FAQ & CUSTOMER IMPRESSIONS
      =================================================================== */}
      {seoEntry && (seoEntry.faqs.length > 0 || seoEntry.reviews.length > 0) && (
        <div className="mt-16 lg:mt-24 pt-12 lg:pt-16 border-t border-[#EAE3D5]/10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Product FAQ Section (Mirrors Schema.org/FAQPage) */}
          {seoEntry.faqs.length > 0 && (
            <section aria-labelledby="pdp-faq-heading" className="lg:col-span-7 space-y-5">
              <div>
                <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#C9A96E] mb-1.5">
                  {isPt ? 'ESCLARECIMENTO COSMÉTICO' : 'FORMULATION Q&A'}
                </span>
                <h2
                  id="pdp-faq-heading"
                  className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA]"
                >
                  {isPt
                    ? `Perguntas Frequentes sobre ${product.name}`
                    : `Frequently Asked Questions about ${product.name}`}
                </h2>
              </div>

              <div className="divide-y divide-[#EAE3D5]/10 border-y border-[#EAE3D5]/10">
                {seoEntry.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="w-full text-left flex items-start justify-between gap-4 cursor-pointer group"
                      >
                        <span className="text-[14px] sm:text-[15px] font-medium text-[#F5F1EA] group-hover:text-[#C9A96E] transition-colors leading-snug">
                          {isPt ? faq.questionPt : faq.questionEn}
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-[#C9A96E] shrink-0 mt-0.5">
                          {isOpen ? 'remove' : 'add'}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-[13px] sm:text-[14px] text-[#B8B0A4] leading-[1.68] pr-6">
                          {isPt ? faq.answerPt : faq.answerEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Customer Cosmetic Impressions (Mirrors Schema.org/Product review) */}
          {seoEntry.reviews.length > 0 && (
            <section
              id="avaliacoes-produto"
              aria-labelledby="pdp-reviews-heading"
              className="lg:col-span-5 space-y-5 scroll-mt-28"
            >
              <div>
                <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#C9A96E] mb-1.5">
                  {isPt ? 'EXPERIÊNCIA SENSORIAL · PORTUGAL' : 'CUSTOMER IMPRESSIONS'}
                </span>
                <h2
                  id="pdp-reviews-heading"
                  className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA]"
                >
                  {isPt ? 'Avaliações Verificadas' : 'Verified Impressions'}
                </h2>
              </div>

              <div className="space-y-4">
                {seoEntry.reviews.map((rev, idx) => (
                  <blockquote
                    key={idx}
                    className="p-5 rounded-sm bg-[#13110F] border border-[#EAE3D5]/10 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono'] tabular-nums">
                      <span className="text-[#C9A96E]">
                        {'★'.repeat(rev.ratingValue)} {rev.ratingValue}.0/5
                      </span>
                      <time dateTime={rev.datePublished} className="text-[#8E867B]">
                        {rev.datePublished}
                      </time>
                    </div>
                    <p className="text-[13px] text-[#D6CFC4] leading-[1.65]">
                      “{isPt ? rev.bodyPt : rev.bodyEn}”
                    </p>
                    <footer className="text-[11px] font-['JetBrains_Mono'] text-[#9E968B]">
                      {rev.author} · {rev.cityPt}, Portugal
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ===================================================================
          4. COMPLEMENTARY ROUTINE CROSS-SELL (Crawlable Internal PDP Links)
      =================================================================== */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="pdp-related-heading"
          className="mt-16 lg:mt-24 pt-12 lg:pt-16 border-t border-[#EAE3D5]/10 space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.18em] text-[#C9A96E] mb-1.5">
                {isPt ? 'SINERGIA DE ROTINA K-BEAUTY' : 'ROUTINE SYNERGY'}
              </span>
              <h2
                id="pdp-related-heading"
                className="font-['Playfair_Display'] text-[26px] sm:text-[32px] font-medium text-[#F5F1EA]"
              >
                {isPt
                  ? 'Completar a Rotina de Cosmética Coreana Autêntica'
                  : 'Complete Your Authentic Korean Routine'}
              </h2>
            </div>

            <a
              href="/#colecao"
              onClick={(e) => handleAnchorClick(e, () => onBackToCollection())}
              className="text-xs font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#B8B0A4] hover:text-[#C9A96E] transition-colors"
            >
              {isPt ? 'Ver Todos os 7 Cuidados →' : 'View All 7 Formulations →'}
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedProducts.map((relProd) => {
              const relSeo = getSeoProductById(relProd.id);
              const relHref = relSeo ? `/produto/${relSeo.slug}` : '/#colecao';
              const relImg = resolveLpProductImage(relProd);

              return (
                <article
                  key={relProd.id}
                  className="group flex flex-col justify-between bg-[#13110F] border border-[#EAE3D5]/10 hover:border-[#C9A96E]/45 rounded-sm transition-all duration-300"
                >
                  <a
                    href={relHref}
                    onClick={(e) => handleAnchorClick(e, () => onSelectProduct(relProd))}
                    className="block"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#191714] border-b border-[#EAE3D5]/8">
                      <img
                        src={relImg}
                        alt={
                          isPt && relSeo
                            ? relSeo.imageAltPt
                            : `${relProd.brand} — ${relProd.name}`
                        }
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const fallback = resolveLpFallbackImage(relProd.category);
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-5 pb-3">
                      <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#9E968B] mb-1.5">
                        <span>{relProd.brand}</span>
                        <span className="tabular-nums">{relProd.volume}</span>
                      </div>
                      <h3 className="font-['Playfair_Display'] text-[20px] font-medium text-[#F5F1EA] group-hover:text-[#C9A96E] transition-colors mb-1.5 line-clamp-1">
                        {relProd.name}
                      </h3>
                      <p className="text-xs text-[#A8A196] line-clamp-2 leading-relaxed">
                        {relProd.description}
                      </p>
                    </div>
                  </a>

                  <div className="px-5 pb-5 pt-3 mt-auto">
                    <div className="pt-3.5 border-t border-[#EAE3D5]/10 flex items-center justify-between gap-3">
                      <span className="font-['JetBrains_Mono'] tabular-nums text-[15px] font-medium text-[#F5F1EA]">
                        {formatPrice(relProd.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(relProd)}
                        className="px-3.5 py-2 bg-[#1D1A17] hover:bg-[#C9A96E] text-[#F5F1EA] hover:text-[#0C0B0A] border border-[#EAE3D5]/15 hover:border-[#C9A96E] font-semibold text-[11px] uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer"
                      >
                        {isPt ? 'Adicionar' : 'Add to Bag'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
};
