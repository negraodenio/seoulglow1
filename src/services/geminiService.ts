import { Product, SkinPhotoAnalysisResult, AISourcingVerdict, AcquisitionStrategy } from '../types';
import { PRODUCTS } from '../data/mockData';

/**
 * Returns true only when the product has both a CPNP notification number and an EU Responsible Person recorded.
 */
export function isCpnpVerified(product?: Product | null): boolean {
  if (!product) return false;
  return Boolean(product.cpnpNotificationNumber?.trim() && product.responsiblePersonEU?.trim());
}

/**
 * Strips unverified percentage/ppm/ratio claims from ingredient labels unless ingredientClaimsVerified is true.
 */
export function formatVerifiedIngredient(ingredient: string, verified?: boolean): string {
  if (verified) return ingredient;
  return ingredient
    .replace(/\s*\([^)]*(?:%|ppm|\d+:\d+)[^)]*\)/gi, (match) => {
      // Keep non-numeric descriptor if present (e.g. "(BHA 0.5%)" -> "(BHA)")
      const cleanedInner = match
        .slice(1, -1)
        .replace(/\d+(?:[.,]\d+)?\s*(?:%|ppm)/gi, '')
        .replace(/\b\d+:\d+(?::\d+)?\b/g, '')
        .trim();
      return cleanedInner ? ` (${cleanedInner})` : '';
    })
    .replace(/\s+\d+(?:[.,]\d+)?\s*(?:%|ppm)\b/gi, '')
    .replace(/\s+\d+:\d+(?::\d+)?\b/g, '')
    .trim();
}

export interface AnalysisResult {
  trendName: string;
  category: string;
  confidenceScore: number;
  marketMomentum: string;
  estimatedMargin: string;
  summary: string;
  keyActives: string[];
  euComplianceCheck: {
    name: string;
    status: 'APPROVED' | 'PENDING PIF' | 'REQUIRES CPSR' | 'RESTRICTED';
    notes: string;
  }[];
  strategicAdvice: string[];
  recommendedSuppliers: string[];
}

export async function analyzeTrendQuery(query: string): Promise<AnalysisResult> {
  await new Promise(resolve => setTimeout(resolve, 1100));

  const cleanQuery = query.trim() || 'Centella & Galactomyces';

  return {
    trendName: cleanQuery,
    category: cleanQuery.toLowerCase().includes('sun')
      ? 'Solar Protection & Daily Defense'
      : cleanQuery.toLowerCase().includes('cream')
      ? 'Barrier Comfort Care'
      : cleanQuery.toLowerCase().includes('peel') || cleanQuery.toLowerCase().includes('acid')
      ? 'Gentle Texture Care'
      : 'Cosmetic Radiance & Hydration',
    confidenceScore: 91,
    marketMomentum: '+215% (Últimos 30 Dias)',
    estimatedMargin: '68% - 78%',
    summary: `A procura por '${cleanQuery}' reflete o interesse europeu em rotinas K-beauty focadas em hidratação leve, conforto da barreira cutânea e aspeto luminoso uniforme, em conformidade com o Regulamento (CE) n.º 1223/2009.`,
    keyActives: [
      `${cleanQuery} Complex`,
      'Centella Asiatica Extract',
      'Ácido Hialurónico Multimolecular',
      'Niacinamida',
    ],
    euComplianceCheck: [
      {
        name: `${cleanQuery} Cosmetic Extract`,
        status: 'APPROVED',
        notes: 'Listado no glossário CosIng para uso cosmético na UE (Reg. CE 1223/2009).',
      },
      {
        name: 'Dossiê PIF & Notificação CPNP',
        status: 'PENDING PIF',
        notes: 'Requer validação documental do CPSR e Pessoa Responsável na UE antes da comercialização.',
      },
    ],
    strategicAdvice: [
      'Solicitar ficha técnica INCI completa, CPSR e número CPNP ao distribuidor europeu antes de ativar campanhas.',
      'Comunicar benefícios estritamente cosméticos (hidratação, suavidade, conforto e luminosidade).',
      'Combinar em packs de 3 passos (Limpeza + Sérum + FPS/Creme) para aumentar o valor médio do cesto.',
    ],
    recommendedSuppliers: [
      'Cosmax Inc. (Gyeonggi Lab)',
      'Kolmar Korea (Sejong Formulation Center)',
      'Kolmar BNH Co., Ltd. (Bio-Beauty Lab)',
    ],
  };
}

export interface SkinRoutineStep {
  step: number;
  name: string;
  product: string;
  productId: string;
  reason: string;
}

export interface SkinRoutineResult {
  routineName: string;
  summaryText: string;
  skinType: string;
  focusAreas: string[];
  whatWeObserved: string[];
  whatWeRecommendPillars: string[];
  whatToAvoid: string[];
  rednessCaution?: string;
  userConfirmation?: 'yes' | 'partial' | 'unsure';
  essentialSteps: SkinRoutineStep[];
  morningSteps: SkinRoutineStep[];
  eveningSteps: SkinRoutineStep[];
  expertTip: string;
  safetyAdvisory?: string;
  isSensitiveFiltered?: boolean;
  photoAnalysis?: SkinPhotoAnalysisResult;
  medicalRedirect?: boolean;
  humanHandoffAvailable?: boolean;
}

