import {
  SEO_PILLAR_GUIDES,
  SEO_EDITORIAL_GOVERNANCE,
  getSeoPillarGuideBySlug,
  type SeoPillarGuide,
} from './seoPillarGuides';

export {
  SEO_PILLAR_GUIDES,
  SEO_EDITORIAL_GOVERNANCE,
  getSeoPillarGuideBySlug,
  type SeoPillarGuide,
};

export interface SeoProductFaqItem {
  questionPt: string;
  answerPt: string;
  questionEn: string;
  answerEn: string;
}

export interface SeoProductReviewItem {
  author: string;
  cityPt: string;
  datePublished: string;
  ratingValue: number;
  bodyPt: string;
  bodyEn: string;
}

export interface SeoProductEntry {
  id: string;
  slug: string;
  sku: string;
  mpn: string;
  name: string;
  brand: string;
  category: 'Serum' | 'Cream' | 'Cleanser' | 'Sunscreen';
  categoryLabelPt: string;
  categoryLabelEn: string;
  priceEur: number;
  volume: string;
  paoMonths: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  cpnpNumber?: string;
  responsiblePersonEU?: string;
  sensitiveSafe: boolean;
  seoTitlePt: string;
  seoDescriptionPt: string;
  seoHeadlinePt: string;
  seoHeadlineEn: string;
  seoKeywordsPt: string[];
  imageAltPt: string;
  imageAltEn: string;
  shortBenefitPt: string;
  shortBenefitEn: string;
  seoLongDescriptionPt: string[];
  seoLongDescriptionEn: string[];
  seoHighlightsPt: string[];
  seoHighlightsEn: string[];
  targetSkinTypesPt: string[];
  targetSkinTypesEn: string[];
  keyActivesPt: string[];
  keyActivesEn: string[];
  inciList: string;
  usagePt: string;
  usageEn: string;
  precautionsPt: string;
  precautionsEn: string;
  faqs: SeoProductFaqItem[];
  reviews: SeoProductReviewItem[];
  relatedProductIds: string[];
  relatedRoutineSlugs: string[];
  relatedIngredientSlugs: string[];
  studioAssetFilename: string;
}

export interface SeoRoutineGuide {
  slug: string;
  titlePt: string;
  titleEn: string;
  seoTitlePt: string;
  seoDescriptionPt: string;
  skinProfilePt: string;
  skinProfileEn: string;
  climateNotePt: string;
  climateNoteEn: string;
  summaryPt: string;
  summaryEn: string;
  morningSteps: {
    stepLabelPt: string;
    stepLabelEn: string;
    productId: string;
    rationalePt: string;
    rationaleEn: string;
  }[];
  eveningSteps: {
    stepLabelPt: string;
    stepLabelEn: string;
    productId: string;
    rationalePt: string;
    rationaleEn: string;
  }[];
  productIds: string[];
}

export interface SeoIngredientGuide {
  slug: string;
  namePt: string;
  nameEn: string;
  inciName: string;
  originCategoryPt: string;
  originCategoryEn: string;
  seoTitlePt: string;
  seoDescriptionPt: string;
  whatItDoesPt: string;
  whatItDoesEn: string;
  idealSkinProfilesPt: string;
  idealSkinProfilesEn: string;
  pairsWellWithPt: string;
  pairsWellWithEn: string;
  cautionNotePt: string;
  cautionNoteEn: string;
  productIds: string[];
}

export interface SeoFaqItem {
  id: string;
  questionPt: string;
  answerPt: string;
  questionEn: string;
  answerEn: string;
}

export const SEO_COMPANY_IDENTITY = {
  brandName: 'Seoul Glow',
  siteName: 'Seoul Glow — Cosmética Coreana Autêntica Portugal & UE',
  legalName: 'Seoul Glow Unipessoal Lda.',
  nif: '517 842 910',
  vatId: 'PT517842910',
  streetAddress: 'Avenida da Liberdade, n.º 110, 2.º Piso',
  postalCode: '1250-146',
  locality: 'Lisboa',
  countryCode: 'PT',
  supportEmail: 'apoio@exemplo.com',
  freeShippingThresholdEur: 75,
  standardShippingEur: 4.9,
  returnWindowDays: 14,
  heroAssetFilename: 'seoul_hero_campaign_1792789956605.jpg',
} as const;

