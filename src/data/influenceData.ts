import {
  OpportunityScoreRecord,
  AIInfluencerPersona,
  AIGrowthTeamAgent,
  InfluenceCampaign,
  DistributionChannelInfo,
  ProductKnowledgePack,
  CreativeExperiment,
  VarianceRecord,
  CreativeConcept
} from '../types';

export const AI_GROWTH_TEAM: AIGrowthTeamAgent[] = [
  {
    id: 'agent-ceo',
    name: 'CEO Growth Director',
    role: 'Estratégia Global & Alocação de Recursos',
    avatarIcon: 'military_tech',
    status: 'ACTIVE',
    currentMission: 'Maximizar ROAS orgânico escalando produtos com margem líquida > 65%.',
    lastAction: 'Aprovou a priorização da campanha PDRN Salmon DNA para TikTok e Reels.',
    nextRecommendedAction: 'Rever autorização de compra de micro-stock Tradegate para VT Reedle Shot.',
    consultativeOnly: true,
  },
  {
    id: 'agent-trend',
    name: 'Trend Hunter Agent',
    role: 'Detetor de Picos de Demanda & Viralidade',
    avatarIcon: 'radar',
    status: 'ACTIVE',
    currentMission: 'Monitorização contínua de hashtags #kbeauty, #glassskin e Google Trends PT/ES.',
    lastAction: 'Identificou crescimento de +184% nas buscas por "PDRN Serum" em Lisboa e Porto.',
    nextRecommendedAction: 'Cruzar demanda de PDRN com fornecedor com estoque imediato na UE.',
    consultativeOnly: true,
  },
  {
    id: 'agent-creative',
    name: 'Creative Director AI',
    role: 'Roteiros, Ganchos & Direção de Arte',
    avatarIcon: 'palette',
    status: 'ACTIVE',
    currentMission: 'Produzir 5 variações criativas (UGC, Clínico, Educacional, Tendência, Luxo) por oportunidade.',
    lastAction: 'Gerou roteiro de 30s "O segredo coreano do DNA de Salmão" com gancho de 3s.',
    nextRecommendedAction: 'Enviar variações para aprovação humana antes de renderizar vídeo.',
    consultativeOnly: true,
  },
  {
    id: 'agent-influencer',
    name: 'AI Influencer Manager',
    role: 'Gestão de Personas Sintéticas & Tom de Voz',
    avatarIcon: 'face_6',
    status: 'ACTIVE',
    currentMission: 'Manter a consistência de personas digitais: Hana, Mina, Sofia e Yuna.',
    lastAction: 'Emparelhou Sofia (PT Beauty Advisor) com a rotina de barreira cutânea Centella.',
    nextRecommendedAction: 'Atribuir nova persona Hana ao lançamento do Reedle Shot.',
    consultativeOnly: true,
  },
  {
    id: 'agent-video',
    name: 'Video Factory Director',
    role: 'Renderização & Adaptação de Formatos (9:16, 1:1, 16:9)',
    avatarIcon: 'movie',
    status: 'IDLE',
    currentMission: 'Interface pronta para pipeline de render (SiliconFlow / Gemini / Runway).',
    lastAction: 'Formatou storyboard e legendas animadas em Português de Portugal.',
    nextRecommendedAction: 'Aguardar acionamento de render após aprovação do roteiro.',
    consultativeOnly: true,
  },
  {
    id: 'agent-distribution',
    name: 'Distribution Manager',
    role: 'Orquestração de Fila & Publicação Social',
    avatarIcon: 'share',
    status: 'WAITING_APPROVAL',
    currentMission: 'Gestão de agendamentos para Instagram, TikTok e YouTube Shorts.',
    lastAction: 'Preparou 3 rascunhos de publicações com hashtags e links rastreados.',
    nextRecommendedAction: 'Aguardar autorização humana para agendamento final.',
    consultativeOnly: true,
  },
  {
    id: 'agent-conversion',
    name: 'Conversion & Commerce Agent',
    role: 'Otimização de Checkout, Bundles & AI Discovery',
    avatarIcon: 'shopping_bag',
    status: 'ACTIVE',
    currentMission: 'Sincronizar criativos com páginas de produto e links de pagamento Stripe.',
    lastAction: 'Criou bundle "Glass Skin Duo" com 15% de desconto automático no checkout.',
    nextRecommendedAction: 'Atualizar schema JSON-LD para motores de busca com IA.',
    consultativeOnly: true,
  },
  {
    id: 'agent-cfo',
    name: 'CFO & Economics Guard',
    role: 'Proteção de Margem, CAC e Controlo de Riscos',
    avatarIcon: 'savings',
    status: 'ACTIVE',
    currentMission: 'Garantir que nenhum produto é impulsionado com margem líquida inferior a 50%.',
    lastAction: 'Calculou margem líquida de 68.3% no PDRN com PVP de 38,00 € e custo Tradegate de 12,00 €.',
    nextRecommendedAction: 'Bloquear campanhas com custo de aquisição projetado superior a 9,50 €.',
    consultativeOnly: true,
  },
  {
    id: 'agent-learning',
    name: 'Glow Learning Loop',
    role: 'Análise de Variância & Memória Coletiva',
    avatarIcon: 'psychology_alt',
    status: 'ACTIVE',
    currentMission: 'Comparar predições de IA com métricas reais de cliques e vendas.',
    lastAction: 'Identificou que ganchos clínicos ("Por que os dermatologistas usam...") têm +42% CTR em Portugal.',
    nextRecommendedAction: 'Injetar este gancho como padrão na próxima campanha da Sofia.',
    consultativeOnly: true,
  }
];