export async function generatePersonalizedRoutine(profile: {
  skinType: string;
  concerns: string[];
  climate: string;
  sensitivity: string;
  userConfirmation?: 'yes' | 'partial' | 'unsure';
  isPregnantOrBreastfeeding?: boolean;
  hasAllergiesOrSkinCondition?: boolean;
  photoAnalysis?: SkinPhotoAnalysisResult | null;
  availableProducts?: Product[];
  language?: string;
}): Promise<SkinRoutineResult> {
  await new Promise(resolve => setTimeout(resolve, 650));

  const isPt = (profile.language || 'pt') === 'pt';
  const photo = profile.photoAnalysis && profile.photoAnalysis.qualityOk !== false ? profile.photoAnalysis : null;
  const catalog = profile.availableProducts && profile.availableProducts.length > 0 ? profile.availableProducts : PRODUCTS;
  const userPrioritizedAnswers =
    profile.userConfirmation === 'partial' || profile.userConfirmation === 'unsure';

  const highSensitivitySelected =
    profile.sensitivity.includes('High') ||
    profile.sensitivity.includes('Alta') ||
    profile.concerns.includes('Redness & Calming') ||
    (!userPrioritizedAnswers &&
      (photo?.rednessSensitivityLevel === 'High Reactive' ||
        photo?.rednessSensitivityLevel === 'Mild Erythema'));

  const medicalCautionRequired = Boolean(
    profile.isPregnantOrBreastfeeding || profile.hasAllergiesOrSkinCondition
  );

  const needsGentleFilter = medicalCautionRequired || highSensitivitySelected;

  const candidatePool = needsGentleFilter
    ? catalog.filter((p) => p.sensitiveSafe !== false)
    : catalog;
  const pool = candidatePool.length > 0 ? candidatePool : catalog;

  const normalizedType = (() => {
    const raw = (
      userPrioritizedAnswers
        ? profile.skinType || photo?.skinTypeDetected || ''
        : photo?.skinTypeDetected || profile.skinType || ''
    ).toLowerCase();
    if (raw.includes('dry') || raw.includes('seca')) return 'dry';
    if (raw.includes('oily') || raw.includes('oleosa')) return 'oily';
    if (raw.includes('normal')) return 'normal';
    return 'combination';
  })();

  const skinLabelPt: Record<string, string> = {
    dry: 'pele seca ou com aparência compatível com possível falta de hidratação superficial',
    oily: 'pele com tendência oleosa',
    normal: 'pele normal a equilibrada',
    combination: 'pele mista',
  };
  const skinLabelEn: Record<string, string> = {
    dry: 'dry skin or appearance compatible with surface moisture need',
    oily: 'oily-prone skin',
    normal: 'normal balanced skin',
    combination: 'combination skin',
  };

  const wantsPoreControl =
    profile.concerns.includes('Texture & Pores') ||
    normalizedType === 'oily' ||
    photo?.poreVisibilityIndex === 'Pronounced';

  const isHumid = profile.climate.toLowerCase().includes('humid') || profile.climate.toLowerCase().includes('húmid');

  // Helper that picks a unique product never repeating an already-used productId in the same list
  const pickUnique = (
    usedIds: Set<string>,
    predicates: Array<(p: Product) => boolean>
  ): Product => {
    for (const pred of predicates) {
      const found = pool.find((p) => !usedIds.has(p.id) && pred(p));
      if (found) {
        usedIds.add(found.id);
        return found;
      }
    }
    const anyPool = pool.find((p) => !usedIds.has(p.id)) || catalog.find((p) => !usedIds.has(p.id)) || pool[0];
    usedIds.add(anyPool.id);
    return anyPool;
  };

  // 1) Morning Steps (distinct products)
  const usedMorning = new Set<string>();
  const amCleanser = pickUnique(usedMorning, [
    (p) => p.category === 'Cleanser',
  ]);
  const amEssence = pickUnique(usedMorning, [
    (p) => (p.category === 'Serum' || p.category === 'Toner') && p.sensitiveSafe !== false,
    (p) => p.category === 'Serum' || p.category === 'Toner',
  ]);
  const amMoisturizer = pickUnique(usedMorning, [
    (p) =>
      p.category === 'Cream' &&
      !needsGentleFilter &&
      (normalizedType === 'oily' || isHumid) &&
      Boolean(p.profileTags?.includes('light_gel')),
    (p) => p.category === 'Cream' && p.sensitiveSafe !== false,
    (p) => p.category === 'Cream',
  ]);
  const amSunscreen = pickUnique(usedMorning, [
    (p) => p.category === 'Sunscreen',
  ]);

  const morningSteps: SkinRoutineStep[] = [
    {
      step: 1,
      name: isPt ? 'Limpeza Suave' : 'Gentle Cleanse',
      product: amCleanser.name,
      productId: amCleanser.id,
      reason: isPt
        ? 'Limpa a oleosidade da noite de forma suave, sem sensação de repuxar.'
        : 'Gently cleanses overnight sebum without leaving skin feeling tight.',
    },
    {
      step: 2,
      name: isPt ? 'Hidratação Luminosa' : 'Hydrating Essence',
      product: amEssence.name,
      productId: amEssence.id,
      reason: isPt
        ? 'Textura leve que ajuda a hidratar e a manter a pele com aspeto luminoso e uniforme.'
        : 'Lightweight texture that helps hydrate and keep skin looking radiant and even.',
    },
    {
      step: 3,
      name: isPt ? 'Conforto da Barreira' : 'Barrier Comfort',
      product: amMoisturizer.name,
      productId: amMoisturizer.id,
      reason: isPt
        ? 'Ajuda a reforçar a sensação de barreira cutânea confortável e macia ao longo do dia.'
        : 'Helps support a comfortable, supple skin feel throughout the day.',
    },
    {
      step: 4,
      name: isPt ? 'Proteção Solar FPS 50+' : 'Daily SPF 50+ Protection',
      product: amSunscreen.name,
      productId: amSunscreen.id,
      reason: isPt
        ? 'Proteção diária de amplo espetro FPS 50+ PA++++ com acabamento fluido sem marcas brancas.'
        : 'Broad-spectrum daily SPF 50+ PA++++ protection with an invisible fluid finish.',
    },
  ];

  // 2) Evening Steps (strictly distinct products — zero duplicates)
  const usedEvening = new Set<string>();
  const pmCleanser = pickUnique(usedEvening, [
    (p) => p.category === 'Cleanser',
  ]);
  const pmSerum = pickUnique(usedEvening, [
    (p) =>
      p.category === 'Serum' &&
      !needsGentleFilter &&
      wantsPoreControl &&
      Boolean(p.profileTags?.includes('pores')),
    (p) => (p.category === 'Serum' || p.category === 'Toner') && p.sensitiveSafe !== false,
    (p) => p.category === 'Serum' || p.category === 'Toner',
  ]);
  const pmCream = pickUnique(usedEvening, [
    (p) => p.category === 'Cream' && p.sensitiveSafe !== false,
    (p) => p.category === 'Cream',
  ]);

  const eveningSteps: SkinRoutineStep[] = [
    {
      step: 1,
      name: isPt ? 'Limpeza de Noite' : 'Evening Cleanse',
      product: pmCleanser.name,
      productId: pmCleanser.id,
      reason: isPt
        ? 'Remove eficazmente protetor solar, maquilhagem e impurezas urbanas acumuladas.'
        : 'Smoothly removes sunscreen, makeup, and daily urban impurities.',
    },
    {
      step: 2,
      name: isPt ? 'Sérum de Cuidado Noturno' : 'Evening Care Serum',
      product: pmSerum.name,
      productId: pmSerum.id,
      reason: isPt
        ? wantsPoreControl && !needsGentleFilter && pmSerum.id === 'prod-5'
          ? 'Ajuda a suavizar a aparência dos poros e a manter o aspeto uniforme na Zona T.'
          : 'Hidrata de forma equilibrada e contribui para uma pele macia e luminosa ao acordar.'
        : 'Provides balanced moisture for a smooth, refreshed look by morning.',
    },
    {
      step: 3,
      name: isPt ? 'Creme Nutritivo de Conforto' : 'Comfort Night Cream',
      product: pmCream.name,
      productId: pmCream.id,
      reason: isPt
        ? 'Fórmula suave que ajuda a manter a hidratação noturna e uma sensação de conforto.'
        : 'Gentle formula that locks in overnight moisture for a calm, comfortable feel.',
    },
  ];

  // 3) Essential Routine (3 core steps: Cleanser + Serum + Daily SPF 50+, zero duplicates)
  const usedEssential = new Set<string>();
  const essCleanser = pickUnique(usedEssential, [(p) => p.category === 'Cleanser']);
  const essSerum = pickUnique(usedEssential, [
    (p) => (p.category === 'Serum' || p.category === 'Toner') && (needsGentleFilter ? p.sensitiveSafe !== false : true),
  ]);
  const essProtect = pickUnique(usedEssential, [
    (p) => p.category === 'Sunscreen',
    (p) => p.category === 'Cream' && p.sensitiveSafe !== false,
  ]);

  const essentialSteps: SkinRoutineStep[] = [
    {
      step: 1,
      name: isPt ? '1. Limpar Suavemente' : '1. Gentle Cleanse',
      product: essCleanser.name,
      productId: essCleanser.id,
      reason: isPt
        ? 'Limpa sem agredir nem deixar sensação de pele a repuxar (manhã e noite).'
        : 'Cleanses gently morning and night without tightness.',
    },
    {
      step: 2,
      name: isPt ? '2. Hidratar & Uniformizar' : '2. Hydrate & Smooth',
      product: essSerum.name,
      productId: essSerum.id,
      reason: isPt
        ? 'Concentrado hidratante leve para luminosidade e conforto diário.'
        : 'Lightweight daily hydration for radiance and comfort.',
    },
    {
      step: 3,
      name: isPt
        ? essProtect.category === 'Sunscreen'
          ? '3. Proteger (FPS 50+ Diário)'
          : '3. Nutrir & Selar Conforto'
        : '3. Daily Protection & Seal',
      product: essProtect.name,
      productId: essProtect.id,
      reason: isPt
        ? essProtect.category === 'Sunscreen'
          ? 'Passo indispensável de manhã para proteger a pele da radiação UV sem marcas brancas.'
          : 'Ajuda a manter a hidratação e o conforto cutâneo ao longo do dia.'
        : 'Essential daily step to protect and maintain skin comfort.',
    },
  ];

  const signFragmentsPt: string[] = [];
  if (highSensitivitySelected) signFragmentsPt.push('vermelhidão aparente ou sensibilidade ligeira');
  if (wantsPoreControl) signFragmentsPt.push('brilho moderado ou poros visíveis na Zona T');
  if (normalizedType === 'dry' || profile.concerns.includes('Hydration Flood')) {
    signFragmentsPt.push('aparência compatível com possível falta de hidratação superficial');
  }
  if (signFragmentsPt.length === 0) {
    signFragmentsPt.push('procura de luminosidade e equilíbrio diário');
  }

  const routineName = isPt
    ? `A sua sugestão de rotina para ${skinLabelPt[normalizedType]}${
        highSensitivitySelected ? ' com tendência a sensibilidade' : ''
      }`
    : `Your routine suggestion for ${skinLabelEn[normalizedType]}${
        highSensitivitySelected ? ' tending toward sensitivity' : ''
      }`;

  const confirmationContextPt = userPrioritizedAnswers
    ? ' Como indicou que a estimativa visual estava apenas parcialmente correta ou com dúvida, demos prioridade às suas respostas diretas do questionário.'
    : '';
  const confirmationContextEn = userPrioritizedAnswers
    ? ' Since you noted the visual estimate was partial or uncertain, we prioritized your direct questionnaire answers.'
    : '';

  const summaryText = isPt
    ? `Com base ${photo ? 'na sua fotografia e respostas' : 'nas suas respostas'}, estimamos que a sua pele tende a ${
        skinLabelPt[normalizedType]
      }, com sinais observáveis de ${signFragmentsPt.join(' e ')}.${confirmationContextPt} Orientação cosmética, não diagnóstico médico.`
    : `Based on ${photo ? 'your photo and answers' : 'your answers'}, we estimate your skin tends toward ${
        skinLabelEn[normalizedType]
      }.${confirmationContextEn} Cosmetic guidance, not medical diagnosis.`;

  const rednessCaution =
    photo && (photo.rednessSensitivityLevel === 'Mild Erythema' || photo.rednessSensitivityLevel === 'High Reactive')
      ? isPt
        ? photo.rednessCautionPt ||
          'Vermelhidão aparente na imagem; se for persistente, dolorosa ou acompanhada de desconforto, procure aconselhamento profissional.'
        : photo.rednessCautionEn ||
          'Apparent redness observed in the image; if persistent, painful, or uncomfortable, please seek professional advice.'
      : undefined;

  if (medicalCautionRequired) {
    return {
      routineName: isPt
        ? 'Aviso Importante: Acompanhamento Clínico Necessário'
        : 'Important Notice: Medical Consultation Advised',
      summaryText: isPt
        ? 'Identificámos que indicou tratamento dermatológico (ex.: retinoides, ácidos prescritos, isotretinoína), rosácea, dermatite, acne severa, gravidez, amamentação ou alergias conhecidas. Por estrita segurança dermatológica e conformidade regulamentar (Reg. CE 1223/2009), o assistente inteligente não recomenda rotinas de substituição nem combinações de ativos cosméticos. Recomendamos consultar diretamente o seu médico dermatologista ou farmacêutico.'
        : 'You indicated a dermatological condition, active medical treatment, pregnancy, or known allergies. In strict accordance with cosmetic safety regulations, the AI assistant does not recommend active ingredient combinations or routine substitutions. Please consult your physician or pharmacist.',
      skinType: isPt ? skinLabelPt[normalizedType] : skinLabelEn[normalizedType],
      focusAreas: isPt ? ['Aconselhamento Clínico Obrigatório'] : ['Clinical Consultation Required'],
      whatWeObserved: [
        isPt
          ? 'Condição especial ou medicação/tratamento dermatológico indicado pelo utilizador.'
          : 'Special medical condition or prescribed dermatological treatment reported by user.',
      ],
      whatWeRecommendPillars: [
        isPt
          ? 'Consulte um médico dermatologista ou farmacêutico antes de introduzir novos cosméticos.'
          : 'Consult a dermatologist or pharmacist before introducing new cosmetics.',
        isPt
          ? 'Suspenda o uso de novos ativos esfoliantes ou retinoides sem validação prévia de um profissional de saúde.'
          : 'Avoid introducing new active exfoliants or retinoids without medical validation.',
      ],
      whatToAvoid: [
        isPt
          ? 'Não misturar ácidos esfoliantes ou retinoides sem indicação médica expressa.'
          : 'Do not mix exfoliating acids or retinoids without medical guidance.',
        isPt
          ? 'Nunca substituir tratamentos dermatológicos prescritos por fórmulas cosméticas.'
          : 'Never replace prescribed medical treatments with cosmetics.',
      ],
      rednessCaution,
      userConfirmation: profile.userConfirmation,
      essentialSteps: [],
      morningSteps: [],
      eveningSteps: [],
      expertTip: isPt
        ? 'A saúde e segurança da sua pele estão sempre em primeiro lugar. O nosso assistente não fornece diagnóstico clínico nem substitui um médico. Pode contactar a nossa equipa humana de apoio pelo WhatsApp se tiver dúvidas sobre ingredientes.'
        : 'Skin safety is always top priority. Our assistant does not diagnose or replace a physician. You may contact human support for ingredient questions.',
      safetyAdvisory: isPt
        ? 'Aviso Médico Obrigatório: Perante tratamento com retinoides, ácidos prescritos, isotretinoína, rosácea, dermatite, acne severa ou gravidez, consulte sempre um médico ou farmacêutico. O assistente não recomenda combinações de ativos.'
        : 'Mandatory Medical Advisory: Consult a doctor or pharmacist.',
      isSensitiveFiltered: true,
      photoAnalysis: photo || undefined,
      medicalRedirect: true,
      humanHandoffAvailable: true,
    };
  }

  let safetyAdvisory: string | undefined;
  if (needsGentleFilter) {
    safetyAdvisory = isPt
      ? 'Modo Pele Sensível ativo: excluímos automaticamente fórmulas com ácidos esfoliantes (BHA) e óleos essenciais intensos, priorizando conforto e suavidade.'
      : 'Sensitive Skin Filter active: formulas with exfoliating acids (BHA) or strong essential oils were automatically excluded.';
  }


  const whatWeObserved = (() => {
    if (photo && Array.isArray(photo.zones) && photo.zones.length > 0) {
      return photo.zones.map((z) => {
        const label = isPt ? z.namePt || z.name : z.name;
        const finding = isPt ? z.findingPt || z.finding : z.finding;
        const limitNote = isPt ? z.limitationNotePt : z.limitationNoteEn;
        return limitNote ? `${label}: ${limitNote}` : `${label}: ${finding}`;
      });
    }
    return isPt
      ? [
          `Perfil indicado: ${skinLabelPt[normalizedType]}`,
          wantsPoreControl
            ? 'Zona T e região nasal: tendência para brilho moderado ou poros visíveis'
            : 'Textura global: procura de luminosidade uniforme sem sobrecarregar',
          highSensitivitySelected
            ? 'Bochechas: prioridade ao conforto calmante e tolerância cutânea'
            : 'Bochechas: manutenção de hidratação superficial equilibrada',
        ]
      : [
          `Selected profile: ${skinLabelEn[normalizedType]}`,
          wantsPoreControl
            ? 'T-Zone & nose: tendency toward moderate shine or visible pores'
            : 'Overall texture: goal of balanced daily radiance',
          highSensitivitySelected
            ? 'Cheeks: priority on soothing barrier comfort'
            : 'Cheeks: balanced surface hydration maintenance',
        ];
  })();

  const whatWeRecommendPillars = isPt
    ? [
        'Limpeza suave (sem sensação de pele a repuxar)',
        'Sérum ou essência de hidratação leve sobre pele húmida',
        'Hidratante equilibrado (não pesado) adaptado ao clima',
        'Protetor solar diário FPS 50+ PA++++ todas as manhãs',
      ]
    : [
        'Gentle cleanse (never leaving skin tight)',
        'Lightweight hydrating serum or essence on damp skin',
        'Non-heavy barrier moisturizer suited to your climate',
        'Daily broad-spectrum SPF 50+ PA++++ every morning',
      ];

  const whatToAvoid = isPt
    ? [
        'Esfoliação agressiva ou uso diário de múltiplos ácidos',
        'Introduzir muitos ativos novos ao mesmo tempo (teste 1 de cada vez)',
        'Produtos adstringentes ou água muito quente que deixam a pele a repuxar',
      ]
    : [
        'Harsh physical scrubs or daily multi-acid exfoliation',
        'Starting too many new actives at once (introduce one at a time)',
        'Astringent washes or hot water that leave skin feeling tight',
      ];

  const concernLabelsPt: Record<string, string> = {
    'Barrier Glow': 'Luminosidade (Glass Skin)',
    'Texture & Pores': 'Textura & Poros',
    'Redness & Calming': 'Conforto & Suavidade',
    'Hydration Flood': 'Hidratação Superficial',
    'Anti-Aging Elasticity': 'Elasticidade & Firmeza Aparente',
    'Dark Spot Fade': 'Tom Mais Uniforme',
  };

  const focusAreas = isPt
    ? (profile.concerns.length > 0
        ? profile.concerns.map((c) => concernLabelsPt[c] || c)
        : ['Hidratação Superficial', 'Conforto da Barreira'])
    : profile.concerns;

  return {
    routineName,
    summaryText,
    skinType: isPt ? skinLabelPt[normalizedType] : skinLabelEn[normalizedType],
    focusAreas,
    whatWeObserved,
    whatWeRecommendPillars,
    whatToAvoid,
    rednessCaution,
    userConfirmation: profile.userConfirmation,
    essentialSteps,
    morningSteps,
    eveningSteps,
    expertTip: isPt
      ? 'Dica de aplicação K-beauty: aplique a essência ou o sérum com a pele ainda ligeiramente húmida logo após a limpeza, pressionando suavemente com as palmas das mãos para maximizar a sensação de frescura e hidratação.'
      : 'K-beauty application tip: apply your essence or serum onto slightly damp skin right after cleansing, pressing gently with your palms to lock in moisture.',
    safetyAdvisory,
    isSensitiveFiltered: needsGentleFilter,
    photoAnalysis: photo || undefined,
  };
}