export const SEO_PRODUCTS: SeoProductEntry[] = [
  {
    id: 'prod-1',
    slug: 'luminous-essence-galactomyces-niacinamida',
    sku: 'SG-ESS-001',
    mpn: 'KR-SG-GAL-001',
    name: 'Luminous Essence',
    brand: 'SEOUL GLOW',
    category: 'Serum',
    categoryLabelPt: 'Essência & Sérum Hidratante',
    categoryLabelEn: 'Hydrating Essence & Serum',
    priceEur: 48.0,
    volume: '50ml',
    paoMonths: '12M',
    rating: 4.9,
    reviewCount: 342,
    inStock: true,
    cpnpNumber: 'CPNP-4180926',
    responsiblePersonEU: 'Cosmax Europe B.V., Amesterdão, Países Baixos',
    sensitiveSafe: true,
    seoTitlePt: 'Luminous Essence Galactomyces 84% Coreana | Seoul Glow',
    seoDescriptionPt:
      'Essência de cosmética coreana autêntica com Galactomyces 84%, Niacinamida 4% e Ácido Hialurónico para pele luminosa Glass Skin. Envio 2–5 dias Portugal.',
    seoHeadlinePt: 'Essência Fermentada de Cosmética Coreana Autêntica com Galactomyces 84% & Niacinamida 4%',
    seoHeadlineEn: 'Authentic Korean Fermented Essence with Galactomyces 84% & Niacinamide 4%',
    seoKeywordsPt: [
      'essência coreana galactomyces',
      'cosmética coreana autêntica',
      'essência hidratante glass skin',
      'niacinamida 4% luminosidade',
      'melhor essência facial coreana Portugal',
      'skincare coreana pele desidratada',
    ],
    imageAltPt:
      'Frasco em vidro fosco do Luminous Essence da Seoul Glow com Galactomyces 84% e Niacinamida 4% sobre pedra travertino — cosmética coreana autêntica',
    imageAltEn:
      'Frosted glass dropper bottle of Seoul Glow Luminous Essence with Galactomyces 84% and Niacinamide 4% on raw travertine stone',
    shortBenefitPt: 'Hidratação multicamada e luminosidade uniforme Glass Skin com toque aquoso.',
    shortBenefitEn: 'Multi-layer aqueous hydration and even-toned Glass Skin luminosity.',
    seoLongDescriptionPt: [
      'Formulada em Seul segundo os rigorosos padrões da cosmética coreana autêntica, a Luminous Essence substitui tónicos adstringentes por uma matriz aquosa rica em filtrado de fermento de Galactomyces (84%), Niacinamida equilibrada (4%), Ácido Poliglutâmico e Hialuronato de Sódio.',
      'Graças à biotecnologia de fermentação coreana, as moléculas hidratantes apresentam elevada afinidade superficial com a pele ainda húmida, ajudando a devolver suavidade, conforto imediato e o característico acabamento translúcido Glass Skin sem qualquer película oleosa ou pegajosa.',
      'Ideal para integrar de manhã e à noite antes do sérum PDRN ou do creme de ceramidas, adapta-se perfeitamente ao clima atlântico e mediterrânico de Portugal em pele seca, mista, normal ou com tendência a sensibilidade.',
    ],
    seoLongDescriptionEn: [
      'Crafted in Seoul to exemplify authentic Korean skincare, Luminous Essence replaces harsh astringent toners with an aqueous matrix of 84% Galactomyces Ferment Filtrate, 4% Niacinamide, Polyglutamic Acid, and Sodium Hyaluronate.',
      'Controlled fermentation refines active molecular weight for effortless surface absorption on damp skin, supporting supple comfort and translucent Glass Skin radiance without heaviness.',
      'Designed for morning and evening layering ahead of your peptide serum or barrier cream across dry, combination, normal, and sensitive-leaning complexions.',
    ],
    seoHighlightsPt: [
      '84% Galactomyces Ferment Filtrate para hidratação aquosa de rápida absorção',
      '4% Niacinamida para ajudar a uniformizar o aspeto do tom e a luminosidade natural',
      'Sinergia humectante de Ácido Poliglutâmico, Hialuronato de Sódio e Pantenol',
      'Notificação europeia CPNP-4180926 verificada e fórmula adequada a pele sensível',
    ],
    seoHighlightsEn: [
      '84% Galactomyces Ferment Filtrate for rapid weightless surface hydration',
      '4% Niacinamide to visibly brighten and even out apparent skin tone',
      'Humectant synergy of Polyglutamic Acid, Sodium Hyaluronate, and Panthenol',
      'Verified EU CPNP-4180926 registration and sensitive-safe formulation',
    ],
    targetSkinTypesPt: ['Todos os Tipos de Pele', 'Pele Desidratada', 'Pele Baça', 'Pele Sensível'],
    targetSkinTypesEn: ['All Skin Types', 'Dehydrated Skin', 'Dull Complexions', 'Sensitive Skin'],
    keyActivesPt: [
      'Galactomyces Ferment Filtrate (84%)',
      'Niacinamida (4%)',
      'Ácido Poliglutâmico',
      'Pantenol (Pró-Vitamina B5)',
    ],
    keyActivesEn: [
      'Galactomyces Ferment Filtrate (84%)',
      'Niacinamide (4%)',
      'Polyglutamic Acid',
      'Panthenol (Pro-Vitamin B5)',
    ],
    inciList:
      'Galactomyces Ferment Filtrate, Aqua, Butylene Glycol, Niacinamide, Panthenol, Sodium Hyaluronate, Polyglutamic Acid, Glycerin, 1,2-Hexanediol, Ethylhexylglycerin.',
    usagePt:
      'Nos primeiros 10 segundos após a limpeza, dispensar 2 a 3 gotas nas palmas das mãos e pressionar suavemente sobre o rosto e pescoço ainda ligeiramente húmidos, de manhã e à noite.',
    usageEn:
      'Within 10 seconds after cleansing, dispense 2–3 drops into your palms and press gently onto slightly damp face and neck, morning and evening.',
    precautionsPt:
      'Apenas para uso externo. Evitar o contacto direto com os olhos. Efetuar um teste de tolerância no antebraço 24 h antes da primeira utilização. Suspender o uso em caso de irritação.',
    precautionsEn:
      'For external use only. Avoid direct eye contact. Patch test on forearm 24h prior to first use. Discontinue if irritation occurs.',
    faqs: [
      {
        questionPt: 'Qual a diferença entre esta essência coreana de Galactomyces e um tónico comum?',
        answerPt:
          'Enquanto um tónico convencional foca apenas na limpeza residual, esta essência de cosmética coreana autêntica concentra 84% de fermento Galactomyces, 4% de Niacinamida e humectantes multicamada para preparar a pele húmida e potenciar a luminosidade aparente.',
        questionEn: 'How does this Korean Galactomyces essence differ from a standard toner?',
        answerEn:
          'Unlike basic astringent toners, this authentic Korean essence delivers 84% fermented Galactomyces, 4% Niacinamide, and multi-depth humectants to plump damp skin with luminosity.',
      },
      {
        questionPt: 'Posso combinar a Luminous Essence com o PDRN Peptide Glass Serum na mesma rotina?',
        answerPt:
          'Sim. Aplique primeiro a Luminous Essence de textura mais aquosa sobre a pele húmida e, de seguida, 2 gotas do PDRN Peptide Glass Serum para sobrepor hidratação luminosa e elasticidade aparente.',
        questionEn: 'Can I layer Luminous Essence beneath the PDRN Peptide Glass Serum?',
        answerEn:
          'Yes. Press the watery Luminous Essence onto damp skin first, then follow with 2 drops of PDRN Peptide Glass Serum for layered hydration and apparent elasticity.',
      },
      {
        questionPt: 'A concentração de 4% de Niacinamida é adequada para uso diário em pele sensível?',
        answerPt:
          'Sim. A escola de formulação sul-coreana privilegia concentrações entre 2% e 4% de Niacinamida combinadas com Pantenol, oferecendo excelente tolerância cosmética diária de manhã e à noite.',
        questionEn: 'Is 4% Niacinamide gentle enough for daily sensitive skin routines?',
        answerEn:
          'Yes. Korean cosmetic science favors balanced 2%–4% Niacinamide buffered with Panthenol for comfortable daily AM and PM wear.',
      },
    ],
    reviews: [
      {
        author: 'Inês M.',
        cityPt: 'Lisboa',
        datePublished: '2026-02-14',
        ratingValue: 5,
        bodyPt:
          'Textura aquosa levíssima que absorve em segundos sem colar. Ao fim de duas semanas a pele ganhou um viço natural de cosmética coreana autêntica mesmo com o vento seco de Lisboa.',
        bodyEn:
          'Featherlight watery texture that absorbs in seconds with zero tackiness, leaving a healthy translucent glow.',
      },
      {
        author: 'Sofia R.',
        cityPt: 'Porto',
        datePublished: '2026-03-03',
        ratingValue: 5,
        bodyPt:
          'Uso todas as manhãs antes do protetor solar FPS 50+ e à noite antes do sérum PDRN. Não irrita a minha pele sensível e deixou a superfície muito mais macia.',
        bodyEn:
          'I layer it every morning under SPF 50+ and at night before the PDRN serum. Super gentle and hydrating.',
      },
    ],
    relatedProductIds: ['prod-7', 'prod-2', 'prod-4'],
    relatedRoutineSlugs: ['efeito-glass-skin-luminosidade', 'pele-mista-desidratada'],
    relatedIngredientSlugs: ['galactomyces', 'niacinamida'],
    studioAssetFilename: 'luminous_essence_bottle_1792789956180.jpg',
  },
  {
    id: 'prod-7',
    slug: 'pdrn-peptide-glass-serum-coreano',
    sku: 'SG-PDRN-007',
    mpn: 'KR-SG-PDRN-007',
    name: 'PDRN Peptide Glass Serum',
    brand: 'SEOUL GLOW',
    category: 'Serum',
    categoryLabelPt: 'Sérum Coreano PDRN & Tripeptídeos',
    categoryLabelEn: 'Korean PDRN & Tripeptide Glass Serum',
    priceEur: 56.0,
    volume: '30ml',
    paoMonths: '12M',
    rating: 4.9,
    reviewCount: 286,
    inStock: true,
    cpnpNumber: 'CPNP-4291804',
    responsiblePersonEU: 'Cosmax Europe B.V., Amesterdão, Países Baixos',
    sensitiveSafe: true,
    seoTitlePt: 'PDRN Peptide Glass Serum: Melhor Sérum PDRN | Seoul Glow',
    seoDescriptionPt:
      'Procura o melhor sérum PDRN de cosmética coreana autêntica? Sodium DNA 1%, Tripeptídeos e Niacinamida para efeito Glass Skin. Entrega 2–5 dias Portugal.',
    seoHeadlinePt: 'Sérum Biotecnológico de Cosmética Coreana Autêntica com Sodium DNA (PDRN) 1% & Peptídeos',
    seoHeadlineEn: 'Authentic Korean Biotech Glass Serum with Purified Sodium DNA (PDRN) 1% & Peptides',
    seoKeywordsPt: [
      'melhor sérum PDRN',
      'sérum PDRN coreano',
      'cosmética coreana autêntica',
      'Sodium DNA skincare Portugal',
      'sérum peptídeos glass skin',
      'comprar sérum PDRN em Portugal',
      'elasticidade aparente skincare coreana',
    ],
    imageAltPt:
      'Frasco âmbar rosado do PDRN Peptide Glass Serum da Seoul Glow com Sodium DNA 1% sobre pedra travertino — melhor sérum PDRN de cosmética coreana autêntica',
    imageAltEn:
      'Rose-amber glass dropper bottle of Seoul Glow PDRN Peptide Glass Serum with 1% Sodium DNA on travertine pedestal',
    shortBenefitPt: 'Elasticidade aparente, preenchimento de hidratação e viço acetinado com PDRN 1%.',
    shortBenefitEn: 'Apparent elasticity, cushioned moisture plumpness, and satin Glass Skin radiance.',
    seoLongDescriptionPt: [
      'Para quem pesquisa o melhor sérum PDRN dentro da cosmética coreana autêntica, o PDRN Peptide Glass Serum reúne num único cuidado de textura sedosa 1% de Sodium DNA (PDRN purificado de grau cosmético), Copper Tripeptide-1, Acetyl Hexapeptide-8, 4% de Niacinamida e Madecassoside.',
      'Inspirado nos rituais estéticos não invasivos de Seul para uso diário em casa, este sérum de rápida absorção ajuda a melhorar visivelmente a sensação de elasticidade aparente, preencher linhas finas de desidratação com conforto aquoso e devolver luminosidade acetinada às peles cansadas ou baças.',
      'Registado na União Europeia sob a notificação CPNP-4291804 e formulado sem fragrâncias sintéticas nem óleos essenciais, integra-se com total suavidade em rotinas matinais sob o FPS 50+ ou como passo nobre da rotina noturna.',
    ],
    seoLongDescriptionEn: [
      'Created for enthusiasts seeking the finest Korean PDRN serum in authentic K-Beauty, PDRN Peptide Glass Serum unites 1% cosmetic-grade purified Sodium DNA (PDRN) with Copper Tripeptide-1, Acetyl Hexapeptide-8, 4% Niacinamide, and Madecassoside.',
      'Inspired by Seoul prestige skincare rituals for effortless daily home care, its silky micro-emulsion cushions dry fine lines with moisture, enhances apparent skin bounce, and imparts a refined Glass Skin sheen.',
      'Fully registered under EU CPNP-4291804 and formulated free of synthetic fragrance or essential oils, it layers seamlessly beneath morning SPF 50+ or evening ceramide creams.',
    ],
    seoHighlightsPt: [
      '1% Sodium DNA (PDRN cosmético purificado) para hidratação densa e elasticidade aparente',
      'Complexo duplo de Copper Tripeptide-1 e Acetyl Hexapeptide-8 para toque firme e macio',
      '4% Niacinamida + Pantenol + Madecassoside para conforto da barreira e tom uniforme',
      'Fórmula de cosmética coreana autêntica notificada na UE (CPNP-4291804) sem perfume',
    ],
    seoHighlightsEn: [
      '1% cosmetic-grade Sodium DNA (PDRN) for cushioned hydration and apparent bounce',
      'Dual peptide complex (Copper Tripeptide-1 & Acetyl Hexapeptide-8) for smooth suppleness',
      '4% Niacinamide + Panthenol + Madecassoside for barrier comfort and radiant tone',
      'Fragrance-free authentic Korean formula with verified EU CPNP-4291804 notification',
    ],
    targetSkinTypesPt: [
      'Pele Desidratada ou sem Viço',
      'Perda de Elasticidade Aparente',
      'Pele Sensível',
      'Todos os Tipos de Pele',
    ],
    targetSkinTypesEn: [
      'Dehydrated or Dull Skin',
      'Loss of Apparent Bounce',
      'Sensitive Skin',
      'All Skin Types',
    ],
    keyActivesPt: [
      'Sodium DNA / PDRN (1%)',
      'Niacinamida (4%)',
      'Copper Tripeptide-1 & Acetyl Hexapeptide-8',
      'Pantenol & Madecassoside',
    ],
    keyActivesEn: [
      'Sodium DNA / PDRN (1%)',
      'Niacinamide (4%)',
      'Copper Tripeptide-1 & Acetyl Hexapeptide-8',
      'Panthenol & Madecassoside',
    ],
    inciList:
      'Aqua, Glycerin, Butylene Glycol, Niacinamide, Sodium DNA, Panthenol, Sodium Hyaluronate, Copper Tripeptide-1, Acetyl Hexapeptide-8, Madecassoside, Adenosine, 1,2-Hexanediol, Ethylhexylglycerin.',
    usagePt:
      'Aplicar 2 a 3 gotas sobre o rosto e pescoço limpos (idealmente após a Luminous Essence), de manhã e à noite. Pressionar suavemente com as pontas dos dedos até absorver e selar com hidratante ou FPS 50+.',
    usageEn:
      'Apply 2–3 drops across clean face and neck (ideally after Luminous Essence), morning and night. Pat gently until absorbed and seal with moisturizer or SPF 50+.',
    precautionsPt:
      'Apenas para uso externo. Produto de finalidade estritamente cosmética tópica (não injetável). Evitar contacto com os olhos. Efetuar teste de tolerância no antebraço 24 h antes da primeira utilização.',
    precautionsEn:
      'For external topical cosmetic use only. Avoid eye contact. Perform a 24h forearm patch test before first application.',
    faqs: [
      {
        questionPt: 'Porque é o PDRN Peptide Glass Serum uma referência para quem procura o melhor sérum PDRN?',
        answerPt:
          'Porque combina uma concentração verificada de 1% de Sodium DNA (PDRN cosmético purificado) com dois peptídeos biomiméticos, 4% de Niacinamida e Pantenol numa base sem fragrância, com registo CPNP europeu ativo (CPNP-4291804) e expedição rápida em Portugal.',
        questionEn: 'What makes PDRN Peptide Glass Serum stand out among Korean PDRN serums?',
        answerEn:
          'It pairs a verified 1% concentration of purified cosmetic Sodium DNA with dual peptides, 4% Niacinamide, and Panthenol in a fragrance-free EU CPNP-notified base.',
      },
      {
        questionPt: 'Para que serve o PDRN (Sodium DNA) na cosmética coreana autêntica?',
        answerPt:
          'Em cuidados cosméticos tópicos, o Sodium DNA atua como um biopolímero humectante e condicionador cutâneo de excelência, ajudando a reter água à superfície, suavizar a textura e conferir sensação de pele preenchida, elástica e luminosa.',
        questionEn: 'What does cosmetic PDRN (Sodium DNA) do in topical K-Beauty?',
        answerEn:
          'In topical cosmetics, Sodium DNA acts as a high-affinity conditioning humectant that supports surface moisture retention, supple bounce, and smooth radiance.',
      },
      {
        questionPt: 'Em que passo da rotina devo aplicar o sérum PDRN?',
        answerPt:
          'Aplique após a limpeza e a essência aquosa (como a Luminous Essence) e antes do seu creme hidratante (Barrier Comfort Cream à noite) ou do protetor solar Sheer Defense FPS 50+ de manhã.',
        questionEn: 'Where does the PDRN serum fit in my daily routine?',
        answerEn:
          'Apply after cleansing and watery essence, and before your barrier cream at night or Sheer Defense SPF 50+ in the morning.',
      },
    ],
    reviews: [
      {
        author: 'Mariana V.',
        cityPt: 'Cascais',
        datePublished: '2026-03-11',
        ratingValue: 5,
        bodyPt:
          'Andava há meses à procura do melhor sérum PDRN em Portugal sem taxas de alfândega. A textura sedosa deixa a pele imediatamente preenchida de água e com acabamento Glass Skin impecável.',
        bodyEn:
          'Silky weightless texture that leaves skin immediately cushioned with hydration and a refined Glass Skin finish.',
      },
      {
        author: 'Beatriz L.',
        cityPt: 'Coimbra',
        datePublished: '2026-03-28',
        ratingValue: 5,
        bodyPt:
          'Uso em conjunto com o Barrier Comfort Cream à noite. Zero perfume, super confortável e nota-se a pele muito mais macia e luminosa ao acordar.',
        bodyEn:
          'Paired with Barrier Comfort Cream at night—zero fragrance, ultra-comfortable, and skin looks rested by morning.',
      },
    ],
    relatedProductIds: ['prod-1', 'prod-2', 'prod-4'],
    relatedRoutineSlugs: ['efeito-glass-skin-luminosidade', 'pele-sensivel-barreira-cutanea'],
    relatedIngredientSlugs: ['pdrn-sodium-dna', 'niacinamida', 'ceramidas'],
    studioAssetFilename: 'pdrn_serum_bottle_1792793543790.jpg',
  },
  {
    id: 'prod-2',
    slug: 'barrier-comfort-cream-ceramidas-centella',
    sku: 'SG-CRM-002',
    mpn: 'KR-AE-CRM-002',
    name: 'Barrier Comfort Cream',
    brand: 'AETHEL',
    category: 'Cream',
    categoryLabelPt: 'Creme Coreano de Barreira Cutânea',
    categoryLabelEn: 'Korean Ceramide Barrier Cream',
    priceEur: 62.0,
    volume: '50ml',
    paoMonths: '12M',
    rating: 4.8,
    reviewCount: 219,
    inStock: true,
    sensitiveSafe: true,
    seoTitlePt: 'Creme de Ceramidas Coreano Barrier Comfort | Seoul Glow',
    seoDescriptionPt:
      'Creme hidratante de cosmética coreana autêntica com Ceramidas NP/AP/EOP, Centella Asiatica e Beta-Glucano para barreira confortável. Entrega em Portugal.',
    seoHeadlinePt: 'Creme Nutritivo de Cosmética Coreana Autêntica com Ceramidas NP/AP/EOP & Centella Asiatica',
    seoHeadlineEn: 'Authentic Korean Cushion Cream with Biomimetic Ceramides NP/AP/EOP & Centella',
    seoKeywordsPt: [
      'creme de ceramidas coreano',
      'cosmética coreana autêntica',
      'creme barreira cutânea pele sensível',
      'hidratante centella asiatica Portugal',
      'melhor creme hidratante coreano pele seca',
      'beta-glucano skincare coreana',
    ],
    imageAltPt:
      'Boião minimalista do Barrier Comfort Cream da Aethel com Ceramidas e Centella Asiatica sobre travertino — cosmética coreana autêntica',
    imageAltEn:
      'Minimalist jar of Aethel Barrier Comfort Cream with Ceramides and Centella Asiatica on travertine stone',
    shortBenefitPt: 'Reforça a sensação de conforto da barreira cutânea com acabamento aveludado.',
    shortBenefitEn: 'Supports comfortable skin barrier hydration with a velvety cushion finish.',
    seoLongDescriptionPt: [
      'Desenvolvido na Coreia do Sul para responder às necessidades de pele seca, desidratada ou fragilizada pelo vento e ar condicionado, o Barrier Comfort Cream da AETHEL representa o melhor da cosmética coreana autêntica dedicada ao conforto da barreira cutânea.',
      'A sua emulsão lamelar combina três lípidos idênticos aos da superfície cutânea — Ceramide NP, Ceramide AP e Ceramide EOP — associados a Colesterol, Fitoesfingosina, Beta-Glucano, Pantenol e extrato de Centella Asiatica (Cica) para selar a água dos séruns anteriores sem sensação oclusiva pesada.',
      'Com acabamento acetinado que não esfarela, funciona tanto como selagem nutritiva noturna após o sérum PDRN como hidratante diurno reconfortante em dias frios em Portugal.',
    ],
    seoLongDescriptionEn: [
      'Formulated in South Korea for dry, tight, or weather-exposed complexions, AETHEL Barrier Comfort Cream embodies authentic Korean barrier care.',
      'Its lamellar emulsion blends skin-identical lipids—Ceramide NP, Ceramide AP, and Ceramide EOP—with Cholesterol, Phytosphingosine, Beta-Glucan, Panthenol, and Centella Asiatica to lock in essence hydration without heavy greasiness.',
      'Leaving a smooth, non-pilling satin finish, it serves as an ideal evening moisture seal or cold-weather daytime comfort cream.',
    ],
    seoHighlightsPt: [
      'Trio de Ceramidas biomiméticas (NP, AP, EOP) com Colesterol e Fitoesfingosina',
      'Extrato de Centella Asiatica, Madecassoside e Beta-Glucano para sensação apaziguada',
      'Textura creme-almofada que sela a hidratação noturna sem obstruir nem pesar',
      'Fórmula suave sem ácidos esfoliantes nem óleos essenciais, adequada a pele sensível',
    ],
    seoHighlightsEn: [
      'Biomimetic Ceramide trio (NP, AP, EOP) paired with Cholesterol and Phytosphingosine',
      'Centella Asiatica Extract, Madecassoside, and Beta-Glucan for calm comfort',
      'Cushion-cream texture seals overnight moisture without heavy residue',
      'Free of exfoliating acids and essential oils for sensitive-skin comfort',
    ],
    targetSkinTypesPt: ['Pele Seca', 'Pele Sensível', 'Pele Normal', 'Climas Frios ou Ventosos'],
    targetSkinTypesEn: ['Dry Skin', 'Sensitive Skin', 'Normal Skin', 'Cold or Windy Climates'],
    keyActivesPt: [
      'Ceramidas NP, AP & EOP',
      'Centella Asiatica & Madecassoside',
      'Beta-Glucano',
      'Pantenol & Fitoesfingosina',
    ],
    keyActivesEn: [
      'Ceramides NP, AP & EOP',
      'Centella Asiatica & Madecassoside',
      'Beta-Glucan',
      'Panthenol & Phytosphingosine',
    ],
    inciList:
      'Aqua, Glycerin, Caprylic/Capric Triglyceride, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Centella Asiatica Extract, Madecassoside, Beta-Glucan, Panthenol, Phytosphingosine, Cholesterol, Tocopherol, 1,2-Hexanediol.',
    usagePt:
      'Aquecer o equivalente a uma ervilha entre as pontas dos dedos e pressionar suavemente sobre rosto e pescoço como último passo da rotina noturna (ou antes do FPS 50+ de manhã em pele seca).',
    usageEn:
      'Warm a pea-sized amount between fingertips and press gently over face and neck as the final evening step (or under SPF 50+ on dry mornings).',
    precautionsPt:
      'Apenas para uso externo. Evitar o contacto direto com os olhos. Efetuar teste de tolerância no antebraço 24 h antes da primeira utilização. Suspender em caso de irritação.',
    precautionsEn:
      'For external use only. Avoid direct eye contact. Patch test on forearm 24h before use. Discontinue if irritation occurs.',
    faqs: [
      {
        questionPt: 'Este creme de ceramidas coreano deixa a pele oleosa ou pesada?',
        answerPt:
          'Não. Ao contrário de bálsamos oclusivos tradicionais, esta fórmula de cosmética coreana autêntica utiliza lípidos biomiméticos de absorção equilibrada que deixam um toque aveludado e flexível.',
        questionEn: 'Does this Korean ceramide cream feel greasy or heavy?',
        answerEn:
          'No. Unlike heavy petrolatum balms, its biomimetic lipid emulsion absorbs into a breathable, velvety cushion finish.',
      },
      {
        questionPt: 'Quando devo escolher o Barrier Comfort Cream em vez do Centella Fresh Gel?',
        answerPt:
          'Escolha o Barrier Comfort Cream se sente a pele seca, repuxada ou sensível, ou como cuidado noturno nutritivo. Prefira o Centella Fresh Gel se tem pele oleosa e procura toque seco imediato.',
        questionEn: 'Should I choose Barrier Comfort Cream or Centella Fresh Gel?',
        answerEn:
          'Choose Barrier Comfort Cream for dry, tight, or sensitive skin and overnight nourishment; opt for Centella Fresh Gel for oily T-zones.',
      },
      {
        questionPt: 'Posso usar este creme após séruns com PDRN ou Niacinamida?',
        answerPt:
          'Sim, é o par ideal para selar a água aportada pela Luminous Essence e pelo PDRN Peptide Glass Serum durante toda a noite.',
        questionEn: 'Can I layer this cream over PDRN or Niacinamide serums?',
        answerEn:
          'Yes, it is ideal for sealing in aqueous hydration from Luminous Essence and PDRN Peptide Glass Serum overnight.',
      },
    ],
    reviews: [
      {
        author: 'Catarina S.',
        cityPt: 'Braga',
        datePublished: '2026-01-29',
        ratingValue: 5,
        bodyPt:
          'Salvou o conforto da minha pele nos dias frios do Minho. Acordo sem qualquer sensação de repuxar e rende imenso porque basta uma ervilha.',
        bodyEn:
          'Saved my skin comfort during chilly northern winters. A pea-sized amount keeps skin supple until morning.',
      },
      {
        author: 'Helena P.',
        cityPt: 'Faro',
        datePublished: '2026-02-22',
        ratingValue: 5,
        bodyPt:
          'Textura luxuosa, sem cheiro artificial e funciona lindamente por cima da essência e do sérum da Seoul Glow.',
        bodyEn:
          'Luxurious unscented cushion texture that layers effortlessly over essence and serum.',
      },
    ],
    relatedProductIds: ['prod-7', 'prod-1', 'prod-3'],
    relatedRoutineSlugs: ['pele-sensivel-barreira-cutanea', 'efeito-glass-skin-luminosidade'],
    relatedIngredientSlugs: ['ceramidas', 'centella-asiatica'],
    studioAssetFilename: 'barrier_cream_jar_1792789958512.jpg',
  },
  {
    id: 'prod-3',
    slug: 'purity-cleansing-oil-camelia-arroz',
    sku: 'SG-CLN-003',
    mpn: 'KR-AU-CLN-003',
    name: 'Purity Cleansing Oil',
    brand: 'AURA',
    category: 'Cleanser',
    categoryLabelPt: 'Óleo de Limpeza Botânico Coreano',
    categoryLabelEn: 'Korean Botanical Cleansing Oil',
    priceEur: 34.0,
    volume: '150ml',
    paoMonths: '12M',
    rating: 4.7,
    reviewCount: 184,
    inStock: true,
    sensitiveSafe: true,
    seoTitlePt: 'Óleo de Limpeza Coreano Camélia & Arroz | Seoul Glow',
    seoDescriptionPt:
      'Óleo de limpeza de cosmética coreana autêntica com Camélia e Farelo de Arroz para dupla limpeza suave de FPS 50+ e maquilhagem. Envio rápido em Portugal.',
    seoHeadlinePt: 'Primeiro Passo da Dupla Limpeza Coreana com Óleo de Camélia, Arroz & Jojoba',
    seoHeadlineEn: 'Authentic Korean Double-Cleanse Botanical Oil with Camellia, Rice Bran & Jojoba',
    seoKeywordsPt: [
      'óleo de limpeza coreano',
      'dupla limpeza coreana',
      'cosmética coreana autêntica',
      'desmaquilhante camélia e arroz',
      'limpeza facial poros sem repuxar',
      'cleansing oil coreano Portugal',
    ],
    imageAltPt:
      'Frasco doseador do Purity Cleansing Oil da Aura com Óleo de Camélia e Farelo de Arroz sobre pedra travertino — cosmética coreana autêntica',
    imageAltEn:
      'Pump bottle of Aura Purity Cleansing Oil with Camellia and Rice Bran oils on travertine block',
    shortBenefitPt: 'Primeiro passo da dupla limpeza coreana com emulsão leitosa sem resíduo oleoso.',
    shortBenefitEn: 'Silky first-step Korean oil cleanser that emulsifies milky-clean with water.',
    seoLongDescriptionPt: [
      'Pilar indispensável da cosmética coreana autêntica, o Purity Cleansing Oil da AURA aplica o princípio da afinidade lipídica para dissolver em 30 segundos filtros solares resistentes FPS 50+, maquilhagem de longa duração e sebo acumulado nos poros sem fricção com discos de algodão.',
      'Enriquecido com óleo de semente de Camellia Japonica, óleo de Farelo de Arroz (Oryza Sativa), Jojoba e extrato botânico de Houttuynia Cordata (Heartleaf), transforma-se instantaneamente numa emulsão leitosa ao contacto com água morna.',
      'Enxagua de forma impecável sem deixar névoa nos olhos nem película gordurosa, preservando a maciez e o equilíbrio natural tanto em pele seca e sensível como em pele mista ou oleosa.',
    ],
    seoLongDescriptionEn: [
      'A cornerstone of authentic Korean skincare, AURA Purity Cleansing Oil uses lipid affinity to melt stubborn SPF 50+, long-wear makeup, and excess sebum in 30 seconds without cotton-pad friction.',
      'Formulated with Camellia Japonica Seed Oil, Rice Bran Oil, Jojoba, and Heartleaf Extract, it transforms immediately into a weightless milky emulsion upon contact with lukewarm water.',
      'Rinsing completely clean without greasy residue or tight after-feel, it leaves dry, sensitive, combination, and oily skin soft and balanced.',
    ],
    seoHighlightsPt: [
      'Dissolve protetor solar FPS 50+ PA++++, maquilhagem e oleosidade sem esfregar',
      'Emulsão leitosa instantânea com água morna que enxagua sem película oleosa',
      'Óleos botânicos nobres de Camélia Japonesa, Farelo de Arroz, Jojoba e Heartleaf',
      'Elevado rendimento (150ml) e adequado para todos os tipos de pele, incluindo oleosa',
    ],
    seoHighlightsEn: [
      'Melts SPF 50+ PA++++, makeup, and excess sebum effortlessly without tugging',
      'Instant milky water-emulsion rinses clean with zero oily film',
      'Botanical blend of Camellia Japonica, Rice Bran, Jojoba, and Heartleaf',
      'Generous 150ml pump suitable for all skin types including oily T-zones',
    ],
    targetSkinTypesPt: ['Todos os Tipos de Pele', 'Pele Oleosa e Mista', 'Pele Seca', 'Pele Sensível'],
    targetSkinTypesEn: ['All Skin Types', 'Oily & Combination Skin', 'Dry Skin', 'Sensitive Skin'],
    keyActivesPt: [
      'Óleo de Semente de Camélia Japonesa',
      'Óleo de Farelo de Arroz',
      'Óleo de Semente de Jojoba',
      'Extrato de Houttuynia Cordata (Heartleaf)',
    ],
    keyActivesEn: [
      'Camellia Japonica Seed Oil',
      'Oryza Sativa (Rice) Bran Oil',
      'Jojoba Seed Oil',
      'Houttuynia Cordata (Heartleaf) Extract',
    ],
    inciList:
      'Camellia Japonica Seed Oil, Cetyl Ethylhexanoate, Sorbeth-30 Tetraoleate, Oryza Sativa (Rice) Bran Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Houttuynia Cordata Extract, Tocopherol.',
    usagePt:
      'Com as mãos e o rosto completamente secos, massajar 1 a 2 doses durante 30 segundos na rotina da noite. Humedecer as mãos com água morna, massajar mais 10 segundos para emulsionar num leite branco e enxaguar abundantemente.',
    usageEn:
      'With completely dry hands and face, massage 1–2 pumps for 30 seconds in your evening routine. Add lukewarm water to emulsify into a soft milk, then rinse thoroughly.',
    precautionsPt:
      'Apenas para uso externo. Evitar o contacto direto com o interior dos olhos. Efetuar teste de tolerância no antebraço 24 h antes da primeira utilização.',
    precautionsEn:
      'For external use only. Avoid direct contact with eyes. Patch test 24h before first use.',
    faqs: [
      {
        questionPt: 'Quem tem pele oleosa pode usar óleo de limpeza coreano todos os dias?',
        answerPt:
          'Sim! Na cosmética coreana autêntica, semelhante dissolve semelhante: um óleo botânico emulsionável dissolve o sebo oxidado nos poros com suavidade e enxagua completamente com água morna sem deixar oleosidade.',
        questionEn: 'Can oily skin types use a Korean cleansing oil every evening?',
        answerEn:
          'Yes. Emulsifying botanical oils dissolve pore sebum gently via lipid affinity and rinse completely clean with lukewarm water.',
      },
      {
        questionPt: 'Porque devo aplicar o Purity Cleansing Oil sempre com o rosto e mãos secos?',
        answerPt:
          'Porque a água adicionada logo no início ativa precocemente o emulsionante, reduzindo a afinidade do óleo com o protetor solar e maquilhagem. Massaje primeiro a seco durante 30 segundos e só depois adicione água morna.',
        questionEn: 'Why must I apply cleansing oil onto dry skin with dry hands first?',
        answerEn:
          'Adding water too early triggers premature emulsification before the oils bind to UV filters and makeup. Massage dry for 30s first, then add water.',
      },
      {
        questionPt: 'É necessário usar também de manhã ou apenas na rotina da noite?',
        answerPt:
          'Para a maioria das peles, basta utilizar o óleo de limpeza na rotina noturna para remover FPS 50+, poluição urbana e maquilhagem.',
        questionEn: 'Do I need to oil cleanse in the morning or only at night?',
        answerEn:
          'Evening use is ideal to remove daily SPF 50+, urban grime, and makeup.',
      },
    ],
    reviews: [
      {
        author: 'Rita G.',
        cityPt: 'Aveiro',
        datePublished: '2026-02-09',
        ratingValue: 5,
        bodyPt:
          'Retira rímel e duas camadas de protetor solar em segundos sem precisar de algodões. Ao juntar água vira um leite super macio e sai tudo.',
        bodyEn:
          'Removes mascara and layered sunscreen in seconds without cotton pads, rinsing away cleanly as a soft milk.',
      },
      {
        author: 'Joana T.',
        cityPt: 'Setúbal',
        datePublished: '2026-03-19',
        ratingValue: 5,
        bodyPt:
          'Tenho pele mista e receava usar óleo, mas foi a melhor descoberta de cosmética coreana autêntica que fiz. A zona do nariz fica impecável e macia.',
        bodyEn:
          'Combination skin here—it leaves my T-zone remarkably clean and soft without tightness.',
      },
    ],
    relatedProductIds: ['prod-1', 'prod-5', 'prod-4'],
    relatedRoutineSlugs: ['pele-mista-desidratada', 'controlo-oleosidade-poros-visiveis'],
    relatedIngredientSlugs: ['galactomyces', 'filtros-uv-coreanos-fps50'],
    studioAssetFilename: 'purity_cleansing_oil_1792789958883.jpg',
  },
  {
    id: 'prod-4',
    slug: 'sheer-defense-protetor-solar-coreano-fps50',
    sku: 'SG-SPF-004',
    mpn: 'KR-AU-SPF-004',
    name: 'Sheer Defense SPF 50+',
    brand: 'AURA',
    category: 'Sunscreen',
    categoryLabelPt: 'Protetor Solar Coreano FPS 50+ PA++++',
    categoryLabelEn: 'Korean Broad-Spectrum Fluid SPF 50+ PA++++',
    priceEur: 42.0,
    volume: '50ml',
    paoMonths: '12M',
    rating: 4.9,
    reviewCount: 428,
    inStock: true,
    cpnpNumber: 'CPNP-3910482',
    responsiblePersonEU: 'Kolmar Europe Hub, Dublin, Irlanda',
    sensitiveSafe: true,
    seoTitlePt: 'Protetor Solar Coreano FPS 50+ Sheer Defense | Seoul Glow',
    seoDescriptionPt:
      'Protetor solar coreano FPS 50+ PA++++ de cosmética coreana autêntica com Seiva de Bétula. Toque invisível sem marcas brancas sob maquilhagem em Portugal.',
    seoHeadlinePt: 'Fluido Solar Diário FPS 50+ PA++++ de Cosmética Coreana Autêntica sem Marcas Brancas',
    seoHeadlineEn: 'Authentic Korean Invisible Daily UV Fluid SPF 50+ PA++++ with 20% Birch Juice',
    seoKeywordsPt: [
      'protetor solar coreano FPS 50+',
      'protetor solar sem marcas brancas',
      'cosmética coreana autêntica',
      'melhor protetor solar coreano Portugal',
      'protetor solar fluido seiva de bétula',
      'protetor solar sob maquilhagem',
    ],
    imageAltPt:
      'Tubo elegante do protetor solar coreano Sheer Defense SPF 50+ PA++++ da Aura sobre pedra travertino — cosmética coreana autêntica sem marcas brancas',
    imageAltEn:
      'Minimalist tube of Aura Sheer Defense Korean Sunscreen SPF 50+ PA++++ on raw travertine stone',
    shortBenefitPt: 'Proteção diária FPS 50+ PA++++ ultraleve com textura de sérum e zero resíduo branco.',
    shortBenefitEn: 'Serum-light daily SPF 50+ PA++++ protection with zero white cast.',
    seoLongDescriptionPt: [
      'Celebrizado por transformar a fotoproteção diária no passo mais agradável da manhã, o Sheer Defense SPF 50+ PA++++ da AURA exemplifica porque o protetor solar de cosmética coreana autêntica conquistou Portugal e a Europa.',
      'Formulado com filtros orgânicos fotoestáveis de nova geração aprovados na União Europeia (Uvinul A Plus e Tinosorb S), 20% de Seiva de Bétula (Betula Platyphylla Japonica Juice), Niacinamida, Hialuronato de Sódio e Chá Verde, desliza como uma loção hidratante invisível.',
      'Não deixa rasto branco em nenhum fototipo, não esfarela sob base ou corretor e dispensa mesmo o creme de dia em peles mistas ou durante os meses quentes de índice UV elevado em Portugal.',
    ],
    seoLongDescriptionEn: [
      'Celebrated for making daily sun care effortless, AURA Sheer Defense SPF 50+ PA++++ showcases why authentic Korean sunscreens lead modern skincare.',
      'Powered by EU-approved photostable organic UV filters (Uvinul A Plus and Tinosorb S), 20% Birch Sap, Niacinamide, Sodium Hyaluronate, and Green Tea Extract, it glides on like a weightless hydrating serum.',
      'Zero white cast across all skin tones, zero pilling beneath makeup, and refreshing enough to double as your daytime moisturizer in warm Iberian weather.',
    ],
    seoHighlightsPt: [
      'Amplo espetro FPS 50+ PA++++ certificado (ISO 24443) com Uvinul A Plus & Tinosorb S',
      '20% de Seiva de Bétula e Ácido Hialurónico para hidratação fresca sem brilho gorduroso',
      'Acabamento 100% transparente sem marcas brancas e excelente primer sob maquilhagem',
      'Notificação europeia CPNP-3910482 ativa com Pessoa Responsável na União Europeia',
    ],
    seoHighlightsEn: [
      'Certified SPF 50+ PA++++ broad-spectrum defense with Uvinul A Plus & Tinosorb S',
      '20% Birch Juice and Hyaluronic Acid for fresh, non-greasy hydration',
      '100% invisible finish with zero white cast and seamless makeup compatibility',
      'Active EU CPNP-3910482 notification with European Responsible Person',
    ],
    targetSkinTypesPt: [
      'Todos os Tipos e Fototipos',
      'Uso Diário sob Maquilhagem',
      'Pele Sensível',
      'Pele Mista a Seca',
    ],
    targetSkinTypesEn: [
      'All Skin Types & Tones',
      'Daily Under-Makeup Wear',
      'Sensitive Skin',
      'Combination to Dry Skin',
    ],
    keyActivesPt: [
      'Filtros UV Uvinul A Plus & Tinosorb S',
      'Seiva de Bétula (20%)',
      'Niacinamida & Hialuronato de Sódio',
      'Extrato de Folha de Chá Verde',
    ],
    keyActivesEn: [
      'Uvinul A Plus & Tinosorb S UV Filters',
      'Birch Sap (20%)',
      'Niacinamide & Sodium Hyaluronate',
      'Camellia Sinensis (Green Tea) Extract',
    ],
    inciList:
      'Aqua, Dibutyl Adipate, Propanediol, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Betula Platyphylla Japonica Juice, Niacinamide, Sodium Hyaluronate, Camellia Sinensis Leaf Extract, Tocopherol.',
    usagePt:
      'Aplicar generosamente o equivalente a 2 dedos de produto (indicador e médio) no rosto, orelhas e pescoço 15 minutos antes da exposição solar, como último passo da rotina da manhã. Reaplicar a cada 2 horas ao ar livre.',
    usageEn:
      'Apply two full finger-lengths generously across face, ears, and neck 15 minutes before sun exposure as your final morning step. Reapply every 2 hours outdoors.',
    precautionsPt:
      'Apenas para uso externo. Evitar o contacto direto com os olhos. Não permanecer demasiado tempo ao sol mesmo utilizando um protetor solar. Suspender o uso em caso de irritação.',
    precautionsEn:
      'For external use only. Avoid eye contact. Do not stay too long in the sun even while using a sunscreen product. Discontinue if irritation occurs.',
    faqs: [
      {
        questionPt: 'Este protetor solar coreano arde nos olhos ou esfarela com maquilhagem?',
        answerPt:
          'Foi desenvolvido com filtros fotoestáveis suaves e uma base aquosa de Seiva de Bétula que assenta rapidamente sem esfarelar sob base e com elevada tolerância na zona periocular (evitando sempre o contacto direto com o interior dos olhos).',
        questionEn: 'Does this Korean sunscreen pill under foundation or feel heavy around the eyes?',
        answerEn:
          'Its fast-setting Birch Sap base and modern organic UV filters wear smoothly beneath foundation without pilling.',
      },
      {
        questionPt: 'Qual a quantidade correta para garantir a proteção FPS 50+ PA++++?',
        answerPt:
          'Utilize a regra dos 2 dedos (duas linhas completas ao longo do dedo indicador e do dedo médio) para cobrir rosto e pescoço de forma uniforme.',
        questionEn: 'How much product is required to achieve full SPF 50+ PA++++ protection?',
        answerEn:
          'Use the 2-finger rule—two full strips along your index and middle fingers—to cover face and neck evenly.',
      },
      {
        questionPt: 'Como devo remover o Sheer Defense SPF 50+ ao final do dia?',
        answerPt:
          'Recomendamos iniciar a rotina noturna com o Purity Cleansing Oil a seco durante 30 segundos para emulsionar e remover completamente os filtros UV com suavidade.',
        questionEn: 'How should I remove Sheer Defense SPF 50+ in the evening?',
        answerEn:
          'Massage Purity Cleansing Oil onto dry skin for 30 seconds in the evening, emulsify with lukewarm water, and rinse clean.',
      },
    ],
    reviews: [
      {
        author: 'Ana Filipa D.',
        cityPt: 'Lisboa',
        datePublished: '2026-03-07',
        ratingValue: 5,
        bodyPt:
          'Finalmente um protetor FPS 50+ que parece um hidratante de luxo! Zero marcas brancas, não cola e fica perfeito debaixo da maquilhagem para ir trabalhar.',
        bodyEn:
          'Finally an SPF 50+ that feels like a luxury moisturizer—zero white cast and flawless under daily makeup.',
      },
      {
        author: 'Tiago M.',
        cityPt: 'Évora',
        datePublished: '2026-04-02',
        ratingValue: 5,
        bodyPt:
          'Detestava usar protetor solar porque ficava sempre brilhante e pegajoso. Este absorve em menos de um minuto e nem se sente na pele.',
        bodyEn:
          'Absorbs in under a minute with zero sticky shine—completely changed my daily sun care habit.',
      },
    ],
    relatedProductIds: ['prod-3', 'prod-1', 'prod-7'],
    relatedRoutineSlugs: ['efeito-glass-skin-luminosidade', 'pele-mista-desidratada'],
    relatedIngredientSlugs: ['filtros-uv-coreanos-fps50', 'niacinamida'],
    studioAssetFilename: 'sheer_sunscreen_fluid_1792789961069.jpg',
  },
  {
    id: 'prod-5',
    slug: 'glow-serum-propolis-niacinamida-poros',
    sku: 'SG-SRM-005',
    mpn: 'KR-WT-SRM-005',
    name: 'Glow Serum Própolis 50ml',
    brand: 'Wishtrend',
    category: 'Serum',
    categoryLabelPt: 'Sérum Coreano Própolis & Niacinamida',
    categoryLabelEn: 'Korean Propolis & Niacinamide Serum',
    priceEur: 36.0,
    volume: '50ml',
    paoMonths: '12M',
    rating: 4.8,
    reviewCount: 512,
    inStock: true,
    sensitiveSafe: false,
    seoTitlePt: 'Glow Serum Própolis & Niacinamida Coreano | Seoul Glow',
    seoDescriptionPt:
      'Sérum iluminador de cosmética coreana autêntica com Própolis e Niacinamida para suavizar poros aparentes em pele mista a oleosa. Entrega 2–5 dias Portugal.',
    seoHeadlinePt: 'Sérum Equilibrante de Cosmética Coreana Autêntica para Poros Aparentes & Viço em Pele Mista',
    seoHeadlineEn: 'Authentic Korean Propolis & Niacinamide Serum for Apparent Pore Refinement & Radiance',
    seoKeywordsPt: [
      'sérum própolis coreano',
      'sérum niacinamida poros visíveis',
      'cosmética coreana autêntica',
      'skincare coreana pele mista oleosa',
      'glow serum própolis Portugal',
      'suavizar textura poros k-beauty',
    ],
    imageAltPt:
      'Frasco conta-gotas dourado do Glow Serum Própolis & Niacinamida sobre pedra travertino — cosmética coreana autêntica para pele mista',
    imageAltEn:
      'Golden dropper bottle of Korean Glow Serum Propolis & Niacinamide on travertine stone',
    shortBenefitPt: 'Equilibra o brilho e suaviza a aparência dos poros com acabamento mel luminoso.',
    shortBenefitEn: 'Balances excess shine and refines apparent pore texture with honey-glow radiance.',
    seoLongDescriptionPt: [
      'Clássico incontornável da cosmética coreana autêntica para pele mista ou com tendência oleosa, o Glow Serum Própolis 50ml conjuga Extrato de Própolis antioxidante, Niacinamida, Óleo de Tamanu, Pantenol e um derivado suave de ácido salicílico (Betaine Salicylate).',
      'A sua textura fluida semelhante a mel leve desliza confortavelmente sem obstruir, ajudando a refinar a textura irregular da Zona T, suavizar a aparência dos poros dilatados e proporcionar luminosidade saudável sem brilho excessivo.',
      'Especialmente recomendado para a rotina da noite após a limpeza com o Purity Cleansing Oil, preparando a pele mista para acordar equilibrada e uniforme.',
    ],
    seoLongDescriptionEn: [
      'A cult favorite in authentic Korean skincare for combination and oily skin, Glow Serum Propolis 50ml unites antioxidant Propolis Extract, Niacinamide, Tamanu Oil, Panthenol, and gentle Betaine Salicylate.',
      'Its silky honey-fluid texture glides effortlessly without heaviness, helping refine apparent T-zone pore texture while imparting balanced luminosity.',
      'Ideal in your evening routine after Purity Cleansing Oil, followed by daily SPF 50+ protection the next morning.',
    ],
    seoHighlightsPt: [
      'Sinergia de Extrato de Própolis e Niacinamida para viço equilibrado em pele mista',
      'Com Betaine Salicylate suave para ajudar a manter a textura dos poros limpa e uniforme',
      'Enriquecido com Pantenol e Óleo de Semente de Tamanu nutritivo não pesado',
      'Formato generoso de 50ml com excelente duração na rotina noturna',
    ],
    seoHighlightsEn: [
      'Propolis Extract and Niacinamide synergy for balanced combination-skin glow',
      'Gentle Betaine Salicylate helps keep apparent pore texture smooth and clear',
      'Buffered with Panthenol and lightweight Tamanu Seed Oil',
      'Generous 50ml bottle offering lasting value in evening routines',
    ],
    targetSkinTypesPt: ['Pele Mista', 'Pele Oleosa', 'Poros Aparentes', 'Textura Irregular'],
    targetSkinTypesEn: ['Combination Skin', 'Oily Skin', 'Visible Pores', 'Uneven Texture'],
    keyActivesPt: [
      'Extrato de Própolis',
      'Niacinamida (Vitamina B3)',
      'Betaine Salicylate',
      'Óleo de Tamanu & Pantenol',
    ],
    keyActivesEn: [
      'Propolis Extract',
      'Niacinamide (Vitamin B3)',
      'Betaine Salicylate',
      'Tamanu Seed Oil & Panthenol',
    ],
    inciList:
      'Propolis Extract, Dipropylene Glycol, Glycerin, Butylene Glycol, Aqua, Niacinamide, 1,2-Hexanediol, Melia Azadirachta Flower Extract, Betaine Salicylate, Calophyllum Inophyllum Seed Oil, Panthenol.',
    usagePt:
      'Aplicar 2 gotas após a limpeza na rotina da noite, evitando o contorno dos olhos e lábios. Utilizar sempre protetor solar FPS 50+ na manhã seguinte.',
    usageEn:
      'Apply 2 drops after cleansing in your evening routine, avoiding eye and lip contours. Always wear SPF 50+ the following morning.',
    precautionsPt:
      'Contém derivado de BHA (Betaine Salicylate) e Própolis. Evitar em caso de alergia a derivados apícolas, pele muito reativa ou crianças. Efetuar teste de tolerância no antebraço 24 h antes de usar.',
    precautionsEn:
      'Contains Betaine Salicylate and Propolis. Avoid if allergic to bee products or on highly reactive skin. Patch test 24h prior to use.',
    faqs: [
      {
        questionPt: 'Devo escolher o Glow Serum Própolis ou o PDRN Peptide Glass Serum?',
        answerPt:
          'Se o seu foco principal é controlar brilho na Zona T e suavizar a aparência dos poros à noite, escolha o Glow Serum Própolis. Se procura o melhor sérum PDRN para hidratação densa, elasticidade aparente e pele sensível, escolha o PDRN Peptide Glass Serum.',
        questionEn: 'Should I pick Glow Serum Propolis or PDRN Peptide Glass Serum?',
        answerEn:
          'Choose Glow Serum Propolis for evening T-zone shine and pore refinement; choose PDRN Peptide Glass Serum for sensitive-safe hydration and apparent elasticity.',
      },
      {
        questionPt: 'Quem tem alergia a mel ou própolis pode utilizar este sérum?',
        answerPt:
          'Não. Por conter elevada presença de Extrato de Própolis, quem tem alergia a derivados apícolas deve optar pela Luminous Essence (Galactomyces) ou pelo PDRN Peptide Glass Serum.',
        questionEn: 'Is this serum suitable for people allergic to honey or bee products?',
        answerEn:
          'No. Those with bee-product allergies should opt for Luminous Essence or PDRN Peptide Glass Serum instead.',
      },
      {
        questionPt: 'Porque é recomendado aplicar FPS 50+ na manhã seguinte?',
        answerPt:
          'Porque a fórmula inclui Betaine Salicylate para suavizar a superfície cutânea noturna, sendo essencial proteger a pele renovada com o Sheer Defense SPF 50+ todas as manhãs.',
        questionEn: 'Why should I wear SPF 50+ the morning after using this serum?',
        answerEn:
          'Because Betaine Salicylate gently refines surface texture overnight, daily morning SPF 50+ is essential to protect fresh-looking skin.',
      },
    ],
    reviews: [
      {
        author: 'Pedro A.',
        cityPt: 'Viseu',
        datePublished: '2026-02-18',
        ratingValue: 5,
        bodyPt:
          'Uso 2 gotas à noite na Zona T e bochechas. Equilibrou imenso a oleosidade sem secar a pele como faziam os produtos agressivos que usava antes.',
        bodyEn:
          'Two drops at night balanced my T-zone shine without drying out my cheeks.',
      },
      {
        author: 'Marta C.',
        cityPt: 'Guimarães',
        datePublished: '2026-03-25',
        ratingValue: 5,
        bodyPt:
          'Dá um brilho bonito e saudável, nada oleoso, e a textura dos poros junto ao nariz ficou visivelmente mais uniforme.',
        bodyEn:
          'Imparts a healthy, non-greasy glow and keeps pore texture around my nose looking smooth.',
      },
    ],
    relatedProductIds: ['prod-3', 'prod-6', 'prod-4'],
    relatedRoutineSlugs: ['controlo-oleosidade-poros-visiveis', 'pele-mista-desidratada'],
    relatedIngredientSlugs: ['propolis', 'niacinamida'],
    studioAssetFilename: 'propolis_glow_serum_1792789961237.jpg',
  },
  {
    id: 'prod-6',
    slug: 'centella-fresh-gel-pele-mista-oleosa',
    sku: 'SG-GEL-006',
    mpn: 'KR-CX-GEL-006',
    name: 'Centella Fresh Gel',
    brand: 'COSRX',
    category: 'Cream',
    categoryLabelPt: 'Gel Hidratante Coreano Centella Asiatica',
    categoryLabelEn: 'Korean Centella Asiatica Water-Gel',
    priceEur: 28.0,
    volume: '30g',
    paoMonths: '6M',
    rating: 4.6,
    reviewCount: 389,
    inStock: true,
    sensitiveSafe: false,
    seoTitlePt: 'Centella Fresh Gel Hidratante Pele Oleosa | Seoul Glow',
    seoDescriptionPt:
      'Gel aquoso de cosmética coreana autêntica com Centella Asiatica para frescura imediata e equilíbrio da Zona T em pele mista a oleosa. Envio em Portugal.',
    seoHeadlinePt: 'Gel Aquoso de Toque Seco de Cosmética Coreana Autêntica com Água de Folha de Centella',
    seoHeadlineEn: 'Authentic Korean Weightless Water-Gel with Centella Asiatica Leaf Water',
    seoKeywordsPt: [
      'gel hidratante centella asiatica',
      'hidratante coreano pele oleosa',
      'cosmética coreana autêntica',
      'gel toque seco zona T',
      'creme gel pele mista Portugal',
      'cosrx centella hidratante leve',
    ],
    imageAltPt:
      'Boião esmeralda fosco do Centella Fresh Gel da COSRX sobre pedra travertino — cosmética coreana autêntica para pele mista e oleosa',
    imageAltEn:
      'Matte botanical jar of COSRX Centella Fresh Gel on raw travertine stone',
    shortBenefitPt: 'Hidratação em gel aquoso de toque seco para dias quentes e equilíbrio da Zona T.',
    shortBenefitEn: 'Fast-absorbing water-gel hydration with a clean matte-satin feel for warm days.',
    seoLongDescriptionPt: [
      'Pensado para quem evita cremes densos no verão português ou apresenta brilho constante na Zona T, o Centella Fresh Gel da COSRX entrega a leveza característica da cosmética coreana autêntica numa matriz em gel refrescante.',
      'Com água de folha de Centella Asiatica como base botânica principal, Pantenol humectante, Óxido de Zinco e um toque purificante de óleo de folha de Tea Tree, funde-se em segundos com a pele deixando um acabamento limpo e respirável.',
      'Excelente como hidratante matinal leve antes do Sheer Defense SPF 50+ ou aplicado seletivamente nas zonas mais oleosas do rosto em rotinas multi-zona.',
    ],
    seoLongDescriptionEn: [
      'Designed for those who dislike heavy creams in warm Iberian summers or experience persistent T-zone shine, COSRX Centella Fresh Gel delivers authentic Korean weightless hydration.',
      'Built on a botanical base of Centella Asiatica Leaf Water with Panthenol, Zinc Oxide, and a refreshing touch of Tea Tree Leaf Oil, it melts in seconds to a clean, breathable finish.',
      'Ideal as a featherlight morning moisturizer beneath Sheer Defense SPF 50+ or for targeted T-zone balancing.',
    ],
    seoHighlightsPt: [
      'Base de Água de Folha de Centella Asiatica para sensação imediata de frescura',
      'Textura gel-água sem óleos pesados, ideal para climas quentes e húmidos',
      'Com Pantenol e Óxido de Zinco para equilíbrio confortável da Zona T',
      'Absorção ultrarrápida compatível com reaplicação de protetor solar ao longo do dia',
    ],
    seoHighlightsEn: [
      'Centella Asiatica Leaf Water base for an immediate cooling sensation',
      'Oil-light water-gel texture tailored for warm, humid weather',
      'With Panthenol and Zinc Oxide for comfortable T-zone balance',
      'Ultra-fast absorption that layers cleanly under daily sunscreen',
    ],
    targetSkinTypesPt: ['Pele Oleosa', 'Pele Mista (Zona T)', 'Climas Quentes e Húmidos'],
    targetSkinTypesEn: ['Oily Skin', 'Combination Skin (T-Zone)', 'Warm & Humid Climates'],
    keyActivesPt: [
      'Água de Folha de Centella Asiatica',
      'Pantenol (Pró-Vitamina B5)',
      'Óxido de Zinco',
      'Óleo de Folha de Tea Tree',
    ],
    keyActivesEn: [
      'Centella Asiatica Leaf Water',
      'Panthenol (Pro-Vitamin B5)',
      'Zinc Oxide',
      'Tea Tree Leaf Oil',
    ],
    inciList:
      'Centella Asiatica Leaf Water, Aqua, Butylene Glycol, Glycerin, Zinc Oxide, Melaleuca Alternifolia (Tea Tree) Leaf Oil, 1,2-Hexanediol, Panthenol, Xanthan Gum.',
    usagePt:
      'Aplicar uma camada fina sobre o rosto limpo ou apenas na Zona T, de manhã ou à noite, após a essência ou sérum aquoso.',
    usageEn:
      'Smooth a thin layer across clean skin or selectively on the T-zone, morning or evening, after watery essence or serum.',
    precautionsPt:
      'Contém óleo essencial de árvore-do-chá (Tea Tree). Evitar em pele altamente reativa ou contorno ocular. Efetuar teste de tolerância no antebraço 24 h antes de usar.',
    precautionsEn:
      'Contains Tea Tree essential oil. Avoid on highly reactive skin or eye area. Patch test 24h before use.',
    faqs: [
      {
        questionPt: 'A pele oleosa precisa mesmo de hidratante antes do protetor solar?',
        answerPt:
          'Quando a pele oleosa fica desidratada, tende a produzir ainda mais sebo por compensação. Uma camada fina de Centella Fresh Gel repõe água leve sem pesar antes do FPS 50+.',
        questionEn: 'Does oily skin still benefit from a gel moisturizer under sunscreen?',
        answerEn:
          'Dehydrated oily skin often overproduces sebum. A thin layer of Centella Fresh Gel replenishes water weightlessly beneath SPF 50+.',
      },
      {
        questionPt: 'Este gel é indicado para pele muito sensível?',
        answerPt:
          'Como inclui óleo essencial de Tea Tree para frescura em pele oleosa, se tiver pele muito sensível ou reativa recomendamos antes o Barrier Comfort Cream (sem óleos essenciais).',
        questionEn: 'Is this gel suitable for highly sensitive skin?',
        answerEn:
          'Because it contains Tea Tree essential oil for oily complexions, highly reactive skin types should choose Barrier Comfort Cream instead.',
      },
      {
        questionPt: 'Qual é o período de validade após abertura (PAO) do Centella Fresh Gel?',
        answerPt:
          'O PAO é de 6 meses (6M) após abertura; conserve o boião bem fechado em local fresco e ao abrigo da luz solar direta.',
        questionEn: 'What is the period after opening (PAO) for Centella Fresh Gel?',
        answerEn:
          'PAO is 6 months (6M) after opening; keep tightly closed in a cool, shaded place.',
      },
    ],
    reviews: [
      {
        author: 'Gonçalo R.',
        cityPt: 'Funchal',
        datePublished: '2026-02-27',
        ratingValue: 5,
        bodyPt:
          'Perfeito para a humidade da Madeira! Refresca logo ao aplicar e não deixa a testa brilhante durante a tarde.',
        bodyEn:
          'Ideal for humid island weather—cools on contact and keeps forehead shine in check.',
      },
      {
        author: 'Carolina N.',
        cityPt: 'Leiria',
        datePublished: '2026-03-16',
        ratingValue: 4,
        bodyPt:
          'Uso na Zona T de manhã e o Barrier Comfort Cream nas bochechas à noite. Combinação imbatível para pele mista.',
        bodyEn:
          'Great on my T-zone in the morning while using Barrier Comfort Cream on dry cheeks at night.',
      },
    ],
    relatedProductIds: ['prod-5', 'prod-3', 'prod-4'],
    relatedRoutineSlugs: ['pele-mista-desidratada', 'controlo-oleosidade-poros-visiveis'],
    relatedIngredientSlugs: ['centella-asiatica', 'propolis'],
    studioAssetFilename: 'centella_gel_jar_1792789963625.jpg',
  },
];

