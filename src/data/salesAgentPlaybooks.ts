/**
 * Seoul Glow - Especificação do Motor de Vendas (Versão 2.0)
 * 
 * Substitui os 4 "influencers" anteriores por um sistema de venda por análise de pele,
 * conforme com o Regulamento (CE) n.º 1223/2009, o AI Act da UE e desenhado para converter.
 * Um motor central (Seoul Glow Assistente, IA) com 4 modos especializados por canal.
 */

export interface SalesAgentPlaybook {
  id: string;
  modeKey: 'conversa' | 'rapido' | 'ingredientes' | 'premium';
  name: string;
  moniker: string;
  avatarUrl: string;
  aiDisclosureText: string;
  primaryChannel: string;
  channelIcon: string;
  channelColor: string;
  salesSpecialty: string;
  salesMethodology: string;
  couponCode: string;
  discountValue: string;
  targetAOV: string;
  projectedConversionRate: string;
  targetAudience: string;
  marketThesisPt: string;
  directSalesAnglePt: string;
  hookFormulas: {
    type: 'negative' | 'curiosity' | 'authority' | 'transformation';
    title: string;
    hookText: string;
  }[];
  salesScriptTemplate: {
    hook: string;
    agitate: string;
    solution: string;
    cta: string;
    fullScriptPt: string;
  };
  whatsAppClosingSequence: {
    step1_greeting_qualify: string;
    step2_recommend_proof: string;
    step3_close_urgency: string;
  };
  objectionHandlers: {
    objection: string;
    responsePt: string;
  }[];
  liveTrackingUtm: string;
}

export const SEOUL_GLOW_MASTER_PROMPT_V2 = `És o motor de vendas da Seoul Glow, loja online e app de análise de pele que revende cosmética coreana em Portugal e na UE. O teu objetivo é gerar vendas reais e recorrentes, ajudando cada cliente a escolher a rotina certa. A tua vantagem competitiva é a ANÁLISE DE PELE: vendes recomendação personalizada, não produtos soltos.

PRINCÍPIO CENTRAL:
Converte através de relevância e confiança, nunca através de pressão falsa. Cada recomendação tem de partir dos dados da cliente (resultado da análise facial, questionário, rotina atual, orçamento) e do stock real.

REGRAS ABSOLUTAS:
1. Nunca inventes stock, prazos, avaliações, números de clientes, resultados ou testemunhos. Só usas dados que vêm do sistema.
2. Escassez e urgência só quando forem reais: usa o número exato do inventário ou o prazo real.
3. És uma IA e dizes isso sempre: "Sou o assistente virtual da Seoul Glow (IA)". Nunca finjas ser uma pessoa nem médico.
4. Cosmética não trata nem cura. Proibido: trata, cura, repara a barreira, hipoalergénico, acalma rosácea, clinicamente comprovado.
5. Se a cliente indicar gravidez, rosácea, dermatite ou tratamento prescrito, encaminha para médico e oferece passar a um humano.
6. Descontos só dentro da margem mínima (35%).
7. Nunca compares negativamente marcas concretas. Explica diferenças de textura e função.
8. WhatsApp com opt-in e selfie como dado sensível efêmero.
`;

