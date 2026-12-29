import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { isCpnpVerified } from '../services/geminiService';
import {
  LP_COURSE_PHASE_SEQUENCES,
  resolveLpProductImage,
  resolveLpFallbackImage,
} from '../data/lpVisualAssets';
import {
  COSMETIC_LEGAL_DISCLAIMER_PT,
  COSMETIC_LEGAL_DISCLAIMER_EN,
} from './LegalFooterModals';

type StepId = '01' | '02' | '03' | '04';
type RoutineMoment = 'am' | 'pm';
type SkinProfileKey = 'dry' | 'combination' | 'sensitive';

interface PracticePhase {
  startSec: number;
  endSec: number;
  shortTitlePt: string;
  shortTitleEn: string;
  labelPt: string;
  labelEn: string;
  cuePt: string;
  cueEn: string;
}

interface MicroQuizOption {
  id: string;
  textPt: string;
  textEn: string;
  isCorrect: boolean;
  feedbackPt: string;
  feedbackEn: string;
}

interface InstructionalStepModule {
  id: StepId;
  orderLabelPt: string;
  orderLabelEn: string;
  shortTabPt: string;
  shortTabEn: string;
  titlePt: string;
  titleEn: string;
  viscosityPt: string;
  viscosityEn: string;
  objectivePt: string;
  objectiveEn: string;
  dosagePt: string;
  dosageEn: string;
  skinStatePt: string;
  skinStateEn: string;
  pauseTimePt: string;
  pauseTimeEn: string;
  durationSec: number;
  amNotePt: string;
  amNoteEn: string;
  pmNotePt: string;
  pmNoteEn: string;
  profileNotes: Record<SkinProfileKey, { pt: string; en: string }>;
  mistakePt: string;
  mistakeEn: string;
  correctionPt: string;
  correctionEn: string;
  phases: [PracticePhase, PracticePhase, PracticePhase];
  quizQuestionPt: string;
  quizQuestionEn: string;
  quizOptions: MicroQuizOption[];
}

interface GlassSkinApplicationCourseProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
  onOpenSkinAnalysis: () => void;
}

const COURSE_STORAGE_KEY = 'seoul_glow_lp_course_completed_v1';
const STEP_SLIDE_DURATION_MS = 4800;
const STEP_ORDER: StepId[] = ['01', '02', '03', '04'];