export const SEO_ROUTINE_GUIDES: SeoRoutineGuide[] = [
  {
    slug: 'pele-mista-desidratada',
    titlePt: 'Rotina K-Beauty para Pele Mista e Desidratada',
    titleEn: 'K-Beauty Routine for Combination & Dehydrated Skin',
    seoTitlePt: 'Rotina K-Beauty Pele Mista e Desidratada | Guia Portugal',
    seoDescriptionPt:
      'Como equilibrar oleosidade na Zona T e secura nas bochechas com 4 passos de cosmética coreana autêntica. Guia completo com ordem de aplicação.',
    skinProfilePt: 'Zona T com brilho + bochechas repuxadas',
    skinProfileEn: 'Oily T-Zone + tight dehydrated cheeks',
    climateNotePt:
      'Ideal para o clima atlântico e mediterrânico de Portugal (vento costeiro + índice UV elevado).',
    climateNoteEn: 'Tailored for Iberian coastal humidity shifts and year-round UV exposure.',
    summaryPt:
      'A pele mista desidratada produz mais sebo precisamente quando sente falta de água. Em vez de adstringentes agressivos, a abordagem de cosmética coreana autêntica repõe hidratação aquosa leve e protege com fluido solar invisível.',
    summaryEn:
      'Combination dehydrated skin often overproduces sebum when water-depleted. This 4-step Korean architecture layers weightless hydration without clogging the T-zone.',
    morningSteps: [
      {
        stepLabelPt: '01 · Hidratação por Pressão',
        stepLabelEn: '01 · Press Hydration',
        productId: 'prod-1',
        rationalePt: 'Repõe água com Galactomyces e Ácido Hialurónico sem peso lipídico.',
        rationaleEn: 'Replenishes water balance via Galactomyces and Hyaluronic Acid.',
      },
      {
        stepLabelPt: '02 · Equilíbrio em Gel Leve',
        stepLabelEn: '02 · Weightless Gel Seal',
        productId: 'prod-6',
        rationalePt: 'Refresca a Zona T mantendo conforto suave ao longo do dia.',
        rationaleEn: 'Keeps the T-zone fresh and comfortable throughout the day.',
      },
      {
        stepLabelPt: '03 · Escudo Solar Invisível',
        stepLabelEn: '03 · Invisible UV Shield',
        productId: 'prod-4',
        rationalePt: 'FPS 50+ PA++++ fluido que substitui cremes pesados de manhã.',
        rationaleEn: 'Fluid SPF 50+ PA++++ protection with zero white cast.',
      },
    ],
    eveningSteps: [
      {
        stepLabelPt: '01 · Emulsão Botânica',
        stepLabelEn: '01 · Botanical Emulsion',
        productId: 'prod-3',
        rationalePt: 'Dissolve filtros solares e sebo acumulado sem agredir o manto hidrolipídico.',
        rationaleEn: 'Dissolves UV filters and excess sebum without stripping.',
      },
      {
        stepLabelPt: '02 · Essência Luminosa',
        stepLabelEn: '02 · Luminous Essence',
        productId: 'prod-1',
        rationalePt: 'Prepara a pele húmida para absorção uniforme durante a noite.',
        rationaleEn: 'Preps damp skin for overnight moisture retention.',
      },
    ],
    productIds: ['prod-3', 'prod-1', 'prod-6', 'prod-4'],
  },
  {
    slug: 'pele-sensivel-barreira-cutanea',
    titlePt: 'Rotina Calmante para Pele Sensível & Barreira Confortável',
    titleEn: 'Soothing Routine for Sensitive Skin & Barrier Comfort',
    seoTitlePt: 'Rotina Coreana Pele Sensível & Barreira Cutânea | Seoul Glow',
    seoDescriptionPt:
      'Sugestão de rotina K-Beauty suave sem ácidos esfoliantes nem óleos essenciais, com PDRN, Ceramidas, Centella Asiatica e Pantenol para conforto diário.',
    skinProfilePt: 'Sensibilidade, desconforto ou vermelhidão aparente',
    skinProfileEn: 'Apparent redness, tightness, or delicate skin barrier',
    climateNotePt:
      'Formulada exclusivamente com cuidados adequados a pele sensível (sem BHA nem óleos essenciais).',
    climateNoteEn: 'Exclusively curated with sensitive-safe formulas free of harsh exfoliants.',
    summaryPt:
      'Quando a pele apresenta sensação de repuxar ou vermelhidão aparente, menos passos e fórmulas suaves fazem toda a diferença. Esta seleção privilegia Sodium DNA (PDRN), lípidos biomiméticos (Ceramidas) e Pantenol.',
    summaryEn:
      'When skin feels tight or visibly reactive, gentle minimalist steps restore comfort using PDRN, Ceramides, Centella, and Panthenol.',
    morningSteps: [
      {
        stepLabelPt: '01 · Essência Suave com Pantenol',
        stepLabelEn: '01 · Panthenol Essence',
        productId: 'prod-1',
        rationalePt: 'Hidrata por pressão das palmas, evitando fricção com discos de algodão.',
        rationaleEn: 'Applied via gentle palm pressing to eliminate cotton pad friction.',
      },
      {
        stepLabelPt: '02 · Proteção Solar Alta Tolerância',
        stepLabelEn: '02 · Gentle Broad-Spectrum SPF',
        productId: 'prod-4',
        rationalePt: 'Filtros UV fotoestáveis com Seiva de Bétula para conforto diurno.',
        rationaleEn: 'Photostable UV filters paired with soothing Birch Juice.',
      },
    ],
    eveningSteps: [
      {
        stepLabelPt: '01 · Limpeza Sem Fricção',
        stepLabelEn: '01 · Zero-Friction Cleanse',
        productId: 'prod-3',
        rationalePt: 'Remove impurezas por afinidade lipídica sem sensação de secura.',
        rationaleEn: 'Melts impurities smoothly without tight post-wash residue.',
      },
      {
        stepLabelPt: '02 · Sérum PDRN Conforto & Elasticidade',
        stepLabelEn: '02 · PDRN Cushion Serum',
        productId: 'prod-7',
        rationalePt: 'Sodium DNA 1% e Pantenol sem fragrância para preenchimento de hidratação.',
        rationaleEn: 'Fragrance-free 1% Sodium DNA and Panthenol for cushioned moisture.',
      },
      {
        stepLabelPt: '03 · Nutrição com Ceramidas',
        stepLabelEn: '03 · Ceramide Barrier Seal',
        productId: 'prod-2',
        rationalePt: 'Sela a hidratação noturna com Ceramidas NP/AP/EOP e Beta-Glucano.',
        rationaleEn: 'Locks in overnight comfort with Ceramides NP/AP/EOP and Beta-Glucan.',
      },
    ],
    productIds: ['prod-3', 'prod-1', 'prod-7', 'prod-2', 'prod-4'],
  },
  {
    slug: 'efeito-glass-skin-luminosidade',
    titlePt: 'Arquitetura Glass Skin: Rotina Coreana de Luminosidade & PDRN',
    titleEn: 'Glass Skin Architecture: Korean Radiance & PDRN Routine',
    seoTitlePt: 'Como Ter Glass Skin: Rotina Coreana com PDRN | Portugal',
    seoDescriptionPt:
      'Aprenda a rotina de cosmética coreana autêntica Glass Skin: dupla limpeza, Galactomyces, melhor sérum PDRN com peptídeos, ceramidas e FPS 50+.',
    skinProfilePt: 'Pele baça, desidratada ou sem elasticidade aparente',
    skinProfileEn: 'Dull, dehydrated skin seeking translucent Glass Skin bounce',
    climateNotePt:
      'Substitui rotinas excessivas de 10 passos por fórmulas sinérgicas de cosmética coreana autêntica.',
    climateNoteEn: 'Replaces complex 10-step regimens with synergistic high-craft Korean formulas.',
    summaryPt:
      'O verdadeiro efeito Glass Skin resulta de camadas finas de água e ativos condicionadores — Galactomyces 84% seguido de Sodium DNA (PDRN) 1% — que deixam a superfície macia, elástica e apta a refletir a luz naturalmente.',
    summaryEn:
      'Authentic Glass Skin comes from smooth, deeply hydrated skin layers—Galactomyces 84% followed by 1% PDRN—reflecting light naturally rather than heavy surface shine.',
    morningSteps: [
      {
        stepLabelPt: '01 · Luminosidade Fermentada',
        stepLabelEn: '01 · Fermented Radiance',
        productId: 'prod-1',
        rationalePt: 'Galactomyces 84% e Niacinamida 4% promovem aspeto translúcido e uniforme.',
        rationaleEn: 'Galactomyces 84% and Niacinamide 4% support clear, even-looking tone.',
      },
      {
        stepLabelPt: '02 · Sérum PDRN & Tripeptídeos',
        stepLabelEn: '02 · PDRN & Tripeptide Glass Serum',
        productId: 'prod-7',
        rationalePt: '1% Sodium DNA intensifica o preenchimento de hidratação e o viço acetinado.',
        rationaleEn: '1% Sodium DNA amplifies moisture plumpness and satin sheen.',
      },
      {
        stepLabelPt: '03 · Acabamento Acetinado FPS 50+',
        stepLabelEn: '03 · Satin Dew SPF 50+',
        productId: 'prod-4',
        rationalePt: 'Protege a luminosidade conquistada contra a radiação UVA/UVB diária.',
        rationaleEn: 'Protects skin luminosity against daily UVA/UVB exposure.',
      },
    ],
    eveningSteps: [
      {
        stepLabelPt: '01 · Purificação Luminosa',
        stepLabelEn: '01 · Silky Oil Cleanse',
        productId: 'prod-3',
        rationalePt: 'Óleo de Camélia e Arroz deixa a textura limpa, macia e flexível.',
        rationaleEn: 'Camellia and Rice Bran oils leave skin supple and thoroughly clean.',
      },
      {
        stepLabelPt: '02 · Sérum PDRN Noturno',
        stepLabelEn: '02 · Evening PDRN Serum',
        productId: 'prod-7',
        rationalePt: 'Repõe elasticidade aparente e conforto profundo após a limpeza.',
        rationaleEn: 'Restores apparent bounce and hydration comfort after cleansing.',
      },
      {
        stepLabelPt: '03 · Selagem Nutritiva',
        stepLabelEn: '03 · Cushion Barrier Cream',
        productId: 'prod-2',
        rationalePt: 'Mantém a pele macia e preenchida de hidratação ao acordar.',
        rationaleEn: 'Preserves supple, well-rested hydration until morning.',
      },
    ],
    productIds: ['prod-3', 'prod-1', 'prod-7', 'prod-2', 'prod-4'],
  },
  {
    slug: 'controlo-oleosidade-poros-visiveis',
    titlePt: 'Equilíbrio de Oleosidade & Textura de Poros Aparentes',
    titleEn: 'Oil Balance & Pore Texture Refinement Routine',
    seoTitlePt: 'Rotina Coreana Pele Oleosa e Poros Visíveis | Seoul Glow',
    seoDescriptionPt:
      'Rotina K-Beauty leve para pele oleosa ou com poros visíveis: limpeza em óleo emulsionável, sérum de Própolis com Niacinamida, gel de Centella e FPS fluido.',
    skinProfilePt: 'Pele oleosa ou mista com poros aparentes',
    skinProfileEn: 'Oily or combination skin with visible pore texture',
    climateNotePt: 'Texturas aquosas e não comedogénicas pensadas para verões quentes em Portugal.',
    climateNoteEn: 'Breathable aqueous textures ideal for warm Mediterranean summers.',
    summaryPt:
      'Semelhante dissolve semelhante: um óleo botânico emulsionável limpa o sebo oxidado nos poros com muito mais suavidade do que espumas alcalinas, enquanto a Niacinamida e o Própolis ajudam a manter o aspeto uniforme.',
    summaryEn:
      'Like dissolves like: an emulsifying botanical oil clears excess sebum gently while Propolis and Niacinamide refine apparent pore texture.',
    morningSteps: [
      {
        stepLabelPt: '01 · Gel Fresco de Centella',
        stepLabelEn: '01 · Fresh Centella Gel',
        productId: 'prod-6',
        rationalePt: 'Hidrata com toque seco imediato sem obstruir nem pesar.',
        rationaleEn: 'Delivers fast-absorbing hydration with a clean matte-satin feel.',
      },
      {
        stepLabelPt: '02 · Fluido Solar Ultraleve',
        stepLabelEn: '02 · Weightless UV Fluid',
        productId: 'prod-4',
        rationalePt: 'Textura aquosa não oleosa com rápida absorção.',
        rationaleEn: 'Non-greasy aqueous fluid that sets cleanly on oily skin.',
      },
    ],
    eveningSteps: [
      {
        stepLabelPt: '01 · Dupla Limpeza Emulsionável',
        stepLabelEn: '01 · Pore-Clearing Oil Emulsion',
        productId: 'prod-3',
        rationalePt: 'Emulsiona com água morna e enxagua sem deixar película oleosa.',
        rationaleEn: 'Rinses completely clean with lukewarm water.',
      },
      {
        stepLabelPt: '02 · Sérum de Própolis & Niacinamida',
        stepLabelEn: '02 · Propolis & Niacinamide Serum',
        productId: 'prod-5',
        rationalePt: 'Ajuda a suavizar a aparência dos poros e uniformizar o brilho noturno.',
        rationaleEn: 'Helps smooth the look of pores and balance evening shine.',
      },
    ],
    productIds: ['prod-3', 'prod-5', 'prod-6', 'prod-4'],
  },
];