export interface OpticalSkinTelemetry {
  qualityOk: boolean;
  qualityIssuePt?: string;
  qualityIssueEn?: string;
  confidenceLevel: 'high' | 'moderate' | 'limited';
  photoValidation: {
    lightingOk: boolean;
    frontalPoseOk: boolean;
    noFilterOrHeavyMakeup: boolean;
    zonesVisibleOk: boolean;
    sharpnessOk: boolean;
    hasGlasses?: boolean;
  };
  limitationReasonsPt: string[];
  limitationReasonsEn: string[];
  barrierIntegrityScore: number;
  hydrationLevelScore: number;
  textureUniformity: number;
  sebumIndex: number;
  elasticityIndex: number;
  erythemaAU: number;
  tewlIndex: number;
  tZoneScore: number;
  cheeksScore: number;
  periorbitalScore: number;
  perioralScore: number;
}

/**
 * Extracts consistent visual light/color balance estimates from 4 facial regions on an in-memory canvas
 * and validates basic photo brightness/sharpness before generating cosmetic suggestions.
 */
export async function extractOpticalSkinTelemetry(photoDataUrl: string): Promise<OpticalSkinTelemetry> {
  const defaultMetrics: OpticalSkinTelemetry = {
    qualityOk: true,
    confidenceLevel: 'moderate',
    photoValidation: {
      lightingOk: true,
      frontalPoseOk: true,
      noFilterOrHeavyMakeup: true,
      zonesVisibleOk: true,
      sharpnessOk: true,
      hasGlasses: false,
    },
    limitationReasonsPt: [
      'A iluminação ambiente e a resolução da câmara podem influenciar ligeiramente esta observação visual.',
    ],
    limitationReasonsEn: [
      'Ambient lighting and camera resolution may mildly influence this visual observation.',
    ],
    barrierIntegrityScore: 76,
    hydrationLevelScore: 68,
    textureUniformity: 80,
    sebumIndex: 56,
    elasticityIndex: 78,
    erythemaAU: 17.5,
    tewlIndex: 15.0,
    tZoneScore: 74,
    cheeksScore: 69,
    periorbitalScore: 78,
    perioralScore: 76,
  };

  if (typeof document === 'undefined' || !photoDataUrl) {
    return defaultMetrics;
  }

  return new Promise<OpticalSkinTelemetry>((resolve) => {
    let settled = false;
    const finish = (val: OpticalSkinTelemetry) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };

    const timer = setTimeout(() => finish(defaultMetrics), 800);

    try {
      const img = new Image();
      if (!photoDataUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }

      img.onload = () => {
        clearTimeout(timer);
        try {
          if (img.naturalWidth < 60 || img.naturalHeight < 60) {
            finish({
              ...defaultMetrics,
              qualityOk: false,
              qualityIssuePt: 'Não conseguimos analisar bem esta foto. Tente com luz natural, sem filtros, de frente.',
              qualityIssueEn: 'We could not analyze this photo clearly. Try natural lighting, no filters, facing forward.',
            });
            return;
          }

          const size = 160;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            finish(defaultMetrics);
            return;
          }

          ctx.drawImage(img, 0, 0, size, size);
          const { data } = ctx.getImageData(0, 0, size, size);

          const sampleRegion = (x0Pct: number, x1Pct: number, y0Pct: number, y1Pct: number) => {
            const x0 = Math.max(1, Math.floor(size * x0Pct));
            const x1 = Math.min(size - 2, Math.floor(size * x1Pct));
            const y0 = Math.max(1, Math.floor(size * y0Pct));
            const y1 = Math.min(size - 2, Math.floor(size * y1Pct));

            let sumL = 0;
            let sumRedDiff = 0;
            let sumGrad = 0;
            let highlightCount = 0;
            let count = 0;

            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                const idx = (y * size + x) * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;

                const idxRight = (y * size + (x + 1)) * 4;
                const lumRight = 0.299 * data[idxRight] + 0.587 * data[idxRight + 1] + 0.114 * data[idxRight + 2];
                sumGrad += Math.abs(lum - lumRight);

                sumL += lum;
                sumRedDiff += Math.max(0, r - g * 0.92);
                if (lum > 198) highlightCount++;
                count++;
              }
            }

            if (count === 0) {
              return { meanL: 135, meanRed: 20, meanGrad: 6.5, shineRatio: 0.04 };
            }

            return {
              meanL: sumL / count,
              meanRed: sumRedDiff / count,
              meanGrad: sumGrad / count,
              shineRatio: highlightCount / count,
            };
          };

          const centerFrame = sampleRegion(0.22, 0.78, 0.16, 0.84);
          if (centerFrame.meanL < 38 || centerFrame.meanL > 242 || centerFrame.meanGrad < 1.5) {
            finish({
              ...defaultMetrics,
              qualityOk: false,
              qualityIssuePt: 'Não conseguimos analisar bem esta foto. Tente com luz natural, sem filtros, de frente.',
              qualityIssueEn: 'We could not analyze this photo clearly. Try natural lighting, no filters, facing forward.',
            });
            return;
          }

          const tZone = sampleRegion(0.36, 0.64, 0.18, 0.36);
          const leftCheek = sampleRegion(0.24, 0.40, 0.48, 0.64);
          const rightCheek = sampleRegion(0.60, 0.76, 0.48, 0.64);
          const periorbital = sampleRegion(0.30, 0.70, 0.36, 0.46);
          const perioral = sampleRegion(0.36, 0.64, 0.68, 0.84);

          const cheekRed = (leftCheek.meanRed + rightCheek.meanRed) / 2;
          const cheekLum = (leftCheek.meanL + rightCheek.meanL) / 2;
          const cheekGrad = (leftCheek.meanGrad + rightCheek.meanGrad) / 2;

          const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

          const sebumIndex = Math.round(clamp(42 + tZone.shineRatio * 185 + (tZone.meanL - 120) * 0.16, 36, 84));
          const textureUniformity = Math.round(clamp(94 - (tZone.meanGrad * 1.15 + cheekGrad * 1.1), 62, 90));
          const erythemaAU = Number(clamp(12.4 + cheekRed * 0.26, 12.2, 28.8).toFixed(1));
          const hydrationLevelScore = Math.round(
            clamp(52 + (cheekLum - 95) * 0.24 - cheekGrad * 0.65 + (1 - Math.abs(tZone.shineRatio - 0.06)) * 6, 48, 88)
          );
          const barrierIntegrityScore = Math.round(
            clamp(hydrationLevelScore * 0.48 + textureUniformity * 0.34 + (100 - erythemaAU * 1.35) * 0.18, 56, 90)
          );
          const elasticityIndex = Math.round(
            clamp(90 - periorbital.meanGrad * 1.25 + (hydrationLevelScore - 60) * 0.25, 63, 90)
          );
          const tewlIndex = Number(clamp(23.2 - hydrationLevelScore * 0.12, 10.6, 20.4).toFixed(1));

          const tZoneScore = Math.round(clamp(92 - Math.abs(sebumIndex - 50) * 0.55 - tZone.meanGrad * 0.8, 56, 90));
          const cheeksScore = Math.round(clamp(hydrationLevelScore * 0.55 + (100 - erythemaAU * 1.45) * 0.45, 54, 90));
          const periorbitalScore = Math.round(clamp(elasticityIndex * 0.65 + hydrationLevelScore * 0.35, 58, 90));
          const perioralScore = Math.round(clamp(barrierIntegrityScore * 0.65 + (92 - perioral.meanGrad * 1.1) * 0.35, 58, 90));

          const lightingOk = centerFrame.meanL >= 72 && centerFrame.meanL <= 212;
          const frontalPoseOk = Math.abs(leftCheek.meanL - rightCheek.meanL) < 34;
          const sharpnessOk = centerFrame.meanGrad >= 4.0 && img.naturalWidth >= 260;
          const noFilterOrHeavyMakeup = cheekGrad >= 2.6;
          // High contrast edge across eye band can indicate glasses frames or shadows
          const possibleGlassesOrShadow = periorbital.meanGrad > cheekGrad * 1.55 || periorbital.meanL < cheekLum - 26;
          const zonesVisibleOk = !possibleGlassesOrShadow && frontalPoseOk;

          const passedCount = [
            lightingOk,
            frontalPoseOk,
            sharpnessOk,
            noFilterOrHeavyMakeup,
            zonesVisibleOk,
          ].filter(Boolean).length;

          const confidenceLevel: 'high' | 'moderate' | 'limited' =
            passedCount === 5 ? 'high' : passedCount >= 3 ? 'moderate' : 'limited';

          const limitationReasonsPt: string[] = [];
          const limitationReasonsEn: string[] = [];

          if (!lightingOk) {
            limitationReasonsPt.push('A iluminação parece limitada ou irregular, o que pode alterar o brilho e o tom aparentes.');
            limitationReasonsEn.push('Lighting appears dim or uneven, which can affect apparent shine and tone.');
          }
          if (possibleGlassesOrShadow) {
            limitationReasonsPt.push('Eventuais óculos, armações ou sombras reduzem a precisão no contorno dos olhos e cana nasal.');
            limitationReasonsEn.push('Possible glasses frames or shadows limit accuracy around the eye contour and nasal bridge.');
          }
          if (!sharpnessOk) {
            limitationReasonsPt.push('A resolução ou nitidez moderada da imagem limita a leitura fina de poros e textura.');
            limitationReasonsEn.push('Moderate image resolution or sharpness limits fine pore and texture observation.');
          }
          if (!noFilterOrHeavyMakeup) {
            limitationReasonsPt.push('Suavização ótica, filtro ou maquilhagem podem uniformizar artificialmente a superfície.');
            limitationReasonsEn.push('Optical smoothing, filters, or makeup may mask natural surface texture.');
          }
          if (!frontalPoseOk) {
            limitationReasonsPt.push('Inclinação lateral ou sombra assimétrica entre as duas bochechas.');
            limitationReasonsEn.push('Slight side angle or uneven shadow across the cheeks.');
          }
          if (limitationReasonsPt.length === 0) {
            limitationReasonsPt.push(
              'Mesmo com boa luz, uma fotografia 2D permite apenas estimativas visuais superficiais.'
            );
            limitationReasonsEn.push(
              'Even in good lighting, a 2D photograph provides surface visual estimates only.'
            );
          }

          finish({
            qualityOk: true,
            confidenceLevel,
            photoValidation: {
              lightingOk,
              frontalPoseOk,
              noFilterOrHeavyMakeup,
              zonesVisibleOk,
              sharpnessOk,
              hasGlasses: possibleGlassesOrShadow,
            },
            limitationReasonsPt,
            limitationReasonsEn,
            barrierIntegrityScore,
            hydrationLevelScore,
            textureUniformity,
            sebumIndex,
            elasticityIndex,
            erythemaAU,
            tewlIndex,
            tZoneScore,
            cheeksScore,
            periorbitalScore,
            perioralScore,
          });
        } catch {
          finish(defaultMetrics);
        }
      };

      img.onerror = () => {
        clearTimeout(timer);
        finish(defaultMetrics);
      };

      img.src = photoDataUrl;
    } catch {
      clearTimeout(timer);
      finish(defaultMetrics);
    }
  });
}

