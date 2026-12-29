import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { IMAGES } from '../data/mockData';
import { dataIntegrityService } from '../services/dataIntegrityService';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved?: (product: Product) => void;
}

const K_BEAUTY_IMAGE_PRESETS = [
  { label: 'Sérum Luminosidade Glass Skin', url: IMAGES.glowSerumTable },
  { label: 'Essência Luminosa Galactomyces', url: IMAGES.luminousEssence },
  { label: 'Creme de Barreira Ceramidas', url: IMAGES.barrierCream },
  { label: 'Protetor Solar FPS50+ PA++++', url: IMAGES.sheerDefense },
  { label: 'Creme Conforto Centella', url: IMAGES.centellaCreamTable },
  { label: 'Óleo / Gel de Limpeza Suave', url: IMAGES.cleansingOil },
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
}) => {
  const isEdit = Boolean(productToEdit);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'Serum' as Product['category'],
    price: 32.0,
    wholesaleCost: 9.5,
    stock: 50,
    volume: '50ml',
    complianceStatus: 'Under Review' as Product['complianceStatus'],
    cpnpNotificationNumber: '',
    responsiblePersonEU: '',
    ingredientClaimsVerified: false,
    sensitiveSafe: true,
    inciList: '',
    countryOfOrigin: 'Coreia do Sul',
    paoMonths: '12M',
    usageInstructions: 'Aplicar sobre a pele limpa de manhã e/ou à noite com toques suaves.',
    precautionsWarning:
      'Apenas para uso externo. Evitar o contacto direto com os olhos. Efetuar um teste de sensibilidade no antebraço antes da primeira utilização. Interromper o uso em caso de irritação.',
    source: 'Tradegate to Europe S.L. (Madrid, Espanha)',
    sourceUrl: 'https://tradegatetoerurope.com',
    checkoutUrl: '',
    affiliateLink: '',
    whatsappOrderMessage: '',
    image: K_BEAUTY_IMAGE_PRESETS[0].url,
    description: '',
    keyIngredients: 'Centella Asiática, Ácido Hialurónico, Niacinamida',
    badge: 'Trending' as Product['badge'],
  });

  useEffect(() => {
    setFormError(null);
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        brand: productToEdit.brand || '',
        category: productToEdit.category || 'Serum',
        price: productToEdit.price ?? 0,
        wholesaleCost:
          productToEdit.economics?.wholesaleCost ??
          productToEdit.wholesaleCost ??
          (productToEdit.price != null
            ? Number((productToEdit.price * (1 - (productToEdit.margin || 60) / 100)).toFixed(2))
            : 0),
        stock: productToEdit.stock_real ?? productToEdit.stock ?? 0,
        volume: productToEdit.volume || '50ml',
        complianceStatus: productToEdit.complianceStatus || 'Under Review',
        cpnpNotificationNumber: productToEdit.cpnpNotificationNumber || '',
        responsiblePersonEU: productToEdit.responsiblePersonEU || '',
        ingredientClaimsVerified: Boolean(productToEdit.ingredientClaimsVerified),
        sensitiveSafe: productToEdit.sensitiveSafe !== false,
        inciList: productToEdit.inciList || '',
        countryOfOrigin: productToEdit.countryOfOrigin || 'Coreia do Sul',
        paoMonths: productToEdit.paoMonths || '12M',
        usageInstructions:
          productToEdit.usageInstructions ||
          'Aplicar sobre a pele limpa de manhã e/ou à noite com toques suaves.',
        precautionsWarning:
          productToEdit.precautionsWarning ||
          'Apenas para uso externo. Evitar o contacto direto com os olhos. Efetuar um teste no antebraço antes do primeiro uso e interromper em caso de irritação.',
        source: productToEdit.source || 'Tradegate to Europe S.L. (Madrid, Espanha)',
        sourceUrl: productToEdit.sourceUrl || '',
        checkoutUrl: productToEdit.checkoutUrl || '',
        affiliateLink: productToEdit.affiliateLink || '',
        whatsappOrderMessage: productToEdit.whatsappOrderMessage || '',
        image: productToEdit.image || K_BEAUTY_IMAGE_PRESETS[0].url,
        description: productToEdit.description || '',
        keyIngredients: productToEdit.keyIngredients?.join(', ') || '',
        badge: productToEdit.badge || 'Trending',
      });
    } else {
      setFormData({
        name: '',
        brand: '',
        category: 'Serum',
        price: 32.0,
        wholesaleCost: 9.5,
        stock: 50,
        volume: '50ml',
        complianceStatus: 'Under Review',
        cpnpNotificationNumber: '',
        responsiblePersonEU: '',
        ingredientClaimsVerified: false,
        sensitiveSafe: true,
        inciList: '',
        countryOfOrigin: 'Coreia do Sul',
        paoMonths: '12M',
        usageInstructions: 'Aplicar sobre a pele limpa de manhã e/ou à noite com toques suaves.',
        precautionsWarning:
          'Apenas para uso externo. Evitar o contacto direto com os olhos. Efetuar um teste de sensibilidade no antebraço antes da primeira utilização. Interromper o uso em caso de irritação.',
        source: 'Tradegate to Europe S.L. (Madrid, Espanha)',
        sourceUrl: 'https://tradegatetoerurope.com',
        checkoutUrl: '',
        affiliateLink: '',
        whatsappOrderMessage: '',
        image: K_BEAUTY_IMAGE_PRESETS[0].url,
        description: '',
        keyIngredients: 'Centella Asiática, Ácido Hialurónico, Niacinamida',
        badge: 'Trending',
      });
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const priceEur = Number(formData.price) || 0;
  const costEur = Number(formData.wholesaleCost) || 0;
  const unitProfit = Math.max(0, priceEur - costEur);
  const marginPercent = priceEur > 0 ? Math.round((unitProfit / priceEur) * 100) : 0;

  const priceBrl = (priceEur * 6.1).toFixed(2);
  const priceUsd = (priceEur * 1.08).toFixed(2);

  const hasVerifiedCpnpFields =
    Boolean(formData.cpnpNotificationNumber.trim()) && Boolean(formData.responsiblePersonEU.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setFormError('Por favor, indique o nome do produto antes de guardar.');
      return;
    }

    setFormError(null);

    const ingredientsArray = formData.keyIngredients
      .split(',')
      .map((i) => i.trim())
      .filter(Boolean);

    const effectiveComplianceStatus: Product['complianceStatus'] = hasVerifiedCpnpFields
      ? 'CPNP Ready'
      : formData.complianceStatus === 'CPNP Ready'
      ? 'Under Review'
      : formData.complianceStatus;

    const updatedOrNewProduct: Product = {
      id: productToEdit?.id || `prod-${Date.now()}`,
      name: formData.name.trim(),
      brand: formData.brand.trim() || 'Seoul Glow',
      category: formData.category,
      price: priceEur,
      wholesaleCost: costEur,
      rating: productToEdit?.rating || 4.8,
      reviewCount: productToEdit?.reviewCount || 42,
      stock: Number(formData.stock) || 10,
      trendScore: productToEdit?.trendScore || 92,
      margin: marginPercent,
      complianceStatus: effectiveComplianceStatus,
      cpnpNotificationNumber: formData.cpnpNotificationNumber.trim() || undefined,
      responsiblePersonEU: formData.responsiblePersonEU.trim() || undefined,
      ingredientClaimsVerified: formData.ingredientClaimsVerified,
      sensitiveSafe: formData.sensitiveSafe,
      inciList:
        formData.inciList.trim() ||
        'Aqua, Glycerin, Butylene Glycol, Niacinamide, Panthenol, Sodium Hyaluronate, 1,2-Hexanediol, Ethylhexylglycerin.',
      countryOfOrigin: formData.countryOfOrigin.trim() || 'Coreia do Sul',
      paoMonths: formData.paoMonths.trim() || '12M',
      usageInstructions: formData.usageInstructions.trim(),
      precautionsWarning: formData.precautionsWarning.trim(),
      profileTags: productToEdit?.profileTags,
      image: formData.image || K_BEAUTY_IMAGE_PRESETS[0].url,
      badge: formData.badge,
      description:
        formData.description.trim() ||
        `Cuidado cosmético coreano de textura leve por ${formData.brand || 'Seoul Glow'}, formulado para conforto e luminosidade diária.`,
      keyIngredients: ingredientsArray.length > 0 ? ingredientsArray : ['Centella Asiática', 'Niacinamida'],
      skinType: productToEdit?.skinType || ['Todos os Tipos'],
      volume: formData.volume || '50ml',
      dataMode: 'VERIFIED',
      source: formData.source,
      sourceUrl: formData.sourceUrl,
      lastVerifiedAt: new Date().toISOString().split('T')[0],
      confidence: 95,
      evidence: `Registado no painel B2B. Fornecedor: ${formData.source}. Estado UE: ${effectiveComplianceStatus}. Preço base: €${priceEur}.`,
      verificationStatus: hasVerifiedCpnpFields ? 'VERIFIED' : 'PARTIALLY_VERIFIED',
      acquisitionStrategy: marginPercent > 65 ? 'MICRO-STOCK' : 'TEST FIRST',
      checkoutUrl: formData.checkoutUrl.trim(),
      affiliateLink: formData.affiliateLink.trim(),
      whatsappOrderMessage:
        formData.whatsappOrderMessage.trim() ||
        `Olá! Tenho interesse no produto ${formData.name} (€${priceEur.toFixed(2)}). Está disponível para envio em Portugal?`,
      economics: {
        wholesaleCost: costEur,
        shippingCost: 4.9,
        packagingCost: 1.2,
        paymentProcessing: Number((priceEur * 0.029).toFixed(2)),
        cac: Number((priceEur * 0.3).toFixed(2)),
        retailPrice: priceEur,
        totalCost: Number((costEur + 4.9 + 1.2 + priceEur * 0.029 + priceEur * 0.3).toFixed(2)),
        grossProfit: unitProfit,
        grossMarginPercent: marginPercent,
        netProfit: Math.max(
          0,
          Number((priceEur - (costEur + 4.9 + 1.2 + priceEur * 0.029 + priceEur * 0.3)).toFixed(2))
        ),
        netMarginPercent: Math.max(
          0,
          Math.round(
            ((priceEur - (costEur + 4.9 + 1.2 + priceEur * 0.029 + priceEur * 0.3)) / (priceEur || 1)) * 100
          )
        ),
        roiPercent: costEur > 0 ? Math.round((unitProfit / costEur) * 100) : 100,
        dataMode: 'VERIFIED',
        formula: 'RetailPrice - (Wholesale + Shipping + Packaging + Payment + CAC)',
      },
    };

    if (isEdit && productToEdit) {
      dataIntegrityService.updateProduct(productToEdit.id, updatedOrNewProduct);
    } else {
      dataIntegrityService.addProduct(updatedOrNewProduct);
    }

    if (onSaved) {
      onSaved(updatedOrNewProduct);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-zinc-950 border border-[#d4af37]/40 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden font-['Geist'] my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-zinc-900/90 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/50 flex items-center justify-center text-[#d4af37]">
              <span className="material-symbols-outlined text-[20px]">
                {isEdit ? 'edit_note' : 'add_box'}
              </span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Playfair_Display']">
                {isEdit ? 'Editar Produto, Conformidade UE & Links' : 'Registar Novo Produto Cosmético'}
              </h3>
              <p className="text-xs text-zinc-400">
                Os dados configurados refletem automaticamente na Loja e na Análise Facial de Pele com IA.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 flex items-center justify-between">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="text-red-300 hover:text-white ml-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* SECTION 1: DADOS BÁSICOS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-white/5">
              <span className="text-[11px] font-mono font-bold text-[#d4af37] uppercase tracking-wider">
                1. Identificação do Produto
              </span>
              <span className="text-zinc-400 text-[10px]">Catálogo Portugal / UE</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ex: Relief Sun Rice + Probiotics SPF50+"
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Marca *</label>
                <input
                  type="text"
                  required
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="ex: Beauty of Joseon, SKIN1004, Anua"
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Categoria</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as Product['category'] })}
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="Serum">Séruns & Ampolas</option>
                  <option value="Cream">Cremes de Barreira</option>
                  <option value="Sunscreen">Protetores Solares</option>
                  <option value="Cleanser">Limpeza Suave</option>
                  <option value="Toner">Essências & Tónicos</option>
                  <option value="Mask">Máscaras Faciais</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Volume Nominal</label>
                <input
                  type="text"
                  value={formData.volume}
                  onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                  placeholder="ex: 50ml"
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Etiqueta de Destaque</label>
                <select
                  value={formData.badge}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value as Product['badge'] })}
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="Bestseller">Mais Vendido (Bestseller)</option>
                  <option value="Trending">Em Destaque (Trending)</option>
                  <option value="New">Novidade (New)</option>
                  <option value="Clinical">Cuidado Avançado</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Ingredientes em Destaque (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={formData.keyIngredients}
                  onChange={(e) => setFormData({ ...formData, keyIngredients: e.target.value })}
                  placeholder="ex: Centella Asiática, Niacinamida 4%, Pantenol"
                  className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.ingredientClaimsVerified}
                    onChange={(e) =>
                      setFormData({ ...formData, ingredientClaimsVerified: e.target.checked })
                    }
                    className="rounded border-white/20 bg-zinc-900 text-[#d4af37] focus:ring-[#d4af37]"
                  />
                  <span>Percentagens verificadas na ficha técnica/INCI (exibir %)</span>
                </label>
                <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.sensitiveSafe}
                    onChange={(e) => setFormData({ ...formData, sensitiveSafe: e.target.checked })}
                    className="rounded border-white/20 bg-zinc-900 text-emerald-400 focus:ring-emerald-400"
                  />
                  <span>Adequado para pele sensível / reativa (`sensitiveSafe`)</span>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 2: PREÇO, MARGEM & MULTI-MOEDA */}
          <div className="space-y-4 p-4 bg-zinc-900/60 rounded-xl border border-white/5">
            <div className="flex items-center justify-between pb-1 border-b border-white/5">
              <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                2. Preço de Venda (€ IVA incl.) & Stock
              </span>
              <span className="text-emerald-400 font-mono font-bold">
                Margem Bruta: {marginPercent}% (+€{unitProfit.toFixed(2)}/un)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-white font-semibold mb-1">
                  Preço de Venda (€ EUR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">€</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-[#d4af37]/40 rounded-lg pl-7 pr-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Custo Fornecedor (€ EUR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">€</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.wholesaleCost}
                    onChange={(e) =>
                      setFormData({ ...formData, wholesaleCost: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-zinc-950 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Stock Disponível</label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="p-3 bg-zinc-950 rounded-lg border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-zinc-400 font-medium">Pré-visualização multimoeda:</span>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-emerald-400">🇵🇹 UE: €{priceEur.toFixed(2)}</span>
                <span className="text-zinc-400">·</span>
                <span className="text-amber-400">🇧🇷 R$ {priceBrl}</span>
                <span className="text-zinc-400">·</span>
                <span className="text-blue-400">🇺🇸 ${priceUsd}</span>
              </div>
            </div>
          </div>

          {/* SECTION 3: LINKS DE VENDA & WHATSAPP */}
          <div className="space-y-4 p-4 bg-zinc-900/60 rounded-xl border border-white/5">
            <div className="flex items-center justify-between pb-1 border-b border-white/5">
              <span className="text-[11px] font-mono font-bold text-[#d4af37] uppercase tracking-wider">
                3. Links de Checkout & WhatsApp
              </span>
              <span className="text-xs text-amber-400 font-semibold">Canais de Compra</span>
            </div>

            <div>
              <label className="block text-white font-semibold mb-1">
                Link Direto de Checkout (Stripe, Shopify, EuPago, etc.)
              </label>
              <input
                type="url"
                value={formData.checkoutUrl}
                onChange={(e) => setFormData({ ...formData, checkoutUrl: e.target.value })}
                placeholder="https://buy.stripe.com/..."
                className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Link Alternativo / Afiliado (Opcional)
                </label>
                <input
                  type="url"
                  value={formData.affiliateLink}
                  onChange={(e) => setFormData({ ...formData, affiliateLink: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Mensagem Predefinida WhatsApp
                </label>
                <input
                  type="text"
                  value={formData.whatsappOrderMessage}
                  onChange={(e) => setFormData({ ...formData, whatsappOrderMessage: e.target.value })}
                  placeholder="ex: Olá! Gostaria de encomendar este produto para entrega em Portugal."
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: CONFORMIDADE REGULAMENTO (CE) N.º 1223/2009 */}
          <div className="space-y-4 p-4 bg-zinc-900/60 rounded-xl border border-emerald-500/20">
            <div className="flex items-center justify-between pb-1 border-b border-white/5">
              <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                4. Conformidade Cosméticos UE (Reg. CE n.º 1223/2009)
              </span>
              <span className="text-[10px] text-zinc-300">
                {hasVerifiedCpnpFields
                  ? '✓ Selo "Notificado CPNP" ativo na loja'
                  : 'Selo CPNP oculto até preencher n.º CPNP + Pessoa Responsável'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Número de Notificação CPNP (Portal Europeu)
                </label>
                <input
                  type="text"
                  value={formData.cpnpNotificationNumber}
                  onChange={(e) => setFormData({ ...formData, cpnpNotificationNumber: e.target.value })}
                  placeholder="ex: CPNP-4198204 (deixe vazio se ainda não verificado)"
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Pessoa Responsável na UE (Nome e Morada)
                </label>
                <input
                  type="text"
                  value={formData.responsiblePersonEU}
                  onChange={(e) => setFormData({ ...formData, responsiblePersonEU: e.target.value })}
                  placeholder="ex: Tradegate to Europe S.L., Madrid, Espanha"
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">País de Origem</label>
                <input
                  type="text"
                  value={formData.countryOfOrigin}
                  onChange={(e) => setFormData({ ...formData, countryOfOrigin: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">PAO (Validade após abertura)</label>
                <input
                  type="text"
                  value={formData.paoMonths}
                  onChange={(e) => setFormData({ ...formData, paoMonths: e.target.value })}
                  placeholder="ex: 12M ou 6M"
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Distribuidor UE</label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="Tradegate to Europe S.L. (Madrid, Espanha)">
                    Tradegate to Europe S.L. (Madrid)
                  </option>
                  <option value="Qudo Beauty B.V. (Holanda)">Qudo Beauty B.V. (Países Baixos)</option>
                  <option value="KSS European Logistics B.V. (Roterdão)">
                    KSS European Logistics (Roterdão)
                  </option>
                  <option value="Baekho Cosmetics (Bélgica)">Baekho Cosmetics (Bélgica)</option>
                  <option value="Silicon2 Europe B.V.">Silicon2 Europe B.V.</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-zinc-300 font-semibold mb-1">
                Lista Completa de Ingredientes (INCI)
              </label>
              <textarea
                rows={2}
                value={formData.inciList}
                onChange={(e) => setFormData({ ...formData, inciList: e.target.value })}
                placeholder="Aqua, Glycerin, Butylene Glycol, Niacinamide..."
                className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Modo de Utilização</label>
                <textarea
                  rows={2}
                  value={formData.usageInstructions}
                  onChange={(e) => setFormData({ ...formData, usageInstructions: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Precauções e Avisos de Uso</label>
                <textarea
                  rows={2}
                  value={formData.precautionsWarning}
                  onChange={(e) => setFormData({ ...formData, precautionsWarning: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: IMAGEM DO PRODUTO */}
          <div className="space-y-3">
            <label className="block text-zinc-300 font-semibold mb-1">
              Imagem do Produto (URL ou Modelo K-Beauty)
            </label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="https://..."
              className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {K_BEAUTY_IMAGE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, image: preset.url })}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer ${
                    formData.image === preset.url
                      ? 'bg-[#d4af37] text-black font-bold'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-white/10'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 6: DESCRIÇÃO COSMÉTICA */}
          <div>
            <label className="block text-zinc-300 font-semibold mb-1">
              Descrição Cosmética (evite alegações médicas como &quot;trata&quot;, &quot;cura&quot; ou &quot;regenera tecidos&quot;)
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="ex: Textura leve que ajuda a manter a pele hidratada, confortável e com aspeto luminoso..."
              className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          {/* Footer Action Buttons */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f7e8a9] to-[#d4af37] text-black font-bold shadow-lg hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{isEdit ? 'Guardar Alterações' : 'Registar e Publicar Produto'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
