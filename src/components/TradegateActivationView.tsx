import React, { useState } from 'react';
import { 
  SupplierCatalogueProduct, 
  SupplierOnboardingTask, 
  SupplierRFQTemplate, 
  UserRole,
  Supplier
} from '../types';
import { dataIntegrityService } from '../services/dataIntegrityService';
import { useLanguage } from '../context/LanguageContext';
import { DataIntegrityBadge } from './DataIntegrityBadge';

interface TradegateActivationViewProps {
  onBackToMatrix?: () => void;
}

export const TradegateActivationView: React.FC<TradegateActivationViewProps> = ({
  onBackToMatrix
}) => {
  const { language } = useLanguage();
  const [role, setRole] = useState<UserRole>(() => dataIntegrityService.getRole());
  const [activeSubTab, setActiveSubTab] = useState<'onboarding' | 'catalogue' | 'rfq'>('catalogue');
  const [catalogueProducts, setCatalogueProducts] = useState<SupplierCatalogueProduct[]>(() => 
    dataIntegrityService.getCatalogueProducts('supp-tradegate')
  );
  const [onboardingTask, setOnboardingTask] = useState<SupplierOnboardingTask>(() => 
    dataIntegrityService.getOnboardingTaskBySupplier('supp-tradegate') || dataIntegrityService.getOnboardingTasks()[0]
  );
  const [rfqTemplate, setRfqTemplate] = useState<SupplierRFQTemplate>(() => 
    dataIntegrityService.getRfqTemplateBySupplier('supp-tradegate') || dataIntegrityService.getRfqTemplates()[0]
  );
  const [searchFilter, setSearchFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [feedbackToast, setFeedbackToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Supplier record
  const supplier: Supplier | undefined = dataIntegrityService.getSuppliers().find(s => s.id === 'supp-tradegate');

  const uniqueBrands = Array.from(new Set(catalogueProducts.map(p => p.brand))).sort();

  const filteredProducts = catalogueProducts.filter(p => {
    const matchSearch = p.productName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchFilter.toLowerCase());
    const matchBrand = brandFilter === 'ALL' || p.brand === brandFilter;
    return matchSearch && matchBrand;
  });

  const handleUpdateTaskStatus = (newStatus: SupplierOnboardingTask['status']) => {
    if (!onboardingTask) return;
    dataIntegrityService.updateOnboardingTaskStatus(onboardingTask.id, newStatus);
    const updated = dataIntegrityService.getOnboardingTaskBySupplier('supp-tradegate');
    if (updated) setOnboardingTask(updated);
    setFeedbackToast({
      type: 'success',
      message: `Onboarding status updated to ${newStatus}`
    });
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const handleApproveAndSendRfq = () => {
    if (!rfqTemplate) return;
    if (role !== 'ADMIN') {
      setFeedbackToast({
        type: 'error',
        message: 'Security Gate: Only ADMIN role can authorize and dispatch external RFQ templates.'
      });
      setTimeout(() => setFeedbackToast(null), 4000);
      return;
    }

    const res = dataIntegrityService.approveAndSendRfq(rfqTemplate.id, 'Owner (Admin)');
    if (res.success) {
      const updatedRfq = dataIntegrityService.getRfqTemplateBySupplier('supp-tradegate');
      if (updatedRfq) setRfqTemplate(updatedRfq);
      setFeedbackToast({
        type: 'success',
        message: 'RFQ successfully authorized & dispatched! Supplier stage updated to DOCUMENTS_REQUESTED.'
      });
    } else {
      setFeedbackToast({
        type: 'error',
        message: res.error || 'Failed to dispatch RFQ'
      });
    }
    setTimeout(() => setFeedbackToast(null), 5000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Notification Toast */}
      {feedbackToast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border animate-fadeIn max-w-md ${
          feedbackToast.type === 'success' 
            ? 'bg-emerald-950 border-emerald-500 text-emerald-300' 
            : 'bg-red-950 border-red-500 text-red-300'
        }`}>
          <span className="material-symbols-outlined text-[20px]">
            {feedbackToast.type === 'success' ? 'check_circle' : 'gpp_bad'}
          </span>
          <span className="text-xs font-semibold">{feedbackToast.message}</span>
          <button onClick={() => setFeedbackToast(null)} className="ml-auto text-zinc-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Header & Back Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/90 border border-white/10 p-6 rounded-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            {onBackToMatrix && (
              <button 
                onClick={onBackToMatrix}
                className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold flex items-center gap-1 border border-white/10 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                {language === 'pt' ? 'Voltar à Matriz' : 'Back to Matrix'}
              </button>
            )}
            <span className="text-xs font-mono text-[#d4af37] font-semibold bg-[#d4af37]/15 border border-[#d4af37]/30 px-2.5 py-0.5 rounded">
              REAL SUPPLIER ACTIVATION #001
            </span>
            <DataIntegrityBadge 
              mode="PARTIALLY_VERIFIED" 
              label={language === 'pt' ? 'DADOS PARCIALMENTE VERIFICADOS' : 'PARTIALLY VERIFIED DATA'} 
            />
            <span className="text-xs font-mono bg-blue-950 text-blue-300 border border-blue-600/40 px-2.5 py-0.5 rounded">
              STAGE: {supplier?.researchStage || 'RESEARCHED'}
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white font-['Playfair_Display']">
            Tradegate to Europe S.L. — Spain
          </h2>
          <p className="text-sm text-zinc-400 max-w-3xl">
            {language === 'pt'
              ? 'Distribuidor e importador oficial de K-Beauty em Madrid com mais de 50 marcas e armazém europeu (24–72h para Portugal Continental). Envio gratuito para encomendas com base tributável superior a 600€.'
              : 'Official K-Beauty importer & distributor based in Madrid with 50+ brands and European warehouse (24–72h delivery to Continental Portugal). Free shipping on orders over €600 taxable base.'}
          </p>
        </div>

        {/* Quick External Supplier Portal Link */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <a
            href="https://b2b.tradegate.es/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 bg-[#d4af37] hover:bg-[#c49f27] text-black font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            {language === 'pt' ? 'Abrir Portal Tradegate B2B' : 'Open Tradegate B2B'}
          </a>
        </div>
      </div>

      {/* Key Strategic Rules Notice */}
      <div className="bg-amber-950/40 border border-amber-500/40 p-4 rounded-xl flex items-start gap-3 text-amber-200 text-xs">
        <span className="material-symbols-outlined text-amber-400 text-[22px] shrink-0 mt-0.5">verified_user</span>
        <div>
          <strong className="text-amber-300 uppercase tracking-wide block mb-1">
            {language === 'pt' ? 'Regras de Integridade de Dados Reais:' : 'Real Data Integrity Rules:'}
          </strong>
          <p className="text-amber-200/90 leading-relaxed">
            {language === 'pt'
              ? '1. Os preços visíveis no catálogo público são registados estritamente como PREÇO PÚBLICO DE CATÁLOGO e NUNCA como PREÇO ATACADO. 2. Os preços de atacado reais só serão desbloqueados após a aprovação da conta B2B. 3. O envio de RFQ requer autorização humana explícita do utilizador ADMIN.'
              : '1. Public catalog prices are recorded strictly as PUBLIC CATALOG PRICE and NEVER as WHOLESALE COST. 2. Real wholesale prices will be unlocked only after B2B account approval. 3. RFQ dispatch requires explicit human authorization from ADMIN user.'}
          </p>
        </div>
      </div>

      {/* Sub-tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveSubTab('catalogue')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeSubTab === 'catalogue'
              ? 'bg-[#d4af37] text-black font-bold'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">inventory_2</span>
          {language === 'pt' ? 'Produtos do Catálogo Tradegate (14 SKUs)' : 'Discovered Products (14 SKUs)'}
        </button>

        <button
          onClick={() => setActiveSubTab('onboarding')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeSubTab === 'onboarding'
              ? 'bg-[#d4af37] text-black font-bold'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
          {language === 'pt' ? 'Registo B2B & Documentação' : 'B2B Registration Task'}
          <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-mono">
            {onboardingTask.status}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('rfq')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            activeSubTab === 'rfq'
              ? 'bg-[#d4af37] text-black font-bold'
              : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">forward_to_inbox</span>
          {language === 'pt' ? 'Template de RFQ (Gate Humano)' : 'Structured RFQ Template'}
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
            rfqTemplate.status === 'SENT' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-700 text-zinc-300'
          }`}>
            {rfqTemplate.status}
          </span>
        </button>
      </div>

      {/* SUB-TAB 1: CATALOGUE PRODUCTS */}
      {activeSubTab === 'catalogue' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-zinc-900/60 p-4 rounded-xl border border-white/5">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <input
                  type="text"
                  placeholder={language === 'pt' ? 'Pesquisar produto ou SKU...' : 'Search product or SKU...'}
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                />
                {searchFilter && (
                  <button 
                    onClick={() => setSearchFilter('')}
                    className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
              >
                <option value="ALL">{language === 'pt' ? 'Todas as Marcas' : 'All Brands'}</option>
                {uniqueBrands.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="text-xs text-zinc-400 font-mono">
              {language === 'pt' ? `Exibindo ${filteredProducts.length} de ${catalogueProducts.length} produtos` : `Showing ${filteredProducts.length} of ${catalogueProducts.length} products`}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((p) => (
              <div 
                key={p.id}
                className="bg-zinc-900/80 border border-white/10 hover:border-[#d4af37]/40 rounded-xl p-5 flex flex-col justify-between space-y-4 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#d4af37] bg-[#d4af37]/10 px-2 py-0.5 rounded uppercase font-semibold">
                      {p.brand}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-tight">
                    {p.productName}
                  </h3>

                  <p className="text-xs text-zinc-400 line-clamp-2">
                    {p.description}
                  </p>

                  <div className="pt-2 border-t border-white/5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="text-zinc-500">Public Catalog Price:</span>
                      <strong className="text-white text-sm">€{p.publicCatalogPrice.toFixed(2)}</strong>
                    </div>

                    <div className="flex items-center justify-between text-amber-300/90">
                      <span className="text-zinc-500">Wholesale Price:</span>
                      <span className="text-[11px] font-semibold bg-amber-950/60 border border-amber-600/30 px-1.5 py-0.5 rounded text-amber-300">
                        {p.wholesalePriceStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                      <span className="text-zinc-500">MOQ / Order Terms:</span>
                      <span>{p.moqStatus}</span>
                    </div>

                    <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                      <span className="text-zinc-500">Trend Signal:</span>
                      <span className="text-zinc-400 bg-zinc-800 px-1.5 py-0.2 rounded">
                        {p.trendScoreStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                      <span className="text-zinc-500">Opportunity Score:</span>
                      <span className="text-zinc-500">
                        {p.opportunityScoreStatus}
                      </span>
                    </div>

                    <div className="text-[10px] text-zinc-400 bg-zinc-950 p-2 rounded border border-white/5 mt-2">
                      <strong className="text-zinc-300 block mb-0.5">EU Compliance Claim:</strong>
                      {p.complianceClaim}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-zinc-500 truncate">
                    SKU: {p.sku}
                  </span>
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1 border border-white/10"
                  >
                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                    {language === 'pt' ? 'Ver no Tradegate' : 'View Source'}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ONBOARDING TASK */}
      {activeSubTab === 'onboarding' && (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-white/10 p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <span className="text-[11px] font-mono text-amber-400 bg-amber-950/60 border border-amber-600/40 px-2.5 py-0.5 rounded uppercase font-semibold">
                  STATUS: {onboardingTask.status}
                </span>
                <h3 className="text-xl font-bold text-white mt-2">
                  {onboardingTask.title}
                </h3>
              </div>

              {/* Status Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 font-mono">Change Status:</span>
                <select
                  value={onboardingTask.status}
                  onChange={(e) => handleUpdateTaskStatus(e.target.value as SupplierOnboardingTask['status'])}
                  className="bg-zinc-950 border border-white/20 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="REGISTRATION_REQUIRED">REGISTRATION_REQUIRED</option>
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>

            {/* Required Documentation Section */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-[#d4af37] uppercase tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">folder_shared</span>
                {language === 'pt' ? 'Documentação Obrigatória para Registo B2B' : 'Required Documentation for B2B Registration'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {onboardingTask.requiredDocs.map((doc, idx) => (
                  <div key={idx} className="bg-zinc-950 p-3.5 rounded-xl border border-white/5 flex items-start gap-3">
                    <span className="material-symbols-outlined text-emerald-400 text-[18px] shrink-0 mt-0.5">check_circle</span>
                    <span className="text-xs text-zinc-300">{doc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Business Terms & Conditions */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-semibold text-[#d4af37] uppercase tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">gavel</span>
                {language === 'pt' ? 'Condições Comerciais e Logísticas Verificadas' : 'Verified Commercial & Logistics Conditions'}
              </h4>
              <div className="space-y-2">
                {onboardingTask.businessConditions.map((cond, idx) => (
                  <div key={idx} className="bg-zinc-950 p-3 rounded-lg border border-white/5 text-xs text-zinc-300 flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[#d4af37] text-[16px] shrink-0 mt-0.5">info</span>
                    <span>{cond}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Action Link */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-zinc-400">
                {onboardingTask.notes}
              </p>
              <a
                href={onboardingTask.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-[#d4af37] hover:bg-[#c49f27] text-black font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 shrink-0 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                {onboardingTask.ctaText}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RFQ TEMPLATE & HUMAN GATE */}
      {activeSubTab === 'rfq' && (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-white/10 p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded uppercase font-semibold border ${
                  rfqTemplate.status === 'SENT' 
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-600/40' 
                    : 'bg-amber-950 text-amber-300 border-amber-600/40'
                }`}>
                  STATUS: {rfqTemplate.status}
                </span>
                <h3 className="text-xl font-bold text-white mt-2">
                  {rfqTemplate.subject}
                </h3>
                <p className="text-xs font-mono text-zinc-400 mt-1">
                  Recipient: <strong className="text-zinc-200">{rfqTemplate.recipientEmail}</strong>
                </p>
              </div>

              {/* Action Button (Human Authorization Gate) */}
              <div>
                {rfqTemplate.status === 'READY_FOR_APPROVAL' ? (
                  <button
                    onClick={handleApproveAndSendRfq}
                    className="px-6 py-3 bg-[#d4af37] hover:bg-[#c49f27] text-black font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 shadow-lg cursor-pointer transition-all"
                  >
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    {language === 'pt' ? 'Autorizar & Enviar RFQ (ADMIN)' : 'Authorize & Dispatch RFQ (ADMIN)'}
                  </button>
                ) : (
                  <div className="bg-emerald-950/60 border border-emerald-500/40 p-3 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400">check_circle</span>
                    <span>Dispatched by {rfqTemplate.approvedBy || 'Owner'} at {rfqTemplate.approvedAt ? new Date(rfqTemplate.approvedAt).toLocaleDateString() : 'Today'}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Requested Sample SKUs */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-[#d4af37] uppercase tracking-wider">
                {language === 'pt' ? 'SKUs Prioritários Solicitados na Cotação' : 'Priority Requested SKUs'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {rfqTemplate.requestedItems.map((item, idx) => (
                  <div key={idx} className="bg-zinc-950 p-3 rounded-lg border border-white/5 text-xs space-y-1">
                    <div className="text-[10px] font-mono text-[#d4af37] uppercase font-semibold">{item.brand}</div>
                    <div className="text-white font-semibold">{item.productName}</div>
                    <div className="text-[10px] font-mono text-zinc-400">Target Sample: {item.targetMoqSample}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Commercial & Compliance Specific Inquiries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-zinc-950 p-4 rounded-xl border border-white/5 space-y-2">
                <h5 className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d4af37] text-[16px]">verified</span>
                  Compliance & Regulatory Inquiries
                </h5>
                <ul className="space-y-1.5 text-xs text-zinc-400 list-disc list-inside">
                  {rfqTemplate.complianceInquiries.map((ci, i) => (
                    <li key={i}>{ci}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-white/5 space-y-2">
                <h5 className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#d4af37] text-[16px]">payments</span>
                  Commercial & Logistics Inquiries
                </h5>
                <ul className="space-y-1.5 text-xs text-zinc-400 list-disc list-inside">
                  {rfqTemplate.commercialInquiries.map((ci, i) => (
                    <li key={i}>{ci}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Email Body Draft */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                {language === 'pt' ? 'Texto Completo da Comunicação RFQ' : 'Full RFQ Email Body Draft'}
              </h4>
              <pre className="bg-zinc-950 p-4 rounded-xl border border-white/10 text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                {rfqTemplate.body}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
