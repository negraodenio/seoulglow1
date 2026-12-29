import React, { useState, useEffect } from 'react';
import { CartItem } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { resolveLpProductImage, resolveLpFallbackImage } from '../data/lpVisualAssets';
import { checkMarginGuard } from '../services/complianceLinterService';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  bundleDiscountActive?: boolean;
}

const VALID_CHANNEL_COUPONS = ['WHATSAPP10', 'TIKTOK10', 'YOUTUBE10', 'PINTEREST10'];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  bundleDiscountActive = false,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [manualCode, setManualCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [replenishmentActive, setReplenishmentActive] = useState(false); // Point 8: not pre-checked
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { language, currency, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  // Check if any product has missing delivery time (prazo_min_dias or prazo_max_dias)
  const itemsWithMissingDelivery = items.filter(
    (it) => it.product.prazo_min_dias == null || it.product.prazo_max_dias == null
  );
  const hasUnavailableDeliveryItems = itemsWithMissingDelivery.length > 0;

  // Auto-apply coupon from URL if present (?coupon=... or ?cupom=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paramCoupon = (params.get('coupon') || params.get('cupom') || '').trim().toUpperCase();
    if (paramCoupon) {
      if (VALID_CHANNEL_COUPONS.includes(paramCoupon)) {
        setManualCode(paramCoupon);
        setPromoFeedback(
          isPt
            ? `Cupom oficial de canal ${paramCoupon} ativado (-10%)!`
            : `Official channel coupon ${paramCoupon} activated (-10%)!`
        );
      } else if (['GLOW15', 'SEOUL'].includes(paramCoupon)) {
        setManualCode('GLOW15');
        setPromoFeedback(
          isPt
            ? `Cupom VIP ${paramCoupon} ativado (-15%)!`
            : `VIP coupon ${paramCoupon} activated (-15%)!`
        );
      }
    }
  }, [isPt]);

  if (!isOpen) return null;

  const activePromo: string | null =
    manualCode || (bundleDiscountActive ? 'PACK10' : null);

  const is15Percent = (activePromo === 'GLOW15' || activePromo === 'SEOUL') || replenishmentActive;
  const is10Percent = !is15Percent && activePromo && VALID_CHANNEL_COUPONS.includes(activePromo);

  const discountRate = is15Percent ? 0.15 : is10Percent ? 0.1 : 0;
  const rawSubtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const rawWholesale = items.reduce((sum, item) => sum + (item.product.wholesaleCost || item.product.price * 0.45) * item.quantity, 0);
  const discount = Number((rawSubtotal * discountRate).toFixed(2));
  const netAfterDiscount = Math.max(0, rawSubtotal - discount);
  const shipping = netAfterDiscount >= 75 || rawSubtotal === 0 ? 0 : 4.9;
  const total = Number((netAfterDiscount + shipping).toFixed(2));
  const vatAmount = Number((total - total / 1.23).toFixed(2));
  const missingForFreeShipping = Math.max(0, Number((75 - netAfterDiscount).toFixed(2)));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoCode.trim().toUpperCase();

    if (VALID_CHANNEL_COUPONS.includes(clean)) {
      const candidateDiscount = 0.10;
      const marginCheck = checkMarginGuard(rawSubtotal, candidateDiscount * 100, rawWholesale, {
        minAllowedMarginPercent: 30,
        shippingCostEur: shipping,
      });

      if (!marginCheck.isAllowed) {
        setPromoFeedback(
          isPt
            ? `Cupom bloqueado pela salvaguarda de margem (${marginCheck.netMarginPercent}% < ${marginCheck.minAllowedMarginPercent}%). Margem líquida insuficiente.`
            : `Coupon blocked by margin guard (${marginCheck.netMarginPercent}% < ${marginCheck.minAllowedMarginPercent}%).`
        );
        return;
      }

      setManualCode(clean);
      setPromoFeedback(
        isPt
          ? `Cupom ${clean} aplicado com sucesso (${candidateDiscount * 100}%). Margem líquida validada: ${marginCheck.netMarginPercent}%.`
          : `Coupon ${clean} applied (${candidateDiscount * 100}%). Validated margin: ${marginCheck.netMarginPercent}%.`
      );
    } else if (clean) {
      setPromoFeedback(
        isPt
          ? 'Código inválido. Cupons oficiais de canal disponíveis: WHATSAPP10, TIKTOK10, YOUTUBE10, PINTEREST10 (-10%).'
          : 'Invalid code. Official channel coupons: WHATSAPP10, TIKTOK10, YOUTUBE10, PINTEREST10 (-10%).'
      );
    }
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const clientAttemptId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      // Server-authoritative checkout with dynamic product resilience:
      // Passes item IDs, names, prices and quantities so newly created admin products are accepted
      const response = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((it) => ({
            id: it.product.id,
            name: it.product.name,
            brand: it.product.brand,
            price: it.product.price,
            wholesaleCost: it.product.wholesaleCost,
            quantity: it.quantity,
          })),
          promoCode: activePromo || '',
          customerCountry: 'PT',
          clientAttemptId,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível iniciar o pagamento seguro.');
      }

      if (data.isLiveStripe && typeof data.checkoutUrl === 'string') {
        const parsedUrl = new URL(data.checkoutUrl);
        const isTrustedStripeHost =
          parsedUrl.protocol === 'https:' &&
          (parsedUrl.hostname === 'checkout.stripe.com' ||
            parsedUrl.hostname.endsWith('.stripe.com'));

        if (!isTrustedStripeHost) {
          throw new Error('Endereço de pagamento inválido recusado por segurança.');
        }

        window.location.href = parsedUrl.toString();
      } else {
        setCheckoutComplete(true);
        setTimeout(() => {
          onClearCart();
          setCheckoutComplete(false);
          onClose();
        }, 3000);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao processar a encomenda.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-['Plus_Jakarta_Sans']">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity cursor-pointer"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0F0E0C] shadow-2xl flex flex-col justify-between border-l border-[#EAE3D5]/12 text-[#D6CFC4]">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#EAE3D5]/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#C9A96E] text-[20px]">
                shopping_bag
              </span>
              <h2 className="font-['Playfair_Display'] text-[22px] font-medium text-[#F5F1EA]">
                {isPt ? 'O Seu Cesto' : 'Shopping Bag'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-sm text-[#9E968B] hover:text-[#F5F1EA] hover:bg-[#EAE3D5]/5 cursor-pointer transition-colors"
              aria-label={isPt ? 'Fechar cesto' : 'Close bag'}
            >
              <span className="material-symbols-outlined text-[22px] block">close</span>
            </button>
          </div>

          {/* Free Shipping Progress Strip */}
          {items.length > 0 && !checkoutComplete && (
            <div className="px-6 py-2.5 bg-[#151311] border-b border-[#EAE3D5]/8 text-[11px] font-['JetBrains_Mono'] tabular-nums flex items-center justify-between">
              {missingForFreeShipping === 0 ? (
                <span className="text-[#C9A96E] font-medium">
                  {isPt ? '✓ Portes grátis garantidos (PT / UE)' : '✓ Complimentary EU shipping'}
                </span>
              ) : (
                <span className="text-[#D6CFC4]">
                  {isPt
                    ? `Faltam ${formatPrice(missingForFreeShipping)} para portes grátis`
                    : `Add ${formatPrice(missingForFreeShipping)} for free shipping`}
                </span>
              )}
              <span className="text-[#8E867B]">{isPt ? '2–5 dias úteis' : '2–5 days'}</span>
            </div>
          )}

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {checkoutComplete ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 rounded-sm bg-[#C9A96E]/15 text-[#C9A96E] border border-[#C9A96E]/35 flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-[30px]">check</span>
                </div>
                <h3 className="font-['Playfair_Display'] text-[24px] font-medium text-[#F5F1EA]">
                  {isPt ? 'Encomenda Registada' : 'Order Confirmed'}
                </h3>
                <p className="text-xs text-[#A8A196] max-w-xs mx-auto leading-relaxed">
                  {isPt
                    ? 'Obrigado pela sua preferência. A sua seleção está a ser preparada para expedição.'
                    : 'Thank you for your order. Your formulations are being prepared for dispatch.'}
                </p>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-sm bg-[#151311] text-[#8E867B] flex items-center justify-center mx-auto border border-[#EAE3D5]/10">
                  <span className="material-symbols-outlined text-[24px]">shopping_bag</span>
                </div>
                <p className="font-['Playfair_Display'] text-[19px] text-[#F5F1EA]">
                  {isPt ? 'O seu cesto está vazio' : 'Your bag is empty'}
                </p>
                <p className="text-xs text-[#9E968B] max-w-xs mx-auto leading-relaxed">
                  {isPt
                    ? 'Explore a coleção K-beauty ou inicie a Análise Facial com IA para receber uma sugestão personalizada.'
                    : 'Explore curated K-beauty essentials or start the AI Facial Analysis.'}
                </p>
              </div>
            ) : (
              items.map((item) => {
                const isUnavailable = item.product.prazo_min_dias == null || item.product.prazo_max_dias == null;
                const isPreOrder = item.product.modelo === 'pre_encomenda';

                return (
                  <div
                    key={item.product.id}
                    className={`flex gap-4 p-3.5 rounded-sm border ${
                      isUnavailable
                        ? 'border-rose-500/30 bg-rose-950/20'
                        : 'border-[#EAE3D5]/10 bg-[#141210]'
                    }`}
                  >
                    <img
                      src={resolveLpProductImage(item.product)}
                      alt={`${item.product.brand} — ${item.product.name}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = resolveLpFallbackImage(item.product.category);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-16 h-20 rounded-sm object-cover bg-[#1B1815] border border-[#EAE3D5]/10 shrink-0"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#8E867B]">
                            {item.product.brand}
                          </span>
                          <h4 className="font-['Playfair_Display'] text-[16px] font-medium text-[#F5F1EA] truncate">
                            {item.product.name}
                          </h4>

                          {/* Dynamic delivery & pre-order status */}
                          {isUnavailable ? (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-xs text-[10px] font-['JetBrains_Mono'] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              {isPt ? 'Indisponível (prazo a confirmar)' : 'Unavailable (delivery TBD)'}
                            </span>
                          ) : isPreOrder ? (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-xs text-[10px] font-['JetBrains_Mono'] font-medium bg-[#C9A96E]/20 text-[#D8BA82] border border-[#C9A96E]/30">
                              {isPt
                                ? `Pré-encomenda: envio em ${item.product.prazo_min_dias} a ${item.product.prazo_max_dias} dias úteis`
                                : `Pre-order: dispatch in ${item.product.prazo_min_dias} to ${item.product.prazo_max_dias} business days`}
                            </span>
                          ) : (
                            <span className="block mt-0.5 text-[10px] font-['JetBrains_Mono'] text-[#9E968B]">
                              {isPt
                                ? `Envio: ${item.product.prazo_min_dias}–${item.product.prazo_max_dias} dias úteis (${item.product.origem_envio || 'Fornecedor UE'})`
                                : `Dispatch: ${item.product.prazo_min_dias}–${item.product.prazo_max_dias} days (${item.product.origem_envio || 'EU supplier'})`}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-[#8E867B] hover:text-[#F5F1EA] p-1 transition-colors cursor-pointer"
                          title={isPt ? 'Remover artigo' : 'Remove item'}
                        >
                          <span className="material-symbols-outlined text-[16px] block">close</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-[#EAE3D5]/12 rounded-sm bg-[#0F0E0C]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, -1)}
                            className="px-2.5 py-0.5 text-xs text-[#D6CFC4] hover:text-[#F5F1EA] hover:bg-[#191714] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="px-2.5 py-0.5 text-xs font-['JetBrains_Mono'] tabular-nums font-medium text-[#F5F1EA]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, 1)}
                            className="px-2.5 py-0.5 text-xs text-[#D6CFC4] hover:text-[#F5F1EA] hover:bg-[#191714] cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-['JetBrains_Mono'] tabular-nums text-xs font-medium text-[#F5F1EA]">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Checkout */}
          {items.length > 0 && !checkoutComplete && (
            <div className="p-6 border-t border-[#EAE3D5]/10 bg-[#12100E] space-y-4">
              {/* Point 8: Reposição Automática (60 dias) - Un-prechecked explicit opt-in */}
              <div className="p-3 rounded-sm border border-[#C9A96E]/20 bg-[#181613] space-y-1.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={replenishmentActive}
                    onChange={(e) => {
                      if (e.target.checked) {
                        const marginGuard = checkMarginGuard(rawSubtotal, 15, rawWholesale, {
                          minAllowedMarginPercent: 30,
                          shippingCostEur: shipping,
                        });
                        if (!marginGuard.isAllowed) {
                          setErrorMessage(
                            isPt
                              ? `Reposição automática não disponível para esta combinação: margem líquida insuficiente (${marginGuard.netMarginPercent}%).`
                              : `Replenishment unavailable: insufficient margin (${marginGuard.netMarginPercent}%).`
                          );
                          return;
                        }
                      }
                      setErrorMessage(null);
                      setReplenishmentActive(e.target.checked);
                    }}
                    className="mt-0.5 accent-[#C9A96E] cursor-pointer"
                  />
                  <div className="text-xs text-[#D6CFC4] leading-snug">
                    <span className="font-semibold text-[#F5F1EA]">
                      {isPt
                        ? 'Ativar Reposição Automática (a cada 60 dias)'
                        : 'Enable Automatic Replenishment (every 60 days)'}
                    </span>
                    <p className="text-[11px] text-[#A8A196] mt-0.5">
                      {isPt
                        ? 'Receba desconto de 15% enquanto a reposição estiver ativa. Aviso prévio 5 dias antes de cada débito. Cancele em 1 clique quando quiser.'
                        : '15% discount while replenishment is active. Advance notice 5 days before each charge. 1-click cancel anytime.'}
                    </p>
                  </div>
                </label>
              </div>

              {/* Promo Code */}
              <div className="space-y-1.5">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder={
                      isPt ? 'Código promocional (ex: WHATSAPP10)' : 'Promo code (e.g. WHATSAPP10)'
                    }
                    className="flex-1 px-3 py-2.5 bg-[#171512] border border-[#EAE3D5]/12 rounded-sm text-xs font-['JetBrains_Mono'] uppercase text-[#F5F1EA] placeholder-[#7D766C] focus:outline-none focus:border-[#C9A96E]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#1C1916] hover:bg-[#25211D] text-[#EAE3D5] text-xs font-medium rounded-sm transition-colors border border-[#EAE3D5]/12 cursor-pointer"
                  >
                    {isPt ? 'Aplicar' : 'Apply'}
                  </button>
                </form>
                {promoFeedback && (
                  <p className="text-[11px] font-['JetBrains_Mono'] text-[#B8B0A4]">
                    {promoFeedback}
                  </p>
                )}
              </div>

              {/* Price Summary */}
              <div className="space-y-1.5 text-xs font-['JetBrains_Mono'] tabular-nums text-[#A8A196]">
                <div className="flex justify-between">
                  <span>{isPt ? 'Subtotal' : 'Subtotal'}</span>
                  <span className="text-[#F5F1EA]">{formatPrice(rawSubtotal)}</span>
                </div>
                {(activePromo || replenishmentActive) && (
                  <div className="flex justify-between text-[#C9A96E]">
                    <span>
                      {replenishmentActive
                        ? isPt
                          ? 'Reposição 60 dias (-15%)'
                          : 'Replenishment (-15%)'
                        : activePromo === 'GLOW15'
                        ? isPt
                          ? 'Desconto (GLOW15 -15%)'
                          : 'Discount (GLOW15 -15%)'
                        : isPt
                        ? `Desconto ${activePromo} (-10%)`
                        : `Discount ${activePromo} (-10%)`}
                    </span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{isPt ? 'Portes de envio (PT / UE)' : 'Shipping (EU)'}</span>
                  <span>
                    {shipping === 0 ? (isPt ? 'GRÁTIS' : 'FREE') : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[#8E867B]">
                  <span>{isPt ? 'IVA incluído (taxa legal)' : 'VAT included'}</span>
                  <span>{formatPrice(vatAmount)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#F5F1EA] pt-2.5 border-t border-[#EAE3D5]/10">
                  <span>{isPt ? 'Total a pagar' : 'Total'}</span>
                  <span className="text-[#C9A96E]">{formatPrice(total)}</span>
                </div>
              </div>

              {hasUnavailableDeliveryItems && (
                <div className="p-2.5 rounded-sm bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">block</span>
                  <span>
                    {isPt
                      ? 'Existem artigos com prazo de envio não confirmado (Indisponíveis). Remova-os do cesto para poder concluir o pagamento.'
                      : 'Some items have unconfirmed delivery times (Unavailable). Remove them to proceed to checkout.'}
                  </span>
                </div>
              )}

              {errorMessage && (
                <div className="p-2.5 rounded-sm bg-rose-950/60 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Checkout Actions */}
              <div className="space-y-2">
                <button
                  type="button"
                  id="btn-cart-checkout"
                  disabled={isProcessing || hasUnavailableDeliveryItems}
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-[#C9A96E] hover:bg-[#D8BA82] disabled:opacity-40 disabled:cursor-not-allowed text-[#0C0B0A] font-semibold text-xs uppercase tracking-[0.08em] rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-[#0C0B0A] border-t-transparent rounded-full animate-spin" />
                      <span>{isPt ? 'A iniciar pagamento...' : 'Securing checkout...'}</span>
                    </>
                  ) : hasUnavailableDeliveryItems ? (
                    <>
                      <span className="material-symbols-outlined text-[17px]">lock_clock</span>
                      <span>{isPt ? 'Artigos Indisponíveis no Cesto' : 'Unavailable Items in Bag'}</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[17px]">lock</span>
                      <span className="tabular-nums">
                        {isPt ? 'Finalizar Encomenda' : 'Secure Checkout'} · {formatPrice(total)}
                      </span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Olá! Gostaria de finalizar a encomenda do meu cesto na Seoul Glow:\n` +
                      items
                        .map(
                          (it) =>
                            `• ${it.quantity}x ${it.product.name} (${formatPrice(
                              it.product.price * it.quantity
                            )})`
                        )
                        .join('\n') +
                      (activePromo ? `\n• Desconto aplicado: -${formatPrice(discount)}` : '') +
                      `\n• Portes: ${shipping === 0 ? 'Grátis' : formatPrice(shipping)}` +
                      `\n• Total: ${formatPrice(total)}\n` +
                      `• Entrega: ${
                        currency === 'BRL'
                          ? 'Brasil'
                          : currency === 'USD'
                          ? 'Estados Unidos'
                          : 'Portugal / União Europeia'
                      }\n\n` +
                      `Como posso efetuar o pagamento?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#171512] hover:bg-[#1F1C18] text-[#EAE3D5] border border-[#EAE3D5]/15 font-semibold text-xs uppercase tracking-[0.08em] rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#C9A96E]">chat</span>
                  <span>{isPt ? 'Encomendar via WhatsApp' : 'Order via WhatsApp'}</span>
                </a>
              </div>

              <p className="text-[10px] text-[#8E867B] text-center leading-snug">
                {isPt
                  ? '14 dias para livre resolução na UE (produtos cosméticos selados na embalagem original).'
                  : '14-day EU right of withdrawal (unopened/sealed cosmetic packaging).'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