export const SEO_INGREDIENT_GUIDES: SeoIngredientGuide[] = [
  {
    slug: 'pdrn-sodium-dna',
    namePt: 'PDRN Coreano (Sodium DNA) & Tripeptídeos',
    nameEn: 'Korean PDRN (Sodium DNA) & Tripeptides',
    inciName: 'Sodium DNA, Copper Tripeptide-1, Acetyl Hexapeptide-8',
    originCategoryPt: 'Biotecnologia Cosmética de Elasticidade Aparente',
    originCategoryEn: 'Korean Biotech Apparent-Bounce Complex',
    seoTitlePt: 'PDRN (Sodium DNA) na Cosmética Coreana: Guia INCI | Seoul Glow',
    seoDescriptionPt:
      'Descubra para que serve o PDRN (Sodium DNA) na cosmética coreana autêntica e como escolher o melhor sérum PDRN em Portugal para efeito Glass Skin.',
    whatItDoesPt:
      'Na cosmética coreana autêntica de uso tópico, o Sodium DNA (PDRN purificado de grau cosmético) funciona como um biopolímero humectante de alta afinidade que retém hidratação à superfície, suaviza linhas finas de secura e melhora a sensação de elasticidade aparente.',
    whatItDoesEn:
      'In authentic topical Korean skincare, purified cosmetic-grade Sodium DNA (PDRN) acts as a moisture-binding biopolymer that cushions dry fine lines and supports supple apparent elasticity.',
    idealSkinProfilesPt: 'Pele desidratada, baça, com perda de viço ou tendência a sensibilidade.',
    idealSkinProfilesEn: 'Dehydrated, dull, tired-looking, or sensitive-leaning skin.',
    pairsWellWithPt: 'Galactomyces, Niacinamida (4%), Ceramidas NP/AP/EOP, Pantenol e FPS 50+.',
    pairsWellWithEn: 'Galactomyces, Niacinamide (4%), Ceramides NP/AP/EOP, Panthenol, and SPF 50+.',
    cautionNotePt:
      'Uso exclusivamente tópico cosmético. Excelente tolerância diária de manhã e à noite; fazer teste de 24 h no antebraço.',
    cautionNoteEn:
      'Strictly for topical cosmetic application. Gentle for AM and PM daily use; patch test 24h prior.',
    productIds: ['prod-7'],
  },
  {
    slug: 'galactomyces',
    namePt: 'Galactomyces (Fermento Botânico)',
    nameEn: 'Galactomyces Ferment Filtrate',
    inciName: 'Galactomyces Ferment Filtrate',
    originCategoryPt: 'Biotecnologia de Fermentação Coreana',
    originCategoryEn: 'Korean Fermentation Cosmetics',
    seoTitlePt: 'Galactomyces na Skincare Coreana: Para Que Serve | Seoul Glow',
    seoDescriptionPt:
      'Descubra como o Galactomyces Ferment Filtrate hidrata, ilumina e melhora a textura aparente da pele na rotina K-Beauty. Guia INCI em Portugal.',
    whatItDoesPt:
      'Obtido por fermentação controlada, apresenta baixo peso molecular que facilita a absorção superficial rápida, ajudando a manter a pele hidratada, macia e com luminosidade translúcida.',
    whatItDoesEn:
      'A nutrient-dense fermented filtrate prized in Korean essences for rapid surface absorption, weightless hydration, and translucent radiance.',
    idealSkinProfilesPt: 'Pele baça, desidratada, mista, seca ou sensível.',
    idealSkinProfilesEn: 'Dull, dehydrated, combination, dry, or sensitive skin.',
    pairsWellWithPt: 'Sodium DNA (PDRN), Niacinamida, Ácido Hialurónico, Pantenol e Ceramidas.',
    pairsWellWithEn: 'Sodium DNA (PDRN), Niacinamide, Hyaluronic Acid, Panthenol, and Ceramides.',
    cautionNotePt: 'Excelente tolerância diária de manhã e à noite. Fazer teste de tolerância 24 h antes.',
    cautionNoteEn: 'Suitable for morning and evening use; patch test 24h prior.',
    productIds: ['prod-1'],
  },
  {
    slug: 'centella-asiatica',
    namePt: 'Centella Asiatica & Madecassoside',
    nameEn: 'Centella Asiatica & Madecassoside',
    inciName: 'Centella Asiatica Extract / Leaf Water / Madecassoside',
    originCategoryPt: 'Extrato Botânico Calmante (Cica)',
    originCategoryEn: 'Soothing Botanical Cica Complex',
    seoTitlePt: 'Centella Asiatica (Cica) na Cosmética Coreana | Seoul Glow',
    seoDescriptionPt:
      'Saiba porque a Centella Asiatica e o Madecassoside são os ativos favoritos da K-Beauty para suavizar a pele e reforçar a sensação de conforto.',
    whatItDoesPt:
      'Conhecida na Coreia como Cica, ajuda a apaziguar a sensação de desconforto cosmético provocada pelo vento, frio ou limpeza excessiva, deixando a pele suave e equilibrada.',
    whatItDoesEn:
      'Known as Cica in Korean skincare, it comforts dry or weather-exposed skin while supporting a calm, balanced complexion.',
    idealSkinProfilesPt: 'Pele com tendência a sensibilidade, pele mista ou exposta ao clima.',
    idealSkinProfilesEn: 'Sensitive-leaning, combination, or weather-stressed skin.',
    pairsWellWithPt: 'Ceramidas, PDRN, Beta-Glucano, Pantenol e Protetor Solar FPS 50+.',
    pairsWellWithEn: 'Ceramides, PDRN, Beta-Glucan, Panthenol, and daily SPF 50+.',
    cautionNotePt: 'Prefira fórmulas sem óleos essenciais se tiver pele muito reativa.',
    cautionNoteEn: 'Choose essential-oil-free formulas if your skin is highly reactive.',
    productIds: ['prod-2', 'prod-6', 'prod-7'],
  },
  {
    slug: 'ceramidas',
    namePt: 'Ceramidas Biomiméticas (NP, AP, EOP)',
    nameEn: 'Biomimetic Ceramides (NP, AP, EOP)',
    inciName: 'Ceramide NP, Ceramide AP, Ceramide EOP',
    originCategoryPt: 'Lípidos de Conforto da Barreira',
    originCategoryEn: 'Barrier-Supporting Lipids',
    seoTitlePt: 'Ceramidas na Rotina Coreana: Conforto da Barreira | Seoul Glow',
    seoDescriptionPt:
      'Como as Ceramidas NP, AP e EOP ajudam a manter a hidratação e a sensação de barreira cutânea confortável em pele seca, normal ou sensível.',
    whatItDoesPt:
      'Lípidos idênticos aos naturalmente presentes na superfície da pele que ajudam a reduzir a sensação de secura e a manter o toque macio e flexível durante todo o dia.',
    whatItDoesEn:
      'Skin-identical lipids that lock in moisture and maintain a supple, comfortable surface feel.',
    idealSkinProfilesPt: 'Pele seca, desidratada, sensível ou em climas frios/secos.',
    idealSkinProfilesEn: 'Dry, dehydrated, sensitive, or winter-exposed skin.',
    pairsWellWithPt: 'Sodium DNA (PDRN), Colesterol, Fitoesfingosina, Pantenol e Galactomyces.',
    pairsWellWithEn: 'Sodium DNA (PDRN), Cholesterol, Phytosphingosine, Panthenol, and Galactomyces.',
    cautionNotePt: 'Aplicar como último passo noturno (ou antes do FPS de manhã) para selar a água.',
    cautionNoteEn: 'Apply over damp essence and serum layers to seal in moisture.',
    productIds: ['prod-2'],
  },
  {
    slug: 'niacinamida',
    namePt: 'Niacinamida (Vitamina B3)',
    nameEn: 'Niacinamide (Vitamin B3)',
    inciName: 'Niacinamide',
    originCategoryPt: 'Vitamina Multifuncional Iluminadora',
    originCategoryEn: 'Multi-Benefit Brightening Vitamin',
    seoTitlePt: 'Niacinamida Coreana 2% a 4%: Poros e Luminosidade | Seoul Glow',
    seoDescriptionPt:
      'Porque a cosmética coreana autêntica prefere concentrações equilibradas de Niacinamida (2%–4%) para iluminar o tom e suavizar poros sem irritar.',
    whatItDoesPt:
      'Ao contrário de concentrações excessivas de 10%–20% que podem causar desconforto, a escola coreana utiliza 2% a 4% para uniformizar o aspeto do tom e equilibrar a oleosidade com elevada suavidade.',
    whatItDoesEn:
      'Korean formulations favor balanced 2%–4% concentrations to refine apparent pores and brighten skin tone comfortably without harshness.',
    idealSkinProfilesPt: 'Todos os tipos de pele, especialmente mista, oleosa ou baça.',
    idealSkinProfilesEn: 'All skin types, especially combination, oily, or dull complexions.',
    pairsWellWithPt: 'PDRN (Sodium DNA), Galactomyces, Própolis, Ácido Hialurónico e Filtros UV.',
    pairsWellWithEn: 'PDRN (Sodium DNA), Galactomyces, Propolis, Hyaluronic Acid, and UV filters.',
    cautionNotePt: 'Pode ser integrada de manhã e à noite sem fotossensibilização.',
    cautionNoteEn: 'Non-photosensitizing; suitable for both AM and PM routines.',
    productIds: ['prod-1', 'prod-7', 'prod-5', 'prod-4'],
  },
  {
    slug: 'propolis',
    namePt: 'Extrato de Própolis & Óleo de Tamanu',
    nameEn: 'Propolis Extract & Tamanu Oil',
    inciName: 'Propolis Extract, Calophyllum Inophyllum Seed Oil',
    originCategoryPt: 'Ativo Botânico Iluminador & Equilibrante',
    originCategoryEn: 'Balancing Botanical Radiance Active',
    seoTitlePt: 'Sérum de Própolis Coreano: Luminosidade em Pele Mista | Seoul Glow',
    seoDescriptionPt:
      'O ingrediente clássico da cosmética coreana autêntica para dar viço saudável e suavizar a aparência dos poros em pele mista ou oleosa.',
    whatItDoesPt:
      'Proporciona nutrição leve antioxidante e um acabamento luminoso equilibrado, ideal para quem procura o efeito Glass Skin em pele mista ou com tendência oleosa.',
    whatItDoesEn:
      'Provides lightweight antioxidant nourishment and balanced honey-like radiance for combination skin.',
    idealSkinProfilesPt: 'Pele mista, oleosa ou com textura irregular.',
    idealSkinProfilesEn: 'Combination, oily, or uneven-textured skin.',
    pairsWellWithPt: 'Niacinamida, Pantenol e limpeza botânica emulsionável.',
    pairsWellWithEn: 'Niacinamide, Panthenol, and gentle oil cleansing.',
    cautionNotePt: 'Evitar em caso de alergia conhecida a derivados apícolas (própolis/mel).',
    cautionNoteEn: 'Avoid if you have known allergies to bee products (propolis/honey).',
    productIds: ['prod-5'],
  },
  {
    slug: 'filtros-uv-coreanos-fps50',
    namePt: 'Filtros UV Fotoestáveis & Seiva de Bétula',
    nameEn: 'Next-Gen Photostable UV Filters & Birch Sap',
    inciName:
      'Diethylamino Hydroxybenzoyl Hexyl Benzoate (Uvinul A Plus), Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine (Tinosorb S), Betula Platyphylla Japonica Juice',
    originCategoryPt: 'Fotoproteção Diária Invisível FPS 50+ PA++++',
    originCategoryEn: 'Invisible Daily Broad-Spectrum SPF 50+ PA++++',
    seoTitlePt: 'Protetor Solar Coreano FPS 50+ Sem Marcas Brancas | Seoul Glow',
    seoDescriptionPt:
      'Entenda porque os protetores solares coreanos com Uvinul A Plus, Tinosorb S e Seiva de Bétula têm textura de sérum invisível sem esfarelar.',
    whatItDoesPt:
      'Combina filtros orgânicos fotoestáveis aprovados na União Europeia com Seiva de Bétula hidratante, criando um filme protetor FPS 50+ PA++++ impercetível que não deixa rasto branco.',
    whatItDoesEn:
      'Pairs EU-approved photostable UV filters with hydrating Birch Sap for an undetectable, zero-white-cast daily shield.',
    idealSkinProfilesPt: 'Todos os fototipos, inclusive tons de pele morenos/escuros e uso sob maquilhagem.',
    idealSkinProfilesEn: 'All skin tones and types, wearing seamlessly beneath makeup.',
    pairsWellWithPt: 'Essências hidratantes, Sérum PDRN, Niacinamida, Ceramidas e maquilhagem.',
    pairsWellWithEn: 'Hydrating essences, PDRN Serum, Niacinamide, Ceramides, and foundation.',
    cautionNotePt: 'Aplicar a regra dos 2 dedos todas as manhãs e reaplicar a cada 2 h de exposição solar.',
    cautionNoteEn: 'Apply two finger-lengths every morning and reapply every 2 hours outdoors.',
    productIds: ['prod-4'],
  },
];

