import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { ViewMode, CartItem, Product, InfluenceCampaign } from './types';
import { Sidebar } from './components/Sidebar';
import { CommandCenterView } from './components/influence/CommandCenterView';
import { DiscoverView } from './components/influence/DiscoverView';
import { ContentFactoryView } from './components/influence/ContentFactoryView';
import { InfluencerNetworkView } from './components/influence/InfluencerNetworkView';
import { PublishingView } from './components/influence/PublishingView';
import { ConversionView } from './components/influence/ConversionView';
import { LearningView } from './components/influence/LearningView';
import { CampaignStudioModal } from './components/influence/CampaignStudioModal';
import { OverviewView } from './components/OverviewView';
import { RetailView } from './components/RetailView';
import { Footer } from './components/Footer';
import { TopNavRetail } from './components/TopNavRetail';
import { TrendScoutView } from './components/TrendScoutView';
import { ProductManagementView } from './components/ProductManagementView';
import { SupplierIntelView } from './components/SupplierIntelView';
import { ComplianceView } from './components/ComplianceView';
import { AIAgentStatusView } from './components/AIAgentStatusView';
import { SettingsView } from './components/SettingsView';
import { CourseView } from './components/course/CourseView';
import { RunAnalysisModal } from './components/RunAnalysisModal';
import { SkinAnalysisModal } from './components/SkinAnalysisModal';
import { CartDrawer } from './components/CartDrawer';
import { PRODUCTS } from './data/mockData';
import { dataIntegrityService } from './services/dataIntegrityService';
import { LanguageToggle } from './components/LanguageToggle';
import { SocialMediaGeneratorModal } from './components/SocialMediaGeneratorModal';
import { EuropeanSuppliersModal } from './components/EuropeanSuppliersModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { AdminAccessGate } from './components/AdminAccessGate';
import { auth, isAuthorizedAdminEmail } from './services/firebase';
import { useLanguage } from './context/LanguageContext';
import { pushPublicSeoPath, syncClientSeoForPath } from './utils/seoClientManager';

const PUBLIC_LP_ONLY_ENV =
  String((import.meta as any).env?.VITE_PUBLIC_LP_ONLY || '')
    .trim()
    .toLowerCase() === 'true';

