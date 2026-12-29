import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { dataIntegrityService } from '../services/dataIntegrityService';
import { isCpnpVerified } from '../services/geminiService';
import {
  LP_EDITORIAL_IMAGES,
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';
import { GlassSkinApplicationCourse } from './GlassSkinApplicationCourse';
import { RoutineParallelTranslator } from './RoutineParallelTranslator';
import { OrganicSeoHubSection, SeoHubTab } from './OrganicSeoHubSection';
import { ProductDetailPage } from './ProductDetailPage';
import {
  SeoEditorialPage,
  StorefrontNotFoundPage,
  SeoEditorialViewTarget,
} from './SeoEditorialPage';
import {
  getSeoProductById,
  getSeoProductBySlug,
  getSeoRoutineBySlug,
  getSeoIngredientBySlug,
  getSeoPillarGuideBySlug,
} from '../data/seoKnowledgeGraph';
import { pushPublicSeoPath, syncClientSeoForPath } from '../utils/seoClientManager';

interface RetailViewProps {
  onOpenSkinAnalysis: () => void;
  onAddToCart: (product: Product) => void;
  searchQuery: string;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export const RetailView: React.FC<RetailViewProps> = ({
  onOpenSkinAnalysis,
  onAddToCart,
  searchQuery,
  selectedCategory: controlledCategory,
  onSelectCategory,
}) => {
  const [productsList, setProductsList] = useState<Product[]>(() =>
    dataIntegrityService.getProducts()
  );
  const [internalCategory, setInternalCategory] = useState<string>('All');
  const selectedCategory = controlledCategory ?? internalCategory;

  const handleSelectCategory = (cat: string) => {
    setInternalCategory(cat);
    if (onSelectCategory) onSelectCategory(cat);
  };

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editorialTarget, setEditorialTarget] = useState<SeoEditorialViewTarget | null>(null);
  const [isNotFoundRoute, setIsNotFoundRoute] = useState<boolean>(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [seoHubTab, setSeoHubTab] = useState<SeoHubTab>('guides');
  const [seoRoutineSlug, setSeoRoutineSlug] = useState<string | undefined>(undefined);
  const [seoIngredientSlug, setSeoIngredientSlug] = useState<string | undefined>(undefined);
  const { t, language, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  useEffect(() => {
    const unsub = dataIntegrityService.subscribe(() => {
      setProductsList(dataIntegrityService.getProducts());
    });
    return unsub;
  }, []);

  // Hydrate deep-linked SEO routes (/produto(s)/:slug, /guias/:slug, /rotina(s)/:slug, /ingrediente(s)/:slug, /guia-glass-skin, /curso-k-beauty, /analise-facial-ia, and true 404)
  useEffect(() => {
    const applyRouteFromLocation = () => {
      if (typeof window === 'undefined') return;
      const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
      const lower = rawPath.toLowerCase();

      syncClientSeoForPath(rawPath);

      if (lower === '/') {
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(false);
        return;
      }

      if (lower.startsWith('/produto/') || lower.startsWith('/produtos/')) {
        const slug = lower.startsWith('/produtos/')
          ? lower.slice('/produtos/'.length)
          : lower.slice('/produto/'.length);
        const seoProd = getSeoProductBySlug(slug);
        const found =
          (seoProd ? productsList.find((p) => p.id === seoProd.id) : null) ||
          productsList.find(
            (p) =>
              p.id === slug ||
              (p.slug && p.slug === slug) ||
              p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
          );
        if (found) {
          setSelectedProduct(found);
          setEditorialTarget(null);
          setIsNotFoundRoute(false);
          return;
        }
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(true);
        return;
      }

      if (lower.startsWith('/guias/') || lower.startsWith('/guia/')) {
        const slug = lower.startsWith('/guias/')
          ? lower.slice('/guias/'.length)
          : lower.slice('/guia/'.length);
        const guide = getSeoPillarGuideBySlug(slug);
        if (guide) {
          setSelectedProduct(null);
          setIsNotFoundRoute(false);
          setEditorialTarget({ kind: 'guide', slug: guide.slug });
          return;
        }
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(true);
        return;
      }

      if (lower.startsWith('/rotina/') || lower.startsWith('/rotinas/')) {
        const slug = lower.startsWith('/rotinas/')
          ? lower.slice('/rotinas/'.length)
          : lower.slice('/rotina/'.length);
        const routine = getSeoRoutineBySlug(slug);
        if (routine) {
          setSelectedProduct(null);
          setIsNotFoundRoute(false);
          setSeoRoutineSlug(routine.slug);
          setEditorialTarget({ kind: 'routine', slug: routine.slug });
          return;
        }
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(true);
        return;
      }

      if (lower.startsWith('/ingrediente/') || lower.startsWith('/ingredientes/')) {
        const slug = lower.startsWith('/ingredientes/')
          ? lower.slice('/ingredientes/'.length)
          : lower.slice('/ingrediente/'.length);
        const ing = getSeoIngredientBySlug(slug);
        if (ing) {
          setSelectedProduct(null);
          setIsNotFoundRoute(false);
          setSeoIngredientSlug(ing.slug);
          setEditorialTarget({ kind: 'ingredient', slug: ing.slug });
          return;
        }
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(true);
        return;
      }

      if (lower === '/guia-glass-skin' || lower === '/curso-k-beauty') {
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(false);
        setTimeout(() => {
          document
            .getElementById('guia-aplicacao')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return;
      }

      if (lower === '/tradutor-k-beauty' || lower === '/equivalente-k-beauty') {
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(false);
        setTimeout(() => {
          document
            .getElementById('tradutor-rotina')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return;
      }

      if (lower === '/analise-facial-ia') {
        setSelectedProduct(null);
        setEditorialTarget(null);
        setIsNotFoundRoute(false);
        return;
      }

      // Any unrecognized route renders the true 404 storefront page
      setSelectedProduct(null);
      setEditorialTarget(null);
      setIsNotFoundRoute(true);
    };

    applyRouteFromLocation();
    window.addEventListener('popstate', applyRouteFromLocation);
    window.addEventListener('seoulglow:routechange', applyRouteFromLocation);
    return () => {
      window.removeEventListener('popstate', applyRouteFromLocation);
      window.removeEventListener('seoulglow:routechange', applyRouteFromLocation);
    };
  }, [productsList]);

  // Return to filtered collection if user types in the top search bar while viewing a subpage
  useEffect(() => {
    if (
      searchQuery.trim() !== '' &&
      (selectedProduct !== null || editorialTarget !== null || isNotFoundRoute)
    ) {
      setSelectedProduct(null);
      setEditorialTarget(null);
      setIsNotFoundRoute(false);
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        pushPublicSeoPath('/');
      }
    }
  }, [searchQuery, selectedProduct, editorialTarget, isNotFoundRoute]);

  const handleOpenProductPage = (product: Product) => {
    setEditorialTarget(null);
    setIsNotFoundRoute(false);
    setSelectedProduct(product);
    const seoProd = getSeoProductById(product.id);
    const slug = seoProd
      ? seoProd.slug
      : ((product as any).slug || product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    pushPublicSeoPath(`/produto/${slug}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToCollection = (categoryFilter?: string) => {
    setSelectedProduct(null);
    setEditorialTarget(null);
    setIsNotFoundRoute(false);
    if (categoryFilter) {
      handleSelectCategory(categoryFilter);
    }
    pushPublicSeoPath('/');
    setTimeout(() => {
      document.getElementById('colecao')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleOpenEditorialPage = (target: SeoEditorialViewTarget) => {
    setSelectedProduct(null);
    setIsNotFoundRoute(false);
    setEditorialTarget(target);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateFromPdpToRoutine = (routineSlug: string) => {
    setSelectedProduct(null);
    setIsNotFoundRoute(false);
    setSeoHubTab('routines');
    setSeoRoutineSlug(routineSlug);
    setEditorialTarget({ kind: 'routine', slug: routineSlug });
    pushPublicSeoPath(`/rotina/${routineSlug}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateFromPdpToIngredient = (ingredientSlug: string) => {
    setSelectedProduct(null);
    setIsNotFoundRoute(false);
    setSeoHubTab('ingredients');
    setSeoIngredientSlug(ingredientSlug);
    setEditorialTarget({ kind: 'ingredient', slug: ingredientSlug });
    pushPublicSeoPath(`/ingrediente/${ingredientSlug}`);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateFromPdpToCourse = () => {
    setSelectedProduct(null);
    setEditorialTarget(null);
    setIsNotFoundRoute(false);
    pushPublicSeoPath('/guia-glass-skin');
    setTimeout(() => {
      document
        .getElementById('guia-aplicacao')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleAddRoutineBundle = (routineProducts: Product[], routineTitle: string) => {
    for (const prod of routineProducts) {
      const lpImage = resolveLpProductImage(prod);
      onAddToCart({ ...prod, image: lpImage });
    }
    setAddedToast(
      isPt
        ? `${routineProducts.length} cuidados (${routineTitle}) adicionados ao cesto`
        : `${routineProducts.length} formulations added to your bag`
    );
    setTimeout(() => setAddedToast(null), 3200);
  };

  const categories = [
    { id: 'All', label: isPt ? 'Todos os Cuidados' : 'All Formulations' },
    { id: 'Serum', label: isPt ? 'Séruns & Essências' : 'Serums & Essences' },
    { id: 'Cream', label: isPt ? 'Cremes Hidratantes' : 'Barrier Creams' },
    { id: 'Cleanser', label: isPt ? 'Limpeza Botânica' : 'Botanical Cleansers' },
    { id: 'Sunscreen', label: isPt ? 'Proteção Solar FPS 50+' : 'Sun Protection SPF 50+' },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = productsList.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    if (!normalizedQuery) return matchesCategory;

    const seoProd = getSeoProductById(item.id);
    const matchesSearch =
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.brand.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.keyIngredients.some((ing) => ing.toLowerCase().includes(normalizedQuery)) ||
      Boolean(
        seoProd?.seoKeywordsPt.some((kw) => kw.toLowerCase().includes(normalizedQuery))
      );
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const lpImage = resolveLpProductImage(product);
    onAddToCart({ ...product, image: lpImage });
    setAddedToast(
      isPt
        ? `${product.name} adicionado ao cesto`
        : `${product.name} added to your bag`
    );
    setTimeout(() => setAddedToast(null), 2800);
  };

  const scrollToCollection = () => {
    const section = document.getElementById('colecao');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToCourse = () => {
    pushPublicSeoPath('/guia-glass-skin');
    const section = document.getElementById('guia-aplicacao');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTranslator = () => {
    pushPublicSeoPath('/tradutor-k-beauty');
    const section = document.getElementById('tradutor-rotina');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCardLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    product: Product
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleOpenProductPage(product);
  };

  return (
    <div className="bg-[#0C0B0A] text-[#F5F1EA] font-['Plus_Jakarta_Sans'] pt-24 selection:bg-[#C9A96E]/30 selection:text-[#F5F1EA]">
      <div>
        {/* Subtle Cart Confirmation Toast */}
        {addedToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#151311] text-[#F5F1EA] px-5 py-3.5 rounded-sm shadow-2xl flex items-center gap-3 border border-[#C9A96E]/50">
            <span className="material-symbols-outlined text-[#C9A96E] text-[19px]">
              shopping_bag
            </span>
            <span className="text-xs font-medium tracking-[0.02em]">{addedToast}</span>
          </div>
        )}

        {selectedProduct ? (
          <ProductDetailPage
            product={selectedProduct}
            seoEntry={getSeoProductById(selectedProduct.id)}
            allProducts={productsList}
            onBackToCollection={handleBackToCollection}
            onAddToCart={(prod) => handleAdd(prod)}
            onSelectProduct={handleOpenProductPage}
            onNavigateToRoutine={handleNavigateFromPdpToRoutine}
            onNavigateToIngredient={handleNavigateFromPdpToIngredient}
            onNavigateToCourse={handleNavigateFromPdpToCourse}
            onOpenSkinAnalysis={onOpenSkinAnalysis}
          />
        ) : editorialTarget ? (
          <SeoEditorialPage
            target={editorialTarget}
            allProducts={productsList}
            onBackHome={() => handleBackToCollection()}
            onSelectEditorial={handleOpenEditorialPage}
            onSelectProduct={handleOpenProductPage}
            onAddToCart={(prod) => handleAdd(prod)}
            onAddRoutineBundle={handleAddRoutineBundle}
            onNavigateToCourse={handleNavigateFromPdpToCourse}
            onOpenSkinAnalysis={onOpenSkinAnalysis}
          />
        ) : isNotFoundRoute ? (
          <StorefrontNotFoundPage
            onBackHome={() => handleBackToCollection()}
            onSelectEditorial={handleOpenEditorialPage}
            onNavigateToCourse={handleNavigateFromPdpToCourse}
            onOpenSkinAnalysis={onOpenSkinAnalysis}
          />
        ) : (
          <>

        {/* =====================================================================
            SECTION 1: ARCHITECTURAL SPLIT-SCREEN HERO (Editorial Proposition)
        ===================================================================== */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-16 lg:pt-10 lg:pb-24 border-b border-[#EAE3D5]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: High-Contrast Editorial Proposition */}
            <div className="lg:col-span-5 flex flex-col items-start text-left">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-7 h-px bg-[#C9A96E]" aria-hidden="true" />
                <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.2em] text-[#C9A96E]">
                  {isPt ? 'CURADORIA SEUL · PORTUGAL & UE' : 'SEOUL CURATION · PORTUGAL & EU'}
                </span>
              </div>

              <h1 className="font-['Playfair_Display'] text-[clamp(2.25rem,3.8vw,3.6rem)] font-medium text-[#F5F1EA] leading-[1.08] tracking-[-0.02em] mb-6 [text-wrap:balance]">
                {isPt
                  ? 'Análise Facial de Pele com IA & Rotinas Glass Skin'
                  : t('retail.hero.title')}
              </h1>

              <p className="text-[15px] sm:text-[16px] text-[#B8B0A4] leading-[1.68] max-w-[50ch] mb-9">
                {t('retail.hero.subtitle')}
              </p>

              {/* Single Primary CTA + Quiet Editorial Secondary Link */}
              <div className="flex flex-wrap items-center gap-5 w-full sm:w-auto mb-10">
                <button
                  type="button"
                  id="btn-start-analysis"
                  onClick={onOpenSkinAnalysis}
                  className="w-full sm:w-auto bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-[13px] font-semibold tracking-[0.08em] uppercase px-7 py-4 rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <span>{t('retail.hero.btn_diagnostic')}</span>
                  <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                </button>

                <button
                  type="button"
                  onClick={scrollToCollection}
                  className="text-[13px] font-medium text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-8 decoration-[#EAE3D5]/25 hover:decoration-[#C9A96E] transition-colors cursor-pointer py-2 whitespace-nowrap"
                >
                  {isPt ? 'Explorar a Coleção' : 'Explore Collection'}
                </button>

                <span className="text-[#6E675E] hidden sm:inline" aria-hidden="true">
                  ·
                </span>

                <button
                  type="button"
                  onClick={scrollToTranslator}
                  className="text-[13px] font-medium text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-8 decoration-[#EAE3D5]/25 hover:decoration-[#C9A96E] transition-colors cursor-pointer py-2 whitespace-nowrap"
                >
                  {isPt ? 'Qual o equivalente do teu creme?' : 'Match Your Current Cream'}
                </button>

                <span className="text-[#6E675E] hidden sm:inline" aria-hidden="true">
                  ·
                </span>

                <button
                  type="button"
                  onClick={scrollToCourse}
                  className="text-[13px] font-medium text-[#D6CFC4] hover:text-[#C9A96E] underline underline-offset-8 decoration-[#EAE3D5]/25 hover:decoration-[#C9A96E] transition-colors cursor-pointer py-2 whitespace-nowrap"
                >
                  {isPt ? 'Guia Prático' : 'Application Guide'}
                </button>
              </div>

              {/* Unboxed Provenance & EU Compliance Ledger */}
              <div className="w-full pt-6 border-t border-[#EAE3D5]/10 grid grid-cols-3 gap-4">
                <div>
                  <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.12em] text-[#C9A96E] mb-1">
                    {isPt ? 'Origem' : 'Origin'}
                  </span>
                  <span className="text-xs text-[#B8B0A4]">
                    {isPt ? 'Seul, Coreia do Sul' : 'Seoul, South Korea'}
                  </span>
                </div>
                <div>
                  <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.12em] text-[#C9A96E] mb-1">
                    {isPt ? 'Transparência' : 'Compliance'}
                  </span>
                  <span className="text-xs text-[#B8B0A4]">
                    {isPt ? 'INCI & Reg. UE 1223/2009' : 'Full INCI & EU 1223/2009'}
                  </span>
                </div>
                <div>
                  <span className="block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.12em] text-[#C9A96E] mb-1">
                    {isPt ? 'Expedição UE' : 'EU Delivery'}
                  </span>
                  <span className="text-xs text-[#B8B0A4] tabular-nums">
                    {isPt ? '2–5 Dias Úteis' : '2–5 Business Days'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Dominant 16:9 Nano Banana Campaign Frame */}
            <div className="lg:col-span-7">
              <figure className="relative overflow-hidden rounded-sm border border-[#EAE3D5]/12 bg-[#141210]">
                <div className="aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={LP_EDITORIAL_IMAGES.heroCampaign}
                    alt={
                      isPt
                        ? 'Bancada arquitetónica em pedra travertino em Seul com frascos de essência e creme hidratante coreano sob luz natural matinal'
                        : 'Architectural travertine vanity in Seoul featuring minimalist Korean essence and cream vessels in morning light'
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <figcaption className="px-4 sm:px-6 py-3.5 bg-[#12100E] border-t border-[#EAE3D5]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[11px] text-[#9E968B]">
                  <span className="font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#D6CFC4]">
                    {isPt
                      ? 'ESTÚDIO DE FORMULAÇÃO · FERMENTOS BOTÂNICOS & LÍPIDOS DE BARREIRA'
                      : 'FORMULATION ATELIER · BOTANICAL FERMENTS & BARRIER LIPIDS'}
                  </span>
                  <span>
                    {isPt
                      ? 'Orientação cosmética · Sem armazenamento pela Seoul Glow · Sem identificação facial'
                      : 'Cosmetic guidance · Zero Seoul Glow photo storage · No facial identification'}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* =====================================================================
            SECTION 2: FEATURED K-BEAUTY COLLECTION (3-Column Luxury Grid)
        ===================================================================== */}
        <section
          id="colecao"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 lg:py-24 scroll-mt-24"
        >
          {/* Editorial Section Header & Underline Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-10 border-b border-[#EAE3D5]/10">
            <div>
              <span className="block text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.2em] text-[#C9A96E] mb-2">
                {isPt ? 'CATÁLOGO SELECIONADO' : 'CURATED FORMULATIONS'}
              </span>
              <h2 className="font-['Playfair_Display'] text-[28px] sm:text-[34px] font-medium text-[#F5F1EA] tracking-[-0.015em]">
                {isPt ? 'Essenciais K-Beauty em Destaque' : 'Featured K-Beauty Essentials'}
              </h2>
              <p className="text-sm text-[#A8A196] mt-1.5 max-w-[58ch]">
                {isPt
                  ? 'Fórmulas coreanas selecionadas para hidratação, conforto da barreira cutânea e luminosidade diária, com rotulagem INCI transparente.'
                  : 'South Korean formulations curated for daily hydration, skin barrier comfort, and natural radiance.'}
              </p>
            </div>

            {/* Clean Underline Category Tabs (Zero Pill Clutter) */}
            <div className="flex items-center gap-6 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`relative pb-2 text-xs sm:text-[13px] tracking-[0.02em] whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-[#F5F1EA] font-semibold'
                        : 'text-[#9E968B] hover:text-[#EAE3D5]'
                    }`}
                  >
                    {cat.label}
                    {active && (
                      <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C9A96E]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center border border-[#EAE3D5]/10 bg-[#13110F] rounded-sm px-6">
              <p className="font-['Playfair_Display'] text-xl text-[#F5F1EA] mb-2">
                {isPt
                  ? 'Nenhum cuidado encontrado para esta pesquisa.'
                  : 'No formulations matched your search.'}
              </p>
              <p className="text-xs text-[#9E968B] mb-5">
                {isPt
                  ? 'Experimente limpar o filtro ou procurar por ingredientes como Centella, Galactomyces ou Ceramidas.'
                  : 'Try clearing the category filter or searching by ingredient.'}
              </p>
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className="px-5 py-2.5 bg-[#C9A96E] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm cursor-pointer"
              >
                {isPt ? 'Ver Toda a Coleção' : 'View Full Collection'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredProducts.map((product) => {
                const cpnpVerified = isCpnpVerified(product);
                const studioImage = resolveLpProductImage(product);
                const seoProd = getSeoProductById(product.id);
                const productHref = seoProd ? `/produto/${seoProd.slug}` : '/#colecao';

                // Strictly maximum 1 subtle rectangular tag per card
                const singleEditorialTag = cpnpVerified
                  ? isPt
                    ? 'NOTIFICADO CPNP'
                    : 'CPNP NOTIFIED'
                  : product.badge === 'Bestseller'
                  ? isPt
                    ? 'MAIS PROCURADO'
                    : 'BESTSELLER'
                  : null;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between bg-[#13110F] border border-[#EAE3D5]/10 hover:border-[#C9A96E]/45 rounded-sm transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <a
                      href={productHref}
                      onClick={(e) => handleCardLinkClick(e, product)}
                      className="block focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E]"
                    >
                      {/* 3:4 Studio Travertine Product Photograph (70% Card Weight) */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#191714] border-b border-[#EAE3D5]/8">
                        <img
                          src={studioImage}
                          alt={
                            isPt && seoProd
                              ? seoProd.imageAltPt
                              : `${product.brand} — ${product.name}`
                          }
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.currentTarget;
                            const fallback = resolveLpFallbackImage(product.category);
                            if (target.src !== fallback) {
                              target.src = fallback;
                            }
                          }}
                          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />

                        {singleEditorialTag && (
                          <span className="absolute top-3.5 left-3.5 bg-[#0C0B0A]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-['JetBrains_Mono'] tracking-[0.14em] uppercase text-[#EAE3D5] border border-[#EAE3D5]/15">
                            {singleEditorialTag}
                          </span>
                        )}
                      </div>

                      {/* Clean Metadata & Editorial Title */}
                      <div className="p-5 sm:p-6 pb-4">
                        <div className="flex items-center justify-between text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#9E968B] mb-2">
                          <span>{product.brand}</span>
                          <span className="tabular-nums">{product.volume}</span>
                        </div>

                        <h3 className="font-['Playfair_Display'] text-[21px] font-medium text-[#F5F1EA] group-hover:text-[#C9A96E] transition-colors leading-snug mb-2 line-clamp-1">
                          {product.name}
                        </h3>

                        <p className="text-[13px] text-[#A8A196] line-clamp-2 leading-[1.6]">
                          {product.description}
                        </p>
                      </div>
                    </a>

                    {/* Aligned Price Baseline & Single Primary Conversion Action */}
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 mt-auto">
                      <div className="pt-4 border-t border-[#EAE3D5]/10 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-['JetBrains_Mono'] tabular-nums text-[16px] font-medium text-[#F5F1EA]">
                            {formatPrice(product.price)}
                          </p>
                          <p className="text-[11px] font-['JetBrains_Mono'] tabular-nums text-[#8E867B] mt-0.5">
                            ★ {(product.rating ?? 0).toFixed(1)} · {product.reviewCount ?? 0}{' '}
                            {isPt ? 'avaliações' : 'reviews'}
                          </p>
                        </div>

                        {product.checkoutUrl ? (
                          <a
                            href={product.checkoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-4 py-2.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] font-semibold text-[11px] uppercase tracking-[0.08em] rounded-sm transition-colors whitespace-nowrap shrink-0"
                          >
                            {isPt ? 'Comprar' : 'Purchase'}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => handleAdd(product, e)}
                            className="px-4 py-2.5 bg-[#1D1A17] hover:bg-[#C9A96E] text-[#F5F1EA] hover:text-[#0C0B0A] border border-[#EAE3D5]/15 hover:border-[#C9A96E] font-semibold text-[11px] uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {isPt ? 'Adicionar' : 'Add to Bag'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* =====================================================================
            SECTION 2B: CURRENT ROUTINE / CREAM TO K-BEAUTY PARALLEL TRANSLATOR
        ===================================================================== */}
        <RoutineParallelTranslator
          products={productsList}
          onAddToCart={(product) => handleAdd(product)}
          onAddRoutineBundle={handleAddRoutineBundle}
          onInspectProduct={(product) => handleOpenProductPage(product)}
          onOpenSkinAnalysis={onOpenSkinAnalysis}
        />

        {/* =====================================================================
            SECTION 3: INSTRUCTIONAL DESIGN MINI-COURSE (VEO + NANO BANANA)
        ===================================================================== */}
        <GlassSkinApplicationCourse
          products={productsList}
          onAddToCart={(product) => handleAdd(product)}
          onInspectProduct={(product) => handleOpenProductPage(product)}
          onOpenSkinAnalysis={onOpenSkinAnalysis}
        />

        {/* =====================================================================
            SECTION 4: LONG-TAIL ORGANIC KNOWLEDGE & ROUTINE HUB (SEO + GEO)
        ===================================================================== */}
        <OrganicSeoHubSection
          products={productsList}
          initialTab={seoHubTab}
          initialRoutineSlug={seoRoutineSlug}
          initialIngredientSlug={seoIngredientSlug}
          onAddToCart={(product) => handleAdd(product)}
          onAddRoutineBundle={handleAddRoutineBundle}
          onInspectProduct={(product) => handleOpenProductPage(product)}
          onOpenEditorialPage={handleOpenEditorialPage}
          onOpenSkinAnalysis={onOpenSkinAnalysis}
        />
          </>
        )}
      </div>
    </div>
  );
};