export const SEO_FAQS: SeoFaqItem[] = [
  {
    id: 'cpnp-eu-authenticity',
    questionPt: 'Os produtos de cosmética coreana autêntica da Seoul Glow cumprem o Regulamento da União Europeia?',
    answerPt:
      'Sim. Comercializamos cosmética coreana autêntica destinada ao mercado português e europeu com transparência total da lista INCI, indicação do país de origem (Coreia do Sul), volume nominal, validade após abertura (PAO), precauções em português e identificação de notificação CPNP quando verificada.',
    questionEn: 'Do Seoul Glow authentic K-Beauty products comply with EU Cosmetics Regulation (EC) 1223/2009?',
    answerEn:
      'Yes. Every formulation displays full INCI ingredient disclosure, country of origin (South Korea), nominal volume, PAO period, usage precautions, and verified CPNP notification data.',
  },
  {
    id: 'best-pdrn-serum-guide',
    questionPt: 'Como escolher o melhor sérum PDRN dentro de uma rotina coreana Glass Skin?',
    answerPt:
      'Procure uma fórmula tópica com concentração transparente de Sodium DNA (como o PDRN Peptide Glass Serum 1%), combinada com peptídeos biomiméticos, Niacinamida equilibrada (2%–4%), ausência de fragrância sintética e registo europeu CPNP verificado.',
    questionEn: 'How do I choose the best Korean PDRN serum for a Glass Skin routine?',
    answerEn:
      'Look for transparent cosmetic-grade Sodium DNA concentration (such as 1% in PDRN Peptide Glass Serum), paired with biomimetic peptides, balanced 2%–4% Niacinamide, zero synthetic fragrance, and verified EU CPNP registration.',
  },
  {
    id: '4-step-vs-10-step',
    questionPt: 'Preciso mesmo de 10 passos para ter resultados com uma rotina coreana (Glass Skin)?',
    answerPt:
      'Não. O design moderno de cuidados coreanos privilegia 4 a 5 passos consistentes e bem aplicados: limpeza botânica emulsionável à noite, essência ou sérum hidratante sobre pele húmida, creme ou gel adaptado ao perfil lipídico e protetor solar FPS 50+ PA++++ todas as manhãs.',
    questionEn: 'Do I really need a 10-step Korean routine to achieve Glass Skin?',
    answerEn:
      'No. Modern Korean routines achieve superior consistency with 4–5 purposeful steps: emulsifying oil cleanse at night, press-applied hydrating essence/serum, barrier-matched moisturizer, and daily SPF 50+ PA++++.',
  },
  {
    id: 'shipping-portugal-eu',
    questionPt: 'Qual o prazo de entrega e o valor dos portes para Portugal Continental, Ilhas e UE?',
    answerPt:
      'As encomendas para Portugal e União Europeia têm expedição estimada entre 2 a 5 dias úteis, com todos os preços em Euros (€) já com IVA incluído à taxa legal em vigor e sem taxas alfandegárias surpresa. Os portes são gratuitos em compras iguais ou superiores a €75,00.',
    questionEn: 'What are delivery times and shipping rates for Portugal and the European Union?',
    answerEn:
      'Orders across Portugal and the EU arrive within 2–5 business days with VAT included and zero surprise customs fees. Complimentary shipping applies to orders of €75.00 or more.',
  },
  {
    id: 'ai-skin-analysis-privacy',
    questionPt: 'Como funciona a Análise Facial de Pele com IA e o que acontece à minha fotografia?',
    answerPt:
      'A nossa ferramenta estima sinais cosméticos visuais observáveis (brilho na Zona T, hidratação superficial aparente, textura e vermelhidão aparente) e valida consigo as suas respostas para sugerir uma rotina personalizada. A fotografia não é usada para identificação facial biométrica, não é guardada em servidores ou bases de dados da Seoul Glow e apenas é processada temporariamente via API confidencial para esta análise.',
    questionEn: 'How does the AI Facial Skin Analysis work and is my photo stored?',
    answerEn:
      'Our cosmetic advisor estimates observable visual skin signs and combines them with your answers to suggest a routine. Photos are never used for facial biometric identification, never stored on Seoul Glow servers or databases, and processed ephemerally.',
  },
  {
    id: 'returns-portugal-14-days',
    questionPt: 'Como funcionam as trocas e o direito de livre resolução de 14 dias em Portugal?',
    answerPt:
      'Nos termos do Decreto-Lei n.º 24/2014, dispõe de 14 dias seguidos após a receção da encomenda para exercer o direito de livre resolução em produtos cosméticos intactos, não abertos e com o selo higiénico de origem preservado, através do contacto de apoio ao cliente.',
    questionEn: 'What is your 14-day return policy under Portuguese and EU consumer law?',
    answerEn:
      'In accordance with Decree-Law No. 24/2014, customers have 14 calendar days from delivery to return unopened, factory-sealed cosmetic products for a full refund.',
  },
];

