import React, { useState } from 'react';

export const CourseCalculators: React.FC = () => {
  // Margin Calculator State
  const [wholesale, setWholesale] = useState<number>(8.0);
  const [shippingInbound, setShippingInbound] = useState<number>(0.8);
  const [packaging, setPackaging] = useState<number>(0.7);
  const [retailPrice, setRetailPrice] = useState<number>(24.9);
  const [adSpendPerSale, setAdSpendPerSale] = useState<number>(5.0);
  const [stripeRate, setStripeRate] = useState<number>(1.4); // %
  const [stripeFixed, setStripeFixed] = useState<number>(0.25); // €

  // ROAS / CAC Calculator State
  const [adBudget, setAdBudget] = useState<number>(150);
  const [adClicks, setAdClicks] = useState<number>(600);
  const [conversions, setConversions] = useState<number>(15);
  const [averageOrderValue, setAverageOrderValue] = useState<number>(28.5);

  // Calculations for Margin
  const landedCost = wholesale + shippingInbound + packaging;
  const stripeFee = (retailPrice * stripeRate) / 100 + stripeFixed;
  const grossProfit = retailPrice - landedCost;
  const contributionMargin = retailPrice - landedCost - stripeFee - adSpendPerSale;
  const contributionPercent = retailPrice > 0 ? (contributionMargin / retailPrice) * 100 : 0;
  const grossMarginPercent = retailPrice > 0 ? (grossProfit / retailPrice) * 100 : 0;

  // Calculations for ROAS/CAC
  const cpc = adClicks > 0 ? adBudget / adClicks : 0;
  const cac = conversions > 0 ? adBudget / conversions : 0;
  const conversionRate = adClicks > 0 ? (conversions / adClicks) * 100 : 0;
  const totalRevenue = conversions * averageOrderValue;
  const roas = adBudget > 0 ? totalRevenue / adBudget : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header explanation */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">calculate</span>
          </div>
          <div>
            <h3 className="font-['Playfair_Display'] text-[24px] font-bold text-white">
              Laboratório & Calculadoras Financeiras K-Beauty
            </h3>
            <p className="text-xs text-zinc-400 font-['Geist']">
              Simule cenários reais de compra, custos operacionais e margens antes de investir um único euro.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 1. Margin & Landed Cost Calculator */}
        <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 md:p-7 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#d4af37] text-[20px]">payments</span>
              <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white">
                Calculadora de Margem de Contribuição
              </h4>
            </div>
            <span className="text-[10px] font-mono bg-[#d4af37]/10 text-[#d4af37] px-2.5 py-1 rounded-full border border-[#d4af37]/30 font-semibold">
              UNIDADE POR UNIDADE
            </span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Custo Fornecedor (Grossista)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={wholesale}
                    onChange={(e) => setWholesale(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-[#d4af37] focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  PVP Desejado (Preço Venda)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-[#d4af37] focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Portes de Chegada (por unidade)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    value={shippingInbound}
                    onChange={(e) => setShippingInbound(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-[#d4af37] focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Caixa & Embalagem
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    value={packaging}
                    onChange={(e) => setPackaging(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-[#d4af37] focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Anúncios Estimados por Venda (CAC)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    value={adSpendPerSale}
                    onChange={(e) => setAdSpendPerSale(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-[#d4af37] focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Taxa Stripe (1.4% + 0.25 €)
                </label>
                <div className="bg-zinc-950/60 border border-white/5 rounded-xl px-3 py-2 text-zinc-400 font-mono text-sm flex items-center justify-between">
                  <span>Calculado auto:</span>
                  <strong className="text-white">{stripeFee.toFixed(2)} €</strong>
                </div>
              </div>
            </div>

            {/* Results breakdown card */}
            <div className="mt-6 p-5 rounded-xl bg-zinc-950 border border-white/10 space-y-3">
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span>Landed Cost (Custo Posto em Armazém):</span>
                <span className="font-mono text-white font-semibold">{landedCost.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span>Lucro Bruto (Antes de Anúncios e Stripe):</span>
                <span className="font-mono text-white font-semibold">{grossProfit.toFixed(2)} € ({grossMarginPercent.toFixed(1)}%)</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center text-sm pt-1">
                <span className="font-semibold text-white">Lucro Líquido no Seu Bolso (Margem de Contribuição):</span>
                <span className={`font-mono text-lg font-bold ${contributionMargin > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {contributionMargin.toFixed(2)} € ({contributionPercent.toFixed(1)}%)
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 italic">
                {contributionPercent >= 35
                  ? ' Excelente margem. O produto tem margem suficiente para absorver flutuações de anúncios.'
                  : contributionPercent >= 20
                  ? '⚠️ Margem moderada. Tenha atenção ao custo dos anúncios para não entrar em prejuízo.'
                  : '❌ Margem perigosa. Risco elevado de prejuízo se o custo de anúncio subir.'}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Marketing ROAS & CAC Simulator */}
        <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 md:p-7 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-400 text-[20px]">ads_click</span>
              <h4 className="font-['Playfair_Display'] text-[18px] font-bold text-white">
                Simulador de Marketing, CAC & ROAS
              </h4>
            </div>
            <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/30 font-semibold">
              META / TIKTOK ADS
            </span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Orçamento de Anúncios
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="10"
                    value={adBudget}
                    onChange={(e) => setAdBudget(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-blue-500 focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Cliques Gerados para a Loja
                </label>
                <input
                  type="number"
                  step="50"
                  value={adClicks}
                  onChange={(e) => setAdClicks(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Vendas Concluídas
                </label>
                <input
                  type="number"
                  step="1"
                  value={conversions}
                  onChange={(e) => setConversions(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium mb-1 block">
                  Valor Médio do Cesto (Ticket Médio)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    value={averageOrderValue}
                    onChange={(e) => setAverageOrderValue(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-blue-500 focus:outline-none pl-7"
                  />
                  <span className="absolute left-2.5 top-2 text-zinc-500 text-sm">€</span>
                </div>
              </div>
            </div>

            {/* Marketing metrics breakdown */}
            <div className="mt-6 p-5 rounded-xl bg-zinc-950 border border-white/10 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-zinc-900/60 rounded-lg border border-white/5">
                  <span className="text-zinc-400 block mb-1">Custo por Clique (CPC):</span>
                  <span className="font-mono text-white font-bold text-sm">{cpc.toFixed(2)} €</span>
                </div>
                <div className="p-3 bg-zinc-900/60 rounded-lg border border-white/5">
                  <span className="text-zinc-400 block mb-1">Taxa de Conversão:</span>
                  <span className="font-mono text-white font-bold text-sm">{conversionRate.toFixed(2)}%</span>
                </div>
                <div className="p-3 bg-zinc-900/60 rounded-lg border border-white/5">
                  <span className="text-zinc-400 block mb-1">Custo por Aquisição (CAC):</span>
                  <span className="font-mono text-emerald-400 font-bold text-sm">{cac.toFixed(2)} €</span>
                </div>
                <div className="p-3 bg-zinc-900/60 rounded-lg border border-white/5">
                  <span className="text-zinc-400 block mb-1">Faturação Total:</span>
                  <span className="font-mono text-[#d4af37] font-bold text-sm">{totalRevenue.toFixed(2)} €</span>
                </div>
              </div>

              <div className="h-px bg-white/10" />
              <div className="flex justify-between items-center text-sm pt-1">
                <span className="font-semibold text-white">Retorno sobre Anúncios (ROAS):</span>
                <span className={`font-mono text-lg font-bold ${roas >= 3 ? 'text-emerald-400' : roas >= 2 ? 'text-amber-400' : 'text-red-400'}`}>
                  {roas.toFixed(2)}x ({((roas - 1) * 100).toFixed(0)}% ROI Bruto)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
