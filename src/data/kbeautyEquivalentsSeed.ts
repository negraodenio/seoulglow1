export type CosmeticStepCategory =
  | 'cleanser'
  | 'toner_essence'
  | 'serum_treatment'
  | 'moisturizer_barrier'
  | 'sunscreen'
  | 'medication_block';

export interface ActiveProfileFlags {
  hasRetinoid: boolean;
  hasExfoliatingAcid: boolean;
  hasVitaminC: boolean;
  hasNiacinamide: boolean;
  hasPeptides: boolean;
  hasBarrierLipids: boolean;
  hasSpf: boolean;
  isPrescriptionDrug: boolean;
}

export interface KBeautyProductParallelRecord {
  slug: string;
  aliases: string[];
  sourceBrand: string;
  sourceProductName: string;
  stepCategory: CosmeticStepCategory;
  stepLabelPt: string;
  stepLabelEn: string;
  sourceFunctionalProfilePt: string;
  sourceFunctionalProfileEn: string;
  keyActivesSummaryPt: string;
  isPrescriptionMedication: boolean;
  medicalBlockNoticePt: string;
  seoulGlowProductId:
    | 'prod-1'
    | 'prod-2'
    | 'prod-3'
    | 'prod-4'
    | 'prod-5'
    | 'prod-6'
    | 'prod-7'
    | 'none';
  secondarySupportProductId?:
    | 'prod-1'
    | 'prod-2'
    | 'prod-3'
    | 'prod-4'
    | 'prod-5'
    | 'prod-6'
    | 'prod-7';
  functionalAffinityPt: string;
  sensoryEvolutionPt: string;
  replaceWhenFinishedGuidePt: string;
  combineTodayGuidePt: string;
  activeFlags: ActiveProfileFlags;
  confidenceLevel: 'VERIFIED_CURATION' | 'AI_CATALOGUED';
  cacheOrigin?: 'SEED_DB' | 'FIRESTORE_CACHE' | 'MEMORY_CACHE' | 'NEW_LLM_SAVED';
  hitCount?: number;
  createdAtIso?: string;
}

const BRAND_SHORTHAND_MAP: Record<string, string> = {
  lrp: 'la roche posay',
  'la roche': 'la roche posay',
  'the ord': 'the ordinary',
  boj: 'beauty of joseon',
  pc: 'paulas choice',
};

const VOLUME_AND_NOISE_REGEX =
  /\b(\d+\s*(ml|g|mg|oz|fl\.?\s*oz)|embalagem|frasco|boiao|boi[aã]o|bisnaga|uso\s+diario|de\s+manha|a\s+noite|noite|manha|rotina)\b/gi;

export function normalizeProductSlug(rawInput: string): string {
  if (!rawInput) return '';
  let text = String(rawInput)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  for (const [shortKey, expanded] of Object.entries(BRAND_SHORTHAND_MAP)) {
    const boundary = new RegExp(`\\b${shortKey}\\b`, 'g');
    text = text.replace(boundary, expanded);
  }

  text = text
    .replace(VOLUME_AND_NOISE_REGEX, ' ')
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\b(plus)\b/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return text.slice(0, 110);
}

/**
 * Splits a free-form routine paragraph or bulleted list into clean candidate product names.
 * Example:
 * "De manhã lavo com CeraVe Gel Espumoso, passo Vichy Minéral 89 e ISDIN Fusion Water. À noite uso Cicaplast B5"
 */
export function splitRoutineTextIntoCandidates(rawText: string): string[] {
  if (!rawText || typeof rawText !== 'string') return [];

  const cleaned = rawText
    .replace(/\r\n/g, '\n')
    .replace(/[•·*]/g, '\n')
    .replace(/\b(depois\s+passo|depois\s+uso|seguido\s+de|e\s+finalizo\s+com|finalizo\s+com|passo\s+o|passo\s+a|uso\s+o|uso\s+a|lavo\s+com|limpo\s+com|aplico)\b/gi, '\n')
    .replace(/\s+(?:;|\/|\||—|–)\s+/g, '\n')
    .replace(/,\s*(?=[A-ZÀ-Úa-z])/g, '\n')
    .replace(/\.\s+/g, '\n');

  const rawParts = cleaned
    .split('\n')
    .map((line) =>
      line
        .replace(/^\s*\d+[\).\-\s]+/, '')
        .replace(/^(de\s+manh[aã]|manh[aã]|à\s+noite|a\s+noite|noite|passo\s+\d+|etapa\s+\d+)\s*[:\-]?\s*/i, '')
        .replace(/\b(de\s+manh[aã]\s+e\s+[àa]\s+noite|todos\s+os\s+dias|quando\s+sinto\s+a\s+pele.*)\b/gi, '')
        .trim()
    )
    .filter((item) => item.length >= 3 && item.length <= 120);

  // Deduplicate by normalized slug while preserving original display order
  const seen = new Set<string>();
  const results: string[] = [];
  for (const part of rawParts) {
    // Also split "X e Y" only if neither side looks like part of a known ingredient name (e.g. "Ácido Hialurónico e B5")
    const subParts =
      /\s+e\s+(?=[A-Z])/g.test(part) && !/b5|zinco|zinc|ceramidas|niacinamida|peptideos/i.test(part)
        ? part.split(/\s+e\s+(?=[A-Z])/g)
        : [part];

    for (const sub of subParts) {
      const trimmed = sub.trim();
      const slug = normalizeProductSlug(trimmed);
      if (slug.length >= 3 && !seen.has(slug)) {
        seen.add(slug);
        results.push(trimmed);
      }
      if (results.length >= 8) break;
    }
    if (results.length >= 8) break;
  }

  return results;
}