const PRODUCT_SLUG_ALIASES: Record<string, string> = {
  'protetor-solar-coreano': 'prod-4',
  'serum-pdrn-coreano': 'prod-7',
  'oleo-limpeza-coreano': 'prod-3',
  'essencia-galactomyces': 'prod-1',
  'creme-ceramidas-coreano': 'prod-2',
};

const ROUTINE_SLUG_ALIASES: Record<string, string> = {
  'pele-mista-desidratada-clima-portugues': 'pele-mista-desidratada',
  'pele-sensivel': 'pele-sensivel-barreira-cutanea',
  'pele-sensivel-vermelhidao-conforto-barreira': 'pele-sensivel-barreira-cutanea',
  'pele-oleosa': 'controlo-oleosidade-poros-visiveis',
  'pele-oleosa-poros-dilatados': 'controlo-oleosidade-poros-visiveis',
  'pele-madura-pdrn': 'efeito-glass-skin-luminosidade',
  'pele-madura-firmeza-luminosidade-pdrn': 'efeito-glass-skin-luminosidade',
};

const INGREDIENT_SLUG_ALIASES: Record<string, string> = {
  'niacinamida-4-por-cento': 'niacinamida',
  'centella-asiatica-cica': 'centella-asiatica',
  cica: 'centella-asiatica',
  pdrn: 'pdrn-sodium-dna',
  'pdrn-polinucleotidos-coreanos': 'pdrn-sodium-dna',
  'galactomyces-ferment-filtrate': 'galactomyces',
  'ceramidas-np-ap-eop': 'ceramidas',
};