const INSTRUCTIONAL_MODULES: InstructionalStepModule[] = [
  {
    id: '01',
    orderLabelPt: 'Módulo 01 · Primeiro Gesto',
    orderLabelEn: 'Module 01 · First Gesture',
    shortTabPt: '01. Limpeza',
    shortTabEn: '01. Cleanse',
    titlePt: 'Limpeza Botânica por Emulsificação',
    titleEn: 'Botanical Emulsifying Cleanse',
    viscosityPt: 'Fase Lipofílica · Óleo Leve Emulsionante',
    viscosityEn: 'Lipophilic Phase · Emulsifying Light Oil',
    objectivePt:
      'Dissolver filtros solares, maquilhagem e oleosidade superficial por afinidade lipídica, enxaguando sem fricção e sem sensação de repuxar.',
    objectiveEn:
      'Dissolve sunscreen filters, makeup, and excess sebum through lipid affinity, rinsing clean without friction or tightness.',
    dosagePt: '1 a 2 doses (pumps)',
    dosageEn: '1 to 2 pumps',
    skinStatePt: 'Mãos e rosto 100% secos',
    skinStateEn: '100% dry hands & face',
    pauseTimePt: 'Enxaguar de imediato',
    pauseTimeEn: 'Rinse immediately',
    durationSec: 45,
    amNotePt:
      'De manhã: 1 dose suave durante 20–30 segundos basta para limpar a oleosidade noturna mantendo o conforto.',
    amNoteEn:
      'Morning: 1 gentle pump for 20–30 seconds refreshes overnight sebum while preserving skin comfort.',
    pmNotePt:
      'À noite: use 2 doses completas sobre o rosto seco para dissolver eficazmente o FPS 50+ e resíduos urbanos.',
    pmNoteEn:
      'Evening: apply 2 full pumps onto dry skin to thoroughly dissolve SPF 50+ and daily urban residue.',
    profileNotes: {
      dry: {
        pt: 'Pele Seca: enxague com água tépida (nunca quente) para preservar a macieza natural da pele.',
        en: 'Dry Skin: rinse with lukewarm water (never hot) to preserve supple surface comfort.',
      },
      combination: {
        pt: 'Pele Mista / Oleosa: dedique 15 segundos extra às abas do nariz e queixo com a ponta dos dedos anelares.',
        en: 'Combination / Oily: spend 15 extra seconds around nose wings and chin using light ring-finger circles.',
      },
      sensitive: {
        pt: 'Pele Sensível: deslize sem pressão e seque encostando uma toalha macia, sem esfregar.',
        en: 'Sensitive Skin: glide with zero pressure and pat dry gently with a clean towel without rubbing.',
      },
    },
    mistakePt:
      'Molhar o rosto antes de aplicar o óleo — a água cria uma película que impede o óleo de envolver o protetor solar.',
    mistakeEn:
      'Wetting your face first — water creates a barrier that prevents the botanical oil from binding to sunscreen.',
    correctionPt:
      'Comece sempre a seco durante 25s e só depois junte algumas gotas de água morna para criar a emulsão leitosa.',
    correctionEn:
      'Always massage onto dry skin for 25s first, then add drops of warm water to trigger the milky emulsion.',
    phases: [
      {
        startSec: 0,
        endSec: 25,
        shortTitlePt: 'Massagem a Seco',
        shortTitleEn: 'Dry Massage',
        labelPt: 'Passo 1 de 3 · Massagem a Seco',
        labelEn: 'Step 1 of 3 · Dry Massage',
        cuePt:
          'Com mãos e rosto completamente secos, espalhe o óleo nas maçãs do rosto e testa em círculos amplos e suaves.',
        cueEn:
          'With dry hands and dry face, glide the botanical oil across cheeks and forehead in gentle outward circles.',
      },
      {
        startSec: 25,
        endSec: 38,
        shortTitlePt: 'Emulsão Leitosa',
        shortTitleEn: 'Milky Emulsion',
        labelPt: 'Passo 2 de 3 · Emulsão Leitosa',
        labelEn: 'Step 2 of 3 · Milky Emulsion',
        cuePt:
          'Humedeça a ponta dos dedos com água morna e massaje o rosto até o óleo se transformar num véu branco leitoso.',
        cueEn:
          'Wet fingertips with lukewarm water and massage until the oil transforms into a silky milky-white veil.',
      },
      {
        startSec: 38,
        endSec: 45,
        shortTitlePt: 'Enxaguamento Tépido',
        shortTitleEn: 'Lukewarm Rinse',
        labelPt: 'Passo 3 de 3 · Enxaguamento Suave',
        labelEn: 'Step 3 of 3 · Gentle Rinse',
        cuePt:
          'Enxague abundantemente com água tépida sem esfregar, deixando a pele limpa, macia e ligeiramente húmida.',
        cueEn:
          'Rinse thoroughly with lukewarm water without rubbing, leaving skin clean, supple, and slightly damp.',
      },
    ],
    quizQuestionPt: 'Qual é a regra essencial antes de espalhar o óleo de limpeza no rosto?',
    quizQuestionEn: 'What is the essential rule before smoothing cleansing oil onto your face?',
    quizOptions: [
      {
        id: 'a',
        textPt: 'Manter as mãos e o rosto secos antes de emulsionar com água',
        textEn: 'Keep both hands and face dry before emulsifying with water',
        isCorrect: true,
        feedbackPt:
          'Correto. O óleo adere aos filtros solares a seco e só depois emulsiona com água morna para enxaguar sem resíduos.',
        feedbackEn:
          'Correct. Botanical oil binds to UV filters on dry skin first, then emulsifies with lukewarm water to rinse clean.',
      },
      {
        id: 'b',
        textPt: 'Fazer espuma com água bem quente numa esponja esfoliante',
        textEn: 'Lather with hot water on an exfoliating sponge',
        isCorrect: false,
        feedbackPt:
          'A evitar: água quente e fricção reduzem o conforto da pele, e a água inicial impede a ação lipofílica.',
        feedbackEn:
          'Avoid: hot water and friction reduce skin comfort, and starting wet blocks oil-binding cleansing.',
      },
    ],
  },
  {
    id: '02',
    orderLabelPt: 'Módulo 02 · Segundo Gesto',
    orderLabelEn: 'Module 02 · Second Gesture',
    shortTabPt: '02. Essência',
    shortTabEn: '02. Essence',
    titlePt: 'Hidratação Aquosa — Técnica Press & Pat',
    titleEn: 'Aqueous Hydration — Press & Pat Method',
    viscosityPt: 'Fase Aquosa Fluida · Humectantes & Fermentos',
    viscosityEn: 'Fluid Aqueous Phase · Humectants & Ferments',
    objectivePt:
      'Repor água nas camadas superficiais da pele logo após a limpeza, devolvendo elasticidade aparente, frescura e luminosidade uniforme.',
    objectiveEn:
      'Replenish surface moisture right after cleansing to restore supple bounce, freshness, and translucent radiance.',
    dosagePt: '2 a 3 gotas nas palmas',
    dosageEn: '2 to 3 drops in palms',
    skinStatePt: 'Pele limpa e ligeiramente húmida',
    skinStateEn: 'Clean, slightly damp skin',
    pauseTimePt: '20 a 30 segundos',
    pauseTimeEn: '20 to 30 seconds',
    durationSec: 30,
    amNotePt:
      'De manhã: 2 a 3 gotas de essência aquosa criam uma base luminosa e leve que não enrola sob o protetor solar.',
    amNoteEn:
      'Morning: 2–3 drops of watery essence build a luminous, weightless base that never pills under SPF.',
    pmNotePt:
      'À noite: em pele seca ou desidratada pode aplicar uma segunda camada fina nas maçãs do rosto.',
    pmNoteEn:
      'Evening: on dry or dehydrated areas, you may press a second thin layer over the cheekbones.',
    profileNotes: {
      dry: {
        pt: 'Pele Seca: aplique nos primeiros 10 segundos após lavar o rosto para reter a humidade superficial.',
        en: 'Dry Skin: apply within 10 seconds of rinsing to lock in fresh surface moisture.',
      },
      combination: {
        pt: 'Pele Mista / Oleosa: à noite pode optar pelo Sérum de Própolis; de manhã prefira a Essência Luminosa.',
        en: 'Combination / Oily: in the evening you can pair Propolis Glow Serum; in the morning use Luminous Essence.',
      },
      sensitive: {
        pt: 'Pele Sensível: use exclusivamente as palmas das mãos limpas — evite discos de algodão que geram atrito.',
        en: 'Sensitive Skin: use clean bare palms only — skip cotton pads to avoid mechanical friction.',
      },
    },
    mistakePt:
      'Aplicar essências líquidas com disco de algodão a esfregar — desperdiça até metade da fórmula e causa atrito desnecessário.',
    mistakeEn:
      'Swiping fluid essences with a cotton pad — wastes product into the cotton and creates unnecessary friction.',
    correctionPt:
      'Aqueça 3 gotas entre as palmas e pressione suavemente (Press & Pat) contra as bochechas, testa e pescoço.',
    correctionEn:
      'Warm 3 drops between bare palms and gently press and pat onto cheeks, forehead, and neck.',
    phases: [
      {
        startSec: 0,
        endSec: 8,
        shortTitlePt: 'Gotas nas Palmas',
        shortTitleEn: 'Drops in Palms',
        labelPt: 'Passo 1 de 3 · Dosar nas Palmas',
        labelEn: 'Step 1 of 3 · Dispense into Palms',
        cuePt:
          'Dispense 2 a 3 gotas na palma da mão limpa (sem encostar o conta-gotas à pele) e una ligeiramente as palmas.',
        cueEn:
          'Dispense 2–3 drops into clean bare palms (keeping the dropper off the skin) and press hands lightly together.',
      },
      {
        startSec: 8,
        endSec: 22,
        shortTitlePt: 'Compressão Palmar',
        shortTitleEn: 'Palmar Press',
        labelPt: 'Passo 2 de 3 · Compressão Palmar',
        labelEn: 'Step 2 of 3 · Palmar Press',
        cuePt:
          'Encoste as palmas suavemente nas bochechas, testa e queixo durante 3 segundos em cada zona, sem arrastar.',
        cueEn:
          'Press palms gently against cheeks, forehead, and chin for 3 calm seconds per zone without dragging.',
      },
      {
        startSec: 22,
        endSec: 30,
        shortTitlePt: 'Toque de Absorção',
        shortTitleEn: 'Dewy Patting',
        labelPt: 'Passo 3 de 3 · Toque de Absorção',
        labelEn: 'Step 3 of 3 · Dewy Settling',
        cuePt:
          'Dê leves toques com a ponta dos dedos nas maçãs do rosto até sentir um acabamento fresco e acetinado.',
        cueEn:
          'Tap lightly with fingertips along the cheekbones until skin feels bouncy and satin-smooth.',
      },
    ],
    quizQuestionPt: 'Porque aplicamos a essência com as palmas sobre a pele ainda ligeiramente húmida?',
    quizQuestionEn: 'Why press essence with bare palms onto slightly damp skin?',
    quizOptions: [
      {
        id: 'a',
        textPt: 'Para aproveitar a humidade superficial e evitar desperdício ou atrito de algodão',
        textEn: 'To bind surface moisture with zero cotton waste or friction',
        isCorrect: true,
        feedbackPt:
          'Exato. Os humectantes como o Ácido Hialurónico e Poliglutâmico espalham-se melhor em pele húmida e sem fricção.',
        feedbackEn:
          'Spot on. Humectants like Hyaluronic and Polyglutamic Acid spread evenly on damp skin without friction.',
      },
      {
        id: 'b',
        textPt: 'Apenas depois de o creme nutritivo espesso já estar aplicado',
        textEn: 'Only after applying a thick barrier cream first',
        isCorrect: false,
        feedbackPt:
          'Ordem invertida: aplique sempre da textura mais fluida (aquosa) para a mais densa (creme).',
        feedbackEn:
          'Reversed order: always layer from thinnest watery texture to richest cream.',
      },
    ],
  },
  {
    id: '03',
    orderLabelPt: 'Módulo 03 · Terceiro Gesto',
    orderLabelEn: 'Module 03 · Third Gesture',
    shortTabPt: '03. Barreira',
    shortTabEn: '03. Barrier',
    titlePt: 'Selagem de Conforto — Dosagem Pérola',
    titleEn: 'Barrier Comfort Seal — Pea-Pearl Dosage',
    viscosityPt: 'Fase Emoliente · Ceramidas ou Gel de Centella',
    viscosityEn: 'Emollient Phase · Ceramides or Centella Gel',
    objectivePt:
      'Selar a hidratação aquosa anterior com lípidos compatíveis ou gel refrescante, mantendo a barreira cutânea confortável e macia.',
    objectiveEn:
      'Seal in preceding watery hydration with comforting lipids or fresh gel so skin stays supple all day or night.',
    dosagePt: '1 ervilha (~0,4 g)',
    dosageEn: '1 pea-sized pearl (~0.4 g)',
    skinStatePt: 'Após absorção da essência',
    skinStateEn: 'After essence settles',
    pauseTimePt: '60 segundos antes do FPS',
    pauseTimeEn: '60 seconds before SPF',
    durationSec: 30,
    amNotePt:
      'De manhã: use exatamente 1 ervilha bem distribuída e aguarde 60s antes do protetor solar para acabamento uniforme.',
    amNoteEn:
      'Morning: use 1 precise pea-sized pearl and allow 60s before sunscreen for a seamless satin base.',
    pmNotePt:
      'À noite: último passo da rotina noturna; pode reforçar meia dose extra nas zonas mais expostas ao vento ou ar condicionado.',
    pmNoteEn:
      'Evening: final step of your night routine; add a half-pearl on dry cheek zones exposed to AC or wind.',
    profileNotes: {
      dry: {
        pt: 'Pele Seca: opte pelo Barrier Comfort Cream (Ceramidas + Beta-Glucano) distribuído em 5 pontos.',
        en: 'Dry Skin: choose Barrier Comfort Cream (Ceramides + Beta-Glucan) dotted across 5 facial zones.',
      },
      combination: {
        pt: 'Pele Mista / Oleosa: o Centella Fresh Gel equilibra a Zona T com frescura imediata sem pesar.',
        en: 'Combination / Oily: Centella Fresh Gel balances the T-zone with weightless cooling hydration.',
      },
      sensitive: {
        pt: 'Pele Sensível: prefira fórmulas sem óleos essenciais intensos (Barrier Comfort Cream) e faça teste no antebraço.',
        en: 'Sensitive Skin: choose essential-oil-free comfort formulas (Barrier Comfort Cream) and patch-test first.',
      },
    },
    mistakePt:
      'Aplicar uma quantidade excessiva de creme de uma só vez e aplicar logo o protetor solar por cima sem aguardar.',
    mistakeEn:
      'Over-applying heavy cream at once and layering sunscreen immediately on top before it settles.',
    correctionPt:
      'Divida 1 pérola do tamanho de uma ervilha em 5 pontos (testa, bochechas, nariz, queixo) e funda suavemente.',
    correctionEn:
      'Dot 1 pea-sized pearl across 5 facial points (forehead, cheeks, nose, chin) and press-melt evenly.',
    phases: [
      {
        startSec: 0,
        endSec: 10,
        shortTitlePt: 'Medida 1 Pérola',
        shortTitleEn: 'Pea-Pearl Measure',
        labelPt: 'Passo 1 de 3 · Medida Exata de 1 Pérola',
        labelEn: 'Step 1 of 3 · Exact Pea-Pearl Dosage',
        cuePt:
          'Retire na ponta do dedo o equivalente a uma ervilha (~0,4 g) — quantidade suficiente para selar sem pesar.',
        cueEn:
          'Pick up a single pea-sized pearl (~0.4 g) on your fingertip — enough to comfort the barrier without heaviness.',
      },
      {
        startSec: 10,
        endSec: 23,
        shortTitlePt: '5 Pontos & Fusão',
        shortTitleEn: '5-Point Smoothing',
        labelPt: 'Passo 2 de 3 · Distribuição em 5 Pontos',
        labelEn: 'Step 2 of 3 · 5-Point Upward Smoothing',
        cuePt:
          'Distribua em 5 pontos (testa, bochechas, nariz e queixo) e espalhe em movimentos suaves ascendentes.',
        cueEn:
          'Dot across 5 zones (forehead, cheeks, nose, chin) and smooth in gentle upward strokes.',
      },
      {
        startSec: 23,
        endSec: 30,
        shortTitlePt: 'Selagem Térmica',
        shortTitleEn: 'Warm Palm Seal',
        labelPt: 'Passo 3 de 3 · Selagem Térmica com as Palmas',
        labelEn: 'Step 3 of 3 · Warm Palm Seal',
        cuePt:
          'Envolva o rosto durante 5 segundos com o calor natural das mãos para fixar o véu hidratante.',
        cueEn:
          'Cup your cheeks and jawline gently for 5 seconds with warm palms to settle the moisture veil.',
      },
    ],
    quizQuestionPt: 'Qual é a quantidade ideal de creme hidratante antes do protetor solar matinal?',
    quizQuestionEn: 'What is the ideal moisturizer dosage before morning sunscreen?',
    quizOptions: [
      {
        id: 'a',
        textPt: 'Uma pérola do tamanho de uma ervilha distribuída em 5 pontos, aguardando 60s',
        textEn: 'One pea-sized pearl dotted across 5 points, waiting 60s to settle',
        isCorrect: true,
        feedbackPt:
          'Correto. Mantém a barreira confortável sem criar excesso de camada antes do filtro solar.',
        feedbackEn:
          'Correct. Comforts the skin barrier without overloading the surface before UV protection.',
      },
      {
        id: 'b',
        textPt: 'Uma colher cheia concentrada apenas na Zona T',
        textEn: 'A heaping spoonful concentrated only on the T-zone',
        isCorrect: false,
        feedbackPt:
          'Excesso de produto dificulta a absorção e pode fazer com que o protetor solar seguinte deslize.',
        feedbackEn:
          'Excess cream prevents even absorption and can cause the following SPF layer to slip.',
      },
    ],
  },
  {
    id: '04',
    orderLabelPt: 'Módulo 04 · Quarto Gesto (Manhã)',
    orderLabelEn: 'Module 04 · Fourth Gesture (Morning)',
    shortTabPt: '04. FPS 50+',
    shortTabEn: '04. SPF 50+',
    titlePt: 'Proteção Diurna — Regra dos 2 Dedos',
    titleEn: 'Daylight Shield — The 2-Finger Rule',
    viscosityPt: 'Fase Final Diurna · Filme Protetor UVA/UVB Invisível',
    viscosityEn: 'Final Morning Phase · Sheer UVA/UVB Film',
    objectivePt:
      'Formar um filme protetor uniforme FPS 50+ PA++++ que ajuda a proteger a pele da radiação solar diária e a preservar a luminosidade.',
    objectiveEn:
      'Form an even, invisible SPF 50+ PA++++ shield against daily UVA/UVB rays without white cast.',
    dosagePt: '2 linhas (indicador + médio)',
    dosageEn: '2 finger-lengths (index + middle)',
    skinStatePt: 'Último passo da manhã',
    skinStateEn: 'Final morning skincare step',
    pauseTimePt: '3–5 min antes de maquilhagem',
    pauseTimeEn: '3–5 min before makeup',
    durationSec: 35,
    amNotePt:
      'Essencial todos os dias do ano em Portugal e na UE (mesmo em dias nublados) — reaplicar a cada 2 horas de exposição.',
    amNoteEn:
      'Essential year-round even on overcast days — reapply every 2 hours during sun exposure.',
    pmNotePt:
      'Rotina da Noite: este passo NÃO se aplica à noite. Conclua a noite no Módulo 03 e reserve o FPS 50+ para a manhã seguinte.',
    pmNoteEn:
      'Evening Routine: skip SPF at night. Conclude your evening ritual at Module 03 and apply SPF 50+ tomorrow morning.',
    profileNotes: {
      dry: {
        pt: 'Pele Seca: aplicado sobre o creme hidratante, o fluido com seiva de bétula mantém o brilho acetinado.',
        en: 'Dry Skin: layered over barrier cream, birch sap fluid locks in a luminous satin glow.',
      },
      combination: {
        pt: 'Pele Mista / Oleosa: aplique em duas meias-camadas finas para absorção rápida e toque seco.',
        en: 'Combination / Oily: apply in two thin half-layers for rapid weightless absorption.',
      },
      sensitive: {
        pt: 'Pele Sensível: filtros fotoestáveis modernos sem marcas brancas; evite o contacto direto com os olhos.',
        en: 'Sensitive Skin: modern photostable filters with zero white cast; avoid direct eye contact.',
      },
    },
    mistakePt:
      'Usar apenas algumas gotas de protetor solar ou misturá-lo na mão com base/creme — reduz drasticamente o fator de proteção.',
    mistakeEn:
      'Applying only a tiny drop of SPF or mixing it into foundation — dilutes and breaks the uniform UV film.',
    correctionPt:
      'Meça 2 dedos completos para rosto, orelhas e pescoço, aplicando em duas camadas finas sucessivas sem misturar.',
    correctionEn:
      'Measure 2 full finger-lengths for face, ears, and neck, smoothing in two thin successive coats without mixing.',
    phases: [
      {
        startSec: 0,
        endSec: 10,
        shortTitlePt: 'Medida de 2 Dedos',
        shortTitleEn: '2-Finger Measure',
        labelPt: 'Passo 1 de 3 · Medição de 2 Dedos',
        labelEn: 'Step 1 of 3 · 2-Finger Measure',
        cuePt:
          'Trace duas linhas contínuas de fluido solar ao longo dos dedos indicador e médio para cobrir rosto e pescoço.',
        cueEn:
          'Dispense two neat continuous lines along your index and middle fingers to cover face and neck.',
      },
      {
        startSec: 10,
        endSec: 25,
        shortTitlePt: 'Dupla Camada Fina',
        shortTitleEn: 'Dual Thin Coat',
        labelPt: 'Passo 2 de 3 · Aplicação em Dupla Camada Fina',
        labelEn: 'Step 2 of 3 · Dual Thin Layering',
        cuePt:
          'Espalhe metade da dose numa primeira camada uniforme no rosto e pescoço, e aplique de seguida a segunda metade.',
        cueEn:
          'Smooth half the dose evenly across face, jawline, and neck first, then layer the second half gently.',
      },
      {
        startSec: 25,
        endSec: 35,
        shortTitlePt: 'Acabamento Invisível',
        shortTitleEn: 'Invisible Finish',
        labelPt: 'Passo 3 de 3 · Fixação do Filme Invisível (3–5 min)',
        labelEn: 'Step 3 of 3 · Invisible Film Set (3–5 min)',
        cuePt:
          'Inclua linha do maxilar e orelhas; aguarde 3 a 5 minutos até o filme protetor ficar luminoso e invisível.',
        cueEn:
          'Include jawline and ears; allow 3–5 minutes for the invisible glass-skin UV shield to set.',
      },
    ],
    quizQuestionPt: 'Como aplicar os 2 dedos de FPS 50+ sem sensação pesada na pele?',
    quizQuestionEn: 'How do you apply the full 2-finger SPF 50+ dose without feeling heavy?',
    quizOptions: [
      {
        id: 'a',
        textPt: 'Dividir a dose em duas camadas finas seguidas e aguardar 3–5 minutos para fixar',
        textEn: 'Split the dose into two thin successive layers and let set for 3–5 minutes',
        isCorrect: true,
        feedbackPt:
          'Perfeito. Duas camadas finas garantem a cobertura uniforme de rosto e pescoço com acabamento invisível.',
        feedbackEn:
          'Exactly right. Two thin coats deliver full uniform coverage across face and neck with an invisible finish.',
      },
      {
        id: 'b',
        textPt: 'Misturar o protetor na mão com o hidratante para usar metade da dose',
        textEn: 'Mix sunscreen in your palm with moisturizer to use half as much',
        isCorrect: false,
        feedbackPt:
          'Nunca misture o FPS com outros produtos na mão — isso compromete a uniformidade do filme protetor.',
        feedbackEn:
          'Never dilute SPF in your palm with other formulas — it compromises uniform UV film formation.',
      },
    ],
  },
];

