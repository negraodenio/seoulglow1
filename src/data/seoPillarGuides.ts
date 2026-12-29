export interface SeoEditorialGovernance {
  authorNamePt: string;
  authorNameEn: string;
  authorRolePt: string;
  authorRoleEn: string;
  lastReviewedIso: string;
  lastReviewedDisplayPt: string;
  lastReviewedDisplayEn: string;
  cosmeticNoticePt: string;
  cosmeticNoticeEn: string;
  regulatorySources: {
    labelPt: string;
    labelEn: string;
    referenceCode: string;
    url: string;
  }[];
}

export interface SeoPillarGuideStep {
  titlePt: string;
  titleEn: string;
  detailPt: string;
  detailEn: string;
}

export interface SeoPillarGuideSection {
  headingPt: string;
  headingEn: string;
  paragraphsPt: string[];
  paragraphsEn: string[];
  keyTakeawaysPt?: string[];
  keyTakeawaysEn?: string[];
}

export interface SeoPillarGuide {
  slug: string;
  categoryTagPt: string;
  categoryTagEn: string;
  readingTimeMinutes: number;
  h1Pt: string;
  h1En: string;
  seoTitlePt: string;
  seoDescriptionPt: string;
  seoKeywordsPt: string[];
  directQuestionPt: string;
  directQuestionEn: string;
  directAnswerPt: string;
  directAnswerEn: string;
  sections: SeoPillarGuideSection[];
  numberedStepsTitlePt: string;
  numberedStepsTitleEn: string;
  numberedSteps: SeoPillarGuideStep[];
  whatToAvoidPt: string[];
  whatToAvoidEn: string[];
  faqs: {
    questionPt: string;
    answerPt: string;
    questionEn: string;
    answerEn: string;
  }[];
  productIds: string[];
  relatedRoutineSlugs: string[];
  relatedIngredientSlugs: string[];
  relatedGuideSlugs: string[];
  studioAssetFilename: string;
  imageAltPt: string;
  imageAltEn: string;
}

export const SEO_EDITORIAL_GOVERNANCE: SeoEditorialGovernance = {
  authorNamePt: 'Equipa Editorial & Formulação Cosmética Seoul Glow',
  authorNameEn: 'Seoul Glow Cosmetic Formulation & Editorial Desk',
  authorRolePt: 'Curadoria K-Beauty & Conformidade Regulamentar UE (Lisboa)',
  authorRoleEn: 'K-Beauty Curation & EU Regulatory Compliance (Lisbon)',
  lastReviewedIso: '2026-10-26',
  lastReviewedDisplayPt: '26 de outubro de 2026',
  lastReviewedDisplayEn: 'October 26, 2026',
  cosmeticNoticePt:
    'Orientação estritamente cosmética (Regulamento CE n.º 1223/2009), não constituindo diagnóstico, prescrição nem tratamento médico. A tolerância varia de pessoa para pessoa; em caso de desconforto persistente, procure um dermatologista ou farmacêutico.',
  cosmeticNoticeEn:
    'Strictly cosmetic guidance (EU Regulation EC No 1223/2009), not medical diagnosis or treatment. Individual tolerance varies; consult a dermatologist if persistent discomfort occurs.',
  regulatorySources: [
    {
      labelPt: 'Regulamento (CE) n.º 1223/2009 relativo aos produtos cosméticos (EUR-Lex)',
      labelEn: 'Regulation (EC) No 1223/2009 on Cosmetic Products (EUR-Lex)',
      referenceCode: 'Reg. (CE) 1223/2009',
      url: 'https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:02009R1223-20240424',
    },
    {
      labelPt: 'CosIng — Base de Dados Europeia de Substâncias e Ingredientes Cosméticos',
      labelEn: 'CosIng — European Commission Cosmetic Ingredients Database',
      referenceCode: 'Comissão Europeia · CosIng',
      url: 'https://ec.europa.eu/growth/tools-databases/cosing/',
    },
    {
      labelPt: 'INFARMED, I.P. — Supervisão de Produtos Cosméticos em Portugal',
      labelEn: 'INFARMED — National Authority of Medicines and Health Products (Portugal)',
      referenceCode: 'INFARMED · Decreto-Lei n.º 23/2025',
      url: 'https://www.infarmed.pt/web/infarmed/entidades/cosmeticos',
    },
  ],
};