export function getSeoProductById(productId: string): SeoProductEntry | undefined {
  return SEO_PRODUCTS.find((p) => p.id === productId);
}

export function getSeoProductBySlug(slug: string): SeoProductEntry | undefined {
  const clean = slug.trim().toLowerCase();
  const aliasedId = PRODUCT_SLUG_ALIASES[clean];
  if (aliasedId) {
    return SEO_PRODUCTS.find((p) => p.id === aliasedId);
  }
  return SEO_PRODUCTS.find((p) => p.slug === clean || p.id.toLowerCase() === clean);
}

export function getSeoRoutineBySlug(slug: string): SeoRoutineGuide | undefined {
  const clean = slug.trim().toLowerCase();
  const direct = SEO_ROUTINE_GUIDES.find((r) => r.slug === clean);
  if (direct) return direct;
  const resolvedSlug = ROUTINE_SLUG_ALIASES[clean];
  return resolvedSlug ? SEO_ROUTINE_GUIDES.find((r) => r.slug === resolvedSlug) : undefined;
}

export function getSeoIngredientBySlug(slug: string): SeoIngredientGuide | undefined {
  const clean = slug.trim().toLowerCase();
  const direct = SEO_INGREDIENT_GUIDES.find((i) => i.slug === clean);
  if (direct) return direct;
  const resolvedSlug = INGREDIENT_SLUG_ALIASES[clean];
  return resolvedSlug ? SEO_INGREDIENT_GUIDES.find((i) => i.slug === resolvedSlug) : undefined;
}

export interface ProductMetaTagsPayload {
  brand: string;
  availability: 'in stock' | 'out of stock';
  condition: 'new';
  priceAmount: string;
  priceCurrency: 'EUR';
  retailerItemId: string;
  category: string;
  volume: string;
  twitterLabel1: string;
  twitterData1: string;
  twitterLabel2: string;
  twitterData2: string;
}

export interface ResolvedSeoMetadata {
  routeKind:
    | 'home'
    | 'product'
    | 'routine'
    | 'ingredient'
    | 'guide'
    | 'analysis'
    | 'course'
    | 'notfound';
  isNotFound?: boolean;
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  canonicalUrl: string;
  ogType: 'website' | 'product' | 'article';
  ogImageUrl: string;
  ogImageAlt: string;
  priceAmount?: string;
  priceCurrency?: string;
  productMeta?: ProductMetaTagsPayload;
  jsonLdGraph: Record<string, unknown>;
  matchedSlug?: string;
  matchedProductId?: string;
}

function buildMerchantOfferPolicies(baseUrl: string, priceEur: number) {
  const qualifiesFreeShipping = priceEur >= SEO_COMPANY_IDENTITY.freeShippingThresholdEur;
  const shippingRateValue = qualifiesFreeShipping
    ? '0.00'
    : SEO_COMPANY_IDENTITY.standardShippingEur.toFixed(2);

  return {
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: shippingRateValue,
        currency: 'EUR',
      },
      freeShippingThreshold: {
        '@type': 'MonetaryAmount',
        value: SEO_COMPANY_IDENTITY.freeShippingThresholdEur.toFixed(2),
        currency: 'EUR',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'PT',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 1,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 2,
          maxValue: 5,
          unitCode: 'DAY',
        },
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'PT',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: SEO_COMPANY_IDENTITY.returnWindowDays,
      returnMethod: 'https://schema.org/ReturnByMail',
      returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
      merchantReturnLink: `${baseUrl}/#politica-devolucoes`,
    },
  };
}

function buildStoreOrganizationNode(baseUrl: string) {
  return {
    '@type': ['OnlineStore', 'Organization'],
    '@id': `${baseUrl}/#organization`,
    name: SEO_COMPANY_IDENTITY.brandName,
    legalName: SEO_COMPANY_IDENTITY.legalName,
    taxID: SEO_COMPANY_IDENTITY.nif,
    vatID: SEO_COMPANY_IDENTITY.vatId,
    url: `${baseUrl}/`,
    logo: `${baseUrl}/logo-icon.svg`,
    image: `${baseUrl}/og-seoul-glow.jpg`,
    email: SEO_COMPANY_IDENTITY.supportEmail,
    priceRange: '€€',
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Cartão de Crédito, Multibanco, MB WAY, Apple Pay, Google Pay',
    areaServed: [
      { '@type': 'Country', name: 'Portugal' },
      { '@type': 'GeoShape', name: 'União Europeia' },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: SEO_COMPANY_IDENTITY.streetAddress,
      postalCode: SEO_COMPANY_IDENTITY.postalCode,
      addressLocality: SEO_COMPANY_IDENTITY.locality,
      addressCountry: SEO_COMPANY_IDENTITY.countryCode,
    },
  };
}

function buildHowToNode(baseUrl: string) {
  return {
    '@type': 'HowTo',
    '@id': `${baseUrl}/guia-glass-skin#howto`,
    name: 'Como Aplicar uma Rotina de Cosmética Coreana Autêntica Glass Skin em 4 Passos',
    description:
      'Guia instrucional passo a passo para aplicar cosmética coreana autêntica por ordem de viscosidade: emulsão de óleo, essência/sérum por pressão palmar, creme de barreira e regra dos 2 dedos de FPS 50+.',
    totalTime: 'PT3M',
    inLanguage: 'pt-PT',
    image: `${baseUrl}/og-seoul-glow.jpg`,
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Emulsão Botânica a Seco (Noite)',
        text: 'Massajar 1 a 2 doses de óleo de limpeza sobre o rosto seco durante 30 segundos, adicionar água morna para emulsionar numa textura leitosa e enxaguar.',
        url: `${baseUrl}/guia-glass-skin#passo-01`,
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Hidratação por Pressão sobre Pele Húmida',
        text: 'Nos primeiros 10 segundos após lavar o rosto, pressionar 2 a 3 gotas de essência hidratante e sérum PDRN com as palmas das mãos, sem arrastar.',
        url: `${baseUrl}/guia-glass-skin#passo-02`,
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Selagem de Conforto da Barreira',
        text: 'Aquecer o equivalente a uma ervilha de creme de ceramidas ou gel de Centella entre as pontas dos dedos e selar bochechas, pescoço e Zona T.',
        url: `${baseUrl}/guia-glass-skin#passo-03`,
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Escudo Solar Diário (Regra dos 2 Dedos)',
        text: 'De manhã, aplicar duas linhas completas de protetor solar fluido FPS 50+ PA++++ no rosto, contorno ocular e pescoço 15 minutos antes de sair.',
        url: `${baseUrl}/guia-glass-skin#passo-04`,
      },
    ],
  };
}

function buildFaqNode(baseUrl: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${baseUrl}/#faq`,
    inLanguage: 'pt-PT',
    mainEntity: SEO_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.questionPt,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answerPt,
      },
    })),
  };
}

function buildProductFaqNode(product: SeoProductEntry, canonicalUrl: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    inLanguage: 'pt-PT',
    mainEntity: product.faqs.map((item) => ({
      '@type': 'Question',
      name: item.questionPt,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answerPt,
      },
    })),
  };
}

export function buildProductSchemaNode(
  product: SeoProductEntry,
  baseUrl: string,
  includeFullDetails = false
) {
  const productUrl = `${baseUrl}/produto/${product.slug}`;
  const imageUrl = `${baseUrl}/og-product/${product.id}.jpg`;

  const additionalProperty: Record<string, unknown>[] = [
    {
      '@type': 'PropertyValue',
      name: 'Origem',
      value: 'Coreia do Sul (Cosmética Coreana Autêntica)',
    },
    {
      '@type': 'PropertyValue',
      name: 'Conteúdo Nominal',
      value: product.volume,
    },
    {
      '@type': 'PropertyValue',
      name: 'Validade Após Abertura (PAO)',
      value: product.paoMonths,
    },
    {
      '@type': 'PropertyValue',
      name: 'Ativos-Chave',
      value: product.keyActivesPt.join(', '),
    },
    {
      '@type': 'PropertyValue',
      name: 'Lista INCI Completa',
      value: product.inciList,
    },
    {
      '@type': 'PropertyValue',
      name: 'Adequado a Pele Sensível',
      value: product.sensitiveSafe ? 'Sim' : 'Recomendado teste de tolerância prévio (24 h)',
    },
  ];

  if (product.cpnpNumber && product.responsiblePersonEU) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Notificação CPNP União Europeia',
      value: `${product.cpnpNumber} (${product.responsiblePersonEU})`,
    });
  }

  const relatedRefs = includeFullDetails
    ? product.relatedProductIds
        .map((relId) => getSeoProductById(relId))
        .filter((rel): rel is SeoProductEntry => Boolean(rel))
        .map((rel) => ({
          '@type': 'Product',
          '@id': `${baseUrl}/produto/${rel.slug}#product`,
          name: `${rel.brand} — ${rel.name}`,
          url: `${baseUrl}/produto/${rel.slug}`,
        }))
    : undefined;

  return {
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    url: productUrl,
    mainEntityOfPage: productUrl,
    inLanguage: 'pt-PT',
    sku: product.sku,
    mpn: product.mpn,
    productID: product.sku,
    name: product.name,
    alternateName: product.seoHeadlinePt,
    description: includeFullDetails
      ? product.seoLongDescriptionPt.join(' ')
      : product.seoDescriptionPt,
    disambiguatingDescription: product.seoDescriptionPt,
    keywords: product.seoKeywordsPt.join(', '),
    image: [imageUrl],
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    category: product.categoryLabelPt,
    size: product.volume,
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Coreia do Sul',
    },
    audience: {
      '@type': 'PeopleAudience',
      audienceType: product.targetSkinTypesPt.join(', '),
    },
    positiveNotes: {
      '@type': 'ItemList',
      itemListElement: product.seoHighlightsPt.map((note, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: note,
      })),
    },
    additionalProperty,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: (product.rating ?? 0).toFixed(1),
      reviewCount: product.reviewCount,
      bestRating: '5',
      worstRating: '1',
    },
    review: product.reviews.map((rev) => ({
      '@type': 'Review',
      inLanguage: 'pt-PT',
      author: {
        '@type': 'Person',
        name: `${rev.author} (${rev.cityPt})`,
      },
      datePublished: rev.datePublished,
      reviewBody: rev.bodyPt,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(rev.ratingValue),
        bestRating: '5',
        worstRating: '1',
      },
    })),
    offers: {
      '@type': 'Offer',
      '@id': `${productUrl}#offer`,
      url: productUrl,
      priceCurrency: 'EUR',
      price: product.priceEur.toFixed(2),
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@id': `${baseUrl}/#organization`,
      },
      ...buildMerchantOfferPolicies(baseUrl, product.priceEur),
    },
    ...(relatedRefs && relatedRefs.length > 0 ? { isRelatedTo: relatedRefs } : {}),
  };
}

const DEFAULT_HOME_KEYWORDS = [
  'cosmética coreana autêntica',
  'melhor sérum PDRN',
  'skincare coreana Portugal',
  'rotina glass skin',
  'protetor solar coreano FPS 50+',
  'essência galactomyces',
  'creme de ceramidas coreano',
  'análise facial de pele com IA',
].join(', ');