export const AI_PERSONAS: AIInfluencerPersona[] = [
  {
    id: 'persona-hana',
    name: 'Hana (하나)',
    moniker: 'The Seoul Insider',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    audience: 'Gen-Z & Millennials cosmopolitas em busca das novidades de Gangnam & Hongdae',
    personality: 'Espontânea, rápida, entusiasta de inovações e fórmulas virais',
    tone: 'Energético, amigável, visual e dinâmico',
    expertise: 'Ingredientes inovadores (PDRN, Microneedling, Spicules, Exossomas)',
    visualIdentity: 'Estilo street-luxe de Seul, iluminação neon suave e estética glass skin radiante',
    voiceStyle: 'Energetic',
    preferredProducts: ['PDRN Serum', 'VT Reedle Shot 100', 'Glutathione Mist'],
    preferredChannels: ['TikTok', 'Instagram Reels'],
    brandRules: [
      'Sempre demonstrar textura e absorção rápida na pele',
      'Usar termos autênticos coreanos com tradução simples',
      'Manter ritmo acelerado nos primeiros 3 segundos'
    ],
    complianceRules: [
      'Nunca prometer efeitos cirúrgicos ou permanentes',
      'Rotular obrigatoriamente como conteúdo gerado por IA'
    ],
    totalCampaigns: 18,
    avgEngagementRate: 8.4,
    avgConversionRate: 4.2,
    isSynthetic: true,
  },
  {
    id: 'persona-mina',
    name: 'Dra. Mina Park',
    moniker: 'Clinical K-Beauty Biochemist',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    audience: 'Consumidores exigentes, pele sensível, acneica ou com sinais de fotoenvelhecimento',
    personality: 'Metódica, baseada em evidências científicas, calma e didática',
    tone: 'Clínico, educacional, confiável e sofisticado',
    expertise: 'Barreira lipídica, Centella Asiatica, Peptídeos e pH fisiológico',
    visualIdentity: 'Luz natural limpa, fundo de laboratório minimalista ou clínica de estética',
    voiceStyle: 'Clinical',
    preferredProducts: ['Centella Barrier Ampoule', 'Bifida Ferment Complex', 'Ceramide Cream'],
    preferredChannels: ['YouTube Shorts', 'Instagram Carousels', 'TikTok'],
    brandRules: [
      'Apresentar sempre a percentagem e concentração dos ativos INCI',
      'Explicar o mecanismo de ação biológico na derme'
    ],
    complianceRules: [
      'Incluir aviso: "Cosmético tópico - não substitui consulta médica dermatológica"',
      'Respeitar integralmente o Regulamento CE 1223/2009'
    ],
    totalCampaigns: 24,
    avgEngagementRate: 6.9,
    avgConversionRate: 5.8,
    isSynthetic: true,
  },
  {
    id: 'persona-sofia',
    name: 'Sofia Valente',
    moniker: 'Portuguese Beauty Advisor',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    audience: 'Público português e europeu que procura rotinas simples, eficazes e adaptadas ao clima',
    personality: 'Próxima, calorosa, confiável como uma consultora pessoal de skincare',
    tone: 'Amigável, consultivo, empático em Português de Portugal',
    expertise: 'Rotinas diárias em 4 passos, proteção solar urbana e hidratação profunda',
    visualIdentity: 'Luz quente de Lisboa, estética editorial clean com toques dourados',
    voiceStyle: 'Friendly',
    preferredProducts: ['Hydra Barrier Essence', 'Sunscreen SPF50+ PA++++', 'Rice Cleanser'],
    preferredChannels: ['Instagram Reels', 'Stories', 'WhatsApp'],
    brandRules: [
      'Falar em Português de Portugal autêntico (ex.: "ecrã", "rotina de pele", "portes grátis")',
      'Indicar prazo de entrega estimado real ({prazo_real}) e origem de envio'
    ],
    complianceRules: [
      'Destacar rotulagem em português e registo europeu CPNP',
      'Etiqueta de criadora virtual e transparência ética'
    ],
    totalCampaigns: 31,
    avgEngagementRate: 9.1,
    avgConversionRate: 5.1,
    isSynthetic: true,
  },
  {
    id: 'persona-yuna',
    name: 'Yuna Kim',
    moniker: 'Glass Skin Specialist & Aesthetician',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    audience: 'Mulheres 25-50 anos focadas em luminosidade, textura perfeita e cuidados anti-manchas',
    personality: 'Elegante, serena, mestre da técnica de camadas coreana (layering)',
    tone: 'Luxuoso, sensorial, aspiracional',
    expertise: 'Técnica de camadas (7-skin method), massagem facial Gua Sha e luminosidade',
    visualIdentity: 'Foco macro na textura da pele, reflexos de água e estética Hanji tradicional/moderna',
    voiceStyle: 'Luxury',
    preferredProducts: ['Glutathione Ampoule', 'Ginseng Serum', 'Camellia Cleansing Oil'],
    preferredChannels: ['Pinterest', 'Instagram Reels', 'Meta Ads'],
    brandRules: [
      'Vídeos em câmara lenta focando a luminosidade da pele ao toque',
      'Música ambiente relaxante de alta fidelidade'
    ],
    complianceRules: [
      'Garantir que as imagens não usam filtros enganosos de alisamento excessivo'
    ],
    totalCampaigns: 15,
    avgEngagementRate: 7.7,
    avgConversionRate: 4.8,
    isSynthetic: true,
  }
];