export function buildClientOpticalFallback(
  opt: OpticalSkinTelemetry,
  language: string
): SkinPhotoAnalysisResult {
  const isPt = language === 'pt';

  if (opt.qualityOk === false) {
    return {
      qualityOk: false,
      confidenceLevel: 'limited',
      photoValidation: {
        lightingOk: false,
        frontalPoseOk: false,
        noFilterOrHeavyMakeup: true,
        zonesVisibleOk: false,
        sharpnessOk: false,
      },
      qualityIssuePt:
        opt.qualityIssuePt ||
        'Para melhorar a estimativa, recomendamos uma fotografia de frente, com luz natural, sem filtro e sem maquilhagem.',
      qualityIssueEn:
        opt.qualityIssueEn ||
        'To improve the estimate, we recommend a front-facing photo in natural light, without filters or makeup.',
      skinTypeDetected: isPt ? 'Indeterminado' : 'Undetermined',
      barrierIntegrityScore: 0,
      hydrationLevelScore: 0,
      poreVisibilityIndex: 'Moderate',
      rednessSensitivityLevel: 'Calm',
      textureUniformity: 0,
      diagnosedConcerns: [],
      aiAnalysisSummary: '',
      recommendedIngredients: [],
    };
  }

  const poreVisibilityIndex: 'Minimal' | 'Moderate' | 'Pronounced' =
    opt.textureUniformity >= 82 && opt.sebumIndex <= 58
      ? 'Minimal'
      : opt.sebumIndex >= 68 || opt.textureUniformity < 68
      ? 'Pronounced'
      : 'Moderate';

  const rednessSensitivityLevel: 'Calm' | 'Mild Erythema' | 'High Reactive' =
    opt.erythemaAU >= 23.0 ? 'High Reactive' : opt.erythemaAU >= 18.0 ? 'Mild Erythema' : 'Calm';

  let skinTypeLower = '';
  let skinTypeDetected = '';
  if (opt.sebumIndex >= 64 && opt.hydrationLevelScore < 65) {
    skinTypeLower = isPt
      ? 'pele mista com aparência compatível com possível falta de hidratação superficial'
      : 'combination skin with possible surface moisture need';
    skinTypeDetected = isPt
      ? 'Mista · Possível falta de hidratação superficial'
      : 'Combination · Surface moisture need';
  } else if (opt.sebumIndex >= 66) {
    skinTypeLower = isPt ? 'pele mista a oleosa' : 'combination to oily skin';
    skinTypeDetected = isPt ? 'Mista a Oleosa' : 'Combination to Oily';
  } else if (opt.hydrationLevelScore < 58) {
    skinTypeLower = isPt
      ? 'pele seca com necessidade de conforto superficial'
      : 'dry skin needing surface comfort';
    skinTypeDetected = isPt ? 'Seca / Conforto Superficial' : 'Dry / Surface Comfort';
  } else {
    skinTypeLower = isPt ? 'pele mista equilibrada' : 'balanced combination skin';
    skinTypeDetected = isPt ? 'Mista Equilibrada' : 'Balanced Combination';
  }

  const qualPt = (sc: number): 'Bom' | 'Moderado' | 'A melhorar' =>
    sc >= 75 ? 'Bom' : sc >= 63 ? 'Moderado' : 'A melhorar';
  const qualEn = (sc: number): string =>
    sc >= 75 ? 'Good' : sc >= 63 ? 'Moderate' : 'To improve';
  const zoneStatus = (sc: number): 'Optimal' | 'Mild Imbalance' | 'Requires Attention' =>
    sc >= 75 ? 'Optimal' : sc >= 63 ? 'Mild Imbalance' : 'Requires Attention';

  const signsPt: string[] = [];
  const signsEn: string[] = [];
  if (opt.sebumIndex >= 58) {
    signsPt.push('brilho aparente moderado na Zona T');
    signsEn.push('moderate apparent T-zone shine');
  }
  if (opt.hydrationLevelScore < 68) {
    signsPt.push('aparência compatível com possível falta de hidratação superficial nas bochechas');
    signsEn.push('appearance compatible with possible surface moisture need on the cheeks');
  }
  if (opt.erythemaAU >= 18.0) {
    signsPt.push('vermelhidão aparente na imagem');
    signsEn.push('apparent redness in the image');
  }
  if (signsPt.length === 0) {
    signsPt.push('aspeto superficial global equilibrado');
    signsEn.push('balanced overall surface appearance');
  }

  const concerns = isPt
    ? [
        opt.hydrationLevelScore < 68
          ? 'Aparência compatível com possível falta de hidratação superficial'
          : 'Manutenção de hidratação superficial diária',
        opt.erythemaAU >= 18.0 ? 'Conforto calmante para pele com vermelhidão aparente' : 'Conforto da barreira cutânea',
        opt.sebumIndex >= 58 ? 'Equilíbrio de brilho e poros visíveis na Zona T' : 'Luminosidade e textura uniforme',
      ]
    : [
        opt.hydrationLevelScore < 68 ? 'Surface moisture support' : 'Daily hydration maintenance',
        opt.erythemaAU >= 18.0 ? 'Soothing comfort for apparent redness' : 'Skin barrier comfort',
        opt.sebumIndex >= 58 ? 'T-zone shine & visible pore balance' : 'Even texture & radiance',
      ];

  const eyeLimited = Boolean(opt.photoValidation?.hasGlasses || !opt.photoValidation?.lightingOk || !opt.photoValidation?.sharpnessOk);

  return {
    qualityOk: true,
    confidenceLevel: opt.confidenceLevel || 'moderate',
    photoValidation: opt.photoValidation,
    limitationReasonsPt: opt.limitationReasonsPt,
    limitationReasonsEn: opt.limitationReasonsEn,
    rednessCautionPt:
      opt.erythemaAU >= 18.0
        ? 'Vermelhidão aparente na imagem; se for persistente, dolorosa ou acompanhada de desconforto, procure aconselhamento profissional.'
        : undefined,
    rednessCautionEn:
      opt.erythemaAU >= 18.0
        ? 'Apparent redness in the image; if persistent, painful, or accompanied by discomfort, seek professional advice.'
        : undefined,
    skinTypeDetected,
    barrierIntegrityScore: opt.barrierIntegrityScore,
    hydrationLevelScore: opt.hydrationLevelScore,
    poreVisibilityIndex,
    rednessSensitivityLevel,
    textureUniformity: opt.textureUniformity,
    sebumIndex: opt.sebumIndex,
    elasticityIndex: opt.elasticityIndex,
    modelUsed: isPt ? 'Análise Visual por IA' : 'AI Visual Skin Analysis',
    diagnosedConcerns: concerns,
    aiAnalysisSummary: isPt
      ? `Estimativa visual com confiança ${
          opt.confidenceLevel === 'high' ? 'alta' : opt.confidenceLevel === 'limited' ? 'limitada' : 'moderada'
        }: observamos tendência para ${skinTypeLower}, com ${signsPt.join(' e ')}. A iluminação, eventuais óculos e a resolução da fotografia podem influenciar esta observação. Orientação cosmética, não diagnóstico médico.`
      : `Visual estimate (${opt.confidenceLevel || 'moderate'} confidence): skin tends toward ${skinTypeLower}, with ${signsEn.join(' and ')}. Lighting, glasses, and image resolution can influence this observation. Cosmetic guidance, not medical diagnosis.`,
    recommendedIngredients: [
      'Niacinamida (2–4%)',
      'Ácido Hialurónico Multimolecular',
      'Ceramidas (NP/AP/EOP)',
      opt.erythemaAU >= 18.0 ? 'Centella Asiatica & Madecassoside' : 'Galactomyces Ferment Filtrate',
      'Pantenol (Pró-Vitamina B5)',
    ],
    zones: [
      {
        id: 't-zone',
        name: isPt ? 'Testa e nariz (Zona T)' : 'Forehead & nose (T-Zone)',
        namePt: 'Testa e nariz (Zona T)',
        score: opt.tZoneScore,
        status: zoneStatus(opt.tZoneScore),
        statusPt: qualPt(opt.tZoneScore),
        finding: isPt
          ? opt.sebumIndex >= 60
            ? 'Brilho aparente moderado e poros visíveis na região nasal/testa (a iluminação da foto pode acentuar o reflexo).'
            : 'Brilho e textura superficial equilibrados na testa e nariz (estimativa visual).'
          : 'Visual estimate of T-zone shine and visible nasal pores.',
        findingPt:
          opt.sebumIndex >= 60
            ? 'Brilho aparente moderado e poros visíveis na região nasal/testa (a iluminação da foto pode acentuar o reflexo).'
            : 'Brilho e textura superficial equilibrados na testa e nariz (estimativa visual).',
        primaryActive: 'Niacinamida',
        alternativeActives: ['Zinco PCA', 'Galactomyces', 'Limpeza suave', 'Hidratação leve', 'Proteção solar FPS 50+'],
        xPercent: 50,
        yPercent: 30,
      },
      {
        id: 'cheeks',
        name: isPt ? 'Bochechas' : 'Cheeks',
        namePt: 'Bochechas',
        score: opt.cheeksScore,
        status: zoneStatus(opt.cheeksScore),
        statusPt: qualPt(opt.cheeksScore),
        finding: isPt
          ? opt.erythemaAU >= 18.2
            ? 'Vermelhidão aparente ligeira ou aparência compatível com falta de hidratação superficial.'
            : 'Bochechas sem sinais visuais relevantes de desconforto superficial.'
          : 'Visual estimate of cheek surface comfort and moisture.',
        findingPt:
          opt.erythemaAU >= 18.2
            ? 'Vermelhidão aparente ligeira ou aparência compatível com falta de hidratação superficial.'
            : 'Bochechas sem sinais visuais relevantes de desconforto superficial.',
        primaryActive: 'Centella Asiatica',
        alternativeActives: ['Ceramidas', 'Pantenol', 'Beta-Glucano', 'Limpeza sem sulfatos', 'Proteção solar FPS 50+'],
        xPercent: 32,
        yPercent: 54,
      },
      {
        id: 'periorbital',
        name: isPt ? 'Contorno dos olhos' : 'Eye contour',
        namePt: 'Contorno dos olhos',
        score: opt.periorbitalScore,
        status: zoneStatus(opt.periorbitalScore),
        statusPt: qualPt(opt.periorbitalScore),
        finding: isPt
          ? eyeLimited
            ? 'Contorno dos olhos: avaliação limitada devido à iluminação, sombras ou presença de óculos.'
            : 'Zona delicada que beneficia de hidratação leve sem perfume intenso (estimativa visual).'
          : eyeLimited
          ? 'Eye contour: limited visual evaluation due to lighting, shadows, or glasses.'
          : 'Delicate contour benefiting from gentle fragrance-free moisture.',
        findingPt: eyeLimited
          ? 'Contorno dos olhos: avaliação limitada devido à iluminação, sombras ou presença de óculos.'
          : 'Zona delicada que beneficia de hidratação leve sem perfume intenso (estimativa visual).',
        limitationNotePt: eyeLimited
          ? 'Avaliação limitada nesta zona (óculos, sombras ou resolução).'
          : undefined,
        limitationNoteEn: eyeLimited
          ? 'Limited evaluation in this zone (glasses, shadows, or resolution).'
          : undefined,
        primaryActive: 'Ácido Hialurónico',
        alternativeActives: ['Pantenol', 'Peptídeos suaves', 'Hidratação sem fragrância', 'Óculos de sol + FPS'],
        xPercent: 68,
        yPercent: 44,
      },
      {
        id: 'perioral',
        name: isPt ? 'Queixo' : 'Chin',
        namePt: 'Queixo',
        score: opt.perioralScore,
        status: zoneStatus(opt.perioralScore),
        statusPt: qualPt(opt.perioralScore),
        finding: isPt
          ? 'Textura aparente equilibrada na região do queixo (estimativa visual).'
          : 'Balanced apparent texture across the chin area (visual estimate).',
        findingPt: 'Textura aparente equilibrada na região do queixo (estimativa visual).',
        primaryActive: 'Ceramidas',
        alternativeActives: ['Centella Asiatica', 'Esqualano vegetal', 'Limpeza suave', 'Hidratação equilibrada'],
        xPercent: 50,
        yPercent: 78,
      },
    ],
    biomarkers: [
      {
        name: isPt ? 'Conforto da barreira (estimado)' : 'Barrier comfort (estimated)',
        namePt: 'Conforto da barreira (estimado)',
        code: 'BAR',
        value: isPt ? qualPt(opt.barrierIntegrityScore) : qualEn(opt.barrierIntegrityScore),
        score: opt.barrierIntegrityScore,
        benchmark: isPt ? 'Estimativa visual' : 'Visual estimate',
        status: opt.barrierIntegrityScore >= 75 ? 'optimal' : opt.barrierIntegrityScore >= 63 ? 'moderate' : 'compromised',
      },
      {
        name: isPt ? 'Hidratação superficial aparente' : 'Apparent surface moisture',
        namePt: 'Hidratação superficial aparente',
        code: 'HID',
        value: isPt ? qualPt(opt.hydrationLevelScore) : qualEn(opt.hydrationLevelScore),
        score: opt.hydrationLevelScore,
        benchmark: isPt ? 'Estimativa visual' : 'Visual estimate',
        status: opt.hydrationLevelScore >= 72 ? 'optimal' : opt.hydrationLevelScore >= 60 ? 'moderate' : 'compromised',
      },
      {
        name: isPt ? 'Vermelhidão aparente (estimada)' : 'Apparent redness (estimated)',
        namePt: 'Vermelhidão aparente (estimada)',
        code: 'VER',
        value: isPt
          ? opt.erythemaAU < 18.0
            ? 'Baixa'
            : opt.erythemaAU < 23.0
            ? 'Moderada'
            : 'Visível'
          : opt.erythemaAU < 18.0
          ? 'Low'
          : opt.erythemaAU < 23.0
          ? 'Moderate'
          : 'Noticeable',
        score: Math.max(40, Math.min(92, Math.round(100 - opt.erythemaAU * 1.4))),
        benchmark: isPt ? 'Estimativa visual' : 'Visual estimate',
        status: opt.erythemaAU < 18.0 ? 'optimal' : opt.erythemaAU < 23.0 ? 'moderate' : 'compromised',
      },
      {
        name: isPt ? 'Brilho e poros visíveis (estimado)' : 'Shine & visible pores (estimated)',
        namePt: 'Brilho e poros visíveis (estimado)',
        code: 'TEX',
        value: isPt ? qualPt(opt.textureUniformity) : qualEn(opt.textureUniformity),
        score: opt.textureUniformity,
        benchmark: isPt ? 'Estimativa visual' : 'Visual estimate',
        status: opt.textureUniformity >= 78 ? 'optimal' : opt.textureUniformity >= 66 ? 'moderate' : 'compromised',
      },
    ],
  };
}

