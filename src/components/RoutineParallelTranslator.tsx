import React, { useState, useRef } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  KBeautyProductParallelRecord,
  QUICK_SAMPLE_PRODUCTS_PT,
} from '../data/kbeautyEquivalentsSeed';
import {
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';

interface RoutineHarmonyAlert {
  severity: 'critical_medical' | 'active_conflict' | 'missing_essential' | 'tip';
  titlePt: string;
  titleEn: string;
  detailPt: string;
  detailEn: string;
}

interface RoutineScheduleItem {
  order: number;
  stepTitlePt: string;
  currentProductLabel: string;
  kbeautyParallelName: string;
  kbeautyProductId: string;
  notePt: string;
}

interface RoutineParallelApiResult {
  items: KBeautyProductParallelRecord[];
  routineHarmony: {
    hasMultipleProducts: boolean;
    alerts: RoutineHarmonyAlert[];
    morningSteps: RoutineScheduleItem[];
    eveningSteps: RoutineScheduleItem[];
    overallGuidancePt: string;
  };
  cacheEconomy: {
    totalProductsResolved: number;
    resolvedFromDatabaseCount: number;
    newlyCataloguedByLlmCount: number;
    zeroLlmSpend: boolean;
  };
  complianceNoticePt: string;
}

interface UploadedBottlePhoto {
  id: string;
  name: string;
  dataUrl: string;
}

interface RoutineParallelTranslatorProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onAddRoutineBundle?: (products: Product[], title: string) => void;
  onInspectProduct: (product: Product) => void;
  onOpenSkinAnalysis: () => void;
}

/**
 * Compresses large smartphone photos client-side to <= 900px JPEG (0.82)
 * for fast upload and minimal bandwidth, keeping packaging text crisp.
 */
