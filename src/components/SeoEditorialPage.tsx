import React, { useState } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  SEO_PILLAR_GUIDES,
  SEO_ROUTINE_GUIDES,
  SEO_INGREDIENT_GUIDES,
  SEO_EDITORIAL_GOVERNANCE,
  getSeoPillarGuideBySlug,
  getSeoRoutineBySlug,
  getSeoIngredientBySlug,
  getSeoProductById,
} from '../data/seoKnowledgeGraph';
import {
  resolveLpAssetByFilename,
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';
import { pushPublicSeoPath } from '../utils/seoClientManager';

export interface SeoEditorialViewTarget {
  kind: 'guide' | 'routine' | 'ingredient';
  slug: string;
}

interface SeoEditorialPageProps {
  target: SeoEditorialViewTarget;
  allProducts: Product[];
  onBackHome: () => void;
  onSelectEditorial: (next: SeoEditorialViewTarget) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onAddRoutineBundle: (products: Product[], title: string) => void;
  onNavigateToCourse: () => void;
  onOpenSkinAnalysis: () => void;
}

export const SeoEditorialPage: React.FC<SeoEditorialPageProps> = ({
  target,
  allProducts,
  onBackHome,
  onSelectEditorial,
  onSelectProduct,
  onAddToCart,
  onAddRoutineBundle,
  onNavigateToCourse,
  onOpenSkinAnalysis,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const guide = target.kind === 'guide' ? getSeoPillarGuideBySlug(target.slug) : undefined;
  const routine = target.kind === 'routine' ? getSeoRoutineBySlug(target.slug) : undefined;
  const ingredient =
    target.kind === 'ingredient' ? getSeoIngredientBySlug(target.slug) : undefined;

  const resolveCatalogProduct = (id: string): Product | undefined =>
    allProducts.find((p) => p.id === id);

  const handleEditorialLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    next: SeoEditorialViewTarget,
    href: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    pushPublicSeoPath(href);
    onSelectEditorial(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleProductAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    prod: Product
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onSelectProduct(prod);
  };

  if (!guide && !routine && !ingredient) {
    return (
      <StorefrontNotFoundPage
        onBackHome={onBackHome}
        onSelectEditorial={onSelectEditorial}
        onNavigateToCourse={onNavigateToCourse}
        onOpenSkinAnalysis={onOpenSkinAnalysis}
      />
    );
  }

  const pageCategoryLabel = guide
    ? isPt
      ? guide.categoryTagPt
      : guide.categoryTagEn
    : routine
    ? isPt
      ? `PROTOCOLO DE ROTINA · ${routine.skinProfilePt}`
      : `ROUTINE PROTOCOL · ${routine.skinProfileEn}`
    : ingredient
    ? isPt
      ? `GLOSSÁRIO INCI · ${ingredient.originCategoryPt}`
      : `INCI LEXICON · ${ingredient.originCategoryEn}`
    : '';

  const pageH1 = guide
    ? isPt
      ? guide.h1Pt
      : guide.h1En
    : routine
    ? isPt
      ? routine.titlePt
      : routine.titleEn
    : ingredient
    ? `${isPt ? ingredient.namePt : ingredient.nameEn} (INCI: ${ingredient.inciName})`
    : '';

  const readingMinutes = guide ? guide.readingTimeMinutes : routine ? 4 : 3;

  const directQuestion = guide
    ? isPt
      ? guide.directQuestionPt
      : guide.directQuestionEn
    : routine
    ? isPt
      ? `Como estruturar uma rotina K-Beauty para ${routine.skinProfilePt.toLowerCase()}?`
      : `How should you structure a K-Beauty routine for ${routine.skinProfileEn.toLowerCase()}?`
    : ingredient
    ? isPt
      ? `Para que serve ${ingredient.namePt} na pele?`
      : `What does ${ingredient.nameEn} do for the skin?`
    : '';

  const directAnswer = guide
    ? isPt
      ? guide.directAnswerPt
      : guide.directAnswerEn
    : routine
    ? `${isPt ? routine.summaryPt : routine.summaryEn} ${
        isPt ? routine.climateNotePt : routine.climateNoteEn
      }`
    : ingredient
    ? isPt
      ? ingredient.whatItDoesPt
      : ingredient.whatItDoesEn
    : '';

  const curatedProductIds = guide
    ? guide.productIds
    : routine
    ? routine.productIds
    : ingredient
    ? ingredient.productIds
    : [];

  const curatedProducts = curatedProductIds
    .map((id) => resolveCatalogProduct(id))
    .filter((p): p is Product => Boolean(p));

  const relatedGuides = guide
    ? guide.relatedGuideSlugs
        .map((s) => getSeoPillarGuideBySlug(s))
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
    : SEO_PILLAR_GUIDES.slice(0, 3);

  const relatedRoutines = guide
    ? guide.relatedRoutineSlugs
        .map((s) => getSeoRoutineBySlug(s))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
    : SEO_ROUTINE_GUIDES.filter((r) => r.slug !== routine?.slug).slice(0, 2);

  const relatedIngredients = guide
    ? guide.relatedIngredientSlugs
        .map((s) => getSeoIngredientBySlug(s))
        .filter((i): i is NonNullable<typeof i> => Boolean(i))
    : SEO_INGREDIENT_GUIDES.filter((i) => i.slug !== ingredient?.slug).slice(0, 3);

  return (
    <article className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-4 pb-20 lg:pb-28">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label={isPt ? 'Navegação estrutural' : 'Breadcrumb'}
        className="flex flex-wrap items-center gap-2 text-xs text-[#9E968B] pb-6 mb-8 border-b border-[#EAE3D5]/10"
      >
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onBackHome();
            }
          }}
          className="hover:text-[#C9A96E] transition-colors"
        >
          Seoul Glow
        </a>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={onBackHome}
          className="hover:text-[#C9A96E] transition-colors cursor-pointer"
        >
          {isPt ? 'Guias & Formulação K-Beauty' : 'K-Beauty Formulation Guides'}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#EAE3D5] truncate max-w-[34ch] sm:max-w-[54ch]">{pageH1}</span>
      </nav>

      {/* Main 12-Column Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Primary Article Column (8 cols) */}
        <div className="lg:col-span-8 space-y-10">
          {/* Unboxed Metadata + Single H1 + E-E-A-T Governance */}
          <header className="space-y-4 pb-8 border-b border-[#EAE3D5]/10">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.16em] text-[#C9A96E]">
              <span>{pageCategoryLabel}</span>
              <span className="text-[#6E675E]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#9E968B] tabular-nums">
                {readingMinutes} {isPt ? 'min de leitura' : 'min read'}
              </span>
              <span className="text-[#6E675E]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#9E968B] normal-case tracking-normal">
                {isPt ? 'Revisto em ' : 'Reviewed '}
                <time dateTime={SEO_EDITORIAL_GOVERNANCE.lastReviewedIso}>
                  {isPt
                    ? SEO_EDITORIAL_GOVERNANCE.lastReviewedDisplayPt
                    : SEO_EDITORIAL_GOVERNANCE.lastReviewedDisplayEn}
                </time>
              </span>
            </div>

            <h1 className="font-['Playfair_Display'] text-[clamp(2rem,3.4vw,3.1rem)] font-medium text-[#F5F1EA] leading-[1.12] tracking-[-0.02em] [text-wrap:balance]">
              {pageH1}
            </h1>

            {/* E-E-A-T Editorial Byline & Cosmetic Regulatory Framing */}
            <div className="pt-2 space-y-2 text-xs text-[#A8A196]">
              <p>
                <span className="text-[#EAE3D5] font-medium">
                  {isPt
                    ? SEO_EDITORIAL_GOVERNANCE.authorNamePt
                    : SEO_EDITORIAL_GOVERNANCE.authorNameEn}
                </span>
                {' · '}
                <span>
                  {isPt
                    ? SEO_EDITORIAL_GOVERNANCE.authorRolePt
                    : SEO_EDITORIAL_GOVERNANCE.authorRoleEn}
                </span>
              </p>
              <p className="text-[11.5px] text-[#8E867B] leading-relaxed">
                {isPt
                  ? SEO_EDITORIAL_GOVERNANCE.cosmeticNoticePt
                  : SEO_EDITORIAL_GOVERNANCE.cosmeticNoticeEn}
              </p>
            </div>
          </header>

          {/* Direct Answer Box (Designed for Immediate Human Clarity & AI Search Citation) */}
          <section
            aria-labelledby="direct-answer-heading"
            className="p-6 sm:p-8 bg-[#13110F] border border-[#C9A96E]/35 rounded-sm space-y-3"
          >
            <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
              {isPt ? 'RESPOSTA DIRETA · RESUMO ESSENCIAL' : 'DIRECT ANSWER · ESSENTIAL SUMMARY'}
            </span>
            <h2
              id="direct-answer-heading"
              className="font-['Playfair_Display'] text-[22px] sm:text-[25px] font-medium text-[#F5F1EA] leading-snug"
            >
              {directQuestion}
            </h2>
            <p className="text-[15.5px] text-[#EAE3D5] leading-[1.72] max-w-[70ch]">
              {directAnswer}
            </p>
          </section>

          {/* Studio Visual Frame for Pillar Guides */}
          {guide && (
            <figure className="overflow-hidden rounded-sm border border-[#EAE3D5]/12 bg-[#141210]">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={resolveLpAssetByFilename(guide.studioAssetFilename)}
                  alt={isPt ? guide.imageAltPt : guide.imageAltEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="px-5 py-3 bg-[#110F0D] border-t border-[#EAE3D5]/10 text-[11px] text-[#9E968B]">
                {isPt ? guide.imageAltPt : guide.imageAltEn}
              </figcaption>
            </figure>
          )}

          {/* GUIDE SECTIONS + NUMBERED STEPS + WHAT TO AVOID */}
          {guide && (
            <>
              <div className="space-y-10">
                {guide.sections.map((sec, idx) => (
                  <section key={idx} className="space-y-4">
                    <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA] leading-snug [text-wrap:balance]">
                      {isPt ? sec.headingPt : sec.headingEn}
                    </h2>
                    {(isPt ? sec.paragraphsPt : sec.paragraphsEn).map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15.5px] text-[#D6CFC4] leading-[1.74] max-w-[72ch]"
                      >
                        {para}
                      </p>
                    ))}
                    {((isPt ? sec.keyTakeawaysPt : sec.keyTakeawaysEn) || []).length > 0 && (
                      <div className="pt-2 space-y-2">
                        <h3 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#C9A96E]">
                          {isPt ? 'Pontos-Chave a Reter' : 'Key Takeaways'}
                        </h3>
                        <ul className="space-y-2 text-[14.5px] text-[#EAE3D5] leading-[1.68]">
                          {((isPt ? sec.keyTakeawaysPt : sec.keyTakeawaysEn) || []).map(
                            (item, kIdx) => (
                              <li key={kIdx} className="flex items-baseline gap-3">
                                <span
                                  className="font-['JetBrains_Mono'] text-xs text-[#C9A96E] shrink-0"
                                  aria-hidden="true"
                                >
                                  —
                                </span>
                                <span>{item}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* Numbered Practical Steps */}
              <section className="pt-8 border-t border-[#EAE3D5]/10 space-y-6">
                <div className="space-y-1.5">
                  <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
                    {isPt ? 'PASSO A PASSO PRÁTICO' : 'PRACTICAL STEP-BY-STEP'}
                  </span>
                  <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA] leading-snug">
                    {isPt ? guide.numberedStepsTitlePt : guide.numberedStepsTitleEn}
                  </h2>
                </div>

                <ol className="divide-y divide-[#EAE3D5]/10 border-y border-[#EAE3D5]/10">
                  {guide.numberedSteps.map((st, idx) => (
                    <li key={idx} className="py-5 flex items-start gap-4 sm:gap-6">
                      <span className="font-['JetBrains_Mono'] tabular-nums text-sm font-medium text-[#C9A96E] pt-0.5 shrink-0">
                        {`0${idx + 1}.`}
                      </span>
                      <div className="space-y-1.5">
                        <h3 className="font-['Playfair_Display'] text-[19px] font-medium text-[#F5F1EA]">
                          {isPt ? st.titlePt : st.titleEn}
                        </h3>
                        <p className="text-[14.5px] text-[#B8B0A4] leading-[1.68] max-w-[68ch]">
                          {isPt ? st.detailPt : st.detailEn}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* What To Avoid Block */}
              <section className="p-6 sm:p-7 bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm space-y-3.5">
                <h2 className="font-['Playfair_Display'] text-[21px] font-medium text-[#F5F1EA]">
                  {isPt
                    ? 'O que evitar para preservar o conforto da barreira cutânea'
                    : 'What to avoid to protect skin barrier comfort'}
                </h2>
                <ul className="space-y-2 text-[14px] text-[#D6CFC4] leading-[1.65]">
                  {(isPt ? guide.whatToAvoidPt : guide.whatToAvoidEn).map((avoid, idx) => (
                    <li key={idx} className="flex items-baseline gap-3">
                      <span
                        className="font-['JetBrains_Mono'] text-xs text-[#C9A96E] shrink-0"
                        aria-hidden="true"
                      >
                        ×
                      </span>
                      <span>{avoid}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {/* ROUTINE FULL-PAGE MORNING & EVENING PROTOCOL */}
          {routine && (
            <section className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h2 className="font-['Playfair_Display'] text-[23px] font-medium text-[#F5F1EA] pb-3 border-b border-[#EAE3D5]/10">
                    {isPt ? '1. Rotina da Manhã (AM)' : '1. Morning Routine (AM)'}
                  </h2>
                  <ol className="space-y-4">
                    {routine.morningSteps.map((st, idx) => {
                      const prod = resolveCatalogProduct(st.productId);
                      const seoProd = getSeoProductById(st.productId);
                      return (
                        <li
                          key={`am-${st.productId}`}
                          className="p-4 bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm space-y-2"
                        >
                          <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                            {`0${idx + 1}`} · {isPt ? st.stepLabelPt : st.stepLabelEn}
                          </span>
                          {prod && (
                            <a
                              href={seoProd ? `/produto/${seoProd.slug}` : '/#colecao'}
                              onClick={(e) => handleProductAnchorClick(e, prod)}
                              className="block font-['Playfair_Display'] text-[18px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors"
                            >
                              {prod.name}
                            </a>
                          )}
                          <p className="text-xs text-[#B8B0A4] leading-relaxed">
                            {isPt ? st.rationalePt : st.rationaleEn}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="space-y-4">
                  <h2 className="font-['Playfair_Display'] text-[23px] font-medium text-[#F5F1EA] pb-3 border-b border-[#EAE3D5]/10">
                    {isPt ? '2. Rotina da Noite (PM)' : '2. Evening Routine (PM)'}
                  </h2>
                  <ol className="space-y-4">
                    {routine.eveningSteps.map((st, idx) => {
                      const prod = resolveCatalogProduct(st.productId);
                      const seoProd = getSeoProductById(st.productId);
                      return (
                        <li
                          key={`pm-${st.productId}`}
                          className="p-4 bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm space-y-2"
                        >
                          <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                            {`0${idx + 1}`} · {isPt ? st.stepLabelPt : st.stepLabelEn}
                          </span>
                          {prod && (
                            <a
                              href={seoProd ? `/produto/${seoProd.slug}` : '/#colecao'}
                              onClick={(e) => handleProductAnchorClick(e, prod)}
                              className="block font-['Playfair_Display'] text-[18px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors"
                            >
                              {prod.name}
                            </a>
                          )}
                          <p className="text-xs text-[#B8B0A4] leading-relaxed">
                            {isPt ? st.rationalePt : st.rationaleEn}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {curatedProducts.length > 0 && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onAddRoutineBundle(
                        curatedProducts,
                        isPt ? routine.titlePt : routine.titleEn
                      )
                    }
                    className="px-6 py-3.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer inline-flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[17px]">shopping_bag</span>
                    <span>
                      {isPt
                        ? `Adicionar os ${curatedProducts.length} Cuidados desta Rotina ao Cesto`
                        : `Add All ${curatedProducts.length} Routine Products to Bag`}
                    </span>
                  </button>
                </div>
              )}
            </section>
          )}

          {/* INGREDIENT FULL-PAGE SPECIFICATIONS */}
          {ingredient && (
            <section className="space-y-6">
              <h2 className="font-['Playfair_Display'] text-[24px] font-medium text-[#F5F1EA]">
                {isPt
                  ? `Como combinar ${ingredient.namePt} na rotina diária`
                  : `How to pair ${ingredient.nameEn} in your daily routine`}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-6 bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm text-sm">
                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Perfis de Pele a Considerar' : 'Profiles to Consider'}
                  </dt>
                  <dd className="text-[#EAE3D5] leading-relaxed">
                    {isPt ? ingredient.idealSkinProfilesPt : ingredient.idealSkinProfilesEn}
                  </dd>
                </div>
                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Alternativas & Sinergias' : 'Complementary Synergy'}
                  </dt>
                  <dd className="text-[#EAE3D5] leading-relaxed">
                    {isPt ? ingredient.pairsWellWithPt : ingredient.pairsWellWithEn}
                  </dd>
                </div>
                <div className="space-y-1.5">
                  <dt className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E]">
                    {isPt ? 'Tolerância & Boas Práticas' : 'Tolerance & Usage Guidance'}
                  </dt>
                  <dd className="text-[#B8B0A4] leading-relaxed">
                    {isPt ? ingredient.cautionNotePt : ingredient.cautionNoteEn}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* Curated Formulations Referenced in This Guide */}
          {curatedProducts.length > 0 && (
            <section className="pt-8 border-t border-[#EAE3D5]/10 space-y-6">
              <div className="space-y-1">
                <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
                  {isPt
                    ? 'EXEMPLOS PRÁTICOS · CURADORIA SEOUL GLOW'
                    : 'PRACTICAL EXAMPLES · SEOUL GLOW CURATION'}
                </span>
                <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA]">
                  {isPt
                    ? 'Fórmulas coreanas com conformidade UE relacionadas com este tema'
                    : 'EU-compliant Korean formulations related to this guide'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {curatedProducts.map((prod) => {
                  const seoProd = getSeoProductById(prod.id);
                  const prodHref = seoProd ? `/produto/${seoProd.slug}` : '/#colecao';
                  return (
                    <div
                      key={prod.id}
                      className="flex flex-col justify-between bg-[#13110F] border border-[#EAE3D5]/10 hover:border-[#C9A96E]/45 rounded-sm transition-colors"
                    >
                      <a
                        href={prodHref}
                        onClick={(e) => handleProductAnchorClick(e, prod)}
                        className="block"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-[#191714] border-b border-[#EAE3D5]/10">
                          <img
                            src={resolveLpProductImage(prod)}
                            alt={isPt && seoProd ? seoProd.imageAltPt : prod.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = resolveLpFallbackImage(prod.category);
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 space-y-1.5">
                          <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.12em] text-[#9E968B]">
                            {prod.brand} · {prod.volume}
                          </span>
                          <h3 className="font-['Playfair_Display'] text-[18px] font-medium text-[#F5F1EA] leading-snug">
                            {prod.name}
                          </h3>
                          <p className="text-xs text-[#A8A196] line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>
                        </div>
                      </a>
                      <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-[#EAE3D5]/8">
                        <span className="font-['JetBrains_Mono'] tabular-nums text-sm text-[#F5F1EA]">
                          {formatPrice(prod.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddToCart(prod)}
                          className="px-3 py-2 bg-[#1D1A17] hover:bg-[#C9A96E] text-[#F5F1EA] hover:text-[#0C0B0A] border border-[#EAE3D5]/15 hover:border-[#C9A96E] text-[10px] font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer"
                        >
                          {isPt ? 'Adicionar' : 'Add to Bag'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* FAQ Section for Guide */}
          {guide && guide.faqs.length > 0 && (
            <section className="pt-8 border-t border-[#EAE3D5]/10 space-y-5">
              <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-medium text-[#F5F1EA]">
                {isPt ? 'Perguntas Frequentes' : 'Frequently Asked Questions'}
              </h2>
              <div className="divide-y divide-[#EAE3D5]/12 border-y border-[#EAE3D5]/12">
                {guide.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                      >
                        <h3 className="font-['Playfair_Display'] text-[18px] sm:text-[20px] font-medium text-[#F5F1EA]">
                          {isPt ? faq.questionPt : faq.questionEn}
                        </h3>
                        <span
                          className={`material-symbols-outlined text-[20px] text-[#9E968B] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#C9A96E]' : ''
                          }`}
                        >
                          expand_more
                        </span>
                      </button>
                      {isOpen && (
                        <p className="pt-3 text-[14.5px] text-[#B8B0A4] leading-[1.7] max-w-[68ch]">
                          {isPt ? faq.answerPt : faq.answerEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Official EU & Portuguese Regulatory Citations */}
          <footer className="pt-8 border-t border-[#EAE3D5]/10 space-y-3 text-xs text-[#9E968B]">
            <h2 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#C9A96E]">
              {isPt
                ? 'Fontes Regulamentares & Referências Oficiais (UE / Portugal)'
                : 'Official EU & Portuguese Regulatory References'}
            </h2>
            <ul className="space-y-2">
              {SEO_EDITORIAL_GOVERNANCE.regulatorySources.map((src, idx) => (
                <li key={idx} className="flex flex-wrap items-baseline gap-2">
                  <span className="font-['JetBrains_Mono'] text-[11px] text-[#D6CFC4]">
                    {src.referenceCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#B8B0A4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors"
                  >
                    {isPt ? src.labelPt : src.labelEn}
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        </div>

        {/* Sticky Editorial Sidebar: AI Skin Analysis CTA + Internal Linking Mesh (4 cols) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
          <div className="p-6 bg-[#13110F] border border-[#C9A96E]/35 rounded-sm space-y-4">
            <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
              {isPt ? 'ORIENTAÇÃO PERSONALIZADA' : 'PERSONALIZED GUIDANCE'}
            </span>
            <h2 className="font-['Playfair_Display'] text-[22px] font-medium text-[#F5F1EA] leading-snug">
              {isPt
                ? 'Dúvidas sobre o que a sua pele precisa hoje?'
                : 'Unsure what your skin needs right now?'}
            </h2>
            <p className="text-xs text-[#B8B0A4] leading-[1.68]">
              {isPt
                ? 'Experimente a Análise Facial de Pele com IA gratuita ou o Questionário de Pele. Sem armazenamento da fotografia pela Seoul Glow e sem identificação facial.'
                : 'Try our free AI Facial Skin Analysis or Skin Questionnaire. Zero photo storage by Seoul Glow and no facial biometric identification.'}
            </p>
            <button
              type="button"
              onClick={onOpenSkinAnalysis}
              className="w-full py-3.5 px-5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>
                {isPt ? 'Fazer Análise Cosmética Gratuita' : 'Start Free Cosmetic Analysis'}
              </span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToCourse}
              className="w-full py-2 text-xs text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 transition-colors cursor-pointer"
            >
              {isPt
                ? 'Ver Mini-Curso de Aplicação em 4 Passos →'
                : 'View 4-Step Application Mini-Course →'}
            </button>
          </div>

          {/* Related Practical Guides */}
          <nav
            aria-label={isPt ? 'Outros guias práticos' : 'Related practical guides'}
            className="p-6 bg-[#110F0D] border border-[#EAE3D5]/10 rounded-sm space-y-4"
          >
            <h2 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#C9A96E]">
              {isPt ? 'Guias Relacionados Seoul Glow' : 'Related Seoul Glow Guides'}
            </h2>
            <ul className="divide-y divide-[#EAE3D5]/10 text-xs">
              {relatedGuides.map((g) => (
                <li key={g.slug} className="py-2.5 first:pt-0 last:pb-0">
                  <a
                    href={`/guias/${g.slug}`}
                    onClick={(e) =>
                      handleEditorialLinkClick(
                        e,
                        { kind: 'guide', slug: g.slug },
                        `/guias/${g.slug}`
                      )
                    }
                    className="block text-[#EAE3D5] hover:text-[#C9A96E] font-medium leading-snug transition-colors"
                  >
                    {isPt ? g.h1Pt : g.h1En}
                  </a>
                </li>
              ))}
              {relatedRoutines.map((r) => (
                <li key={r.slug} className="py-2.5">
                  <a
                    href={`/rotina/${r.slug}`}
                    onClick={(e) =>
                      handleEditorialLinkClick(
                        e,
                        { kind: 'routine', slug: r.slug },
                        `/rotina/${r.slug}`
                      )
                    }
                    className="block text-[#B8B0A4] hover:text-[#C9A96E] leading-snug transition-colors"
                  >
                    {isPt ? `Rotina: ${r.titlePt}` : `Routine: ${r.titleEn}`}
                  </a>
                </li>
              ))}
              {relatedIngredients.map((ing) => (
                <li key={ing.slug} className="py-2.5 last:pb-0">
                  <a
                    href={`/ingrediente/${ing.slug}`}
                    onClick={(e) =>
                      handleEditorialLinkClick(
                        e,
                        { kind: 'ingredient', slug: ing.slug },
                        `/ingrediente/${ing.slug}`
                      )
                    }
                    className="block text-[#9E968B] hover:text-[#C9A96E] leading-snug transition-colors"
                  >
                    INCI: {isPt ? ing.namePt : ing.nameEn}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </article>
  );
};

interface StorefrontNotFoundPageProps {
  onBackHome: () => void;
  onSelectEditorial: (next: SeoEditorialViewTarget) => void;
  onNavigateToCourse: () => void;
  onOpenSkinAnalysis: () => void;
}

export const StorefrontNotFoundPage: React.FC<StorefrontNotFoundPageProps> = ({
  onBackHome,
  onSelectEditorial,
  onNavigateToCourse,
  onOpenSkinAnalysis,
}) => {
  const { language } = useLanguage();
  const isPt = language === 'pt';

  return (
    <section className="max-w-[1040px] mx-auto px-4 sm:px-8 lg:px-12 py-16 lg:py-24 space-y-10">
      <div className="space-y-4 pb-8 border-b border-[#EAE3D5]/10">
        <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.2em] text-[#C9A96E]">
          HTTP 404 · {isPt ? 'ENDEREÇO NÃO ENCONTRADO' : 'PAGE NOT FOUND'}
        </span>
        <h1 className="font-['Playfair_Display'] text-[32px] sm:text-[42px] font-medium text-[#F5F1EA] leading-tight">
          {isPt
            ? 'Página não encontrada (404)'
            : 'We could not find that page (404)'}
        </h1>
        <p className="text-[15px] text-[#B8B0A4] max-w-[60ch] leading-[1.7]">
          {isPt
            ? 'O endereço que procurou não existe ou foi atualizado. Explore abaixo a coleção de cosmética coreana autêntica, a Análise Facial com IA gratuita ou os nossos guias práticos em português.'
            : 'The link you followed may be outdated or mistyped. Explore our curated K-Beauty collection, free AI Facial Skin Analysis, or practical guides below.'}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-3">
          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-3.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer"
          >
            {isPt ? 'Voltar ao Catálogo Seoul Glow' : 'Return to Storefront'}
          </button>
          <button
            type="button"
            onClick={onOpenSkinAnalysis}
            className="px-5 py-3.5 bg-[#13110F] hover:bg-[#1A1714] text-[#F5F1EA] border border-[#EAE3D5]/15 text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer"
          >
            {isPt ? 'Análise Facial com IA Gratuita' : 'Free AI Skin Analysis'}
          </button>
          <button
            type="button"
            onClick={onNavigateToCourse}
            className="text-xs text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-4 cursor-pointer"
          >
            {isPt ? 'Mini-Curso Glass Skin (4 Passos)' : 'Glass Skin Mini-Course'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.16em] text-[#C9A96E]">
          {isPt
            ? 'Guias Práticos Mais Consultados em Portugal'
            : 'Most Read K-Beauty Guides'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEO_PILLAR_GUIDES.map((g) => (
            <a
              key={g.slug}
              href={`/guias/${g.slug}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  pushPublicSeoPath(`/guias/${g.slug}`);
                  onSelectEditorial({ kind: 'guide', slug: g.slug });
                }
              }}
              className="p-5 bg-[#13110F] border border-[#EAE3D5]/10 hover:border-[#C9A96E]/45 rounded-sm transition-colors space-y-1.5 block"
            >
              <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#9E968B]">
                {isPt ? g.categoryTagPt : g.categoryTagEn}
              </span>
              <span className="block font-['Playfair_Display'] text-[18px] text-[#F5F1EA]">
                {isPt ? g.h1Pt : g.h1En}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