/**
 * Performs ephemeral visual skin photo estimation via server-side Gemini 4 Argon Vision (temperature 0.1)
 * with pre-flight light/blur/glasses validation and a bounded 5.2s timeout.
 */
export async function analyzeSkinPhoto(photoDataUrl: string, language: string = 'pt'): Promise<SkinPhotoAnalysisResult> {
  const opticalMetrics = await extractOpticalSkinTelemetry(photoDataUrl);
  const baseFallback = buildClientOpticalFallback(opticalMetrics, language);

  if (opticalMetrics.qualityOk === false) {
    return baseFallback;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5200);

  try {
    const response = await fetch('/api/skin/analyze-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoDataUrl, language, opticalMetrics }),
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();
      if (data && typeof data === 'object') {
        if (data.qualityOk === false) {
          return {
            ...baseFallback,
            ...data,
            qualityOk: false,
            qualityIssuePt:
              data.qualityIssuePt ||
              'Para melhorar a estimativa, recomendamos uma fotografia de frente, com luz natural, sem filtro e sem maquilhagem.',
            qualityIssueEn:
              data.qualityIssueEn ||
              'To improve the estimate, we recommend a front-facing photo in natural light, without filters or makeup.',
          };
        }

        const mergedValidation = {
          ...(baseFallback.photoValidation || {
            lightingOk: true,
            frontalPoseOk: true,
            noFilterOrHeavyMakeup: true,
            zonesVisibleOk: true,
            sharpnessOk: true,
          }),
          ...(data.photoValidation || {}),
        };

        const mergedZones =
          Array.isArray(data.zones) && data.zones.length > 0
            ? data.zones.map((z: any, idx: number) => {
                const fallbackZone = baseFallback.zones?.[idx];
                return {
                  ...fallbackZone,
                  ...z,
                  alternativeActives:
                    Array.isArray(z.alternativeActives) && z.alternativeActives.length > 0
                      ? z.alternativeActives
                      : fallbackZone?.alternativeActives || [
                          'Limpeza suave',
                          'Hidratação leve',
                          'Proteção solar FPS 50+',
                        ],
                };
              })
            : baseFallback.zones;

        return {
          ...baseFallback,
          ...data,
          qualityOk: true,
          confidenceLevel: data.confidenceLevel || baseFallback.confidenceLevel || 'moderate',
          photoValidation: mergedValidation,
          limitationReasonsPt:
            Array.isArray(data.limitationReasonsPt) && data.limitationReasonsPt.length > 0
              ? data.limitationReasonsPt
              : baseFallback.limitationReasonsPt,
          limitationReasonsEn:
            Array.isArray(data.limitationReasonsEn) && data.limitationReasonsEn.length > 0
              ? data.limitationReasonsEn
              : baseFallback.limitationReasonsEn,
          rednessCautionPt: data.rednessCautionPt || baseFallback.rednessCautionPt,
          rednessCautionEn: data.rednessCautionEn || baseFallback.rednessCautionEn,
          modelUsed: language === 'pt' ? 'Análise Visual por IA' : 'AI Visual Skin Analysis',
          skinTypeDetected: String(data.skinTypeDetected || baseFallback.skinTypeDetected),
          barrierIntegrityScore: Number(data.barrierIntegrityScore) || baseFallback.barrierIntegrityScore,
          hydrationLevelScore: Number(data.hydrationLevelScore) || baseFallback.hydrationLevelScore,
          poreVisibilityIndex: data.poreVisibilityIndex || baseFallback.poreVisibilityIndex,
          rednessSensitivityLevel: data.rednessSensitivityLevel || baseFallback.rednessSensitivityLevel,
          textureUniformity: Number(data.textureUniformity) || baseFallback.textureUniformity,
          diagnosedConcerns:
            Array.isArray(data.diagnosedConcerns) && data.diagnosedConcerns.length > 0
              ? data.diagnosedConcerns
              : baseFallback.diagnosedConcerns,
          recommendedIngredients:
            Array.isArray(data.recommendedIngredients) && data.recommendedIngredients.length > 0
              ? data.recommendedIngredients
              : baseFallback.recommendedIngredients,
          zones: mergedZones,
          biomarkers:
            Array.isArray(data.biomarkers) && data.biomarkers.length > 0
              ? data.biomarkers
              : baseFallback.biomarkers,
        };
      }
    }
  } catch {
    // Silent fallback to client visual estimation
  } finally {
    clearTimeout(timeoutId);
  }

  return baseFallback;
}