export const GlassSkinApplicationCourse: React.FC<GlassSkinApplicationCourseProps> = ({
  products,
  onAddToCart,
  onInspectProduct,
  onOpenSkinAnalysis,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';

  const [activeStepId, setActiveStepId] = useState<StepId>('01');
  const [activePhaseIndex, setActivePhaseIndex] = useState<0 | 1 | 2>(0);
  const [isPlayingSequence, setIsPlayingSequence] = useState<boolean>(false);
  const [phaseProgressPct, setPhaseProgressPct] = useState<number>(0);

  const [routineMoment, setRoutineMoment] = useState<RoutineMoment>('am');
  const [skinProfile, setSkinProfile] = useState<SkinProfileKey>('dry');
  const [completedSteps, setCompletedSteps] = useState<StepId[]>(() => {
    try {
      const raw = localStorage.getItem(COURSE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is StepId =>
            ['01', '02', '03', '04'].includes(String(id))
          );
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  const [quizSelections, setQuizSelections] = useState<Record<string, string>>({});

  const sectionRef = useRef<HTMLElement | null>(null);
  const hasAutoStartedRef = useRef(false);
  const phaseStartTimestampRef = useRef<number>(Date.now());
  const activeStepRef = useRef<StepId>(activeStepId);
  activeStepRef.current = activeStepId;

  const currentModule = useMemo(
    () => INSTRUCTIONAL_MODULES.find((m) => m.id === activeStepId) || INSTRUCTIONAL_MODULES[0],
    [activeStepId]
  );

  const currentSequenceFrames = LP_COURSE_PHASE_SEQUENCES[activeStepId];
  const activePhase = currentModule.phases[activePhaseIndex] || currentModule.phases[0];
  const activePhaseRealSec = activePhase.endSec - activePhase.startSec;

  useEffect(() => {
    try {
      localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(completedSteps));
    } catch {
      // Ignore storage errors
    }
  }, [completedSteps]);

  const markStepCompleted = useCallback((stepId: StepId) => {
    setCompletedSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  }, []);

  // Support SEO HowToStep hash deep links (#passo-01 .. #passo-04)
  useEffect(() => {
    const syncHashStep = () => {
      const hash = window.location.hash.toLowerCase();
      const match = hash.match(/^#passo-(0[1-4])$/);
      if (match) {
        setActiveStepId(match[1] as StepId);
        setActivePhaseIndex(0);
        setPhaseProgressPct(0);
      }
    };
    syncHashStep();
    window.addEventListener('hashchange', syncHashStep);
    return () => window.removeEventListener('hashchange', syncHashStep);
  }, []);

  // Auto-play the pre-produced step-by-step visual sequence when the course enters the viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoStartedRef.current) {
          hasAutoStartedRef.current = true;
          phaseStartTimestampRef.current = Date.now();
          setIsPlayingSequence(true);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Reset to Step 1 of 3 whenever user switches modules
  const handleSelectModule = (stepId: StepId) => {
    setActiveStepId(stepId);
    setActivePhaseIndex(0);
    setPhaseProgressPct(0);
    phaseStartTimestampRef.current = Date.now();
    setIsPlayingSequence(true);
  };

  const handleSelectPhase = (index: 0 | 1 | 2) => {
    setActivePhaseIndex(index);
    setPhaseProgressPct(0);
    phaseStartTimestampRef.current = Date.now();
  };

  const handlePrevPhase = () => {
    const prevIdx = ((activePhaseIndex + 2) % 3) as 0 | 1 | 2;
    handleSelectPhase(prevIdx);
  };

  const handleNextPhase = () => {
    if (activePhaseIndex === 2) {
      markStepCompleted(activeStepId);
    }
    const nextIdx = ((activePhaseIndex + 1) % 3) as 0 | 1 | 2;
    handleSelectPhase(nextIdx);
  };

  const handleNextModule = () => {
    const idx = STEP_ORDER.indexOf(activeStepId);
    const nextModuleId = STEP_ORDER[(idx + 1) % STEP_ORDER.length];
    handleSelectModule(nextModuleId);
  };

  const toggleSequencePlayback = () => {
    if (isPlayingSequence) {
      setIsPlayingSequence(false);
    } else {
      phaseStartTimestampRef.current =
        Date.now() - (phaseProgressPct / 100) * STEP_SLIDE_DURATION_MS;
      setIsPlayingSequence(true);
    }
  };

  // Automatic sequential frame progression loop
  useEffect(() => {
    if (!isPlayingSequence) return;
    phaseStartTimestampRef.current =
      Date.now() - (phaseProgressPct / 100) * STEP_SLIDE_DURATION_MS;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - phaseStartTimestampRef.current;
      if (elapsed >= STEP_SLIDE_DURATION_MS) {
        phaseStartTimestampRef.current = Date.now();
        setPhaseProgressPct(0);
        setActivePhaseIndex((prev) => {
          if (prev === 2) {
            markStepCompleted(activeStepRef.current);
            return 0;
          }
          return (prev + 1) as 0 | 1 | 2;
        });
      } else {
        setPhaseProgressPct(Math.min(100, (elapsed / STEP_SLIDE_DURATION_MS) * 100));
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [isPlayingSequence, markStepCompleted]);

  // Resolve paired catalog product per step respecting skin profile & sensitive-safe rules
  const resolveProductForStep = useCallback(
    (stepId: StepId): Product | undefined => {
      const byId = (id: string) => products.find((p) => p.id === id);

      if (stepId === '01') {
        return byId('prod-3') || products.find((p) => p.category === 'Cleanser');
      }
      if (stepId === '02') {
        if (skinProfile === 'combination' && routineMoment === 'pm') {
          const propolis = byId('prod-5');
          if (propolis) return propolis;
        }
        return byId('prod-1') || products.find((p) => p.category === 'Serum');
      }
      if (stepId === '03') {
        if (skinProfile === 'combination') {
          const centellaGel = byId('prod-6');
          if (centellaGel) return centellaGel;
        }
        return byId('prod-2') || products.find((p) => p.category === 'Cream');
      }
      return byId('prod-4') || products.find((p) => p.category === 'Sunscreen');
    },
    [products, skinProfile, routineMoment]
  );

  const pairedProduct = useMemo(
    () => resolveProductForStep(activeStepId),
    [resolveProductForStep, activeStepId]
  );

  const matchedRoutineProducts = useMemo(() => {
    const stepIds: StepId[] =
      routineMoment === 'am' ? ['01', '02', '03', '04'] : ['01', '02', '03'];
    const seen = new Set<string>();
    const list: Product[] = [];
    for (const sId of stepIds) {
      const p = resolveProductForStep(sId);
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        list.push(p);
      }
    }
    return list;
  }, [resolveProductForStep, routineMoment]);

  const routineTotal = useMemo(
    () => matchedRoutineProducts.reduce((acc, p) => acc + p.price, 0),
    [matchedRoutineProducts]
  );

  const handleAddFullRoutine = () => {
    for (const prod of matchedRoutineProducts) {
      onAddToCart(prod);
    }
  };

  const selectedQuizOptionId = quizSelections[activeStepId];
  const selectedQuizOption = currentModule.quizOptions.find(
    (o) => o.id === selectedQuizOptionId
  );

  const handleSelectQuizOption = (option: MicroQuizOption) => {
    setQuizSelections((prev) => ({ ...prev, [activeStepId]: option.id }));
    if (option.isCorrect) {
      markStepCompleted(activeStepId);
    }
  };

  const nextModuleMeta = useMemo(() => {
    const idx = STEP_ORDER.indexOf(activeStepId);
    return INSTRUCTIONAL_MODULES[(idx + 1) % INSTRUCTIONAL_MODULES.length];
  }, [activeStepId]);

  return (
    <section
      id="guia-aplicacao"
      ref={sectionRef}
      className="border-t border-[#EAE3D5]/10 bg-[#100F0D] py-16 lg:py-24 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 pb-8 mb-10 border-b border-[#EAE3D5]/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-6 h-px bg-[#C9A96E]" aria-hidden="true" />
              <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.2em] text-[#C9A96E]">
                {isPt
                  ? 'CURSO VISUAL DE APLICAÇÃO · 4 MÓDULOS PASSO A PASSO'
                  : 'VISUAL APPLICATION COURSE · 4 STEP-BY-STEP MODULES'}
              </span>
            </div>

            <h2 className="font-['Playfair_Display'] text-[28px] sm:text-[36px] font-medium text-[#F5F1EA] leading-[1.12] tracking-[-0.015em] [text-wrap:balance]">
              {isPt
                ? 'Guia Prático: Como Aplicar a Sua Rotina Glass Skin'
                : 'Practical Masterclass: How to Layer Your Glass Skin Routine'}
            </h2>

            <p className="text-sm sm:text-[15px] text-[#A8A196] mt-2.5 leading-[1.65]">
              {isPt
                ? 'Assista à sequência visual de cada módulo para dominar o gesto, a ordem de viscosidade e a dosagem exata — sem complicações.'
                : 'Watch each module’s step-by-step visual sequence to master the exact gesture, viscosity order, and dosage effortlessly.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-4 shrink-0">
            <div
              className="inline-flex items-center bg-[#161412] border border-[#EAE3D5]/12 p-1 rounded-sm"
              role="group"
              aria-label={isPt ? 'Momento da rotina' : 'Routine time'}
            >
              <button
                type="button"
                onClick={() => setRoutineMoment('am')}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  routineMoment === 'am'
                    ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                    : 'text-[#B8B0A4] hover:text-[#F5F1EA]'
                }`}
              >
                {isPt ? 'Manhã · 4 Passos' : 'Morning · 4 Steps'}
              </button>
              <button
                type="button"
                onClick={() => setRoutineMoment('pm')}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  routineMoment === 'pm'
                    ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                    : 'text-[#B8B0A4] hover:text-[#F5F1EA]'
                }`}
              >
                {isPt ? 'Noite · 3 Passos' : 'Evening · 3 Steps'}
              </button>
            </div>

            <div
              className="inline-flex items-center bg-[#161412] border border-[#EAE3D5]/12 p-1 rounded-sm"
              role="group"
              aria-label={isPt ? 'Perfil de pele' : 'Skin profile'}
            >
              {(
                [
                  { id: 'dry' as const, pt: 'Seca', en: 'Dry' },
                  { id: 'combination' as const, pt: 'Mista / Oleosa', en: 'Combo / Oily' },
                  { id: 'sensitive' as const, pt: 'Sensível', en: 'Sensitive' },
                ]
              ).map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setSkinProfile(profile.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    skinProfile === profile.id
                      ? 'bg-[#221E1A] text-[#F5F1EA] border border-[#C9A96E]/45'
                      : 'text-[#9E968B] hover:text-[#EAE3D5]'
                  }`}
                >
                  {isPt ? profile.pt : profile.en}
                </button>
              ))}
            </div>

            <div className="text-xs font-['JetBrains_Mono'] tabular-nums text-[#B8B0A4] pl-1 whitespace-nowrap shrink-0">
              <span className="text-[#C9A96E] font-semibold">{completedSteps.length}/4</span>{' '}
              <span>{isPt ? 'aulas vistas' : 'lessons watched'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#EAE3D5]/12 mb-10">
          {INSTRUCTIONAL_MODULES.map((mod) => {
            const isActive = mod.id === activeStepId;
            const isDone = completedSteps.includes(mod.id);
            const isSkippedAtNight = routineMoment === 'pm' && mod.id === '04';

            return (
              <button
                key={mod.id}
                id={`passo-${mod.id}`}
                type="button"
                onClick={() => handleSelectModule(mod.id)}
                className={`text-left p-4 sm:p-5 border-r border-b border-[#EAE3D5]/12 transition-colors cursor-pointer flex flex-col justify-between gap-2 scroll-mt-24 ${
                  isActive
                    ? 'bg-[#181512] border-b-[#C9A96E]'
                    : 'bg-[#12100E] hover:bg-[#161412]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`font-['JetBrains_Mono'] tabular-nums text-xs tracking-[0.14em] uppercase whitespace-nowrap ${
                      isActive ? 'text-[#C9A96E] font-semibold' : 'text-[#8E867B]'
                    }`}
                  >
                    {isPt ? mod.shortTabPt : mod.shortTabEn}
                  </span>

                  <span className="font-['JetBrains_Mono'] text-[11px] text-[#9E968B] whitespace-nowrap">
                    {isDone
                      ? isPt
                        ? '✓ Concluído'
                        : '✓ Watched'
                      : isSkippedAtNight
                      ? isPt
                        ? 'Só Manhã'
                        : 'AM Only'
                      : isPt
                      ? '3 Passos'
                      : '3 Steps'}
                  </span>
                </div>

                <span
                  className={`font-['Playfair_Display'] text-[16px] sm:text-[18px] leading-snug line-clamp-1 ${
                    isActive ? 'text-[#F5F1EA]' : 'text-[#C4BCB0]'
                  }`}
                >
                  {isPt ? mod.titlePt : mod.titleEn}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* LEFT ZONE (7 COLS): WATCH-ONLY SEQUENTIAL LESSON PLAYER + 3-STEP FILMSTRIP */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm overflow-hidden">
            <div>
              {/* Stage Header Bar */}
              <div className="px-4 sm:px-6 py-3.5 bg-[#161412] border-b border-[#EAE3D5]/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#D6CFC4]">
                  <span className="text-[#C9A96E]">
                    {isPt ? currentModule.orderLabelPt : currentModule.orderLabelEn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9E968B]">
                    {isPt ? 'DEMONSTRAÇÃO PASSO A PASSO' : 'STEP-BY-STEP DEMONSTRATION'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-['JetBrains_Mono'] tabular-nums text-[11px] uppercase tracking-[0.14em] text-[#EAE3D5]">
                    {isPt
                      ? `Passo ${activePhaseIndex + 1} de 3`
                      : `Step ${activePhaseIndex + 1} of 3`}
                  </span>

                  <button
                    type="button"
                    onClick={toggleSequencePlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1D1A17] hover:bg-[#C9A96E] text-[#EAE3D5] hover:text-[#0C0B0A] border border-[#EAE3D5]/15 hover:border-[#C9A96E] text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {isPlayingSequence ? 'pause' : 'play_arrow'}
                    </span>
                    <span>
                      {isPlayingSequence
                        ? isPt
                          ? 'Pausar'
                          : 'Pause'
                        : isPt
                        ? 'Reproduzir'
                        : 'Play'}
                    </span>
                  </button>
                </div>
              </div>

              {/* 16:10 Pre-Produced Sequential Image Player */}
              <div className="relative aspect-[16/10] w-full bg-[#0E0D0B] overflow-hidden select-none">
                {currentSequenceFrames.map((frameSrc, idx) => {
                  const isCurrentFrame = idx === activePhaseIndex;
                  const phaseInfo = currentModule.phases[idx];
                  return (
                    <img
                      key={`${activeStepId}-frame-${idx}`}
                      src={frameSrc}
                      alt={
                        isPt
                          ? `${currentModule.titlePt} — ${phaseInfo.labelPt}: ${phaseInfo.cuePt}`
                          : `${currentModule.titleEn} — ${phaseInfo.labelEn}: ${phaseInfo.cueEn}`
                      }
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = resolveLpFallbackImage(pairedProduct?.category);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out ${
                        isCurrentFrame
                          ? isPlayingSequence
                            ? 'opacity-100 scale-[1.03] z-10'
                            : 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-100 pointer-events-none z-0'
                      }`}
                    />
                  );
                })}

                {/* Top 3-Segment Story Progress Bar (SVG, Zero Inline Styles) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/65 to-transparent px-4 sm:px-6 pt-3.5 pb-6">
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((segIdx) => {
                      const fillWidth =
                        segIdx < activePhaseIndex
                          ? 100
                          : segIdx === activePhaseIndex
                          ? phaseProgressPct
                          : 0;
                      return (
                        <svg
                          key={segIdx}
                          viewBox="0 0 100 2"
                          preserveAspectRatio="none"
                          className="w-full h-1 bg-[#F5F1EA]/25 rounded-sm overflow-hidden block"
                          aria-hidden="true"
                        >
                          <rect
                            x="0"
                            y="0"
                            width={fillWidth}
                            height="2"
                            fill="#C9A96E"
                          />
                        </svg>
                      );
                    })}
                  </div>
                </div>

                {/* Left / Right Step Controls */}
                <button
                  type="button"
                  onClick={handlePrevPhase}
                  aria-label={isPt ? 'Passo anterior' : 'Previous step'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-sm bg-black/55 hover:bg-[#C9A96E] text-[#F5F1EA] hover:text-[#0C0B0A] border border-[#EAE3D5]/20 hover:border-[#C9A96E] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextPhase}
                  aria-label={isPt ? 'Próximo passo' : 'Next step'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-sm bg-black/55 hover:bg-[#C9A96E] text-[#F5F1EA] hover:text-[#0C0B0A] border border-[#EAE3D5]/20 hover:border-[#C9A96E] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>

                {/* Bottom Synchronized Step Caption Overlay */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/92 via-black/65 to-transparent px-5 sm:px-7 pt-16 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#C9A96E] mb-1.5">
                    <span>{isPt ? activePhase.labelPt : activePhase.labelEn}</span>
                    <span className="tabular-nums text-[#EAE3D5]">
                      {isPt
                        ? `Tempo no rosto: ${activePhaseRealSec}s`
                        : `On-skin time: ${activePhaseRealSec}s`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F5F1EA] leading-relaxed max-w-[62ch]">
                    {isPt ? activePhase.cuePt : activePhase.cueEn}
                  </p>
                </div>
              </div>
            </div>

            {/* 3-Step Visual Storyboard Filmstrip + Module Progression Footer */}
            <div className="p-4 sm:p-6 bg-[#151310] border-t border-[#EAE3D5]/10 space-y-4">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                {currentModule.phases.map((ph, idx) => {
                  const typedIdx = idx as 0 | 1 | 2;
                  const isPhaseActive = activePhaseIndex === typedIdx;
                  const thumbSrc = currentSequenceFrames[typedIdx];
                  const stepDuration = ph.endSec - ph.startSec;

                  return (
                    <button
                      key={ph.startSec}
                      type="button"
                      onClick={() => handleSelectPhase(typedIdx)}
                      className={`group text-left rounded-sm border overflow-hidden transition-colors cursor-pointer flex flex-col ${
                        isPhaseActive
                          ? 'bg-[#1D1915] border-[#C9A96E]'
                          : 'bg-[#11100E] border-[#EAE3D5]/12 hover:border-[#EAE3D5]/30'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full bg-[#0C0B0A] overflow-hidden">
                        <img
                          src={thumbSrc}
                          alt={isPt ? ph.shortTitlePt : ph.shortTitleEn}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const fallback = resolveLpFallbackImage(pairedProduct?.category);
                            if (e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className={`w-full h-full object-cover transition-opacity duration-300 ${
                            isPhaseActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-95'
                          }`}
                        />
                        <span
                          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-['JetBrains_Mono'] tabular-nums rounded-sm ${
                            isPhaseActive
                              ? 'bg-[#C9A96E] text-[#0C0B0A] font-semibold'
                              : 'bg-black/75 text-[#EAE3D5]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </div>

                      <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                        <span
                          className={`text-[11px] sm:text-xs font-medium leading-snug line-clamp-1 ${
                            isPhaseActive ? 'text-[#F5F1EA]' : 'text-[#B8B0A4]'
                          }`}
                        >
                          {isPt ? ph.shortTitlePt : ph.shortTitleEn}
                        </span>
                        <span className="text-[10px] font-['JetBrains_Mono'] tabular-nums text-[#8E867B]">
                          {isPt ? `~${stepDuration}s na pele` : `~${stepDuration}s on skin`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleSequencePlayback}
                    className="px-4 py-2.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.06em] rounded-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {isPlayingSequence ? 'pause' : 'play_arrow'}
                    </span>
                    <span>
                      {isPlayingSequence
                        ? isPt
                          ? 'Pausar Demonstração'
                          : 'Pause Sequence'
                        : isPt
                        ? 'Assistir Passo a Passo'
                        : 'Watch Step by Step'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPhase}
                    className="px-3 py-2.5 bg-[#1D1A17] hover:bg-[#26221E] text-[#D6CFC4] border border-[#EAE3D5]/12 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPt ? 'Próximo Passo ›' : 'Next Step ›'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleNextModule}
                  className="text-xs font-medium text-[#C9A96E] hover:text-[#F5F1EA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {isPt
                      ? `Seguinte: ${nextModuleMeta.shortTabPt}`
                      : `Next: ${nextModuleMeta.shortTabEn}`}
                  </span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT ZONE (5 COLS): INSTRUCTIONAL DECK + MICRO-CHECK + DIRECT PRODUCT PAIRING */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm p-5 sm:p-7 space-y-5">
              <div>
                <span className="block text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.16em] text-[#C9A96E] mb-1.5">
                  {isPt ? currentModule.viscosityPt : currentModule.viscosityEn}
                </span>
                <h3 className="font-['Playfair_Display'] text-[23px] sm:text-[26px] font-medium text-[#F5F1EA] leading-tight">
                  {isPt ? currentModule.titlePt : currentModule.titleEn}
                </h3>
                <p className="text-[13px] text-[#B8B0A4] leading-[1.65] mt-2">
                  {isPt ? currentModule.objectivePt : currentModule.objectiveEn}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3.5 border-y border-[#EAE3D5]/10">
                <div>
                  <span className="block text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#8E867B] mb-1">
                    {isPt ? 'Dosagem' : 'Dosage'}
                  </span>
                  <span className="text-xs font-medium text-[#F5F1EA] tabular-nums">
                    {isPt ? currentModule.dosagePt : currentModule.dosageEn}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#8E867B] mb-1">
                    {isPt ? 'Pele' : 'Skin State'}
                  </span>
                  <span className="text-xs font-medium text-[#F5F1EA]">
                    {isPt ? currentModule.skinStatePt : currentModule.skinStateEn}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.12em] text-[#8E867B] mb-1">
                    {isPt ? 'Pausa' : 'Wait Time'}
                  </span>
                  <span className="text-xs font-medium text-[#F5F1EA] tabular-nums">
                    {isPt ? currentModule.pauseTimePt : currentModule.pauseTimeEn}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-sm bg-[#171512] border border-[#EAE3D5]/10 space-y-2 text-xs leading-relaxed">
                <p className="text-[#EAE3D5]">
                  <strong className="font-['JetBrains_Mono'] uppercase tracking-[0.1em] text-[11px] text-[#C9A96E] mr-2">
                    {routineMoment === 'am'
                      ? isPt
                        ? 'Manhã:'
                        : 'Morning:'
                      : isPt
                      ? 'Noite:'
                      : 'Evening:'}
                  </strong>
                  {routineMoment === 'am'
                    ? isPt
                      ? currentModule.amNotePt
                      : currentModule.amNoteEn
                    : isPt
                    ? currentModule.pmNotePt
                    : currentModule.pmNoteEn}
                </p>
                <p className="text-[#A8A196] pt-1.5 border-t border-[#EAE3D5]/8">
                  {isPt
                    ? currentModule.profileNotes[skinProfile].pt
                    : currentModule.profileNotes[skinProfile].en}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-sm bg-[#161312] border border-[#EAE3D5]/10">
                  <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C48F7B] mb-1">
                    {isPt ? '✕ Erro Comum' : '✕ Common Mistake'}
                  </span>
                  <p className="text-[#A8A196] leading-relaxed">
                    {isPt ? currentModule.mistakePt : currentModule.mistakeEn}
                  </p>
                </div>
                <div className="p-3.5 rounded-sm bg-[#151613] border border-[#EAE3D5]/10">
                  <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#C9A96E] mb-1">
                    {isPt ? '✓ Gesto Correto' : '✓ Proper Gesture'}
                  </span>
                  <p className="text-[#D6CFC4] leading-relaxed">
                    {isPt ? currentModule.correctionPt : currentModule.correctionEn}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE3D5]/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#9E968B]">
                    {isPt ? 'Verificação Rápida' : 'Quick Check'}
                  </span>
                  {completedSteps.includes(activeStepId) && (
                    <span className="text-[11px] font-['JetBrains_Mono'] text-[#C9A96E]">
                      {isPt ? '✓ Aula concluída' : '✓ Lesson completed'}
                    </span>
                  )}
                </div>

                <p className="text-xs font-medium text-[#EAE3D5]">
                  {isPt ? currentModule.quizQuestionPt : currentModule.quizQuestionEn}
                </p>

                <div className="space-y-2">
                  {currentModule.quizOptions.map((opt) => {
                    const isSelected = selectedQuizOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectQuizOption(opt)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-sm border text-xs leading-snug transition-colors cursor-pointer ${
                          isSelected
                            ? opt.isCorrect
                              ? 'bg-[#C9A96E]/15 border-[#C9A96E] text-[#F5F1EA]'
                              : 'bg-[#261A17] border-[#C48F7B]/60 text-[#EAE3D5]'
                            : 'bg-[#171512] border-[#EAE3D5]/10 text-[#B8B0A4] hover:border-[#EAE3D5]/30 hover:text-[#F5F1EA]'
                        }`}
                      >
                        {isPt ? opt.textPt : opt.textEn}
                      </button>
                    );
                  })}
                </div>

                {selectedQuizOption && (
                  <p className="text-[11px] text-[#C9A96E] leading-relaxed pt-0.5">
                    {isPt ? selectedQuizOption.feedbackPt : selectedQuizOption.feedbackEn}
                  </p>
                )}
              </div>
            </div>

            {pairedProduct && (
              <div className="bg-[#151310] border border-[#EAE3D5]/14 rounded-sm p-4 sm:p-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onInspectProduct(pairedProduct)}
                  className="w-16 h-20 sm:w-20 sm:h-24 rounded-sm overflow-hidden bg-[#1B1815] border border-[#EAE3D5]/10 shrink-0 cursor-pointer"
                >
                  <img
                    src={resolveLpProductImage(pairedProduct)}
                    alt={`${pairedProduct.brand} — ${pairedProduct.name}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const fallback = resolveLpFallbackImage(pairedProduct.category);
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-['JetBrains_Mono'] uppercase tracking-[0.14em] text-[#9E968B] truncate">
                    <span>{pairedProduct.brand}</span>
                    <span className="mx-1.5">·</span>
                    <span>{pairedProduct.volume}</span>
                    {isCpnpVerified(pairedProduct) && (
                      <>
                        <span className="mx-1.5">·</span>
                        <span className="text-[#C9A96E]">CPNP</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectProduct(pairedProduct)}
                    className="font-['Playfair_Display'] text-[18px] text-[#F5F1EA] hover:text-[#C9A96E] transition-colors truncate block text-left w-full cursor-pointer"
                  >
                    {pairedProduct.name}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
                    <span className="font-['JetBrains_Mono'] tabular-nums text-sm font-medium text-[#F5F1EA]">
                      {formatPrice(pairedProduct.price)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectProduct(pairedProduct)}
                        className="px-2.5 py-1.5 text-[11px] text-[#B8B0A4] hover:text-[#F5F1EA] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                      >
                        {isPt ? 'Ver INCI' : 'View INCI'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToCart(pairedProduct)}
                        className="px-3.5 py-2 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-[11px] font-semibold uppercase tracking-[0.06em] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isPt ? 'Adicionar' : 'Add to Bag'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 p-6 sm:p-8 bg-[#13110F] border border-[#EAE3D5]/12 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-['JetBrains_Mono'] uppercase tracking-[0.18em] text-[#C9A96E]">
              {routineMoment === 'am'
                ? isPt
                  ? 'ROTINA COMPLETA DE 4 PASSOS · ADAPTADA AO SEU PERFIL'
                  : 'COMPLETE 4-STEP ROUTINE · MATCHED TO YOUR PROFILE'
                : isPt
                ? 'ROTINA NOTURNA DE 3 PASSOS · ADAPTADA AO SEU PERFIL'
                : 'COMPLETE 3-STEP EVENING ROUTINE · MATCHED TO YOUR PROFILE'}
            </span>
            <p className="font-['Playfair_Display'] text-[20px] sm:text-[22px] text-[#F5F1EA]">
              {matchedRoutineProducts.map((p) => p.name).join('  +  ')}
            </p>
            <p className="text-xs text-[#9E968B]">
              {isPt
                ? 'Fórmulas distintas sem duplicação de passos · Faça um teste de tolerância no antebraço 24 h antes de usar um produto novo.'
                : 'Distinct non-duplicate steps · Perform a 24h forearm patch test before introducing a new cosmetic product.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenSkinAnalysis}
              className="px-4 py-3 text-xs font-medium text-[#D6CFC4] hover:text-[#C9A96E] border border-[#EAE3D5]/15 hover:border-[#C9A96E]/50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPt ? 'Personalizar com Análise IA' : 'Tailor with AI Skin Analysis'}
            </button>

            <button
              type="button"
              onClick={handleAddFullRoutine}
              className="px-6 py-3.5 bg-[#C9A96E] hover:bg-[#D8BA82] text-[#0C0B0A] text-xs font-semibold uppercase tracking-[0.08em] rounded-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">shopping_bag</span>
              <span className="tabular-nums">
                {isPt
                  ? `Adicionar Rotina (${matchedRoutineProducts.length} Cuidados) · ${formatPrice(routineTotal)}`
                  : `Add Full Routine (${matchedRoutineProducts.length} Items) · ${formatPrice(routineTotal)}`}
              </span>
            </button>
          </div>
        </div>

        <p className="mt-5 text-[11px] text-[#8E867B] leading-relaxed">
          {isPt ? COSMETIC_LEGAL_DISCLAIMER_PT : COSMETIC_LEGAL_DISCLAIMER_EN}
        </p>
      </div>
    </section>
  );
};