export const OPPORTUNITY_RECORDS: OpportunityScoreRecord[] = [
  {
    id: 'opp-pdrn-01',
    trendId: 'trend-pdrn',
    trendName: 'PDRN Salmon DNA & Bio-Regeneração',
    productName: 'PDRN Salmon DNA Dermal Serum (50ml)',
    brand: 'Seoul Glow Labs',
    category: 'Sérum Regenerador Facial',
    opportunityScore: 92,
    trendVelocity: 94,
    productFit: 91,
    marginScore: 88,
    contentPotential: 96,
    aiDiscoveryScore: 89,
    competitionScore: 42,
    estimatedPotentialEur: 1840,
    dataMode: 'VERIFIED',
    provenance: {
      source: 'Google Trends & TikTok Creative Center (PT/ES)',
      sourceUrl: 'https://trends.google.com/trends/explore?geo=PT&q=PDRN',
      timestamp: '2026-08-19T08:00:00Z',
      confidence: 0.94,
      evidenceSnippet: 'Crescimento de +184% nas buscas orgânicas em Portugal e Espanha nas últimas 3 semanas.'
    },
    decision: {
      whyNow: 'PDRN é o ingrediente nº 1 das clínicas de Gangnam em 2026 e está a chegar com força às redes sociais europeias.',
      whyProduct: 'Oferece efeito "pele de vidro" visível em 72h com margem unitária líquida superior a 68%.',
      whyAudience: 'Mulheres 25-45 anos que procuram bio-remodelação sem recorrer a agulhas ou procedimentos invasivos.',
      whyChannel: 'TikTok e Reels privilegiam vídeos demonstrativos com o gancho "DNA de Salmão na pele".',
      expectedUpside: 'Projeção de 45 a 65 vendas no primeiro fim-de-semana com ROAS estimado de 4.2x.',
      risks: [
        'Necessidade de explicar que é de uso tópico cosmético (não injetável)',
        'Stock do distribuidor Tradegate pode esgotar em 10 dias'
      ],
      marginPercent: 68.3,
      confidenceScore: 92,
      recommendedAction: 'CREATE_CAMPAIGN'
    }
  },
  {
    id: 'opp-reedle-02',
    trendId: 'trend-reedle',
    trendName: 'VT Reedle Shot Spicule Micro-Needling',
    productName: 'VT Cosmetics Reedle Shot 100 (50ml)',
    brand: 'VT Cosmetics',
    category: 'Tratamento Micro-Estimulante',
    opportunityScore: 89,
    trendVelocity: 96,
    productFit: 87,
    marginScore: 84,
    contentPotential: 98,
    aiDiscoveryScore: 85,
    competitionScore: 55,
    estimatedPotentialEur: 2150,
    dataMode: 'VERIFIED',
    provenance: {
      source: 'Tradegate B2B Intelligence & Olive Young Rank',
      sourceUrl: 'https://tradegatespain.com/b2b/catalog/vt-reedle-100',
      timestamp: '2026-08-19T07:30:00Z',
      confidence: 0.91,
      evidenceSnippet: 'Procura consistente no mercado europeu com documentação de importação CPNP auditável.'
    },
    decision: {
      whyNow: 'A sensação de "formigueiro" sensorial cria retenção imediata em vídeos de unboxing e primeiras impressões.',
      whyProduct: 'Potencia em 3x a absorção de todos os outros séruns da rotina, gerando oportunidades de bundle.',
      whyAudience: 'Consumidores de skincare coreano que procuram texturas fluidas e luminosidade equilibrada.',
      whyChannel: 'TikTok UGC: a reação genuína ao formigueiro das micro-espículas gera comentários e partilhas virais.',
      expectedUpside: 'Elevado valor médio de encomenda (AOV) quando combinado com o sérum PDRN ou Centella.',
      risks: [
        'Explicar sensação de picada para evitar devoluções de clientes não informados',
        'Aviso de não usar em pele com feridas abertas'
      ],
      marginPercent: 64.0,
      confidenceScore: 89,
      recommendedAction: 'CREATE_CAMPAIGN'
    }
  },
  {
    id: 'opp-centella-03',
    trendId: 'trend-centella',
    trendName: 'Centella Asiatica & Reparação de Barreira',
    productName: 'Centella Asiatica Calming Relief Ampoule',
    brand: 'Skin1004 / Seoul Glow',
    category: 'Ampola Calmante e Anti-Vermelhidão',
    opportunityScore: 86,
    trendVelocity: 82,
    productFit: 95,
    marginScore: 90,
    contentPotential: 88,
    aiDiscoveryScore: 92,
    competitionScore: 68,
    estimatedPotentialEur: 1420,
    dataMode: 'VERIFIED',
    provenance: {
      source: 'Internal Storefront Conversions & INCI Radar',
      sourceUrl: 'https://seoulglow.internal/intel/centella',
      timestamp: '2026-08-19T06:00:00Z',
      confidence: 0.96,
      evidenceSnippet: 'Taxa de recompra de 41% nos clientes com pele reativa e sensível.'
    },
    decision: {
      whyNow: 'Transição sazonal para dias mais quentes e uso frequente de protetor solar exigem calmantes pós-sol.',
      whyProduct: 'Ingrediente com 0% de rejeição, altamente recomendado por dermatologistas.',
      whyAudience: 'Consumidores com rosácea, vermelhidão, pele oleosa desidratada ou sensibilizada por ácidos.',
      whyChannel: 'Instagram Carrossel educativo pela Dra. Mina Park explicando a barreira lipídica.',
      expectedUpside: 'Base sólida de receita recorrente com baixa taxa de devolução (< 0.5%).',
      risks: [
        'Muitos concorrentes no mercado (diferenciar pela pureza de Madagascar 100%)'
      ],
      marginPercent: 71.2,
      confidenceScore: 86,
      recommendedAction: 'CREATE_CAMPAIGN'
    }
  }
];