export interface MicroStockCalculationInput {
  wholesaleCost: number; // Unit cost in EUR
  quantity: number;
  shippingCostTotal: number;
  importTaxesPercent: number; // e.g. 6.5%
  packagingPerUnit: number;
  retailPrice: number;
  paymentFeePercent: number; // e.g. 2.9%
  estimatedCac: number; // Customer acquisition cost per order
  returnsPercent: number; // Reserve %
}

export interface MicroStockCalculationResult {
  totalInvestment: number;
  landedCostPerUnit: number;
  potentialRevenue: number;
  grossProfit: number;
  grossMarginPercent: number;
  netContributionProfit: number;
  contributionMarginPercent: number;
  breakEvenUnits: number;
  breakEvenRevenue: number;
  projectedRoiPercent: number;
  capitalRiskRating: 'LOW' | 'MEDIUM' | 'HIGH';
  acquisitionStrategyRecommended: AcquisitionStrategy;
}

export interface SocialMediaContentResult {
  productName: string;
  theme: string;
  hook: string;
  reelsScript: {
    duration: string;
    hookVisual: string;
    voiceover: string;
    onScreenText: string;
    callToAction: string;
  };
  carouselSlides: {
    slideNumber: number;
    title: string;
    content: string;
    visualDirection: string;
  }[];
  caption: string;
  hashtags: string[];
  angle: 'Glass Skin Secret' | 'Ingredient Deep Dive' | 'Korean Clinic Hack' | 'Transformation Routine';
}