export const QUICK_SAMPLE_PRODUCTS_PT: { label: string; query: string }[] = [
  { label: 'Cicaplast Baume B5+', query: 'La Roche-Posay Cicaplast Baume B5+' },
  { label: 'CeraVe Loção Hidratante', query: 'CeraVe Loção Hidratante' },
  { label: 'Vichy Minéral 89', query: 'Vichy Minéral 89' },
  { label: 'The Ordinary Niacinamide 10%', query: 'The Ordinary Niacinamide 10% + Zinc 1%' },
  { label: 'Neutrogena Hydro Boost', query: 'Neutrogena Hydro Boost Water Gel' },
  { label: 'ISDIN Fusion Water FPS 50', query: 'ISDIN Fotoprotector Fusion Water Magic SPF 50' },
];

export const VERIFIED_KBEAUTY_EQUIVALENTS_SEED: KBeautyProductParallelRecord[] = [
  // =========================================================================
  // 1. BARRIER & MOISTURIZERS (PT/EU Pharmacy & Perfumery Staples)
  // =========================================================================
  {
    slug: 'la-roche-posay-cicaplast-baume-b5',
    aliases: [
      'cicaplast',
      'cicaplast-baume-b5',
      'cicaplast-b5',
      'la-roche-posay-cicaplast',
      'lrp-cicaplast',
      'uriage-bariederm-cica-creme',
      'uriage-bariederm',
      'svr-cicavit',
      'svr-cicavit-creme',
      'bioderma-cicabio',
      'cicabio',
    ],
    sourceBrand: 'La Roche-Posay',
    sourceProductName: 'Cicaplast Baume B5+',
    stepCategory: 'moisturizer_barrier',
    stepLabelPt: 'Creme / Bálsamo de Conforto de Barreira',
    stepLabelEn: 'Barrier Comfort Balm / Cream',
    sourceFunctionalProfilePt:
      'Bálsamo denso e semi-oclusivo focado em apaziguar desconforto superficial com Pantenol 5% e Madecassoside.',
    sourceFunctionalProfileEn:
      'Rich semi-occlusive balm focused on soothing skin discomfort with 5% Panthenol and Madecassoside.',
    keyActivesSummaryPt: 'Pantenol (Vitamina B5), Madecassoside, Manteiga de Karité e Zinco',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-2',
    secondarySupportProductId: 'prod-7',
    functionalAffinityPt:
      'Partilham a mesma missão cosmética de apaziguar e confortar a barreira cutânea com frações de Centella Asiática (Madecassoside) e Pantenol.',
    sensoryEvolutionPt:
      'Enquanto o bálsamo tradicional tem textura mais densa e oclusiva (ótima em zonas pontuais secas), o Barrier Comfort Cream coreano junta Ceramidas NP/AP/EOP + Beta-Glucano numa emulsão aveludada que absorve sem deixar película branca, adaptando-se melhor ao uso diário sob protetor solar no clima português.',
    replaceWhenFinishedGuidePt:
      'Quando o teu bálsamo terminar, usa 1 ervilha do Barrier Comfort Cream como último passo da noite (e de manhã em dias frios ou ventosos).',
    combineTodayGuidePt:
      'Não precisas desperdiçar o teu tubo atual: aplica o PDRN Peptide Glass Serum na pele húmida antes e reserva o teu bálsamo apenas para as zonas mais ressequidas (cantos do nariz ou queixo) à noite.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: true,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'avene-cicalfate-creme-reparador',
    aliases: ['cicalfate', 'avene-cicalfate', 'cicalfate-creme'],
    sourceBrand: 'Avène',
    sourceProductName: 'Cicalfate+ Creme Protetor',
    stepCategory: 'moisturizer_barrier',
    stepLabelPt: 'Creme Protetor de Barreira',
    stepLabelEn: 'Protective Barrier Cream',
    sourceFunctionalProfilePt:
      'Emulsão água-em-óleo protetora e oclusiva com sulfatos de cobre/zinco para pele fragilizada.',
    sourceFunctionalProfileEn:
      'Protective water-in-oil emulsion with copper/zinc sulfates for fragile skin.',
    keyActivesSummaryPt: 'Água Termal, Sulfato de Cobre/Zinco e agentes filmogénicos',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-2',
    secondarySupportProductId: 'prod-1',
    functionalAffinityPt:
      'Ambos atuam no conforto imediato da função barreira e na redução da sensação de repuxar.',
    sensoryEvolutionPt:
      'O Barrier Comfort Cream oferece reposição biomimética com 3 Ceramidas + Centella Asiática numa textura cremosa respirável, ideal para aplicar no rosto inteiro todas as noites sem pesar.',
    replaceWhenFinishedGuidePt:
      'Ao terminar o Cicalfate+ no uso facial diário, transita para o Barrier Comfort Cream para manutenção contínua da barreira.',
    combineTodayGuidePt:
      'Mantém o teu creme atual para zonas pontuais sensibilizadas e usa a Luminous Essence antes para devolver hidratação aquosa que os cremes oclusivos sozinhos não aportam.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: true,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'cerave-locao-hidratante',
    aliases: [
      'cerave-locao',
      'cerave-daily-moisturizing-lotion',
      'locao-hidratante-cerave',
      'cerave-pm',
      'cerave-locao-hidratante-facial',
    ],
    sourceBrand: 'CeraVe',
    sourceProductName: 'Loção Hidratante Facial / Rosto & Corpo',
    stepCategory: 'moisturizer_barrier',
    stepLabelPt: 'Hidratante de Ceramidas',
    stepLabelEn: 'Ceramide Moisturizer',
    sourceFunctionalProfilePt:
      'Loção fluida básica de manutenção diária com 3 ceramidas essenciais e ácido hialurónico.',
    sourceFunctionalProfileEn:
      'Lightweight daily maintenance lotion with 3 essential ceramides and hyaluronic acid.',
    keyActivesSummaryPt: 'Ceramidas NP/AP/EOP, Ácido Hialurónico e Glicerina',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-2',
    secondarySupportProductId: 'prod-1',
    functionalAffinityPt:
      'Partilham exatamente a arquitetura de 3 Ceramidas essenciais (NP, AP e EOP) com Colesterol e Fitoesfingosina para suporte da barreira lipídica.',
    sensoryEvolutionPt:
      'O paralelo K-Beauty (Barrier Comfort Cream) eleva a fórmula básica ao adicionar Centella Asiática, Madecassoside e Beta-Glucano coreano, conferindo acabamento luminoso de pele descansada.',
    replaceWhenFinishedGuidePt:
      'Substituição direta 1-para-1 no passo de hidratação da manhã e/ou noite quando a tua embalagem atual terminar.',
    combineTodayGuidePt:
      'Continua a usar a tua loção atual para selar a hidratação e introduz a Luminous Essence (Galactomyces 84%) imediatamente antes para acrescentar luminosidade Glass Skin.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: true,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'cerave-creme-hidratante',
    aliases: [
      'cerave-creme',
      'cerave-moisturizing-cream',
      'cerave-boiao',
      'bioderma-atoderm',
      'bioderma-atoderm-creme',
      'nivea-creme',
      'nivea-soft',
      'embryolisse-lait-creme-concentre',
      'embryolisse',
      'kiehls-ultra-facial-cream',
      'uriage-xemose',
      'weleda-skin-food',
    ],
    sourceBrand: 'CeraVe / Farmácia',
    sourceProductName: 'Creme Hidratante Rico (Boião)',
    stepCategory: 'moisturizer_barrier',
    stepLabelPt: 'Creme Nutritivo de Barreira',
    stepLabelEn: 'Rich Barrier Cream',
    sourceFunctionalProfilePt:
      'Creme emoliente encorpado com ceramidas e petrolato/glicerina pensado para pele seca.',
    sourceFunctionalProfileEn:
      'Rich emollient cream with ceramides and glycerin designed for dry skin.',
    keyActivesSummaryPt: 'Ceramidas, Glicerina e emolientes oclusivos',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-2',
    secondarySupportProductId: 'prod-7',
    functionalAffinityPt:
      'Ambos selam a humidade na epiderme e evitam a sensação de pele repuxada em climas secos ou com ar condicionado.',
    sensoryEvolutionPt:
      'O Barrier Comfort Cream entrega nutrição de Ceramidas 3% + Beta-Glucano com toque sedoso pensado especificamente para o rosto, sem sensação pesada na zona T.',
    replaceWhenFinishedGuidePt:
      'Reserva o boião grande para o corpo e adota o Barrier Comfort Cream como hidratante dedicado ao rosto e pescoço.',
    combineTodayGuidePt:
      'Usa o PDRN Peptide Glass Serum por baixo do teu creme à noite para somar elasticidade cosmética e preenchimento hídrico.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: true,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'neutrogena-hydro-boost-water-gel',
    aliases: [
      'hydro-boost',
      'neutrogena-hydro-boost',
      'avene-hydrance-aqua-gel',
      'clinique-moisture-surge',
      'vichy-aqualia-thermal-gel',
    ],
    sourceBrand: 'Neutrogena',
    sourceProductName: 'Hydro Boost Water Gel',
    stepCategory: 'moisturizer_barrier',
    stepLabelPt: 'Gel Hidratante Aquoso Leve',
    stepLabelEn: 'Lightweight Water Gel Moisturizer',
    sourceFunctionalProfilePt:
      'Gel refrescante oil-free à base de água, glicerina e ácido hialurónico para pele normal a mista/oleosa.',
    sourceFunctionalProfileEn:
      'Refreshing oil-free water-gel with glycerin and hyaluronic acid for normal to oily skin.',
    keyActivesSummaryPt: 'Ácido Hialurónico, Glicerina e polímeros de toque fresco',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-6',
    secondarySupportProductId: 'prod-1',
    functionalAffinityPt:
      'Partilham a textura gel-água ultra-fresca de absorção rápida que hidrata sem deixar resíduo oleoso na zona T.',
    sensoryEvolutionPt:
      'O Centella Fresh Gel substitui a água comum por Água de Folha de Centella Asiática como base principal, ajudando a equilibrar o brilho aparente nos dias húmidos ou quentes em Portugal.',
    replaceWhenFinishedGuidePt:
      'Troca direta no passo de hidratação matinal para quem prefere géis leves em vez de cremes.',
    combineTodayGuidePt:
      'Mantém o teu gel atual como último passo antes do FPS e aplica 2 gotas da Luminous Essence por baixo para prolongar a hidratação ao longo do dia.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },

  // =========================================================================
  // 2. HYDRATING, ANTI-AGING & BARRIER SERUMS
  // =========================================================================
  {
    slug: 'vichy-mineral-89',
    aliases: [
      'mineral-89',
      'vichy-mineral-89-booster',
      'the-ordinary-hyaluronic-acid-2-b5',
      'the-ordinary-acido-hialuronico',
      'hyaluronic-acid-2-b5',
    ],
    sourceBrand: 'Vichy / Farmácia',
    sourceProductName: 'Minéral 89 Booster de Ácido Hialurónico',
    stepCategory: 'toner_essence',
    stepLabelPt: 'Booster / Sérum Hidratante Diário',
    stepLabelEn: 'Daily Hydrating Booster / Essence',
    sourceFunctionalProfilePt:
      'Sérum-gel minimalista de hidratação superficial imediata com ácido hialurónico e água mineralizante.',
    sourceFunctionalProfileEn:
      'Minimalist hydrating gel-serum with hyaluronic acid and mineralizing water.',
    keyActivesSummaryPt: 'Ácido Hialurónico e humectantes aquosos',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-1',
    secondarySupportProductId: 'prod-4',
    functionalAffinityPt:
      'Ambos funcionam como primeiro passo aquoso logo após a limpeza na pele ainda ligeiramente húmida para reter água.',
    sensoryEvolutionPt:
      'Na filosofia coreana, a Luminous Essence vai além do ácido hialurónico isolado: combina 84% de fermento Galactomyces + Ácido Poliglutâmico + Niacinamida 4% + Pantenol, oferecendo hidratação multicamada sem esfarelar sob maquilhagem ou FPS.',
    replaceWhenFinishedGuidePt:
      'Quando o teu booster terminar, aplica 2 a 3 gotas da Luminous Essence diretamente com as palmas das mãos após limpar o rosto.',
    combineTodayGuidePt:
      'Usa o teu hidratante aquoso de manhã e finaliza com o Sheer Defense SPF 50+ para selar a água na pele e proteger da radiação UV.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'la-roche-posay-hyalu-b5-serum',
    aliases: [
      'hyalu-b5',
      'lrp-hyalu-b5',
      'eucerin-hyaluron-filler',
      'estee-lauder-advanced-night-repair',
      'anr',
      'the-ordinary-buffet',
      'the-ordinary-multi-peptide-ha-serum',
      'filorga-time-filler',
      'endocare-tensage',
      'martiderm-proteos',
    ],
    sourceBrand: 'La Roche-Posay / Perfumaria',
    sourceProductName: 'Hyalu B5 / Sérum Preenchedor & Peptídeos',
    stepCategory: 'serum_treatment',
    stepLabelPt: 'Sérum de Preenchimento Hídrico & Elasticidade',
    stepLabelEn: 'Plumping & Elasticity Serum',
    sourceFunctionalProfilePt:
      'Sérum concentrado focado em preenchimento cosmético de linhas de desidratação, viço e elasticidade com Ácido Hialurónico e Vitamina B5/Peptídeos.',
    sourceFunctionalProfileEn:
      'Concentrated serum targeting dehydration lines, plumpness and elasticity with Hyaluronic Acid and Vitamin B5/Peptides.',
    keyActivesSummaryPt: 'Ácido Hialurónico, Pantenol (B5), Madecassoside / Peptídeos',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-7',
    secondarySupportProductId: 'prod-2',
    functionalAffinityPt:
      'Atuam exatamente na mesma etapa nobre da rotina: devolver aspeto preenchido, maciez elástica e viço luminoso à pele desidratada ou cansada.',
    sensoryEvolutionPt:
      'O PDRN Peptide Glass Serum traz a biotecnologia cosmética de Seul — juntando Sodium DNA (PDRN 1%) + Copper Tripeptide-1 + Pantenol + Madecassoside + Niacinamida 4% numa textura fluida sem perfume e sem acabamento pegajoso.',
    replaceWhenFinishedGuidePt:
      'Substitui diretamente o teu sérum atual manhã e noite (2 a 3 gotas antes do creme hidratante).',
    combineTodayGuidePt:
      'Podes alternar (um de manhã, outro à noite) e selar sempre com o Barrier Comfort Cream para impedir a perda transepidérmica de água.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: true,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },

  // =========================================================================
  // 3. PORES, NIACINAMIDE, BHA & BRIGHTENING SERUMS
  // =========================================================================
  {
    slug: 'the-ordinary-niacinamide-10-zinc-1',
    aliases: [
      'niacinamide-10-zinc-1',
      'the-ordinary-niacinamida',
      'niacinamida-the-ordinary',
      'la-roche-posay-niacinamide-10',
      'paulas-choice-niacinamide',
    ],
    sourceBrand: 'The Ordinary',
    sourceProductName: 'Niacinamide 10% + Zinc 1%',
    stepCategory: 'serum_treatment',
    stepLabelPt: 'Sérum Equilibrante de Brilho & Poros',
    stepLabelEn: 'Shine & Pore-Balancing Serum',
    sourceFunctionalProfilePt:
      'Sérum aquoso de alta concentração de Niacinamida (10%) e Zinco voltado para controlo de oleosidade superficial.',
    sourceFunctionalProfileEn:
      'High-strength 10% Niacinamide and Zinc serum aimed at surface oil control.',
    keyActivesSummaryPt: 'Niacinamida 10% e Zinco PCA 1%',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-5',
    secondarySupportProductId: 'prod-1',
    functionalAffinityPt:
      'Ambos utilizam Niacinamida para equilibrar o brilho da zona T e refinar visualmente a textura dos poros.',
    sensoryEvolutionPt:
      'Na cosmética coreana privilegia-se percentagens equilibradas (2%–4% de Niacinamida, faixa amplamente estudada com menor risco de repuxar ou esfarelar) combinadas com 60% de Extrato de Própolis e 0,5% de Betaine Salicylate no Glow Serum Própolis — equilibrando a oleosidade enquanto mantém viço saudável.',
    replaceWhenFinishedGuidePt:
      'Ao terminar o teu frasco atual, usa 2 gotas do Glow Serum Própolis à noite (ou a Luminous Essence se tiveres pele sensível).',
    combineTodayGuidePt:
      'Evita empilhar dois séruns de Niacinamida na mesma rotina para não saturar a pele; combina o teu sérum atual com o Sheer Defense SPF 50+ de manhã.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: true,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'la-roche-posay-effaclar-duo-m',
    aliases: [
      'effaclar-duo',
      'effaclar-duo-plus',
      'paulas-choice-2-bha',
      'paulas-choice-bha',
      'caudalie-vinopure',
      'avene-cleanance-comedomed',
      'svr-sebiaclear',
      'svr-sebiaclear-active',
      'bioderma-sebium-kerato',
    ],
    sourceBrand: 'La Roche-Posay / Farmácia',
    sourceProductName: 'Effaclar Duo+M / Cuidado Poros & Imperfeições',
    stepCategory: 'serum_treatment',
    stepLabelPt: 'Cuidado Textura, Brilho & Poros (BHA + Niacinamida)',
    stepLabelEn: 'Pore & Blemish-Prone Care',
    sourceFunctionalProfilePt:
      'Cuidado queratolítico cosmético com ácido salicílico/LHA e niacinamida para pele mista a oleosa com tendência a poros obstruídos.',
    sourceFunctionalProfileEn:
      'Cosmetic BHA and niacinamide care for combination to oily pore-congested skin.',
    keyActivesSummaryPt: 'Ácido Salicílico (BHA), Niacinamida e Zinco',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-5',
    secondarySupportProductId: 'prod-6',
    functionalAffinityPt:
      'Ambos combinam ação suave nos poros (derivado BHA) com Niacinamida calmante para equilibrar pele mista ou oleosa.',
    sensoryEvolutionPt:
      'O Glow Serum Própolis usa Betaine Salicylate (0,5% — derivado coreano mais gentil de BHA) numa base de 60% de Própolis, evitando a sensação de descamação excessiva quando usado de forma consistente.',
    replaceWhenFinishedGuidePt:
      'Transita para o Glow Serum Própolis na rotina noturna 3 a 5 vezes por semana, acompanhado sempre de FPS 50+ de manhã.',
    combineTodayGuidePt:
      'Não uses dois produtos com BHA/ácidos na mesma noite! Nos dias em que usares o teu cuidado esfoliante atual, equilibra a pele com o Centella Fresh Gel ou Barrier Comfort Cream.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: true,
      hasVitaminC: false,
      hasNiacinamide: true,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'caudalie-vinoperfect-serum',
    aliases: [
      'vinoperfect',
      'caudalie-vinoperfect',
      'la-roche-posay-pure-vitamin-c10',
      'vitamin-c10',
      'skinceuticals-ce-ferulic',
      'garnier-vitamina-c',
      'eucerin-anti-pigment',
      'sesderma-c-vit',
      'isdin-melaclear',
    ],
    sourceBrand: 'Caudalie / Perfumaria',
    sourceProductName: 'Vinoperfect / Sérum Iluminador Uniformizador',
    stepCategory: 'serum_treatment',
    stepLabelPt: 'Sérum de Luminosidade & Tom Uniforme',
    stepLabelEn: 'Radiance & Tone-Evening Serum',
    sourceFunctionalProfilePt:
      'Sérum antioxidante e iluminador focado em devolver brilho saudável à pele baça e uniformizar visualmente o tom.',
    sourceFunctionalProfileEn:
      'Antioxidant brightening serum focused on reviving dull skin and evening visual tone.',
    keyActivesSummaryPt: 'Antioxidantes botânicos / Vitamina C / agentes iluminadores',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-1',
    secondarySupportProductId: 'prod-4',
    functionalAffinityPt:
      'Ambos trabalham a luminosidade translúcida e o aspeto uniforme sem recorrer a esfoliação agressiva.',
    sensoryEvolutionPt:
      'A Luminous Essence combina Galactomyces 84% (fermento clássico das rotinas coreanas de pele de vidro) com Niacinamida 4% numa textura água-sérum que não oxida no frasco.',
    replaceWhenFinishedGuidePt:
      'Usa a Luminous Essence de manhã antes do protetor solar quando o teu sérum iluminador terminar.',
    combineTodayGuidePt:
      'Podes aplicar a Luminous Essence primeiro (textura mais líquida) seguida do teu sérum antioxidante e finalizar obrigatoriamente com o Sheer Defense SPF 50+ (essencial para evitar manchas solares).',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: true,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'the-ordinary-glycolic-acid-7',
    aliases: [
      'glycolic-acid-7',
      'acido-glicolico-the-ordinary',
      'pixi-glow-tonic',
      'the-ordinary-aha-30-bha-2',
    ],
    sourceBrand: 'The Ordinary',
    sourceProductName: 'Glycolic Acid 7% Exfoliating Toner',
    stepCategory: 'toner_essence',
    stepLabelPt: 'Tónico Esfoliante AHA',
    stepLabelEn: 'AHA Exfoliating Toner',
    sourceFunctionalProfilePt:
      'Tónico esfoliante químico forte com 7% de Ácido Glicólico livre para renovação superficial.',
    sourceFunctionalProfileEn:
      'Strong 7% Glycolic Acid chemical exfoliating toner for surface renewal.',
    keyActivesSummaryPt: 'Ácido Glicólico (AHA 7%)',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-1',
    secondarySupportProductId: 'prod-2',
    functionalAffinityPt:
      'Procuram ambos melhorar a luminosidade e a suavidade superficial da textura após a limpeza.',
    sensoryEvolutionPt:
      'A abordagem coreana evita usar ácido glicólico forte todas as noites no rosto: prefere hidratação diária fermentada (Luminous Essence com Galactomyces 84%) ou esfoliação ultra-suave pontual (Glow Serum Própolis com 0,5% Betaine Salicylate), preservando a barreira cutânea.',
    replaceWhenFinishedGuidePt:
      'Para uso diário seguro de manhã e à noite sem sensibilizar ao sol português, substitui o tónico ácido diário pela Luminous Essence.',
    combineTodayGuidePt:
      'Limita o teu tónico de Ácido Glicólico a 1–2 noites por semana (nunca junto com retinol!) e logo a seguir aplica o Barrier Comfort Cream + Sheer Defense SPF 50+ na manhã seguinte.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: true,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'the-ordinary-retinol-serum',
    aliases: [
      'retinol',
      'cerave-resurfacing-retinol',
      'la-roche-posay-retinol-b3',
      'neutrogena-retinol-boost',
      'kiehls-retinol',
      'medik8-crystal-retinal',
    ],
    sourceBrand: 'Cosmético com Retinol',
    sourceProductName: 'Sérum / Creme Cosmético de Retinol ou Retinal',
    stepCategory: 'serum_treatment',
    stepLabelPt: 'Cuidado Noturno Renovador (Retinoide Cosmético)',
    stepLabelEn: 'Evening Cosmetic Retinoid Serum',
    sourceFunctionalProfilePt:
      'Ativo cosmético noturno de vitamina A voltado para textura e sinais visuais de idade, exigindo suporte de barreira e proteção solar rigorosa.',
    sourceFunctionalProfileEn:
      'Evening cosmetic vitamin A active requiring strong barrier support and daily SPF 50+.',
    keyActivesSummaryPt: 'Retinol / Retinal cosmético',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-7',
    secondarySupportProductId: 'prod-2',
    functionalAffinityPt:
      'Ambos focam firmeza aparente, elasticidade e melhoria da textura fina da pele.',
    sensoryEvolutionPt:
      'O PDRN Peptide Glass Serum (Sodium DNA 1% + Tripeptídeos de Cobre + Adenosina) é a alternativa biotecnológica coreana de alta tolerância: pode ser usada de manhã, no verão português e em peles sensíveis que não toleram a descamação do retinol.',
    replaceWhenFinishedGuidePt:
      'Se sentes sensibilidade com retinoides ou queres uma rotina luminosa no verão, usa o PDRN Peptide Glass Serum manhã e noite.',
    combineTodayGuidePt:
      'Excelente combinação em "método sanduíche" ou alternância: usa o PDRN Peptide Glass Serum de manhã + Sheer Defense SPF 50+, e à noite sela o teu retinol com o Barrier Comfort Cream (sem misturar ácidos esfoliantes na mesma noite).',
    activeFlags: {
      hasRetinoid: true,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },

  // =========================================================================
  // 4. CLEANSERS & MICELLAR WATERS
  // =========================================================================
  {
    slug: 'bioderma-sensibio-h2o',
    aliases: [
      'sensibio-h2o',
      'bioderma-agua-micelar',
      'garnier-agua-micelar',
      'agua-micelar',
      'clinique-take-the-day-off',
    ],
    sourceBrand: 'Bioderma / Farmácia',
    sourceProductName: 'Sensibio H2O / Água Micelar Desmaquilhante',
    stepCategory: 'cleanser',
    stepLabelPt: 'Primeiro Passo de Limpeza / Desmaquilhante',
    stepLabelEn: 'First-Step Makeup & SPF Remover',
    sourceFunctionalProfilePt:
      'Solução micelar aquosa aplicada com disco de algodão para remover maquilhagem e protetor solar.',
    sourceFunctionalProfileEn:
      'Micellar water applied with cotton pads to remove makeup and sunscreen.',
    keyActivesSummaryPt: 'Ésteres de ácidos gordos (micelas) em base aquosa',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-3',
    secondarySupportProductId: 'prod-1',
    functionalAffinityPt:
      'Ambos cumprem o 1.º passo noturno: dissolver filtros solares resistentes, poluição urbana e maquilhagem sem agredir a pele.',
    sensoryEvolutionPt:
      'O Purity Cleansing Oil (Óleo de Camélia + Farelo de Arroz) dissolve FPS 50+ e maquilhagem apenas com massagem suave das mãos — eliminando o atrito diário dos discos de algodão na pele sensível — e emulsiona em leite leve ao enxaguar com água morna.',
    replaceWhenFinishedGuidePt:
      'Substitui os discos de água micelar à noite por 1–2 doses do Purity Cleansing Oil em pele seca, enxaguando com água morna.',
    combineTodayGuidePt:
      'Guarda a água micelar para retoques rápidos e usa o Purity Cleansing Oil nos dias em que aplicares protetor solar resistente à água ou maquilhagem completa.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
  {
    slug: 'cerave-gel-limpeza-espumoso',
    aliases: [
      'cerave-espumoso',
      'cerave-foaming-cleanser',
      'cerave-limpeza-hidratante',
      'la-roche-posay-effaclar-gel',
      'effaclar-gel',
      'bioderma-sebium-gel',
      'avene-cleanance-gel',
    ],
    sourceBrand: 'CeraVe / La Roche-Posay',
    sourceProductName: 'Gel de Limpeza Facial (Espumoso ou Hidratante)',
    stepCategory: 'cleanser',
    stepLabelPt: 'Limpeza Facial Diária',
    stepLabelEn: 'Daily Facial Cleanser',
    sourceFunctionalProfilePt:
      'Gel de limpeza aquoso para remover suor e impurezas superficiais de manhã e à noite.',
    sourceFunctionalProfileEn:
      'Water-based facial cleansing gel to remove sweat and daily impurities.',
    keyActivesSummaryPt: 'Tensioativos suaves, Glicerina / Ceramidas',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-3',
    secondarySupportProductId: 'prod-6',
    functionalAffinityPt:
      'Integram a etapa fundamental de limpeza equilibrada sem comprometer o conforto hidrolipídico.',
    sensoryEvolutionPt:
      'Se usas apenas gel aquoso à noite sobre FPS 50+ resistente, muitas vezes ficam resíduos de filtros solares nos poros. O Purity Cleansing Oil atua por afinidade lipofílica (óleo dissolve óleo/FPS) sem deixar a pele a repuxar.',
    replaceWhenFinishedGuidePt:
      'Adota o Purity Cleansing Oil à noite para remover perfeitamente o protetor solar e o excesso de sebo nos poros.',
    combineTodayGuidePt:
      'Par perfeito de Dupla Limpeza Coreana à noite: massaja primeiro o Purity Cleansing Oil em pele seca, enxagua e finaliza com o teu gel aquoso atual caso tenhas usado maquilhagem pesada!',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },

  // =========================================================================
  // 5. SUNSCREENS SPF 50+ (PT/EU Top Sellers)
  // =========================================================================
  {
    slug: 'isdin-fotoprotector-fusion-water-spf-50',
    aliases: [
      'isdin-fusion-water',
      'fusion-water',
      'isdin-age-repair',
      'la-roche-posay-anthelios-uvmune-400',
      'anthelios',
      'anthelios-uvmune',
      'eucerin-oil-control-spf-50',
      'helio-care-360',
      'heliocare',
      'vichy-capital-soleil-uv-age',
    ],
    sourceBrand: 'ISDIN / La Roche-Posay / Eucerin',
    sourceProductName: 'Protetor Solar Facial Fluido FPS 50+',
    stepCategory: 'sunscreen',
    stepLabelPt: 'Proteção Solar Diária FPS 50+',
    stepLabelEn: 'Daily Facial Sunscreen SPF 50+',
    sourceFunctionalProfilePt:
      'Fotoprotetor facial fluido diário de amplo espetro UVA/UVB essencial para o índice UV de Portugal.',
    sourceFunctionalProfileEn:
      'Broad-spectrum daily fluid facial sunscreen essential for Portugal UV levels.',
    keyActivesSummaryPt: 'Filtros solares UVA/UVB de amplo espetro e antioxidantes',
    isPrescriptionMedication: false,
    medicalBlockNoticePt: '',
    seoulGlowProductId: 'prod-4',
    secondarySupportProductId: 'prod-3',
    functionalAffinityPt:
      'Ambos asseguram proteção elevada FPS 50+ certificada na União Europeia como último passo indispensável da manhã.',
    sensoryEvolutionPt:
      'O Sheer Defense SPF 50+ PA++++ usa filtros fotoestáveis de nova geração (Uvinul A Plus + Tinosorb S) numa base de 20% de Seiva de Bétula e complexo hialurónico — funcionando simultaneamente como hidratante matinal invisível que não arde nos olhos nem deixa marcas brancas.',
    replaceWhenFinishedGuidePt:
      'Quando o teu protetor solar terminar, aplica a regra dos 2 dedos do Sheer Defense SPF 50+ todas as manhãs (dispensando até o creme hidratante se tiveres pele mista/oleosa no verão).',
    combineTodayGuidePt:
      'Mantém o excelente hábito do teu FPS 50+ diário! À noite, usa o Purity Cleansing Oil para dissolver completamente os filtros UV modernos resistentes à água sem esfregar a pele.',
    activeFlags: {
      hasRetinoid: false,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: true,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: true,
      isPrescriptionDrug: false,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },

  // =========================================================================
  // 6. AUTOMATIC EU 1223/2009 PRESCRIPTION MEDICATION SAFETY BLOCKS
  // =========================================================================
  {
    slug: 'medicamento-tretinoina-ketrel',
    aliases: [
      'ketrel',
      'tretinoina',
      'vitacid',
      'retirides',
      'isotretinoina',
      'roacutan',
      'epiduo',
      'differin',
      'adapaleno',
      'acnatac',
      'rozex',
      'metronidazol',
      'soolantra',
      'finacea',
      'skinoren',
      'advantan',
      'elocom',
      'pandermil',
      'hidrocortisona',
      'corticoide',
    ],
    sourceBrand: 'Medicamento Dermatológico',
    sourceProductName: 'Tratamento Tópico Sujeito a Orientação Médica',
    stepCategory: 'medication_block',
    stepLabelPt: 'Medicamento / Tratamento Dermatológico (Sem Equivalente Cosmético)',
    stepLabelEn: 'Dermatological Medication (No Cosmetic Replacement)',
    sourceFunctionalProfilePt:
      'Substância farmacológica ativa destinada ao tratamento médico de condições dermatológicas.',
    sourceFunctionalProfileEn:
      'Pharmacological active prescribed for medical dermatological conditions.',
    keyActivesSummaryPt: 'Fármaco dermatológico sujeito a prescrição/aconselhamento médico',
    isPrescriptionMedication: true,
    medicalBlockNoticePt:
      'Segurança em primeiro lugar (Regulamento CE n.º 1223/2009): este produto é um medicamento ou tratamento dermatológico. Nenhum produto cosmético — coreano ou europeu — substitui um medicamento prescrito. Mantém sempre a posologia indicada pelo teu médico dermatologista ou farmacêutico.',
    seoulGlowProductId: 'none',
    secondarySupportProductId: 'prod-2',
    functionalAffinityPt:
      'Não aplicável: a Seoul Glow não sugere substitutos cosméticos para medicamentos.',
    sensoryEvolutionPt:
      'Se o teu médico recomendar um hidratante neutro de conforto e fotoproteção FPS 50+ para acompanhar o tratamento, consulta sempre a lista INCI (disponível na página de cada produto) junto do profissional.',
    replaceWhenFinishedGuidePt:
      'Não interrompas nem substituas este tratamento sem orientação expressa do teu médico.',
    combineTodayGuidePt:
      'Em tratamentos médicos sensibilizantes, evita introduzir esfoliantes (AHA/BHA) por conta própria. Caso o teu dermatologista peça apenas conforto de barreira sem perfume + FPS 50+, verifica com ele o Barrier Comfort Cream e o Sheer Defense SPF 50+.',
    activeFlags: {
      hasRetinoid: true,
      hasExfoliatingAcid: false,
      hasVitaminC: false,
      hasNiacinamide: false,
      hasPeptides: false,
      hasBarrierLipids: false,
      hasSpf: false,
      isPrescriptionDrug: true,
    },
    confidenceLevel: 'VERIFIED_CURATION',
  },
];

export function findSeedEquivalentMatch(rawCandidate: string): KBeautyProductParallelRecord | null {
  const normalized = normalizeProductSlug(rawCandidate);
  if (!normalized || normalized.length < 3) return null;

  // 1. Check prescription medication safety keywords FIRST (highest priority safety gate)
  const medEntry = VERIFIED_KBEAUTY_EQUIVALENTS_SEED.find((e) => e.isPrescriptionMedication);
  if (medEntry) {
    for (const alias of medEntry.aliases) {
      if (
        normalized === alias ||
        normalized.includes(`-${alias}`) ||
        normalized.startsWith(`${alias}-`) ||
        normalized.includes(alias)
      ) {
        return {
          ...medEntry,
          sourceProductName: rawCandidate.trim().slice(0, 90),
          cacheOrigin: 'SEED_DB',
        };
      }
    }
  }

  // 2. Exact slug or exact alias match
  for (const entry of VERIFIED_KBEAUTY_EQUIVALENTS_SEED) {
    if (entry.isPrescriptionMedication) continue;
    if (entry.slug === normalized || entry.aliases.includes(normalized)) {
      return { ...entry, cacheOrigin: 'SEED_DB' };
    }
  }

  // 3. Substring containment match against distinct multi-character aliases
  for (const entry of VERIFIED_KBEAUTY_EQUIVALENTS_SEED) {
    if (entry.isPrescriptionMedication) continue;
    for (const alias of [entry.slug, ...entry.aliases]) {
      if (alias.length >= 6 && (normalized.includes(alias) || alias.includes(normalized))) {
        return { ...entry, cacheOrigin: 'SEED_DB' };
      }
    }
  }

  return null;
}