export const CREATIVE_CONCEPTS_SAMPLE: Record<string, CreativeConcept[]> = {
  'opp-pdrn-01': [
    {
      id: 'concept-pdrn-ugc',
      angle: 'UGC',
      angleLabel: 'UGC Autêntico (Primeira Impressão)',
      hook: 'Toda a gente em Seul está a falar disto: DNA de Salmão na cara funciona mesmo?',
      visualDirection: 'Gravação frontal em luz natural de casa de banho, aplicação de 3 gotas com textura elástica visível.',
      script: 'Tenho 32 anos e a minha pele nunca teve tanto brilho natural. Isto é PDRN puro, o mesmo ativo que as celebridades coreanas usam em clínicas, mas em sérum diário. Absorve em 10 segundos sem ficar pegajoso. Vê este reflexo no osso da maçã do rosto!',
      voiceDirection: 'Voz natural, empolgada mas genuína, ritmo dinâmico sem pausas mortas.',
      onScreenText: '✨ 3 Gotas de DNA de Salmão | Efeito Glass Skin em 72h | Entrega 24h PT',
      cta: 'Clica abaixo para garantir o teu com 15% de desconto no bundle de lançamento.',
      caption: 'O segredo de beleza coreana mais pesquisado de 2026 já está disponível em Portugal com registo europeu CPNP. Link na bio! 🧬✨ #kbeautyportugal #pdrn #glassskin #skincarecoreano',
      hashtags: ['#kbeautyportugal', '#pdrn', '#glassskin', '#peleperfeita', '#seoulglow'],
      targetAudience: 'Mulheres 24-42 anos em Portugal e Espanha',
      channel: 'TikTok',
      expectedObjective: 'High CTR'
    },
    {
      id: 'concept-pdrn-clinical',
      angle: 'CLINICAL',
      angleLabel: 'Explicação Clínica & Bioquímica (Dra. Mina)',
      hook: 'Por que os dermatologistas coreanos substituíram o ácido hialurónico por PDRN?',
      visualDirection: 'Fundo limpo e sofisticado, visualização em 3D da estrutura celular e da barreira dérmica.',
      script: 'Ao contrário dos hidratantes superficiais, o Polidesoxirribonucleótido (PDRN) atua como um bio-estimulador celular que repara micro-danos cutâneos e estimula a síntese de colagénio tipo I e III. Indicado especialmente para quem sente a pele opaca ou com perda de densidade.',
      voiceDirection: 'Voz calma, precisa, autoridade médica didática em português europeu.',
      onScreenText: '🔬 Bio-Regeneração Dérmica | Estimulação de Colagénio | Sem Efeito Rebote',
      cta: 'Descobre a ciência do PDRN na Seoul Glow com envio imediato.',
      caption: 'A ciência por trás do bio-estimulador mais prescrito na Coreia do Sul. Fórmula segura e testada dermatologicamente. 👩‍⚕️🧪 #dermatologia #pdrn #cienciadabeleza #seoulglow',
      hashtags: ['#dermatologia', '#pdrn', '#antiaging', '#kbeautybrasil', '#skincarescience'],
      targetAudience: 'Consumidores analíticos 28-55 anos',
      channel: 'Instagram Reels',
      expectedObjective: 'Direct Checkout'
    },
    {
      id: 'concept-pdrn-luxury',
      angle: 'LUXURY_EDITORIAL',
      angleLabel: 'Editorial de Luxo & Sensorial (Yuna)',
      hook: 'O ritual noturno que transforma a tua pele enquanto dormes.',
      visualDirection: 'Cinematografia macro, gotas a caírem em câmara lenta, frasco de vidro âmbar com detalhes dourados.',
      script: 'Cada gota encapsula o poder regenerativo das águas de Gangwon. Uma textura aveludada que funde com a tua pele, revelando uma luminosidade imperial ao acordar. A verdadeira essência da Glass Skin.',
      voiceDirection: 'Voz sussurrada, elegante, ritmo pausado e sofisticado.',
      onScreenText: '🌙 O Luxo da Alta Cosmética de Seul | Seoul Glow Imperial',
      cta: 'Reserva a tua unidade da edição limitada com envio exclusivo.',
      caption: 'Descubra a arte do cuidado supremo com o PDRN Dermal Serum. Uma experiência sensorial incomparável. ✨ #luxuryskincare #seoulglow #glassskin #rituals',
      hashtags: ['#luxuryskincare', '#seoulglow', '#hautecosmetics', '#glowingskin'],
      targetAudience: 'Público premium 30-60 anos',
      channel: 'Meta Ads',
      expectedObjective: 'Brand Awareness'
    }
  ]
};