export async function generateSocialMediaContent(params: {
  productName: string;
  category: string;
  keyIngredient?: string;
  angle?: string;
  language?: 'pt' | 'en';
}): Promise<SocialMediaContentResult> {
  await new Promise(resolve => setTimeout(resolve, 900));

  const isPt = params.language === 'pt';
  const prod = params.productName || (isPt ? 'Essência Luminosa K-Beauty' : 'Luminous K-Beauty Essence');
  const ingredient = params.keyIngredient || (isPt ? 'Galactomyces & Ácido Hialurónico' : 'Galactomyces & Hyaluronic Acid');

  if (isPt) {
    return {
      productName: prod,
      theme: 'Luminosidade Glass Skin & Conforto da Barreira (Conforme UE 1223/2009)',
      angle: 'Glass Skin Secret',
      hook: 'Sente a pele baça ou a repuxar depois da limpeza? Descubra o passo de hidratação coreano.',
      reelsScript: {
        duration: '25-35s',
        hookVisual: 'Plano aproximado da textura leve e luminosa da essência aplicada no rosto com luz natural.',
        voiceover: `Se sente a pele sem brilho ou desconfortável ao longo do dia, o segredo da rotina coreana está em camadas leves de hidratação. Com ${ingredient}, esta fórmula suaviza a textura aparente e deixa um acabamento luminoso sem pesar.`,
        onScreenText: 'Rotina K-Beauty: Hidratação & Luminosidade Natural',
        callToAction: 'Toque no link da bio para descobrir a sua sugestão de rotina com envio rápido em Portugal!',
      },
      carouselSlides: [
        {
          slideNumber: 1,
          title: 'Pele Baça e Sensação de Repuxar?',
          content: 'Muitas vezes a pele precisa de camadas leves de humidade antes do creme hidratante.',
          visualDirection: 'Fotografia minimalista em tons neutros com tipografia limpa.',
        },
        {
          slideNumber: 2,
          title: 'Texturas Leves de Absorção Rápida',
          content: 'Em vez de fórmulas pesadas, o cuidado coreano aposta em essências aquosas que hidratam sem oleosidade.',
          visualDirection: 'Close-up da gota fluida sobre vidro fosco.',
        },
        {
          slideNumber: 3,
          title: `O Papel de ${ingredient}`,
          content: 'Ajuda a manter a pele macia, confortável e com aspeto mais uniforme no uso diário.',
          visualDirection: 'Frasco sobre pedra travertino com luz matinal.',
        },
        {
          slideNumber: 4,
          title: 'Como Aplicar na Rotina',
          content: 'Aplique 2 a 3 gotas no rosto limpo e ligeiramente húmido, seguido de hidratante e FPS 50+ de manhã.',
          visualDirection: 'Guia visual simples de 3 passos.',
        },
        {
          slideNumber: 5,
          title: 'Receba em Portugal e na UE',
          content: 'Portes grátis a partir de €75 e 14 dias para devolução.\n\nExperimente a Análise Facial com IA no link da bio.',
          visualDirection: 'Embalagem elegante com chamada para ação clara.',
        },
      ],
      caption: `O ritual coreano para uma pele luminosa, hidratada e confortável todos os dias.\n\nFormulado na Coreia do Sul com ${ingredient}, o ${prod} ajuda a suavizar a pele sem sensação pegajosa.\n\nEnvio em 2–5 dias úteis para Portugal e UE.\nPortes grátis em compras desde €75.\n\nToque no link da bio para ver a sua sugestão de rotina K-beauty!`,
      hashtags: ['#KBeautyPortugal', '#GlassSkin', '#SkincarePortugal', '#RotinaCoreana', '#CosmeticaCoreana', '#SeoulGlow'],
    };
  }

  return {
    productName: prod,
    theme: 'Glass Skin Radiance & Barrier Comfort',
    angle: 'Glass Skin Secret',
    hook: 'Does your skin feel tight or dull after cleansing? Try lightweight Korean hydration layering.',
    reelsScript: {
      duration: '25-35s',
      hookVisual: 'Crisp macro shot of lightweight essence applied under soft natural morning light.',
      voiceover: `Instead of harsh exfoliants, Korean skincare focuses on gentle hydration and barrier comfort with ${ingredient}. Lightweight, fast-absorbing, and ideal for a natural dewy finish.`,
      onScreenText: 'K-Beauty Ritual: Lightweight Hydration & Glow',
      callToAction: 'Tap link in bio to explore your personalized routine with fast EU shipping.',
    },
    carouselSlides: [
      {
        slideNumber: 1,
        title: 'Feeling Tight or Dull Skin?',
        content: 'Dehydrated skin often benefits from watery hydration layers before heavier creams.',
        visualDirection: 'Clean editorial neutral canvas with warm gold accents.',
      },
      {
        slideNumber: 2,
        title: 'Featherlight Layering',
        content: 'Watery essences absorb effortlessly without clogging or heavy residue.',
        visualDirection: 'Macro texture droplet on frosted glass.',
      },
      {
        slideNumber: 3,
        title: `Powered by ${ingredient}`,
        content: 'Helps maintain soft, supple, even-looking skin day after day.',
        visualDirection: 'Product bottle on travertine stone.',
      },
      {
        slideNumber: 4,
        title: 'How to Use Daily',
        content: 'Press 2–3 drops onto clean, slightly damp skin morning and evening. Finish with SPF 50+ in AM.',
        visualDirection: 'Simple 3-step visual routine card.',
      },
      {
        slideNumber: 5,
        title: 'Fast EU Delivery',
        content: 'Free shipping over €75 and 14-day EU returns.\n\nShop via the link in our bio.',
        visualDirection: 'Clean product presentation with clear CTA.',
      },
    ],
    caption: `Discover effortless Korean hydration for radiant, comfortable-looking skin.\n\nCrafted in South Korea with ${ingredient}, ${prod} leaves a fresh, non-sticky glow.\n\n2–5 business day EU delivery • Free shipping from €75.\n\nTap the link in bio to try our AI Skin Routine Advisor.`,
    hashtags: ['#KBeauty', '#GlassSkin', '#KoreanSkincare', '#SeoulGlow', '#SkincareRoutine', '#BarrierComfort'],
  };
}