function checkIsB2BLocation(): boolean {
  if (PUBLIC_LP_ONLY_ENV || typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  if (host.startsWith('b2b.') || host.startsWith('admin.')) {
    return true;
  }
  const pathname = window.location.pathname.toLowerCase();
  if (
    pathname === '/b2b' ||
    pathname.startsWith('/b2b/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/')
  ) {
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('b2b') === '1' || params.get('admin') === '1';
}

export default function App() {
  const { language } = useLanguage();
  const [isB2BRoute, setIsB2BRoute] = useState<boolean>(() => checkIsB2BLocation());
  const [currentView, setCurrentView] = useState<ViewMode>(() =>
    checkIsB2BLocation() ? 'overview' : 'retail'
  );
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [analysisInitialQuery, setAnalysisInitialQuery] = useState('PDRN Salmon DNA');
  const [isSkinAnalysisOpen, setIsSkinAnalysisOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const pathMatch = window.location.pathname.toLowerCase().replace(/\/+$/, '') === '/analise-facial-ia';
    const params = new URLSearchParams(window.location.search);
    const hasCompareParam = Boolean(params.get('compare') || params.get('analise') || params.get('ref')?.includes('share'));
    return pathMatch || hasCompareParam;
  });
  const [isSuppliersModalOpen, setIsSuppliersModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSocialMediaOpen, setIsSocialMediaOpen] = useState(false);
  const [socialMediaInitialProduct, setSocialMediaInitialProduct] = useState('PDRN Salmon DNA Dermal Serum');
  const [selectedTrendId, setSelectedTrendId] = useState('trend-1');
  const [retailSearchQuery, setRetailSearchQuery] = useState('');
  const [retailCategory, setRetailCategory] = useState('All');

  // Listen to Firebase Auth state for private B2B access
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync browser back/forward navigation between / (Public LP) and /b2b (Private Backoffice)
  useEffect(() => {
    const handlePopState = () => {
      const b2b = checkIsB2BLocation();
      setIsB2BRoute(b2b);
      setCurrentView((prev) => {
        if (!b2b) return 'retail';
        return prev === 'retail' ? 'overview' : prev;
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Ensure search engines never index /b2b or /admin, and sync public SEO metadata on B2C routes
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (isB2BRoute) {
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'robots';
        document.head.appendChild(meta);
      }
      meta.content = 'noindex, nofollow';
    } else {
      syncClientSeoForPath(window.location.pathname);
    }
  }, [isB2BRoute]);

  useEffect(() => {
    if (isB2BRoute || typeof window === 'undefined') return;
    const currentClean = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    if (isSkinAnalysisOpen && currentClean === '/') {
      pushPublicSeoPath('/analise-facial-ia');
    } else if (!isSkinAnalysisOpen && currentClean === '/analise-facial-ia') {
      pushPublicSeoPath('/');
    }
  }, [isSkinAnalysisOpen, isB2BRoute]);

  const isAdminSession =
    Boolean(authUser) &&
    authUser?.emailVerified === true &&
    isAuthorizedAdminEmail(authUser?.email);

  const navigateToPublicLP = () => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      if (!host.startsWith('b2b.') && !host.startsWith('admin.')) {
        window.history.pushState({}, '', '/');
      }
    }
    setIsB2BRoute(false);
    setCurrentView('retail');
  };

  const navigateToPrivateB2B = () => {
    if (PUBLIC_LP_ONLY_ENV) return;
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      if (!host.startsWith('b2b.') && !host.startsWith('admin.')) {
        window.history.pushState({}, '', '/b2b');
      }
    }
    setIsB2BRoute(true);
    setCurrentView((prev) => (prev === 'retail' ? 'overview' : prev));
  };

  // Owner quick keyboard shortcut (Alt + B or Ctrl + Shift + B) to toggle Backoffice (/b2b)
  useEffect(() => {
    if (PUBLIC_LP_ONLY_ENV) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping) return;

      const isAltB = e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'b';
      const isCtrlShiftB = (e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'b';
      if (isAltB || isCtrlShiftB) {
        e.preventDefault();
        if (isB2BRoute && currentView !== 'retail') {
          navigateToPublicLP();
        } else {
          navigateToPrivateB2B();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isB2BRoute, currentView]);

  const handleAdminSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore signOut error
    }
    navigateToPublicLP();
  };

  // Campaign Studio Modal State
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [campaignModalOppId, setCampaignModalOppId] = useState<string | undefined>(undefined);

  const openCampaignModal = (oppId?: string) => {
    setCampaignModalOppId(oppId);
    setIsCampaignModalOpen(true);
  };

  const handleCampaignCreated = (_newCamp: InfluenceCampaign) => {
    setCurrentView('publish');
  };

  // Initial cart with 1 default item from unified catalog
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const list = dataIntegrityService.getProducts();
    const item = list.length > 0 ? list[0] : PRODUCTS[0];
    return [{ product: item, quantity: 1 }];
  });

  // Keep existing cart items synchronized in real-time when products/prices are edited in the Admin
  useEffect(() => {
    const unsubscribe = dataIntegrityService.subscribe((products) => {
      setCartItems((prevItems) => {
        let changed = false;
        const updated = prevItems.map((item) => {
          const fresh = products.find((p) => p.id === item.product.id);
          if (
            fresh &&
            (fresh.price !== item.product.price ||
              fresh.name !== item.product.name ||
              fresh.image !== item.product.image ||
              fresh.stock !== item.product.stock ||
              fresh.wholesaleCost !== item.product.wholesaleCost)
          ) {
            changed = true;
            return { ...item, product: fresh };
          }
          return item;
        });
        return changed ? updated : prevItems;
      });
    });
    return () => unsubscribe();
  }, []);

  // Auto-open cart drawer and notify user if navigating to /checkout or with sales agent coupon link
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const hasCoupon = Boolean(params.get('coupon') || params.get('cupom'));
    const isCheckoutPath = path === '/checkout' || path.startsWith('/checkout/');
    if (isCheckoutPath || hasCoupon) {
      setIsCartOpen(true);
    }
  }, []);

  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const [bundleDiscountActive, setBundleDiscountActive] = useState(false);

  const handleAddRoutineBundle = (productsToAdd: Product[]) => {
    setCartItems((prev) => {
      const updated = [...prev];
      for (const prod of productsToAdd) {
        const idx = updated.findIndex((item) => item.product.id === prod.id);
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], quantity: Math.max(1, updated[idx].quantity) };
        } else {
          updated.push({ product: prod, quantity: 1 });
        }
      }
      return updated;
    });
    setBundleDiscountActive(true);
    setTimeout(() => setIsCartOpen(true), 350);
  };

  const handleClearCart = () => {
    setCartItems([]);
    setBundleDiscountActive(false);
  };

  const openAnalysisWithQuery = (query?: string) => {
    if (query) setAnalysisInitialQuery(query);
    setIsAnalysisModalOpen(true);
  };

  const [checkoutBanner, setCheckoutBanner] = useState<{
    tone: 'paid' | 'voucher' | 'cancelled';
    title: string;
    detail: string;
  } | null>(null);

  // Verify Stripe Checkout return parameters server-side before clearing cart or showing confirmation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const checkoutParam = params.get('checkout');
    const legacySuccess = params.get('checkout_success');
    const legacyCanceled = params.get('checkout_canceled');
    const sessionId = params.get('session_id') || '';
    const orderId = params.get('order_id') || '';

    if (!checkoutParam && !legacySuccess && !legacyCanceled) return;

    const cleanSearchUrl = () => {
      const cleanPath = window.location.pathname || '/';
      window.history.replaceState({}, '', cleanPath);
    };

    if (checkoutParam === 'cancelled' || legacyCanceled === 'true') {
      setCheckoutBanner({
        tone: 'cancelled',
        title: 'Pagamento não concluído',
        detail:
          'A sessão de pagamento foi cancelada. Os seus cuidados permanecem guardados em segurança no cesto.',
      });
      cleanSearchUrl();
      return;
    }

    if (checkoutParam === 'success' || legacySuccess === 'true') {
      if (sessionId && sessionId.startsWith('cs_')) {
        fetch(
          `/api/checkout/verify-session?session_id=${encodeURIComponent(
            sessionId
          )}&order_id=${encodeURIComponent(orderId)}`
        )
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data?.verified && data.settlementStatus === 'PAID') {
              handleClearCart();
              setCheckoutBanner({
                tone: 'paid',
                title: `Pagamento confirmado · Encomenda ${data.orderId || orderId}`,
                detail:
                  'Recebemos a confirmação segura do Stripe. A sua encomenda entrou em preparação para expedição.',
              });
            } else if (data?.verified && data.settlementStatus === 'AWAITING_VOUCHER') {
              handleClearCart();
              setCheckoutBanner({
                tone: 'voucher',
                title: `Referência Multibanco emitida · Encomenda ${data.orderId || orderId}`,
                detail:
                  'A sua encomenda está reservada e será expedida automaticamente assim que o Stripe confirmar a liquidação da referência Multibanco.',
              });
            }
          })
          .catch(() => {
            // Silent guard: never mark paid without server verification
          })
          .finally(() => {
            cleanSearchUrl();
          });
      } else {
        cleanSearchUrl();
      }
    }
  }, []);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // ============================================================================
  // 1. PUBLIC DOMAIN / LANDING PAGE MODE (100% Pure B2C Storefront — Zero B2B)
  // ============================================================================
  if (!isB2BRoute || currentView === 'retail') {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#0C0B0A] text-[#F5F1EA] font-['Plus_Jakarta_Sans'] selection:bg-[#C9A96E]/30 selection:text-[#F5F1EA]">
        <TopNavRetail
          currentCategory={retailCategory}
          onSelectCategory={(cat) => setRetailCategory(cat)}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenSkinAnalysis={() => setIsSkinAnalysisOpen(true)}
          searchQuery={retailSearchQuery}
          onSearchChange={(q) => setRetailSearchQuery(q)}
          isAdminSession={isAdminSession && !PUBLIC_LP_ONLY_ENV}
          onOpenAdminPanel={navigateToPrivateB2B}
        />

        {checkoutBanner && (
          <div className="pt-24 px-4 sm:px-8 lg:px-12 bg-[#0C0B0A]">
            <div className="max-w-[1380px] mx-auto mt-3 px-5 py-4 rounded-sm border border-[#C9A96E]/40 bg-[#151310] flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-['Playfair_Display'] text-[16px] font-medium text-[#F5F1EA]">
                  {checkoutBanner.title}
                </p>
                <p className="text-[13px] text-[#B8B0A4] leading-relaxed">
                  {checkoutBanner.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutBanner(null)}
                className="p-1 text-[#9E968B] hover:text-[#F5F1EA] transition-colors cursor-pointer shrink-0"
                aria-label="Fechar aviso"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          <RetailView
            onOpenSkinAnalysis={() => setIsSkinAnalysisOpen(true)}
            onAddToCart={handleAddToCart}
            searchQuery={retailSearchQuery}
            selectedCategory={retailCategory}
            onSelectCategory={(cat) => setRetailCategory(cat)}
          />
        </main>

        <Footer onOpenAdminPanel={!PUBLIC_LP_ONLY_ENV ? navigateToPrivateB2B : undefined} />

        <SkinAnalysisModal
          isOpen={isSkinAnalysisOpen}
          onClose={() => setIsSkinAnalysisOpen(false)}
          onAddToCart={handleAddToCart}
          onAddRoutineBundle={handleAddRoutineBundle}
          onInspectProduct={(prod) => {
            setIsSkinAnalysisOpen(false);
            const slugMap: Record<string, string> = {
              'prod-1': 'luminous-essence',
              'prod-2': 'barrier-comfort-cream',
              'prod-3': 'pure-petal-cleansing-oil',
              'prod-4': 'sheer-defense-sunscreen-spf50',
              'prod-5': 'pore-refining-bha-toner',
              'prod-6': 'multi-peptide-firming-eye-cream',
              'prod-7': 'centella-calming-ampoule',
            };
            const rawSlug =
              slugMap[prod.id] ||
              (prod as any).slug ||
              prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
              prod.id;
            window.history.pushState(null, '', `/produto/${rawSlug}`);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        />

        <PWAInstallBanner />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          bundleDiscountActive={bundleDiscountActive}
        />
      </div>
    );
  }

  // ============================================================================
  // 2. PRIVATE B2B BACKOFFICE GATE (/b2b, /admin, or b2b.* subdomain)
  // ============================================================================
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-zinc-400 font-['Geist'] text-xs">
        A verificar sessão segura...
      </div>
    );
  }

  if (!isAdminSession) {
    return (
      <AdminAccessGate
        currentUser={authUser}
        onExitToPublicStore={navigateToPublicLP}
      />
    );
  }

  // ============================================================================
  // 3. AUTHENTICATED PRIVATE B2B INTELLIGENCE & BACKOFFICE DASHBOARD
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-['Geist'] selection:bg-[#d4af37] selection:text-black">
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onSelectView={(v) => {
          if (v === 'retail') {
            navigateToPublicLP();
          } else {
            setCurrentView(v);
          }
        }}
        onOpenAnalysisModal={() => openAnalysisWithQuery()}
        onOpenSocialModal={(prod) => {
          if (prod) setSocialMediaInitialProduct(prod);
          setIsSocialMediaOpen(true);
        }}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Unified Top Header Bar (Desktop & Mobile) */}
        <header className="sticky top-0 z-30 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3 flex items-center justify-between transition-all">
          {/* Left: Mobile menu button & Live Status */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-lg text-zinc-300 hover:bg-zinc-900 md:hidden cursor-pointer"
              aria-label="Open Navigation"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider hidden sm:inline">
                {language === 'pt' ? 'Backoffice Privado B2B' : 'Private B2B Backoffice'}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hidden lg:inline">
                {language === 'pt' ? 'Reg. UE 1223/2009' : 'EU Reg. 1223/2009'}
              </span>
            </div>
          </div>

          {/* Center Brand on Mobile */}
          <div className="md:hidden">
            <h1 className="font-['Playfair_Display'] text-[17px] font-bold text-white tracking-wide">
              Seoul Glow
            </h1>
          </div>

          {/* Right: B2B Actions, Suppliers Directory, Language Switcher & Public LP Preview */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* EU Suppliers Directory (Moved exclusively into Private B2B Backoffice!) */}
            <button
              type="button"
              id="btn-b2b-eu-suppliers"
              onClick={() => setIsSuppliersModalOpen(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/35 transition-all cursor-pointer"
              title="Diretório Privado de Fornecedores Europeus (CPNP)"
            >
              <span>🇪🇺</span>
              <span className="hidden xl:inline">Fornecedores UE</span>
            </button>

            {/* Social Media Generator Button */}
            <button
              type="button"
              id="btn-top-social-media"
              onClick={() => setIsSocialMediaOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#d4af37] bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 transition-all cursor-pointer shadow-xs"
              title={language === 'pt' ? 'Gerar Posts e Anúncios Virais com IA' : 'Generate Viral Media with AI'}
            >
              <span className="material-symbols-outlined text-[15px]">campaign</span>
              <span>{language === 'pt' ? 'Criar Anúncios IA' : 'Viral Ads AI'}</span>
            </button>

            {/* AI Analysis Quick Launcher */}
            <button
              type="button"
              id="btn-top-analysis"
              onClick={() => openAnalysisWithQuery()}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-white/10 transition-all cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-[15px] text-[#d4af37]">psychology</span>
              <span>{language === 'pt' ? 'Nova Análise' : 'Run Analysis'}</span>
            </button>

            {/* Language Switcher Pill */}
            <LanguageToggle variant="pill" />

            {/* Switch to Public Storefront / Landing Page */}
            <button
              type="button"
              id="btn-switch-storefront"
              onClick={navigateToPublicLP}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#d4af37] text-black hover:bg-[#c5a028] transition-all shadow-md cursor-pointer group"
              title={language === 'pt' ? 'Ver Landing Page Pública (/)' : 'View Public Storefront (/)'}
            >
              <span className="material-symbols-outlined text-[16px] group-hover:rotate-12 transition-transform">
                storefront
              </span>
              <span className="hidden sm:inline">
                {language === 'pt' ? 'Ver Loja Pública' : 'Storefront'}
              </span>
            </button>

            {/* Admin Sign Out */}
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 border border-white/10 transition-colors cursor-pointer"
              title="Terminar sessão de administração"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 p-4 md:p-8 lg:p-10">
          {currentView === 'home' && (
            <CommandCenterView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
              onSelectTrend={(trendId) => {
                setSelectedTrendId(trendId);
                setCurrentView('discover');
              }}
            />
          )}

          {currentView === 'discover' && (
            <DiscoverView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'create' && (
            <ContentFactoryView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'influence' && (
            <InfluencerNetworkView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'publish' && (
            <PublishingView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'sell' && (
            <ConversionView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'learn' && (
            <LearningView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenCampaignModal={openCampaignModal}
            />
          )}

          {currentView === 'overview' && (
            <OverviewView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={() => openAnalysisWithQuery('PDRN Salmon DNA')}
              onOpenSocialModal={(prod) => {
                if (prod) setSocialMediaInitialProduct(prod);
                setIsSocialMediaOpen(true);
              }}
              onSelectTrend={(trendId) => {
                setSelectedTrendId(trendId);
                setCurrentView('trend-scout');
              }}
            />
          )}

          {currentView === 'trend-scout' && (
            <TrendScoutView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={openAnalysisWithQuery}
              onOpenSocialModal={(prod) => {
                if (prod) setSocialMediaInitialProduct(prod);
                setIsSocialMediaOpen(true);
              }}
              selectedTrendId={selectedTrendId}
              onSelectTrendId={(id) => setSelectedTrendId(id)}
            />
          )}

          {currentView === 'product-mgmt' && (
            <ProductManagementView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={() => openAnalysisWithQuery('Margin & Landed Cost Analysis')}
              onOpenSocialModal={(prod) => {
                if (prod) setSocialMediaInitialProduct(prod);
                setIsSocialMediaOpen(true);
              }}
            />
          )}

          {currentView === 'supplier-intel' && (
            <SupplierIntelView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={openAnalysisWithQuery}
            />
          )}

          {currentView === 'compliance' && (
            <ComplianceView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={openAnalysisWithQuery}
            />
          )}

          {currentView === 'ai-agents' && (
            <AIAgentStatusView
              onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))}
              onOpenAnalysisModal={openAnalysisWithQuery}
            />
          )}

          {currentView === 'curso' && (
            <CourseView onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))} />
          )}

          {currentView === 'settings' && (
            <SettingsView onNavigate={(v) => (v === 'retail' ? navigateToPublicLP() : setCurrentView(v))} />
          )}
        </main>
      </div>

      {/* Global AI Intelligence Analysis Modal */}
      <RunAnalysisModal
        isOpen={isAnalysisModalOpen}
        onClose={() => setIsAnalysisModalOpen(false)}
        initialQuery={analysisInitialQuery}
      />

      {/* Social Media & Creative Viral Studio Modal */}
      <SocialMediaGeneratorModal
        isOpen={isSocialMediaOpen}
        onClose={() => setIsSocialMediaOpen(false)}
        initialProduct={socialMediaInitialProduct}
      />

      {/* Campaign Studio End-to-End Modal */}
      <CampaignStudioModal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        initialOpportunityId={campaignModalOppId}
        onCampaignCreated={handleCampaignCreated}
      />

      {/* European Legalized Suppliers Directory Modal (Private B2B Only) */}
      <EuropeanSuppliersModal
        isOpen={isSuppliersModalOpen}
        onClose={() => setIsSuppliersModalOpen(false)}
      />

      {/* Mobile PWA Install Banner */}
      <PWAInstallBanner />
    </div>
  );
}