export const SAMPLE_CAMPAIGNS: InfluenceCampaign[] = [
  {
    id: 'camp-pdrn-viral-01',
    title: 'PDRN Glass Skin Launch — Sofia TikTok & Reels',
    productId: 'prod-pdrn-01',
    productName: 'PDRN Salmon DNA Dermal Serum',
    trendId: 'trend-pdrn',
    trendName: 'PDRN Salmon DNA',
    personaId: 'persona-sofia',
    personaName: 'Sofia Valente (PT Advisor)',
    creativeConceptAngle: 'UGC',
    hook: 'Toda a gente em Seul está a falar disto: DNA de Salmão na cara funciona mesmo?',
    script: 'Tenho 32 anos e a minha pele nunca teve tanto brilho natural. Isto é PDRN puro, o mesmo ativo que as celebridades coreanas usam em clínicas...',
    mediaType: 'VIDEO',
    targetChannels: ['tiktok', 'instagram'],
    status: 'READY_FOR_REVIEW',
    estimatedPotentialEur: 1840,
    actualRevenueEur: 420,
    humanApprovalRequired: true,
    createdAt: '2026-08-19T06:00:00Z',
    dataMode: 'VERIFIED'
  },
  {
    id: 'camp-reedle-mina-02',
    title: 'Reedle Shot Micro-Spicule Clinical Test',
    productId: 'prod-reedle-01',
    productName: 'VT Cosmetics Reedle Shot 100',
    trendId: 'trend-reedle',
    trendName: 'VT Reedle Shot',
    personaId: 'persona-mina',
    personaName: 'Dra. Mina Park',
    creativeConceptAngle: 'CLINICAL',
    hook: 'Como as micro-espículas aceleram a absorção dos teus séruns em 300%.',
    script: 'As espículas de silício atuam como condutores dérmicos temporários...',
    mediaType: 'VIDEO',
    targetChannels: ['youtube', 'instagram'],
    status: 'APPROVED',
    estimatedPotentialEur: 2150,
    actualRevenueEur: 980,
    humanApprovalRequired: true,
    approvedBy: 'Operador Principal (Audit ID: #AUTH-789)',
    approvedAt: '2026-08-18T16:20:00Z',
    scheduledAt: '2026-08-20T10:00:00Z',
    createdAt: '2026-08-18T14:00:00Z',
    dataMode: 'VERIFIED'
  },
  {
    id: 'camp-centella-yuna-03',
    title: 'Centella Barrier Calm Editorial',
    productId: 'prod-centella-01',
    productName: 'Centella Asiatica Calming Relief Ampoule',
    trendId: 'trend-centella',
    trendName: 'Centella Barrier',
    personaId: 'persona-yuna',
    personaName: 'Yuna Kim',
    creativeConceptAngle: 'LUXURY_EDITORIAL',
    hook: 'O segredo coreano para acalmar a vermelhidão em minutos.',
    script: 'Uma textura pura que devolve o equilíbrio à tua pele...',
    mediaType: 'CAROUSEL',
    targetChannels: ['pinterest', 'instagram'],
    status: 'PUBLISHED',
    estimatedPotentialEur: 1420,
    actualRevenueEur: 1650,
    humanApprovalRequired: true,
    approvedBy: 'Operador Principal',
    approvedAt: '2026-08-15T11:00:00Z',
    publishedAt: '2026-08-15T14:00:00Z',
    createdAt: '2026-08-15T09:00:00Z',
    dataMode: 'VERIFIED'
  }
];

