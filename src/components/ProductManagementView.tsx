import React, { useState, useEffect } from 'react';
import { Product, ViewMode, ApprovalRecord } from '../types';
import { PRODUCTS, SUPPLIERS, INITIAL_APPROVALS } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { HumanApprovalModal } from './HumanApprovalModal';
import { DataIntegrityBadge } from './DataIntegrityBadge';
import { EvidenceDetailModal } from './EvidenceDetailModal';
import { ProductFormModal } from './ProductFormModal';
import { dataIntegrityService } from '../services/dataIntegrityService';

interface ProductManagementViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAnalysisModal: (query?: string) => void;
  onOpenSocialModal?: (productName?: string) => void;
}

export const ProductManagementView: React.FC<ProductManagementViewProps> = ({
  onNavigate,
  onOpenAnalysisModal,
  onOpenSocialModal,
}) => {
  const { t, language } = useLanguage();
  const [productsList, setProductsList] = useState<Product[]>(() => dataIntegrityService.getProducts());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCompliance, setFilterCompliance] = useState<'All' | 'CPNP Ready' | 'PIF Missing'>('All');
  const [filterStrategy, setFilterStrategy] = useState<string>('ALL');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Product Create/Edit Modal state
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [selectedProductToEdit, setSelectedProductToEdit] = useState<Product | null>(null);

  const [evidenceModalData, setEvidenceModalData] = useState<{
    isOpen: boolean;
    item?: any;
  }>({ isOpen: false });

  // Approval Modal state
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [approvalModalData, setApprovalModalData] = useState<any>(null);
  const [approvalToast, setApprovalToast] = useState(false);

  // Subscribe to live products repository updates
  useEffect(() => {
    const unsubscribe = dataIntegrityService.subscribe(() => {
      setProductsList(dataIntegrityService.getProducts());
    });
    return unsubscribe;
  }, []);

  const filteredProducts = productsList.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCompliance =
      filterCompliance === 'All' || item.complianceStatus === filterCompliance;

    const matchesStrategy =
      filterStrategy === 'ALL' || item.acquisitionStrategy === filterStrategy;

    return matchesSearch && matchesCompliance && matchesStrategy;
  });

  const handleOpenApproval = (prod: Product) => {
    setApprovalModalData({
      productName: prod.name,
      supplierName: prod.supplierOptions?.find((s) => s.isRecommended)?.supplierName || 'SilkRoad K-Beauty / Cosmax',
      quantity: prod.sourcingVerdict?.recommendedInitialOrder || 20,
      capitalRequired: prod.sourcingVerdict?.capitalRequired || 182,
      strategy: prod.acquisitionStrategy || 'MICRO-STOCK',
    });
    setIsApprovalModalOpen(true);
  };

  const handleConfirmApproval = (record: ApprovalRecord) => {
    INITIAL_APPROVALS.unshift(record);
    setApprovalToast(true);
    setTimeout(() => setApprovalToast(false), 4000);
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12">
      {/* Toast */}
      {approvalToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-300 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <span className="material-symbols-outlined text-[20px] text-emerald-400">check_circle</span>
          <span className="text-xs font-semibold">
            {language === 'pt' ? 'Ordem de compra aprovada com sucesso e registrada na auditoria!' : 'Purchase order successfully authorized and logged to audit ledger!'}
          </span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold text-[#d4af37] uppercase bg-[#d4af37]/15 px-2 py-0.5 rounded border border-[#d4af37]/30">
              {language === 'pt' ? 'ESTOQUE & DECISÕES DE SOURCING' : 'INVENTORY & SOURCING DECISION ENGINE'}
            </span>
          </div>
          <h2 className="font-['Playfair_Display'] text-[32px] font-semibold text-white">
            {language === 'pt' ? 'Produtos, Margem & Aquisição' : 'Product & Sourcing Intelligence'}
          </h2>
          <p className="text-zinc-400 font-['Geist'] text-[15px] mt-1">
            {language === 'pt'
              ? 'Gerencie estoque, rastreie conformidade CPNP e execute estratégias de aquisição com alocação eficiente de capital.'
              : 'Manage inventory, track EU CPNP compliance, and execute risk-controlled acquisition strategies.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'pt' ? 'Buscar produtos, marcas...' : 'Search products, brands...'}
              className="pl-10 pr-4 py-2 bg-zinc-900 border border-white/10 rounded-lg focus:border-[#d4af37] focus:outline-hidden transition-shadow w-full md:w-56 text-sm font-['Geist'] text-white placeholder-zinc-500 shadow-xs"
            />
          </div>

          <select
            value={filterStrategy}
            onChange={(e) => setFilterStrategy(e.target.value)}
            className="bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-hidden focus:border-[#d4af37]"
          >
            <option value="ALL">{language === 'pt' ? 'Todas as Estratégias' : 'All Strategies'}</option>
            <option value="TEST FIRST">TEST FIRST</option>
            <option value="MICRO-STOCK">MICRO-STOCK</option>
            <option value="WHOLESALE">WHOLESALE</option>
            <option value="DIRECT KOREA">DIRECT KOREA</option>
            <option value="PRIVATE LABEL">PRIVATE LABEL</option>
            <option value="AVOID">AVOID</option>
          </select>

          <button
            onClick={() =>
              setFilterCompliance((prev) => (prev === 'All' ? 'PIF Missing' : 'All'))
            }
            className={`p-2 border rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer ${
              filterCompliance !== 'All'
                ? 'bg-red-950/80 text-red-400 border-red-700/40'
                : 'bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
            title="Toggle Compliance Filter"
          >
            <span className="material-symbols-outlined text-[20px]">filter_list</span>
            {filterCompliance !== 'All' && <span>Filtered</span>}
          </button>

          {/* Primary Action: Cadastrar Novo Produto */}
          <button
            id="btn-add-new-product"
            onClick={() => {
              setSelectedProductToEdit(null);
              setIsProductFormOpen(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#d4af37] via-[#f7e8a9] to-[#d4af37] text-black font-bold text-xs flex items-center gap-1.5 shadow-md hover:brightness-110 transition-all cursor-pointer"
            title="Cadastrar Novo Produto para Venda"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>{language === 'pt' ? 'Cadastrar Novo Produto' : 'Add New Product'}</span>
          </button>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: KPIs + Product Inventory Table (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 3 KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* KPI 1 */}
            <div className="bg-zinc-900 rounded-xl p-5 border border-white/10 shadow-xl relative overflow-hidden group">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="material-symbols-outlined text-[#d4af37]">inventory</span>
                <h3 className="font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Total Active Products
                </h3>
              </div>
              <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
                1,248
              </div>
              <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1 font-['Geist']">
                <span className="material-symbols-outlined text-[16px] text-emerald-400">
                  arrow_upward
                </span>
                <span>+12% this month</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div
              onClick={() => setFilterCompliance('PIF Missing')}
              className="bg-zinc-900 rounded-xl p-5 border border-white/10 shadow-xl relative overflow-hidden group cursor-pointer hover:border-red-500/50 transition-colors"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <span className="material-symbols-outlined text-red-400">gavel</span>
                <h3 className="font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Compliance Alerts
                </h3>
              </div>
              <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
                14
              </div>
              <div className="text-xs text-red-400 mt-1 flex items-center gap-1 font-['Geist']">
                <span className="material-symbols-outlined text-[16px]">warning</span>
                <span>Action required (CPNP)</span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="bg-zinc-900 rounded-xl p-5 border border-white/10 shadow-xl relative overflow-hidden group">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="material-symbols-outlined text-[#d4af37]">monitoring</span>
                <h3 className="font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Avg. Sourcing Margin
                </h3>
              </div>
              <div className="font-['Playfair_Display'] text-[28px] font-semibold text-white">
                68.4%
              </div>
              <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1 font-['Geist']">
                <span className="material-symbols-outlined text-[16px] text-emerald-400">
                  arrow_upward
                </span>
                <span>+2.1% from Q2</span>
              </div>
            </div>
          </div>

          {/* Product Inventory Table Card */}
          <div className="bg-zinc-900 rounded-xl border border-white/10 shadow-xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-zinc-900/90">
              <div>
                <h3 className="font-['Playfair_Display'] text-[20px] font-semibold text-white">
                  {language === 'pt' ? 'Inventário & Matriz de Aquisição' : 'Product Inventory & Acquisition Matrix'}
                </h3>
                <span className="text-xs text-zinc-400">
                  {language === 'pt' ? 'Clique em qualquer produto para abrir o dossiê de fornecedor e aprovação' : 'Click any product row to view supplier options & AI acquisition verdict'}
                </span>
              </div>
              <button
                onClick={() => onNavigate('supplier-intel')}
                className="text-[#d4af37] hover:bg-[#d4af37]/10 px-3 py-1.5 rounded-md transition-colors text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                {language === 'pt' ? 'Ver Comparador Completo' : 'Open Sourcing Hub'}
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-zinc-800/50">
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Product / Brand
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-right">
                      Preço / Margem
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-center">
                      Link de Venda
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-center">
                      Strategy
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-right">
                      Stock
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Compliance
                    </th>
                    <th className="p-4 font-['Geist'] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono text-[14px]">
                  {filteredProducts.map((p) => {
                    const isHighTrend = p.trendScore >= 95;
                    const isCompliant = p.complianceStatus === 'CPNP Ready';
                    const hasCheckout = Boolean(p.checkoutUrl || p.affiliateLink);

                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedProduct(p)}
                        className="hover:bg-zinc-800/40 transition-colors cursor-pointer group"
                      >
                        <td className="p-4 font-['Geist']">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 rounded-md object-cover border border-white/10 bg-zinc-950"
                            />
                            <div>
                              <div className="text-white font-medium text-[14px] group-hover:text-[#d4af37] transition-colors">
                                {p.name}
                              </div>
                              <div className="text-[12px] text-zinc-400">
                                By {p.brand} • <span className="text-zinc-500">{p.volume || '50ml'}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-right">
                          {p.price != null && Number.isFinite(p.price) && p.price > 0 ? (
                            <>
                              <div className="text-white font-bold font-mono text-[14px]">
                                €{p.price.toFixed(2)}
                              </div>
                              <div className="text-emerald-400 font-mono text-[11px] font-semibold">
                                {p.margin != null ? `+${p.margin}% margem` : '—'}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="text-amber-400 font-bold font-mono text-[12px]">
                                Indisponível
                              </div>
                              <div className="text-zinc-500 font-mono text-[10px]">
                                Sem preço confirmado
                              </div>
                            </>
                          )}
                        </td>

                        <td className="p-4 text-center">
                          {hasCheckout ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                              <span className="material-symbols-outlined text-[12px]">link</span>
                              Ativo
                            </span>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProductToEdit(p);
                                setIsProductFormOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-amber-400 bg-amber-950/60 border border-amber-800/50 hover:bg-amber-900/60 cursor-pointer"
                              title="Adicionar link de checkout direto"
                            >
                              + Add Link
                            </button>
                          )}
                        </td>

                        <td className="p-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                              p.acquisitionStrategy === 'TEST FIRST'
                                ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                : p.acquisitionStrategy === 'MICRO-STOCK'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : p.acquisitionStrategy === 'WHOLESALE'
                                ? 'bg-blue-950 text-blue-400 border border-blue-800'
                                : p.acquisitionStrategy === 'PRIVATE LABEL'
                                ? 'bg-purple-950 text-purple-400 border border-purple-800'
                                : 'bg-red-950 text-red-400 border border-red-800'
                            }`}
                          >
                            {p.acquisitionStrategy || 'MICRO-STOCK'}
                          </span>
                        </td>

                        <td className="p-4 text-right font-mono text-zinc-200 font-medium">
                          {(p.stock_real ?? p.stock ?? 0).toLocaleString()}
                        </td>

                        <td className="p-4">
                          {isCompliant ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-700/40 font-['Geist']">
                              <span className="material-symbols-outlined text-[13px] mr-1">
                                check_circle
                              </span>
                              CPNP Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-950/80 text-red-400 border border-red-700/40 font-['Geist']">
                              <span className="material-symbols-outlined text-[13px] mr-1">
                                warning
                              </span>
                              PIF Missing
                            </span>
                          )}
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProductToEdit(p);
                                setIsProductFormOpen(true);
                              }}
                              className="p-1.5 rounded-md bg-zinc-800 hover:bg-[#d4af37] text-zinc-300 hover:text-black transition-colors cursor-pointer"
                              title="Editar Produto, Preços & Links"
                            >
                              <span className="material-symbols-outlined text-[16px]">edit</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEvidenceModalData({
                                  isOpen: true,
                                  item: {
                                    title: p.name,
                                    dataMode: p.dataMode || 'DEMO',
                                    source: p.source || 'Authorized K-Beauty Wholesale Catalog',
                                    sourceUrl: p.sourceUrl,
                                    capturedAt: p.lastVerifiedAt || '2026-08-16',
                                    confidence: p.confidence || 90,
                                    evidence: p.evidence,
                                    verificationStatus: p.verificationStatus,
                                    economics: {
                                      landedCostPerUnit:
                                        p.economics?.wholesaleCost ??
                                        p.wholesaleCost ??
                                        (p.price != null && p.margin != null
                                          ? p.price * (1 - p.margin / 100)
                                          : null),
                                      retailPriceTarget: p.price,
                                      estimatedNetMarginPercent: p.margin ?? null
                                    }
                                  }
                                });
                              }}
                              className="p-1.5 rounded-md bg-zinc-800/60 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                              title="Ver Auditoria de Dados & Evidência"
                            >
                              <span className="material-symbols-outlined text-[16px]">verified</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Margin Analysis & Verified Suppliers (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Margin Analysis Chart Card */}
          <div className="bg-zinc-900 rounded-xl p-5 border border-white/10 shadow-xl relative overflow-hidden text-zinc-300">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white">
                Margin Analysis
              </h3>
              <button
                onClick={() => onOpenAnalysisModal('Margin & Sourcing Economics')}
                className="text-zinc-400 hover:text-white cursor-pointer"
                title="Options"
              >
                <span className="material-symbols-outlined">more_vert</span>
              </button>
            </div>
            <div className="text-xs text-zinc-400 font-['Geist'] mb-6">
              Landed Cost vs Retail Price (Top 5 Categories)
            </div>

            {/* Interactive Bar Chart */}
            <div className="h-48 flex items-end gap-3 px-2 pb-2 relative border-b border-white/5">
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-[10px] text-zinc-500 -ml-1 py-1 font-mono">
                <span>80%</span>
                <span>40%</span>
                <span>0%</span>
              </div>

              {/* Bar 1: Serums (75%) */}
              <div className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                <div className="w-full bg-[#d4af37]/70 group-hover:bg-[#d4af37] transition-all rounded-t-xs h-[75%] relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono border border-white/10">
                    Serums (75%)
                  </div>
                </div>
              </div>

              {/* Bar 2: Creams (60%) */}
              <div className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                <div className="w-full bg-[#d4af37]/70 group-hover:bg-[#d4af37] transition-all rounded-t-xs h-[60%] relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono border border-white/10">
                    Creams (60%)
                  </div>
                </div>
              </div>

              {/* Bar 3: Masks (85%) */}
              <div className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                <div className="w-full bg-[#d4af37]/70 group-hover:bg-[#d4af37] transition-all rounded-t-xs h-[85%] relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono border border-white/10">
                    Masks (85%)
                  </div>
                </div>
              </div>

              {/* Bar 4: Sunscreens (30% - Risk in Coral) */}
              <div className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                <div className="w-full bg-red-900/60 group-hover:bg-red-800/80 transition-all rounded-t-xs h-[30%] relative border-t-2 border-red-500">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono border border-white/10">
                    Sunscreens (30%) - Risk
                  </div>
                </div>
              </div>

              {/* Bar 5: Cleansers (68%) */}
              <div className="flex-1 flex flex-col justify-end items-center group relative cursor-pointer">
                <div className="w-full bg-[#d4af37]/70 group-hover:bg-[#d4af37] transition-all rounded-t-xs h-[68%] relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-mono border border-white/10">
                    Cleansers (68%)
                  </div>
                </div>
              </div>
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between mt-2 text-[11px] text-zinc-400 px-2 font-mono font-medium">
              <span>Srm</span>
              <span>Crm</span>
              <span>Msk</span>
              <span className="text-red-400 font-bold">Sun</span>
              <span>Cln</span>
            </div>
          </div>

          {/* Verified Suppliers Directory */}
          <div className="bg-zinc-900 rounded-xl border border-white/10 shadow-xl overflow-hidden text-zinc-300">
            <div className="p-5 border-b border-white/5 bg-zinc-900/90 flex justify-between items-center">
              <h3 className="font-['Playfair_Display'] text-[18px] font-semibold text-white">
                {language === 'pt' ? 'Fornecedores Homologados' : 'Verified Suppliers'}
              </h3>
              <button
                onClick={() => onNavigate('supplier-intel')}
                className="text-xs text-[#d4af37] font-semibold hover:underline"
              >
                {language === 'pt' ? 'Ver Todos' : 'View All'}
              </button>
            </div>

            <div className="divide-y divide-white/5">
              {SUPPLIERS.slice(0, 4).map((supplier) => (
                <div
                  key={supplier.id}
                  onClick={() => onNavigate('supplier-intel')}
                  className="p-4 hover:bg-zinc-800/40 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30">
                      {supplier.initial}
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-white font-['Geist']">
                        {supplier.name}
                      </div>
                      <div className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-[14px] text-emerald-400">
                          verified
                        </span>
                        <span>{supplier.type}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold font-mono text-[#d4af37]">
                      {supplier.score}/100
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                      Score
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Product Sourcing & Strategy Dossier Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-white/10 relative animate-scaleIn text-zinc-300 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-full hover:bg-zinc-800 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>

            <div className="flex gap-4 items-start mb-5">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-16 h-16 rounded-xl object-cover border border-white/10 bg-zinc-950"
              />
              <div>
                <span className="text-[11px] font-mono text-[#d4af37] uppercase tracking-wider font-semibold">
                  SKU #{selectedProduct.id} • {selectedProduct.category}
                </span>
                <h3 className="font-['Playfair_Display'] text-[22px] font-semibold text-white">
                  {selectedProduct.name}
                </h3>
                <p className="text-xs text-zinc-400">Manufactured by {selectedProduct.brand}</p>
              </div>
            </div>

            {/* Strategy & AI Verdict Banner */}
            {selectedProduct.sourcingVerdict && (
              <div className="bg-zinc-800/80 rounded-xl p-4 border border-[#d4af37]/30 mb-5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="px-2 py-0.5 bg-[#d4af37] text-black font-mono font-bold text-[10px] rounded uppercase">
                    STRATEGY: {selectedProduct.acquisitionStrategy}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    VERDICT: {selectedProduct.sourcingVerdict.recommendation}
                  </span>
                </div>
                <p className="text-xs text-zinc-200">{selectedProduct.sourcingVerdict.reasoning}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-center font-mono text-[11px]">
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase">Recommended Batch</span>
                    <strong className="text-white">{selectedProduct.sourcingVerdict.recommendedInitialOrder} units</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase">Capital Required</span>
                    <strong className="text-emerald-400">€{selectedProduct.sourcingVerdict.capitalRequired}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase">Est. Landed Margin</span>
                    <strong className="text-emerald-400">{selectedProduct.sourcingVerdict.estimatedMargin}%</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Sourcing Options Table */}
            {selectedProduct.supplierOptions && selectedProduct.supplierOptions.length > 0 && (
              <div className="mb-5 space-y-2">
                <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">
                  {language === 'pt' ? 'Canais de Fornecimento Identificados:' : 'Available Sourcing Channels:'}
                </h4>
                <div className="space-y-2">
                  {selectedProduct.supplierOptions.map((opt, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border text-xs flex justify-between items-center ${
                        opt.isRecommended ? 'bg-[#d4af37]/10 border-[#d4af37]/40' : 'bg-zinc-800/40 border-white/5'
                      }`}
                    >
                      <div>
                        <strong className="text-white block">{opt.supplierName}</strong>
                        <span className="text-[11px] text-zinc-400 font-mono">
                          MOQ: {opt.moq}u • Unit: {opt.unitCost != null ? `€${opt.unitCost.toFixed(2)}` : '—'} • Landed: {opt.estimatedLandedCost != null ? `€${opt.estimatedLandedCost.toFixed(2)}` : '—'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-400 font-mono font-bold block">{opt.estimatedMargin}% Margin</span>
                        <span className="text-[10px] text-zinc-400">{opt.leadTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => setSelectedProduct(null)}
                className="py-2.5 px-4 border border-white/10 text-xs font-semibold rounded-xl text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                {language === 'pt' ? 'Fechar' : 'Close'}
              </button>

              {onOpenSocialModal && (
                <button
                  onClick={() => {
                    const prodName = selectedProduct.name;
                    setSelectedProduct(null);
                    onOpenSocialModal(prodName);
                  }}
                  className="py-2.5 px-4 bg-[#d4af37]/15 hover:bg-[#d4af37]/25 text-[#d4af37] border border-[#d4af37]/40 text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">campaign</span>
                  {language === 'pt' ? 'Criar Mídia Social (IA)' : 'Create Viral Ads (AI)'}
                </button>
              )}

              <button
                onClick={() => {
                  const prod = selectedProduct;
                  setSelectedProduct(null);
                  setSelectedProductToEdit(prod);
                  setIsProductFormOpen(true);
                }}
                className="py-2.5 px-4 bg-[#d4af37] hover:bg-[#d4af37]/90 text-black text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span className="material-symbols-outlined text-[16px]">edit_note</span>
                <span>{language === 'pt' ? 'Editar Preço & Links' : 'Edit Price & Links'}</span>
              </button>

              <button
                onClick={() => {
                  const prod = selectedProduct;
                  setSelectedProduct(null);
                  handleOpenApproval(prod);
                }}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                {language === 'pt' ? 'Aprovar Compra / Lote' : 'Approve Purchase Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Modal */}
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
          economicBreakdown={evidenceModalData.item.economics}
        />
      )}

      {/* Human Approval Modal */}
      <HumanApprovalModal
        isOpen={isApprovalModalOpen}
        onClose={() => setIsApprovalModalOpen(false)}
        onConfirm={handleConfirmApproval}
        initialData={approvalModalData}
      />

      {/* Product Form Modal (Create / Edit Products, Prices, Links) */}
      <ProductFormModal
        isOpen={isProductFormOpen}
        onClose={() => {
          setIsProductFormOpen(false);
          setSelectedProductToEdit(null);
        }}
        productToEdit={selectedProductToEdit}
        onSaved={() => {
          setProductsList(dataIntegrityService.getProducts());
        }}
      />
    </div>
  );
};