export const SEO_PILLAR_GUIDES: SeoPillarGuide[] = [
  {
    slug: 'dupla-limpeza',
    categoryTagPt: 'GUIA PRÁTICO · LIMPEZA BOTÂNICA',
    categoryTagEn: 'PRACTICAL GUIDE · BOTANICAL CLEANSING',
    readingTimeMinutes: 5,
    h1Pt: 'Dupla limpeza coreana é necessária? Quando faz sentido e como aplicar sem agredir',
    h1En: 'Is Korean Double Cleansing Necessary? When It Makes Sense & How to Do It Gently',
    seoTitlePt: 'Dupla Limpeza é Necessária? Guia K-Beauty Portugal | Seoul Glow',
    seoDescriptionPt:
      'Descubra se a dupla limpeza coreana é obrigatória, quando faz sentido à noite após protetor solar FPS 50+ ou maquilhagem e como emulsionar sem repuxar a pele.',
    seoKeywordsPt: [
      'dupla limpeza é necessária',
      'dupla limpeza coreana como fazer',
      'óleo de limpeza coreano emulsão',
      'limpeza suave pele mista Portugal',
      'cosmética coreana autêntica',
    ],
    directQuestionPt: 'A dupla limpeza é obrigatória?',
    directQuestionEn: 'Is double cleansing mandatory?',
    directAnswerPt:
      'Não. A dupla limpeza não é obrigatória para todas as pessoas nem de manhã. Pode ser útil à noite quando usou protetor solar resistente à água, maquilhagem ou produtos de longa duração. Para muitas peles — sobretudo secas ou reativas — um único óleo de limpeza bem emulsionado com água morna ou um gel suave é suficiente. A escolha depende do que aplicou durante o dia e da tolerância da pele.',
    directAnswerEn:
      'No. Double cleansing is neither mandatory for everyone nor needed in the morning. It is useful at night when removing water-resistant sunscreen, makeup, or long-wear products. For many people, a single well-emulsified cleansing oil or gentle wash is plenty.',
    sections: [
      {
        headingPt: 'O que é a dupla limpeza na cosmética coreana (e porque nem sempre precisa de 2 produtos)',
        headingEn: 'What double cleansing means in K-Beauty (and why two cleansers are not always required)',
        paragraphsPt: [
          'Na rotina sul-coreana tradicional, o primeiro passo lipofílico (óleo ou bálsamo de limpeza com tensioativos emulsionantes) dissolve filtros UV orgânicos, sebo oxidado e pigmentos de maquilhagem sem fricção mecânica com discos de algodão.',
          'O segundo passo aquoso serve apenas para retirar eventuais resíduos hidrossolúveis. Porém, os óleos coreanos modernos formulados com ésteres leves (como Cetyl Ethylhexanoate e Sorbeth-30 Tetraoleate) transformam-se numa emulsão leitosa ao contacto com água morna e enxaguam por completo sem película gordurosa.',
        ],
        paragraphsEn: [
          'In traditional Korean routines, an oil-based cleanser dissolves UV filters, oxidized sebum, and makeup pigments without cotton-pad friction.',
          'Modern Korean cleansing oils formulated with Sorbeth-30 Tetraoleate emulsify cleanly into a milky rinse with lukewarm water, meaning sensitive skin often thrives without a second foaming wash.',
        ],
        keyTakeawaysPt: [
          'De manhã: lave apenas com água tépida ou uma limpeza suave única — nunca faça dupla limpeza ao acordar.',
          'À noite com FPS resistente ou maquilhagem: óleo de limpeza a seco seguido de emulsão com água morna.',
          'Se a pele ficar a repuxar nos 5 minutos após secar, reduza a frequência ou elimine a espuma adstringente.',
        ],
        keyTakeawaysEn: [
          'Morning: rinse with lukewarm water or a single mild cleanser — never double cleanse in the AM.',
          'Evening with water-resistant SPF or makeup: massage cleansing oil dry, then emulsify with lukewarm water.',
          'If skin feels tight within 5 minutes of patting dry, skip foaming cleansers.',
        ],
      },
      {
        headingPt: 'Adaptação à água e ao clima português (litoral húmido vs. interior seco)',
        headingEn: 'Adapting cleansing to Portuguese water hardness and climate',
        paragraphsPt: [
          'Em zonas urbanas portuguesas com água mais calcária (como partes da Grande Lisboa, Algarve e Alentejo), lavar o rosto repetidamente com géis espumantes de sulfatos fortes e água muito quente acentua a aparência compatível com possível falta de hidratação superficial.',
          'Preferir água morna (nunca quente no duche) e limitar o tempo de massagem a 30–45 segundos preserva os lípidos superficiais antes da essência hidratante.',
        ],
        paragraphsEn: [
          'In Portuguese regions with harder tap water, washing repeatedly with hot water and strong sulfate foams increases surface dryness.',
          'Using lukewarm water and limiting massage time to 30–45 seconds protects surface comfort.',
        ],
      },
    ],
    numberedStepsTitlePt: 'Como fazer a emulsão botânica passo a passo à noite',
    numberedStepsTitleEn: 'Step-by-step evening botanical emulsification',
    numberedSteps: [
      {
        titlePt: 'Mãos secas e rosto completamente seco',
        titleEn: 'Dry hands and completely dry face',
        detailPt:
          'Dispense 1 a 2 doses de óleo de limpeza nas palmas secas. Se aplicar sobre o rosto já molhado, o óleo emulsiona antes de dissolver os filtros solares.',
        detailEn:
          'Dispense 1–2 pumps onto dry palms. Applying onto wet skin emulsifies the oil prematurely.',
      },
      {
        titlePt: 'Massagem circular leve durante 30 segundos',
        titleEn: 'Gentle 30-second circular massage',
        detailPt:
          'Deslize sem pressão pelas bochechas, testa e abas do nariz para envolver protetor solar, poluição urbana e excesso de brilho.',
        detailEn:
          'Glide gently across cheeks, forehead, and nose creases for 30 seconds without tugging.',
      },
      {
        titlePt: 'Emulsão leitosa com poucas gotas de água morna',
        titleEn: 'Milky emulsification with lukewarm water',
        detailPt:
          'Humedeça as mãos com água morna e massaje mais 15 segundos até o óleo ficar branco e leitoso — é este passo que permite enxaguar sem resíduos.',
        detailEn:
          'Wet your hands with lukewarm water and massage 15 more seconds until the oil turns milky white.',
      },
      {
        titlePt: 'Enxaguamento abundante e hidratação nos 10 segundos seguintes',
        titleEn: 'Thorough rinse & damp-skin hydration',
        detailPt:
          'Enxague com água morna, toque suavemente com toalha limpa sem esfregar e aplique logo a essência ou sérum hidratante.',
        detailEn:
          'Rinse thoroughly, pat gently with a clean towel, and apply hydrating essence while skin is slightly damp.',
      },
    ],
    whatToAvoidPt: [
      'Usar óleos vegetais culinuros puros (como óleo de coco puro) que não contêm emulsionantes e não saem com água.',
      'Massajar o óleo durante 5 a 10 minutos seguidos (aumenta a fricção e a vermelhidão aparente).',
      'Fazer dupla limpeza de manhã e à noite todos os dias em pele seca ou sensível.',
    ],
    whatToAvoidEn: [
      'Using pure kitchen oils that lack cosmetic emulsifiers and leave heavy residue.',
      'Massaging for 5–10 minutes continuously, which causes friction and redness.',
      'Double cleansing both morning and night on dry or sensitive skin.',
    ],
    faqs: [
      {
        questionPt: 'Quem tem pele oleosa pode usar óleo de limpeza coreano?',
        answerPt:
          'Sim. Por afinidade química, os ésteres cosméticos leves dissolvem o sebo oxidado e os filtros solares resistentes de forma suave. Como contêm tensioativos emulsionantes, transformam-se em leite com água e saem totalmente sem deixar oleosidade.',
        questionEn: 'Can oily skin use a Korean cleansing oil?',
        answerEn:
          'Yes. Lightweight cosmetic esters dissolve excess sebum and water-resistant UV filters, then rinse completely clean once emulsified with lukewarm water.',
      },
      {
        questionPt: 'Preciso sempre de um segundo gel de limpeza depois do óleo?',
        answerPt:
          'Não obrigatoriamente. Se o óleo de limpeza emulsionar bem e a pele ficar limpa e confortável após enxaguar com água morna, muitas peles sensíveis ou secas dispensam um segundo produto espumante.',
        questionEn: 'Do I always need a second water-based cleanser after cleansing oil?',
        answerEn:
          'Not necessarily. If your cleansing oil emulsifies cleanly and leaves skin comfortable, dry or sensitive skin often does best stopping there.',
      },
    ],
    productIds: ['prod-3', 'prod-1', 'prod-6'],
    relatedRoutineSlugs: ['pele-oleosa-poros-dilatados', 'pele-mista-desidratada-clima-portugues'],
    relatedIngredientSlugs: ['centella-asiatica-cica', 'galactomyces-ferment-filtrate'],
    relatedGuideSlugs: [
      'melhor-protetor-solar-coreano-pele-oleosa',
      'como-escolher-produtos-coreanos-pele-sensivel',
    ],
    studioAssetFilename: 'oil_dry_massage_1792792982368.jpg',
    imageAltPt: 'Emulsão botânica de óleo de limpeza coreano sobre pele seca sem fricção — Seoul Glow',
    imageAltEn: 'Botanical Korean cleansing oil massage before lukewarm water emulsification — Seoul Glow',
  },
  {
    slug: 'como-escolher-produtos-coreanos-pele-sensivel',
    categoryTagPt: 'GUIA PRÁTICO · PELE SENSÍVEL',
    categoryTagEn: 'PRACTICAL GUIDE · SENSITIVE SKIN',
    readingTimeMinutes: 6,
    h1Pt: 'Como escolher produtos coreanos para pele sensível: critérios INCI e rotina minimalista',
    h1En: 'How to Choose Korean Skincare for Sensitive Skin: INCI Criteria & Minimalist Routine',
    seoTitlePt: 'Como Escolher Produtos Coreanos para Pele Sensível | Seoul Glow',
    seoDescriptionPt:
      'Aprenda a escolher cosméticos coreanos para pele sensível ou reativa em Portugal: ingredientes calmantes (Centella, Pantenol, Ceramidas), o que evitar na lista INCI e teste 24h.',
    seoKeywordsPt: [
      'como escolher produtos coreanos para pele sensível',
      'skincare coreana pele sensível Portugal',
      'centella asiatica pele reativa',
      'creme ceramidas sem perfume',
      'cosmética coreana autêntica',
    ],
    directQuestionPt: 'Como escolher cosméticos coreanos seguros para pele sensível?',
    directQuestionEn: 'How should sensitive skin choose Korean cosmetics?',
    directAnswerPt:
      'Comece por uma rotina curta de 3 passos (limpeza suave, hidratação calmante e protetor solar FPS 50+), dê preferência a fórmulas sem perfume intenso, sem álcool desnaturado no topo da lista INCI e sem ácidos esfoliantes diários, e procure ativos de conforto como Centella Asiatica, Pantenol, Beta-Glucano e Ceramidas. Introduza apenas um produto novo a cada 7 a 10 dias após teste de tolerância de 24 horas no antebraço.',
    directAnswerEn:
      'Start with a 3-step routine (gentle cleanse, soothing moisturizer, daily SPF 50+), favor fragrance-free formulas without high-concentration denatured alcohol or daily exfoliating acids, look for Centella Asiatica, Panthenol, and Ceramides, and patch-test one new product every 7–10 days.',
    sections: [
      {
        headingPt: 'Menos passos, melhor tolerância: o mito da rotina coreana de 10 passos',
        headingEn: 'Fewer steps, better tolerance: debunking the mandatory 10-step routine',
        paragraphsPt: [
          'Um dos erros mais comuns ao iniciar K-beauty em pele sensível é comprar 6 ou 7 produtos em simultâneo. Se surgir desconforto ou vermelhidão aparente, torna-se impossível saber qual fórmula não foi bem tolerada.',
          'A abordagem moderna em Seul ("Skip-Care") privilegia 3 a 4 fórmulas multifuncionais bem formuladas que respeitam o pH fisiológico da pele e reduzem a sobreposição desnecessária de conservantes e fragrâncias.',
        ],
        paragraphsEn: [
          'Starting 6 or 7 new products at once makes it impossible to identify triggers if redness appears.',
          'Modern Korean "Skip-Care" relies on 3–4 multifunctional, pH-balanced formulas.',
        ],
        keyTakeawaysPt: [
          'Ingredientes a considerar: Centella Asiatica (Madecassoside), Pantenol (Pró-Vitamina B5), Ceramidas NP/AP/EOP, Esqualano e Ácido Hialurónico.',
          'A ter cautela em fases reativas: fragrâncias alergénicas declaradas no fim do INCI, óleos essenciais cítricos e esfoliantes AHA/BHA diários.',
        ],
      },
      {
        headingPt: 'Quando procurar aconselhamento profissional antes de mudar de rotina',
        headingEn: 'When to seek professional advice before changing cosmetics',
        paragraphsPt: [
          'A cosmética atua apenas no conforto e na aparência superficial da epiderme. Se notar vermelhidão persistente, ardor contínuo, descamação intensa ou desconforto doloroso, suspenda novos ativos e consulte um médico dermatologista ou farmacêutico antes de aplicar qualquer nova rotina.',
        ],
        paragraphsEn: [
          'Cosmetics only support surface appearance and comfort. If persistent redness, burning, or pain occurs, pause new actives and consult a dermatologist.',
        ],
      },
    ],
    numberedStepsTitlePt: '4 passos para testar cosméticos coreanos em pele sensível',
    numberedStepsTitleEn: '4 steps to introduce K-beauty on sensitive skin',
    numberedSteps: [
      {
        titlePt: 'Verificar a notificação europeia e a lista INCI completa',
        titleEn: 'Verify EU compliance and full INCI list',
        detailPt:
          'Confirme que a embalagem ou página do produto indica a lista INCI integral, validade após abertura (PAO) e Pessoa Responsável na União Europeia.',
        detailEn: 'Confirm full INCI disclosure, PAO symbol, and an EU Responsible Person.',
      },
      {
        titlePt: 'Fazer teste de tolerância 24 horas no antebraço',
        titleEn: 'Perform a 24-hour inner-forearm patch test',
        detailPt:
          'Aplique uma pequena gota na face interna do antebraço ou atrás da orelha e aguarde 24 horas antes de usar no rosto.',
        detailEn: 'Apply a small drop to the inner forearm and wait 24 hours before facial application.',
      },
      {
        titlePt: 'Estabilizar primeiro Limpeza + Creme de Barreira + FPS 50+',
        titleEn: 'Stabilize Cleanser + Barrier Cream + SPF 50+ first',
        detailPt:
          'Garanta conforto durante 2 semanas com a base essencial antes de ponderar qualquer sérum concentrado.',
        detailEn: 'Ensure two weeks of calm comfort with the basics before adding targeted serums.',
      },
      {
        titlePt: 'Aplicar por pressão suave das palmas, sem esfregar',
        titleEn: 'Press gently with palms instead of rubbing',
        detailPt:
          'Evite discos de algodão ásperos ou escovas de limpeza; a pressão palmar reduz a vermelhidão mecânica.',
        detailEn: 'Avoid rough cotton pads or cleansing brushes; palm pressing minimizes mechanical redness.',
      },
    ],
    whatToAvoidPt: [
      'Introduzir 3 ou 4 produtos novos na mesma noite.',
      'Esfoliação física com grânulos ásperos ou uso diário de ácidos esfoliantes.',
      'Água muito quente durante a lavagem do rosto.',
    ],
    whatToAvoidEn: [
      'Starting 3 or 4 new products on the same night.',
      'Harsh physical scrubs or daily exfoliating acids.',
      'Washing the face with hot shower water.',
    ],
    faqs: [
      {
        questionPt: 'A Niacinamida é adequada para pele sensível?',
        answerPt:
          'Em concentrações cosméticas moderadas (2% a 5%), a Niacinamida é geralmente bem tolerada e ajuda no conforto da barreira. Concentrações muito altas (10% ou mais) podem causar rubor temporário em peles mais reativas, pelo que convém optar por fórmulas equilibradas.',
        questionEn: 'Is Niacinamide suitable for sensitive skin?',
        answerEn:
          'In moderate cosmetic concentrations (2%–5%), Niacinamide is generally very well tolerated. Very high strengths (10%+) may trigger temporary flushing on reactive skin.',
      },
      {
        questionPt: 'Produtos coreanos "naturais" são sempre melhores para pele sensível?',
        answerPt:
          'Nem sempre. Extratos botânicos purificados como Centella Asiatica são excelentes para suavizar, mas óleos essenciais voláteis naturais (lavanda, bergamota, limão) podem sensibilizar tanto quanto fragrâncias sintéticas.',
        questionEn: 'Are "natural" plant extracts always safer for sensitive skin?',
        answerEn:
          'Not always. Purified Centella Asiatica is soothing, whereas volatile citrus or lavender essential oils can irritate reactive skin.',
      },
    ],
    productIds: ['prod-6', 'prod-2', 'prod-4'],
    relatedRoutineSlugs: ['pele-sensivel-vermelhidao-conforto-barreira'],
    relatedIngredientSlugs: ['centella-asiatica-cica', 'ceramidas-np-ap-eop'],
    relatedGuideSlugs: ['como-ler-ingredientes-inci-cosmeticos-coreanos', 'dupla-limpeza'],
    studioAssetFilename: 'centella_gel_jar_1792789963625.jpg',
    imageAltPt: 'Gel calmante de Centella Asiatica e creme de ceramidas sobre travertino — Seoul Glow',
    imageAltEn: 'Centella Asiatica soothing gel and ceramide barrier cream on travertine — Seoul Glow',
  },
  {
    slug: 'melhor-protetor-solar-coreano-pele-oleosa',
    categoryTagPt: 'GUIA PRÁTICO · PROTEÇÃO SOLAR FPS 50+',
    categoryTagEn: 'PRACTICAL GUIDE · DAILY SPF 50+',
    readingTimeMinutes: 5,
    h1Pt: 'Melhor protetor solar coreano para pele oleosa e mista: textura fluida sem marcas brancas',
    h1En: 'Best Korean Sunscreen for Oily & Combination Skin: Weightless Fluid Without White Cast',
    seoTitlePt: 'Melhor Protetor Solar Coreano para Pele Oleosa FPS 50+ | Seoul Glow',
    seoDescriptionPt:
      'Como escolher o melhor protetor solar coreano FPS 50+ PA++++ para pele oleosa e mista em Portugal: textura fluida aquosa, zero white cast e regra dos 2 dedos.',
    seoKeywordsPt: [
      'melhor protetor solar coreano para pele oleosa',
      'protetor solar coreano FPS 50+ Portugal',
      'protetor solar sem white cast pele mista',
      'regra dos 2 dedos protetor solar',
      'cosmética coreana autêntica',
    ],
    directQuestionPt: 'O que distingue um bom protetor solar coreano para pele oleosa?',
    directQuestionEn: 'What makes a Korean sunscreen ideal for oily or combination skin?',
    directAnswerPt:
      'Um bom protetor solar coreano para pele oleosa combina proteção elevada de amplo espetro (FPS 50+ e PA++++ contra UVA/UVB) com uma base fluida aquosa de absorção rápida, sílicas suaves ou extratos calmantes que não obstruem os poros nem deixam resíduos brancos ("white cast"). Em manhãs quentes e húmidas em Portugal, pode inclusivamente substituir o creme hidratante pesado.',
    directAnswerEn:
      'An ideal Korean sunscreen for oily skin pairs broad-spectrum SPF 50+ PA++++ protection with a fast-absorbing aqueous fluid base that leaves zero white cast and can double as a lightweight daytime moisturizer in humid weather.',
    sections: [
      {
        headingPt: 'Porque é que os protetores solares coreanos são tão leves no rosto?',
        headingEn: 'Why Korean facial sunscreens feel like lightweight serums',
        paragraphsPt: [
          'A proteção solar diária só funciona quando a textura é suficientemente agradável para aplicar a quantidade correta todos os dias do ano. Os laboratórios sul-coreanos formulam emulsões óleo-em-água ultraleves enriquecidas com humectantes (Ácido Hialurónico, Niacinamida e Centella Asiatica) que assentam na pele como um sérum fluido.',
          'Em Portugal, onde o índice UV ultrapassa frequentemente 6 a 9 entre abril e outubro — e a radiação UVA atravessa nuvens e janelas no inverno — o FPS 50+ PA++++ é o passo preventivo mais importante contra o aspeto baço e manchas visíveis.',
        ],
        paragraphsEn: [
          'Daily sun protection only works when the texture feels pleasant enough to apply generously every morning.',
          'In Portugal, where UV indices remain significant most of the year, broad-spectrum SPF 50+ PA++++ is the cornerstone of every routine.',
        ],
        keyTakeawaysPt: [
          'FPS 50+ mede proteção contra UVB (queimadura solar); PA++++ indica proteção muito elevada contra UVA.',
          'Em pele oleosa no verão, aplique essência leve + protetor solar fluido (dispensando creme espesso de manhã).',
          'À noite, remova sempre o protetor solar com limpeza cuidada antes de dormir.',
        ],
      },
    ],
    numberedStepsTitlePt: 'Como aplicar a regra dos 2 dedos sem deixar brilho excessivo',
    numberedStepsTitleEn: 'How to apply the 2-finger rule without greasiness',
    numberedSteps: [
      {
        titlePt: 'Aguardar 60 segundos após o sérum da manhã',
        titleEn: 'Wait 60 seconds after morning serum',
        detailPt:
          'Deixe a camada aquosa assentar antes do FPS para evitar que os produtos rolem ("pilling").',
        detailEn: 'Allow your hydrating serum to settle for a minute to prevent pilling.',
      },
      {
        titlePt: 'Medir duas linhas ao longo do indicador e dedo médio',
        titleEn: 'Measure two full finger lengths',
        detailPt:
          'Esta medida corresponde a cerca de 1,5 ml a 2 ml para cobrir rosto, orelhas e pescoço de forma uniforme.',
        detailEn: 'Two finger lengths provide roughly 1.5–2 ml to cover face, ears, and neck.',
      },
      {
        titlePt: 'Aplicar em duas camadas finas sobrepostas',
        titleEn: 'Apply in two thin layers',
        detailPt:
          'Em pele oleosa, espalhar metade da dose, aguardar 20 segundos e aplicar a segunda metade garante acabamento invisível sem acumular na Zona T.',
        detailEn: 'Splitting the dose into two thin coats absorbs faster and looks invisible on the T-zone.',
      },
      {
        titlePt: 'Reaplicar a cada 2 horas em exposição solar direta',
        titleEn: 'Reapply every 2 hours outdoors',
        detailPt:
          'Em dias de praia, esplanada ou atividade ao ar livre, reaplique após transpiração ou banho.',
        detailEn: 'Reapply every two hours during direct outdoor exposure or after swimming.',
      },
    ],
    whatToAvoidPt: [
      'Aplicar apenas 2 ou 3 gotas minúsculas (reduz drasticamente o fator real de proteção).',
      'Misturar o protetor solar com base ou creme na palma da mão antes de aplicar (desestabiliza o filme UV).',
      'Esquecer pálpebras/contorno externo, orelhas e pescoço.',
    ],
    whatToAvoidEn: [
      'Applying only a tiny pea-sized drop, which drastically lowers real protection.',
      'Mixing sunscreen directly with foundation or moisturizer in your palm.',
      'Skipping ears, hairline, and neck.',
    ],
    faqs: [
      {
        questionPt: 'O protetor solar coreano faz "pilling" (esfarela) debaixo de maquilhagem?',
        answerPt:
          'Fórmulas fluidas coreanas são desenhadas para funcionar como primer hidratante. Para evitar esfarelamento, aguarde 2 a 3 minutos entre o protetor solar e a base e aplique a maquilhagem com esponja em toques suaves.',
        questionEn: 'Does Korean fluid sunscreen pill under makeup?',
        answerEn:
          'Fluid Korean sunscreens act well under makeup; simply let the SPF set for 2–3 minutes before patting on foundation.',
      },
    ],
    productIds: ['prod-4', 'prod-6', 'prod-3'],
    relatedRoutineSlugs: ['pele-oleosa-poros-dilatados', 'pele-mista-desidratada-clima-portugues'],
    relatedIngredientSlugs: ['niacinamida-4-por-cento', 'centella-asiatica-cica'],
    relatedGuideSlugs: ['dupla-limpeza', 'k-beauty-portugal-envio-uniao-europeia'],
    studioAssetFilename: 'step_twofinger_spf_1792791054519.jpg',
    imageAltPt: 'Regra dos dois dedos com protetor solar fluido coreano FPS 50+ PA++++ — Seoul Glow',
    imageAltEn: 'Two-finger rule application with weightless Korean SPF 50+ PA++++ fluid — Seoul Glow',
  },
  {
    slug: 'como-ler-ingredientes-inci-cosmeticos-coreanos',
    categoryTagPt: 'GUIA PRÁTICO · LITERACIA INCI & COSING',
    categoryTagEn: 'PRACTICAL GUIDE · INCI LITERACY & COSING',
    readingTimeMinutes: 6,
    h1Pt: 'Como ler ingredientes INCI de cosméticos coreanos: guia transparente para comprar melhor',
    h1En: 'How to Read Korean Skincare INCI Ingredient Lists: A Transparent Buyer’s Guide',
    seoTitlePt: 'Como Ler Ingredientes INCI de Cosméticos Coreanos | Seoul Glow',
    seoDescriptionPt:
      'Aprenda a ler a lista INCI de cosméticos coreanos na União Europeia: ordem decrescente de concentração, regra de 1%, nomes latinos botânicos e base CosIng.',
    seoKeywordsPt: [
      'como ler ingredientes INCI de cosméticos coreanos',
      'lista INCI cosméticos coreanos',
      'o que significa sodium dna pdrn inci',
      'galactomyces ferment filtrate inci',
      'cosmética coreana autêntica',
    ],
    directQuestionPt: 'Como interpretar a lista INCI de um cosmético coreano em 30 segundos?',
    directQuestionEn: 'How do you read a Korean cosmetic INCI list in 30 seconds?',
    directAnswerPt:
      'Na União Europeia, os ingredientes cosméticos (nomenclatura INCI) são listados por ordem decrescente de concentração em peso até ao limiar de 1%; abaixo de 1%, podem surgir em qualquer ordem. Os primeiros 5 a 7 ingredientes revelam a verdadeira base da fórmula (água, fermentos como Galactomyces, glicerina ou emolientes), enquanto o final da lista indica conservantes e eventuais alergénios de fragrância obrigatórios.',
    directAnswerEn:
      'Under EU law, INCI ingredients are listed in descending order of weight down to 1%; ingredients below 1% may appear in any order. The first 5–7 ingredients reveal the true formula base, while the end shows preservatives and mandatory fragrance allergens.',
    sections: [
      {
        headingPt: 'Tradução rápida dos principais nomes INCI da K-Beauty',
        headingEn: 'Quick translation of signature K-Beauty INCI names',
        paragraphsPt: [
          'Muitas embalagens destacam nomes comerciais na frente, mas a confirmação real está sempre na lista INCI padronizada internacionalmente e consultável na base CosIng da Comissão Europeia:',
          '• Sodium DNA = PDRN cosmético (polinucleótidos purificados para hidratação e elasticidade aparente). • Galactomyces Ferment Filtrate = filtrado fermentado iluminador. • Centella Asiatica Extract / Madecassoside / Asiaticoside = frações calmantes de Cica. • Niacinamide = Vitamina B3. • Panthenol = Pró-Vitamina B5.',
        ],
        paragraphsEn: [
          'Front-of-pack claims vary, so always check the standardized INCI list registered on the European Commission CosIng database.',
          'Sodium DNA corresponds to cosmetic PDRN; Galactomyces Ferment Filtrate is fermented yeast filtrate; Madecassoside is purified Centella fraction.',
        ],
        keyTakeawaysPt: [
          'Primeiros 5 ingredientes = cerca de 70% a 85% do veículo da fórmula.',
          'Ativos eficazes abaixo de 1% (como Madecassoside, Ceramide NP, Adenosine ou Sodium Hyaluronate) continuam a ter função cosmética relevante mesmo no meio/fim da lista.',
          'Os 26+ alergénios de fragrância regulamentados na UE (ex.: Limonene, Linalool) surgem obrigatoriamente declarados no fim quando excedem 0,001% em produtos não enxaguados.',
        ],
      },
    ],
    numberedStepsTitlePt: 'Passo a passo para avaliar qualquer rótulo antes de comprar',
    numberedStepsTitleEn: 'Step-by-step checklist for reading any cosmetic label',
    numberedSteps: [
      {
        titlePt: 'Ler os primeiros 5 ingredientes (o veículo)',
        titleEn: 'Check the first 5 ingredients (the base vehicle)',
        detailPt:
          'Identifique se a base é aquosa leve (Aqua, Propanediol, Butylene Glycol), fermentada (Galactomyces) ou rica em lípidos (Squalane, Caprylic/Capric Triglyceride).',
        detailEn: 'See whether the vehicle is watery-light, fermented, or lipid-rich.',
      },
      {
        titlePt: 'Confirmar onde está o ativo anunciado na embalagem',
        titleEn: 'Locate the hero ingredient on the INCI list',
        detailPt:
          'Verifique se o ingrediente em destaque está presente de forma coerente com a sua concentração habitual de uso cosmético.',
        detailEn: 'Confirm the advertised active is genuinely present at an appropriate position.',
      },
      {
        titlePt: 'Inspecionar o final da lista se tiver pele reativa',
        titleEn: 'Scan the bottom of the list if you have reactive skin',
        detailPt:
          'Procure "Parfum / Fragrance", óleos essenciais ou ácidos esfoliantes (Salicylic Acid, Glycolic Acid) caso prefira evitá-los.',
        detailEn: 'Look for Parfum, essential oils, or exfoliating acids if your skin is easily irritated.',
      },
      {
        titlePt: 'Cruzar com as alternativas complementares',
        titleEn: 'Consider complementary ingredient alternatives',
        detailPt:
          'Lembre-se de que nenhum ingrediente isolado faz tudo: combine humectantes (Ácido Hialurónico), suporte de barreira (Ceramidas) e FPS 50+.',
        detailEn: 'No single active solves everything: pair humectants, barrier lipids, and daily SPF.',
      },
    ],
    whatToAvoidPt: [
      'Julgar um produto apenas por percentagens gigantescas no rótulo sem olhar para o equilíbrio global da fórmula.',
      'Comprar cosméticos sem lista INCI visível em alfabeto latino antes do pagamento.',
    ],
    whatToAvoidEn: [
      'Judging a formula solely by a huge front-label percentage without checking overall balance.',
      'Buying cosmetics online that hide the Latin INCI ingredient list.',
    ],
    faqs: [
      {
        questionPt: 'Porque aparece "Alcohol" nalguns cosméticos e são todos iguais?',
        answerPt:
          'Não são iguais. Álcoois gordos como Cetyl Alcohol, Cetearyl Alcohol e Stearyl Alcohol são emolientes suaves que hidratam e estabilizam cremes. Já "Alcohol Denat." ou "Ethanol" evaporam rapidamente para dar toque seco, podendo ressecar peles mais secas.',
        questionEn: 'Are all alcohols in INCI lists drying?',
        answerEn:
          'No. Fatty alcohols like Cetearyl Alcohol and Cetyl Alcohol are soothing emollients, unlike volatile Alcohol Denat.',
      },
    ],
    productIds: ['prod-7', 'prod-1', 'prod-2'],
    relatedRoutineSlugs: ['pele-mista-desidratada-clima-portugues', 'pele-madura-firmeza-luminosidade-pdrn'],
    relatedIngredientSlugs: ['pdrn-polinucleotidos-coreanos', 'galactomyces-ferment-filtrate', 'niacinamida-4-por-cento'],
    relatedGuideSlugs: ['como-escolher-produtos-coreanos-pele-sensivel', 'k-beauty-portugal-envio-uniao-europeia'],
    studioAssetFilename: 'pdrn_serum_bottle_1792793543790.jpg',
    imageAltPt: 'Frasco conta-gotas de sérum coreano com lista INCI transparente sobre pedra travertino — Seoul Glow',
    imageAltEn: 'Korean serum dropper bottle with transparent EU INCI labeling on travertine stone — Seoul Glow',
  },
  {
    slug: 'k-beauty-portugal-envio-uniao-europeia',
    categoryTagPt: 'GUIA PRÁTICO · PORTUGAL & UNIÃO EUROPEIA',
    categoryTagEn: 'PRACTICAL GUIDE · PORTUGAL & EU DISPATCH',
    readingTimeMinutes: 5,
    h1Pt: 'K-Beauty em Portugal: vantagens de comprar cosméticos coreanos com envio da União Europeia',
    h1En: 'K-Beauty in Portugal: Why EU-Dispatched & CPNP-Compliant Korean Skincare Matters',
    seoTitlePt: 'K-Beauty em Portugal com Envio da União Europeia | Seoul Glow',
    seoDescriptionPt:
      'Onde comprar K-Beauty autêntica em Portugal sem taxas alfandegárias: expedição da União Europeia em 2–5 dias úteis, IVA incluído e conformidade Reg. (CE) n.º 1223/2009.',
    seoKeywordsPt: [
      'K-beauty em Portugal',
      'produtos coreanos com envio da União Europeia',
      'comprar cosmética coreana Portugal sem alfândega',
      'regulamento 1223/2009 cosméticos coreanos CPNP',
      'cosmética coreana autêntica',
    ],
    directQuestionPt: 'Qual a diferença entre encomendar K-Beauty da União Europeia ou fora da UE?',
    directQuestionEn: 'What is the difference between ordering K-Beauty from within the EU vs outside the EU?',
    directAnswerPt:
      'Ao comprar cosmética coreana expedida a partir da União Europeia com conformidade europeia, recebe a encomenda em 2 a 5 dias úteis em Portugal Continental, sem retenção nem taxas de desalfandegamento, com IVA já incluído em Euros (€), direito legal de livre resolução de 14 dias e garantia de que a fórmula cumpre o Regulamento (CE) n.º 1223/2009 (dossiê de segurança PIF, notificação CPNP e Pessoa Responsável na UE).',
    directAnswerEn:
      'Ordering EU-dispatched K-Beauty guarantees 2–5 business day delivery in Portugal, zero customs clearance fees, VAT-inclusive Euro pricing, 14-day statutory EU withdrawal rights, and Regulation (EC) No 1223/2009 safety compliance.',
    sections: [
      {
        headingPt: 'O que exige o Regulamento (CE) n.º 1223/2009 aos cosméticos vendidos em Portugal',
        headingEn: 'What EU Regulation (EC) No 1223/2009 requires for cosmetics sold in Portugal',
        paragraphsPt: [
          'Para um produto cosmético sul-coreano ser comercializado legalmente ao consumidor europeu, não basta ser popular nas redes sociais: tem de possuir Avaliação de Segurança (CPSR) assinada por avaliador qualificado, Ficheiro de Informações sobre o Produto (PIF), notificação prévia no portal europeu CPNP e identificação de uma Pessoa Responsável sediada na UE.',
          'Em Portugal, o INFARMED supervisiona a conformidade de rotulagem (incluindo precauções de utilização e função do produto em língua portuguesa) para proteger o consumidor.',
        ],
        paragraphsEn: [
          'Cosmetics placed on the EU market require a Cosmetic Product Safety Report (CPSR), Product Information File (PIF), CPNP notification, and a designated EU Responsible Person.',
        ],
        keyTakeawaysPt: [
          'Zero surpresas na entrega: sem taxas administrativas de desalfandegamento nem esperas de 3 a 5 semanas.',
          'Conservação térmica adequada: transporte europeu curto evita semanas em contentores sujeitos a calor extremo que degrada filtros UV e antioxidantes.',
          ' Apoio ao consumidor em português, Livro de Reclamações Eletrónico e garantia de devolução de 14 dias (selado).',
        ],
      },
    ],
    numberedStepsTitlePt: 'Como montar a sua primeira encomenda K-Beauty adaptada a Portugal',
    numberedStepsTitleEn: 'How to build your first Portugal-adapted K-Beauty order',
    numberedSteps: [
      {
        titlePt: 'Começar por identificar o seu perfil atual (e não apenas "tendências")',
        titleEn: 'Identify your current skin profile rather than chasing trends',
        detailPt:
          'Use a Análise Facial com IA gratuita ou o Questionário de Pele da Seoul Glow considerando a estação do ano e o seu ambiente diário.',
        detailEn: 'Use Seoul Glow’s free AI Skin Analysis or Questionnaire tailored to your daily climate.',
      },
      {
        titlePt: 'Priorizar os 3 pilares essenciais antes de séruns secundários',
        titleEn: 'Prioritize the 3 essential pillars first',
        detailPt:
          'Garanta primeiro limpeza suave, hidratação equilibrada e protetor solar fluido FPS 50+ PA++++.',
        detailEn: 'Secure a gentle cleanser, balanced moisturizer/essence, and daily SPF 50+ PA++++ first.',
      },
      {
        titlePt: 'Aproveitar portes gratuitos a partir de €75,00 em Portugal e UE',
        titleEn: 'Enjoy free shipping from €75.00 across Portugal & EU',
        detailPt:
          'Um conjunto essencial de 2 a 3 cuidados atinge facilmente envio expresso gratuito sem custos ocultos.',
        detailEn: 'A curated 2–3 product routine qualifies for complimentary express EU delivery.',
      },
    ],
    whatToAvoidPt: [
      'Encomendar protetores solares ou séruns em marketplaces não verificados sem lote, validade ou Pessoa Responsável na UE.',
      'Acumular produtos abertos além do prazo PAO (ex.: 12M após abertura).',
    ],
    whatToAvoidEn: [
      'Ordering unverified cosmetics from marketplaces without batch codes or an EU Responsible Person.',
      'Keeping opened bottles past their PAO period (e.g., 12M after opening).',
    ],
    faqs: [
      {
        questionPt: 'Pago taxas de alfândega em encomendas da Seoul Glow para Lisboa, Porto ou Ilhas?',
        answerPt:
          'Não. Todos os preços são apresentados em Euros (€) com IVA incluído e a expedição processa-se no espaço económico da União Europeia, sem taxas alfandegárias adicionais.',
        questionEn: 'Do I pay customs duties on orders to mainland Portugal or the Islands?',
        answerEn:
          'No. All prices include statutory VAT in Euros (€) with intra-EU dispatch and zero customs fees.',
      },
    ],
    productIds: ['prod-1', 'prod-4', 'prod-7'],
    relatedRoutineSlugs: ['pele-mista-desidratada-clima-portugues', 'pele-sensivel-vermelhidao-conforto-barreira'],
    relatedIngredientSlugs: ['galactomyces-ferment-filtrate', 'pdrn-polinucleotidos-coreanos'],
    relatedGuideSlugs: ['como-ler-ingredientes-inci-cosmeticos-coreanos', 'melhor-protetor-solar-coreano-pele-oleosa'],
    studioAssetFilename: 'seoul_hero_campaign_1792789956605.jpg',
    imageAltPt: 'Curadoria de cosmética coreana autêntica em Portugal e União Europeia — Seoul Glow',
    imageAltEn: 'Authentic Korean skincare curation for Portugal and the European Union — Seoul Glow',
  },
];

export function getSeoPillarGuideBySlug(rawSlug: string): SeoPillarGuide | undefined {
  const clean = rawSlug.trim().toLowerCase();
  return SEO_PILLAR_GUIDES.find((g) => g.slug === clean);
}
