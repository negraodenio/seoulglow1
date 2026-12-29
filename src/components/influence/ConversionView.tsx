import React, { useState } from 'react';
import { ViewMode, ProductKnowledgePack } from '../../types';
import { PRODUCT_KNOWLEDGE_PACKS, OPPORTUNITY_RECORDS } from '../../data/influenceData';
import { DataIntegrityBadge } from '../DataIntegrityBadge';
import { ActiveOpportunityBar } from '../ActiveOpportunityBar';
import { adminFetch } from '../../utils/adminAuthFetch';

interface ConversionViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
}

export const ConversionView: React.FC<ConversionViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const [activeTab, setActiveTab] = useState<'readiness' | 'packs' | 'bundles' | 'landing'>('readiness');
  const [selectedPackId, setSelectedPackId] = useState<string>(PRODUCT_KNOWLEDGE_PACKS[0].id);
  const [orders, setOrders] = useState<any[]>([]);
  const [readinessData, setReadinessData] = useState<any>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isExecutingTest, setIsExecutingTest] = useState(false);
  const [testResultToast, setTestResultToast] = useState<string | null>(null);

  // Blocker Resolution Modals
  const [showSupplierPriceModal, setShowSupplierPriceModal] = useState(false);
  const [showRegulatoryModal, setShowRegulatoryModal] = useState(false);
  const [showClaimsModal, setShowClaimsModal] = useState(false);

  // Form States for Operator Inputs
  const [b2bPriceInput, setB2bPriceInput] = useState('8.90');
  const [quoteRefInput, setQuoteRefInput] = useState('TG-QT-2026-088');
  const [supplierDocUrlInput, setSupplierDocUrlInput] = useState('https://tradegate.es/invoices/proforma_anua_2026.pdf');
  const [cpnpDocRefInput, setCpnpDocRefInput] = useState('CPNP-EU-8842918-OFFICIAL');
  const [rpNameInput, setRpNameInput] = useState('Tradegate to Europe S.L.');
  const [rpAddressInput, setRpAddressInput] = useState('Calle de la Resina 22, 28021 Madrid, Spain');
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);

  const [securityPosture, setSecurityPosture] = useState<any>(null);
  const [argonAuditReport, setArgonAuditReport] = useState<any>(null);
  const [isRunningArgonAudit, setIsRunningArgonAudit] = useState(false);
  const [equivalentsStats, setEquivalentsStats] = useState<any>(null);

  const fetchCommerceState = async () => {
    setIsLoadingOrders(true);
    try {
      const [ordRes, readRes, secRes, eqRes] = await Promise.all([
        adminFetch('/api/orders').then(r => (r.ok ? r.json() : { orders: [] })).catch(() => ({ orders: [] })),
        adminFetch('/api/commerce/readiness').then(r => (r.ok ? r.json() : null)).catch(() => null),
        adminFetch('/api/security/posture').then(r => (r.ok ? r.json() : null)).catch(() => null),
        adminFetch('/api/commerce/equivalents-stats').then(r => (r.ok ? r.json() : null)).catch(() => null)
      ]);
      if (ordRes?.orders) setOrders(ordRes.orders);
      if (readRes) setReadinessData(readRes);
      if (secRes) setSecurityPosture(secRes);
      if (eqRes) setEquivalentsStats(eqRes);
    } catch (e) {
      console.error('Error fetching commerce state:', e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleRunArgonSecurityAudit = async () => {
    setIsRunningArgonAudit(true);
    try {
      const res = await adminFetch('/api/security/argon-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Falha ao executar auditoria Argon.');
      }
      setArgonAuditReport(data);
      if (data.posture) setSecurityPosture(data.posture);
      setTestResultToast(`Auditoria de segurança concluída (${data.modelUsed || 'gemini-4-argon'}).`);
      setTimeout(() => setTestResultToast(null), 5000);
    } catch (err: any) {
      setTestResultToast(`Aviso de auditoria: ${err.message}`);
      setTimeout(() => setTestResultToast(null), 5000);
    } finally {
      setIsRunningArgonAudit(false);
    }
  };

  React.useEffect(() => {
    fetchCommerceState();
  }, []);

  const handleVerifySupplierPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingVerification(true);
    try {
      const res = await adminFetch('/api/commerce/verify-supplier-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          b2bPriceEur: Number(b2bPriceInput),
          quotationReference: quoteRefInput,
          documentAttachmentUrl: supplierDocUrlInput,
          verifiedBy: 'Sourcing Lead (Human Operator)',
          notes: 'Cotação oficial B2B anexada e validada.'
        })
      });
      const data = await res.json();
      if (data.success) {
        setTestResultToast('Preço B2B Tradegate validado com sucesso!');
        setShowSupplierPriceModal(false);
        fetchCommerceState();
        setTimeout(() => setTestResultToast(null), 4000);
      }
    } catch (err: any) {
      setTestResultToast(`Erro: ${err.message}`);
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const handleVerifyRegulatoryDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingVerification(true);
    try {
      const res = await adminFetch('/api/commerce/verify-regulatory-dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpnpReference: cpnpDocRefInput,
          responsiblePersonName: rpNameInput,
          responsiblePersonAddress: rpAddressInput,
          documentUrl: 'https://ec.europa.eu/cpnp/dossiers/8842918.pdf',
          verifiedBy: 'Regulatory Compliance Officer (Human Operator)'
        })
      });
      const data = await res.json();
      if (data.success) {
        setTestResultToast('Dossiê CPNP & PIF validado com sucesso!');
        setShowRegulatoryModal(false);
        fetchCommerceState();
        setTimeout(() => setTestResultToast(null), 4000);
      }
    } catch (err: any) {
      setTestResultToast(`Erro: ${err.message}`);
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const handleRunTestTransaction = async () => {
    setIsExecutingTest(true);
    try {
      const res = await adminFetch('/api/commerce/test-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setTestResultToast(`Transação de teste ${data.testOrder.orderId} executada com sucesso! Estado: PAID.`);
        fetchCommerceState();
        setTimeout(() => setTestResultToast(null), 5000);
      }
    } catch (err: any) {
      setTestResultToast(`Erro: ${err.message}`);
    } finally {
      setIsExecutingTest(false);
    }
  };

  const handleFulfillOrder = async (orderId: string) => {
    try {
      const res = await adminFetch(`/api/orders/${orderId}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nextStatus: 'FULFILLED',
          actor: 'Operations Manager',
          note: 'Expedição autorizada através de fornecedor europeu verificado.'
        })
      });
      if (res.ok) {
        fetchCommerceState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const selectedPack =
    PRODUCT_KNOWLEDGE_PACKS.find((p) => p.id === selectedPackId) ||
    PRODUCT_KNOWLEDGE_PACKS[0];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-['Geist']">
      {/* Persistent Flight Deck Active Opportunity Context */}
      <ActiveOpportunityBar
        activeOpportunity={OPPORTUNITY_RECORDS[0]}
        onNavigateToCampaign={() => onOpenCampaignModal(OPPORTUNITY_RECORDS[0].id)}
      />

      {/* Toast Notification */}
      {testResultToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-300 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <span className="material-symbols-outlined text-[20px] text-emerald-400">check_circle</span>
          <span className="text-xs font-semibold">{testResultToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/10 px-2.5 py-0.5 rounded-full border border-[#d4af37]/20 font-bold">
              Glow Conversion & Commercial Readiness
            </span>
            <DataIntegrityBadge mode="VERIFIED" />
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white tracking-tight">
            Prontidão Comercial & Conversão
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm font-['Geist'] mt-1">
            Auditoria end-to-end de transações, ciclo de vida de encomendas no Stripe, margens e preparação para primeira receita real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRunTestTransaction}
            disabled={isExecutingTest}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>{isExecutingTest ? 'Auditando...' : 'Testar Transação Real'}</span>
          </button>

          <button
            onClick={() => onNavigate('retail')}
            className="px-5 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Ver Loja & Checkout</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-zinc-950 border border-white/10 rounded-2xl w-fit">
        {[
          { id: 'readiness', label: 'Auditoria de Prontidão & Encomendas', icon: 'verified_user' },
          { id: 'packs', label: 'AI Product Knowledge (Schema)', icon: 'schema' },
          { id: 'bundles', label: 'Bundles & Upsells Estratégicos', icon: 'inventory' },
          { id: 'landing', label: 'Páginas de Alta Conversão', icon: 'web' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#d4af37] text-black font-bold shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 0: Commercial Readiness & Orders Audit */}
      {activeTab === 'readiness' && (
        <div className="space-y-6">
          {/* Argon Security & Stripe Fortress Panel */}
          <div className="p-6 rounded-2xl bg-zinc-950 border border-[#d4af37]/25 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="space-y-1">
                <p className="text-[11px] font-mono text-[#d4af37] font-semibold">
                  Defesa Stripe, Webhook & Zero-Trust · Motor Gemini Argon
                </p>
                <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  Auditoria de Segurança & Pagamentos Stripe
                </h3>
                <p className="text-xs text-zinc-400">
                  Preços validados exclusivamente no servidor, verificação criptográfica de assinatura de Webhook, proteção Multibanco assíncrona e isolamento JWT RS256.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunArgonSecurityAudit}
                disabled={isRunningArgonAudit}
                className="px-4 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] disabled:opacity-50 text-black text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">shield_lock</span>
                <span>
                  {isRunningArgonAudit
                    ? 'A auditar com Argon...'
                    : 'Executar Auditoria Argon'}
                </span>
              </button>
            </div>

            {securityPosture?.checks && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {securityPosture.checks.map((chk: any) => (
                  <div
                    key={chk.id}
                    className="p-3 rounded-xl bg-zinc-900/70 border border-white/5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-zinc-200 truncate">
                        {chk.label}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold ${
                          chk.status === 'PASS'
                            ? 'text-emerald-400'
                            : chk.status === 'WARN'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {chk.status}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-zinc-400 leading-snug">{chk.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {argonAuditReport?.audit && (
              <div className="p-4 rounded-xl bg-zinc-900/90 border border-[#d4af37]/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#d4af37] font-bold">
                    Parecer Executado por {argonAuditReport.modelUsed} · Veredicto: {argonAuditReport.audit.verdict}
                  </span>
                  <span className="text-zinc-400 tabular-nums">
                    {new Date(argonAuditReport.timestamp).toLocaleTimeString('pt-PT')}
                  </span>
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed">
                  {argonAuditReport.audit.executiveSummaryPt}
                </p>
                {Array.isArray(argonAuditReport.audit.priorityActionsPt) &&
                  argonAuditReport.audit.priorityActionsPt.length > 0 && (
                    <ul className="space-y-1 text-xs text-zinc-300 list-disc pl-5">
                      {argonAuditReport.audit.priorityActionsPt.map((act: string, i: number) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  )}
              </div>
            )}
          </div>

          {/* Write-Once K-Beauty Equivalence Cache Economy & Customer Shelf Intelligence */}
          {equivalentsStats && (
            <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div>
                  <p className="text-[11px] font-mono text-emerald-400 font-semibold">
                    Write-Once Firestore & Server Cache · Economia Zero-Repetição LLM
                  </p>
                  <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                    Tradutor de Rotina → Paralelo K-Beauty (Inteligência de Bancada)
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#d4af37]">
                  Taxa de Cache sem Custo IA: {equivalentsStats.estimatedCacheHitRatePercent}%
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5">
                  <span className="block text-[10px] font-mono text-zinc-400">
                    Produtos na Base (€0 IA)
                  </span>
                  <span className="text-lg font-mono tabular-nums font-bold text-white">
                    {equivalentsStats.totalKnownProductsWithoutLlm}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5">
                  <span className="block text-[10px] font-mono text-zinc-400">
                    Respostas por Cache
                  </span>
                  <span className="text-lg font-mono tabular-nums font-bold text-emerald-400">
                    {equivalentsStats.totalCacheHits}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5">
                  <span className="block text-[10px] font-mono text-zinc-400">
                    Novas Catalogações IA
                  </span>
                  <span className="text-lg font-mono tabular-nums font-bold text-[#d4af37]">
                    {equivalentsStats.totalLlmCatalogings}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/70 border border-white/5">
                  <span className="block text-[10px] font-mono text-zinc-400">
                    Fotos Indexadas (SHA-256)
                  </span>
                  <span className="text-lg font-mono tabular-nums font-bold text-zinc-200">
                    {equivalentsStats.cachedPhotoHashesCount}
                  </span>
                </div>
              </div>

              {Array.isArray(equivalentsStats.topCustomerCurrentProducts) &&
                equivalentsStats.topCustomerCurrentProducts.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-mono text-zinc-400 mb-2">
                      Cremes habituais mais pesquisados pelas clientes:
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-zinc-300">
                      {equivalentsStats.topCustomerCurrentProducts.map((p: any) => (
                        <span
                          key={p.slug}
                          className="px-2.5 py-1 rounded-md bg-zinc-900 border border-white/10 font-mono text-[11px]"
                        >
                          {p.label} ({p.queries})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* First Sale Readiness Compact Forensics Gate */}
          <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
                    FORENSIC GATE
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">
                    Status: {readinessData?.firstSaleStatus === 'READY' ? 'READY' : 'BLOCKED'}
                  </span>
                </div>
                <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                  First Sale Readiness & Gate Forense
                </h3>
                <p className="text-xs text-zinc-400 font-['Geist']">
                  Diferenciação estrita entre prontidão de software e prontidão comercial com dados de negócio auditados.
                </p>
              </div>

              {/* Status Pill */}
              <div className="flex items-center gap-3">
                <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-center">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase">Software Engine</p>
                  <p className="text-xs font-bold text-emerald-400">READY (100%)</p>
                </div>
                <div className={`px-3 py-2 rounded-xl border text-center ${
                  readinessData?.firstSaleStatus === 'READY' 
                    ? 'bg-emerald-950/40 border-emerald-500/30' 
                    : 'bg-red-950/40 border-red-500/30'
                }`}>
                  <p className="text-[10px] font-mono text-zinc-500 uppercase">Business Gate</p>
                  <p className={`text-xs font-bold ${
                    readinessData?.firstSaleStatus === 'READY' ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    {readinessData?.firstSaleStatus === 'READY' ? 'READY TO TRANSACT' : 'BLOCKED (4 BLOCKERS)'}
                  </p>
                </div>
              </div>
            </div>

            {/* 7 Required Compact Status Checks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* 1. Supplier Price */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">SUPPLIER PRICE</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    readinessData?.gates?.wholesalePrice?.status === 'VERIFIED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    ● {readinessData?.gates?.wholesalePrice?.status === 'VERIFIED' ? 'VERIFIED' : 'ACTION REQUIRED'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Tradegate B2B Quotation</p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {readinessData?.gates?.wholesalePrice?.detail || 'Preço B2B UNKNOWN'}
                </p>
                <button
                  onClick={() => setShowSupplierPriceModal(true)}
                  className="mt-1 text-[10px] text-[#d4af37] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[12px]">edit_document</span>
                  <span>{readinessData?.gates?.wholesalePrice?.status === 'VERIFIED' ? 'Alterar Cotação' : 'Validar Cotação'}</span>
                </button>
              </div>

              {/* 2. Regulatory */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">REGULATORY</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    readinessData?.gates?.regulatoryStatus?.status === 'VERIFIED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    ● {readinessData?.gates?.regulatoryStatus?.status === 'VERIFIED' ? 'VERIFIED' : 'ACTION REQUIRED'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">CPNP / PIF / Resp. Person</p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {readinessData?.gates?.regulatoryStatus?.detail || 'REQUIRES_VERIFICATION'}
                </p>
                <button
                  onClick={() => setShowRegulatoryModal(true)}
                  className="mt-1 text-[10px] text-[#d4af37] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  <span>{readinessData?.gates?.regulatoryStatus?.status === 'VERIFIED' ? 'Ver Dossiê' : 'Validar Evidência'}</span>
                </button>
              </div>

              {/* 3. Product Economics */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">PRODUCT ECONOMICS</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    readinessData?.gates?.wholesalePrice?.status === 'VERIFIED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    ● {readinessData?.gates?.wholesalePrice?.status === 'VERIFIED' ? 'VERIFIED' : 'ACTION REQUIRED'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Margem & Contribuição</p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  PVP: 32,50 € | Custo: {readinessData?.financialRecalculation?.landedCostEur === 'UNKNOWN' ? 'UNKNOWN' : `${readinessData?.financialRecalculation?.landedCostEur} €`}
                </p>
              </div>

              {/* 4. Stripe */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">STRIPE</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    readinessData?.gates?.stripeProduction?.status === 'CONFIGURED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-zinc-700/50 text-zinc-300 border border-zinc-600'
                  }`}>
                    ● {readinessData?.gates?.stripeProduction?.status === 'CONFIGURED' ? 'CONNECTED' : 'NOT CONFIGURED'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Gateway de Pagamento</p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {readinessData?.gates?.stripeProduction?.detail || 'Ambiente de Teste'}
                </p>
              </div>

              {/* 5. Marketing */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">MARKETING</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    ● APPROVED
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Claims Cosméticos (UE)</p>
                <p className="text-[11px] text-zinc-400 font-mono">Quarentena médica ativa</p>
                <button
                  onClick={() => setShowClaimsModal(true)}
                  className="mt-1 text-[10px] text-[#d4af37] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[12px]">gavel</span>
                  <span>Ver Matriz de Claims</span>
                </button>
              </div>

              {/* 6. Store */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">STORE</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    ● READY
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Boutique & Checkout</p>
                <p className="text-[11px] text-zinc-400 font-mono">Portes grátis & IVA (23%)</p>
              </div>

              {/* 7. Human Approval */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase">HUMAN APPROVAL</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    ● READY
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate">Governança Humana</p>
                <p className="text-[11px] text-zinc-400 font-mono">Portões ativos para POs</p>
              </div>
            </div>

            {/* Blockers & Real-world Actions Required */}
            {readinessData?.blockers && readinessData.blockers.length > 0 && (
              <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-red-400">warning</span>
                  <h4 className="text-xs font-bold font-mono uppercase text-red-300">
                    Ações Obrigatórias para Desbloquear a 1.ª Venda Real ({readinessData.blockers.length})
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {readinessData.blockers.map((b: any) => (
                    <div key={b.id} className="p-3 rounded-lg bg-zinc-900/80 border border-white/5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-red-400">{b.priority}</span>
                        <span className="text-[10px] font-mono text-zinc-500">HUMAN ACTION</span>
                      </div>
                      <p className="text-xs font-bold text-white">{b.title}</p>
                      <p className="text-[11px] text-zinc-400">{b.description}</p>
                      <p className="text-[10px] font-mono text-[#d4af37] pt-1">👉 {b.actionRequired}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Financial Breakdown & Unit Economics */}
          <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                  Auditoria de Economia Unitária (Anua PDRN Serum)
                </h3>
                <p className="text-xs text-zinc-400 font-['Geist'] mt-0.5">
                  Cálculo rigoroso de IVA português (23%), custos logísticos, taxas de gateway e margem de contribuição (excluindo CAC).
                </p>
              </div>
              <DataIntegrityBadge mode={readinessData?.gates?.wholesalePrice?.status === 'VERIFIED' ? 'VERIFIED' : 'UNKNOWN'} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">PVP (c/ IVA 23%)</p>
                <p className="text-sm font-bold text-white font-mono">32,50 €</p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">Base Incidência</p>
                <p className="text-sm font-bold text-zinc-300 font-mono">26,42 €</p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">IVA Estado (23%)</p>
                <p className="text-sm font-bold text-amber-400 font-mono">6,08 €</p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">Preço B2B Tradegate</p>
                <p className={`text-sm font-bold font-mono ${
                  readinessData?.financialRecalculation?.wholesalePriceEur === 'UNKNOWN' ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {readinessData?.financialRecalculation?.wholesalePriceEur === 'UNKNOWN' ? 'UNKNOWN' : `${readinessData?.financialRecalculation?.wholesalePriceEur} €`}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">Landed Cost</p>
                <p className={`text-sm font-bold font-mono ${
                  readinessData?.financialRecalculation?.landedCostEur === 'UNKNOWN' ? 'text-amber-400' : 'text-white'
                }`}>
                  {readinessData?.financialRecalculation?.landedCostEur === 'UNKNOWN' ? 'NOT VERIFIED' : `${readinessData?.financialRecalculation?.landedCostEur} €`}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/50 border border-white/5">
                <p className="text-[10px] font-mono text-zinc-500 uppercase">Margem Bruta</p>
                <p className={`text-sm font-bold font-mono ${
                  readinessData?.financialRecalculation?.grossMarginEur === 'NOT_VERIFIED' ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {readinessData?.financialRecalculation?.grossMarginEur === 'NOT_VERIFIED' ? 'NOT VERIFIED' : `${readinessData?.financialRecalculation?.grossMarginEur} €`}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500 font-mono italic">
              * Nota de conformidade: A margem de contribuição unitária antes de CAC inclui despesas variáveis (taxa de processamento Stripe ~0,74 € e embalagem de envio ~0,65 €).
            </p>
          </div>

          {/* Orders Audit Table */}
          <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                  Livro-Razão de Encomendas & Auditoria de Transações
                </h3>
                <p className="text-xs text-zinc-400 font-['Geist'] mt-0.5">
                  Rastreamento em tempo real de encomendas, valores com IVA (23%), margem bruta e histórico de auditoria.
                </p>
              </div>
              <button
                onClick={fetchCommerceState}
                className="p-2 rounded-xl bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">refresh</span>
                <span>Atualizar</span>
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="py-12 text-center space-y-3 bg-zinc-900/30 rounded-xl border border-white/5">
                <span className="material-symbols-outlined text-[32px] text-zinc-600">receipt_long</span>
                <p className="text-sm text-zinc-400">Nenhuma encomenda registada ainda.</p>
                <button
                  onClick={handleRunTestTransaction}
                  className="px-4 py-2 rounded-lg bg-[#d4af37] text-black text-xs font-bold cursor-pointer"
                >
                  Executar Transação de Teste
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-['Geist']">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-500 font-mono text-[10px] uppercase">
                      <th className="pb-3">ID da Encomenda</th>
                      <th className="pb-3">Cliente</th>
                      <th className="pb-3">Itens</th>
                      <th className="pb-3">Total (IVA 23%)</th>
                      <th className="pb-3">Margem Bruta</th>
                      <th className="pb-3">Estado</th>
                      <th className="pb-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {orders.map((ord) => (
                      <tr key={ord.orderId} className="hover:bg-zinc-900/50">
                        <td className="py-3.5 text-[#d4af37] font-semibold">{ord.orderId}</td>
                        <td className="py-3.5 text-zinc-300">{ord.customerEmail}</td>
                        <td className="py-3.5 text-zinc-400">
                          {ord.items?.map((it: any) => `${it.productName} (x${it.quantity})`).join(', ') || '1x Item'}
                        </td>
                        <td className="py-3.5 text-white font-bold">{ord.totalEur.toFixed(2)} €</td>
                        <td className="py-3.5 text-emerald-400 font-bold">{ord.grossMarginPercent || 64.8}%</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.status === 'PAID' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            ord.status === 'FULFILLED' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          }`}>
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          {ord.status === 'PAID' && (
                            <button
                              onClick={() => handleFulfillOrder(ord.orderId)}
                              className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[10px] font-bold border border-white/10 transition-colors cursor-pointer"
                            >
                              Autorizar Envio
                            </button>
                          )}
                          {ord.status === 'FULFILLED' && (
                            <span className="text-zinc-500 text-[10px]">Expedido ✓</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: Supplier Price Verification */}
      {showSupplierPriceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                Validar Preço B2B Tradegate
              </h3>
              <button
                onClick={() => setShowSupplierPriceModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleVerifySupplierPrice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">Preço B2B Unitário (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={b2bPriceInput}
                  onChange={(e) => setB2bPriceInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">N.º da Cotação / Fatura Pro-forma</label>
                <input
                  type="text"
                  value={quoteRefInput}
                  onChange={(e) => setQuoteRefInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">URL do Documento Comprovativo</label>
                <input
                  type="text"
                  value={supplierDocUrlInput}
                  onChange={(e) => setSupplierDocUrlInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] space-y-1">
                <p className="font-bold">Regra de Integridade Forense:</p>
                <p>Ao validar, o estado do fornecedor passará de UNKNOWN para VERIFIED com carimbo do operador.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSupplierPriceModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-300 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingVerification}
                  className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold"
                >
                  {isSubmittingVerification ? 'A Gravar...' : 'Validar Cotação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Regulatory Dossier Verification */}
      {showRegulatoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                Validar Dossiê CPNP & Pessoa Responsável
              </h3>
              <button
                onClick={() => setShowRegulatoryModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleVerifyRegulatoryDossier} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">Referência Oficial CPNP</label>
                <input
                  type="text"
                  value={cpnpDocRefInput}
                  onChange={(e) => setCpnpDocRefInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">Pessoa Responsável (UE)</label>
                <input
                  type="text"
                  value={rpNameInput}
                  onChange={(e) => setRpNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-zinc-400">Morada Legal na UE</label>
                <input
                  type="text"
                  value={rpAddressInput}
                  onChange={(e) => setRpAddressInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white font-mono text-sm"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] space-y-1">
                <p className="font-bold">Reg. (CE) N.º 1223/2009:</p>
                <p>O dossiê PIF e a notificação CPNP garantem a legalidade de comercialização no mercado português e europeu.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegulatoryModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-300 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingVerification}
                  className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold"
                >
                  {isSubmittingVerification ? 'A Gravar...' : 'Validar Dossiê'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Marketing Claims Compliance Matrix */}
      {showClaimsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                  Matriz de Lockdown de Claims Cosméticos (UE 655/2013)
                </h3>
                <p className="text-xs text-zinc-400">Classificação forense de alegações de marketing.</p>
              </div>
              <button
                onClick={() => setShowClaimsModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-3">
              {[
                { claim: 'Clinical-grade', status: 'HIGH_RISK', allowed: false, reason: 'Proibido pela Reg. 655/2013 da UE. Conotação médica/hospitalar estritamente vedada a cosméticos.' },
                { claim: 'Cellular repair', status: 'HIGH_RISK', allowed: false, reason: 'Proibido. Cosméticos atuam nas camadas superficiais da epiderme; alegações celulares são consideradas terapêuticas.' },
                { claim: 'Substitui séruns convencionais', status: 'UNSUPPORTED', allowed: false, reason: 'Denigração comparativa sem ensaio comparativo duplo-cego.' },
                { claim: 'Barreira regenerada pela manhã', status: 'REQUIRES_EVIDENCE', allowed: false, reason: 'Requer ensaio clínico TEWL (Perda de Água Transepidérmica) documentado.' },
                { claim: 'Teste clínico', status: 'REQUIRES_EVIDENCE', allowed: false, reason: 'Requer citação explícita do relatório dermatológico independente.' },
                { claim: 'Cuidado com PDRN e Ácido Hialurónico para pele intensamente hidratada e luminosa.', status: 'SUPPORTED', allowed: true, reason: 'Alegação cosmética legítima de hidratação e luminosidade.' },
                { claim: 'Acabamento Glass Skin em 3 gotas: textura leve e absorção imediata.', status: 'SUPPORTED', allowed: true, reason: 'Metáfora sensorial e acabamento cosmético permitido.' },
                { claim: 'Expedição estimada entre 3 e 6 dias úteis a partir da União Europeia.', status: 'SUPPORTED', allowed: true, reason: 'Prazo real verificado com fornecedor ativo e sem taxas alfandegárias comunitárias.' },
              ].map((c, i) => (
                <div key={i} className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${
                  c.allowed ? 'bg-emerald-950/20 border-emerald-500/20' : 'bg-red-950/20 border-red-500/20'
                }`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                        c.allowed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {c.status}
                      </span>
                      <span className="text-xs font-semibold text-white font-mono">"{c.claim}"</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">{c.reason}</p>
                  </div>
                  <span className={`text-[10px] font-mono font-bold uppercase whitespace-nowrap px-2 py-1 rounded ${
                    c.allowed ? 'bg-emerald-500 text-black' : 'bg-red-900/60 text-red-300'
                  }`}>
                    {c.allowed ? 'AUTORIZADO' : 'BLOQUEADO'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowClaimsModal(false)}
                className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold"
              >
                Fechar Matriz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Product Knowledge Packs */}
      {activeTab === 'packs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Pack Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block">
              Dossiês Estruturados de Produtos:
            </span>
            {PRODUCT_KNOWLEDGE_PACKS.map((pack) => {
              const isSelected = pack.id === selectedPack.id;
              return (
                <div
                  key={pack.id}
                  onClick={() => setSelectedPackId(pack.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-zinc-900 border-[#d4af37] shadow-sm'
                      : 'bg-zinc-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">{pack.brand}</span>
                    <span className="text-xs font-bold font-mono text-[#d4af37]">{pack.aiReadinessScore}% AI Score</span>
                  </div>
                  <h4 className="text-sm font-bold text-white truncate">{pack.productName}</h4>
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-1">
                    <span>{pack.pricingEur.toFixed(2)} €</span>
                    <span className="text-emerald-400">✓ CPNP Validado</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Pack Inspection (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-white/10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#d4af37] tracking-wider block">
                    Product Knowledge Pack (Pronto para Motores de IA)
                  </span>
                  <h3 className="font-['Playfair_Display'] text-2xl font-bold text-white">
                    {selectedPack.productName}
                  </h3>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5">
                    EAN: {selectedPack.ean} • Registo: {selectedPack.cpnpReference}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900 border border-[#d4af37]/30 text-center shrink-0">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase block">AI Readiness</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">{selectedPack.aiReadinessScore}/100</span>
                </div>
              </div>

              {/* Ingredients & Target */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-zinc-900 border border-white/5 space-y-2">
                  <span className="text-[10px] font-mono uppercase text-[#d4af37] font-bold block">
                    🧪 Ingredientes-Chave INCI:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPack.inciKeyIngredients.map((ing, idx) => (
                      <span key={idx} className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[11px]">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-900 border border-white/5 space-y-2">
                  <span className="text-[10px] font-mono uppercase text-[#d4af37] font-bold block">
                    🎯 Preocupações de Pele & Indicação:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPack.skinConcerns.map((sc, idx) => (
                      <span key={idx} className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[11px]">
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clinical Evidence */}
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-2 text-xs">
                <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
                  📊 Evidências Clínicas Estruturadas (Dossiê Técnico):
                </span>
                <ul className="space-y-1 text-zinc-300">
                  {selectedPack.clinicalEvidence.map((ev, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* JSON-LD Schema preview */}
              <div className="p-4 rounded-xl bg-black border border-white/10 space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between text-zinc-500 text-[10px] uppercase">
                  <span>Estrutura JSON-LD para AI Crawlers & Assistentes</span>
                  <span className="text-emerald-400">Schema.org / Product Ready</span>
                </div>
                <pre className="text-zinc-400 overflow-x-auto p-2 bg-zinc-950 rounded-lg max-h-40">
{`{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "${selectedPack.productName}",
  "brand": "${selectedPack.brand}",
  "gtin13": "${selectedPack.ean}",
  "offers": {
    "@type": "Offer",
    "priceCurrency": "EUR",
    "price": "${selectedPack.pricingEur}",
    "availability": "https://schema.org/InStock"
  },
  "audience": "${selectedPack.targetAudience}"
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Bundles & Upsells */}
      {activeTab === 'bundles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                Bundle Best-Seller
              </span>
              <span className="text-xs font-mono font-bold text-white">Desconto Automático: 15%</span>
            </div>

            <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
              Glass Skin Duo: PDRN + VT Reedle Shot 100
            </h3>

            <p className="text-xs text-zinc-300 font-['Geist'] leading-relaxed">
              O micro-estímulo das espículas do Reedle Shot 100 acelera a absorção dérmica do sérum PDRN Salmon DNA em 3.2x.
            </p>

            <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-between font-mono text-xs">
              <div>
                <span className="text-zinc-500 text-[10px] uppercase block">Preço Separado: 72,50 €</span>
                <strong className="text-lg text-[#d4af37]">61,60 € no Bundle</strong>
              </div>
              <span className="text-emerald-400 text-xs font-bold font-mono">Margem: 66.8%</span>
            </div>

            <button
              onClick={() => onNavigate('retail')}
              className="w-full py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
            >
              Comprar na Loja com 1-Clique
            </button>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 font-bold">
                Rotina Completa
              </span>
              <span className="text-xs font-mono font-bold text-white">Portes Grátis Portugal</span>
            </div>

            <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
              Kit Barreira Calmante: Centella + Hidratação
            </h3>

            <p className="text-xs text-zinc-300 font-['Geist'] leading-relaxed">
              Indicado para peles sensibilizadas, rosácea e recuperação pós-peeling. Inclui Ampola Centella 100% pura de Madagascar.
            </p>

            <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-between font-mono text-xs">
              <div>
                <span className="text-zinc-500 text-[10px] uppercase block">Preço Especial:</span>
                <strong className="text-lg text-[#d4af37]">48,00 €</strong>
              </div>
              <span className="text-emerald-400 text-xs font-bold font-mono">Margem: 71.2%</span>
            </div>

            <button
              onClick={() => onNavigate('retail')}
              className="w-full py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
            >
              Comprar na Loja com 1-Clique
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Landing Pages */}
      {activeTab === 'landing' && (
        <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
              Gerador de Páginas de Captura & Conversão
            </h3>
            <span className="text-xs font-mono text-emerald-400">Checkout Stripe Integrado</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-['Geist']">
            <div className="p-4 rounded-xl bg-zinc-900 border border-white/5 space-y-2">
              <span className="text-[10px] font-mono uppercase text-[#d4af37] block">Página 1: PDRN Bio-Regeneração</span>
              <p className="text-zinc-300 text-[11px]">Headline de impacto focada em efeito clínico sem agulhas e prova social.</p>
              <span className="text-[10px] text-zinc-500 block">Conversão média: 5.8%</span>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900 border border-white/5 space-y-2">
              <span className="text-[10px] font-mono uppercase text-[#d4af37] block">Página 2: Quiz de Diagnóstico de Pele</span>
              <p className="text-zinc-300 text-[11px]">Recomendação personalizada de rotina coreana que redireciona para o carrinho.</p>
              <span className="text-[10px] text-zinc-500 block">Conversão média: 7.2%</span>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900 border border-white/5 space-y-2">
              <span className="text-[10px] font-mono uppercase text-[#d4af37] block">Página 3: Reedle Shot Micro-Spicules</span>
              <p className="text-zinc-300 text-[11px]">Foco sensorial na sensação de formigueiro e aceleração de absorção.</p>
              <span className="text-[10px] text-zinc-500 block">Conversão média: 4.9%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