export function resolveSeoRouteMetadata(
  rawPathname: string,
  rawBaseUrl: string
): ResolvedSeoMetadata {
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  const cleanPath = (rawPathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const lowerPath = cleanPath.toLowerCase();

  const orgNode = buildStoreOrganizationNode(baseUrl);
  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: `${baseUrl}/`,
    name: SEO_COMPANY_IDENTITY.siteName,
    inLanguage: 'pt-PT',
    publisher: { '@id': `${baseUrl}/#organization` },
  };

  const editorialAuthorNode = {
    '@type': 'Organization',
    name: SEO_EDITORIAL_GOVERNANCE.authorNamePt,
    url: `${baseUrl}/`,
  };

  // 1. Product Detail Page Deep Link: /produto/:slug or /produtos/:slug
  if (lowerPath.startsWith('/produto/') || lowerPath.startsWith('/produtos/')) {
    const slug = lowerPath.startsWith('/produtos/')
      ? lowerPath.slice('/produtos/'.length)
      : lowerPath.slice('/produto/'.length);
    const product = getSeoProductBySlug(slug);
    if (product) {
      const canonicalPath = `/produto/${product.slug}`;
      const canonicalUrl = `${baseUrl}${canonicalPath}`;
      const ogImageUrl = `${baseUrl}/og-product/${product.id}.jpg`;
      const availabilityLabel = product.inStock ? 'in stock' : 'out of stock';
      const formattedEur = product.priceEur.toFixed(2);

      return {
        routeKind: 'product',
        title: product.seoTitlePt,
        description: product.seoDescriptionPt,
        keywords: product.seoKeywordsPt.join(', '),
        canonicalPath,
        canonicalUrl,
        ogType: 'product',
        ogImageUrl,
        ogImageAlt: product.imageAltPt,
        priceAmount: formattedEur,
        priceCurrency: 'EUR',
        productMeta: {
          brand: product.brand,
          availability: availabilityLabel,
          condition: 'new',
          priceAmount: formattedEur,
          priceCurrency: 'EUR',
          retailerItemId: product.sku,
          category: product.categoryLabelPt,
          volume: product.volume,
          twitterLabel1: 'Preço (IVA incl.)',
          twitterData1: `€${formattedEur} EUR · ${product.volume}`,
          twitterLabel2: 'Origem & Envio UE',
          twitterData2: 'Coreia do Sul · 2–5 dias úteis PT/UE',
        },
        matchedSlug: product.slug,
        matchedProductId: product.id,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            websiteNode,
            {
              '@type': 'BreadcrumbList',
              '@id': `${canonicalUrl}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Seoul Glow', item: `${baseUrl}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: product.categoryLabelPt,
                  item: `${baseUrl}/#colecao`,
                },
                { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
              ],
            },
            buildProductSchemaNode(product, baseUrl, true),
            buildProductFaqNode(product, canonicalUrl),
          ],
        },
      };
    }
  }

  // 2. Routine Guide Deep Link: /rotina/:slug or /rotinas/:slug
  if (lowerPath.startsWith('/rotina/') || lowerPath.startsWith('/rotinas/')) {
    const slug = lowerPath.startsWith('/rotinas/')
      ? lowerPath.slice('/rotinas/'.length)
      : lowerPath.slice('/rotina/'.length);
    const routine = getSeoRoutineBySlug(slug);
    if (routine) {
      const canonicalPath = `/rotina/${routine.slug}`;
      const canonicalUrl = `${baseUrl}${canonicalPath}`;
      const routineProducts = routine.productIds
        .map((id) => getSeoProductById(id))
        .filter((p): p is SeoProductEntry => Boolean(p));

      return {
        routeKind: 'routine',
        title: routine.seoTitlePt,
        description: routine.seoDescriptionPt,
        keywords: `${routine.titlePt.toLowerCase()}, cosmética coreana autêntica, rotina k-beauty Portugal`,
        canonicalPath,
        canonicalUrl,
        ogType: 'article',
        ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
        ogImageAlt: `${routine.titlePt} — Seoul Glow Cosmética Coreana Autêntica`,
        matchedSlug: routine.slug,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            websiteNode,
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Seoul Glow', item: `${baseUrl}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Guias de Rotina K-Beauty',
                  item: `${baseUrl}/#enciclopedia-kbeauty`,
                },
                { '@type': 'ListItem', position: 3, name: routine.titlePt, item: canonicalUrl },
              ],
            },
            {
              '@type': 'Article',
              headline: routine.titlePt,
              description: routine.seoDescriptionPt,
              inLanguage: 'pt-PT',
              datePublished: '2026-09-01',
              dateModified: SEO_EDITORIAL_GOVERNANCE.lastReviewedIso,
              author: editorialAuthorNode,
              publisher: { '@id': `${baseUrl}/#organization` },
              mainEntityOfPage: canonicalUrl,
              image: `${baseUrl}/og-seoul-glow.jpg`,
              citation: SEO_EDITORIAL_GOVERNANCE.regulatorySources.map((s) => s.url),
            },
            {
              '@type': 'ItemList',
              name: routine.titlePt,
              itemListElement: routineProducts.map((p, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                item: buildProductSchemaNode(p, baseUrl, false),
              })),
            },
          ],
        },
      };
    }
  }

  // 3. Ingredient Guide Deep Link: /ingrediente/:slug or /ingredientes/:slug
  if (lowerPath.startsWith('/ingrediente/') || lowerPath.startsWith('/ingredientes/')) {
    const slug = lowerPath.startsWith('/ingredientes/')
      ? lowerPath.slice('/ingredientes/'.length)
      : lowerPath.slice('/ingrediente/'.length);
    const ingredient = getSeoIngredientBySlug(slug);
    if (ingredient) {
      const canonicalPath = `/ingrediente/${ingredient.slug}`;
      const canonicalUrl = `${baseUrl}${canonicalPath}`;
      const linkedProducts = ingredient.productIds
        .map((id) => getSeoProductById(id))
        .filter((p): p is SeoProductEntry => Boolean(p));

      return {
        routeKind: 'ingredient',
        title: ingredient.seoTitlePt,
        description: ingredient.seoDescriptionPt,
        keywords: `${ingredient.namePt.toLowerCase()}, ${ingredient.inciName}, cosmética coreana autêntica, glossário INCI`,
        canonicalPath,
        canonicalUrl,
        ogType: 'article',
        ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
        ogImageAlt: `${ingredient.namePt} (${ingredient.inciName}) na cosmética coreana autêntica`,
        matchedSlug: ingredient.slug,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            websiteNode,
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Seoul Glow', item: `${baseUrl}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Glossário INCI K-Beauty',
                  item: `${baseUrl}/#enciclopedia-kbeauty`,
                },
                { '@type': 'ListItem', position: 3, name: ingredient.namePt, item: canonicalUrl },
              ],
            },
            {
              '@type': 'Article',
              headline: `${ingredient.namePt} (${ingredient.inciName})`,
              description: ingredient.seoDescriptionPt,
              inLanguage: 'pt-PT',
              datePublished: '2026-09-01',
              dateModified: SEO_EDITORIAL_GOVERNANCE.lastReviewedIso,
              author: editorialAuthorNode,
              publisher: { '@id': `${baseUrl}/#organization` },
              mainEntityOfPage: canonicalUrl,
              image: `${baseUrl}/og-seoul-glow.jpg`,
              citation: SEO_EDITORIAL_GOVERNANCE.regulatorySources.map((s) => s.url),
            },
            ...linkedProducts.map((p) => buildProductSchemaNode(p, baseUrl, false)),
          ],
        },
      };
    }
  }

  // 4. Pillar Practical Guides Deep Link: /guias/:slug or /guia/:slug
  if (lowerPath.startsWith('/guias/') || lowerPath.startsWith('/guia/')) {
    const slug = lowerPath.startsWith('/guias/')
      ? lowerPath.slice('/guias/'.length)
      : lowerPath.slice('/guia/'.length);
    const guide = getSeoPillarGuideBySlug(slug);
    if (guide) {
      const canonicalPath = `/guias/${guide.slug}`;
      const canonicalUrl = `${baseUrl}${canonicalPath}`;
      const linkedProducts = guide.productIds
        .map((id) => getSeoProductById(id))
        .filter((p): p is SeoProductEntry => Boolean(p));

      return {
        routeKind: 'guide',
        title: guide.seoTitlePt,
        description: guide.seoDescriptionPt,
        keywords: guide.seoKeywordsPt.join(', '),
        canonicalPath,
        canonicalUrl,
        ogType: 'article',
        ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
        ogImageAlt: guide.imageAltPt,
        matchedSlug: guide.slug,
        jsonLdGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            websiteNode,
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Seoul Glow', item: `${baseUrl}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Guias Práticos K-Beauty PT/UE',
                  item: `${baseUrl}/#enciclopedia-kbeauty`,
                },
                { '@type': 'ListItem', position: 3, name: guide.h1Pt, item: canonicalUrl },
              ],
            },
            {
              '@type': 'Article',
              '@id': `${canonicalUrl}#article`,
              headline: guide.h1Pt,
              description: guide.seoDescriptionPt,
              inLanguage: 'pt-PT',
              datePublished: '2026-09-15',
              dateModified: SEO_EDITORIAL_GOVERNANCE.lastReviewedIso,
              author: editorialAuthorNode,
              publisher: { '@id': `${baseUrl}/#organization` },
              mainEntityOfPage: canonicalUrl,
              image: `${baseUrl}/og-seoul-glow.jpg`,
              citation: SEO_EDITORIAL_GOVERNANCE.regulatorySources.map((s) => s.url),
            },
            {
              '@type': 'HowTo',
              '@id': `${canonicalUrl}#howto`,
              name: guide.numberedStepsTitlePt,
              inLanguage: 'pt-PT',
              step: guide.numberedSteps.map((st, idx) => ({
                '@type': 'HowToStep',
                position: idx + 1,
                name: st.titlePt,
                text: st.detailPt,
              })),
            },
            {
              '@type': 'FAQPage',
              '@id': `${canonicalUrl}#faq`,
              inLanguage: 'pt-PT',
              mainEntity: guide.faqs.map((f) => ({
                '@type': 'Question',
                name: f.questionPt,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.answerPt,
                },
              })),
            },
            ...linkedProducts.map((p) => buildProductSchemaNode(p, baseUrl, false)),
          ],
        },
      };
    }
  }

  // 5. AI Skin Analysis Tool Deep Link: /analise-facial-ia
  if (lowerPath === '/analise-facial-ia') {
    const canonicalPath = '/analise-facial-ia';
    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    return {
      routeKind: 'analysis',
      title: 'Análise Facial de Pele com IA Gratuita | Seoul Glow Portugal',
      description:
        'Envie uma selfie ou responda ao Questionário de Pele e receba em segundos uma sugestão de rotina K-Beauty personalizada, gratuita e conforme o RGPD.',
      keywords:
        'análise facial de pele com IA, questionário de pele k-beauty, cosmética coreana autêntica, rotina personalizada Portugal',
      canonicalPath,
      canonicalUrl,
      ogType: 'website',
      ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
      ogImageAlt: 'Análise Facial de Pele com IA Gratuita — Seoul Glow Portugal',
      jsonLdGraph: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          websiteNode,
          {
            '@type': 'WebApplication',
            name: 'Análise Facial de Pele com IA — Seoul Glow',
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'All',
            inLanguage: 'pt-PT',
            url: canonicalUrl,
            description:
              'Ferramenta gratuita de orientação cosmética visual por IA e questionário de pele para sugestão de rotinas K-Beauty em Portugal.',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'EUR',
            },
          },
          buildFaqNode(baseUrl),
        ],
      },
    };
  }

  // 6. Glass Skin Application Course Deep Link: /guia-glass-skin or /curso-k-beauty
  if (lowerPath === '/guia-glass-skin' || lowerPath === '/curso-k-beauty') {
    const canonicalPath = '/guia-glass-skin';
    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    return {
      routeKind: 'course',
      title: 'Como Aplicar Skincare Coreana: Guia Glass Skin | Seoul Glow',
      description:
        'Mini-curso gratuito de aplicação K-Beauty em 4 passos: dupla limpeza botânica, essência sobre pele húmida, creme de ceramidas e regra dos 2 dedos FPS 50+.',
      keywords:
        'como aplicar skincare coreana, guia glass skin 4 passos, cosmética coreana autêntica, curso k-beauty Portugal',
      canonicalPath,
      canonicalUrl,
      ogType: 'article',
      ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
      ogImageAlt: 'Guia Prático de Aplicação Glass Skin em 4 Passos — Seoul Glow',
      jsonLdGraph: {
        '@context': 'https://schema.org',
        '@graph': [orgNode, websiteNode, buildHowToNode(baseUrl), buildFaqNode(baseUrl)],
      },
    };
  }

  // 6b. K-Beauty Routine & Product Parallel Translator Deep Link: /tradutor-k-beauty or /equivalente-k-beauty
  if (lowerPath === '/tradutor-k-beauty' || lowerPath === '/equivalente-k-beauty') {
    const canonicalPath = '/tradutor-k-beauty';
    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    return {
      routeKind: 'course',
      title: 'Tradutor de Rotina & Equivalente Coreano K-Beauty | Seoul Glow',
      description:
        'Descubra o equivalente funcional K-Beauty para o creme ou rotina de skincare que já usa hoje (texto ou fotografia dos produtos), com orientação compatível com a UE.',
      keywords:
        'equivalente coreano cicaplast, alternativa k-beauty cerave, tradutor rotina skincare coreana, paralelo cosmética coreana Portugal',
      canonicalPath,
      canonicalUrl,
      ogType: 'website',
      ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
      ogImageAlt: 'Tradutor de Rotina & Paralelo K-Beauty — Seoul Glow Portugal',
      jsonLdGraph: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          websiteNode,
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            name: 'Tradutor de Nécessaire & Rotina K-Beauty Seoul Glow',
            url: canonicalUrl,
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'All',
            description:
              'Ferramenta gratuita que analisa os cremes ou a rotina atual (por texto ou fotografia de embalagens) e identifica o paralelo funcional de cosmética coreana autêntica em Portugal.',
            offers: {
              '@type': 'Offer',
              price: '0.00',
              priceCurrency: 'EUR',
            },
          },
        ],
      },
    };
  }

  // 7. True 404 Not Found for any unrecognized non-root public path
  if (lowerPath !== '/') {
    const canonicalUrl = `${baseUrl}${cleanPath}`;
    return {
      routeKind: 'notfound',
      isNotFound: true,
      title: 'Página Não Encontrada (404) | Seoul Glow Portugal',
      description:
        'A página que procura não existe ou mudou de endereço. Explore o catálogo de cosmética coreana autêntica, os guias K-Beauty ou a Análise Facial com IA gratuita.',
      keywords: DEFAULT_HOME_KEYWORDS,
      canonicalPath: cleanPath,
      canonicalUrl,
      ogType: 'website',
      ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
      ogImageAlt: 'Seoul Glow — Cosmética Coreana Autêntica Portugal & UE',
      jsonLdGraph: {
        '@context': 'https://schema.org',
        '@graph': [orgNode, websiteNode],
      },
    };
  }

  // 8. Default Storefront Homepage: /
  const homeTitle = 'Seoul Glow — Cosmética Coreana & Análise Facial com IA';
  const homeDesc =
    'Boutique de cosmética coreana em Portugal e UE com análise facial visual por IA, sugestão de rotinas K-beauty e conformidade com o Regulamento (CE) n.º 1223/2009.';

  return {
    routeKind: 'home',
    title: homeTitle,
    description: homeDesc,
    keywords: DEFAULT_HOME_KEYWORDS,
    canonicalPath: '/',
    canonicalUrl: `${baseUrl}/`,
    ogType: 'website',
    ogImageUrl: `${baseUrl}/og-seoul-glow.jpg`,
    ogImageAlt:
      'Bancada em pedra travertino da boutique Seoul Glow — Cosmética Coreana Autêntica em Portugal e União Europeia',
    jsonLdGraph: {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        websiteNode,
        {
          '@type': 'ItemList',
          '@id': `${baseUrl}/#catalog`,
          name: 'Essenciais de Cosmética Coreana Autêntica Seoul Glow Portugal',
          numberOfItems: SEO_PRODUCTS.length,
          itemListElement: SEO_PRODUCTS.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            item: buildProductSchemaNode(p, baseUrl, false),
          })),
        },
        buildHowToNode(baseUrl),
        buildFaqNode(baseUrl),
      ],
    },
  };
}

export function getAllPublicCanonicalPaths(): {
  path: string;
  priority: string;
  changefreq: 'daily' | 'weekly';
  imagePath?: string;
  imageTitle?: string;
}[] {
  const routes: {
    path: string;
    priority: string;
    changefreq: 'daily' | 'weekly';
    imagePath?: string;
    imageTitle?: string;
  }[] = [
    {
      path: '/',
      priority: '1.0',
      changefreq: 'daily',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: 'Seoul Glow — Cosmética Coreana Autêntica Portugal & UE',
    },
    {
      path: '/analise-facial-ia',
      priority: '0.95',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: 'Análise Facial de Pele com IA Gratuita',
    },
    {
      path: '/guia-glass-skin',
      priority: '0.90',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: 'Guia Prático de Aplicação Glass Skin em 4 Passos',
    },
    {
      path: '/tradutor-k-beauty',
      priority: '0.92',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: 'Tradutor de Rotina & Equivalente Funcional K-Beauty',
    },
  ];

  for (const prod of SEO_PRODUCTS) {
    routes.push({
      path: `/produto/${prod.slug}`,
      priority: '0.95',
      changefreq: 'daily',
      imagePath: `/og-product/${prod.id}.jpg`,
      imageTitle: `${prod.brand} — ${prod.name} (${prod.volume}) — Cosmética Coreana Autêntica`,
    });
  }

  for (const guide of SEO_PILLAR_GUIDES) {
    routes.push({
      path: `/guias/${guide.slug}`,
      priority: '0.88',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: guide.h1Pt,
    });
  }

  for (const routine of SEO_ROUTINE_GUIDES) {
    routes.push({
      path: `/rotina/${routine.slug}`,
      priority: '0.85',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: routine.titlePt,
    });
  }

  for (const ing of SEO_INGREDIENT_GUIDES) {
    routes.push({
      path: `/ingrediente/${ing.slug}`,
      priority: '0.80',
      changefreq: 'weekly',
      imagePath: '/og-seoul-glow.jpg',
      imageTitle: `${ing.namePt} (${ing.inciName})`,
    });
  }

  return routes;
}