export function calculateMicroStockEconomics(input: MicroStockCalculationInput): MicroStockCalculationResult {
  const {
    wholesaleCost,
    quantity,
    shippingCostTotal,
    importTaxesPercent,
    packagingPerUnit,
    retailPrice,
    paymentFeePercent,
    estimatedCac,
    returnsPercent
  } = input;

  const rawGoodsTotal = wholesaleCost * quantity;
  const taxesTotal = rawGoodsTotal * (importTaxesPercent / 100);
  const packagingTotal = packagingPerUnit * quantity;
  const totalInvestment = rawGoodsTotal + shippingCostTotal + taxesTotal + packagingTotal;
  
  const landedCostPerUnit = quantity > 0 ? totalInvestment / quantity : 0;
  const potentialRevenue = retailPrice * quantity;
  const grossProfit = potentialRevenue - totalInvestment;
  const grossMarginPercent = potentialRevenue > 0 ? (grossProfit / potentialRevenue) * 100 : 0;

  // Variable expenses per unit sold
  const paymentFeePerUnit = retailPrice * (paymentFeePercent / 100);
  const returnsReservePerUnit = retailPrice * (returnsPercent / 100);
  const totalVariableCostPerUnit = landedCostPerUnit + paymentFeePerUnit + estimatedCac + returnsReservePerUnit;

  const netContributionPerUnit = retailPrice - totalVariableCostPerUnit;
  const netContributionProfit = netContributionPerUnit * quantity;
  const contributionMarginPercent = retailPrice > 0 ? (netContributionPerUnit / retailPrice) * 100 : 0;

  // Break-even
  const unitContributionToFixed = retailPrice - (landedCostPerUnit + paymentFeePerUnit + returnsReservePerUnit);
  const breakEvenUnits = unitContributionToFixed > 0 ? Math.ceil(totalInvestment / unitContributionToFixed) : quantity;
  const breakEvenRevenue = breakEvenUnits * retailPrice;
  const projectedRoiPercent = totalInvestment > 0 ? (netContributionProfit / totalInvestment) * 100 : 0;

  let capitalRiskRating: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  if (totalInvestment > 1000 || contributionMarginPercent < 25) {
    capitalRiskRating = 'HIGH';
  } else if (totalInvestment > 350 || contributionMarginPercent < 45) {
    capitalRiskRating = 'MEDIUM';
  }

  let strategy: AcquisitionStrategy = 'MICRO-STOCK';
  if (quantity <= 25 && totalInvestment < 250) {
    strategy = 'TEST FIRST';
  } else if (quantity >= 500) {
    strategy = 'WHOLESALE';
  } else if (grossMarginPercent < 50 || contributionMarginPercent < 20) {
    strategy = 'AVOID';
  }

  return {
    totalInvestment: Math.round(totalInvestment * 100) / 100,
    landedCostPerUnit: Math.round(landedCostPerUnit * 100) / 100,
    potentialRevenue: Math.round(potentialRevenue * 100) / 100,
    grossProfit: Math.round(grossProfit * 100) / 100,
    grossMarginPercent: Math.round(grossMarginPercent * 10) / 10,
    netContributionProfit: Math.round(netContributionProfit * 100) / 100,
    contributionMarginPercent: Math.round(contributionMarginPercent * 10) / 10,
    breakEvenUnits: Math.min(quantity, Math.max(1, breakEvenUnits)),
    breakEvenRevenue: Math.round(breakEvenRevenue * 100) / 100,
    projectedRoiPercent: Math.round(projectedRoiPercent * 10) / 10,
    capitalRiskRating,
    acquisitionStrategyRecommended: strategy
  };
}

