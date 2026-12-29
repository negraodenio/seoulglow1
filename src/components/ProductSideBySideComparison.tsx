import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { KBeautyProductParallelRecord } from '../data/kbeautyEquivalentsSeed';
import { resolveLpProductImage, resolveLpFallbackImage } from '../data/lpVisualAssets';
import { useLanguage } from '../context/LanguageContext';

export interface ProductSideBySideProps {
  userUploadedPhoto: string;
  userProductName?: string;
  parallelRecord: KBeautyProductParallelRecord;
  suggestedProduct: Product;
  onAddToCart: (product: Product) => void;
  onInspectProduct?: (product: Product) => void;
  onClearUploadedPhoto?: () => void;
  onExportPdf?: () => void;
  isExportingPdf?: boolean;
  onShareResult?: () => void;
}

export const ProductSideBySideComparison: React.FC<ProductSideBySideProps> = ({
  userUploadedPhoto,
  userProductName,
  parallelRecord,
  suggestedProduct,
  onAddToCart,
  onInspectProduct,
  onClearUploadedPhoto,
  onExportPdf,
  isExportingPdf = false,
  onShareResult,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';
  const [activeMode, setActiveMode] = useState<'replace' | 'combine'>('replace');
  const [viewMode, setViewMode] = useState<'dual' | 'slider'>('dual');
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [animationCycle, setAnimationCycle] = useState(0);

  const splitContainerRef = useRef<HTMLDivElement>(null);

  // Trigger smooth animation refresh whenever the compared product or photo updates
  useEffect(() => {
    setAnimationCycle((prev) => prev + 1);
  }, [suggestedProduct.id, parallelRecord.slug, userUploadedPhoto]);

  const studioImg = resolveLpProductImage(suggestedProduct);

  const displayUserTitle =
    userProductName ||
    (parallelRecord.sourceBrand && parallelRecord.sourceProductName
      ? `${parallelRecord.sourceBrand} — ${parallelRecord.sourceProductName}`
      : isPt
      ? 'O Seu Produto Atual'
      : 'Your Current Product');

  // Handle pointer tracking for the interactive split slider
  const handleSliderMove = (clientX: number) => {
    if (!splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(8, Math.min(92, (x / rect.width) * 100));
    setSplitPercent(percent);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDraggingSplit(true);
    handleSliderMove(e.clientX);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingSplit) return;
    handleSliderMove(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDraggingSplit(false);
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      key={`comp-root-${animationCycle}`}
      className="bg-[#12100E] border border-[#d4af37]/40 rounded-2xl p-4 sm:p-6 space-y-5 text-xs shadow-xl transition-all duration-300"
    >
      {/* Editorial Header with View Transition Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4af37] font-bold bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
              {isPt ? 'COMPARAÇÃO VISUAL · TRANSIÇÃO COREANA' : 'SIDE-BY-SIDE VISUAL COMPARISON'}
            </span>
            <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline-block">
              {isPt ? 'Transição Suave' : 'Smooth Transition'}
            </span>
          </div>
          <h4 className="font-['Playfair_Display'] text-lg sm:text-xl font-bold text-white mt-1">
            {isPt
              ? 'O Seu Produto vs. Equivalente Coreano K-Beauty'
              : 'Your Current Product vs. Suggested K-Beauty Parallel'}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* View Mode Toggle: Dual Grid vs Interactive Split Slider */}
          <div className="flex items-center p-0.5 bg-zinc-950 border border-white/10 rounded-xl text-[11px] font-mono shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('dual')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'dual'
                  ? 'bg-[#d4af37] text-black font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title={isPt ? 'Ver produtos lado a lado' : 'View products side by side'}
            >
              <span className="material-symbols-outlined text-[15px]">view_column</span>
              <span>{isPt ? 'Lado a Lado' : 'Side-by-Side'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('slider')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'slider'
                  ? 'bg-[#d4af37] text-black font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
              title={isPt ? 'Comparar com barra de transição interativa' : 'Interactive comparison slider'}
            >
              <span className="material-symbols-outlined text-[15px]">compare</span>
              <span>{isPt ? 'Split Interativo' : 'Split Slider'}</span>
            </button>
          </div>

          {onClearUploadedPhoto && (
            <button
              type="button"
              onClick={onClearUploadedPhoto}
              className="text-[11px] font-mono text-zinc-400 hover:text-white underline cursor-pointer ml-1"
            >
              {isPt ? 'Mudar fotografia' : 'Change photo'}
            </button>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: SIDE-BY-SIDE DUAL-CARD GRID (with Staggered Fade-Slide Transitions & Glowing Bridge) */}
      {viewMode === 'dual' ? (
        <div className="relative">
          {/* Desktop Central Animated Transition Bridge Badge */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex-col items-center pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-[#161410] border-2 border-[#d4af37] shadow-[0_0_24px_rgba(212,175,55,0.45)] flex items-center justify-center text-[#d4af37] animate-gold-glow">
              <span className="material-symbols-outlined text-[22px]">east</span>
            </div>
            <span className="mt-1.5 text-[9px] font-mono font-bold tracking-widest text-[#d4af37] uppercase bg-black/95 px-2.5 py-0.5 rounded-full border border-[#d4af37]/40 whitespace-nowrap shadow-md">
              {isPt ? 'Evolução' : 'Evolution'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8 items-stretch">
            {/* LEFT COLUMN: User's Uploaded Product (Smooth Slide from Left) */}
            <div className="bg-zinc-950/90 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 relative overflow-hidden animate-fade-slide-left shadow-lg group">
              {/* Shimmer light sweep on card load */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

              <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400 pb-2 border-b border-white/5">
                <span className="flex items-center gap-1.5 font-bold text-zinc-300">
                  <span className="w-2 h-2 rounded-full bg-zinc-500" />
                  {isPt ? 'FOTOGRAFIA CARREGADA' : 'YOUR UPLOAD'}
                </span>
                <span className="text-zinc-500">{isPt ? 'Embalagem Atual' : 'Current Bottle'}</span>
              </div>

              {/* User Photo Frame */}
              <div className="relative aspect-[4/3] sm:aspect-square w-full rounded-xl overflow-hidden bg-black/60 border border-white/10 flex items-center justify-center">
                <img
                  src={userUploadedPhoto}
                  alt={displayUserTitle}
                  className="w-full h-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-102"
                />
                <span className="absolute bottom-2 left-2 bg-black/85 backdrop-blur-xs text-[10px] font-mono text-zinc-300 px-2 py-0.5 rounded border border-white/10">
                  {isPt ? 'Rótulo Analisado' : 'Scanned Label'}
                </span>
              </div>

              {/* Product Profile */}
              <div className="space-y-1.5 pt-1">
                <p className="font-mono text-[10.5px] uppercase text-[#d4af37]">
                  {isPt ? parallelRecord.stepLabelPt : parallelRecord.stepLabelEn}
                </p>
                <h5 className="font-['Playfair_Display'] text-base font-bold text-white line-clamp-2">
                  {displayUserTitle}
                </h5>
                <p className="text-[11.5px] text-zinc-300 leading-relaxed">
                  {isPt ? parallelRecord.sourceFunctionalProfilePt : parallelRecord.sourceFunctionalProfileEn}
                </p>
                <p className="text-[10.5px] text-zinc-400 pt-1">
                  <strong className="text-zinc-300 font-medium">
                    {isPt ? 'Ativos identificados: ' : 'Active profile: '}
                  </strong>
                  {parallelRecord.keyActivesSummaryPt}
                </p>
              </div>
            </div>

            {/* Mobile Visual Transition Arrow Connector */}
            <div className="md:hidden flex items-center justify-center gap-2 py-1 text-[#d4af37] font-mono text-[10.5px] uppercase font-bold animate-pulse">
              <span>{isPt ? 'Fórmula Atual' : 'Current Formula'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
              <span>{isPt ? 'Evolução Coreana' : 'K-Beauty Evolution'}</span>
            </div>

            {/* RIGHT COLUMN: Suggested K-Beauty Parallel (Smooth Slide from Right + Stagger) */}
            <div className="bg-zinc-950/90 border-2 border-[#d4af37]/60 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 relative overflow-hidden shadow-xl animate-fade-slide-right group">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[#d4af37] pb-2 border-b border-[#d4af37]/20">
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse" />
                  {isPt ? 'EQUIVALENTE K-BEAUTY' : 'K-BEAUTY PARALLEL'}
                </span>
                <span className="text-emerald-400 font-bold">{isPt ? '100% CPNP UE' : 'EU CPNP Ready'}</span>
              </div>

              {/* Product Studio Photo Frame */}
              <div
                onClick={() => onInspectProduct?.(suggestedProduct)}
                className="relative aspect-[4/3] sm:aspect-square w-full rounded-xl overflow-hidden bg-black/60 border border-[#d4af37]/25 flex items-center justify-center cursor-pointer group/img"
              >
                <img
                  src={studioImg}
                  alt={suggestedProduct.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget;
                    const fallback = resolveLpFallbackImage(suggestedProduct.category);
                    if (target.src !== fallback) target.src = fallback;
                  }}
                  className="w-full h-full object-cover group-hover/img:scale-104 transition-transform duration-700"
                />
                <span className="absolute top-2 right-2 bg-black/85 backdrop-blur-xs font-mono tabular-nums text-xs font-bold text-[#d4af37] px-2.5 py-1 rounded border border-[#d4af37]/40 shadow-md">
                  {formatPrice(suggestedProduct.price)}
                </span>
                <span className="absolute bottom-2 left-2 bg-[#d4af37]/90 text-black text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                  {suggestedProduct.brand}
                </span>
                <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                  {isPt ? 'Glass Skin' : 'Glass Skin'}
                </span>
              </div>

              {/* Product Description */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10.5px] uppercase text-[#d4af37]">
                    {suggestedProduct.category} · {suggestedProduct.volume}
                  </p>
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    ★ {(suggestedProduct.rating ?? 0).toFixed(1)}
                  </span>
                </div>
                <h5
                  onClick={() => onInspectProduct?.(suggestedProduct)}
                  className="font-['Playfair_Display'] text-base font-bold text-white hover:text-[#d4af37] transition-colors cursor-pointer"
                >
                  {suggestedProduct.name}
                </h5>
                <p className="text-[11.5px] text-zinc-300 leading-relaxed line-clamp-2">
                  {suggestedProduct.description}
                </p>
                <p className="text-[10.5px] text-zinc-400 pt-1">
                  <strong className="text-[#d4af37] font-medium">
                    {isPt ? 'Ingredientes-chave coreanos: ' : 'Key K-Beauty actives: '}
                  </strong>
                  {suggestedProduct.keyIngredients.slice(0, 3).join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW MODE 2: INTERACTIVE SPLIT COMPARATOR (Drag to Reveal Transformation) */
        <div className="space-y-3 animate-fade-slide-up">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="flex items-center gap-1.5 font-mono text-[10.5px]">
              <span className="material-symbols-outlined text-[16px] text-[#d4af37]">touch_app</span>
              <span>
                {isPt
                  ? 'Arraste a linha dourada para revelar a transição de sensorial e textura'
                  : 'Drag the golden line to reveal the sensory and texture transformation'}
              </span>
            </span>

            {/* Quick Preset Positions */}
            <div className="flex items-center gap-1 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => setSplitPercent(25)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  splitPercent === 25 ? 'bg-[#d4af37] text-black font-bold' : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                25%
              </button>
              <button
                type="button"
                onClick={() => setSplitPercent(50)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  splitPercent === 50 ? 'bg-[#d4af37] text-black font-bold' : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                50%
              </button>
              <button
                type="button"
                onClick={() => setSplitPercent(75)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  splitPercent === 75 ? 'bg-[#d4af37] text-black font-bold' : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                75%
              </button>
            </div>
          </div>

          <div
            ref={splitContainerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative aspect-[16/10] sm:aspect-[2/1] w-full rounded-2xl overflow-hidden bg-black select-none border-2 border-[#d4af37]/50 shadow-2xl cursor-ew-resize group"
          >
            {/* BASE LAYER: Suggested K-Beauty Parallel (Right) */}
            <div className="absolute inset-0 w-full h-full">
              <img
                src={studioImg}
                alt={suggestedProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              {/* Right Side Overlay Info */}
              <div className="absolute bottom-3 right-3 text-right max-w-xs space-y-0.5 pointer-events-none">
                <span className="inline-block bg-[#d4af37] text-black font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  {isPt ? 'Equivalente K-Beauty' : 'K-Beauty Parallel'}
                </span>
                <h5 className="font-['Playfair_Display'] text-sm sm:text-base font-bold text-white drop-shadow-md">
                  {suggestedProduct.name}
                </h5>
                <p className="text-[10px] font-mono text-emerald-400 font-semibold">
                  {formatPrice(suggestedProduct.price)} · Glass Skin · Centella & Ceramidas
                </p>
              </div>
            </div>

            {/* OVERLAY LAYER: User's Uploaded Bottle (Left, Clipped via splitPercent) */}
            <div
              className="absolute inset-0 w-full h-full overflow-hidden"
              style={{
                clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
                WebkitClipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
              }}
            >
              <div className="w-full h-full bg-zinc-950 flex items-center justify-center relative">
                <img
                  src={userUploadedPhoto}
                  alt={displayUserTitle}
                  className="w-full h-full object-contain p-4"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                {/* Left Side Overlay Info */}
                <div className="absolute bottom-3 left-3 text-left max-w-xs space-y-0.5 pointer-events-none">
                  <span className="inline-block bg-zinc-700 text-white font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    {isPt ? 'O Seu Produto Atual' : 'Your Current Bottle'}
                  </span>
                  <h5 className="font-['Playfair_Display'] text-sm sm:text-base font-bold text-white drop-shadow-md line-clamp-1">
                    {displayUserTitle}
                  </h5>
                  <p className="text-[10px] font-mono text-zinc-300">
                    {isPt ? 'Fórmula Tradicional · Textura Oclusiva' : 'Classic Formula · Heavy Texture'}
                  </p>
                </div>
              </div>
            </div>

            {/* SPLIT DIVIDER & GLOWING DRAG HANDLE */}
            <div
              className="absolute top-0 bottom-0 z-30 pointer-events-none"
              style={{ left: `${splitPercent}%` }}
            >
              {/* Vertical Golden Beam */}
              <div className="w-0.75 h-full bg-[#d4af37] shadow-[0_0_16px_rgba(212,175,55,0.9)] -translate-x-1/2" />

              {/* Center Handle Button */}
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#12100E] border-2 border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.7)] flex items-center justify-center text-[#d4af37] group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">
                  compare_arrows
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* D3-Style Comparative Metric Indicators & SVG Radar Chart */}
      <div className="p-4 bg-black/75 border border-white/10 rounded-xl space-y-4 animate-fade-slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono text-[#d4af37]">
          <span className="font-bold uppercase tracking-wider">
            {isPt ? 'DIAGNÓSTICO COMPARATIVO DE ATRIBUTOS (D3 RADAR)' : 'COMPARATIVE ATTRIBUTE RADAR (D3 / SVG)'}
          </span>
          <span className="text-zinc-400 text-[10px]">
            {isPt ? 'Sensorial coreano de rápida absorção vs. oclusão clássica' : 'Fast-absorbing Korean sensorial vs. classic occlusion'}
          </span>
        </div>

        {/* Dual Visualization: SVG Radar Chart + Metric Progress Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* D3-Style SVG Radar Canvas (5-axis comparative polygon) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-2 bg-zinc-950/90 rounded-xl border border-white/5">
            <svg viewBox="0 0 240 220" className="w-full max-w-[210px] h-auto overflow-visible">
              <defs>
                <radialGradient id="kbeautyRadarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#d4af37" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#d4af37" stopOpacity="0.05" />
                </radialGradient>
              </defs>

              {/* Background Concentric Radar Polygons (20%, 40%, 60%, 80%, 100%) */}
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, i) => {
                const r = 70 * level;
                const points = [0, 72, 144, 216, 288].map((deg) => {
                  const rad = ((deg - 90) * Math.PI) / 180;
                  return `${120 + r * Math.cos(rad)},${110 + r * Math.sin(rad)}`;
                }).join(' ');
                return (
                  <polygon
                    key={i}
                    points={points}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity={level === 1.0 ? '0.18' : '0.07'}
                    strokeWidth={level === 1.0 ? '1' : '0.5'}
                  />
                );
              })}

              {/* Axis Spoke Lines */}
              {[0, 72, 144, 216, 288].map((deg, i) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1="120"
                    y1="110"
                    x2={120 + 72 * Math.cos(rad)}
                    y2={110 + 72 * Math.sin(rad)}
                    stroke="#ffffff"
                    strokeOpacity="0.12"
                    strokeWidth="0.8"
                  />
                );
              })}

              {/* User Current Product Polygon (Grey/Muted Zinc) */}
              <polygon
                points="120,68 158,95 142,148 98,148 82,95"
                fill="#71717a"
                fillOpacity="0.22"
                stroke="#a1a1aa"
                strokeWidth="1.4"
                strokeDasharray="2,2"
              />

              {/* K-Beauty Parallel Polygon (Golden Glow) */}
              <polygon
                points="120,44 179,88 156,166 84,166 61,88"
                fill="url(#kbeautyRadarGlow)"
                stroke="#d4af37"
                strokeWidth="2"
              />

              {/* Radar Dots for K-Beauty */}
              {[
                [120, 44],
                [179, 88],
                [156, 166],
                [84, 166],
                [61, 88],
              ].map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  fill="#d4af37"
                  stroke="#12100E"
                  strokeWidth="1.2"
                />
              ))}

              {/* Radar Axis Labels */}
              <text x="120" y="30" textAnchor="middle" fill="#d4af37" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                {isPt ? 'Absorção' : 'Absorption'}
              </text>
              <text x="194" y="92" textAnchor="start" fill="#4ade80" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                {isPt ? 'Calmante' : 'Soothe'}
              </text>
              <text x="160" y="180" textAnchor="start" fill="#d4af37" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                {isPt ? 'Barreira' : 'Barrier'}
              </text>
              <text x="80" y="180" textAnchor="end" fill="#d4af37" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                Glass Skin
              </text>
              <text x="46" y="92" textAnchor="end" fill="#38bdf8" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                {isPt ? 'Biofermentos' : 'Bioferments'}
              </text>
            </svg>

            {/* Radar Legend */}
            <div className="flex items-center justify-center gap-4 pt-1 font-mono text-[9.5px]">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="w-2 h-2 rounded-xs bg-zinc-500 border border-zinc-400 inline-block" />
                {isPt ? 'Fórmula Atual' : 'Current Bottle'}
              </span>
              <span className="flex items-center gap-1.5 text-[#d4af37] font-bold">
                <span className="w-2 h-2 rounded-xs bg-[#d4af37] inline-block shadow-xs" />
                {isPt ? 'Equivalente K-Beauty' : 'K-Beauty Parallel'}
              </span>
            </div>
          </div>

          {/* Metric Comparative Bars */}
          <div className="lg:col-span-7 space-y-2.5">
            {/* Metric 1 */}
            <div className="space-y-1 bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between text-[10.5px]">
                <span className="text-zinc-400">{isPt ? 'Sensação de Peso na Pele' : 'Skin Texture Weight'}</span>
                <span className="font-mono font-bold text-emerald-400">
                  {isPt ? 'Respirável · Sem Oleosidade' : 'Fluid & Breathable'}
                </span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full w-[90%]" />
              </div>
              <span className="text-[9.5px] text-zinc-400 block">
                {isPt ? 'Substitui a sensação pesada por acabamento fresco' : 'Replaces heavy occlusion with fresh breathable hydration'}
              </span>
            </div>

            {/* Metric 2 */}
            <div className="space-y-1 bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between text-[10.5px]">
                <span className="text-zinc-400">{isPt ? 'Fortalecimento da Barreira' : 'Barrier Balance'}</span>
                <span className="font-mono font-bold text-emerald-400">
                  {isPt ? 'Ótimo · Centella & Ceramidas' : 'Optimal · Centella & Ceramides'}
                </span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full w-[95%]" />
              </div>
              <span className="text-[9.5px] text-zinc-400 block">
                {isPt ? 'Acalma vermelhidão aparente sem obstruir poros' : 'Soothes apparent redness without clogging pores'}
              </span>
            </div>

            {/* Metric 3 */}
            <div className="space-y-1 bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <div className="flex justify-between text-[10.5px]">
                <span className="text-zinc-400">{isPt ? 'Acabamento & Luminosidade' : 'Glow Finish'}</span>
                <span className="font-mono font-bold text-[#d4af37]">Glass Skin Coreana</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#d4af37] h-full rounded-full w-[92%]" />
              </div>
              <span className="text-[9.5px] text-zinc-400 block">
                {isPt ? 'Viço translúcido natural adaptado ao clima de Portugal' : 'Natural translucent dewiness suited to Portuguese climate'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparative Synthesis & Usage Guide */}
      <div className="bg-zinc-950 p-4 rounded-xl border border-white/10 space-y-3 animate-fade-slide-up">
        <div className="space-y-1">
          <p className="text-xs text-[#F5F1EA] leading-relaxed">
            <strong className="text-[#d4af37] font-semibold">
              {isPt ? 'Afinidade funcional: ' : 'Functional affinity: '}
            </strong>
            {parallelRecord.functionalAffinityPt}
          </p>
          <p className="text-xs text-[#D6CFC4] leading-relaxed">
            <strong className="text-zinc-300 font-semibold">
              {isPt ? 'Evolução sensorial coreana: ' : 'Sensory evolution: '}
            </strong>
            {parallelRecord.sensoryEvolutionPt}
          </p>
        </div>

        {/* Replace vs Combine Segmented Control */}
        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#0C0B0A] border border-white/10 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setActiveMode('replace')}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                activeMode === 'replace'
                  ? 'bg-[#d4af37] text-black font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isPt ? 'Quando o teu frasco terminar' : 'When your bottle runs out'}
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('combine')}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                activeMode === 'combine'
                  ? 'bg-[#d4af37] text-black font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isPt ? 'Como combinar já hoje' : 'How to layer today'}
            </button>
          </div>

          {/* Smooth animated text container for active mode */}
          <div key={activeMode} className="animate-fade-slide-up">
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#0C0B0A]/80 p-3 rounded-lg border border-white/5">
              {activeMode === 'replace'
                ? parallelRecord.replaceWhenFinishedGuidePt
                : parallelRecord.combineTodayGuidePt}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onAddToCart(suggestedProduct)}
            className="flex-1 sm:flex-none px-5 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[17px]">shopping_bag</span>
            <span>
              {isPt
                ? `Adicionar ${suggestedProduct.name} ao Cesto`
                : `Add ${suggestedProduct.name} to Cart`}
            </span>
          </button>

          {onInspectProduct && (
            <button
              type="button"
              onClick={() => onInspectProduct(suggestedProduct)}
              className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {isPt ? 'Ver Lista INCI & Fórmula' : 'View INCI & Details'}
            </button>
          )}

          {onExportPdf && (
            <button
              type="button"
              onClick={onExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-850 text-[#d4af37] border border-[#d4af37]/35 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-98"
              title={isPt ? 'Exportar comparação e rotina em formato PDF' : 'Export comparison report as PDF'}
            >
              <span className="material-symbols-outlined text-[17px]">
                {isExportingPdf ? 'hourglass_top' : 'picture_as_pdf'}
              </span>
              <span>
                {isExportingPdf
                  ? isPt
                    ? 'A gerar PDF...'
                    : 'Generating PDF...'
                  : isPt
                  ? 'Exportar Relatório PDF'
                  : 'Export PDF Report'}
              </span>
            </button>
          )}

          {onShareResult && (
            <button
              type="button"
              onClick={onShareResult}
              className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-850 text-[#d4af37] border border-[#d4af37]/35 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-98 shadow-xs"
              title={isPt ? 'Partilhar comparação nas redes sociais ou copiar ligação' : 'Share comparison report or copy link'}
            >
              <span className="material-symbols-outlined text-[17px]">share</span>
              <span>{isPt ? 'Partilhar Resultado' : 'Share Result'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