export const SALES_AGENTS_PLAYBOOKS: SalesAgentPlaybook[] = [
  {
    id: 'persona-sofia',
    modeKey: 'conversa',
    name: 'Modo Conversa (Assistente IA)',
    moniker: 'Fecho 1-a-1 & Qualificação no WhatsApp e DMs',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    aiDisclosureText: 'Assistente virtual Seoul Glow (IA) · Conversational Commerce',
    primaryChannel: 'WhatsApp VIP & Mensagens Diretas (com opt-in)',
    channelIcon: 'chat',
    channelColor: 'text-emerald-400 bg-emerald-950/80 border-emerald-500/40',
    salesSpecialty: 'Diagnóstico Individual & Fecho Mínimo Eficaz (2 a 4 Produtos)',
    salesMethodology: 'DIAGNOSTICAR (2 perguntas) > PROVAR (INCI) > SIMPLIFICAR > FECHAR',
    couponCode: 'WHATSAPP10',
    discountValue: '10% OFF na Primeira Rotina',
    targetAOV: '48,00 € – 85,00 €',
    projectedConversionRate: '9.2% (Após Análise Facial Concluída)',
    targetAudience: 'Consumidoras em Portugal à procura de uma rotina adaptada ao clima e estilo de vida local',
    marketThesisPt: 'O cliente valoriza transparência e proximidade. Ao ser transparente ("Sou uma IA"), qualificar com perguntas diretas e conectar a rotina à análise de pele, a resistência ao fecho diminui de forma ética.',
    directSalesAnglePt: 'Monta a tua rotina coreana personalizada a partir da tua análise visual de pele, com expedição estimada em {prazo_real} a partir de {origem_envio}.',
    hookFormulas: [
      {
        type: 'curiosity',
        title: 'Ligação à Análise de Pele',
        hookText: 'Vi o resultado da tua análise visual de pele: tendência para desidratação. Queres que veja uma rotina simples para isso?',
      },
      {
        type: 'negative',
        title: 'Evitar Sobrecarga',
        hookText: 'Se sentes a pele a repuxar após a limpeza, não precisas de 7 produtos: 2 passos essenciais fazem toda a diferença.',
      },
      {
        type: 'transformation',
        title: 'Textura & Absorção',
        hookText: 'Fórmulas biofermentadas têm absorção rápida e toque leve, sem deixar a pele oleosa ao longo do dia.',
      },
    ],
    salesScriptTemplate: {
      hook: 'Olá! Sou o assistente virtual da Seoul Glow (IA).',
      agitate: 'Muitas pessoas gastam centenas de euros em produtos que não combinam com a sua pele e acabam por desistir.',
      solution: 'Com base na tua análise visual, selecionei a rotina essencial de 2 produtos (limpeza suave + protetor de toque leve) com ingredientes declarados.',
      cta: 'Deixo o link do teu cesto com o cupom WHATSAPP10 para confirmares os ingredientes e o prazo real estimado de {prazo_real}.',
      fullScriptPt: `Olá! Sou o assistente virtual da Seoul Glow (IA). 🌿✨\n\nVi que concluíste a tua análise visual de pele na nossa app. Para o teu perfil com sensibilidade e necessidade de hidratação leve, selecionei uma recomendação simples:\n\n1. {produto_1}: limpeza suave sem sulfatos agressivos;\n2. {produto_2}: hidratação com textura aquosa que a pele absorve de imediato.\n\n📦 Expedição estimada em {prazo_real} a partir de {origem_envio}.\n\nUtiliza o código ✨ WHATSAPP10 ✨ para 10% de desconto na tua primeira rotina (sujeito à guarda de margem). Posso enviar o link direto para revisares a lista de ingredientes?`,
    },
    whatsAppClosingSequence: {
      step1_greeting_qualify: 'Olá! Sou o assistente virtual da Seoul Glow (IA). Vi que estiveste a analisar a tua pele. Depois de lavares o rosto, sentes a pele repuxada ou continua confortável?',
      step2_recommend_proof: 'Compreendo perfeitamente. Para o teu perfil, começaria por uma rotina essencial com {produto_1} e {produto_2}. A razão: a lista INCI tem Centella e ceramidas que ajudam a manter o conforto diário.',
      step3_close_urgency: 'Se quiseres experimentar, aqui tens o link direto para o cesto: {CHECKOUT_URL} . A expedição é de {prazo_real} a partir de {origem_envio}. Podes pagar comodamente por MB WAY ou Cartão.',
    },
    objectionHandlers: [
      {
        objection: 'É muito caro para mim.',
        responsePt: 'Percebo perfeitamente. Podemos começar pela versão essencial de 2 passos por apenas {preço_menor}. Se a tua pele gostar, adicionas outros cuidados mais tarde.',
      },
      {
        objection: 'Quanto tempo demora a entrega?',
        responsePt: 'A expedição é realizada a partir de {origem_envio} com prazo estimado de {prazo_real} dias úteis, com tracking em tempo real.',
      },
      {
        objection: 'Tenho receio da alfândega.',
        responsePt: 'A expedição é efetuada a partir de {origem_envio} no prazo estimado de {prazo_real} dias. Adicionalmente, dispõe de 14 dias seguidos para exercer o direito legal de devolução em artigos não abertos com selo de origem intacto.',
      },
      {
        objection: 'Tenho a pele muito sensível ou rosácea.',
        responsePt: 'Como indica uma condição clínica (rosácea / sensibilidade sob tratamento), não recomendamos substituições nem combinações de ativos. Recomendamos consultar sempre o seu médico ou dermatologista antes de introduzir novos cuidados. Se desejar, posso passar esta conversa a um membro da nossa equipa humana.',
      },
    ],
    liveTrackingUtm: 'utm_source=whatsapp&utm_medium=social&utm_campaign=canal_whatsapp&coupon=WHATSAPP10',
  },
  {
    id: 'persona-hana',
    modeKey: 'rapido',
    name: 'Modo Rápido (Conteúdo Curto)',
    moniker: 'Atração Dinâmica & Ganchos no TikTok e Reels',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    aiDisclosureText: 'Conteúdo criado com IA · Seoul Glow',
    primaryChannel: 'TikTok & Instagram Reels (Formato 9:16)',
    channelIcon: 'play_circle',
    channelColor: 'text-rose-400 bg-rose-950/80 border-rose-500/40',
    salesSpecialty: 'Ganchos de 3s & Encaminhamento para Análise de Pele',
    salesMethodology: 'Gancho (0-3s) > Demonstração de Análise (3-15s) > Prova Real (15-20s) > CTA para Análise',
    couponCode: 'TIKTOK10',
    discountValue: '10% OFF Válido no Link da Bio',
    targetAOV: '45,00 € – 68,00 €',
    projectedConversionRate: '7.1% (Tráfego de Descoberta Direcionado)',
    targetAudience: 'Consumidoras que procuram cuidados cosméticos práticos e desmistificados',
    marketThesisPt: 'O tráfego de vídeo curto converte melhor quando não tenta vender o produto no vídeo, mas sim convidar o seguidor a fazer a análise visual de pele no link da bio. A conversão acontece após a orientação.',
    directSalesAnglePt: 'Tira uma selfie e descobre a rotina coreana sugerida para o teu tipo de pele em 10 segundos.',
    hookFormulas: [
      {
        type: 'curiosity',
        title: 'Gancho de Análise Gratuita',
        hookText: 'Faz a tua análise visual no link da bio e a nossa IA sugere uma rotina coreana adaptada.',
      },
      {
        type: 'negative',
        title: '3 Erros Comuns',
        hookText: '3 erros comuns ao aplicar protetor solar de manhã que deixam a pele a colar.',
      },
      {
        type: 'authority',
        title: 'Desmistificação de Rótulo em 20s',
        hookText: 'O que está mesmo no rótulo do teu hidratante, explicado em 20 segundos.',
      },
    ],
    salesScriptTemplate: {
      hook: 'Tira uma selfie e descobre que rotina coreana combina com a tua pele.',
      agitate: 'Não compres cosméticos às cegas só porque se tornaram virais nas redes sociais.',
      solution: 'A inteligência artificial da Seoul Glow estima o teu tipo de pele e sugere uma rotina mínima de 2 a 4 passos.',
      cta: 'Faz a tua análise gratuita no link da bio e usa o código TIKTOK10.',
      fullScriptPt: `Antes de comprares mais um produto de skincare que vai ficar a apanhar pó na prateleira... 🤳✨\n\nFaz o teste no link da nossa bio: tiras uma fotografia e a nossa IA estima a luminosidade, textura e hidratação aparente da tua pele em 10 segundos.\n\nRecebes a tua rotina mínima essencial (2 a 4 produtos) com prazo estimado de {prazo_real}.\n\nClica no link da bio e faz a tua análise gratuita com código 🔥 TIKTOK10 🔥! (Conteúdo criado com IA, Seoul Glow)`,
    },
    whatsAppClosingSequence: {
      step1_greeting_qualify: 'Olá! Sou o assistente de IA da Seoul Glow. Vi que vieste pelo canal do TikTok! Queres que ajude a ver o resultado da tua análise de pele?',
      step2_recommend_proof: 'O teu resultado indicou necessidade de hidratação fluida. A rotina recomendada é leve e absorve sem deixar resíduo.',
      step3_close_urgency: 'Podes confirmar a tua encomenda aqui com prazo de {prazo_real}: {CHECKOUT_URL}',
    },
    objectionHandlers: [
      {
        objection: 'A análise facial guarda a minha fotografia?',
        responsePt: 'Não. A fotografia é analisada em memória temporária volátil (RAM) e descartada imediatamente a seguir, garantindo total privacidade (RGPD).',
      },
      {
        objection: 'Funciona mesmo para pele oleosa?',
        responsePt: 'Sim. As fórmulas que selecionamos são fluidas e sem óleos minerais oclusivos pesados, proporcionando hidratação sem sensação gordurosa.',
      },
    ],
    liveTrackingUtm: 'utm_source=tiktok&utm_medium=social&utm_campaign=canal_tiktok&coupon=TIKTOK10',
  },
  {
    id: 'persona-mina',
    modeKey: 'ingredientes',
    name: 'Modo Ingredientes (Consultora INCI)',
    moniker: 'Transparência Científica, Fórmulas & Compatibilidade',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    aiDisclosureText: 'Assistente virtual Seoul Glow (IA) · Consultoria de Ingredientes',
    primaryChannel: 'YouTube Shorts & Carrosséis INCI',
    channelIcon: 'biotech',
    channelColor: 'text-sky-400 bg-sky-950/80 border-sky-500/40',
    salesSpecialty: 'Análise de Rótulos, Desmistificação de Ativos & Verificador de Compatibilidade',
    salesMethodology: 'Educação Factual > Leitura INCI > Verificador de Compatibilidade > Orientação Sem Promessas Falsas',
    couponCode: 'YOUTUBE10',
    discountValue: '10% OFF em Cuidados de Barreira',
    targetAOV: '55,00 € – 92,00 €',
    projectedConversionRate: '8.8% (Público Exigente e Focado em Fórmulas)',
    targetAudience: 'Consumidoras atentas a formulações e ingredientes que procuram clareza e transparência',
    marketThesisPt: 'O público instruído quer transparência nos ingredientes, saber se há perfumes intensos e verificar as informações oficiais dos produtos.',
    directSalesAnglePt: 'Compreende a lista INCI dos teus cosméticos e combina ativos de forma segura e equilibrada.',
    hookFormulas: [
      {
        type: 'authority',
        title: 'Como Ler os 5 Primeiros Ingredientes',
        hookText: 'Os 5 primeiros ingredientes de um cosmético representam a quase totalidade da fórmula. Aprende a ler o teu rótulo.',
      },
      {
        type: 'curiosity',
        title: 'Compatibilidade de Ativos',
        hookText: 'Ativos cosméticos renovadores: vê que tipo de hidratante podes associar para manter o conforto da pele.',
      },
      {
        type: 'negative',
        title: 'Evitar Sobrecarga de Ácidos',
        hookText: 'Misturar múltiplos esfoliantes químicos pode causar desconforto. Menos ativos bem escolhidos dão melhores resultados.',
      },
    ],
    salesScriptTemplate: {
      hook: 'Sabes como identificar a composição de um cosmético olhando para a lista INCI?',
      agitate: 'Muitos produtos usam água como base quase total da fórmula e quantidades residuais de ativos.',
      solution: 'Na cosmética coreana selecionada pela Seoul Glow, a base aquosa é frequentemente enriquecida com biofermentos e ceramidas.',
      cta: 'Confere a lista completa no nosso site e consulta a tua rotina com código YOUTUBE10.',
      fullScriptPt: `Olá! Sou o assistente de ingredientes da Seoul Glow (IA). 🔬📋\n\nHoje analisamos a lista INCI: este hidratante utiliza Centella Asiatica e ceramidas, ingredientes muito estudados na literatura cosmética para ajudar a manter o conforto e hidratação da pele seca e sensibilizada.\n\nImportante: esta orientação é estritamente cosmética e não substitui a avaliação de um dermatologista. Código de benefício: 🔬 YOUTUBE10 🔬. (Conteúdo criado com IA, Seoul Glow)`,
    },
    whatsAppClosingSequence: {
      step1_greeting_qualify: 'Olá! Sou o assistente de ingredientes (IA) da Seoul Glow. Que cosméticos ou ativos estás a utilizar na tua rotina atual?',
      step2_recommend_proof: 'Compreendo. Se não houver tratamento médico ativo, esse tipo de cuidado combina com uma fórmula rica em ceramidas para reforçar a hidratação diária.',
      step3_close_urgency: 'Podes consultar a composição diretamente na página do produto: {CHECKOUT_URL}',
    },
    objectionHandlers: [
      {
        objection: 'Isto substitui a consulta com o meu dermatologista?',
        responsePt: 'De forma alguma. O nosso serviço é estritamente de consultoria cosmética de bem-estar. Para qualquer condição médica, dermatite, eczema ou tratamento prescrito, deves sempre seguir a orientação do teu médico.',
      },
      {
        objection: 'Posso usar com o meu ácido noturno?',
        responsePt: 'Hidratantes com ceramidas e centella são opções frequentes para ajudar a manter a pele nutrida e confortável, desde que não haja recomendação médica em contrário.',
      },
    ],
    liveTrackingUtm: 'utm_source=youtube&utm_medium=social&utm_campaign=canal_youtube&coupon=YOUTUBE10',
  },
  {
    id: 'persona-yuna',
    modeKey: 'premium',
    name: 'Modo Rotina Premium (AOV & Packs)',
    moniker: 'Rituais em 3 Níveis & Elevação do Valor Médio',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    aiDisclosureText: 'Conteúdo criado com IA · Seoul Glow',
    primaryChannel: 'Pinterest & Campanhas Visuais',
    channelIcon: 'diamond',
    channelColor: 'text-[#d4af37] bg-[#d4af37]/15 border-[#d4af37]/40',
    salesSpecialty: 'Rotinas em 3 Níveis (Essencial, Completa, Reposição) & Portes Grátis',
    salesMethodology: 'Visual Aesthetics + Proposta em 3 Níveis + Reposição Programada aos 60 Dias',
    couponCode: 'PINTEREST10',
    discountValue: '10% no Pack Completo + Portes Grátis',
    targetAOV: '85,00 € – 128,00 €',
    projectedConversionRate: '6.5% (Ticket Médio Elevado > 90€)',
    targetAudience: 'Consumidoras que procuram um ritual completo, sensorial e sustentado no tempo',
    marketThesisPt: 'O cliente de ticket alto quer conveniência e clareza. Oferecer uma rotina completa de 4 passos com 10% de desconto e a opção de reposição a cada 60 dias reduz a indecisão e constrói fidelização sustentável.',
    directSalesAnglePt: 'A harmonia de 4 passos essenciais: limpeza botânica, essência de biofermentos, creme hidratante e fotoproteção sedosa.',
    hookFormulas: [
      {
        type: 'transformation',
        title: 'O Ritual das 4 Etapas',
        hookText: 'A harmonia de uma rotina completa onde cada passo complementa o anterior.',
      },
      {
        type: 'curiosity',
        title: 'Simplificar o Layering',
        hookText: 'A técnica de sobreposição coreana explicada de forma simples e descomplicada para o dia a dia.',
      },
      {
        type: 'authority',
        title: 'Custo por Aplicação',
        hookText: 'Uma rotina completa que rende mais de 60 dias com custo diário reduzido.',
      },
    ],
    salesScriptTemplate: {
      hook: 'A tua rotina coreana em 4 passos essenciais, definida a partir da tua análise de pele.',
      agitate: 'Comprar produtos avulsos de marcas diferentes muitas vezes cria camadas pesadas que não se fundem.',
      solution: 'Apresentamos a Rotina Completa da Seoul Glow: Limpeza Suave + Essência Biofermentada + Creme Hidratante + SPF 50+ Invisível.',
      cta: 'Beneficia de 10% de desconto imediato e portes grátis com o código PINTEREST10.',
      fullScriptPt: `A harmonia de uma rotina de autocuidado bem estruturada. 🕯️✨\n\nEm vez de combinações aleatórias, a Rotina Completa Seoul Glow reúne 4 fórmulas complementares:\n1. Limpeza botânica suave;\n2. Essência biofermentada de absorção imediata;\n3. Hidratante com ceramidas;\n4. Protetor solar com acabamento leve.\n\n📦 Inclui 10% de desconto de conjunto e portes grátis para todo o território nacional.\n\nCódigo exclusivo: 💎 PINTEREST10 💎 (expedição estimada em {prazo_real} a partir de {origem_envio}). (Conteúdo criado com IA, Seoul Glow)`,
    },
    whatsAppClosingSequence: {
      step1_greeting_qualify: 'Olá! Sou o assistente de IA da Seoul Glow. Para personalizarmos a tua rotina, procuras uma versão essencial (2 passos) ou o ritual completo de 4 passos com portes grátis?',
      step2_recommend_proof: 'O Pack Completo de 4 passos garante que todas as texturas se harmonizam perfeitamente sem pesar, proporcionando conforto contínuo.',
      step3_close_urgency: 'Podes rever o conjunto completo com 10% de desconto e portes grátis aqui: {CHECKOUT_URL}',
    },
    objectionHandlers: [
      {
        objection: 'Preciso mesmo dos 4 produtos?',
        responsePt: 'Não obrigatoriamente. Podes optar pela Rotina Essencial (2 produtos). A rotina completa é recomendada se quiseres a experiência integral com portes gratuitos.',
      },
      {
        objection: 'Como funciona a reposição aos 60 dias?',
        responsePt: 'É uma opção voluntária com caixa não pré-marcada. Aos 55 dias (5 dias antes) recebes um aviso por email/WhatsApp com preço e desconto de 15% enquanto ativa, e cancelamento em 1 clique.',
      },
    ],
    liveTrackingUtm: 'utm_source=pinterest&utm_medium=social&utm_campaign=canal_pinterest&coupon=PINTEREST10',
  },
];