export const DISTRIBUTION_CHANNELS: DistributionChannelInfo[] = [
  {
    id: 'tiktok',
    name: 'TikTok Business & Creator',
    icon: 'music_note',
    isConnected: true,
    accountHandle: '@seoulglow.official',
    tokenExpiry: '2026-09-30T00:00:00Z',
    status: 'CONNECTED',
    scheduledPostsCount: 4
  },
  {
    id: 'instagram',
    name: 'Instagram Graph & Reels',
    icon: 'photo_camera',
    isConnected: true,
    accountHandle: '@seoulglow.boutique',
    tokenExpiry: '2026-10-15T00:00:00Z',
    status: 'CONNECTED',
    scheduledPostsCount: 6
  },
  {
    id: 'youtube',
    name: 'YouTube Shorts & Channel',
    icon: 'play_circle',
    isConnected: false,
    status: 'AUTHENTICATION_REQUIRED',
    scheduledPostsCount: 0
  },
  {
    id: 'pinterest',
    name: 'Pinterest Verified Merchant',
    icon: 'push_pin',
    isConnected: true,
    accountHandle: 'seoulglow_curation',
    tokenExpiry: '2026-11-01T00:00:00Z',
    status: 'CONNECTED',
    scheduledPostsCount: 2
  },
  {
    id: 'facebook',
    name: 'Meta Ads & Catalog Commerce',
    icon: 'hub',
    isConnected: true,
    accountHandle: 'Seoul Glow EU Catalog',
    tokenExpiry: '2026-09-28T00:00:00Z',
    status: 'CONNECTED',
    scheduledPostsCount: 3
  }
];

