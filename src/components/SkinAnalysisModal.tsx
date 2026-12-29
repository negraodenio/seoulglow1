import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  generatePersonalizedRoutine,
  analyzeSkinPhoto,
  extractOpticalSkinTelemetry,
  buildClientOpticalFallback,
  isCpnpVerified,
  formatVerifiedIngredient,
  SkinRoutineResult,
  SkinRoutineStep,
} from '../services/geminiService';
import { Product, SkinPhotoAnalysisResult, BiometricZoneDetail } from '../types';
import { PRODUCTS } from '../data/mockData';
import { dataIntegrityService } from '../services/dataIntegrityService';
import { useLanguage } from '../context/LanguageContext';
import {
  LegalInfoModal,
  LegalModalKey,
  COSMETIC_LEGAL_DISCLAIMER_PT,
  COSMETIC_LEGAL_DISCLAIMER_EN,
} from './LegalFooterModals';
import {
  LP_SKIN_DEMO_PORTRAITS,
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';
import { ProductSideBySideComparison } from './ProductSideBySideComparison';
import {
  KBeautyProductParallelRecord,
  findSeedEquivalentMatch,
  VERIFIED_KBEAUTY_EQUIVALENTS_SEED,
} from '../data/kbeautyEquivalentsSeed';
import { generateSkinComparisonPdf } from '../services/pdfReportService';
import { ShareComparisonModal } from './ShareComparisonModal';

interface SkinAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onAddRoutineBundle?: (products: Product[]) => void;
  onInspectProduct?: (product: Product) => void;
}

const DEMO_PHOTOS = LP_SKIN_DEMO_PORTRAITS;

export const SAMPLE_BOTTLE_PRESETS = [
  {
    label: 'Cicaplast Baume B5+',
    query: 'La Roche-Posay Cicaplast Baume B5+',
    brand: 'La Roche-Posay',
    photoUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'CeraVe Loção Hidratante',
    query: 'CeraVe Loção Hidratante',
    brand: 'CeraVe',
    photoUrl: 'https://images.unsplash.com/photo-1608248597359-57e3137a1f59?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Vichy Minéral 89',
    query: 'Vichy Minéral 89',
    brand: 'Vichy',
    photoUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'The Ordinary Niacinamide 10%',
    query: 'The Ordinary Niacinamide 10% + Zinc 1%',
    brand: 'The Ordinary',
    photoUrl: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Neutrogena Hydro Boost',
    query: 'Neutrogena Hydro Boost Water Gel',
    brand: 'Neutrogena',
    photoUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
  },
];

export interface SavedSkinAnalysisRecord {
  id: string;
  createdAtIso: string;
  kind: 'product_comparison' | 'facial_scan' | 'quiz_routine';
  title: string;
  subtitle: string;
  thumbnailUrl: string;
  skinType?: string;
  primaryConcern?: string;
  matchedProductId?: string;
  matchedProductName?: string;
  matchedProductPrice?: number;
  uploadedProductPhoto?: string | null;
  uploadedProductLabel?: string;
  productComparisonRecord?: KBeautyProductParallelRecord | null;
  matchedKBeautyProduct?: Product | null;
  photoPreview?: string | null;
  photoAnalysis?: SkinPhotoAnalysisResult | null;
  routineResult?: SkinRoutineResult | null;
  skinTypeState?: string;
  concernsState?: string[];
  sensitivityState?: string;
  climateState?: string;
}

const STORAGE_KEY_ANALYSES = 'sg_saved_skin_analyses_v1';

export function formatRelativeAnalysisDate(isoString: string, isPt: boolean): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) {
      return isPt ? 'Agora mesmo' : 'Just now';
    }
    if (diffHours < 24) {
      const timeStr = date.toLocaleTimeString(isPt ? 'pt-PT' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return isPt ? `Hoje às ${timeStr}` : `Today at ${timeStr}`;
    }
    if (diffDays === 1) {
      return isPt ? 'Ontem' : 'Yesterday';
    }
    if (diffDays < 7) {
      return isPt ? `Há ${diffDays} dias` : `${diffDays} days ago`;
    }
    return date.toLocaleDateString(isPt ? 'pt-PT' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return isPt ? 'Data recente' : 'Recent date';
  }
}

export const INITIAL_DEMO_ANALYSES: SavedSkinAnalysisRecord[] = [
  {
    id: 'hist-cicaplast-barrier',
    createdAtIso: new Date(Date.now() - 3600 * 1000 * 22).toISOString(),
    kind: 'product_comparison',
    title: 'Cicaplast Baume B5+ vs. Barrier Comfort Cream',
    subtitle: 'Substituição de oclusão pesada por textura coreana fluida com Centella e Ceramidas puras.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    uploadedProductPhoto: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    uploadedProductLabel: 'La Roche-Posay Cicaplast Baume B5+',
    matchedProductId: 'prod-2',
    matchedProductName: 'Barrier Comfort Cream',
    matchedProductPrice: 42.0,
    skinType: 'Seca / Sensível',
    primaryConcern: 'Equilíbrio da Barreira',
  },
  {
    id: 'hist-facial-glass-skin',
    createdAtIso: new Date(Date.now() - 3600 * 1000 * 48).toISOString(),
    kind: 'facial_scan',
    title: 'Análise Facial IA · Zona T & Luminosidade Glass Skin',
    subtitle: 'Estimativa visual de brilho moderado e poros aparentes. Sugestão focada em hidratação e niacinamida.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    photoPreview: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    matchedProductId: 'prod-1',
    matchedProductName: 'Luminous Essence',
    matchedProductPrice: 48.0,
    skinType: 'Mista (Combination)',
    primaryConcern: 'Glass Skin & Viço',
  },
  {
    id: 'hist-cerave-ampoule',
    createdAtIso: new Date(Date.now() - 3600 * 1000 * 96).toISOString(),
    kind: 'product_comparison',
    title: 'CeraVe Loção Hidratante vs. Centella Asiatica Ampoule',
    subtitle: 'Alternativa coreana fluida sem álcool denat, aliviando vermelhidão aparente sem obstruir poros.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1608248597359-57e3137a1f59?auto=format&fit=crop&w=600&q=80',
    uploadedProductPhoto: 'https://images.unsplash.com/photo-1608248597359-57e3137a1f59?auto=format&fit=crop&w=600&q=80',
    uploadedProductLabel: 'CeraVe Loção Hidratante',
    matchedProductId: 'prod-7',
    matchedProductName: 'Centella Asiatica Calming Ampoule',
    matchedProductPrice: 38.0,
    skinType: 'Sensível / Reativa',
    primaryConcern: 'Conforto Calmante',
  },
];

async function compressProductBottleImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o ficheiro.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida.'));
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

