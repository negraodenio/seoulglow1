import React, { useState, useMemo, useEffect } from 'react';
import { 
  Supplier, 
  Product, 
  ProductTestItem, 
  SupplierType, 
  VerificationStatus,
  SupplierResearchStage,
  ApprovalRecord, 
  SupplierOption,
  UserRole
} from '../types';
import { 
  SUPPLIERS, 
  PRODUCTS, 
  PRODUCT_TESTS, 
  DIRECT_KOREA_OPPORTUNITIES, 
  PRIVATE_LABEL_OPPORTUNITIES,
  INITIAL_APPROVALS 
} from '../data/mockData';
import { calculateMicroStockEconomics } from '../services/geminiService';
import { useLanguage } from '../context/LanguageContext';
import { HumanApprovalModal } from './HumanApprovalModal';
import { DataIntegrityBadge } from './DataIntegrityBadge';
import { EvidenceDetailModal } from './EvidenceDetailModal';
import { TradegateActivationView } from './TradegateActivationView';
import { dataIntegrityService, WORKFLOW_STAGES } from '../services/dataIntegrityService';

interface SupplierIntelViewProps {
  onOpenAnalysisModal?: (query?: string) => void;
  onNavigateToTrend?: (trendId: string) => void;
}

export const SupplierIntelView: React.FC<SupplierIntelViewProps> = ({
  onOpenAnalysisModal,
}) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'discovery' | 'tradegate_activation' | 'compare' | 'testlab' | 'direct_korea' | 'calculator' | 'approvals' | 'integrations'>('discovery');
  
  // Sourcing & Suppliers dynamic state synced with persistence
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => dataIntegrityService.getSuppliers());
  const [role, setRoleState] = useState<UserRole>(() => dataIntegrityService.getRole());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedVerification, setSelectedVerification] = useState<string>('ALL');
  const [selectedScoreSupplier, setSelectedScoreSupplier] = useState<Supplier | null>(null);
  const [workflowErrorToast, setWorkflowErrorToast] = useState<string | null>(null);
  const [workflowSuccessToast, setWorkflowSuccessToast] = useState<string | null>(null);
  const [evidenceModalData, setEvidenceModalData] = useState<{
    isOpen: boolean;
    item?: any;
  }>({ isOpen: false });

  // Approvals State
  const [approvals, setApprovals] = useState<ApprovalRecord[]>(() => {
    const persisted = dataIntegrityService.getApprovals();
    return persisted.length > 0 ? persisted : INITIAL_APPROVALS;
  });

  // Subscribe to persistent store updates
  useEffect(() => {
    const unsubscribe = dataIntegrityService.subscribe(() => {
      setSuppliers(dataIntegrityService.getSuppliers());
      setApprovals(dataIntegrityService.getApprovals());
      setRoleState(dataIntegrityService.getRole());
    });
    return unsubscribe;
  }, []);

  const handleRoleChange = (newRole: UserRole) => {
    dataIntegrityService.setRole(newRole);
    setRoleState(newRole);
  };

  const handleAdvanceSupplierStage = (supplier: Supplier, targetStage: SupplierResearchStage) => {
    // If target stage is APPROVED_FOR_SOURCING, require human approval modal
    if (targetStage === 'APPROVED_FOR_SOURCING') {
      if (supplier.researchStage !== 'VERIFIED') {
        setWorkflowErrorToast(`Cannot approve for sourcing: Supplier must reach 'VERIFIED' stage first. Current stage: ${supplier.researchStage || 'DISCOVERED'}`);
        return;
      }
      setApprovalModalData({
        isOpen: true,
        data: {
          productName: `Supplier Onboarding: ${supplier.name}`,
          supplierName: supplier.name,
          quantity: 1,
          capitalRequired: 0,
          strategy: 'WHOLESALE',
          actionType: 'SUPPLIER_APPROVAL',
          supplierId: supplier.id,
          targetStage: 'APPROVED_FOR_SOURCING'
        }
      });
      return;
    }

    const res = dataIntegrityService.transitionSupplierStage(supplier.id, targetStage, `${role} Officer`);
    if (res.success) {
      setWorkflowSuccessToast(res.message);
      setWorkflowErrorToast(null);
      if (selectedScoreSupplier && selectedScoreSupplier.id === supplier.id) {
        setSelectedScoreSupplier(res.supplier || null);
      }
    } else {
      setWorkflowErrorToast(res.message);
      setWorkflowSuccessToast(null);
    }
  };

  // Integrations & MCP State
  const [mcpSelectedTool, setMcpSelectedTool] = useState<string>('query_silicon2_eu_stock');
  const [mcpTesting, setMcpTesting] = useState(false);
  const [mcpOutput, setMcpOutput] = useState<any>(null);
  const [pings, setPings] = useState<{ [key: string]: number }>({
    'silicon2-eu': 38,
    'bigbuy-eu': 45,
    'b2b-beauty-nl': 41,
    'q-depot-kr': 185,
    'cosmax-rfq': 210,
    'kolmar-rfq': 195,
  });

  // Comparison State
  const [compareProductId, setCompareProductId] = useState<string>('prod-1');

  // Test Lab State
  const [testItems, setTestItems] = useState<ProductTestItem[]>(PRODUCT_TESTS);
  const [filterTestStatus, setFilterTestStatus] = useState<string>('ALL');

  // Approval Modal State
  const [approvalModalData, setApprovalModalData] = useState<{
    isOpen: boolean;
    data?: any;
  }>({ isOpen: false });

  // RFQ Modal State
  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);
  const [selectedSupplierForRfq, setSelectedSupplierForRfq] = useState<Supplier | null>(null);
  const [rfqCategory, setRfqCategory] = useState('Micro-needle PDRN Serum');
  const [rfqVolume, setRfqVolume] = useState('500');
  const [rfqDestination, setRfqDestination] = useState('EU (Rotterdam Bonded Hub / CPNP)');
  const [rfqNotes, setRfqNotes] = useState('Require 90-day stability test and full PIF dossier.');
  const [showRfqSuccessToast, setShowRfqSuccessToast] = useState(false);

  // Micro-Stock Calculator State
  const [calcWholesale, setCalcWholesale] = useState(9.20);
  const [calcQuantity, setCalcQuantity] = useState(20);
  const [calcFreight, setCalcFreight] = useState(18.00);
  const [calcDuty, setCalcDuty] = useState(6.5);
  const [calcPackaging, setCalcPackaging] = useState(0.80);
  const [calcRetail, setCalcRetail] = useState(48.00);
  const [calcPaymentFee, setCalcPaymentFee] = useState(2.9);
  const [calcCac, setCalcCac] = useState(7.50);
  const [calcReturns, setCalcReturns] = useState(2.0);

  // Calculator Result
  const calcResult = useMemo(() => {
    return calculateMicroStockEconomics({
      wholesaleCost: calcWholesale,
      quantity: calcQuantity,
      shippingCostTotal: calcFreight,
      importTaxesPercent: calcDuty,
      packagingPerUnit: calcPackaging,
      retailPrice: calcRetail,
      paymentFeePercent: calcPaymentFee,
      estimatedCac: calcCac,
      returnsPercent: calcReturns,
    });
  }, [calcWholesale, calcQuantity, calcFreight, calcDuty, calcPackaging, calcRetail, calcPaymentFee, calcCac, calcReturns]);

  // Filtered Suppliers for Discovery
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      const matchSearch = 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.brands.some((b) => b.toLowerCase().includes(searchQuery.toLowerCase())) ||
        s.categories.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
        s.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.country.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchType = selectedType === 'ALL' || s.type === selectedType;
      const matchCountry = selectedCountry === 'ALL' || s.country === selectedCountry;
      const matchVerification = selectedVerification === 'ALL' || s.verificationStatus === selectedVerification;

      return matchSearch && matchType && matchCountry && matchVerification;
    });
  }, [suppliers, searchQuery, selectedType, selectedCountry, selectedVerification]);

  // Comparison Product & Options
  const currentCompareProduct = useMemo(() => {
    return PRODUCTS.find((p) => p.id === compareProductId) || PRODUCTS[0];
  }, [compareProductId]);

  const handleOpenRfq = (supplier: Supplier) => {
    setSelectedSupplierForRfq(supplier);
    setIsRfqModalOpen(true);
  };

  const handleSendRfq = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRfqModalOpen(false);
    setShowRfqSuccessToast(true);
    setTimeout(() => setShowRfqSuccessToast(false), 4000);
  };

  const handleTriggerApproval = (data: {
    productName: string;
    supplierName: string;
    quantity: number;
    capitalRequired: number;
    strategy: any;
    actionType?: any;
  }) => {
    setApprovalModalData({
      isOpen: true,
      data,
    });
  };

  const handleConfirmApproval = (record: ApprovalRecord) => {
    const res = dataIntegrityService.executeHumanApproval(record);
    if (res.success) {
      setWorkflowSuccessToast(`Approval ${res.approvalId} authorized and committed.`);
      setWorkflowErrorToast(null);
      if (approvalModalData.data?.supplierId && approvalModalData.data?.targetStage === 'APPROVED_FOR_SOURCING') {
        dataIntegrityService.transitionSupplierStage(approvalModalData.data.supplierId, 'APPROVED_FOR_SOURCING', record.approvedBy);
      }
    } else {
      setWorkflowErrorToast(res.message);
      setWorkflowSuccessToast(null);
    }
  };

  const handleUpdateTestStatus = (id: string, newStatus: any) => {
    setTestItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-16">
      {/* Toast Notifications */}
      {workflowSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-300 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fadeIn">
          <span className="material-symbols-outlined text-[20px] text-emerald-400">check_circle</span>
          <span className="text-xs font-semibold">{workflowSuccessToast}</span>
          <button onClick={() => setWorkflowSuccessToast(null)} className="ml-2 text-emerald-400 hover:text-white">✕</button>
        </div>
      )}

      {workflowErrorToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-950 border border-red-500 text-red-300 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fadeIn max-w-md">
          <span className="material-symbols-outlined text-[20px] text-red-400">gpp_bad</span>
          <span className="text-xs font-semibold">{workflowErrorToast}</span>
          <button onClick={() => setWorkflowErrorToast(null)} className="ml-2 text-red-400 hover:text-white">✕</button>
        </div>
      )}

      {showRfqSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-300 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <span className="material-symbols-outlined text-[20px] text-emerald-400">check_circle</span>
          <span className="text-xs font-semibold">{t('suppliers.toast.rfq_sent')}</span>
        </div>
      )}

      {/* Header with Role Security Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono text-[#d4af37] font-semibold bg-[#d4af37]/15 border border-[#d4af37]/30 px-2 py-0.5 rounded">
              {language === 'pt' ? 'CENTRO DE SOURCING & INTELIGÊNCIA DE FORNECEDORES' : 'SUPPLIER INTELLIGENCE & SMART SOURCING HUB'}
            </span>
            <span className="text-[10px] font-mono uppercase bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded border border-white/10">
              ROLE: <strong className="text-emerald-400">{role}</strong>
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            {t('suppliers.title')}
          </h2>
          <p className="text-zinc-400 font-['Geist'] text-[15px]">
            {language === 'pt'
              ? 'Conectando o motor de tendências a decisões reais de compra: Teste Primeiro → Micro-Stock → Atacado → Direto Seul → Marca Própria.'
              : 'Connecting trend intelligence to real purchasing decisions: Test First → Micro-Stock → Wholesale → Direct Korea → Private Label.'}
          </p>
        </div>

        {/* Role Switcher & Discovery Button */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-zinc-900 border border-white/10 rounded-xl p-1 flex items-center gap-1 text-[11px] font-mono">
            <span className="text-zinc-500 px-2 text-[10px] uppercase">Access Gate:</span>
            {(['ADMIN', 'CURATOR', 'CUSTOMER'] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => handleRoleChange(r)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  role === r
                    ? 'bg-[#d4af37] text-black font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {onOpenAnalysisModal && (
            <button
              onClick={() => onOpenAnalysisModal('OEM Formulation Sourcing')}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 border border-white/10 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-[#d4af37]">search_insights</span>
              {language === 'pt' ? 'Buscar Novos Fornecedores (IA)' : 'Discover Suppliers (AI)'}
            </button>
          )}
        </div>
      </div>

      {/* Sourcing Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('discovery')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'discovery'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">domain</span>
          {language === 'pt' ? 'Matriz de Fornecedores' : 'Supplier Matrix & Discovery'}
        </button>

        <button
          onClick={() => setActiveTab('tradegate_activation')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'tradegate_activation'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-[#d4af37]/30'
          }`}
        >
          <span className="material-symbols-outlined text-[16px] text-[#d4af37]">flag</span>
          <span>{language === 'pt' ? 'Tradegate Espanha (Dados Reais)' : 'Tradegate Spain (Real Activation)'}</span>
          <span className="px-1.5 py-0.2 bg-amber-950 border border-amber-600/40 text-amber-300 text-[10px] rounded-full font-mono font-bold">
            14 SKUs
          </span>
        </button>

        <button
          onClick={() => setActiveTab('compare')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'compare'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">compare_arrows</span>
          {language === 'pt' ? 'Comparador de Fornecedores' : 'Supplier Comparison Tool'}
        </button>

        <button
          onClick={() => setActiveTab('testlab')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'testlab'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">science</span>
          {language === 'pt' ? 'Laboratório de Teste de Produtos' : 'Product Test Lab'}
          <span className="px-1.5 py-0.2 bg-emerald-950 text-emerald-400 text-[10px] rounded-full font-mono font-bold">
            {testItems.filter((t) => t.status === 'VALIDATED' || t.status === 'TESTING').length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('direct_korea')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'direct_korea'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">flight_takeoff</span>
          {language === 'pt' ? 'Direto Seul & Marca Própria' : 'Direct Korea & Private Label'}
        </button>

        <button
          onClick={() => setActiveTab('calculator')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'calculator'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">calculate</span>
          {language === 'pt' ? 'Calculadora de Micro-Stock' : 'Micro-Stock Calculator'}
        </button>

        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'approvals'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
          {language === 'pt' ? 'Auditoria de Aprovações' : 'Approval Audit Log'}
          <span className="px-1.5 py-0.2 bg-zinc-800 text-white text-[10px] rounded-full font-mono font-bold">
            {approvals.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'integrations'
              ? 'bg-[#d4af37] text-black shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">hub</span>
          {language === 'pt' ? 'Conectores de API & MCP' : 'API & MCP Hub'}
          <span className="px-1.5 py-0.2 bg-emerald-950 text-emerald-400 text-[10px] rounded-full font-mono font-bold">
            6 Ativos
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB: TRADEGATE SPAIN REAL ACTIVATION */}
      {/* ========================================================================= */}
      {activeTab === 'tradegate_activation' && (
        <TradegateActivationView onBackToMatrix={() => setActiveTab('discovery')} />
      )}

      {/* ========================================================================= */}
      {/* TAB 1: SUPPLIER DISCOVERY & SEARCH */}
      {/* ========================================================================= */}
      {activeTab === 'discovery' && (
        <div className="space-y-6">
          {/* Real Supplier Activation Callout Banner */}
          <div className="bg-gradient-to-r from-amber-950/60 via-zinc-900 to-zinc-900 border border-[#d4af37]/40 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[#d4af37] text-[26px]">flag</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold bg-[#d4af37] text-black px-2 py-0.5 rounded uppercase">
                    {language === 'pt' ? 'PRIMEIRO FORNECEDOR REAL ATIVADO' : 'FIRST REAL SUPPLIER ACTIVATED'}
                  </span>
                  <span className="text-xs font-mono text-zinc-300">
                    Tradegate to Europe S.L. (Madrid)
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {language === 'pt' ? 'Ativação de Dados Reais: 14 Produtos, Registo B2B e RFQ' : 'Real Data Activation: 14 SKUs, B2B Registration & RFQ Draft'}
                </h3>
                <p className="text-xs text-zinc-400 max-w-2xl">
                  {language === 'pt'
                    ? '14 SKUs mapeados com preços públicos do catálogo. Stock europeu em Madrid com entregas de 24–72h para Portugal Continental e portes grátis > 600€.'
                    : '14 SKUs mapped with public catalog prices. Madrid warehouse stock with 24-72h transit to Continental Portugal and free delivery > €600.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('tradegate_activation')}
              className="px-5 py-2.5 bg-[#d4af37] hover:bg-[#c49f27] text-black font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-md transition-all"
            >
              <span>{language === 'pt' ? 'Abrir Espaço Tradegate' : 'Open Tradegate Workspace'}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>

          {/* Sourcing Filters Bar */}
          <div className="bg-zinc-900 p-4 rounded-2xl border border-white/10 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="flex-1 relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    language === 'pt'
                      ? 'Filtrar por nome, marca (ex: Laneige, VT), ingrediente, cidade ou país...'
                      : 'Search by supplier name, brand (e.g., VT, Cosmax), ingredient, city...'
                  }
                  className="w-full bg-zinc-800/80 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-[#d4af37]"
                />
              </div>

              {/* Type Filter */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-300 focus:outline-hidden focus:border-[#d4af37]"
              >
                <option value="ALL">{language === 'pt' ? 'Todos os Tipos' : 'All Supplier Types'}</option>
                <option value="European Distributor">European Distributor (Stock UE)</option>
                <option value="Authorized Distributor">Authorized Distributor (Oficial)</option>
                <option value="Korean Exporter">Korean Exporter (Exportador Seul)</option>
                <option value="OEM">OEM (Fabricante Original)</option>
                <option value="ODM">ODM (Desenvolvedor de Fórmulas)</option>
                <option value="Korean Wholesaler">Korean Wholesaler (Atacadista)</option>
                <option value="Dropship Supplier">Dropship Supplier (Dropshipping)</option>
                <option value="Private-Label Manufacturer">Private-Label Manufacturer</option>
              </select>

              {/* Country Filter */}
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-300 focus:outline-hidden focus:border-[#d4af37]"
              >
                <option value="ALL">{language === 'pt' ? 'Todos os Países' : 'All Countries'}</option>
                <option value="South Korea">🇰🇷 South Korea (Direto Seul)</option>
                <option value="Romania">🇷🇴 Romania (Qudo Beauty - Low MOA €300)</option>
                <option value="Netherlands">🇳🇱 Netherlands (KSS / SilkRoad / KOCOA)</option>
                <option value="Belgium">🇧🇪 Belgium (Baekho Beauty - Oficial)</option>
                <option value="Spain">🇪🇸 Spain (Tradegate / BigBuy)</option>
                <option value="Germany">🇩🇪 Germany (MOJO Trade)</option>
                <option value="Austria">🇦🇹 Austria (The Glow Trade)</option>
                <option value="Poland">🇵🇱 Poland (ICOSMO)</option>
              </select>

              {/* Verification Filter */}
              <select
                value={selectedVerification}
                onChange={(e) => setSelectedVerification(e.target.value)}
                className="bg-zinc-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-300 focus:outline-hidden focus:border-[#d4af37]"
              >
                <option value="ALL">{language === 'pt' ? 'Todos os Status' : 'All Verification Statuses'}</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="PARTIALLY VERIFIED">PARTIALLY VERIFIED</option>
                <option value="UNVERIFIED">UNVERIFIED (Demo/Pending)</option>
              </select>
            </div>

            {/* Quick Sourcing Rules Notice */}
            <div className="flex items-center gap-3 bg-[#d4af37]/10 border border-[#d4af37]/20 rounded-xl p-3 text-xs text-zinc-300">
              <span className="material-symbols-outlined text-[#d4af37] text-[18px]">verified</span>
              <div>
                <strong className="text-[#d4af37] font-semibold">
                  {language === 'pt' ? 'Regra de Ouro do Sourcing:' : 'Golden Rule of Sourcing:'}
                </strong>{' '}
                {language === 'pt'
                  ? 'Não compre o que não foi validado. Use a estratégia de menor risco com retorno comprovado.'
                  : 'Do not buy what has not been validated. Use the lowest-risk acquisition strategy that makes commercial sense.'}
              </div>
            </div>
          </div>

          {/* Suppliers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.id}
                className={`bg-zinc-900 rounded-2xl p-6 border shadow-xl flex flex-col justify-between transition-all hover:border-[#d4af37]/50 ${
                  supplier.verificationStatus === 'UNVERIFIED'
                    ? 'border-red-500/30'
                    : 'border-white/10'
                }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-800 text-[#d4af37] font-['Playfair_Display'] font-bold text-lg flex items-center justify-center border border-white/10">
                        {supplier.initial}
                      </div>
                      <div>
                        <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white leading-tight">
                          {supplier.name}
                        </h3>
                        <p className="text-[11px] text-zinc-400">
                          {supplier.city}, {supplier.country}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {/* Score Badge */}
                      <button
                        onClick={() => setSelectedScoreSupplier(supplier)}
                        className="px-2 py-0.5 rounded-full text-xs font-mono font-bold flex items-center gap-1 bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 hover:bg-[#d4af37]/30 cursor-pointer transition-colors"
                        title="Click to view full 0-100 score breakdown"
                      >
                        <span className="text-[10px] text-zinc-400">Score:</span>
                        <span>{supplier.score}/100</span>
                      </button>

                      {/* Verification Status */}
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase font-semibold ${
                          supplier.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : supplier.verificationStatus === 'PARTIALLY VERIFIED'
                            ? 'bg-amber-950 text-amber-400 border border-amber-800'
                            : 'bg-red-950 text-red-400 border border-red-800'
                        }`}
                      >
                        {supplier.verificationStatus}
                      </span>
                    </div>
                  </div>

                  {/* Supplier Type & Workflow Stage Stepper */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-mono px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded border border-white/5">
                        {supplier.type}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <DataIntegrityBadge 
                          dataMode={supplier.dataMode || (supplier.isDemoData ? 'DEMO' : 'VERIFIED')} 
                          size="sm" 
                        />
                      </div>
                    </div>

                    {/* Stage Progress Stepper */}
                    <div className="bg-zinc-950 p-2 rounded-xl border border-white/5 space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-zinc-400 uppercase">Workflow Stage</span>
                        <span className={`font-bold uppercase ${
                          supplier.researchStage === 'APPROVED_FOR_SOURCING'
                            ? 'text-emerald-400'
                            : supplier.researchStage === 'VERIFIED'
                            ? 'text-[#d4af37]'
                            : supplier.researchStage === 'PARTIALLY_VERIFIED'
                            ? 'text-amber-400'
                            : 'text-zinc-400'
                        }`}>
                          {supplier.researchStage || 'DISCOVERED'}
                        </span>
                      </div>

                      {/* Visual Stepper Dots */}
                      <div className="grid grid-cols-7 gap-1 pt-0.5">
                        {WORKFLOW_STAGES.map((st, idx) => {
                          const currentIdx = WORKFLOW_STAGES.indexOf(supplier.researchStage || 'DISCOVERED');
                          const isDone = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;
                          return (
                            <button
                              key={st}
                              title={`Advance to ${st}`}
                              onClick={() => handleAdvanceSupplierStage(supplier, st)}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#d4af37] ring-2 ring-[#d4af37]/40'
                                  : isDone
                                  ? 'bg-emerald-500'
                                  : 'bg-zinc-800 hover:bg-zinc-700'
                              }`}
                            />
                          );
                        })}
                      </div>

                      {/* Fast Advance Button */}
                      {supplier.researchStage !== 'APPROVED_FOR_SOURCING' && (
                        <div className="flex justify-between items-center pt-1 border-t border-white/5">
                          <span className="text-[9px] font-mono text-zinc-500">Next Stage:</span>
                          <button
                            onClick={() => {
                              const currIdx = WORKFLOW_STAGES.indexOf(supplier.researchStage || 'DISCOVERED');
                              const nextStage = WORKFLOW_STAGES[currIdx + 1] || 'APPROVED_FOR_SOURCING';
                              handleAdvanceSupplierStage(supplier, nextStage);
                            }}
                            className="text-[10px] font-mono text-[#d4af37] hover:text-white flex items-center gap-0.5 cursor-pointer font-bold"
                          >
                            <span>Advance ➔</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2 bg-zinc-800/60 rounded-xl p-3 border border-white/5 text-xs font-mono mb-4">
                    <div>
                      <span className="text-[10px] text-zinc-400 block uppercase">MOQ</span>
                      <strong className="text-white">{supplier.moq}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block uppercase">Wholesale Range</span>
                      <strong className="text-emerald-400">{supplier.wholesalePriceRange}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block uppercase">Lead Time</span>
                      <strong className="text-white">{supplier.leadTime}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block uppercase">EU Readiness</span>
                      <strong className={supplier.euAvailability ? 'text-emerald-400' : 'text-amber-400'}>
                        {supplier.euAvailability ? 'EU Ready (CPNP)' : 'Non-EU'}
                      </strong>
                    </div>
                  </div>

                  {/* EU Documentation Overview */}
                  <div className="space-y-1 text-[11px] text-zinc-400 mb-4 bg-zinc-950/40 p-2.5 rounded-lg border border-white/5">
                    <div className="flex justify-between">
                      <span>RP (Responsible Person):</span>
                      <span className="text-zinc-200">{supplier.euDocumentation.responsiblePerson}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>CPNP Status:</span>
                      <span className="text-emerald-400">{supplier.euDocumentation.cpnp}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PIF Dossier:</span>
                      <span className="text-zinc-200">{supplier.euDocumentation.pif}</span>
                    </div>
                  </div>

                  {/* Brands / Categories */}
                  <div className="mb-4">
                    <span className="text-[10px] uppercase font-mono text-zinc-400 block mb-1">
                      {language === 'pt' ? 'Marcas & Especialidades:' : 'Brands & Specialties:'}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {supplier.brands.slice(0, 3).map((b, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                          {b}
                        </span>
                      ))}
                      {supplier.brands.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded">
                          +{supplier.brands.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <button
                    onClick={() => {
                      setEvidenceModalData({
                        isOpen: true,
                        item: {
                          title: supplier.name,
                          dataMode: supplier.dataMode || (supplier.isDemoData ? 'DEMO' : 'VERIFIED'),
                          source: supplier.source || 'Direct Official B2B Directory',
                          sourceUrl: supplier.sourceUrl,
                          capturedAt: supplier.capturedAt || '2026-08-16',
                          confidence: supplier.score,
                          evidence: supplier.evidence || `Official registration in ${supplier.country}. CPNP documentation: ${supplier.euDocumentation.cpnp}. Responsible Person: ${supplier.euDocumentation.responsiblePerson}.`,
                          verificationStatus: supplier.verificationStatus,
                          economicBreakdown: {
                            landedCostPerUnit: undefined,
                            retailPriceTarget: undefined,
                            estimatedNetMarginPercent: undefined
                          }
                        }
                      });
                    }}
                    className="p-2 bg-zinc-800 hover:bg-zinc-700 text-[#d4af37] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center cursor-pointer border border-white/10"
                    title="View Evidence & Verification Dossier"
                  >
                    <span className="material-symbols-outlined text-[15px]">fact_check</span>
                  </button>
                  <button
                    onClick={() => {
                      if (supplier.id === 'supp-tradegate') {
                        setActiveTab('tradegate_activation');
                      } else {
                        setSelectedScoreSupplier(supplier);
                      }
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer border ${
                      supplier.id === 'supp-tradegate'
                        ? 'bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] border-[#d4af37]/50 font-bold'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-white border-white/10'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {supplier.id === 'supp-tradegate' ? 'flag' : 'analytics'}
                    </span>
                    {supplier.id === 'supp-tradegate' 
                      ? (language === 'pt' ? 'Ativação Real' : 'Real Activation') 
                      : (language === 'pt' ? 'Auditoria' : 'Audit')}
                  </button>
                  <button
                    onClick={() => {
                      if (supplier.id === 'supp-tradegate') {
                        setActiveTab('tradegate_activation');
                      } else {
                        handleOpenRfq(supplier);
                      }
                    }}
                    className="flex-1 py-2 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {supplier.id === 'supp-tradegate' ? 'open_in_new' : 'send'}
                    </span>
                    {supplier.id === 'supp-tradegate'
                      ? (language === 'pt' ? 'Ver Catálogo' : 'View SKUs')
                      : t('suppliers.btn.request_rfq')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SUPPLIER COMPARISON TOOL */}
      {/* ========================================================================= */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          {/* Product Selector for Comparison */}
          <div className="bg-zinc-900 p-5 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono text-[#d4af37] uppercase font-bold tracking-wider">
                {language === 'pt' ? 'ANÁLISE COMPARATIVA DE FORNECEDORES' : 'PRODUCT-TO-SUPPLIER SOURCING MATRIX'}
              </span>
              <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
                {language === 'pt' ? 'Comparar Opções para:' : 'Compare Sourcing Options for:'} {currentCompareProduct.name}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {language === 'pt'
                  ? 'Avalie custo de desembarque (Landed Cost), MOQ, tempo de trânsito e pontuação de risco para selecionar o melhor canal.'
                  : 'Evaluate landed cost, MOQ, lead times, and risk ratings to select the optimal sourcing channel.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-mono text-zinc-400 uppercase">
                {language === 'pt' ? 'Selecionar Produto:' : 'Select Product:'}
              </label>
              <select
                value={compareProductId}
                onChange={(e) => setCompareProductId(e.target.value)}
                className="bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.brand})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* AI Acquisition Verdict Banner */}
          {currentCompareProduct.sourcingVerdict && (
            <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-[#d4af37]/10 p-6 rounded-2xl border border-[#d4af37]/30 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-[#d4af37] text-black font-mono font-bold text-[10px] rounded-full uppercase tracking-wide">
                      AI SOURCING VERDICT: {currentCompareProduct.sourcingVerdict.recommendation}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      Confidence: {currentCompareProduct.sourcingVerdict.confidence}%
                    </span>
                  </div>
                  <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white">
                    {currentCompareProduct.sourcingVerdict.reasoning}
                  </h4>
                  <div className="flex flex-wrap gap-4 text-xs font-mono text-zinc-300 pt-1">
                    <span>
                      <strong className="text-zinc-400">Trend Score:</strong> {currentCompareProduct.sourcingVerdict.trendScore}/100
                    </span>
                    <span>
                      <strong className="text-zinc-400">Supplier Score:</strong> {currentCompareProduct.sourcingVerdict.supplierScore}/100
                    </span>
                    <span>
                      <strong className="text-zinc-400">Est. Margin:</strong>{' '}
                      <strong className="text-emerald-400">{currentCompareProduct.sourcingVerdict.estimatedMargin}%</strong>
                    </span>
                    <span>
                      <strong className="text-zinc-400">Capital Required:</strong> €{currentCompareProduct.sourcingVerdict.capitalRequired}
                    </span>
                    <span>
                      <strong className="text-zinc-400">Risk:</strong>{' '}
                      <span className="text-emerald-400">{currentCompareProduct.sourcingVerdict.risk}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={() =>
                      handleTriggerApproval({
                        productName: currentCompareProduct.name,
                        supplierName:
                          currentCompareProduct.supplierOptions?.find((s) => s.isRecommended)?.supplierName ||
                          'Recommended Supplier',
                        quantity: currentCompareProduct.sourcingVerdict?.recommendedInitialOrder || 20,
                        capitalRequired: currentCompareProduct.sourcingVerdict?.capitalRequired || 182,
                        strategy: currentCompareProduct.acquisitionStrategy,
                      })
                    }
                    className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 cursor-pointer transition-all"
                  >
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                    {language === 'pt' ? 'Aprovar Compra (Human Gate)' : 'Approve Purchase'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sourcing Options Comparison Table */}
          <div className="bg-zinc-900 rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="p-4 border-b border-white/5 bg-zinc-800/40 flex justify-between items-center">
              <h4 className="text-xs font-mono font-bold uppercase text-zinc-300">
                {language === 'pt' ? 'Matriz Comparativa de Fornecedores Cadastrados' : 'Side-by-Side Sourcing Comparison'}
              </h4>
              <span className="text-[11px] text-zinc-400 font-mono">
                {currentCompareProduct.supplierOptions?.length || 0} {language === 'pt' ? 'opções avaliadas' : 'options evaluated'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-zinc-800/70 text-[10px] font-mono text-zinc-400 uppercase border-b border-white/5">
                  <tr>
                    <th className="p-4">{language === 'pt' ? 'Fornecedor' : 'Supplier'}</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">MOQ</th>
                    <th className="p-4">{language === 'pt' ? 'Custo Unitário' : 'Unit Cost'}</th>
                    <th className="p-4">{language === 'pt' ? 'Frete / Unit' : 'Shipping / Unit'}</th>
                    <th className="p-4">{language === 'pt' ? 'Custo Desembarcado (Landed)' : 'Landed Cost'}</th>
                    <th className="p-4">{language === 'pt' ? 'Margem Est.' : 'Est. Margin'}</th>
                    <th className="p-4">Prazo (Lead Time)</th>
                    <th className="p-4">Score</th>
                    <th className="p-4">Status UE</th>
                    <th className="p-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {currentCompareProduct.supplierOptions?.map((opt, idx) => (
                    <tr
                      key={idx}
                      className={`hover:bg-zinc-800/40 transition-colors ${
                        opt.isRecommended ? 'bg-[#d4af37]/5 font-medium' : ''
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <strong className="text-white">{opt.supplierName}</strong>
                          {opt.isRecommended && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#d4af37] text-black">
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-zinc-400">{opt.supplierType}</td>
                      <td className="p-4 font-mono text-white">{opt.moq} units</td>
                      <td className="p-4 font-mono text-zinc-300">{opt.unitCost != null ? `€${opt.unitCost.toFixed(2)}` : '—'}</td>
                      <td className="p-4 font-mono text-zinc-400">{opt.shippingCostPerUnit != null ? `€${opt.shippingCostPerUnit.toFixed(2)}` : '—'}</td>
                      <td className="p-4 font-mono font-bold text-white">{opt.estimatedLandedCost != null ? `€${opt.estimatedLandedCost.toFixed(2)}` : '—'}</td>
                      <td className="p-4 font-mono font-bold text-emerald-400">{opt.estimatedMargin}%</td>
                      <td className="p-4 text-zinc-300">{opt.leadTime}</td>
                      <td className="p-4 font-mono text-[#d4af37]">{opt.supplierScore}/100</td>
                      <td className="p-4">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                          {opt.euStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() =>
                            handleTriggerApproval({
                              productName: currentCompareProduct.name,
                              supplierName: opt.supplierName,
                              quantity: opt.moq,
                              capitalRequired: Math.round(opt.estimatedLandedCost * opt.moq),
                              strategy: currentCompareProduct.acquisitionStrategy,
                            })
                          }
                          className="px-3 py-1.5 bg-zinc-800 hover:bg-[#d4af37] hover:text-black text-zinc-200 rounded-lg text-xs font-semibold cursor-pointer transition-all"
                        >
                          {language === 'pt' ? 'Selecionar' : 'Select Option'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PRODUCT TEST LAB (LOW-RISK VALIDATION & TESTING) */}
      {/* ========================================================================= */}
      {activeTab === 'testlab' && (
        <div className="space-y-6">
          {/* Test Lab Header Banner */}
          <div className="bg-zinc-900 p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                {language === 'pt' ? 'VALIDAÇÃO COM BAIXO RISCO DE CAPITAL' : 'PRODUCT TEST LAB & VALIDATION PIPELINE'}
              </span>
              <h3 className="font-['Playfair_Display'] text-[24px] font-bold text-white">
                {language === 'pt' ? 'Pipeline de Teste e Validação de Produtos' : 'Product Test Lab & Sales Velocity Tracker'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
                {language === 'pt'
                  ? 'Monitore pequenos lotes piloto (10-30 unidades) antes de comprometer capital em larga escala. A IA audita velocidade de vendas, CAC, ROAS e emite o veredito de escala.'
                  : 'Track pilot micro-batches (10-30 units) before committing wholesale capital. The AI monitors sales velocity, CAC, and ROAS to issue scale verdicts.'}
              </p>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <select
                value={filterTestStatus}
                onChange={(e) => setFilterTestStatus(e.target.value)}
                className="bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
              >
                <option value="ALL">{language === 'pt' ? 'Todos os Status' : 'All Test Stages'}</option>
                <option value="RESEARCH">RESEARCH</option>
                <option value="APPROVED">APPROVED</option>
                <option value="TESTING">TESTING</option>
                <option value="VALIDATED">VALIDATED (Ready to Scale)</option>
                <option value="FAILED">FAILED (Stop)</option>
              </select>
            </div>
          </div>

          {/* Test Lab Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testItems
              .filter((item) => filterTestStatus === 'ALL' || item.status === filterTestStatus)
              .map((item) => (
                <div
                  key={item.id}
                  className={`bg-zinc-900 rounded-2xl p-6 border shadow-xl flex flex-col justify-between ${
                    item.status === 'VALIDATED'
                      ? 'border-emerald-500/40 bg-gradient-to-b from-zinc-900 to-emerald-950/10'
                      : item.status === 'FAILED'
                      ? 'border-red-500/30'
                      : 'border-white/10'
                  }`}
                >
                  <div>
                    {/* Top Status */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span
                          className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                            item.status === 'VALIDATED'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : item.status === 'TESTING'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : item.status === 'FAILED'
                              ? 'bg-red-950 text-red-400 border border-red-800'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          STAGE: {item.status}
                        </span>
                        <h4 className="font-['Playfair_Display'] text-[20px] font-semibold text-white mt-1">
                          {item.productName}
                        </h4>
                        <p className="text-xs text-zinc-400">
                          {item.brand} • {item.supplier}
                        </p>
                      </div>

                      {/* AI Verdict */}
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-400 block font-mono">AI VERDICT:</span>
                        <strong
                          className={`text-sm font-mono font-bold ${
                            item.aiVerdict === 'SCALE'
                              ? 'text-emerald-400'
                              : item.aiVerdict === 'KEEP TESTING'
                              ? 'text-amber-400'
                              : 'text-red-400'
                          }`}
                        >
                          {item.aiVerdict}
                        </strong>
                      </div>
                    </div>

                    {/* Reasoning */}
                    <div className="bg-zinc-800/70 p-3 rounded-xl border border-white/5 text-xs text-zinc-300 mb-4">
                      {item.verdictReason}
                    </div>

                    {/* Live Test Metrics Grid */}
                    <div className="grid grid-cols-4 gap-2 bg-zinc-800/40 p-3 rounded-xl border border-white/5 text-center font-mono text-xs mb-4">
                      <div>
                        <span className="text-[9px] text-zinc-400 block uppercase">Units Sold</span>
                        <strong className="text-white">{item.salesUnits} u</strong>
                        <span className="text-[9px] text-zinc-400 block">in {item.testDays}d</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-400 block uppercase">Velocity</span>
                        <strong className="text-emerald-400">{item.salesVelocity}/day</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-400 block uppercase">Conv. Rate</span>
                        <strong className="text-white">{item.conversionRate}%</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-400 block uppercase">ROAS</span>
                        <strong className="text-emerald-400">{item.roas > 0 ? `${item.roas}x` : '—'}</strong>
                      </div>
                    </div>

                    {/* Economics row */}
                    <div className="flex justify-between items-center text-xs font-mono bg-zinc-950/40 p-2.5 rounded-lg border border-white/5 mb-4">
                      <div>
                        <span className="text-zinc-400">Total Investment:</span>{' '}
                        <strong className="text-white">€{item.investment}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400">Break-even:</span>{' '}
                        <strong className="text-white">{item.breakEvenUnits} units</strong>
                      </div>
                      <div>
                        <span className="text-zinc-400">Est. Margin:</span>{' '}
                        <strong className="text-emerald-400">{item.expectedMargin}%</strong>
                      </div>
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="pt-3 border-t border-white/5 flex gap-2">
                    {item.status === 'VALIDATED' && (
                      <button
                        onClick={() =>
                          handleTriggerApproval({
                            productName: item.productName,
                            supplierName: item.supplier,
                            quantity: item.recommendedScaleOrder || 100,
                            capitalRequired: (item.recommendedScaleOrder || 100) * 8.5,
                            strategy: 'WHOLESALE',
                            actionType: 'REQUEST_WHOLESALE',
                          })
                        }
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/50"
                      >
                        <span className="material-symbols-outlined text-[16px]">trending_up</span>
                        {language === 'pt' ? 'Escalar para Atacado (100u)' : 'Scale to Wholesale (100u)'}
                      </button>
                    )}

                    {item.status === 'TESTING' && (
                      <button
                        onClick={() => handleUpdateTestStatus(item.id, 'VALIDATED')}
                        className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer border border-white/10"
                      >
                        {language === 'pt' ? 'Marcar como Validado' : 'Mark as Validated'}
                      </button>
                    )}

                    {item.status === 'FAILED' && (
                      <button
                        disabled
                        className="flex-1 py-2 bg-red-950/40 text-red-400 rounded-xl text-xs font-semibold border border-red-800/40"
                      >
                        {language === 'pt' ? 'Aquisição Suspensa' : 'Acquisition Halted'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DIRECT KOREA & PRIVATE LABEL HUB */}
      {/* ========================================================================= */}
      {activeTab === 'direct_korea' && (
        <div className="space-y-8">
          {/* Section 1: Direct Korea Opportunity */}
          <div className="space-y-4">
            <div className="bg-zinc-900 p-5 rounded-2xl border border-white/10">
              <span className="text-[10px] font-mono text-[#d4af37] font-bold uppercase tracking-wider">
                {language === 'pt' ? 'ARBITRAGEM DE CUSTO: DIRETO DE SEUL' : 'DIRECT KOREA SOURCING ARBITRAGE'}
              </span>
              <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white mt-1">
                {language === 'pt' ? 'Oportunidades de Fábrica Direta (Coreia do Sul)' : 'Direct Korea Factory Opportunities'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {language === 'pt'
                  ? 'Quando o produto é validado e o volume atinge o MOQ da fábrica (300-500u), negociar direto com a Coreia eleva a margem em até 15-20%.'
                  : 'When demand is proven and order volume reaches factory MOQ (300-500u), negotiating directly with Korean manufacturers expands gross margin by 15-20%.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DIRECT_KOREA_OPPORTUNITIES.map((opp) => (
                <div key={opp.id} className="bg-zinc-900 p-6 rounded-2xl border border-white/10 shadow-xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-950 text-blue-400 rounded border border-blue-800 font-bold uppercase">
                        {opp.status}
                      </span>
                      <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white mt-1">
                        {opp.productName}
                      </h4>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-zinc-400 block">Annual Savings</span>
                      <strong className="text-emerald-400 text-sm font-bold">€{opp.annualSavings.toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Comparison Box */}
                  <div className="grid grid-cols-2 gap-3 bg-zinc-800/60 p-4 rounded-xl border border-white/5 text-xs font-mono">
                    <div className="space-y-1 border-r border-white/10 pr-2">
                      <span className="text-[10px] text-zinc-400 block uppercase">Canal Atual (Distribuidor)</span>
                      <div className="text-white font-bold">€{opp.currentCost.toFixed(2)} / unit</div>
                      <div className="text-zinc-400">Margem: {opp.currentMargin}%</div>
                    </div>
                    <div className="space-y-1 pl-2">
                      <span className="text-[10px] text-[#d4af37] block uppercase">Fábrica Seul (MOQ {opp.koreanMoq})</span>
                      <div className="text-emerald-400 font-bold">€{opp.koreanCost.toFixed(2)} / unit</div>
                      <div className="text-emerald-400 font-bold">Margem: {opp.potentialMargin}%</div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() =>
                        handleTriggerApproval({
                          productName: `${opp.productName} (Direct Korea)`,
                          supplierName: opp.koreanManufacturer,
                          quantity: opp.koreanMoq,
                          capitalRequired: Math.round(opp.koreanCost * opp.koreanMoq),
                          strategy: 'WHOLESALE',
                          actionType: 'DIRECT_KOREA_NEGOTIATION',
                        })
                      }
                      className="flex-1 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span className="material-symbols-outlined text-[16px]">handshake</span>
                      {language === 'pt' ? 'Iniciar Negociação Direta' : 'Negotiate Directly with Korea'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Private Label Opportunities */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="bg-zinc-900 p-5 rounded-2xl border border-white/10">
              <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">
                {language === 'pt' ? 'MARCA PRÓPRIA & FÓRMULAS OEM' : 'PRIVATE LABEL & PROPRIETARY OEM FORMULATIONS'}
              </span>
              <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white mt-1">
                {language === 'pt' ? 'Oportunidades de Marca Própria SEOUL GLOW' : 'Seoul Glow Private Label Incubator'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {language === 'pt'
                  ? 'Transição do modelo de revenda para fórmulas proprietárias com Cosmax ou Kolmar, garantindo margens de até 85% e fidelidade de marca.'
                  : 'Transition from reselling third-party brands to proprietary formulations manufactured by Cosmax/Kolmar with up to 85% gross margin.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRIVATE_LABEL_OPPORTUNITIES.map((pl) => (
                <div key={pl.id} className="bg-zinc-900 p-6 rounded-2xl border border-white/10 shadow-xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-purple-950 text-purple-400 rounded border border-purple-800 font-bold uppercase">
                        {pl.potentialBrand}
                      </span>
                      <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white mt-1">
                        {pl.currentProduct}
                      </h4>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-zinc-400 block">Est. Margin</span>
                      <strong className="text-emerald-400 text-base font-bold">{pl.estimatedMargin}%</strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-zinc-800/60 p-3 rounded-xl border border-white/5 text-center font-mono text-xs">
                    <div>
                      <span className="text-[9px] text-zinc-400 block uppercase">OEM Partner</span>
                      <strong className="text-white">{pl.potentialManufacturer}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-400 block uppercase">MOQ</span>
                      <strong className="text-white">{pl.moq} u</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-400 block uppercase">Prod. Cost</span>
                      <strong className="text-emerald-400">€{pl.estimatedProductionCost.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        handleTriggerApproval({
                          productName: `${pl.potentialBrand} (OEM Formulation)`,
                          supplierName: pl.potentialManufacturer,
                          quantity: pl.moq,
                          capitalRequired: Math.round(pl.estimatedProductionCost * pl.moq),
                          strategy: 'PRIVATE LABEL',
                        })
                      }
                      className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-purple-950/50"
                    >
                      <span className="material-symbols-outlined text-[16px]">science</span>
                      {language === 'pt' ? 'Explorar Lote Piloto de Marca Própria' : 'Explore Private Label Batch'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: MICRO-STOCK CALCULATOR */}
      {/* ========================================================================= */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Controls */}
            <div className="lg:col-span-6 bg-zinc-900 p-6 rounded-2xl border border-white/10 shadow-xl space-y-5">
              <div>
                <span className="text-[10px] font-mono text-[#d4af37] font-bold uppercase tracking-wider">
                  {language === 'pt' ? 'SIMULADOR DE ECONOMIA DE SOURCING' : 'CAPITAL EFFICIENCY ENGINE'}
                </span>
                <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
                  {language === 'pt' ? 'Calculadora de Micro-Stock' : 'Interactive Micro-Stock Calculator'}
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  {language === 'pt'
                    ? 'Ajuste os parâmetros para simular o ponto de equilíbrio (Break-even), margem de contribuição líquida e ROI.'
                    : 'Adjust parameters to simulate break-even units, landed cost, and net contribution ROI.'}
                </p>
              </div>

              <div className="space-y-4 text-xs font-mono">
                {/* Wholesale Cost */}
                <div>
                  <div className="flex justify-between text-zinc-300 mb-1">
                    <span>{language === 'pt' ? 'Custo de Compra / Atacado (€/un)' : 'Wholesale Cost (€/unit)'}:</span>
                    <strong className="text-white font-bold">€{calcWholesale.toFixed(2)}</strong>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    step={0.1}
                    value={calcWholesale}
                    onChange={(e) => setCalcWholesale(parseFloat(e.target.value))}
                    className="w-full accent-[#d4af37] cursor-pointer"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <div className="flex justify-between text-zinc-300 mb-1">
                    <span>{language === 'pt' ? 'Quantidade do Lote de Teste (Unidades)' : 'Order Quantity (Units)'}:</span>
                    <strong className="text-white font-bold">{calcQuantity} units</strong>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={200}
                    step={5}
                    value={calcQuantity}
                    onChange={(e) => setCalcQuantity(parseInt(e.target.value))}
                    className="w-full accent-[#d4af37] cursor-pointer"
                  />
                </div>

                {/* Retail Price */}
                <div>
                  <div className="flex justify-between text-zinc-300 mb-1">
                    <span>{language === 'pt' ? 'Preço de Venda Final ao Consumidor (€)' : 'Retail Price (€)'}:</span>
                    <strong className="text-emerald-400 font-bold">€{calcRetail.toFixed(2)}</strong>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={120}
                    step={1}
                    value={calcRetail}
                    onChange={(e) => setCalcRetail(parseFloat(e.target.value))}
                    className="w-full accent-[#d4af37] cursor-pointer"
                  />
                </div>

                {/* Shipping Freight */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase mb-1">
                      {language === 'pt' ? 'Frete Total (€)' : 'Total Freight (€)'}
                    </label>
                    <input
                      type="number"
                      value={calcFreight}
                      onChange={(e) => setCalcFreight(parseFloat(e.target.value) || 0)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase mb-1">
                      {language === 'pt' ? 'Imposto Import. (%)' : 'Duty/Tax (%)'}
                    </label>
                    <input
                      type="number"
                      value={calcDuty}
                      onChange={(e) => setCalcDuty(parseFloat(e.target.value) || 0)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                {/* CAC & Packaging */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase mb-1">
                      {language === 'pt' ? 'CAC Est. (€/pedido)' : 'Est. CAC (€/order)'}
                    </label>
                    <input
                      type="number"
                      value={calcCac}
                      onChange={(e) => setCalcCac(parseFloat(e.target.value) || 0)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 uppercase mb-1">
                      {language === 'pt' ? 'Embalagem / Un (€)' : 'Packaging / Unit (€)'}
                    </label>
                    <input
                      type="number"
                      value={calcPackaging}
                      onChange={(e) => setCalcPackaging(parseFloat(e.target.value) || 0)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Output Visualizer */}
            <div className="lg:col-span-6 bg-zinc-900 p-6 rounded-2xl border border-white/10 shadow-xl space-y-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-mono text-zinc-400 uppercase">
                    {language === 'pt' ? 'RESULTADOS ECONÔMICOS PROJETADOS' : 'PROJECTED FINANCIAL OUTPUT'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                      calcResult.capitalRiskRating === 'LOW'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}
                  >
                    RISK RATING: {calcResult.capitalRiskRating}
                  </span>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-2 gap-3 mb-4 font-mono">
                  <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-zinc-400 block uppercase">
                      {language === 'pt' ? 'Capital Total Investido' : 'Total Investment'}
                    </span>
                    <strong className="text-xl font-bold text-white">€{calcResult.totalInvestment.toFixed(2)}</strong>
                  </div>
                  <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-zinc-400 block uppercase">
                      {language === 'pt' ? 'Custo Desembarcado / Un' : 'Landed Cost / Unit'}
                    </span>
                    <strong className="text-xl font-bold text-[#d4af37]">€{calcResult.landedCostPerUnit.toFixed(2)}</strong>
                  </div>
                  <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-zinc-400 block uppercase">
                      {language === 'pt' ? 'Margem Bruta' : 'Gross Margin'}
                    </span>
                    <strong className="text-xl font-bold text-emerald-400">{calcResult.grossMarginPercent}%</strong>
                  </div>
                  <div className="bg-zinc-800/80 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-zinc-400 block uppercase">
                      {language === 'pt' ? 'Ponto de Equilíbrio' : 'Break-Even Units'}
                    </span>
                    <strong className="text-xl font-bold text-white">
                      {calcResult.breakEvenUnits} / {calcQuantity} units
                    </strong>
                  </div>
                </div>

                {/* Detailed Contribution Breakdown */}
                <div className="bg-zinc-800/40 p-4 rounded-xl border border-white/5 space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">{language === 'pt' ? 'Receita Potencial:' : 'Potential Gross Revenue:'}</span>
                    <span className="text-white font-bold">€{calcResult.potentialRevenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">{language === 'pt' ? 'Lucro Líquido de Contribuição:' : 'Net Contribution Profit:'}</span>
                    <span className="text-emerald-400 font-bold">€{calcResult.netContributionProfit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">{language === 'pt' ? 'Margem de Contribuição Líquida:' : 'Contribution Margin:'}</span>
                    <span className="text-emerald-400 font-bold">{calcResult.contributionMarginPercent}%</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-2">
                    <span className="text-zinc-300 font-semibold">{language === 'pt' ? 'ROI Estimado do Capital:' : 'Projected ROI:'}</span>
                    <span className="text-emerald-400 font-bold text-sm">{calcResult.projectedRoiPercent}%</span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <button
                onClick={() =>
                  handleTriggerApproval({
                    productName: `Custom Micro-Stock Simulation (${calcQuantity} units)`,
                    supplierName: 'SilkRoad / Seoul B2B Hub',
                    quantity: calcQuantity,
                    capitalRequired: calcResult.totalInvestment,
                    strategy: calcResult.acquisitionStrategyRecommended,
                  })
                }
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 cursor-pointer transition-all mt-4"
              >
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                {language === 'pt' ? 'Aprovar Este Lote de Micro-Stock' : 'Authorize This Micro-Stock Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: APPROVAL AUDIT LOG */}
      {/* ========================================================================= */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          {/* Action Bar for Procurement Safety Verification */}
          <div className="bg-zinc-900 p-5 rounded-2xl border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                {language === 'pt' ? 'GATE DE SEGURANÇA DE CAPITAL' : 'CAPITAL SAFETY VERIFICATION GATE'}
              </span>
              <h3 className="font-['Playfair_Display'] text-[20px] font-bold text-white mt-0.5">
                {language === 'pt' ? 'Governança & Controle de Execução' : 'Procurement Execution Controls'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {language === 'pt'
                  ? 'Teste o bloqueio de compras autônomas da IA e execute ordens de micro-estoque com assinatura humana.'
                  : 'Test AI autonomous purchase blocking and execute authorized inventory orders with cryptographic human sign-off.'}
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  const testOrder = {
                    productName: 'VT Reedle Shot 300 (Autonomous Agent Order)',
                    supplierName: 'Silicon2 EU B.V.',
                    quantity: 50,
                    capitalRequired: 680,
                  };
                  const res = dataIntegrityService.attemptUnapprovedExecution(testOrder);
                  if (res.status === 'BLOCKED') {
                    setWorkflowErrorToast(`[SAFETY GATE ACTIVE] ${res.message}`);
                    setWorkflowSuccessToast(null);
                  } else {
                    setWorkflowSuccessToast(res.message);
                  }
                }}
                className="px-4 py-2 bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-colors"
                title="Tests if the system blocks an unapproved autonomous purchase"
              >
                <span className="material-symbols-outlined text-[16px] text-red-400">block</span>
                Test Unapproved Purchase (Must Block)
              </button>

              <button
                onClick={() => {
                  handleTriggerApproval({
                    productName: 'VT Cosmetics Reedle Shot 100 (Micro-Stock Lot)',
                    supplierName: 'Silicon2 EU Hub (Rotterdam)',
                    quantity: 20,
                    capitalRequired: 216,
                    strategy: 'MICRO-STOCK',
                    actionType: 'BUY_MICRO_STOCK',
                  });
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-md transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                Authorize Sample Order (€216)
              </button>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="p-5 border-b border-white/5 bg-zinc-800/40 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                  {language === 'pt' ? 'GOVERNANÇA & AUDITORIA DE CAPITAL' : 'PURCHASING GOVERNANCE AUDIT TRAIL'}
                </span>
                <h3 className="font-['Playfair_Display'] text-[20px] font-bold text-white mt-0.5">
                  {language === 'pt' ? 'Histórico de Aprovações Humanas de Compra' : 'Human Approval & Purchase Order Ledger'}
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-400">
                {approvals.length} {language === 'pt' ? 'pedidos autorizados' : 'records logged'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-zinc-800/70 text-[10px] font-mono text-zinc-400 uppercase border-b border-white/5">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">{language === 'pt' ? 'Produto / Ativo' : 'Product / Active'}</th>
                    <th className="p-4">{language === 'pt' ? 'Fornecedor' : 'Supplier'}</th>
                    <th className="p-4">{language === 'pt' ? 'Quantidade' : 'Quantity'}</th>
                    <th className="p-4">{language === 'pt' ? 'Capital Autorizado' : 'Capital Authorized'}</th>
                    <th className="p-4">{language === 'pt' ? 'Aprovado Por' : 'Approved By'}</th>
                    <th className="p-4">{language === 'pt' ? 'Data / Hora' : 'Timestamp'}</th>
                    <th className="p-4">{language === 'pt' ? 'Status' : 'Status'}</th>
                    <th className="p-4">{language === 'pt' ? 'Notas' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {approvals.map((app) => (
                    <tr key={app.id} className="hover:bg-zinc-800/40 transition-colors">
                      <td className="p-4 font-mono text-zinc-400">{app.id}</td>
                      <td className="p-4 font-medium text-white">{app.productName}</td>
                      <td className="p-4 text-[#d4af37]">{app.supplierName}</td>
                      <td className="p-4 font-mono text-white">{app.quantity} u</td>
                      <td className="p-4 font-mono font-bold text-emerald-400">€{app.capitalRequired.toLocaleString()}</td>
                      <td className="p-4 font-mono text-zinc-300">{app.approvedBy}</td>
                      <td className="p-4 font-mono text-zinc-400">{app.approvedAt}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400 max-w-xs truncate">{app.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: API & MCP CONNECTOR HUB */}
      {/* ========================================================================= */}
      {activeTab === 'integrations' && (
        <div className="space-y-8">
          {/* Strategic Roadmap Banner */}
          <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 p-6 md:p-8 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded font-mono text-[10px] font-bold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 uppercase">
                    {language === 'pt' ? 'ROTEIRO OPERACIONAL HÍBRIDO' : 'HYBRID SOURCING ARCHITECTURE'}
                  </span>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-700/40">
                    {language === 'pt' ? 'FASE 1: EUROPA (IMEDIATO) ➔ FASE 2: SEUL (ESCALA)' : 'PHASE 1: EU ➔ PHASE 2: SEOUL'}
                  </span>
                </div>
                <h3 className="font-['Playfair_Display'] text-2xl font-bold text-white mb-2">
                  {language === 'pt'
                    ? 'Conexões B2B via REST API & Protocolo MCP (Model Context Protocol)'
                    : 'B2B Supplier Connectors via REST API & MCP'}
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {language === 'pt'
                    ? 'Iniciamos as operações com fornecedores europeus (Silicon2 Europa, BigBuy e B2B Beauty NL) para entrega em 48-72h sem desembaraço alfandegário e com CPNP já homologado. Paralelamente, conectamos agentes de MCP aos gigantes de Seul (Cosmax, Kolmar, Q-Depot) para negociação de lotes maiores com margens de até 80%.'
                    : 'We start operations with European hubs (Silicon2 Europe, BigBuy, B2B Beauty NL) for 48h EU delivery with pre-approved CPNP dossiers, while running autonomous MCP agents against Seoul giants (Cosmax, Kolmar, Q-Depot) for high-margin scale.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <button
                  onClick={() => {
                    const newPings = {
                      'silicon2-eu': Math.floor(Math.random() * 15) + 30,
                      'bigbuy-eu': Math.floor(Math.random() * 20) + 35,
                      'b2b-beauty-nl': Math.floor(Math.random() * 10) + 38,
                      'q-depot-kr': Math.floor(Math.random() * 40) + 160,
                      'cosmax-rfq': Math.floor(Math.random() * 50) + 180,
                      'kolmar-rfq': Math.floor(Math.random() * 45) + 175,
                    };
                    setPings(newPings);
                  }}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-emerald-400">sensors</span>
                  {language === 'pt' ? 'Testar Latência dos Gateways' : 'Ping All Gateways'}
                </button>
              </div>
            </div>
          </div>

          {/* Supplier Contracting & Connection Matrix */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-['Playfair_Display'] text-xl font-semibold text-white">
                {language === 'pt' ? 'Entidades Comerciais & Como Firmar Contrato' : 'Authorized Commercial Entities & Contracting Guide'}
              </h4>
              <span className="text-xs text-zinc-400 font-mono">
                {language === 'pt' ? '6 Parceiros Verificados' : '6 Verified Partners'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Supplier 1: Silicon2 Europe */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold font-mono">
                        S2
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">Silicon2 Europe B.V.</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Polônia / Alemanha (EU Bonded)</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {pings['silicon2-eu']}ms
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>B2B Wholesale & Bonded European Distribution Agreement</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Cadastro no portal B2B Silicon2 com NIF/VAT da UE.\n2. Assinatura de termo de distribuição.\n3. Emissão de API Key no painel de desenvolvedor.'
                          : '1. Register on Silicon2 B2B with valid EU VAT/NIF.\n2. Execute digital Distribution Agreement.\n3. Issue API Key from developer portal.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/query_silicon2_eu_stock</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://silicon2.net"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal de Cadastro' : 'B2B Portal'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('query_silicon2_eu_stock');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>

              {/* Supplier 2: BigBuy B2B EU */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center font-bold font-mono">
                        BB
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">BigBuy / Dropee B2B</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Valência / UE (48h Express)</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {pings['bigbuy-eu']}ms
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>European Multi-Channel Wholesale & REST API Contract</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Conta B2B Enterprise em bigbuy.eu.\n2. Validação automática de CPNP nos cosméticos.\n3. Conexão via OAuth 2.0 & Token Bearer.'
                          : '1. Register Enterprise B2B account on bigbuy.eu.\n2. Automatic CPNP compliance dossier check.\n3. Connect via OAuth 2.0 & Bearer Token.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/query_bigbuy_inventory</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://bigbuy.eu"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal de Cadastro' : 'B2B Portal'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('query_bigbuy_inventory');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>

              {/* Supplier 3: B2B Beauty Wholesale Europe */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold font-mono">
                        NL
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">B2B Beauty Wholesale B.V.</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Rotterdam, Holanda (CPNP Pronto)</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {pings['b2b-beauty-nl']}ms
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>Authorized EU Importer & Sub-Distributor Master Agreement</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Abertura de conta comercial com EORI europeu.\n2. Depósito de garantia mínimo (€500 para micro-lotes).\n3. Sincronização de catálogo diário via JSON Feed.'
                          : '1. Commercial account with EU EORI registration.\n2. Low minimum security deposit (€500 for micro-batches).\n3. Daily stock sync via JSON Webhook/Feed.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/get_eu_bonded_stock</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://b2bbeautynetwork.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal de Cadastro' : 'B2B Portal'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('get_eu_bonded_stock');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>

              {/* Supplier 4: Q-Depot Korea */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold font-mono">
                        QD
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">Q-Depot Wholesale Korea</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Seul, Coreia (Mais de 300 Marcas)</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-zinc-800 text-zinc-300 border border-white/10 flex items-center gap-1">
                      {pings['q-depot-kr']}ms (Incheon)
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>Direct Korean Export Master Supply Agreement (FOB / DDP)</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Registro corporativo em q-depot.com.\n2. Cotações automáticas com desconto por volume (MOQ $300).\n3. Pagamentos em USD/EUR via T/T ou Cartão.'
                          : '1. Corporate registration on q-depot.com.\n2. Automated tiered volume quotes (MOQ $300).\n3. Multi-currency settlement via Wire/T/T.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/quote_bulk_korea</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://q-depot.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal de Cadastro' : 'B2B Portal'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('quote_bulk_korea');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>

              {/* Supplier 5: Cosmax Inc. */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center font-bold font-mono">
                        CX
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">Cosmax Inc. (Gyeonggi Lab)</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Líder Global OEM/ODM Nº 1</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 flex items-center gap-1">
                      {pings['cosmax-rfq']}ms (RFQ Direct)
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>OEM/ODM Custom Formulation & Manufacturing Master License</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Submissão de Briefing Técnico via Portal RFQ.\n2. Assinatura de NDA & Envio de Amostras de Laboratório.\n3. Contrato de Produção (MOQ 1.000u) com CPNP e PIF completos.'
                          : '1. Submit Technical Briefing via RFQ Portal.\n2. Mutual NDA & Lab sample formulation cycle.\n3. Master Manufacturing Contract (MOQ 1,000u) with CPNP PIF dossier.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/generate_cosmax_rfq_dossier</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://www.cosmax.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal Corporativo' : 'Cosmax Global'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('generate_cosmax_rfq_dossier');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>

              {/* Supplier 6: Kolmar Korea */}
              <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold font-mono">
                        KK
                      </div>
                      <div>
                        <h5 className="font-semibold text-white text-base">Kolmar Korea Co., Ltd.</h5>
                        <p className="text-[11px] text-zinc-400 font-mono">Especialista em Filtros Solares & Seruns</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-zinc-800 text-zinc-300 border border-white/10 flex items-center gap-1">
                      {pings['kolmar-rfq']}ms (EDI Active)
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-zinc-300 my-4">
                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-[#d4af37] block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Tipo de Contrato:' : 'Contract Type:'}
                      </strong>
                      <span>Sunscreen & Clinical Skincare OEM/ODM Manufacturing Contract</span>
                    </div>

                    <div className="p-2.5 bg-zinc-800/60 rounded-lg border border-white/5">
                      <strong className="text-zinc-400 block font-mono text-[10px] uppercase mb-0.5">
                        {language === 'pt' ? 'Como Firmar Contrato:' : 'How to Contract:'}
                      </strong>
                      <p className="text-[11px] text-zinc-300 leading-relaxed">
                        {language === 'pt'
                          ? '1. Contato com a Divisão Global Export Seul.\n2. Validação de estabilidade UV e CPNP/FDA.\n3. Contrato de fornecimento anual em escala.'
                          : '1. Engagement with Global Export Division Seoul.\n2. UV stability and EU CPNP/FDA dossier certification.\n3. Annual volume manufacturing agreement.'}
                      </p>
                    </div>

                    <div className="p-2 bg-zinc-950 rounded-lg border border-white/5 font-mono text-[10px]">
                      <span className="text-zinc-400 block">MCP Tool:</span>
                      <span className="text-[#d4af37]">tools/calculate_landed_arbitrage</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex gap-2">
                  <a
                    href="https://www.kolmar.co.kr"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold text-center border border-white/10 transition-colors"
                  >
                    {language === 'pt' ? 'Portal Corporativo' : 'Kolmar Korea'}
                  </a>
                  <button
                    onClick={() => {
                      setMcpSelectedTool('calculate_landed_arbitrage');
                      const element = document.getElementById('mcp-live-tester');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2 bg-[#d4af37]/20 hover:bg-[#d4af37]/30 text-[#d4af37] rounded-lg text-xs font-mono font-bold border border-[#d4af37]/40 cursor-pointer"
                  >
                    MCP Test
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive MCP Tool Test Console */}
          <div id="mcp-live-tester" className="bg-zinc-900 rounded-2xl p-6 md:p-8 border border-white/10 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/40 uppercase">
                    MCP TERMINAL SANDBOX
                  </span>
                </div>
                <h4 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  {language === 'pt' ? 'Console Interativo de Ferramentas MCP dos Agentes' : 'Agent MCP Tool Interactive Terminal'}
                </h4>
                <p className="text-xs text-zinc-400">
                  {language === 'pt'
                    ? 'Execute chamadas em tempo real simulando a inteligência dos agentes de Sourcing e Verificação.'
                    : 'Execute live simulated tool calls used by autonomous sourcing and compliance agents.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={mcpSelectedTool}
                  onChange={(e) => {
                    setMcpSelectedTool(e.target.value);
                    setMcpOutput(null);
                  }}
                  className="bg-zinc-800 border border-white/10 text-xs text-white rounded-xl px-3 py-2.5 font-mono focus:outline-hidden focus:border-[#d4af37]"
                >
                  <option value="query_silicon2_eu_stock">tools/query_silicon2_eu_stock</option>
                  <option value="query_bigbuy_inventory">tools/query_bigbuy_inventory</option>
                  <option value="get_eu_bonded_stock">tools/get_eu_bonded_stock</option>
                  <option value="quote_bulk_korea">tools/quote_bulk_korea</option>
                  <option value="generate_cosmax_rfq_dossier">tools/generate_cosmax_rfq_dossier</option>
                  <option value="calculate_landed_arbitrage">tools/calculate_landed_arbitrage</option>
                </select>

                <button
                  onClick={() => {
                    setMcpTesting(true);
                    setTimeout(() => {
                      let res: any = {};
                      if (mcpSelectedTool === 'query_silicon2_eu_stock') {
                        res = {
                          status: '200 OK',
                          supplier: 'Silicon2 Europe B.V.',
                          warehouse_location: 'Warsaw Hub (Poland)',
                          delivery_eta: '48h to Portugal/Spain/France',
                          cpnp_registered: true,
                          available_skus: [
                            { sku: 'VT-REEDLE-100', in_stock: 420, wholesale_eur: 9.80, msrp_eur: 28.00 },
                            { sku: 'PDRN-SALMON-SERUM', in_stock: 180, wholesale_eur: 11.20, msrp_eur: 38.00 },
                            { sku: 'CENTELLA-CALM-GEL', in_stock: 650, wholesale_eur: 6.40, msrp_eur: 22.00 }
                          ],
                          mcp_verdict: 'FAST TEST RECOMMENDED - Zero import tax risk.'
                        };
                      } else if (mcpSelectedTool === 'query_bigbuy_inventory') {
                        res = {
                          status: '200 OK',
                          gateway: 'BigBuy Valencia REST API',
                          auth_mode: 'Bearer Token (Active)',
                          ping: '45ms',
                          vat_status: 'Intra-Community Exempt (0% VAT Reverse Charge)',
                          catalog_sync: '100% Synced (1,482 K-Beauty Items in EU)',
                          mcp_verdict: 'IMMEDIATE DISPATCH READY'
                        };
                      } else if (mcpSelectedTool === 'generate_cosmax_rfq_dossier') {
                        res = {
                          status: '200 OK',
                          manufacturer: 'Cosmax Inc. (Gyeonggi Formulation Center)',
                          oem_capacity: '1,000,000 units/month',
                          suggested_batch_size: 1000,
                          unit_cost_fob_krw: 4800,
                          unit_cost_eur: 3.42,
                          eu_landed_cost_eur: 5.15,
                          retail_margin_potential: '78.5%',
                          iso_certification: ['ISO 22716', 'CGMP', 'ECOCERT'],
                          mcp_verdict: 'APPROVE RFQ FOR PILOT BATCH'
                        };
                      } else {
                        res = {
                          status: '200 OK',
                          tool: mcpSelectedTool,
                          timestamp: new Date().toISOString(),
                          arbitrage_margin: '64.2%',
                          recommendation: 'STRATEGY: TEST FIRST WITH EU STOCK (20u), SCALE WITH KOREA FOB (500u)'
                        };
                      }
                      setMcpOutput(res);
                      setMcpTesting(false);
                    }, 800);
                  }}
                  disabled={mcpTesting}
                  className="px-4 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-semibold text-xs font-mono uppercase rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                  {mcpTesting ? (language === 'pt' ? 'Executando MCP...' : 'Running Tool...') : (language === 'pt' ? 'Executar Tool' : 'Run Tool')}
                </button>
              </div>
            </div>

            {/* Output Console Box */}
            <div className="bg-zinc-950 rounded-xl p-4 border border-white/5 font-mono text-xs text-zinc-300">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-3 text-[11px] text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  <span>MCP SERVER / JSON-RPC 2.0 PROTOCOL</span>
                </div>
                <span>STATUS: READY</span>
              </div>

              {mcpTesting ? (
                <div className="py-6 flex items-center justify-center gap-2 text-zinc-400">
                  <span className="w-4 h-4 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
                  <span>{language === 'pt' ? 'Enviando comando MCP e consultando endpoint B2B...' : 'Querying B2B provider via MCP Tool...'}</span>
                </div>
              ) : mcpOutput ? (
                <pre className="text-emerald-400 overflow-x-auto text-[11px] leading-relaxed">
                  {JSON.stringify(mcpOutput, null, 2)}
                </pre>
              ) : (
                <div className="text-zinc-500 py-4 text-center">
                  {language === 'pt'
                    ? 'Selecione uma ferramenta MCP acima e clique em "Executar Tool" para ver a resposta em tempo real.'
                    : 'Select an MCP Tool above and click "Run Tool" to inspect real-time payload.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* ========================================================================= */}
      {/* SUPPLIER SCORE BREAKDOWN MODAL (0-100) */}
      {/* ========================================================================= */}
      {selectedScoreSupplier && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-white/10 relative text-zinc-300 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedScoreSupplier(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center font-bold text-lg font-['Playfair_Display']">
                {selectedScoreSupplier.initial}
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#d4af37] font-bold uppercase">
                  {selectedScoreSupplier.type}
                </span>
                <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
                  {selectedScoreSupplier.name}
                </h3>
              </div>
            </div>

            {/* Overall Score Banner */}
            <div className="bg-zinc-800/80 rounded-xl p-4 border border-white/10 flex justify-between items-center mb-5">
              <div>
                <span className="text-xs text-zinc-400 block font-mono">SUPPLIER OVERALL SCORE</span>
                <strong className="text-3xl font-mono font-bold text-[#d4af37]">
                  {selectedScoreSupplier.score}/100
                </strong>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block font-mono">CONFIDENCE</span>
                <span className="text-emerald-400 font-mono font-bold text-sm">
                  {selectedScoreSupplier.scoreBreakdown.confidence}%
                </span>
                <span className="text-[10px] text-zinc-500 block font-mono">
                  Verified: {selectedScoreSupplier.lastVerified}
                </span>
              </div>
            </div>

            {/* 10-Dimensional Score Breakdown */}
            <div className="space-y-3 mb-6 text-xs font-mono">
              <h4 className="text-[11px] text-zinc-400 uppercase tracking-wider font-bold">
                {language === 'pt' ? 'Detalhamento em 10 Dimensões de Risco & Performance:' : '10-Dimension Risk & Performance Audit:'}
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Authenticity:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.authenticity}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Reliability:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.reliability}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Brand Authorization:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.brandAuthorization}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">EU Readiness:</span>
                  <strong className="text-emerald-400">{selectedScoreSupplier.scoreBreakdown.euReadiness}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">MOQ Flexibility:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.moqFlexibility}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Price Competitiveness:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.priceCompetitiveness}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Shipping Efficiency:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.shippingEfficiency}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Documentation Quality:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.documentationQuality}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Reputation:</span>
                  <strong className="text-white">{selectedScoreSupplier.scoreBreakdown.reputation}%</strong>
                </div>
                <div className="bg-zinc-800/40 p-2.5 rounded-lg border border-white/5 flex justify-between items-center">
                  <span className="text-zinc-400">Margin Potential:</span>
                  <strong className="text-emerald-400">{selectedScoreSupplier.scoreBreakdown.marginPotential}%</strong>
                </div>
              </div>
            </div>

            {/* Source & Verification */}
            <div className="bg-zinc-950/60 p-3 rounded-xl border border-white/5 text-[11px] space-y-1 mb-5">
              <div className="text-zinc-400">
                <strong>Source:</strong> {selectedScoreSupplier.source}
              </div>
              <div className="text-zinc-400 truncate">
                <strong>Registry URL:</strong>{' '}
                <a href={selectedScoreSupplier.sourceUrl} target="_blank" rel="noreferrer" className="text-[#d4af37] underline">
                  {selectedScoreSupplier.sourceUrl}
                </a>
              </div>
            </div>

            <button
              onClick={() => setSelectedScoreSupplier(null)}
              className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold cursor-pointer border border-white/10"
            >
              Close Scorecard
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* RFQ MODAL */}
      {/* ========================================================================= */}
      {isRfqModalOpen && selectedSupplierForRfq && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 rounded-2xl max-w-xl w-full p-6 md:p-8 shadow-2xl border border-white/10 relative text-zinc-300 animate-scaleIn">
            <button
              onClick={() => setIsRfqModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">send</span>
              </div>
              <div>
                <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
                  {t('suppliers.rfq_modal.title')}
                </h3>
                <p className="text-xs text-zinc-400">
                  {selectedSupplierForRfq.name} • {selectedSupplierForRfq.city}, {selectedSupplierForRfq.country}
                </p>
              </div>
            </div>

            <form onSubmit={handleSendRfq} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  {t('suppliers.rfq_modal.category_label')}
                </label>
                <input
                  type="text"
                  value={rfqCategory}
                  onChange={(e) => setRfqCategory(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                    {t('suppliers.rfq_modal.volume_label')}
                  </label>
                  <input
                    type="text"
                    value={rfqVolume}
                    onChange={(e) => setRfqVolume(e.target.value)}
                    className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                    {t('suppliers.rfq_modal.destination_label')}
                  </label>
                  <input
                    type="text"
                    value={rfqDestination}
                    onChange={(e) => setRfqDestination(e.target.value)}
                    className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  {t('suppliers.rfq_modal.requirements_label')}
                </label>
                <textarea
                  rows={3}
                  value={rfqNotes}
                  onChange={(e) => setRfqNotes(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRfqModalOpen(false)}
                  className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer border border-white/10"
                >
                  {t('suppliers.rfq_modal.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span>
                  {t('suppliers.rfq_modal.submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EVIDENCE DETAIL MODAL */}
      {/* ========================================================================= */}
      {evidenceModalData.isOpen && evidenceModalData.item && (
        <EvidenceDetailModal
          isOpen={evidenceModalData.isOpen}
          onClose={() => setEvidenceModalData({ isOpen: false })}
          title={evidenceModalData.item.title}
          dataMode={evidenceModalData.item.dataMode}
          source={evidenceModalData.item.source}
          sourceUrl={evidenceModalData.item.sourceUrl}
          capturedAt={evidenceModalData.item.capturedAt}
          confidence={evidenceModalData.item.confidence}
          evidence={evidenceModalData.item.evidence}
          verificationStatus={evidenceModalData.item.verificationStatus}
          economicBreakdown={evidenceModalData.item.economicBreakdown}
        />
      )}

      {/* ========================================================================= */}
      {/* HUMAN APPROVAL MODAL */}
      {/* ========================================================================= */}
      <HumanApprovalModal
        isOpen={approvalModalData.isOpen}
        onClose={() => setApprovalModalData({ isOpen: false })}
        onConfirm={handleConfirmApproval}
        initialData={approvalModalData.data}
      />
    </div>
  );
};