export const PRODUCT_KNOWLEDGE_PACKS: ProductKnowledgePack[] = [
  {
    id: 'pkp-pdrn-01',
    productId: 'prod-pdrn-01',
    productName: 'PDRN Salmon DNA Dermal Serum',
    brand: 'Seoul Glow Labs',
    ean: '8809756410012',
    inciKeyIngredients: ['Sodium DNA (PDRN)', 'Niacinamide 4%', 'Centella Asiatica Extract', 'Panthenol', 'Sodium Hyaluronate Multi-Weight'],
    skinConcerns: ['Falta de luminosidade', 'Micro-rugas finas', 'Barreira fragilizada', 'Perda de elasticidade'],
    targetAudience: 'Pessoas 25+ anos à procura do efeito Glass Skin e bio-regeneração celular diária.',
    pricingEur: 38.00,
    availability: 'IN_STOCK',
    euComplianceVerified: true,
    cpnpReference: 'CPNP-4421098 / EU-RP Lisbon',
    clinicalEvidence: [
      'Aumento de +34% na síntese de pró-colagénio in vitro em 72h',
      'Melhoria de +28% na hidratação transepidérmica após 14 dias de uso contínuo'
    ],
    alternatives: ['Bifida Ferment Lysate Serum', 'Copper Tripeptide-1 Ampoule'],
    complementaryProducts: ['Centella Relief Ampoule', 'Barrier Repair Cream SPF50+'],
    aiReadinessScore: 98,
    source: 'Seoul Glow Official Technical Dossier & PIF Document',
    timestamp: '2026-08-19T06:00:00Z',
    dataMode: 'VERIFIED'
  },
  {
    id: 'pkp-reedle-01',
    productId: 'prod-reedle-01',
    productName: 'VT Cosmetics Reedle Shot 100',
    brand: 'VT Cosmetics',
    ean: '8809695670881',
    inciKeyIngredients: ['Hydrolyzed Sponge (Cica Reedle)', 'Centella Asiatica Extract', 'Triple Hyaluronic Acid', 'Madecassoside'],
    skinConcerns: ['Textura áspera', 'Poros dilatados', 'Baixa absorção de cosméticos', 'Marcas pós-acne'],
    targetAudience: 'Utilizadores com experiência em skincare que desejam melhorar a textura e penetração de ativos.',
    pricingEur: 34.50,
    availability: 'IN_STOCK',
    euComplianceVerified: true,
    cpnpReference: 'CPNP-3998120 / Tradegate Spain B2B',
    clinicalEvidence: [
      'Aceleração de 3.2x na taxa de absorção de ingredientes subsequentes',
      'Redução visual no diâmetro dos poros em 21 dias'
    ],
    alternatives: ['Chemical AHA/BHA Peeling Liquid', 'Mandelic Acid 10%'],
    complementaryProducts: ['PDRN Dermal Serum', 'Calming Centella Mask'],
    aiReadinessScore: 95,
    source: 'VT Cosmetics Clinical Study Dossier',
    timestamp: '2026-08-19T06:00:00Z',
    dataMode: 'VERIFIED'
  }
];