async function compressPackagingImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler ficheiro de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const maxSide = 900;
        let width = img.width;
        let height = img.height;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const RoutineParallelTranslator: React.FC<RoutineParallelTranslatorProps> = ({
  products,
  onAddToCart,
  onAddRoutineBundle,
  onInspectProduct,
  onOpenSkinAnalysis,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  const [routineText, setRoutineText] = useState<string>('');
  const [photos, setPhotos] = useState<UploadedBottlePhoto[]>([]);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<RoutineParallelApiResult | null>(null);
  const [usageModeBySlug, setUsageModeBySlug] = useState<Record<string, 'replace' | 'combine'>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAppendQuickSample = (sampleQuery: string) => {
    setErrorMessage(null);
    setRoutineText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return sampleQuery;
      if (trimmed.toLowerCase().includes(sampleQuery.toLowerCase())) return trimmed;
      return `${trimmed}\n${sampleQuery}`;
    });
  };

  const handleLoadCompleteSampleRoutine = () => {
    setErrorMessage(null);
    setRoutineText(
      'Manhã: CeraVe Gel Limpeza Espumoso, Vichy Minéral 89, ISDIN Fotoprotector Fusion Water SPF 50\nNoite: The Ordinary Retinol, La Roche-Posay Cicaplast Baume B5+'
    );
  };

  const handlePhotoFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setErrorMessage(null);
    const remainingSlots = Math.max(0, 4 - photos.length);
    if (remainingSlots === 0) {
      setErrorMessage(
        isPt
          ? 'Podes anexar até 4 fotografias por análise.'
          : 'You can attach up to 4 photos per analysis.'
      );
      e.target.value = '';
      return;
    }

    const selected = Array.from<File>(fileList).slice(0, remainingSlots);
    setIsCompressingPhoto(true);
    try {
      const compressedItems: UploadedBottlePhoto[] = [];
      for (const file of selected) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compressPackagingImage(file);
        compressedItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl,
        });
      }
      setPhotos((prev) => [...prev, ...compressedItems].slice(0, 4));
    } catch {
      setErrorMessage(
        isPt
          ? 'Não foi possível preparar uma das fotografias. Tenta em formato JPEG ou PNG.'
          : 'Could not process one of the selected photos.'
      );
    } finally {
      setIsCompressingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAll = () => {
    setRoutineText('');
    setPhotos([]);
    setResult(null);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (routineText.trim().length < 3 && photos.length === 0) {
      setErrorMessage(
        isPt
          ? 'Escreve o creme ou a rotina que usas atualmente, ou adiciona uma fotografia dos teus produtos.'
          : 'Enter the cream or routine you currently use, or attach a photo of your products.'
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/routine/kbeauty-parallel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routineText: routineText.trim(),
          photos: photos.map((p) => p.dataUrl),
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.message ||
            (isPt
              ? 'Não conseguimos identificar os produtos indicados.'
              : 'Could not identify the requested products.')
        );
      }

      setResult(data as RoutineParallelApiResult);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (isPt
            ? 'Ocorreu um erro temporário ao analisar a rotina.'
            : 'Temporary error while analyzing your routine.')
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const findStoreProduct = (productId?: string): Product | undefined => {
    if (!productId || productId === 'none') return undefined;
    return products.find((p) => p.id === productId);
  };

  const matchedStoreProducts: Product[] = React.useMemo(() => {
    if (!result) return [];
    const unique = new Map<string, Product>();
    for (const item of result.items) {
      if (item.isPrescriptionMedication || item.seoulGlowProductId === 'none') continue;
      const found = findStoreProduct(item.seoulGlowProductId);
      if (found) unique.set(found.id, found);
    }
    return Array.from(unique.values());
  }, [result, products]);

  const handleAddAllParallels = () => {
    if (matchedStoreProducts.length === 0) return;
    if (onAddRoutineBundle) {
      onAddRoutineBundle(
        matchedStoreProducts,
        isPt ? 'Paralelo K-Beauty Personalizado' : 'Custom K-Beauty Parallel'
      );
    } else {
      matchedStoreProducts.forEach((p) => onAddToCart(p));
    }
  };

  return (
    <section
      id="tradutor-rotina"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 lg:py-24 border-t border-[#EAE3D5]/10 scroll-mt-24"
    >
      {/* Editorial Section Header */}
      <div className="max-w-3xl mb-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-7 h-px bg-[#C9A96E]" aria-hidden="true" />
          <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.2em] text-[#C9A96E]">
            {isPt
              ? 'DO TEU NÉCESSAIRE PARA SEUL · TRADUTOR DE ROTINA'
              : 'FROM YOUR VANITY TO SEOUL · ROUTINE TRANSLATOR'}
          </span>
        </div>

        <h2 className="font-['Playfair_Display'] text-[28px] sm:text-[36px] font-medium text-[#F5F1EA] leading-[1.14] tracking-[-0.015em] [text-wrap:balance] mb-4">
          {isPt
            ? 'Qual é o Equivalente K-Beauty para o Creme ou Rotina que Já Usas?'
            : 'Find the Functional K-Beauty Parallel for Your Current Skincare'}
        </h2>

        <p className="text-[15px] text-[#A8A196] leading-[1.68] max-w-[66ch]">
          {isPt
            ? 'Escreve os produtos que tens na bancada ou carrega fotografias das embalagens. Mapeamos o paralelo funcional e sensorial na curadoria Seoul Glow — mostrando como substituir quando o teu frasco terminar ou como combinar já hoje sem chocar ativos.'
            : 'Type the products on your shelf or upload packaging photos. We map each item to its functional and sensory K-Beauty parallel, showing how to replace it later or layer it safely today.'}
        </p>
      </div>

      {/* Main Architectural Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN (5 Cols): Routine Text + Multi-Photo Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm p-6 sm:p-8 space-y-6"
        >
          {/* Step 1: Text / Routine Input */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="routine-translator-input"
                className="text-sm font-medium text-[#F5F1EA]"
              >
                {isPt
                  ? '01. Escreve o teu creme atual ou rotina completa'
                  : '01. Enter your current cream or full routine'}
              </label>
              <button
                type="button"
                onClick={handleLoadCompleteSampleRoutine}
                className="text-xs text-[#C9A96E] hover:text-[#EAE3D5] underline underline-offset-4 cursor-pointer shrink-0"
              >
                {isPt ? 'Preencher exemplo de rotina' : 'Try sample routine'}
              </button>
            </div>

            <textarea
              id="routine-translator-input"
              rows={4}
              value={routineText}
              onChange={(e) => setRoutineText(e.target.value)}
              placeholder={
                isPt
                  ? 'Ex.: La Roche-Posay Cicaplast Baume B5+, CeraVe Loção Hidratante, Vichy Minéral 89, ISDIN Fusion Water...'
                  : 'e.g., La Roche-Posay Cicaplast Baume B5+, CeraVe Moisturizing Lotion, Vichy Minéral 89...'
              }
              className="w-full bg-[#0C0B0A] border border-[#EAE3D5]/14 rounded-sm px-4 py-3 text-sm text-[#F5F1EA] placeholder-[#6E675E] focus:outline-none focus:border-[#C9A96E] transition-colors leading-relaxed resize-y"
            />

            {/* Clean Quick-Add Inline Suggestions (Functional Buttons) */}
            <div className="mt-3">
              <span className="block text-[11px] text-[#8E867B] mb-2">
                {isPt ? 'Mais procurados em Portugal (clica para adicionar):' : 'Popular products:'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SAMPLE_PRODUCTS_PT.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => handleAppendQuickSample(sample.query)}
                    className="px-2.5 py-1 text-xs bg-[#1A1714] hover:bg-[#24201C] text-[#D6CFC4] hover:text-[#C9A96E] border border-[#EAE3D5]/10 rounded-sm transition-colors cursor-pointer"
                  >
                    + {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Hairline Divider */}
          <div className="border-t border-[#EAE3D5]/10 pt-5">
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <span className="text-sm font-medium text-[#F5F1EA]">
                {isPt
                  ? '02. Ou adiciona fotografias dos produtos (opcional, até 4)'
                  : '02. Or attach product packaging photos (optional, up to 4)'}
              </span>
              <span className="text-xs font-['JetBrains_Mono'] tabular-nums text-[#8E867B]">
                {photos.length}/4
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handlePhotoFilesSelected}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photos.length >= 4 || isCompressingPhoto}
              className="w-full py-4 px-4 bg-[#0C0B0A] hover:bg-[#171412] disabled:opacity-50 border border-dashed border-[#EAE3D5]/22 hover:border-[#C9A96E]/60 rounded-sm flex items-center justify-center gap-3 text-xs text-[#D6CFC4] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px] text-[#C9A96E]">
                photo_camera
              </span>
              <span>
                {isCompressingPhoto
                  ? isPt
                    ? 'A otimizar imagem...'
                    : 'Optimizing photo...'
                  : isPt
                  ? 'Fotografar ou carregar rótulos dos cremes / bancada'
                  : 'Upload or photograph product labels'}
              </span>
            </button>

            {photos.length > 0 && (
              <div className="grid grid-cols-4 gap-2.5 mt-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative aspect-square bg-[#0C0B0A] border border-[#EAE3D5]/15 rounded-sm overflow-hidden group"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      className="absolute top-1 right-1 w-6 h-6 bg-[#0C0B0A]/90 text-[#F5F1EA] hover:text-[#C9A96E] border border-[#EAE3D5]/20 rounded-sm text-xs flex items-center justify-center cursor-pointer"
                      aria-label={isPt ? 'Remover fotografia' : 'Remove photo'}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-[#8E867B] leading-relaxed mt-2.5">
              {isPt
                ? 'Privacidade RGPD: as fotografias de embalagens são lidas apenas em memória para identificar o nome comercial e descartadas após o processamento.'
                : 'GDPR Privacy: packaging photos are processed solely in memory to read product labels and immediately discarded.'}
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-[#241614] border border-[#E07A5F]/40 rounded-sm text-xs text-[#F2CEC4] leading-relaxed">
              {errorMessage}
            </div>
          )}

          {/* Primary Submit CTA + Reset */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isAnalyzing || isCompressingPhoto}
              className="flex-1 bg-[#C9A96E] hover:bg-[#D8BA82] disabled:opacity-60 text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] py-4 px-5 rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>
                {isAnalyzing
                  ? isPt
                    ? 'A mapear equivalências...'
                    : 'Mapping K-Beauty parallels...'
                  : isPt
                  ? 'Descobrir Equivalente K-Beauty'
                  : 'Find K-Beauty Parallel'}
              </span>
              {!isAnalyzing && (
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              )}
            </button>

            {(routineText || photos.length > 0 || result) && (
              <button
                type="button"
                onClick={handleClearAll}
                className="py-4 px-4 bg-[#1B1815] hover:bg-[#25211D] text-[#B8B0A4] hover:text-[#F5F1EA] border border-[#EAE3D5]/12 text-xs rounded-sm transition-colors cursor-pointer"
              >
                {isPt ? 'Limpar' : 'Reset'}
              </button>
            )}
          </div>
        </form>

        {/* RIGHT COLUMN (7 Cols): Parallel Results & Routine Harmony Blueprint */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="bg-[#13110F] border border-[#EAE3D5]/10 rounded-sm p-8 sm:p-10 space-y-8">
              <div>
                <span className="block text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.16em] text-[#C9A96E] mb-2">
                  {isPt ? 'COMO FUNCIONA A COMPARAÇÃO' : 'HOW THE TRANSLATION WORKS'}
                </span>
                <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#F5F1EA] mb-3">
                  {isPt
                    ? 'Transição Segura, Sem Desperdiçar o que Já Tens em Casa'
                    : 'Thoughtful Transition Without Wasting Your Current Shelf'}
                </h3>
                <p className="text-sm text-[#A8A196] leading-relaxed">
                  {isPt
                    ? 'Não precisas mudar toda a rotina de um dia para o outro. Para cada produto indicado, recebes uma leitura objetiva da família cosmética e dois caminhos práticos:'
                    : 'You never need to replace your entire shelf overnight. Each matched product gives you two clear options:'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#EAE3D5]/10">
                <div>
                  <span className="block font-['JetBrains_Mono'] text-xs text-[#C9A96E] mb-1.5">
                    01. Perfil Funcional
                  </span>
                  <p className="text-xs text-[#B8B0A4] leading-relaxed">
                    {isPt
                      ? 'Identificamos a etapa da rotina, a textura e os ativos cosméticos principais do teu produto atual.'
                      : 'Identifies routine step, texture family, and core cosmetic actives.'}
                  </p>
                </div>
                <div>
                  <span className="block font-['JetBrains_Mono'] text-xs text-[#C9A96E] mb-1.5">
                    02. Substituir ou Combinar
                  </span>
                  <p className="text-xs text-[#B8B0A4] leading-relaxed">
                    {isPt
                      ? 'Mostramos tanto o equivalente coreano direto (para quando o teu acabar) como a forma de o conjugar hoje sem conflito de ativos.'
                      : 'Shows both your direct Korean equivalent and how to layer safely with what you already own.'}
                  </p>
                </div>
                <div>
                  <span className="block font-['JetBrains_Mono'] text-xs text-[#C9A96E] mb-1.5">
                    03. Proteção Médica UE
                  </span>
                  <p className="text-xs text-[#B8B0A4] leading-relaxed">
                    {isPt
                      ? 'Se a tua rotina incluir tratamentos sujeitos a receita médica, o sistema bloqueia substituições e respeita a prescrição.'
                      : 'Automatically detects prescription treatments and never suggests cosmetic replacements for medication.'}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#EAE3D5]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9E968B]">
                <span>
                  {isPt
                    ? 'Ainda não tens uma rotina fixa? Começa pela Análise Facial Visual.'
                    : 'Not using a routine yet? Try our Visual Facial Skin Analysis.'}
                </span>
                <button
                  type="button"
                  onClick={onOpenSkinAnalysis}
                  className="text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 cursor-pointer"
                >
                  {isPt ? 'Abrir Análise Facial com IA →' : 'Open AI Facial Analysis →'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Quiet Summary Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3D5]/12">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8B0A4]">
                  <span className="text-[#F5F1EA] font-medium">
                    {result.items.length}{' '}
                    {result.items.length === 1
                      ? isPt
                        ? 'produto analisado'
                        : 'product analyzed'
                      : isPt
                      ? 'produtos na tua rotina'
                      : 'products in your routine'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {result.cacheEconomy.zeroLlmSpend
                      ? isPt
                        ? 'Correspondência imediata na base verificada Seoul Glow'
                        : 'Instant match from verified Seoul Glow catalog'
                      : isPt
                      ? 'Catalogado e gravado na base de equivalências Seoul Glow'
                      : 'Catalogued and saved in Seoul Glow knowledge base'}
                  </span>
                </div>

                {matchedStoreProducts.length > 1 && (
                  <button
                    type="button"
                    onClick={handleAddAllParallels}
                    className="px-4 py-2 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.06em] rounded-sm transition-colors cursor-pointer shrink-0"
                  >
                    {isPt
                      ? `Adicionar ${matchedStoreProducts.length} Equivalentes ao Cesto`
                      : `Add ${matchedStoreProducts.length} Parallels to Bag`}
                  </button>
                )}
              </div>

              {/* Active Conflict & Routine Harmony Alerts */}
              {result.routineHarmony.alerts.length > 0 && (
                <div className="space-y-3">
                  {result.routineHarmony.alerts.map((alert, idx) => {
                    const isCritical =
                      alert.severity === 'critical_medical' || alert.severity === 'active_conflict';
                    return (
                      <div
                        key={idx}
                        className={`p-4 sm:p-5 rounded-sm border ${
                          isCritical
                            ? 'bg-[#1F1712] border-[#D99B52]/45 text-[#F5E6D3]'
                            : 'bg-[#141311] border-[#EAE3D5]/15 text-[#E5DEC9]'
                        }`}
                      >
                        <p className="text-xs font-semibold tracking-[0.02em] text-[#C9A96E] mb-1">
                          {isPt ? alert.titlePt : alert.titleEn}
                        </p>
                        <p className="text-xs leading-relaxed text-[#D6CFC4]">
                          {isPt ? alert.detailPt : alert.detailEn}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Per-Product Parallel Cards */}
              <div className="space-y-6">
                {result.items.map((item, idx) => {
                  const matchedProduct = findStoreProduct(item.seoulGlowProductId);
                  const supportProduct = findStoreProduct(item.secondarySupportProductId);
                  const activeMode = usageModeBySlug[item.slug] || 'replace';

                  return (
                    <article
                      key={`${item.slug}-${idx}`}
                      className="bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm p-6 sm:p-7 space-y-6"
                    >
                      {/* Top Comparison Header: Current Product */}
                      <div className="pb-5 border-b border-[#EAE3D5]/10">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-['JetBrains_Mono'] text-[#9E968B] mb-1.5">
                          <span>
                            {String(idx + 1).padStart(2, '0')}. {isPt ? 'PRODUTO ATUAL' : 'CURRENT PRODUCT'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#C9A96E]">
                            {isPt ? item.stepLabelPt : item.stepLabelEn}
                          </span>
                        </div>

                        <h3 className="font-['Playfair_Display'] text-xl font-medium text-[#F5F1EA]">
                          {item.sourceBrand} — {item.sourceProductName}
                        </h3>

                        <p className="text-xs text-[#B8B0A4] leading-relaxed mt-1.5">
                          {isPt ? item.sourceFunctionalProfilePt : item.sourceFunctionalProfileEn}
                        </p>

                        <p className="text-xs text-[#8E867B] mt-2">
                          <span className="text-[#D6CFC4] font-medium">
                            {isPt ? 'Família de ingredientes:' : 'Key active family:'}
                          </span>{' '}
                          {item.keyActivesSummaryPt}
                        </p>
                      </div>

                      {/* Branch A: Automatic EU 1223/2009 Prescription Medication Block */}
                      {item.isPrescriptionMedication || !matchedProduct ? (
                        <div className="p-5 bg-[#1B1510] border border-[#D99B52]/40 rounded-sm space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#E6B36E]">
                            {isPt
                              ? 'Proteção Regulamentar — Sem Substituição Cosmética'
                              : 'Regulatory Safety — No Cosmetic Replacement'}
                          </p>
                          <p className="text-xs text-[#EAE3D5] leading-relaxed">
                            {item.medicalBlockNoticePt}
                          </p>
                          <p className="text-xs text-[#B8B0A4] leading-relaxed">
                            {item.combineTodayGuidePt}
                          </p>
                          {supportProduct && (
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={() => onInspectProduct(supportProduct)}
                                className="text-xs text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 cursor-pointer"
                              >
                                {isPt
                                  ? `Consultar lista INCI completa de ${supportProduct.name} para mostrar ao médico →`
                                  : `View full INCI list of ${supportProduct.name} for your dermatologist →`}
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Branch B: Matched Functional K-Beauty Equivalent */
                        <div className="space-y-5">
                          <div className="flex flex-col sm:flex-row gap-5 items-start">
                            <button
                              type="button"
                              onClick={() => onInspectProduct(matchedProduct)}
                              className="w-24 sm:w-28 aspect-[3/4] shrink-0 bg-[#191714] border border-[#EAE3D5]/12 rounded-sm overflow-hidden cursor-pointer"
                            >
                              <img
                                src={resolveLpProductImage(matchedProduct)}
                                alt={`${matchedProduct.brand} — ${matchedProduct.name}`}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const t = e.currentTarget;
                                  const fb = resolveLpFallbackImage(matchedProduct.category);
                                  if (t.src !== fb) t.src = fb;
                                }}
                                className="w-full h-full object-cover"
                              />
                            </button>

                            <div className="flex-1 min-w-0 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#C9A96E]">
                                  {isPt ? 'PARALELO FUNCIONAL K-BEAUTY' : 'K-BEAUTY FUNCTIONAL PARALLEL'}
                                </span>
                                <span className="font-['JetBrains_Mono'] tabular-nums text-sm font-medium text-[#F5F1EA]">
                                  {formatPrice(matchedProduct.price)}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => onInspectProduct(matchedProduct)}
                                className="font-['Playfair_Display'] text-xl font-medium text-[#F5F1EA] hover:text-[#C9A96E] transition-colors text-left cursor-pointer block"
                              >
                                {matchedProduct.brand} — {matchedProduct.name}
                              </button>

                              <p className="text-xs text-[#D6CFC4] leading-relaxed">
                                <strong className="font-semibold text-[#F5F1EA]">
                                  {isPt ? 'Afinidade funcional: ' : 'Functional affinity: '}
                                </strong>
                                {item.functionalAffinityPt}
                              </p>

                              <p className="text-xs text-[#A8A196] leading-relaxed">
                                <strong className="font-semibold text-[#D6CFC4]">
                                  {isPt ? 'Diferença sensorial K-Beauty: ' : 'K-Beauty sensory profile: '}
                                </strong>
                                {item.sensoryEvolutionPt}
                              </p>
                            </div>
                          </div>

                          {/* Interactive Segmented Control: Replace Later vs Combine Today */}
                          <div className="pt-4 border-t border-[#EAE3D5]/10 space-y-3">
                            <div className="flex items-center gap-1 p-1 bg-[#0C0B0A] border border-[#EAE3D5]/10 rounded-sm w-fit">
                              <button
                                type="button"
                                onClick={() =>
                                  setUsageModeBySlug((prev) => ({ ...prev, [item.slug]: 'replace' }))
                                }
                                className={`px-3 py-1.5 text-xs rounded-sm transition-colors cursor-pointer ${
                                  activeMode === 'replace'
                                    ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                                    : 'text-[#A8A196] hover:text-[#F5F1EA]'
                                }`}
                              >
                                {isPt ? 'Quando o teu terminar' : 'When yours runs out'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setUsageModeBySlug((prev) => ({ ...prev, [item.slug]: 'combine' }))
                                }
                                className={`px-3 py-1.5 text-xs rounded-sm transition-colors cursor-pointer ${
                                  activeMode === 'combine'
                                    ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                                    : 'text-[#A8A196] hover:text-[#F5F1EA]'
                                }`}
                              >
                                {isPt ? 'Combinar já hoje' : 'Combine today'}
                              </button>
                            </div>

                            <p className="text-xs text-[#D6CFC4] leading-relaxed">
                              {activeMode === 'replace'
                                ? item.replaceWhenFinishedGuidePt
                                : item.combineTodayGuidePt}
                            </p>

                            {/* Conversion Actions */}
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => onAddToCart(matchedProduct)}
                                className="px-4 py-2.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.06em] rounded-sm transition-colors cursor-pointer"
                              >
                                {isPt
                                  ? `Adicionar ${matchedProduct.name}`
                                  : `Add ${matchedProduct.name}`}
                              </button>

                              <button
                                type="button"
                                onClick={() => onInspectProduct(matchedProduct)}
                                className="px-4 py-2.5 bg-[#1B1815] hover:bg-[#24201C] text-[#EAE3D5] border border-[#EAE3D5]/14 text-xs rounded-sm transition-colors cursor-pointer"
                              >
                                {isPt ? 'Ver Fórmula & INCI' : 'View Formula & INCI'}
                              </button>

                              {activeMode === 'combine' &&
                                supportProduct &&
                                supportProduct.id !== matchedProduct.id && (
                                  <button
                                    type="button"
                                    onClick={() => onInspectProduct(supportProduct)}
                                    className="text-xs text-[#C9A96E] hover:text-[#F5F1EA] underline underline-offset-4 cursor-pointer"
                                  >
                                    {isPt
                                      ? `Ver complementar: ${supportProduct.name} →`
                                      : `View companion: ${supportProduct.name} →`}
                                  </button>
                                )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Morning & Evening Layering Order Blueprint */}
              <div className="bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm p-6 sm:p-7 space-y-6">
                <div>
                  <span className="block text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.16em] text-[#C9A96E] mb-1.5">
                    {isPt ? 'ORDEM DE CAMADAS RECOMENDADA' : 'RECOMMENDED LAYERING ORDER'}
                  </span>
                  <h4 className="font-['Playfair_Display'] text-xl font-medium text-[#F5F1EA]">
                    {isPt
                      ? 'Como Organizar a Tua Rotina (Manhã & Noite)'
                      : 'How to Structure Your Routine (Morning & Evening)'}
                  </h4>
                  <p className="text-xs text-[#A8A196] mt-1 leading-relaxed">
                    {result.routineHarmony.overallGuidancePt}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EAE3D5]/10">
                  {/* Morning Column */}
                  <div className="space-y-3">
                    <p className="font-['JetBrains_Mono'] text-xs uppercase tracking-[0.12em] text-[#EAE3D5]">
                      {isPt ? 'Rotina da Manhã' : 'Morning Routine'}
                    </p>
                    {result.routineHarmony.morningSteps.map((step) => (
                      <div
                        key={`am-${step.order}`}
                        className="py-3 border-b border-[#EAE3D5]/8 last:border-b-0 space-y-1"
                      >
                        <p className="text-xs font-medium text-[#F5F1EA]">
                          <span className="font-['JetBrains_Mono'] tabular-nums text-[#C9A96E] mr-1.5">
                            0{step.order}.
                          </span>
                          {step.stepTitlePt}
                        </p>
                        <p className="text-[11px] text-[#8E867B]">
                          {isPt ? 'Atual:' : 'Current:'} {step.currentProductLabel}
                        </p>
                        <p className="text-xs text-[#D6CFC4]">
                          {isPt ? 'Paralelo K-Beauty:' : 'K-Beauty:'}{' '}
                          <span className="text-[#C9A96E] font-medium">
                            {step.kbeautyParallelName}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#9E968B]">{step.notePt}</p>
                      </div>
                    ))}
                  </div>

                  {/* Evening Column */}
                  <div className="space-y-3">
                    <p className="font-['JetBrains_Mono'] text-xs uppercase tracking-[0.12em] text-[#EAE3D5]">
                      {isPt ? 'Rotina da Noite' : 'Evening Routine'}
                    </p>
                    {result.routineHarmony.eveningSteps.map((step) => (
                      <div
                        key={`pm-${step.order}`}
                        className="py-3 border-b border-[#EAE3D5]/8 last:border-b-0 space-y-1"
                      >
                        <p className="text-xs font-medium text-[#F5F1EA]">
                          <span className="font-['JetBrains_Mono'] tabular-nums text-[#C9A96E] mr-1.5">
                            0{step.order}.
                          </span>
                          {step.stepTitlePt}
                        </p>
                        <p className="text-[11px] text-[#8E867B]">
                          {isPt ? 'Atual:' : 'Current:'} {step.currentProductLabel}
                        </p>
                        <p className="text-xs text-[#D6CFC4]">
                          {isPt ? 'Paralelo K-Beauty:' : 'K-Beauty:'}{' '}
                          <span className="text-[#C9A96E] font-medium">
                            {step.kbeautyParallelName}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#9E968B]">{step.notePt}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Legal & Comparative Advertising Compliance Footnote */}
              <p className="text-[11px] text-[#8E867B] leading-relaxed">
                {result.complianceNoticePt}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