export const SkinAnalysisModal: React.FC<SkinAnalysisModalProps> = ({
  isOpen,
  onClose,
  onAddToCart,
  onAddRoutineBundle,
  onInspectProduct,
}) => {
  const { language, currency, setCurrency, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  const [activeTab, setActiveTab] = useState<'photo' | 'product' | 'quiz' | 'history'>('photo');
  const [step, setStep] = useState<'input' | 'scanning' | 'analyzing' | 'result'>('input');
  const [routineMode, setRoutineMode] = useState<'essential' | 'complete'>('complete');
  const [legalModal, setLegalModal] = useState<LegalModalKey>(null);

  // Previous analyses history state
  const [pastAnalyses, setPastAnalyses] = useState<SavedSkinAnalysisRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ANALYSES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_DEMO_ANALYSES;
  });
  const [revisitedToast, setRevisitedToast] = useState<string | null>(null);

  // Side-by-side product comparison states
  const [uploadedProductPhoto, setUploadedProductPhoto] = useState<string | null>(null);
  const [uploadedProductLabel, setUploadedProductLabel] = useState<string>('');
  const [productComparisonRecord, setProductComparisonRecord] = useState<KBeautyProductParallelRecord | null>(null);
  const [matchedKBeautyProduct, setMatchedKBeautyProduct] = useState<Product | null>(null);
  const [isAnalyzingProduct, setIsAnalyzingProduct] = useState<boolean>(false);
  const [productMatchError, setProductMatchError] = useState<string | null>(null);

  const [copiedLinkIndex, setCopiedLinkIndex] = useState<string | null>(null);
  const [singleAddedToast, setSingleAddedToast] = useState<string | null>(null);
  const [addedAllToast, setAddedAllToast] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportSuccessToast, setPdfExportSuccessToast] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Explicit RGPD + Age 16+ Consent (never pre-selected)
  const [hasPhotoConsent, setHasPhotoConsent] = useState(false);
  const [consentPromptWarning, setConsentPromptWarning] = useState(false);

  // Skin Questionnaire & Safety states
  const [skinType, setSkinType] = useState('Combination');
  const [concerns, setConcerns] = useState<string[]>(['Barrier Glow', 'Texture & Pores']);
  const [sensitivity, setSensitivity] = useState('Mild Sensitivity');
  const [climate, setClimate] = useState('Humid / Urban Exposure');
  const [isPregnantOrBreastfeeding, setIsPregnantOrBreastfeeding] = useState(false);
  const [hasAllergiesOrSkinCondition, setHasAllergiesOrSkinCondition] = useState(false);
  const [usingPrescribedTreatments, setUsingPrescribedTreatments] = useState(false);
  const [hasHealthConsent, setHasHealthConsent] = useState(false); // Point 9: explicit separate consent
  const [dataDeletedToast, setDataDeletedToast] = useState(false);

  // Visual scan progress & zone inspection states
  const [scanProgress, setScanProgress] = useState(0);
  const [scanPass, setScanPass] = useState<1 | 2 | 3 | 4>(1);
  const [selectedZone, setSelectedZone] = useState<BiometricZoneDetail | null>(null);
  const [activeZonePin, setActiveZonePin] = useState<string | null>(null);
  const [activeBiometricTab, setActiveBiometricTab] = useState<'zones' | 'biomarkers'>('zones');

  // Photo & Camera states
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoAnalysis, setPhotoAnalysis] = useState<SkinPhotoAnalysisResult | null>(null);
  const [userConfirmation, setUserConfirmation] = useState<'yes' | 'partial' | 'unsure'>('yes');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [videoResolution, setVideoResolution] = useState<{ width: number; height: number } | null>(null);
  const [streamReadyTick, setStreamReadyTick] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const modalScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const productFileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [routineResult, setRoutineResult] = useState<SkinRoutineResult | null>(null);

  const saveAnalysesList = (list: SavedSkinAnalysisRecord[]) => {
    setPastAnalyses(list);
    try {
      localStorage.setItem(STORAGE_KEY_ANALYSES, JSON.stringify(list));
    } catch {
      // quota safeguard
    }
  };

  const addAnalysisToHistory = (record: SavedSkinAnalysisRecord) => {
    setPastAnalyses((prev) => {
      const filtered = prev.filter((p) => p.id !== record.id && p.title !== record.title);
      const updated = [record, ...filtered].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY_ANALYSES, JSON.stringify(updated));
      } catch {
        // quota safeguard
      }
      return updated;
    });
  };

  const handleDeleteAnalysis = (id: string) => {
    const updated = pastAnalyses.filter((p) => p.id !== id);
    saveAnalysesList(updated);
  };

  const handleClearHistory = () => {
    if (
      window.confirm(
        isPt
          ? 'Tem a certeza de que deseja apagar o histórico de análises guardadas neste dispositivo?'
          : 'Are you sure you want to clear your saved analyses history on this device?'
      )
    ) {
      saveAnalysesList([]);
    }
  };

  // Point 9: Visible button to delete all customer data, photo consents and conversations
  const handleDeleteAllUserData = () => {
    if (
      window.confirm(
        isPt
          ? 'Tem a certeza de que deseja apagar todos os seus dados locais, histórico de análises e conversas deste dispositivo? Esta ação é irreversível.'
          : 'Are you sure you want to permanently delete all your local data, analyses history, and conversations?'
      )
    ) {
      try {
        localStorage.removeItem(STORAGE_KEY_ANALYSES);
        localStorage.removeItem('sg_photo_consent_log');
        localStorage.removeItem('sg_health_consent_log');
        localStorage.removeItem('seoulglow_cart');
      } catch {
        // ignore
      }
      setPastAnalyses([]);
      setRoutineResult(null);
      setPhotoPreview(null);
      setPhotoAnalysis(null);
      setHasPhotoConsent(false);
      setHasHealthConsent(false);
      setIsPregnantOrBreastfeeding(false);
      setHasAllergiesOrSkinCondition(false);
      setUsingPrescribedTreatments(false);
      setDataDeletedToast(true);
      setTimeout(() => setDataDeletedToast(false), 3500);
    }
  };

  const handleRevisitAnalysis = (record: SavedSkinAnalysisRecord) => {
    stopCamera();
    if (record.uploadedProductPhoto) setUploadedProductPhoto(record.uploadedProductPhoto);
    if (record.uploadedProductLabel) setUploadedProductLabel(record.uploadedProductLabel);

    const pRecord =
      record.productComparisonRecord ||
      (record.uploadedProductLabel ? findSeedEquivalentMatch(record.uploadedProductLabel) : null);
    if (pRecord) setProductComparisonRecord(pRecord);

    const catalog = dataIntegrityService.getProducts();
    const prodId =
      record.matchedProductId ||
      (pRecord && pRecord.seoulGlowProductId !== 'none'
        ? pRecord.seoulGlowProductId
        : pRecord?.secondarySupportProductId) ||
      'prod-2';
    const foundProd =
      catalog.find((p) => p.id === prodId) ||
      PRODUCTS.find((p) => p.id === prodId) ||
      catalog[0] ||
      PRODUCTS[0];
    setMatchedKBeautyProduct(foundProd);

    if (record.photoPreview) setPhotoPreview(record.photoPreview);
    if (record.photoAnalysis) {
      setPhotoAnalysis(record.photoAnalysis);
      if (record.photoAnalysis.zones && record.photoAnalysis.zones.length > 0) {
        setSelectedZone(record.photoAnalysis.zones[0]);
        setActiveZonePin(record.photoAnalysis.zones[0].id);
      }
    }
    if (record.routineResult) setRoutineResult(record.routineResult);
    if (record.skinTypeState) setSkinType(record.skinTypeState);
    if (record.concernsState) setConcerns(record.concernsState);
    if (record.sensitivityState) setSensitivity(record.sensitivityState);
    if (record.climateState) setClimate(record.climateState);

    if (record.routineResult) {
      setStep('result');
    } else if (record.kind === 'product_comparison') {
      setActiveTab('product');
      setStep('input');
    } else {
      setActiveTab('photo');
      setStep('input');
    }

    setRevisitedToast(
      isPt
        ? `Análise "${record.title}" recarregada com sucesso!`
        : `Analysis "${record.title}" successfully reloaded!`
    );
    setTimeout(() => setRevisitedToast(null), 3500);

    setTimeout(() => {
      modalScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleExportPdfReport = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await generateSkinComparisonPdf({
        language,
        currency,
        skinType,
        concerns,
        sensitivity,
        climate,
        routineResult,
        photoAnalysis,
        uploadedProductLabel: uploadedProductLabel || undefined,
        productComparisonRecord: productComparisonRecord || undefined,
        matchedKBeautyProduct: matchedKBeautyProduct || undefined,
        formatPrice,
      });
      setPdfExportSuccessToast(true);
      setTimeout(() => setPdfExportSuccessToast(false), 4500);
    } catch (err) {
      console.error('Failed to generate skin comparison PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportPastAnalysisPdf = async (item: SavedSkinAnalysisRecord, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await generateSkinComparisonPdf({
        language,
        currency,
        skinType: item.skinType || item.skinTypeState || skinType,
        concerns: item.concernsState || (item.primaryConcern ? [item.primaryConcern] : concerns),
        sensitivity: item.sensitivityState || sensitivity,
        climate: item.climateState || climate,
        routineResult: item.routineResult || null,
        photoAnalysis: item.photoAnalysis || null,
        uploadedProductLabel: item.uploadedProductLabel,
        productComparisonRecord: item.productComparisonRecord || null,
        matchedKBeautyProduct: item.matchedKBeautyProduct || null,
        formatPrice,
      });
      setPdfExportSuccessToast(true);
      setTimeout(() => setPdfExportSuccessToast(false), 4500);
    } catch (err) {
      console.error('Failed to generate past analysis PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleSelectSampleProduct = (sample: (typeof SAMPLE_BOTTLE_PRESETS)[0]) => {
    setUploadedProductLabel(sample.label);
    setUploadedProductPhoto(sample.photoUrl);
    setProductMatchError(null);
    const matched = findSeedEquivalentMatch(sample.query);
    if (matched) {
      setProductComparisonRecord(matched);
      const catalog = dataIntegrityService.getProducts();
      const prodId =
        matched.seoulGlowProductId !== 'none'
          ? matched.seoulGlowProductId
          : matched.secondarySupportProductId || 'prod-2';
      const foundProd =
        catalog.find((p) => p.id === prodId) ||
        PRODUCTS.find((p) => p.id === prodId) ||
        catalog[0] ||
        PRODUCTS[0];
      setMatchedKBeautyProduct(foundProd);

      addAnalysisToHistory({
        id: `comp-sample-${matched.slug}-${Date.now()}`,
        createdAtIso: new Date().toISOString(),
        kind: 'product_comparison',
        title: `${sample.label} vs. ${foundProd.name}`,
        subtitle: isPt
          ? `Comparação de sensorial: substituição de textura oclusiva por ${foundProd.name} com Centella & Ceramidas.`
          : `Sensory comparison: replacing heavy occlusion with ${foundProd.name}.`,
        thumbnailUrl: sample.photoUrl,
        matchedProductId: foundProd.id,
        matchedProductName: foundProd.name,
        matchedProductPrice: foundProd.price,
        uploadedProductPhoto: sample.photoUrl,
        uploadedProductLabel: sample.label,
        productComparisonRecord: matched,
        matchedKBeautyProduct: foundProd,
        skinType,
        primaryConcern: 'Equilíbrio da Barreira',
      });
    }
  };

  const handleTriggerProductFileSelect = () => {
    productFileInputRef.current?.click();
  };

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzingProduct(true);
    setProductMatchError(null);
    try {
      const compressedDataUrl = await compressProductBottleImage(file);
      setUploadedProductPhoto(compressedDataUrl);

      const candidateQuery =
        uploadedProductLabel ||
        file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

      let record: KBeautyProductParallelRecord | null = findSeedEquivalentMatch(candidateQuery);

      if (!record) {
        try {
          const response = await fetch('/api/routine/kbeauty-parallel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              routineText: candidateQuery,
              photos: [{ id: 'bottle-upload', name: file.name, dataUrl: compressedDataUrl }],
            }),
          });
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data.items) && data.items.length > 0) {
              record = data.items[0];
            }
          }
        } catch {
          // offline / server fallback
        }
      }

      if (!record) {
        // Fallback to soothing barrier moisturizer seed
        record = findSeedEquivalentMatch('CeraVe Loção Hidratante') || VERIFIED_KBEAUTY_EQUIVALENTS_SEED[0];
      }

      if (record) {
        setProductComparisonRecord(record);
        const resolvedLabel =
          uploadedProductLabel ||
          (record.sourceBrand ? `${record.sourceBrand} ${record.sourceProductName}` : record.sourceProductName);
        if (!uploadedProductLabel) {
          setUploadedProductLabel(resolvedLabel);
        }
        const catalog = dataIntegrityService.getProducts();
        const prodId =
          record.seoulGlowProductId !== 'none'
            ? record.seoulGlowProductId
            : record.secondarySupportProductId || 'prod-2';
        const foundProd =
          catalog.find((p) => p.id === prodId) ||
          PRODUCTS.find((p) => p.id === prodId) ||
          catalog[0] ||
          PRODUCTS[0];
        setMatchedKBeautyProduct(foundProd);

        addAnalysisToHistory({
          id: `comp-upload-${Date.now()}`,
          createdAtIso: new Date().toISOString(),
          kind: 'product_comparison',
          title: `${resolvedLabel} vs. ${foundProd.name}`,
          subtitle: isPt
            ? `Comparação de fórmula e textura da embalagem carregada com o cuidado coreano ${foundProd.name}.`
            : `Formula and texture comparison with ${foundProd.name}.`,
          thumbnailUrl: compressedDataUrl,
          matchedProductId: foundProd.id,
          matchedProductName: foundProd.name,
          matchedProductPrice: foundProd.price,
          uploadedProductPhoto: compressedDataUrl,
          uploadedProductLabel: resolvedLabel,
          productComparisonRecord: record,
          matchedKBeautyProduct: foundProd,
          skinType,
          primaryConcern: 'Equilíbrio e Textura',
        });
      }
    } catch {
      setProductMatchError(
        isPt
          ? 'Não foi possível ler o rótulo do frasco. Escolha um exemplo ou digite o nome do produto.'
          : 'Could not parse bottle label. Please select an example or type product name.'
      );
    } finally {
      setIsAnalyzingProduct(false);
      e.target.value = '';
    }
  };

  const handleQueryProductChange = (query: string) => {
    setUploadedProductLabel(query);
    if (query.trim().length >= 3) {
      const matched = findSeedEquivalentMatch(query);
      if (matched) {
        setProductComparisonRecord(matched);
        const catalog = dataIntegrityService.getProducts();
        const prodId =
          matched.seoulGlowProductId !== 'none'
            ? matched.seoulGlowProductId
            : matched.secondarySupportProductId || 'prod-2';
        const foundProd =
          catalog.find((p) => p.id === prodId) ||
          PRODUCTS.find((p) => p.id === prodId) ||
          catalog[0] ||
          PRODUCTS[0];
        setMatchedKBeautyProduct(foundProd);
        if (!uploadedProductPhoto) {
          const sample = SAMPLE_BOTTLE_PRESETS.find((s) =>
            s.label.toLowerCase().includes(matched.sourceBrand.toLowerCase())
          );
          if (sample) setUploadedProductPhoto(sample.photoUrl);
          else setUploadedProductPhoto('https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80');
        }
      }
    }
  };

  const recordConsentLog = (checked: boolean) => {
    setHasPhotoConsent(checked);
    if (checked) {
      setConsentPromptWarning(false);
      try {
        const existingAnonId =
          JSON.parse(localStorage.getItem('sg_photo_consent_log') || '{}')?.anonId ||
          `anon-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(
          'sg_photo_consent_log',
          JSON.stringify({
            anonId: existingAnonId,
            acceptedAt: new Date().toISOString(),
            policyVersion: '2026-PT-RGPD-v2',
            age16PlusConfirmed: true,
            biometricIdentificationUsed: false,
            retentionMode: 'ephemeral_confidential_api_zero_seoulglow_storage',
          })
        );
      } catch {
        // Ignore storage quota issues
      }
    }
  };

  const requireConsentBeforePhoto = (): boolean => {
    if (!hasPhotoConsent) {
      setConsentPromptWarning(true);
      return false;
    }
    return true;
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsCameraLoading(false);
    setIsVideoPlaying(false);
    setVideoResolution(null);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, stopCamera]);

  // Restore comparison from shared URL parameter if present (?compare=...)
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const compareParam = params.get('compare');
    if (compareParam && !productComparisonRecord) {
      const decoded = decodeURIComponent(compareParam);
      const matched = findSeedEquivalentMatch(decoded);
      if (matched) {
        setProductComparisonRecord(matched);
        setUploadedProductLabel(decoded);
        const sample = SAMPLE_BOTTLE_PRESETS.find(
          (s) =>
            s.label.toLowerCase().includes(decoded.toLowerCase()) ||
            s.brand.toLowerCase().includes(decoded.toLowerCase())
        );
        if (sample) {
          setUploadedProductPhoto(sample.photoUrl);
        } else {
          setUploadedProductPhoto(
            'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'
          );
        }
        const catalog = dataIntegrityService.getProducts();
        const pId =
          matched.seoulGlowProductId !== 'none'
            ? matched.seoulGlowProductId
            : matched.secondarySupportProductId || 'prod-2';
        const found =
          catalog.find((p) => p.id === pId) ||
          PRODUCTS.find((p) => p.id === pId) ||
          catalog[0] ||
          PRODUCTS[0];
        setMatchedKBeautyProduct(found);
        setActiveTab('product');
      }
    }
  }, [isOpen, productComparisonRecord]);

  const attachVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current) {
      if (el.srcObject !== streamRef.current) {
        el.srcObject = streamRef.current;
      }
      el.play()
        .then(() => {
          setIsVideoPlaying(true);
          setIsCameraLoading(false);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      if (video.srcObject !== streamRef.current) {
        video.srcObject = streamRef.current;
      }
      video
        .play()
        .then(() => {
          setIsVideoPlaying(true);
          setIsCameraLoading(false);
        })
        .catch(() => {});
    }
  }, [isCameraActive, streamReadyTick]);

  const startCamera = async (deviceOverride?: string | React.MouseEvent) => {
    if (!requireConsentBeforePhoto()) return;

    const requestedDeviceId =
      typeof deviceOverride === 'string' && deviceOverride.trim() !== '' ? deviceOverride : undefined;
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        isPt
          ? 'O seu navegador não suporta acesso direto à câmara (requer ligação segura HTTPS). Carregue uma fotografia do seu dispositivo.'
          : 'Your browser does not support direct camera access. Please upload a photo from your device.'
      );
      return;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsVideoPlaying(false);
    setIsCameraLoading(true);
    setIsCameraActive(true);

    const acquireStreamWithFallback = async (targetId?: string): Promise<MediaStream> => {
      const attempts: MediaStreamConstraints[] = targetId
        ? [
            { video: { deviceId: { exact: targetId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
            { video: { deviceId: { exact: targetId } }, audio: false },
          ]
        : [
            { video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false },
            { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
            { video: true, audio: false },
          ];

      let lastErr: any = null;
      for (const constraints of attempts) {
        try {
          return await navigator.mediaDevices.getUserMedia(constraints);
        } catch (err: any) {
          lastErr = err;
          if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
            throw err;
          }
        }
      }
      throw lastErr;
    };

    try {
      let stream = await acquireStreamWithFallback(requestedDeviceId);

      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const cams = allDevices.filter((d) => d.kind === 'videoinput');
        setVideoDevices(cams);

        const activeTrack = stream.getVideoTracks()[0];
        const activeLabel = activeTrack?.label || '';
        const isVirtualCam = /obs|virtual|manycam|snap camera|xsplit|vcam|droidcam|iriun/i.test(activeLabel);

        if (!requestedDeviceId && isVirtualCam && cams.length > 1) {
          const physicalCam = cams.find(
            (c) => c.deviceId && !/obs|virtual|manycam|snap camera|xsplit|vcam|droidcam|iriun/i.test(c.label)
          );
          if (physicalCam) {
            stream.getTracks().forEach((t) => t.stop());
            stream = await acquireStreamWithFallback(physicalCam.deviceId);
          }
        }
      } catch {
        // Ignore device enumeration warnings
      }

      const finalTrack = stream.getVideoTracks()[0];
      const finalSettings = finalTrack?.getSettings?.();
      if (finalSettings?.deviceId) {
        setSelectedDeviceId(finalSettings.deviceId);
      }
      if (finalSettings?.width && finalSettings?.height) {
        setVideoResolution({ width: finalSettings.width, height: finalSettings.height });
      }

      streamRef.current = stream;
      setStreamReadyTick((prev) => prev + 1);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
        setIsVideoPlaying(true);
        setIsCameraLoading(false);
      }
    } catch (err: any) {
      stopCamera();

      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(
          isPt
            ? 'Permissão da câmara bloqueada pelo navegador. Clique no ícone de cadeado/câmara na barra de endereço para permitir o acesso, ou carregue uma fotografia.'
            : 'Camera permission was blocked by your browser. Allow camera access in the address bar icon, or upload a photo.'
        );
      } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
        setCameraError(
          isPt
            ? 'A câmara está a ser utilizada por outra aplicação (Zoom, Teams, Meet ou outro separador). Feche o outro programa e tente novamente.'
            : 'Your camera is currently in use by another application. Close the other app and try again.'
        );
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError(
          isPt
            ? 'Nenhuma câmara detetada no dispositivo. Verifique a tecla física de privacidade ou escolha uma fotografia do dispositivo.'
            : 'No camera detected on your device. Check any hardware privacy switch or upload a photo.'
        );
      } else {
        setCameraError(
          isPt
            ? 'Não foi possível iniciar a câmara. Por favor, escolha uma fotografia do seu dispositivo abaixo.'
            : 'Could not start device camera. Please select a photo from your files below.'
        );
      }
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const rawW = video.videoWidth;
    const rawH = video.videoHeight;

    if (!rawW || !rawH || video.readyState < 2) {
      setCameraError(
        isPt
          ? 'A imagem da câmara ainda está a carregar. Aguarde um instante até o seu rosto aparecer no visor.'
          : 'Camera feed is still warming up. Wait a moment until your face appears.'
      );
      return;
    }

    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
    canvas.width = Math.round(rawW * scale);
    canvas.height = Math.round(rawH * scale);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      if (isMirrored) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      stopCamera();
      processPhoto(dataUrl);
    }
  };

  const processPhoto = async (dataUrl: string) => {
    setPhotoPreview(dataUrl);
    setStep('scanning');
    setScanProgress(8);
    setScanPass(1);

    const scanInterval = setInterval(() => {
      setScanProgress((prev) => {
        let delta = 3;
        if (prev < 30) delta = 4;
        else if (prev < 60) delta = 3;
        else if (prev < 84) delta = 2;
        else if (prev < 96) delta = 1;
        else delta = 0;

        const next = Math.min(96, prev + delta);
        if (next > 75) setScanPass(4);
        else if (next > 50) setScanPass(3);
        else if (next > 25) setScanPass(2);
        else setScanPass(1);
        return next;
      });
    }, 140);

    try {
      const analysisWithWatchdog = Promise.race([
        analyzeSkinPhoto(dataUrl, language),
        new Promise<SkinPhotoAnalysisResult>((_, reject) =>
          setTimeout(() => reject(new Error('SCAN_WATCHDOG_TIMEOUT')), 5600)
        ),
      ]).catch(async () => {
        const opt = await extractOpticalSkinTelemetry(dataUrl);
        return buildClientOpticalFallback(opt, language);
      });

      const [scanRes] = await Promise.all([
        analysisWithWatchdog,
        new Promise((resolve) => setTimeout(resolve, 1800)),
      ]);

      clearInterval(scanInterval);
      setScanProgress(100);
      setScanPass(4);
      setUserConfirmation('yes');
      setPhotoAnalysis(scanRes);

      if (scanRes.qualityOk !== false && Array.isArray(scanRes.zones) && scanRes.zones.length > 0) {
        setSelectedZone(scanRes.zones[0]);
        setActiveZonePin(scanRes.zones[0].id);

        const detectedType = String(scanRes.skinTypeDetected || '');
        if (detectedType.includes('Dry') || detectedType.includes('Seca')) setSkinType('Dry');
        else if (detectedType.includes('Oily') || detectedType.includes('Oleosa')) setSkinType('Oily');
        else setSkinType('Combination');

        const detectedRedness = String(scanRes.rednessSensitivityLevel || '');
        if (
          detectedRedness.includes('High') ||
          detectedRedness.includes('Erythema') ||
          detectedRedness.includes('Alta')
        ) {
          setSensitivity('High Reactive (Prone to redness)');
        }
      }

      setTimeout(() => {
        setStep('input');
        setActiveTab('photo');
        setTimeout(() => {
          modalScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
      }, 280);
    } catch {
      clearInterval(scanInterval);
      setScanProgress(100);
      setStep('input');
    }
  };

  const handleTriggerFileSelect = () => {
    if (!requireConsentBeforePhoto()) return;
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        processPhoto(dataUrl);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleResetPhoto = () => {
    setPhotoPreview(null);
    setPhotoAnalysis(null);
    setSelectedZone(null);
    setActiveZonePin(null);
    setUserConfirmation('yes');
  };

  const handleStartAnalysis = async () => {
    setStep('analyzing');
    try {
      const catalog = dataIntegrityService.getProducts();
      const res = await generatePersonalizedRoutine({
        skinType,
        concerns,
        sensitivity,
        climate,
        userConfirmation,
        isPregnantOrBreastfeeding,
        hasAllergiesOrSkinCondition: hasAllergiesOrSkinCondition || usingPrescribedTreatments,
        photoAnalysis: photoAnalysis?.qualityOk === false ? null : photoAnalysis,
        availableProducts: catalog,
        language,
      });
      setRoutineResult(res);
      setStep('result');

      // Auto-save generated routine analysis into history
      const firstStepProd = res.essentialSteps?.[0]?.productId
        ? catalog.find((p) => p.id === res.essentialSteps[0].productId) || PRODUCTS.find((p) => p.id === res.essentialSteps[0].productId)
        : matchedKBeautyProduct;
      addAnalysisToHistory({
        id: `routine-${Date.now()}`,
        createdAtIso: new Date().toISOString(),
        kind: uploadedProductPhoto ? 'product_comparison' : photoPreview ? 'facial_scan' : 'quiz_routine',
        title: res.routineName || (isPt ? 'Rotina Personalizada K-Beauty' : 'Personalized K-Beauty Routine'),
        subtitle: res.summaryText || (isPt ? 'Rotina em passos essenciais equilibrada para o clima de Portugal.' : 'Step-by-step routine tailored to your skin preferences.'),
        thumbnailUrl:
          uploadedProductPhoto ||
          photoPreview ||
          (firstStepProd ? resolveLpProductImage(firstStepProd) : resolveLpFallbackImage('Serum')),
        skinType,
        primaryConcern: concerns[0] || 'Glass Skin',
        matchedProductId: firstStepProd?.id,
        matchedProductName: firstStepProd?.name,
        matchedProductPrice: firstStepProd?.price,
        uploadedProductPhoto,
        uploadedProductLabel,
        productComparisonRecord,
        matchedKBeautyProduct,
        photoPreview,
        photoAnalysis,
        routineResult: res,
        skinTypeState: skinType,
        concernsState: concerns,
        sensitivityState: sensitivity,
        climateState: climate,
      });

      setTimeout(() => {
        modalScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 60);
    } catch {
      setStep('input');
    }
  };

  if (!isOpen) return null;

  const productsCatalog = dataIntegrityService.getProducts();
  const resolveStepProduct = (routineStep: SkinRoutineStep): Product => {
    return (
      productsCatalog.find((p) => p.id === routineStep.productId) ||
      PRODUCTS.find((p) => p.id === routineStep.productId) ||
      productsCatalog[0] ||
      PRODUCTS[0]
    );
  };

  // Compute unique products for bundle pricing (-10% Pack) without duplicates
  const getBundleProducts = (): Product[] => {
    if (!routineResult) return [];
    const stepsToBundle =
      routineMode === 'essential'
        ? routineResult.essentialSteps
        : [...routineResult.morningSteps, ...routineResult.eveningSteps];

    const seen = new Set<string>();
    const unique: Product[] = [];
    for (const s of stepsToBundle) {
      const p = resolveStepProduct(s);
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        unique.push(p);
      }
    }
    return unique;
  };

  const bundleProducts = getBundleProducts();
  const bundleRegularTotal = bundleProducts.reduce((sum, p) => sum + p.price, 0);
  const bundleDiscountedTotal = Number((bundleRegularTotal * 0.9).toFixed(2));
  const bundleSavings = Number((bundleRegularTotal - bundleDiscountedTotal).toFixed(2));

  const handleAddRoutinePack = () => {
    if (bundleProducts.length === 0) return;
    const hydratedBundle = bundleProducts.map((p) => ({
      ...p,
      image: resolveLpProductImage(p),
    }));
    if (onAddRoutineBundle) {
      onAddRoutineBundle(hydratedBundle);
      setAddedAllToast(true);
      setTimeout(() => {
        setAddedAllToast(false);
        onClose();
      }, 1100);
    } else {
      hydratedBundle.forEach((p) => onAddToCart(p));
      setAddedAllToast(true);
      setTimeout(() => {
        setAddedAllToast(false);
        onClose();
      }, 1400);
    }
  };

  const skinTypeOptions = [
    { id: 'Dry', label: isPt ? 'Seca' : 'Dry' },
    { id: 'Combination', label: isPt ? 'Mista' : 'Combination' },
    { id: 'Oily', label: isPt ? 'Oleosa' : 'Oily' },
    { id: 'Normal', label: isPt ? 'Normal' : 'Normal' },
  ];

  const goalsOptions = [
    { id: 'Barrier Glow', label: isPt ? 'Luminosidade (Glass Skin)' : 'Radiant Glass Skin' },
    { id: 'Texture & Pores', label: isPt ? 'Textura & Poros Aparentes' : 'Texture & Pores' },
    { id: 'Redness & Calming', label: isPt ? 'Conforto & Suavidade (Pele Sensível)' : 'Soothing Comfort' },
    { id: 'Hydration Flood', label: isPt ? 'Hidratação Intensa' : 'Deep Hydration' },
    { id: 'Anti-Aging Elasticity', label: isPt ? 'Elasticidade & Firmeza Aparente' : 'Elasticity & Firmness' },
    { id: 'Dark Spot Fade', label: isPt ? 'Uniformizar o Tom da Pele' : 'Even Skin Tone' },
  ];

  const toggleConcern = (item: string) => {
    setConcerns((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const renderStepCard = (s: SkinRoutineStep, sectionPrefix: string) => {
    const matchedProduct = resolveStepProduct(s);
    const itemKey = `${sectionPrefix}-${s.productId}`;
    const cpnpVerified = isCpnpVerified(matchedProduct);

    const targetCountryName =
      currency === 'BRL' ? 'Brasil' : currency === 'USD' ? 'Estados Unidos' : 'Portugal / União Europeia';
    const waMessage = encodeURIComponent(
      `Olá! Fiz a Análise Facial de Pele com IA na Seoul Glow e gostaria de encomendar:\n` +
        `• Passo: ${s.name}\n` +
        `• Produto: ${matchedProduct.name} (${matchedProduct.brand})\n` +
        `• Preço: ${formatPrice(matchedProduct.price)}\n` +
        `• Destino de Entrega: ${targetCountryName}\n\n` +
        `Pode ajudar-me a concluir a encomenda?`
    );
    const waUrl = `https://wa.me/?text=${waMessage}`;

    const handleCopyProductLink = (e: React.MouseEvent) => {
      e.stopPropagation();
      const url =
        matchedProduct.checkoutUrl ||
        `${window.location.origin}/?product=${matchedProduct.id}&ref=skin_routine`;
      navigator.clipboard.writeText(url);
      setCopiedLinkIndex(itemKey);
      setTimeout(() => setCopiedLinkIndex(null), 2500);
    };

    const studioStepImg = resolveLpProductImage(matchedProduct);

    const handleBuySingle = () => {
      onAddToCart({ ...matchedProduct, image: studioStepImg });
      setSingleAddedToast(
        isPt
          ? `${matchedProduct.name} adicionado ao cesto!`
          : `Added ${matchedProduct.name} to cart!`
      );
      setTimeout(() => setSingleAddedToast(null), 2800);
    };

    return (
      <div
        key={itemKey}
        className="p-3.5 bg-zinc-900/85 rounded-xl border border-white/10 hover:border-[#d4af37]/40 transition-all text-xs flex flex-col gap-3 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <img
            src={studioStepImg}
            alt={matchedProduct.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = resolveLpFallbackImage(matchedProduct.category);
            }}
            className="w-16 h-16 rounded-lg object-cover border border-white/10 shrink-0 bg-zinc-950"
          />
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] font-bold flex items-center justify-center text-[10px] shrink-0 font-mono">
                {s.step}
              </span>
              <span className="text-[10px] font-mono uppercase bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded">
                {s.name}
              </span>
              {cpnpVerified && (
                <span
                  className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800/40"
                  title={`Ref. ${matchedProduct.cpnpNotificationNumber}`}
                >
                  Notificado CPNP
                </span>
              )}
              {matchedProduct.sensitiveSafe && (
                <span className="text-[10px] font-mono text-zinc-300 bg-zinc-800/80 px-1.5 py-0.5 rounded border border-white/10">
                  {isPt ? 'Fórmula Suave' : 'Gentle'}
                </span>
              )}
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <strong className="text-white text-sm truncate">{matchedProduct.name}</strong>
              <span className="font-['Playfair_Display'] font-bold text-sm text-[#d4af37] shrink-0">
                {formatPrice(matchedProduct.price)}
              </span>
            </div>
            <p className="text-zinc-300 text-[11px] leading-relaxed">{s.reason}</p>
            {matchedProduct.keyIngredients?.length > 0 && (
              <p className="text-[10px] text-zinc-500 font-mono truncate">
                {matchedProduct.keyIngredients
                  .slice(0, 3)
                  .map((ing) => formatVerifiedIngredient(ing, matchedProduct.ingredientClaimsVerified))
                  .join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Clean Responsive Action Row (Fits 360px cleanly without cramped wrapping) */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-white/5">
          <button
            type="button"
            onClick={handleBuySingle}
            className="w-full sm:flex-1 py-2 px-3 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs rounded-lg shadow-xs transition-all active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">shopping_bag</span>
            <span>{isPt ? 'Adicionar ao cesto' : 'Add to cart'}</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial py-2 px-3 bg-emerald-700/85 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[14px]">chat</span>
            <span>{isPt ? 'Falar no WhatsApp' : 'WhatsApp'}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyProductLink}
            className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-mono rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            title={isPt ? 'Copiar link deste produto' : 'Copy product link'}
          >
            <span className="material-symbols-outlined text-[14px]">
              {copiedLinkIndex === itemKey ? 'check' : 'link'}
            </span>
            <span>{copiedLinkIndex === itemKey ? (isPt ? 'Copiado' : 'Copied') : 'Link'}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        ref={modalScrollRef}
        className="bg-zinc-950 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border border-[#d4af37]/30 relative animate-scaleIn text-zinc-200"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 rounded-full hover:bg-zinc-900 cursor-pointer transition-colors z-20"
          aria-label="Fechar"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>

        {/* Hidden File Inputs & Canvas */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <input
          type="file"
          ref={productFileInputRef}
          accept="image/*"
          onChange={handleProductPhotoUpload}
          className="hidden"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* STEP: INPUT (Photo Analysis & Skin Questionnaire) */}
        {step === 'input' && (
          <div>
            {/* Header */}
            <div className="text-center mb-6 pr-6">
              <span className="font-['Geist'] text-[10px] font-bold text-[#d4af37] uppercase tracking-widest bg-[#d4af37]/15 px-3 py-1 rounded-full border border-[#d4af37]/40">
                {isPt ? 'Orientação Cosmética K-Beauty • Portugal & UE' : 'K-Beauty Cosmetic Advisor • EU'}
              </span>
              <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[28px] font-bold text-white mt-3 leading-snug">
                {isPt ? 'Análise Facial de Pele & Comparador K-Beauty' : 'AI Facial Skin Analysis & K-Beauty Comparator'}
              </h2>
              <p className="text-xs text-zinc-300 mt-1.5 max-w-lg mx-auto leading-relaxed">
                {isPt
                  ? 'Envie uma selfie facial, compare o seu creme atual lado a lado ou responda ao questionário para receber uma rotina K-beauty personalizada. Orientação cosmética, não diagnóstico médico.'
                  : 'Upload a selfie, compare your current product side by side, or take the questionnaire to receive a tailored K-beauty routine. Cosmetic guidance, not medical diagnosis.'}
              </p>
            </div>

            {/* Toast for Reopened / Revisited Analysis */}
            {revisitedToast && (
              <div className="mb-4 p-3 bg-emerald-950/90 text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border border-emerald-700/50 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-emerald-400">history</span>
                  <span>{revisitedToast}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRevisitedToast(null)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                  aria-label="Fechar aviso"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            )}

            {/* Point 9: Toast for Customer Data Deletion */}
            {dataDeletedToast && (
              <div className="mb-4 p-3 bg-rose-950/90 text-rose-200 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border border-rose-500/50 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-rose-400">delete_forever</span>
                  <span>
                    {isPt
                      ? 'Todos os seus dados locais, consentimentos e histórico foram eliminados definitivamente deste dispositivo.'
                      : 'All your local data, consents, and history were permanently deleted from this device.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDataDeletedToast(false)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                  aria-label="Fechar aviso"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            )}

            {/* Point 9: Privacy controls & visible data deletion button */}
            <div className="flex flex-wrap items-center justify-between text-[11px] mb-3 px-1 text-zinc-400">
              <span className="font-mono text-zinc-400">
                {isPt ? 'RGPD: Dados locais no seu navegador • Envio para Google Gemini API (plano a confirmar)' : 'GDPR: Local storage on your device • Sent to Google Gemini API (plan to be confirmed)'}
              </span>
              <button
                type="button"
                id="btn-delete-all-user-data"
                onClick={handleDeleteAllUserData}
                className="text-rose-400 hover:text-rose-300 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                title={isPt ? 'Eliminar todos os dados deste dispositivo' : 'Delete all data from device'}
              >
                <span className="material-symbols-outlined text-[14px]">delete</span>
                <span>{isPt ? 'Apagar Todos os Meus Dados e Conversas' : 'Delete All My Data & Chats'}</span>
              </button>
            </div>

            {/* Mode Switcher Tabs (4 Modes) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 bg-zinc-900/90 p-1 rounded-xl border border-white/10 mb-6 gap-1">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('photo');
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'photo'
                    ? 'bg-[#d4af37] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">photo_camera</span>
                <span className="truncate">{isPt ? '1. Análise Facial' : '1. Facial Scan'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('product');
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'product'
                    ? 'bg-[#d4af37] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">compare</span>
                <span className="truncate">{isPt ? '2. Comparar Creme' : '2. Compare Cream'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('quiz');
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-[#d4af37] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">quiz</span>
                <span className="truncate">{isPt ? '3. Questionário' : '3. Questionnaire'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('history');
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer relative ${
                  activeTab === 'history'
                    ? 'bg-[#d4af37] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">history</span>
                <span className="truncate">{isPt ? '4. Anteriores' : '4. Previous'}</span>
                {pastAnalyses.length > 0 && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      activeTab === 'history'
                        ? 'bg-black text-[#d4af37]'
                        : 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                    }`}
                  >
                    {pastAnalyses.length}
                  </span>
                )}
              </button>
            </div>

            {/* TAB 1: PHOTO ANALYSIS & CAMERA UPLOAD */}
            {activeTab === 'photo' && (
              <div className="space-y-4 mb-6">
                {/* Explicit RGPD + Age 16+ Consent Gate (Shown whenever no photo is currently displayed) */}
                {!photoPreview && !isCameraActive && (
                  <div
                    className={`p-3.5 rounded-xl border transition-colors text-xs space-y-2 ${
                      hasPhotoConsent
                        ? 'bg-emerald-950/20 border-emerald-500/35 text-zinc-200'
                        : consentPromptWarning
                        ? 'bg-amber-950/35 border-amber-500/60 text-amber-100'
                        : 'bg-zinc-900/90 border-white/15 text-zinc-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#d4af37]">
                      <span>{isPt ? 'Maiores de 16 anos · Orientação cosmética' : 'Aged 16+ · Cosmetic guidance'}</span>
                      <span className="text-emerald-400">
                        {isPt
                          ? 'Sem armazenamento pela Seoul Glow · Sem identificação facial'
                          : 'Zero storage by Seoul Glow · No facial identification'}
                      </span>
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={hasPhotoConsent}
                        onChange={(e) => recordConsentLog(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-white/30 bg-zinc-950 accent-[#d4af37] shrink-0 cursor-pointer"
                      />
                      <span className="leading-relaxed text-[11px] sm:text-xs text-zinc-200">
                        {isPt ? (
                          <>
                            Confirmo ter <strong>mais de 16 anos</strong> e autorizo a <strong>análise visual de pele</strong> para estimativa cosmética de sinais observáveis (textura e tom aparente).
                            A fotografia é transmitida à <strong>Google Gemini API</strong> para inferência. A política de registos e retenção por parte do fornecedor depende dos termos da Google Cloud Platform (<strong>plano comercial da API: a confirmar</strong> se plano empresarial sem registos ou plano padrão). A Seoul Glow <strong>não guarda a fotografia em servidores, disco ou base de dados</strong>. Os resultados e respostas são mantidos temporariamente no <strong>armazenamento local (localStorage) deste dispositivo</strong>, podendo apagá-los a qualquer momento pelo botão "Apagar Todos os Meus Dados e Conversas". Não constitui biometria nem diagnóstico médico. Consulte a{' '}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setLegalModal('privacy');
                              }}
                              className="text-[#d4af37] underline font-semibold cursor-pointer"
                            >
                              Política de Privacidade
                            </button>.
                          </>
                        ) : (
                          <>
                            I confirm I am <strong>16 or older</strong> and authorize temporary cosmetic visual
                            estimation. This photo is <strong>never used for facial identification</strong>,{' '}
                            <strong>never stored by Seoul Glow</strong>, and processed ephemerally via confidential AI
                            API without public model training. See our{' '}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setLegalModal('privacy');
                              }}
                              className="text-[#d4af37] underline font-semibold cursor-pointer"
                            >
                              Privacy Policy
                            </button>
                            .
                          </>
                        )}
                      </span>
                    </label>

                    {consentPromptWarning && !hasPhotoConsent && (
                      <p className="text-[11px] text-amber-300 font-semibold flex items-center gap-1.5 pt-0.5">
                        <span className="material-symbols-outlined text-[15px]">info</span>
                        <span>
                          {isPt
                            ? 'Assinale a confirmação acima para ativar a câmara ou carregar uma fotografia.'
                            : 'Please check the consent box above before opening the camera or uploading a photo.'}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                {/* Live Camera View */}
                {isCameraActive ? (
                  <div className="rounded-2xl overflow-hidden border-2 border-[#d4af37] bg-zinc-950 shadow-2xl">
                    {/* Top Camera Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-zinc-950 border-b border-white/10 text-[10px] font-mono text-zinc-300">
                      <span className="flex items-center gap-1.5 font-bold">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isVideoPlaying ? 'bg-emerald-500 animate-ping' : 'bg-amber-400 animate-pulse'
                          }`}
                        />
                        <span className={isVideoPlaying ? 'text-emerald-400' : 'text-amber-300'}>
                          {isVideoPlaying
                            ? isPt
                              ? 'CÂMARA ATIVA (LUZ NATURAL RECOMENDADA)'
                              : 'CAMERA ONLINE'
                            : isPt
                            ? 'A LIGAR CÂMARA DO DISPOSITIVO...'
                            : 'CONNECTING CAMERA...'}
                        </span>
                      </span>

                      <div className="flex items-center gap-2">
                        {videoResolution && (
                          <span className="text-[#d4af37] font-semibold hidden sm:inline">
                            [{videoResolution.width}x{videoResolution.height}px]
                          </span>
                        )}

                        {videoDevices.length > 1 && (
                          <select
                            value={selectedDeviceId}
                            onChange={(e) => startCamera(e.target.value)}
                            className="bg-zinc-900 text-zinc-200 border border-[#d4af37]/40 rounded-md px-2 py-0.5 text-[10px] font-sans focus:outline-hidden cursor-pointer max-w-[165px] truncate"
                            title={isPt ? 'Selecionar câmara' : 'Select camera'}
                          >
                            {videoDevices.map((dev, idx) => (
                              <option key={dev.deviceId || idx} value={dev.deviceId} className="bg-zinc-900 text-white">
                                {dev.label || `${isPt ? 'Câmara' : 'Camera'} ${idx + 1}`}
                              </option>
                            ))}
                          </select>
                        )}

                        <button
                          type="button"
                          onClick={() => setIsMirrored((prev) => !prev)}
                          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 cursor-pointer flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[13px]">flip</span>
                          <span className="hidden sm:inline">{isPt ? 'Espelho' : 'Mirror'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Video Feed Viewport */}
                    <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] min-h-[280px] sm:min-h-[340px] bg-black flex items-center justify-center overflow-hidden">
                      <video
                        ref={attachVideoRef}
                        autoPlay
                        playsInline
                        muted
                        onLoadedMetadata={(e) => {
                          const v = e.currentTarget;
                          if (v.videoWidth > 0) {
                            setVideoResolution({ width: v.videoWidth, height: v.videoHeight });
                          }
                          v.play()
                            .then(() => {
                              setIsVideoPlaying(true);
                              setIsCameraLoading(false);
                            })
                            .catch(() => {});
                        }}
                        onPlaying={() => {
                          setIsVideoPlaying(true);
                          setIsCameraLoading(false);
                          if (videoRef.current && videoRef.current.videoWidth > 0) {
                            setVideoResolution({
                              width: videoRef.current.videoWidth,
                              height: videoRef.current.videoHeight,
                            });
                          }
                        }}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${
                          isMirrored ? '-scale-x-100' : ''
                        } ${isVideoPlaying ? 'opacity-100' : 'opacity-40'}`}
                      />

                      {(isCameraLoading || !isVideoPlaying) && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 z-10 p-4 text-center">
                          <span className="w-10 h-10 border-3 border-zinc-700 border-t-[#d4af37] rounded-full animate-spin mb-3" />
                          <p className="text-xs font-semibold text-white">
                            {isPt ? 'A ativar a câmara do dispositivo...' : 'Activating device camera...'}
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-1 max-w-xs">
                            {isPt
                              ? 'Se o navegador apresentar um pedido no topo do ecrã, clique em "Permitir".'
                              : 'If prompted by your browser, click "Allow".'}
                          </p>
                        </div>
                      )}

                      {/* Framing Guide Overlay */}
                      <div className="absolute inset-0 pointer-events-none p-4 flex flex-col items-center justify-between">
                        <div className="w-full flex justify-between text-[#d4af37] font-mono text-xs">
                          <span>┌</span>
                          <span className="text-[9px] text-zinc-200 bg-black/65 px-2.5 py-0.5 rounded border border-white/10">
                            {isPt
                              ? 'ORIENTAÇÃO COSMÉTICA • SEM GUARDA PELA SEOUL GLOW'
                              : 'COSMETIC ESTIMATE • NO SEOUL GLOW STORAGE'}
                          </span>
                          <span>┐</span>
                        </div>

                        <div className="w-40 h-52 sm:w-48 sm:h-60 border-2 border-dashed border-[#d4af37]/75 rounded-[48%] shadow-[0_0_25px_rgba(212,175,55,0.18)]" />

                        <div className="w-full flex items-end justify-between text-[#d4af37] font-mono text-xs">
                          <span>└</span>
                          <span className="text-[10px] font-mono text-[#d4af37] bg-black/75 px-3 py-0.5 rounded-full border border-[#d4af37]/30">
                            {isPt
                              ? 'De frente, luz natural, sem filtro e sem óculos'
                              : 'Face forward, natural light, no filters or glasses'}
                          </span>
                          <span>┘</span>
                        </div>
                      </div>
                    </div>

                    {/* Camera Action Bar */}
                    <div className="bg-zinc-950 border-t border-[#d4af37]/30 px-4 py-3.5 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={!isVideoPlaying}
                        className={`px-6 py-2.5 font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-2 transition-all ${
                          isVideoPlaying
                            ? 'bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] text-black shadow-[0_0_25px_rgba(212,175,55,0.4)] cursor-pointer hover:brightness-110 active:scale-95'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                        {isPt ? 'Capturar & Analisar Foto' : 'Capture & Analyze Photo'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          stopCamera();
                          fileInputRef.current?.click();
                        }}
                        className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs rounded-full border border-white/10 cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">upload_file</span>
                        {isPt ? 'Escolher Ficheiro' : 'Upload File'}
                      </button>

                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-semibold text-xs rounded-full border border-white/10 cursor-pointer transition-colors"
                      >
                        {isPt ? 'Cancelar' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                ) : photoPreview && photoAnalysis?.qualityOk === false ? (
                  /* Low Light / Blurry / Unclear Photo Gate */
                  <div className="p-5 bg-zinc-900/95 rounded-2xl border border-amber-500/50 text-center space-y-4 shadow-xl">
                    <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 flex items-center justify-center mx-auto">
                      <span className="material-symbols-outlined text-[26px]">wb_sunny</span>
                    </div>
                    <div className="space-y-1 max-w-md mx-auto">
                      <h4 className="font-['Playfair_Display'] text-lg font-bold text-white">
                        {isPt
                          ? 'Não conseguimos analisar bem esta foto. Tente com luz natural, sem filtros, de frente.'
                          : 'We could not analyze this photo clearly. Try natural lighting, no filters, facing forward.'}
                      </h4>
                      <p className="text-xs text-zinc-400">
                        {isPt
                          ? 'Para evitar estimativas imprecisas, não geramos resultados quando a imagem está demasiado escura, com excesso de reflexo ou desfocada.'
                          : 'To avoid inaccurate estimates, we do not generate results when the image is too dark, overexposed, or blurry.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-4 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                        <span>{isPt ? 'Tentar novamente com câmara' : 'Retry with camera'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleTriggerFileSelect}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-white/10 cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">upload_file</span>
                        <span>{isPt ? 'Escolher outra foto' : 'Choose another photo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleResetPhoto();
                          setActiveTab('quiz');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs border border-white/10 cursor-pointer"
                      >
                        {isPt ? 'Usar apenas o Questionário' : 'Use Questionnaire instead'}
                      </button>
                    </div>
                  </div>
                ) : photoPreview ? (
                  /* Analyzed Photo & Qualitative Visual Map (Zero Text Overlapping Face) */
                  <div className="p-4 sm:p-5 bg-zinc-900/95 rounded-2xl border border-[#d4af37]/45 shadow-xl space-y-4">
                    {/* Top Bar — Confidence Level & Non-Medical Cosmetic Framing */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#d4af37] uppercase tracking-wider">
                          {photoAnalysis?.modelUsed || (isPt ? 'Análise Visual por IA' : 'AI Visual Skin Analysis')}
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
                            photoAnalysis?.confidenceLevel === 'high'
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/40'
                              : photoAnalysis?.confidenceLevel === 'limited'
                              ? 'bg-amber-950/70 text-amber-200 border-amber-600/50'
                              : 'bg-zinc-950 text-[#d4af37] border-[#d4af37]/35'
                          }`}
                        >
                          {photoAnalysis?.confidenceLevel === 'high'
                            ? isPt
                              ? 'Estimativa com confiança alta'
                              : 'High-confidence estimate'
                            : photoAnalysis?.confidenceLevel === 'limited'
                            ? isPt
                              ? 'Estimativa com confiança limitada'
                              : 'Limited-confidence estimate'
                            : isPt
                            ? 'Estimativa com confiança moderada'
                            : 'Moderate-confidence estimate'}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-300 bg-zinc-950 px-2.5 py-0.5 rounded border border-white/10">
                        {isPt
                          ? 'Orientação cosmética, não diagnóstico médico'
                          : 'Cosmetic guidance, not medical diagnosis'}
                      </span>
                    </div>

                    {/* Pre-Result Photo Validation Checklist & Honest Limitation Disclosure */}
                    {photoAnalysis && (
                      <div className="p-3 bg-zinc-950/90 rounded-xl border border-white/10 text-[11px] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#d4af37] font-bold">
                            {isPt
                              ? 'Verificação da Fotografia Antes da Recomendação'
                              : 'Pre-Recommendation Photo Quality Check'}
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {isPt
                              ? 'A qualidade da captura influencia a observação'
                              : 'Capture conditions affect visual estimates'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[10px] font-mono">
                          {[
                            {
                              ok: photoAnalysis.photoValidation?.lightingOk !== false,
                              label: isPt ? 'Luz suficiente' : 'Lighting',
                            },
                            {
                              ok: photoAnalysis.photoValidation?.frontalPoseOk !== false,
                              label: isPt ? 'Rosto de frente' : 'Frontal pose',
                            },
                            {
                              ok: photoAnalysis.photoValidation?.noFilterOrHeavyMakeup !== false,
                              label: isPt ? 'Sem filtro visível' : 'No heavy filter',
                            },
                            {
                              ok:
                                photoAnalysis.photoValidation?.zonesVisibleOk !== false &&
                                !photoAnalysis.photoValidation?.hasGlasses,
                              label: photoAnalysis.photoValidation?.hasGlasses
                                ? isPt
                                  ? 'Óculos detetados'
                                  : 'Glasses detected'
                                : isPt
                                ? 'Zonas visíveis'
                                : 'Zones clear',
                            },
                            {
                              ok: photoAnalysis.photoValidation?.sharpnessOk !== false,
                              label: isPt ? 'Nitidez' : 'Sharpness',
                            },
                          ].map((chk, idx) => (
                            <div
                              key={idx}
                              className={`px-2 py-1 rounded border flex items-center justify-between gap-1 ${
                                chk.ok
                                  ? 'bg-emerald-950/25 border-emerald-700/30 text-zinc-200'
                                  : 'bg-amber-950/35 border-amber-600/40 text-amber-200'
                              }`}
                            >
                              <span className="truncate">{chk.label}</span>
                              <span>{chk.ok ? '✓' : '!'}</span>
                            </div>
                          ))}
                        </div>

                        {((isPt
                          ? photoAnalysis.limitationReasonsPt
                          : photoAnalysis.limitationReasonsEn) || []
                        ).length > 0 && (
                          <p className="text-[11px] text-zinc-300 leading-relaxed">
                            {(
                              (isPt
                                ? photoAnalysis.limitationReasonsPt
                                : photoAnalysis.limitationReasonsEn) || []
                            ).join(' ')}
                          </p>
                        )}

                        {(photoAnalysis.confidenceLevel !== 'high' ||
                          photoAnalysis.photoValidation?.hasGlasses ||
                          photoAnalysis.photoValidation?.lightingOk === false ||
                          photoAnalysis.photoValidation?.sharpnessOk === false) && (
                          <p className="text-[10.5px] text-amber-200/90 leading-relaxed">
                            {isPt
                              ? 'Para melhorar a estimativa, recomendamos uma fotografia de frente, com luz natural, sem filtro, sem óculos e sem maquilhagem.'
                              : 'To improve this estimate, we recommend a front-facing photo in natural light, without filters, glasses, or makeup.'}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      {/* Left Column: Clean Face Photo + Legend Outside Photo */}
                      <div className="md:col-span-5 space-y-2">
                        <div className="relative rounded-xl overflow-hidden border border-[#d4af37]/40 bg-black aspect-square max-w-[270px] mx-auto md:max-w-none shadow-lg">
                          <img
                            src={photoPreview}
                            alt={isPt ? 'Fotografia analisada' : 'Analyzed photo'}
                            className="w-full h-full object-cover"
                          />

                          {/* Subtle Guide Contours */}
                          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" viewBox="0 0 100 100">
                            <ellipse cx="50" cy="50" rx="34" ry="42" fill="none" stroke="#d4af37" strokeWidth="0.5" strokeDasharray="2,2" />
                          </svg>

                          {/* Interactive Zone Pins (T, B, O, Q) */}
                          {(photoAnalysis?.zones || []).map((zone) => {
                            const isSelected = selectedZone?.id === zone.id || activeZonePin === zone.id;
                            const pinLetter =
                              zone.id === 't-zone' ? 'T' : zone.id === 'cheeks' ? 'B' : zone.id === 'periorbital' ? 'O' : 'Q';
                            return (
                              <button
                                key={zone.id}
                                type="button"
                                onClick={() => {
                                  setSelectedZone(zone);
                                  setActiveZonePin(zone.id);
                                }}
                                style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                                className={`absolute -translate-x-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer transition-transform z-20 ${
                                  isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                                }`}
                                title={isPt ? zone.namePt || zone.name : zone.name}
                              >
                                <span className="relative flex h-5 w-5 items-center justify-center">
                                  <span
                                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                                      zone.score >= 75 ? 'bg-emerald-400' : zone.score >= 63 ? 'bg-amber-400' : 'bg-rose-400'
                                    }`}
                                  />
                                  <span
                                    className={`relative inline-flex items-center justify-center rounded-full h-4.5 w-4.5 text-[9px] font-mono font-bold text-black border border-white shadow-xs ${
                                      zone.score >= 75 ? 'bg-emerald-400' : zone.score >= 63 ? 'bg-amber-400' : 'bg-rose-400'
                                    }`}
                                  >
                                    {pinLetter}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Instruction & Legend Outside the Photo */}
                        <div className="bg-zinc-950/90 border border-white/10 rounded-xl p-2.5 text-[10px] text-zinc-300 space-y-1">
                          <p className="font-semibold text-[#d4af37] text-center">
                            {isPt
                              ? 'Toque nos marcadores para ver a estimativa por zona:'
                              : 'Tap markers to view each zone estimate:'}
                          </p>
                          <p className="font-mono text-zinc-400 text-center leading-relaxed">
                            {isPt
                              ? 'T = Testa e nariz · B = Bochechas · O = Contorno dos olhos · Q = Queixo'
                              : 'T = Forehead & nose · B = Cheeks · O = Eye contour · Q = Chin'}
                          </p>
                        </div>
                      </div>

                      {/* Right Column: Qualitative Zones & Estimated Indicators */}
                      <div className="md:col-span-7 space-y-3">
                        <div className="flex bg-zinc-950 p-1 rounded-xl border border-white/10 text-xs">
                          <button
                            type="button"
                            onClick={() => setActiveBiometricTab('zones')}
                            className={`flex-1 py-1.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              activeBiometricTab === 'zones'
                                ? 'bg-[#d4af37] text-black shadow-xs'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">face</span>
                            <span>{isPt ? 'Zonas Faciais' : 'Facial Zones'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveBiometricTab('biomarkers')}
                            className={`flex-1 py-1.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                              activeBiometricTab === 'biomarkers'
                                ? 'bg-[#d4af37] text-black shadow-xs'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">tune</span>
                            <span>{isPt ? 'Indicadores Estimados' : 'Estimated Indicators'}</span>
                          </button>
                        </div>

                        {/* TAB A: ZONES (Qualitative — No Zone %) */}
                        {activeBiometricTab === 'zones' && (
                          <div className="space-y-2.5">
                            {selectedZone && (
                              <div className="bg-zinc-950 p-3 rounded-xl border border-[#d4af37]/30 text-xs space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-white flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
                                    {isPt ? selectedZone.namePt || selectedZone.name : selectedZone.name}
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                                      selectedZone.score >= 75
                                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                        : selectedZone.score >= 63
                                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                        : 'bg-rose-950 text-rose-300 border border-rose-800'
                                    }`}
                                  >
                                    {isPt
                                      ? selectedZone.statusPt ||
                                        (selectedZone.score >= 75 ? 'Bom' : selectedZone.score >= 63 ? 'Moderado' : 'A melhorar')
                                      : selectedZone.status}
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-300 leading-relaxed">
                                  {isPt ? selectedZone.findingPt || selectedZone.finding : selectedZone.finding}
                                </p>

                                {(isPt ? selectedZone.limitationNotePt : selectedZone.limitationNoteEn) && (
                                  <p className="text-[10.5px] text-amber-200/90 leading-relaxed">
                                    {isPt ? selectedZone.limitationNotePt : selectedZone.limitationNoteEn}
                                  </p>
                                )}

                                <div className="pt-2 border-t border-white/10 space-y-1.5 text-[10.5px]">
                                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono">
                                    <span className="text-zinc-400">
                                      {isPt ? 'Ingrediente a considerar:' : 'Ingredient to consider:'}
                                    </span>
                                    <span className="text-[#d4af37] font-bold">{selectedZone.primaryActive}</span>
                                  </div>
                                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                                    {isPt
                                      ? 'Pode ser útil em rotinas destinadas a melhorar a aparência superficial e o conforto. A tolerância varia de pessoa para pessoa.'
                                      : 'May be helpful in routines aimed at supporting surface appearance and comfort. Individual tolerance varies.'}
                                  </p>
                                  {selectedZone.alternativeActives && selectedZone.alternativeActives.length > 0 && (
                                    <p className="text-[10px] text-zinc-300 leading-relaxed">
                                      <span className="font-mono text-zinc-400">
                                        {isPt ? 'Alternativas & pilares: ' : 'Complementary options: '}
                                      </span>
                                      {selectedZone.alternativeActives.join(' · ')}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-1.5">
                              {(photoAnalysis?.zones || []).map((zone) => {
                                const isSelected = selectedZone?.id === zone.id;
                                const qualLabel = isPt
                                  ? zone.statusPt ||
                                    (zone.score >= 75 ? 'Bom' : zone.score >= 63 ? 'Moderado' : 'A melhorar')
                                  : zone.score >= 75
                                  ? 'Good'
                                  : zone.score >= 63
                                  ? 'Moderate'
                                  : 'To improve';
                                return (
                                  <button
                                    key={zone.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedZone(zone);
                                      setActiveZonePin(zone.id);
                                    }}
                                    className={`p-2 rounded-lg text-left text-[11px] border transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#d4af37]/15 border-[#d4af37] text-white font-bold'
                                        : 'bg-zinc-950/70 border-white/5 text-zinc-400 hover:text-white'
                                    }`}
                                  >
                                    <div className="flex justify-between items-center gap-1">
                                      <span className="truncate">{isPt ? zone.namePt || zone.name : zone.name}</span>
                                      <span className="font-mono text-[10px] text-[#d4af37] shrink-0">{qualLabel}</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* TAB B: QUALITATIVE ESTIMATED INDICATORS */}
                        {activeBiometricTab === 'biomarkers' && (
                          <div className="space-y-2">
                            {(photoAnalysis?.biomarkers || []).map((bio, idx) => {
                              const statusPtLabel =
                                bio.status === 'optimal'
                                  ? isPt
                                    ? 'Bom'
                                    : 'Good'
                                  : bio.status === 'moderate'
                                  ? isPt
                                    ? 'Moderado'
                                    : 'Moderate'
                                  : isPt
                                  ? 'A melhorar'
                                  : 'To improve';
                              return (
                                <div
                                  key={idx}
                                  className="bg-zinc-950 p-2.5 rounded-xl border border-white/5 text-[11px] space-y-1.5"
                                >
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="font-semibold text-zinc-200">
                                      {isPt ? bio.namePt || bio.name : bio.name}
                                    </span>
                                    <span className="font-mono font-bold text-[#d4af37]">{bio.value}</span>
                                  </div>
                                  <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-700 ${
                                        bio.status === 'optimal'
                                          ? 'bg-emerald-400'
                                          : bio.status === 'moderate'
                                          ? 'bg-amber-400'
                                          : 'bg-rose-400'
                                      }`}
                                      style={{
                                        width:
                                          bio.status === 'optimal'
                                            ? '84%'
                                            : bio.status === 'moderate'
                                            ? '62%'
                                            : '38%',
                                      }}
                                    />
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                                    <span>{isPt ? 'Estimativa visual' : 'Visual estimate'}</span>
                                    <span className="text-zinc-300">{statusPtLabel}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Retake & File Action Buttons */}
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleTriggerFileSelect}
                            className="flex-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium text-zinc-200 rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[14px]">file_upload</span>
                            {isPt ? 'Mudar Fotografia' : 'Change Photo'}
                          </button>
                          <button
                            type="button"
                            onClick={startCamera}
                            className="flex-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium text-zinc-200 rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[14px]">photo_camera</span>
                            {isPt ? 'Usar Câmara' : 'Use Camera'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Cosmetic Summary, User Confirmation Loop & Immediate Routine CTA */}
                    {photoAnalysis && (
                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-white/10 text-xs text-zinc-300 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-emerald-400 flex items-center gap-1.5 font-mono text-[11px] uppercase">
                            <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
                            {isPt ? 'Resumo da sua estimativa cosmética' : 'Your Cosmetic Estimate Summary'}
                          </strong>
                          <span className="text-[11px] font-mono text-[#d4af37] font-bold">
                            {photoAnalysis.skinTypeDetected}
                          </span>
                        </div>

                        <p className="text-zinc-200 leading-relaxed">{photoAnalysis.aiAnalysisSummary}</p>

                        {(photoAnalysis.rednessCautionPt ||
                          photoAnalysis.rednessSensitivityLevel !== 'Calm') && (
                          <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-500/40 text-[11px] text-amber-100 leading-relaxed">
                            {isPt
                              ? photoAnalysis.rednessCautionPt ||
                                'Vermelhidão aparente na imagem; se for persistente, dolorosa ou acompanhada de desconforto, procure aconselhamento profissional.'
                              : photoAnalysis.rednessCautionEn ||
                                'Apparent redness in the image; if persistent, painful, or accompanied by discomfort, seek professional advice.'}
                          </div>
                        )}

                        <div>
                          <span className="text-[10px] font-mono uppercase text-zinc-400 block mb-1.5 font-semibold">
                            {isPt
                              ? 'Ingredientes e pilares a considerar (nenhum ativo isolado resolve tudo):'
                              : 'Ingredients & pillars to consider (no single active solves everything):'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {(photoAnalysis.recommendedIngredients || []).map((ing, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 bg-[#d4af37]/15 text-[#d4af37] rounded text-[10px] font-mono border border-[#d4af37]/25 font-medium"
                              >
                                {ing}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Interactive User Confirmation Loop */}
                        <div className="pt-2.5 border-t border-white/10 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-white">
                              {isPt ? 'A análise está correta?' : 'Does this observation match your skin?'}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {isPt
                                ? 'A sua resposta ajusta a recomendação final'
                                : 'Your feedback refines the routine'}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: 'yes', labelPt: 'Sim', labelEn: 'Yes' },
                                { id: 'partial', labelPt: 'Parcialmente', labelEn: 'Partially' },
                                { id: 'unsure', labelPt: 'Não tenho a certeza', labelEn: 'Not sure' },
                              ] as const
                            ).map((opt) => {
                              const active = userConfirmation === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setUserConfirmation(opt.id)}
                                  className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#f3e5ab]'
                                      : 'bg-zinc-900 border-white/10 text-zinc-300 hover:text-white'
                                  }`}
                                >
                                  {isPt ? opt.labelPt : opt.labelEn}
                                </button>
                              );
                            })}
                          </div>
                          {(userConfirmation === 'partial' || userConfirmation === 'unsure') && (
                            <p className="text-[11px] text-zinc-300 leading-relaxed">
                              {isPt ? (
                                <>
                                  Vamos dar prioridade ao que sente na pele e manter fórmulas suaves. Pode também rever o{' '}
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('quiz')}
                                    className="text-[#d4af37] underline font-semibold cursor-pointer"
                                  >
                                    2. Questionário de Pele
                                  </button>{' '}
                                  antes de gerar a rotina.
                                </>
                              ) : (
                                <>
                                  We will prioritize your questionnaire answers and keep gentle formulas. You can review{' '}
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('quiz')}
                                    className="text-[#d4af37] underline font-semibold cursor-pointer"
                                  >
                                    2. Skin Questionnaire
                                  </button>{' '}
                                  before generating your routine.
                                </>
                              )}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={handleStartAnalysis}
                          className="w-full mt-2 py-3 bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] hover:brightness-105 text-black font-['Plus_Jakarta_Sans'] text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                          {isPt
                            ? 'Transformar Análise em Rotina Passo a Passo'
                            : 'Turn Analysis into Step-by-Step Routine'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Upload Dropzone & Camera Buttons (Gated by Explicit Consent) */
                  <div className="space-y-3">
                    <div
                      onClick={handleTriggerFileSelect}
                      className={`border-2 border-dashed rounded-2xl p-6 sm:p-7 text-center transition-all ${
                        hasPhotoConsent
                          ? 'border-[#d4af37]/45 hover:border-[#d4af37] bg-zinc-900/60 hover:bg-zinc-900 cursor-pointer group'
                          : 'border-white/15 bg-zinc-900/35 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="w-13 h-13 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-3">
                        <span className="material-symbols-outlined text-[28px]">add_a_photo</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1">
                        {isPt ? 'Carregar uma Selfie ou Fotografia de Rosto' : 'Upload a Selfie or Facial Photo'}
                      </h4>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        {isPt
                          ? 'Tire a foto de frente, com luz natural e sem filtros. A imagem não é guardada após a análise.'
                          : 'Face forward in natural light without filters. Your photo is deleted right after analysis.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        id="btn-open-camera"
                        onClick={startCamera}
                        className={`flex-1 py-3 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs ${
                          hasPhotoConsent
                            ? 'bg-zinc-900 hover:bg-zinc-800 text-[#d4af37] border border-[#d4af37]/35 cursor-pointer'
                            : 'bg-zinc-900/50 text-zinc-500 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                        {isPt ? 'Abrir Câmara do Dispositivo' : 'Open Device Camera'}
                      </button>

                      <button
                        type="button"
                        id="btn-upload-file"
                        onClick={handleTriggerFileSelect}
                        className={`flex-1 py-3 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs ${
                          hasPhotoConsent
                            ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 cursor-pointer'
                            : 'bg-zinc-900/50 text-zinc-500 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">upload_file</span>
                        {isPt ? 'Escolher Fotografia' : 'Select Photo'}
                      </button>
                    </div>

                    {cameraError && (
                      <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-800/50 p-2.5 rounded-lg text-center">
                        {cameraError}
                      </p>
                    )}

                    {/* Quick Sample Photos */}
                    <div className="pt-2">
                      <span className="text-[11px] font-mono uppercase text-zinc-400 block mb-2 font-bold">
                        {isPt ? 'Ou testar com uma foto de demonstração:' : 'Or test with a demo photo:'}
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {DEMO_PHOTOS.map((demo) => (
                          <button
                            key={demo.id}
                            type="button"
                            onClick={() => {
                              if (!requireConsentBeforePhoto()) return;
                              processPhoto(demo.url);
                            }}
                            className={`p-2 rounded-xl border text-left transition-all flex flex-col items-center ${
                              hasPhotoConsent
                                ? 'bg-zinc-900 hover:bg-zinc-850 border-white/10 hover:border-[#d4af37]/50 cursor-pointer group'
                                : 'bg-zinc-900/40 border-white/5 opacity-65 cursor-not-allowed'
                            }`}
                          >
                            <img
                              src={demo.url}
                              alt={demo.labelPt}
                              className="w-12 h-12 rounded-lg object-cover mb-1.5 border border-white/10"
                            />
                            <span className="text-[10px] font-semibold text-zinc-300 text-center line-clamp-1">
                              {isPt ? demo.labelPt : demo.labelEn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PRODUCT SIDE-BY-SIDE COMPARATOR (User Uploaded Photo vs Suggested K-Beauty Parallel) */}
            {activeTab === 'product' && (
              <div className="space-y-4 mb-6">
                {uploadedProductPhoto && productComparisonRecord && matchedKBeautyProduct ? (
                  <div className="space-y-4 animate-scale-in-subtle">
                    <ProductSideBySideComparison
                      userUploadedPhoto={uploadedProductPhoto}
                      userProductName={uploadedProductLabel || undefined}
                      parallelRecord={productComparisonRecord}
                      suggestedProduct={matchedKBeautyProduct}
                      onAddToCart={(prod) => {
                        onAddToCart(prod);
                        setSingleAddedToast(
                          isPt
                            ? `${prod.name} adicionado ao cesto!`
                            : `${prod.name} added to cart!`
                        );
                        setTimeout(() => setSingleAddedToast(null), 3000);
                      }}
                      onInspectProduct={onInspectProduct}
                      onClearUploadedPhoto={() => {
                        setUploadedProductPhoto(null);
                        setProductComparisonRecord(null);
                        setMatchedKBeautyProduct(null);
                        setUploadedProductLabel('');
                      }}
                      onExportPdf={handleExportPdfReport}
                      isExportingPdf={isExportingPdf}
                      onShareResult={() => setIsShareModalOpen(true)}
                    />

                    {/* Bridge action: Generate full personalized routine or continue */}
                    <div className="p-4 bg-zinc-900/90 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-bold text-white block">
                          {isPt
                            ? 'Deseja transformar este cuidado numa rotina completa?'
                            : 'Want to turn this into a complete step-by-step routine?'}
                        </span>
                        <span className="text-zinc-400 text-[11px]">
                          {isPt
                            ? 'Combinamos este equivalente com limpeza suave e proteção solar SPF 50+ adaptada a Portugal.'
                            : 'We pair this equivalent with gentle cleansing and UV protection suited to your skin.'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleStartAnalysis}
                        className="px-5 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-98 cursor-pointer shrink-0"
                      >
                        {isPt ? 'Gerar Rotina Completa' : 'Build Complete Routine'}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Upload Product Bottle / Packaging Photo Dropzone */
                  <div className="space-y-4">
                    <div className="bg-zinc-900/60 p-4 rounded-2xl border border-white/10 text-xs space-y-2">
                      <div className="flex items-center gap-2 text-[#d4af37] font-mono font-bold uppercase text-[11px]">
                        <span className="material-symbols-outlined text-[18px]">photo_camera_back</span>
                        <span>{isPt ? 'Comparador Visual Lado a Lado' : 'Visual Side-by-Side Comparator'}</span>
                      </div>
                      <p className="text-zinc-300 text-[11.5px] leading-relaxed">
                        {isPt
                          ? 'Envie uma fotografia do frasco, bisnaga ou rótulo do creme que usa atualmente (farmácia, perfumaria ou supermercado). O sistema analisa a embalagem e apresenta lado a lado a alternativa coreana correspondente com textura mais leve e sensorial Glass Skin.'
                          : 'Upload a photo of your current cream, serum, or lotion packaging. We analyze the bottle and present the corresponding K-Beauty parallel side by side.'}
                      </p>
                    </div>

                    <div
                      onClick={handleTriggerProductFileSelect}
                      className="border-2 border-dashed border-[#d4af37]/45 hover:border-[#d4af37] bg-zinc-900/60 hover:bg-zinc-900 p-6 sm:p-7 rounded-2xl text-center transition-all cursor-pointer group"
                    >
                      <div className="w-13 h-13 rounded-full bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-[28px]">inventory_2</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1">
                        {isPt ? 'Fotografar ou Carregar Frasco de Produto' : 'Photograph or Upload Product Bottle'}
                      </h4>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        {isPt
                          ? 'Tire uma foto ao frasco do seu produto atual com iluminação direta e rótulo visível.'
                          : 'Snap a photo of your current bottle with direct lighting and visible label.'}
                      </p>
                      {isAnalyzingProduct && (
                        <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#d4af37] font-mono">
                          <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-700 border-t-[#d4af37] animate-spin" />
                          <span>{isPt ? 'A ler embalagem e fórmula...' : 'Scanning label and formula...'}</span>
                        </div>
                      )}
                    </div>

                    {productMatchError && (
                      <div className="p-3 bg-amber-950/40 border border-amber-800/50 rounded-xl text-amber-200 text-xs">
                        {productMatchError}
                      </div>
                    )}

                    {/* Or Type/Search current product */}
                    <div className="bg-zinc-900/80 p-3.5 rounded-2xl border border-white/10 space-y-2">
                      <label className="block text-[11px] font-mono text-zinc-300 font-bold uppercase">
                        {isPt ? 'Ou digite o nome do produto que usa:' : 'Or type the name of your product:'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={uploadedProductLabel}
                          onChange={(e) => handleQueryProductChange(e.target.value)}
                          placeholder={isPt ? 'Ex.: Cicaplast, CeraVe Loção, Minéral 89...' : 'e.g., Cicaplast, CeraVe Lotion, Mineral 89...'}
                          className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-[#d4af37]"
                        />
                        <button
                          type="button"
                          onClick={() => handleQueryProductChange(uploadedProductLabel)}
                          className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-[#d4af37] border border-[#d4af37]/30 text-xs font-bold rounded-xl cursor-pointer"
                        >
                          {isPt ? 'Comparar' : 'Compare'}
                        </button>
                      </div>
                    </div>

                    {/* Quick Preset Samples to Test Immediately */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block font-bold">
                        {isPt ? 'Exemplos comuns em Portugal para testar a comparação:' : 'Common products to test comparison:'}
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {SAMPLE_BOTTLE_PRESETS.map((sample, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSelectSampleProduct(sample)}
                            className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-white/10 hover:border-[#d4af37]/50 rounded-xl text-left transition-all flex items-center gap-2 cursor-pointer group"
                          >
                            <img
                              src={sample.photoUrl}
                              alt={sample.label}
                              className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="text-[9.5px] font-mono text-[#d4af37] block truncate">
                                {sample.brand}
                              </span>
                              <strong className="text-[11px] text-zinc-200 block truncate group-hover:text-white">
                                {sample.label}
                              </strong>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SKIN QUESTIONNAIRE & SAFETY QUESTIONS */}
            {(activeTab === 'quiz' || activeTab === 'photo') && (
              <div className="space-y-4 pt-3 border-t border-white/10">
              {/* Question 1 */}
              <div>
                <label className="block text-xs font-bold font-mono text-zinc-200 uppercase mb-2">
                  1. {isPt ? 'Qual é o seu tipo principal de pele?' : 'What is your primary skin type?'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {skinTypeOptions.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSkinType(type.id)}
                      className={`p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                        skinType === type.id
                          ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-md font-bold'
                          : 'bg-zinc-900 text-zinc-300 border-white/10 hover:text-white hover:border-white/20'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 2 */}
              <div>
                <label className="block text-xs font-bold font-mono text-zinc-200 uppercase mb-2">
                  2. {isPt ? 'Objetivos cosméticos da sua rotina' : 'Cosmetic skincare goals'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {goalsOptions.map((goal) => {
                    const selected = concerns.includes(goal.id);
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onClick={() => toggleConcern(goal.id)}
                        className={`p-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                          selected
                            ? 'bg-[#d4af37]/20 text-[#d4af37] border-[#d4af37] shadow-xs font-semibold'
                            : 'bg-zinc-900 text-zinc-300 border-white/10 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <span>{goal.label}</span>
                        {selected && (
                          <span className="material-symbols-outlined text-[16px] text-[#d4af37]">check_circle</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question 3 & 4 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-mono text-zinc-200 uppercase mb-1.5">
                    3. {isPt ? 'Sensibilidade aparente da pele' : 'Skin sensitivity'}
                  </label>
                  <select
                    value={sensitivity}
                    onChange={(e) => setSensitivity(e.target.value)}
                    className="w-full p-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs font-['Geist'] text-white focus:outline-hidden focus:border-[#d4af37]"
                  >
                    <option className="bg-zinc-900 text-white" value="Resilient (No sensitivity)">
                      {isPt ? 'Resistente (Sem sensibilidade habitual)' : 'Resilient (No sensitivity)'}
                    </option>
                    <option className="bg-zinc-900 text-white" value="Mild Sensitivity">
                      {isPt ? 'Sensibilidade Ligeira' : 'Mild Sensitivity'}
                    </option>
                    <option className="bg-zinc-900 text-white" value="High Reactive (Prone to redness)">
                      {isPt ? 'Alta Reatividade (Tendência a vermelhidão)' : 'High Reactivity (Redness-prone)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold font-mono text-zinc-200 uppercase mb-1.5">
                    4. {isPt ? 'Clima e exposição diária' : 'Climate & daily environment'}
                  </label>
                  <select
                    value={climate}
                    onChange={(e) => setClimate(e.target.value)}
                    className="w-full p-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs font-['Geist'] text-white focus:outline-hidden focus:border-[#d4af37]"
                  >
                    <option className="bg-zinc-900 text-white" value="Humid / Urban Exposure">
                      {isPt ? 'Húmido / Exposição Urbana' : 'Humid / Urban Exposure'}
                    </option>
                    <option className="bg-zinc-900 text-white" value="Dry / Air Conditioned">
                      {isPt ? 'Seco / Ar Condicionado' : 'Dry / Air Conditioned'}
                    </option>
                    <option className="bg-zinc-900 text-white" value="Cold Winter Climate">
                      {isPt ? 'Frio / Inverno' : 'Cold Winter Climate'}
                    </option>
                  </select>
                </div>
              </div>

              {/* Question 5: Safety & Medical Precaution Check (Point 4 & Point 9) */}
              <div className="p-4 rounded-xl bg-zinc-900/90 border border-white/10 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="block font-mono text-[11px] font-bold uppercase text-[#d4af37]">
                    5. {isPt ? 'Segurança Cosmética & Despiste de Saúde' : 'Cosmetic Safety & Medical Check'}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {isPt ? 'Conformidade Reg. CE 1223/2009' : 'EU Reg. 1223/2009'}
                  </span>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={usingPrescribedTreatments}
                    onChange={(e) => setUsingPrescribedTreatments(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#d4af37] cursor-pointer"
                  />
                  <span className="text-zinc-200 leading-snug">
                    {isPt
                      ? 'Utiliza retinoides prescritos, ácidos dermatológicos ou isotretinoína?'
                      : 'Are you using prescribed retinoids, dermatological acids, or isotretinoin?'}
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasAllergiesOrSkinCondition}
                    onChange={(e) => setHasAllergiesOrSkinCondition(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#d4af37] cursor-pointer"
                  />
                  <span className="text-zinc-200 leading-snug">
                    {isPt
                      ? 'Tem rosácea, dermatite, acne severa ativa ou alergias cosméticas diagnosticadas?'
                      : 'Do you have diagnosed rosacea, dermatitis, severe acne, or cosmetic allergies?'}
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPregnantOrBreastfeeding}
                    onChange={(e) => setIsPregnantOrBreastfeeding(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#d4af37] cursor-pointer"
                  />
                  <span className="text-zinc-200 leading-snug">
                    {isPt ? 'Encontra-se grávida ou em período de amamentação?' : 'Are you pregnant or breastfeeding?'}
                  </span>
                </label>

                {/* Point 9: Separate explicit consent for sensitive health data */}
                {(usingPrescribedTreatments || hasAllergiesOrSkinCondition || isPregnantOrBreastfeeding) && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <label className="flex items-start gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={hasHealthConsent}
                        onChange={(e) => setHasHealthConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#d4af37] cursor-pointer"
                      />
                      <span className="text-[11px] text-zinc-300 leading-snug">
                        {isPt
                          ? 'Consentimento explícito: Autorizo a consideração temporária destes dados de saúde exclusivamente para esta consulta pontual, sem armazenamento permanente.'
                          : 'Explicit consent: I authorize temporary consideration of health data solely for this consultation session.'}
                      </span>
                    </label>

                    <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-500/40 text-amber-200 text-[11px] space-y-2 leading-relaxed">
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-amber-400 text-[18px] shrink-0">emergency_home</span>
                        <span>
                          {isPt
                            ? 'Aviso Médico Obrigatório: O nosso assistente virtual com IA não receita nem recomenda substituições ou misturas de ativos para peles em tratamento médico (retinoides, isotretinoína, ácidos prescritos, rosácea, dermatite, acne severa ou gravidez). Deve sempre consultar o seu médico ou farmacêutico.'
                            : 'Mandatory Medical Advisory: The AI assistant does not recommend active routines for skin under medical treatment. Consult your doctor or pharmacist.'}
                        </span>
                      </div>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          'Olá! Gostaria de falar com um assistente humano sobre dúvidas de ingredientes cosméticos e tolerância cutânea.'
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#161411] hover:bg-[#201D19] border border-amber-500/40 text-amber-300 font-semibold text-[11px] transition-colors"
                      >
                        <span className="material-symbols-outlined text-[15px]">support_agent</span>
                        <span>{isPt ? 'Falar com Apoio Humano (WhatsApp)' : 'Speak with Human Support'}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="button"
                id="btn-synthesize-routine"
                onClick={handleStartAnalysis}
                className="w-full mt-4 py-3.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-['Geist'] text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                {isPt ? 'Receber a Minha Sugestão de Rotina' : 'Get My Routine Suggestion'}
              </button>

              {/* Permanent Legal Disclaimer Footer */}
              <p className="pt-3 border-t border-white/5 text-[11px] text-zinc-400 leading-relaxed text-center">
                {isPt ? COSMETIC_LEGAL_DISCLAIMER_PT : COSMETIC_LEGAL_DISCLAIMER_EN}
              </p>
            </div>
            )}

            {/* TAB 4: PREVIOUS ANALYSES (Simple list view to quickly revisit past comparisons) */}
            {activeTab === 'history' && (
              <div className="space-y-4 mb-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4af37] font-bold bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
                        {isPt ? 'HISTÓRICO LOCAL · RGPD SEGURO' : 'SAVED ANALYSES · PRIVACY SAFE'}
                      </span>
                      <span className="text-zinc-400 font-mono text-[11px]">
                        {pastAnalyses.length} {isPt ? 'registos' : 'records'}
                      </span>
                    </div>
                    <h3 className="font-['Playfair_Display'] text-lg sm:text-xl font-bold text-white mt-1">
                      {isPt ? 'Análises & Comparações Anteriores' : 'Previous Analyses & Comparisons'}
                    </h3>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      {isPt
                        ? 'Toque em qualquer registo para recarregar a comparação lado a lado ou rever a sua rotina.'
                        : 'Tap any record to revisit the side-by-side comparison or review your routine.'}
                    </p>
                  </div>

                  {pastAnalyses.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="text-[11px] font-mono text-zinc-400 hover:text-rose-400 underline cursor-pointer self-start sm:self-auto transition-colors flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[14px]">delete_sweep</span>
                      <span>{isPt ? 'Limpar histórico' : 'Clear history'}</span>
                    </button>
                  )}
                </div>

                {/* Empty State */}
                {pastAnalyses.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-zinc-950/70 border border-white/10 rounded-2xl space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 flex items-center justify-center mx-auto">
                      <span className="material-symbols-outlined text-[24px]">history_toggle_off</span>
                    </div>
                    <h4 className="font-bold text-sm text-white">
                      {isPt ? 'Nenhuma análise guardada' : 'No previous analyses found'}
                    </h4>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                      {isPt
                        ? 'As suas análises faciais e comparações de produtos surgirão aqui para que possa comparar a evolução da sua pele.'
                        : 'Your facial analyses and product comparisons will appear here so you can revisit them anytime.'}
                    </p>
                    <div className="flex justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('product')}
                        className="px-4 py-2 bg-[#d4af37] text-black text-xs font-bold uppercase rounded-xl cursor-pointer"
                      >
                        {isPt ? 'Comparar Produto Atual' : 'Compare Product'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('photo')}
                        className="px-4 py-2 bg-zinc-900 text-zinc-200 border border-white/10 text-xs font-bold uppercase rounded-xl cursor-pointer"
                      >
                        {isPt ? 'Nova Análise Facial' : 'New Facial Scan'}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Simple List View of Past Comparisons */
                  <div className="space-y-3">
                    {pastAnalyses.map((record) => {
                      const isProductComparison = record.kind === 'product_comparison';
                      return (
                        <div
                          key={record.id}
                          className="p-3.5 sm:p-4 bg-zinc-950/90 border border-white/10 hover:border-[#d4af37]/50 rounded-2xl transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group shadow-md"
                        >
                          {/* Left: Thumbnail & Metadata */}
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                            {/* Thumbnail */}
                            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-black/60 border border-white/15 shrink-0 flex items-center justify-center group-hover:border-[#d4af37]/60 transition-colors">
                              {record.thumbnailUrl ? (
                                <img
                                  src={record.thumbnailUrl}
                                  alt={record.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="material-symbols-outlined text-[#d4af37] text-[24px]">
                                  {isProductComparison ? 'inventory_2' : 'face'}
                                </span>
                              )}
                              <span className="absolute bottom-1 right-1 bg-black/80 text-[8.5px] font-mono text-[#d4af37] px-1 rounded border border-white/10">
                                {isProductComparison ? 'PROD' : 'FACE'}
                              </span>
                            </div>

                            {/* Center Info */}
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                                <span
                                  className={`px-2 py-0.5 rounded font-bold uppercase ${
                                    isProductComparison
                                      ? 'bg-amber-950/70 text-amber-300 border border-amber-800/40'
                                      : 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/40'
                                  }`}
                                >
                                  {isProductComparison
                                    ? isPt
                                      ? 'Comparação de Frasco'
                                      : 'Product Comparison'
                                    : isPt
                                    ? 'Análise Facial IA'
                                    : 'Facial Scan'}
                                </span>
                                <span className="text-zinc-400">
                                  {formatRelativeAnalysisDate(record.createdAtIso, isPt)}
                                </span>
                              </div>

                              <h4 className="font-['Playfair_Display'] text-sm sm:text-base font-bold text-white group-hover:text-[#d4af37] transition-colors line-clamp-1">
                                {record.title}
                              </h4>

                              <p className="text-[11.5px] text-zinc-300 line-clamp-1 leading-snug">
                                {record.subtitle}
                              </p>

                              {/* Attributes Highlights */}
                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-mono text-zinc-400">
                                {record.skinType && (
                                  <span className="bg-zinc-900 px-2 py-0.5 rounded border border-white/5 text-zinc-300">
                                    {record.skinType}
                                  </span>
                                )}
                                {record.primaryConcern && (
                                  <span className="bg-zinc-900 px-2 py-0.5 rounded border border-white/5 text-zinc-300">
                                    {record.primaryConcern}
                                  </span>
                                )}
                                {record.matchedProductName && (
                                  <span className="bg-[#d4af37]/10 text-[#d4af37] px-2 py-0.5 rounded border border-[#d4af37]/25 font-bold">
                                    → {record.matchedProductName}
                                  </span>
                                )}
                                {record.matchedProductPrice && (
                                  <span className="text-zinc-400">
                                    ({formatPrice(record.matchedProductPrice)})
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Actions */}
                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                            <button
                              type="button"
                              onClick={() => handleRevisitAnalysis(record)}
                              className="flex-1 sm:flex-initial px-4 py-2 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <span>{isPt ? 'Revisitar' : 'Revisit'}</span>
                              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => handleExportPastAnalysisPdf(record, e)}
                              disabled={isExportingPdf}
                              className="p-2 text-[#d4af37] hover:bg-[#d4af37]/15 rounded-lg border border-[#d4af37]/30 transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
                              title={isPt ? 'Descarregar relatório em PDF' : 'Download PDF report'}
                            >
                              <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRevisitAnalysis(record);
                                setIsShareModalOpen(true);
                              }}
                              className="p-2 text-[#d4af37] hover:bg-[#d4af37]/15 rounded-lg border border-[#d4af37]/30 transition-colors cursor-pointer flex items-center justify-center"
                              title={isPt ? 'Partilhar esta análise' : 'Share this record'}
                            >
                              <span className="material-symbols-outlined text-[18px]">share</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteAnalysis(record.id)}
                              className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
                              title={isPt ? 'Apagar esta análise' : 'Delete this record'}
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP: SCANNING PHOTO ANIMATION */}
        {step === 'scanning' && (
          <div className="py-6 sm:py-8 text-center space-y-5 animate-fadeIn">
            <div className="relative w-64 h-80 sm:w-72 sm:h-92 mx-auto rounded-2xl overflow-hidden border-2 border-[#d4af37] bg-black shadow-[0_0_40px_rgba(212,175,55,0.3)]">
              {photoPreview && (
                <img
                  src={photoPreview}
                  alt="Análise visual em curso"
                  className="w-full h-full object-cover opacity-85"
                />
              )}

              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 125">
                <ellipse cx="50" cy="55" rx="34" ry="46" fill="none" stroke="#d4af37" strokeWidth="0.6" strokeDasharray="3,2" opacity="0.6" />
              </svg>

              <div
                className="absolute left-0 right-0 h-10 pointer-events-none z-20 flex flex-col justify-end"
                style={{
                  top: `${Math.max(0, Math.min(90, scanProgress - 5))}%`,
                  transition: 'top 0.12s linear',
                }}
              >
                <div className="w-full h-8 bg-gradient-to-b from-transparent to-[#d4af37]/25" />
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#ffffff] to-transparent shadow-[0_0_15px_#d4af37]" />
              </div>

              <div className="absolute top-2 left-2 right-2 flex justify-between text-[9px] font-mono text-zinc-200 bg-black/80 backdrop-blur-xs px-2.5 py-1 rounded border border-white/10 z-30">
                <span className="text-[#d4af37] font-bold">{isPt ? 'ANÁLISE VISUAL IA' : 'AI VISUAL SCAN'}</span>
                <span className="text-emerald-400 font-bold">{scanProgress}%</span>
              </div>

              <div className="absolute bottom-2 left-2 right-2 bg-black/85 backdrop-blur-xs px-2.5 py-1.5 rounded border border-white/10 text-[9px] font-mono text-zinc-300 z-30 text-center">
                {isPt
                  ? 'Sem armazenamento pela Seoul Glow • Sem identificação facial'
                  : 'Zero Seoul Glow storage • No facial identification'}
              </div>
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#d4af37] font-bold">
                  {scanPass === 1
                    ? isPt
                      ? 'Passo 1/4: Verificação de iluminação e nitidez'
                      : 'Step 1/4: Checking lighting and sharpness'
                    : scanPass === 2
                    ? isPt
                      ? 'Passo 2/4: Estimativa visual de brilho e textura'
                      : 'Step 2/4: Visual shine and texture estimate'
                    : scanPass === 3
                    ? isPt
                      ? 'Passo 3/4: Leitura das zonas faciais (T, B, O, Q)'
                      : 'Step 3/4: Reading facial zones'
                    : isPt
                    ? 'Passo 4/4: Preparação das sugestões cosméticas'
                    : 'Step 4/4: Preparing cosmetic routine suggestions'}
                </span>
                <span className="text-white font-bold">{scanProgress}%</span>
              </div>

              <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-white/10 p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-emerald-400 rounded-full transition-all duration-150"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">
                {isPt
                  ? 'A estimar indicadores cosméticos visuais a partir da imagem enviada.'
                  : 'Estimating visual cosmetic indicators from your image.'}
              </p>
            </div>
          </div>
        )}

        {/* STEP: ANALYZING ANIMATION */}
        {step === 'analyzing' && (
          <div className="py-16 text-center space-y-5">
            <div className="w-16 h-16 rounded-full border-4 border-zinc-800 border-t-[#d4af37] animate-spin mx-auto" />
            <div>
              <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
                {isPt ? 'A preparar a sua sugestão de rotina K-beauty...' : 'Preparing your K-beauty routine suggestion...'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                {isPt
                  ? 'A selecionar produtos compatíveis sem repetição de passos e respeitando o conforto da sua pele.'
                  : 'Selecting unique step-by-step products matched to your skin comfort preferences.'}
              </p>
            </div>
          </div>
        )}

        {/* STEP: RESULT */}
        {step === 'result' && routineResult && (
          <div className="space-y-5">
            {addedAllToast && (
              <div className="p-3 bg-emerald-950/90 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2 border border-emerald-700/50 animate-fadeIn">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                {isPt
                  ? 'Rotina adicionada ao seu cesto com 10% de desconto de pack aplicado!'
                  : 'Routine bundle added to your cart with 10% pack discount applied!'}
              </div>
            )}

            {singleAddedToast && (
              <div className="p-3 bg-emerald-950/90 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2 border border-emerald-700/50 animate-fadeIn">
                <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                <span>{singleAddedToast}</span>
              </div>
            )}

            {pdfExportSuccessToast && (
              <div className="p-3 bg-amber-950/80 text-amber-300 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border border-amber-600/50 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#d4af37]">picture_as_pdf</span>
                  <span>
                    {isPt
                      ? 'Relatório PDF descarregado com sucesso para o seu dispositivo!'
                      : 'PDF report downloaded successfully to your device!'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">SeoulGlow-Relatorio.pdf</span>
              </div>
            )}

            {/* Header & Currency Switcher & PDF Export */}
            <div className="border-b border-white/10 pb-4 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#d4af37] font-bold uppercase tracking-wider">
                  {isPt ? 'Sugestão de Rotina Cosmética' : 'Cosmetic Routine Suggestion'}
                </span>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    id="btn-export-pdf-report"
                    onClick={handleExportPdfReport}
                    disabled={isExportingPdf}
                    className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 hover:bg-zinc-850 text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/40 hover:border-[#d4af37] rounded-xl transition-all cursor-pointer shadow-xs active:scale-98 disabled:opacity-50"
                    title={isPt ? 'Descarregar relatório de pele em PDF' : 'Download personal skin report as PDF'}
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {isExportingPdf ? 'hourglass_top' : 'picture_as_pdf'}
                    </span>
                    <span>
                      {isExportingPdf
                        ? isPt
                          ? 'A gerar...'
                          : 'Generating...'
                        : isPt
                        ? 'Exportar PDF'
                        : 'Export PDF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    id="btn-share-result"
                    onClick={() => setIsShareModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 hover:bg-zinc-850 text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/40 hover:border-[#d4af37] rounded-xl transition-all cursor-pointer shadow-xs active:scale-98"
                    title={isPt ? 'Partilhar comparação e rotina' : 'Share comparison report and routine'}
                  >
                    <span className="material-symbols-outlined text-[15px]">share</span>
                    <span>{isPt ? 'Partilhar' : 'Share'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStep('input');
                      setActiveTab('history');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 hover:bg-zinc-850 text-[11px] font-mono text-[#d4af37] border border-white/10 hover:border-[#d4af37]/40 rounded-xl transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">history</span>
                    <span>{isPt ? 'Análises Anteriores' : 'Previous Analyses'}</span>
                    <span className="text-[10px] bg-[#d4af37]/20 px-1.5 py-0.2 rounded-full font-bold">
                      {pastAnalyses.length}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-xl border border-white/10 text-[11px] font-mono">
                    <span className="text-zinc-500 px-1 text-[10px] uppercase font-bold">
                      {isPt ? 'Moeda:' : 'Cur:'}
                    </span>
                    {(['EUR', 'BRL', 'USD'] as const).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                          currency === cur ? 'bg-[#d4af37] text-black shadow-xs' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {cur === 'EUR' ? '🇵🇹 € EUR' : cur === 'BRL' ? '🇧🇷 R$' : '🇺🇸 $'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <h2 className="font-['Playfair_Display'] text-[23px] sm:text-[27px] font-bold text-white leading-snug">
                {routineResult.routineName}
              </h2>

              <p className="text-xs text-zinc-300 leading-relaxed">{routineResult.summaryText}</p>
            </div>

            {/* Safety Advisory & 24h Patch Test Notice */}
            {routineResult.safetyAdvisory && (
              <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-100 text-xs flex items-start gap-2.5 leading-relaxed">
                <span className="material-symbols-outlined text-amber-400 text-[18px] shrink-0 mt-0.5">
                  health_and_safety
                </span>
                <span>{routineResult.safetyAdvisory}</span>
              </div>
            )}

            {/* Point 4 & 9: Medical Redirect & Human Handoff */}
            {routineResult.medicalRedirect && (
              <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs space-y-3">
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <span className="material-symbols-outlined text-[20px]">medical_services</span>
                  <span>{isPt ? 'Aviso Clínico Obrigatório & Apoio Humano' : 'Medical Advisory & Human Support'}</span>
                </div>
                <p className="leading-relaxed">
                  {isPt
                    ? 'Por precaução dermatológica e em estrito cumprimento da legislação europeia (Reg. CE 1223/2009), o assistente com IA não receita nem recomenda rotinas de substituição ou misturas de cosméticos com ingredientes ativos para clientes em tratamento médico, retinoides, isotretinoína, ácidos prescritos, rosácea, dermatite, acne severa ou gravidez. Recomendamos que consulte sempre um médico ou farmacêutico. Se desejar, pode falar diretamente com a nossa equipa de apoio humano.'
                    : 'For safety, the AI assistant does not recommend active cosmetic substitutions for customers under medical treatment. Please consult your physician or pharmacist. You may also contact our human support team.'}
                </p>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    'Olá! Concluí a verificação de segurança no assistente e gostaria de obter apoio humano sobre compatibilidade de cosméticos.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#181512] hover:bg-[#221E19] border border-amber-500/50 text-[#F5F1EA] font-semibold text-xs tracking-wide transition-colors"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#C9A96E]">support_agent</span>
                  <span>{isPt ? 'Falar com Apoio Humano no WhatsApp' : 'Speak with Human Support on WhatsApp'}</span>
                </a>
              </div>
            )}

            {/* Qualitative Photo Summary Card (When Photo Was Used) */}
            {routineResult.photoAnalysis && routineResult.photoAnalysis.qualityOk !== false && (
              <div className="p-4 bg-zinc-900/90 rounded-2xl border border-white/10 text-xs space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-white/10">
                  <span className="text-[#d4af37] font-mono font-bold uppercase text-[11px] tracking-wider">
                    {isPt ? 'Resumo da sua análise cosmética' : 'Your Cosmetic Analysis Summary'}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {isPt ? 'Indicadores Estimados (Estimativa Visual)' : 'Estimated Visual Indicators'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(routineResult.photoAnalysis.biomarkers || []).map((bio, i) => (
                    <div key={i} className="bg-zinc-950 p-2.5 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[10px] text-zinc-400 block leading-tight">
                        {isPt ? bio.namePt || bio.name : bio.name}
                      </span>
                      <strong
                        className={`text-sm font-mono block ${
                          bio.status === 'optimal'
                            ? 'text-emerald-400'
                            : bio.status === 'moderate'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {bio.value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-zinc-400 block mb-1.5 font-bold">
                    {isPt ? 'Ingredientes a considerar no seu perfil:' : 'Ingredients to consider for your profile:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(routineResult.photoAnalysis.recommendedIngredients || []).map((ing, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 bg-[#d4af37]/15 text-[#d4af37] rounded-lg text-[10px] font-mono font-medium border border-[#d4af37]/25"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Redness Safety Caution when Apparent Redness was Observed */}
            {routineResult.rednessCaution && (
              <div className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-500/40 text-amber-100 text-xs leading-relaxed">
                {routineResult.rednessCaution}
              </div>
            )}

            {/* Side-by-Side Product Comparison (Display user's uploaded product packaging photo next to suggested K-Beauty equivalent) */}
            {uploadedProductPhoto && productComparisonRecord && matchedKBeautyProduct ? (
              <div className="space-y-2 animate-scale-in-subtle">
                <ProductSideBySideComparison
                  userUploadedPhoto={uploadedProductPhoto}
                  userProductName={uploadedProductLabel || undefined}
                  parallelRecord={productComparisonRecord}
                  suggestedProduct={matchedKBeautyProduct}
                  onAddToCart={(prod) => {
                    onAddToCart(prod);
                    setSingleAddedToast(
                      isPt
                        ? `${prod.name} adicionado ao cesto!`
                        : `${prod.name} added to cart!`
                    );
                    setTimeout(() => setSingleAddedToast(null), 3000);
                  }}
                  onInspectProduct={onInspectProduct}
                  onClearUploadedPhoto={() => {
                    setUploadedProductPhoto(null);
                    setProductComparisonRecord(null);
                    setMatchedKBeautyProduct(null);
                    setUploadedProductLabel('');
                  }}
                  onExportPdf={handleExportPdfReport}
                  isExportingPdf={isExportingPdf}
                  onShareResult={() => setIsShareModalOpen(true)}
                />
              </div>
            ) : (
              <div className="p-4 bg-zinc-900/90 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase text-[#d4af37] font-bold">
                    <span className="material-symbols-outlined text-[16px]">compare</span>
                    <span>{isPt ? 'Comparação com o seu frasco atual' : 'Compare with your current bottle'}</span>
                  </div>
                  <p className="text-zinc-300 text-[11.5px] leading-relaxed">
                    {isPt
                      ? 'Tem algum creme ou sérum atual? Veja lado a lado como a alternativa K-Beauty evolui a textura e o conforto na pele.'
                      : 'Using another cream or serum? Compare side-by-side with our suggested K-Beauty parallel.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep('input');
                    setActiveTab('product');
                  }}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-[#d4af37] border border-[#d4af37]/30 font-mono text-[11px] font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isPt ? 'Comparar Lado a Lado →' : 'Compare Side-by-Side →'}
                </button>
              </div>
            )}

            {/* Actionable 3-Block Routine Bridge BEFORE Product Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-zinc-900/95 rounded-xl border border-white/10 space-y-2">
                <strong className="block font-mono text-[10px] uppercase tracking-wider text-[#d4af37]">
                  {isPt ? '1. O que observámos' : '1. What we observed'}
                </strong>
                <ul className="space-y-1.5 text-[11px] text-zinc-200 leading-relaxed">
                  {(routineResult.whatWeObserved || []).map((obs, idx) => (
                    <li key={idx} className="flex items-baseline gap-2">
                      <span className="text-[#d4af37] font-mono text-[10px]">•</span>
                      <span>{obs}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-900/95 rounded-xl border border-[#d4af37]/30 space-y-2">
                <strong className="block font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                  {isPt ? '2. O que recomendamos' : '2. Essential routine'}
                </strong>
                <ul className="space-y-1.5 text-[11px] text-zinc-200 leading-relaxed">
                  {(routineResult.whatWeRecommendPillars || []).map((pil, idx) => (
                    <li key={idx} className="flex items-baseline gap-2">
                      <span className="text-emerald-400 font-mono text-[10px]">{idx + 1}.</span>
                      <span>{pil}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-900/95 rounded-xl border border-white/10 space-y-2">
                <strong className="block font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  {isPt ? '3. O que evitar' : '3. What to avoid'}
                </strong>
                <ul className="space-y-1.5 text-[11px] text-zinc-300 leading-relaxed">
                  {(routineResult.whatToAvoid || []).map((av, idx) => (
                    <li key={idx} className="flex items-baseline gap-2">
                      <span className="text-amber-300 font-mono text-[10px]">×</span>
                      <span>{av}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Routine Complexity Switcher: Essential (3 Steps) vs Complete */}
            <div className="bg-zinc-900 p-1 rounded-xl border border-white/10 flex gap-1">
              <button
                type="button"
                onClick={() => setRoutineMode('essential')}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  routineMode === 'essential'
                    ? 'bg-[#d4af37] text-black shadow-xs'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>{isPt ? 'Rotina Essencial (3 passos)' : 'Essential Routine (3 steps)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRoutineMode('complete')}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  routineMode === 'complete'
                    ? 'bg-[#d4af37] text-black shadow-xs'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">wb_twilight</span>
                <span>{isPt ? 'Rotina Completa (Manhã & Noite)' : 'Complete Routine (AM & PM)'}</span>
              </button>
            </div>

            {routineMode === 'essential' ? (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-mono text-xs font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">stars</span>
                    {isPt ? '3 Passos Essenciais Diários' : '3 Essential Daily Steps'}
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {isPt ? 'Prática e fácil de manter' : 'Simple & consistent'}
                  </span>
                </div>
                <div className="space-y-3">
                  {routineResult.essentialSteps.map((s) => renderStepCard(s, 'essential'))}
                </div>
              </div>
            ) : (
              <>
                {/* Morning Steps */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="font-mono text-xs font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">light_mode</span>
                      {isPt ? 'Rotina da Manhã (Limpar, Hidratar & Proteger)' : 'Morning Routine (Cleanse, Hydrate & Protect)'}
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {routineResult.morningSteps.map((s) => renderStepCard(s, 'morning'))}
                  </div>
                </div>

                {/* Evening Steps */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="font-mono text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">bedtime</span>
                      {isPt ? 'Rotina da Noite (Cuidado & Conforto Noturno)' : 'Evening Routine (Night Care & Comfort)'}
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {routineResult.eveningSteps.map((s) => renderStepCard(s, 'evening'))}
                  </div>
                </div>
              </>
            )}

            {/* K-Beauty Application Tip + 24h Patch Test Reminder */}
            <div className="p-3.5 bg-zinc-900/90 rounded-xl border border-white/10 text-xs text-zinc-300 space-y-2 leading-relaxed">
              <div>
                <strong className="text-[#d4af37] block mb-0.5 font-mono uppercase text-[11px]">
                  {isPt ? 'Dica de Aplicação K-Beauty' : 'K-Beauty Application Tip'}
                </strong>
                <p>{routineResult.expertTip}</p>
              </div>
              <div className="pt-2 border-t border-white/5 text-[11px] text-zinc-400">
                <strong className="text-zinc-200">
                  {isPt ? 'Teste de tolerância 24h: ' : '24h patch test: '}
                </strong>
                {isPt
                  ? 'Antes de usar qualquer produto novo no rosto, aplique uma pequena quantidade na parte interna do antebraço e aguarde 24 horas. Suspenda o uso se surgir irritação.'
                  : 'Apply a small amount on your inner forearm 24 hours before facial use. Discontinue if irritation occurs.'}
              </div>
            </div>

            {/* Bundle Offer Box (-10% Pack Discount) */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 rounded-2xl border-2 border-[#d4af37]/60 shadow-xl space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-[#d4af37] bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
                    {isPt
                      ? `PACK ${routineMode === 'essential' ? 'ESSENCIAL' : 'ROTINA COMPLETA'} (-10% DESCONTO)`
                      : 'ROUTINE BUNDLE (-10% OFF)'}
                  </span>
                  <h3 className="font-['Playfair_Display'] text-lg font-bold text-white mt-1.5">
                    {isPt
                      ? `Levar os ${bundleProducts.length} produtos únicos da rotina`
                      : `Get all ${bundleProducts.length} unique products in this routine`}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {bundleProducts.map((p) => p.name).join(' + ')}
                  </p>
                </div>

                <div className="text-left sm:text-right sm:shrink-0">
                  <span className="text-xs line-through text-zinc-500 block">
                    {formatPrice(bundleRegularTotal)}
                  </span>
                  <span className="font-['Playfair_Display'] text-2xl font-bold text-[#d4af37]">
                    {formatPrice(bundleDiscountedTotal)}
                  </span>
                  <span className="block text-[11px] font-mono text-emerald-400 font-semibold">
                    {isPt ? `Poupa ${formatPrice(bundleSavings)} (-10%)` : `Save ${formatPrice(bundleSavings)} (-10%)`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  id="btn-add-routine-to-cart"
                  onClick={handleAddRoutinePack}
                  className="py-3 px-4 bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span>
                    {isPt ? 'Adicionar rotina ao cesto (-10%)' : 'Add routine to cart (-10%)'}
                  </span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Olá! Concluí a minha análise facial de pele com IA na Seoul Glow.\n` +
                      `• Tipo de Pele detetado: ${skinType}\n` +
                      `• Pack recomendado (${routineMode === 'essential' ? 'Rotina Essencial' : 'Rotina Completa Glass Skin'}):\n` +
                      bundleProducts.map((p) => `  - ${p.name} (${formatPrice(p.price)})`).join('\n') +
                      `\n• Valor total com 10% Pack: ${formatPrice(bundleDiscountedTotal)}\n` +
                      `• Expedição estimada: 3–6 dias úteis a partir de fornecedor verificado na UE\n\n` +
                      `Podes ajudar-me a rever os ingredientes e fechar com MB WAY ou Cartão?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>{isPt ? 'Assistente IA no WhatsApp (-10%)' : 'Order Bundle via WhatsApp'}</span>
                </a>
              </div>

              {/* Shipping & EU Returns Trust Micro-Bar */}
              <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300 font-mono">
                <span>
                  {isPt
                    ? bundleDiscountedTotal >= 75
                      ? '✓ Portes Grátis incluídos (PT/UE)'
                      : 'Portes €4,90 (Grátis desde €75)'
                    : 'Free EU shipping from €75'}
                </span>
                <span>{isPt ? 'Entrega 2–5 dias úteis PT/UE' : '2–5 business days EU'}</span>
                <span>{isPt ? '14 dias devolução (selado)' : '14-day EU returns'}</span>
              </div>
            </div>

            {/* Re-take Button & Download Full Report Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep('input')}
                className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
              >
                {isPt ? '← Alterar respostas ou testar outra foto' : '← Edit answers or try another photo'}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPdfReport}
                  disabled={isExportingPdf}
                  className="flex items-center gap-2 px-3.5 py-2 bg-zinc-900 hover:bg-zinc-850 text-[#d4af37] border border-[#d4af37]/35 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-98 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {isExportingPdf ? 'hourglass_top' : 'picture_as_pdf'}
                  </span>
                  <span>
                    {isExportingPdf
                      ? isPt
                        ? 'A gerar PDF...'
                        : 'Generating...'
                      : isPt
                      ? 'Relatório PDF'
                      : 'PDF Report'}
                  </span>
                </button>

                <button
                  type="button"
                  id="btn-bottom-share-result"
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex items-center gap-2 px-3.5 py-2 bg-zinc-900 hover:bg-zinc-850 text-[#d4af37] border border-[#d4af37]/35 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-98 shadow-xs"
                >
                  <span className="material-symbols-outlined text-[17px]">share</span>
                  <span>{isPt ? 'Partilhar Resultado' : 'Share Result'}</span>
                </button>
              </div>
            </div>

            {/* Permanent Legal Disclaimer Footer */}
            <p className="pt-3 border-t border-white/10 text-[11px] text-zinc-400 leading-relaxed text-center">
              {isPt ? COSMETIC_LEGAL_DISCLAIMER_PT : COSMETIC_LEGAL_DISCLAIMER_EN}
            </p>
          </div>
        )}
      </div>

      {/* Inline Legal Modal (e.g. when clicking Privacy Policy from the consent card) */}
      <LegalInfoModal activeModal={legalModal} onClose={() => setLegalModal(null)} />

      {/* Share Comparison & Routine Modal */}
      <ShareComparisonModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        userProductName={uploadedProductLabel || undefined}
        kBeautyProductName={matchedKBeautyProduct?.name}
        kBeautyBrand={matchedKBeautyProduct?.brand}
        kBeautyPrice={matchedKBeautyProduct?.price}
        kBeautyImg={matchedKBeautyProduct ? resolveLpProductImage(matchedKBeautyProduct) : undefined}
        skinType={skinType}
        routineName={routineResult?.routineName}
        onExportPdf={handleExportPdfReport}
      />
    </div>
  );
};