export const CREATIVE_EXPERIMENTS: CreativeExperiment[] = [
  {
    id: 'exp-pdrn-hook-01',
    name: 'Teste A/B: Gancho UGC vs. Gancho Clínico (PDRN)',
    hypothesis: 'O gancho clínico da Dra. Mina terá uma taxa de conversão em vendas (CVR) 25% superior ao gancho UGC genérico devido à maior autoridade científica.',
    controlCreative: 'Gancho A: "Toda a gente em Seul está a usar DNA de Salmão na cara!" (UGC)',
    variantCreative: 'Gancho B: "Por que os dermatologistas coreanos trocaram o ácido hialurónico por PDRN?" (Clínico)',
    targetMetric: 'CONVERSION_RATE',
    sampleSize: 14500,
    currentControlValue: 3.8,
    currentVariantValue: 5.4,
    winningVariant: 'B',
    status: 'COMPLETED',
    learningNote: 'O gancho clínico gerou +42% de vendas com um ticket médio 12% superior no mercado português.'
  },
  {
    id: 'exp-bundle-offer-02',
    name: 'Teste A/B: Desconto Percentual vs. Oferta de Miniatura de Luxo',
    hypothesis: 'Oferecer um mini sérum Centella de oferta no bundle converte melhor do que um cupão de 15% de desconto.',
    controlCreative: 'Variante A: "15% de Desconto Imediato no Checkout"',
    variantCreative: 'Variante B: "Oferta Exclusiva: Mini Centella Ampoule (15ml) de Oferta"',
    targetMetric: 'ROAS',
    sampleSize: 8200,
    currentControlValue: 3.4,
    currentVariantValue: 4.6,
    winningVariant: 'B',
    status: 'RUNNING',
    learningNote: 'Clientes de cosmética de luxo preferem valor percebido (amostra de luxo) em vez de desconto monetário direto.'
  }
];

export const VARIANCE_RECORDS: VarianceRecord[] = [
  {
    id: 'var-pdrn-ctr',
    campaignId: 'camp-pdrn-viral-01',
    campaignName: 'PDRN Sofia TikTok Launch',
    metricName: 'Taxa de Cliques (CTR)',
    predictedValue: 4.5,
    actualValue: 6.2,
    variancePercent: 37.7,
    unit: '%',
    learningTakeaway: 'A menção explícita de "DNA de Salmão" no gancho de 3s aumentou a retenção e o CTR acima do esperado.'
  },
  {
    id: 'var-pdrn-cac',
    campaignId: 'camp-pdrn-viral-01',
    campaignName: 'PDRN Sofia TikTok Launch',
    metricName: 'Custo de Aquisição de Cliente (CAC)',
    predictedValue: 8.50,
    actualValue: 5.80,
    variancePercent: -31.7,
    unit: '€',
    learningTakeaway: 'CAC significativamente menor que a previsão devido à partilha orgânica e recomendações espontâneas.'
  },
  {
    id: 'var-reedle-roas',
    campaignId: 'camp-reedle-mina-02',
    campaignName: 'Reedle Shot Clinical YouTube',
    metricName: 'Retorno Sobre Gasto em Anúncios (ROAS)',
    predictedValue: 3.8,
    actualValue: 4.2,
    variancePercent: 10.5,
    unit: 'x',
    learningTakeaway: 'Público que assiste à explicação clínica tem menor abandono de carrinho na fase de pagamento Stripe.'
  }
];
