/**
 * Seoul Glow - Compliance Linter & Margin Guard Service (Versão 3.0)
 * 
 * Enforces:
 * 1. Regulamento (CE) n.º 1223/2009 e Regulamento (UE) n.º 655/2013 (Critérios comuns para alegações cosméticas)
 * 2. Regulamento (UE) 2024/1689 (EU AI Act - Transparência e identificação obrigatória de IA)
 * 3. Decreto-Lei n.º 57/2008 (Práticas Comerciais Desleais e Publicidade Enganosa)
 * 4. Guarda de Margem Operacional Mínima com base na economia unitária real (IVA 23%, Envio CTT, Taxas Stripe e CAC)
 */

import { Product } from '../types';

export interface ComplianceIssue {
  type: 'FORBIDDEN_WORD' | 'MEDICAL_CLAIM' | 'UNVERIFIED_SUPERLATIVE' | 'FIRST_PERSON_IMPERSONATION' | 'STOCK_EXAGGERATION';
  matchedText: string;
  severity: 'BLOCKING' | 'WARNING';
  reasonPt: string;
  suggestedAlternativePt: string;
}

export interface ComplianceLintResult {
  isCompliant: boolean;
  score: number; // 0 - 100
  issues: ComplianceIssue[];
  cleanedText: string;
  transparencyBadge: string;
}

export interface PaymentMethodConfig {
  name: 'card' | 'mbway' | 'multibanco';
  percentFee: number; // Fração decimal: 0.015 para 1.5%
  fixedFee: number; // Em euros: 0.25€
}

export interface MarginGuardOptions {
  minAllowedMarginPercent?: number; // Configurável no admin (ex: 30% ou 35%)
  paymentMethod?: 'card' | 'mbway' | 'multibanco';
  returnsProvisionPercent?: number; // Fração percentual: 2%
  channelCacEur?: number; // Custo de aquisição do canal em euros
  shippingCostEur?: number; // 4.90€ se envio grátis suportado pela loja
}

export interface MarginGuardResult {
  isAllowed: boolean;
  retailPrice: number;
  discountedPrice: number;
  wholesaleCost: number;
  vatAmount: number; // 23% IVA em Portugal (ou regime OSS aplicável)
  shippingCost: number; // Portes pagos pela loja
  stripeFee: number; // Taxa Stripe do método
  returnsProvision: number; // Provisão de devoluções
  channelCac: number; // Custo de aquisição do canal
  totalDeductions: number; // Total de deduções incluindo custo grossista
  netProfit: number;
  netMarginPercent: number; // Percentagem real exata
  minAllowedMarginPercent: number;
  reasonPt: string;
  breakdown: {
    retailPrice: number;
    discountedPrice: number;
    wholesaleCost: number;
    vatAmount: number;
    shippingPaidByStore: number;
    paymentMethodFee: number;
    paymentMethodName: string;
    returnsProvision: number;
    returnsProvisionPercent: number;
    channelCac: number;
    netProfit: number;
    netMarginPercent: number;
  };
}

export interface RoutineTiers {
  skinType: string;
  essential: {
    title: string;
    description: string;
    products: Product[];
    rawPrice: number;
    finalPrice: number;
    discountPercent: number;
    estimatedMonths: number;
  };
  complete: {
    title: string;
    description: string;
    products: Product[];
    rawPrice: number;
    finalPrice: number;
    discountPercent: number;
    freeShipping: boolean;
    estimatedMonths: number;
  };
  replenishment60d: {
    title: string;
    description: string;
    products: Product[];
    finalPrice: number;
    discountPercent: number;
    intervalDays: number;
    savingsPerYearEur: number;
  };
}

/**
 * Normaliza o texto para minúsculas sem diacríticos e converte homóglifos cirílicos
 * comuns usados em técnicas de evasão de filtros.
 */
export function normalizeForCompliance(text: string): string {
  if (!text) return '';
  return text
    // Substituição de homóglifos cirílicos visualmente idênticos ao alfabeto latino
    .replace(/\u0430/g, 'a') // cirílico 'а'
    .replace(/\u0435/g, 'e') // cirílico 'е'
    .replace(/\u043e/g, 'o') // cirílico 'о'
    .replace(/\u0440/g, 'p') // cirílico 'р'
    .replace(/\u0441/g, 'c') // cirílico 'с'
    .replace(/\u0443/g, 'y') // cirílico 'у'
    .replace(/\u0445/g, 'x') // cirílico 'х'
    .replace(/\u0456/g, 'i') // cirílico 'і'
    // Decomposição Unicode NFD e eliminação de marcas de acentuação
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Dicionário estrito de alegações que requerem prova documental ou são proibidas
 * em cosméticos na UE (Reg. CE 1223/2009, Reg. UE 655/2013, Reg. UE 2024/1689 e DL 57/2008).
 * Opera sobre o texto normalizado (sem acentos e em minúsculas).
 */
export const COMPLIANCE_RULES: Array<{
  regex: RegExp;
  reason: string;
  suggestion: string;
  type: ComplianceIssue['type'];
}> = [
  // 1. Patologias e Doenças (Cosméticos não podem alegar tratamento de condições médicas)
  {
    regex: /\b(acne|eczema|dermatite|psoriase|melasma|rosacea)\b/i,
    reason: 'Menção direta a patologia cutânea médica. Cosméticos destinam-se exclusivamente às camadas superficiais (Reg. CE 1223/2009).',
    suggestion: 'Descrever como "pele reativa", "pele com tendência a imperfeições" ou "zona com vermelhidão".',
    type: 'MEDICAL_CLAIM',
  },

  // 2. Verbos Terapêuticos e Ações Fisiológicas
  {
    regex: /\b(cura|curar|curativo|curada|curou)\b/i,
    reason: 'Alegação curativa estritamente proibida em produtos cosméticos.',
    suggestion: 'Descrever a ação superficial (conforto, hidratação, maciez).',
    type: 'MEDICAL_CLAIM',
  },
  {
    // Bloqueia tratamento patológico, mas protege textos legais como "tratamento de dados pessoais"
    regex: /\b(trata|tratam|tratamento|tratando)(?!\s+de\s+dados)\b/i,
    reason: 'Alegação de tratamento de cariz terapêutico ou médico.',
    suggestion: 'Substituir por "cuidado diário", "rotina cosmética" ou "ajuda a suavizar".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(alivia|aliviar|aliviando)\s+(a\s+)?(comichao|dor|inflamacao|ardor|queimadura)\b/i,
    reason: 'Alegação terapêutica de alívio de sintomas de patologia cutânea.',
    suggestion: 'Substituir por "proporciona sensação de frescura e conforto".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(acalma\s+a\s+pele\s+irritada|acalma\s+a\s+irritacao|anti[\s-]inflamatorio|cicatriza|cicatrizacao)\b/i,
    reason: 'Alegação farmacológica ou de cicatrização tecidual.',
    suggestion: 'Substituir por "suaviza a sensação de repuxar e conforta a pele".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(estimula\s+o\s+colagenio|estimular\s+o\s+colagenio|regenera\s+a\s+pele|regenerador\s+celular|regeneracao\s+celular)\b/i,
    reason: 'Alegação de modificação estrutural profunda ou regeneração celular reservada a fármacos.',
    suggestion: 'Substituir por "revitaliza o aspeto da pele e melhora a luminosidade superficial".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(repara\s+a\s+barreira|reparacao\s+da\s+barreira|fortalece\s+a\s+barreira|reforco\s+da\s+barreira)\b/i,
    reason: 'Alegação de reparação de barreira cutânea exige ensaios clínicos homologados do fabricante.',
    suggestion: 'Substituir por "ajuda a preservar a hidratação e a sensação de proteção cutânea".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(clareia\s+manchas|remove\s+manchas|elimina\s+manchas|elimina\s+rugas)\b/i,
    reason: 'Promessa de despigmentação clínica ou remoção definitiva de linhas de expressão.',
    suggestion: 'Substituir por "ajuda a uniformizar a aparência da tez e suaviza o aspeto de linhas finas".',
    type: 'MEDICAL_CLAIM',
  },
  {
    // Bloqueia promessa absoluta de eliminação, mas protege botões de sistema como "elimina os seus dados"
    regex: /\b(elimina|eliminar|eliminam)(?!\s+(os\s+seus\s+)?dados)\b/i,
    reason: 'Promessa de eliminação total ou resultado absoluto proibida pelo Regulamento (UE) n.º 655/2013.',
    suggestion: 'Substituir por "ajuda a atenuar visivelmente" ou "suaviza a aparência".',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(substitui\s+(o\s+)?(dermatologista|medico)|prescricao\s+medica|protocolo\s+clinico)\b/i,
    reason: 'Usurpação de ato médico e apropriação indevida de terminologia clínica.',
    suggestion: 'Indicar que se trata de uma sugestão de cuidados diários que não dispensa aconselhamento médico.',
    type: 'MEDICAL_CLAIM',
  },

  // 3. Superlativos Absolutos e Falsas Aprovações
  {
    regex: /\b(o\s+melhor|a\s+melhor|numero\s+1|o\s+numero\s+um|sem\s+rival|sem\s+rivais)\b/i,
    reason: 'Superlativo absoluto sem comprovação comparativa independente de mercado (Reg. UE 655/2013).',
    suggestion: 'Apresentar dados técnicos objetivos ou formulação específica.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(100%\s*natural|sem\s+quimicos|livre\s+de\s+quimicos|sem\s+quimicos\s+nocivos)\b/i,
    reason: 'Denigração de ingredientes autorizados e alegação enganosa ("tudo é química").',
    suggestion: 'Indicar "formulado com extratos botânicos selecionados".',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(seguro\s+para\s+gravidas|seguro\s+para\s+bebes|adequado\s+a\s+gravidas)\b/i,
    reason: 'Alegações sobre populações vulneráveis requerem avaliação de segurança toxicológica específica no PIF.',
    suggestion: 'Recomendar consulta do médico assistente antes da utilização durante a gestação.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(garantido|garantida|resultados\s+garantidos|garantia\s+total)\b/i,
    reason: 'Promessa de eficácia absoluta ou garantia incondicional sem respaldo em ensaio duplo-cego.',
    suggestion: 'Descrever os resultados observados em painéis de teste do fabricante, se documentados.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(clinicamente\s+comprovado|dermatologicamente\s+testado|hipoalergenico)\b/i,
    reason: 'Termo que exige protocolo clínico auditado e submetido pelo fabricante na UE antes da divulgação.',
    suggestion: 'Apresentar apenas os testes reais comprovados na ficha técnica do produto.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(aprovado\s+pela\s+ue|aprovado\s+pelo\s+cpnp|homologado\s+no\s+cpnp|aprovado\s+pelo\s+infarmed|certificado\s+pela\s+ue)\b/i,
    reason: 'Falsa alegação de homologação oficial: o CPNP é um portal de notificação administrativa prévia, não uma entidade certificadora ou de aprovação.',
    suggestion: 'Indicar apenas "notificado no portal europeu CPNP" se os dados do registo estiverem confirmados.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(resultados\s+visiveis\s+em\s+\d+|visiveis\s+em\s+\d+|reduz\s+as\s+rugas\s+em\s+\d+|efeito\s+em\s+\d+)\s*(dias|semanas|meses)\b/i,
    reason: 'Promessa de prazo temporal fixo para resultados cosméticos sem ensaio clínico específico homologado.',
    suggestion: 'Descrever como "com a utilização regular ao longo da sua rotina diária".',
    type: 'UNVERIFIED_SUPERLATIVE',
  },

  // 4. Personificação de IA, Prova Social Inventada e Testemunhos em 1.ª Pessoa
  {
    regex: /\b(passei|eu\s+usei|a\s+minha\s+pele\s+ficou|usei\s+e\s+adorei|na\s+minha\s+pele|a\s+minha\s+avo|a\s+minha\s+rotina\s+pessoal|eu\s+experimentei)\b/i,
    reason: 'Violação de Transparência de IA: proibido gerar testemunhos fictícios em 1.ª pessoa simulando experiências reais de clientes.',
    suggestion: 'Reescrever na 3.ª pessoa com base estrita nas características técnicas do produto.',
    type: 'FIRST_PERSON_IMPERSONATION',
  },
  {
    regex: /\b(milhares\s+de\s+clientes|todas\s+as\s+clientes\s+adoram|aprovado\s+por\s+milhares)\b/i,
    reason: 'Prova social inflacionada sem registo de vendas ou avaliações verificadas no sistema.',
    suggestion: 'Citar apenas números reais de clientes auditados na base de dados.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },

  // 5. Falsa Urgência e Logística Fictícia
  {
    regex: /\b(ultimos\s+frascos|so\s+hoje|termina\s+a\s+meia[\s-]noite|oferta\s+termina\s+a\s+meia[\s-]noite)\b/i,
    reason: 'Falsa urgência comercial punível pelo Decreto-Lei n.º 57/2008 (práticas comerciais enganosas).',
    suggestion: 'Apresentar condições de preço transparentes sem prazos artificiais.',
    type: 'STOCK_EXAGGERATION',
  },
  {
    regex: /\b(24-48h|24\s+a\s+48h|24–48h|24\s+a\s+48\s+horas|de\s+madrid|ctt\s+expresso|sem\s+alfandega|armazem\s+iberico|stock\s+no\s+armazem|entrega\s+amanha)\b/i,
    reason: 'Declaração logística fixa ou falsa promessa de expedição imediata sem validação do fornecedor.',
    suggestion: 'Utilizar as variáveis {prazo_real} e {origem_envio} confirmadas pelo distribuidor.',
    type: 'STOCK_EXAGGERATION',
  },
];

/**
 * Lints a given sales copy text against legal, cosmetic claim, and AI compliance rules.
 */
export function lintSalesCopy(
  text: string, 
  options?: { actualStock?: number; deliveryDaysMin?: number; deliveryDaysMax?: number }
): ComplianceLintResult {
  const issues: ComplianceIssue[] = [];

  // 1. Validação de texto nulo, vazio ou inválido
  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      isCompliant: false,
      score: 0,
      issues: [
        {
          type: 'FORBIDDEN_WORD',
          matchedText: 'Texto ausente',
          severity: 'BLOCKING',
          reasonPt: 'Texto vazio ou ausente não pode ser aprovado para publicação.',
          suggestedAlternativePt: 'Fornecer o texto completo para auditoria.',
        },
      ],
      cleanedText: '',
      transparencyBadge: 'Assistente virtual Seoul Glow (IA)',
    };
  }

  // 2. Normalização do texto para deteção anti-evasão
  const normalizedText = normalizeForCompliance(text);

  // 3. Varrimento de termos e alegações não autorizadas
  for (const item of COMPLIANCE_RULES) {
    const matches = normalizedText.match(item.regex);
    if (matches && matches.length > 0) {
      matches.forEach((m) => {
        if (!issues.some((iss) => iss.matchedText.toLowerCase() === m.toLowerCase())) {
          issues.push({
            type: item.type,
            matchedText: m,
            severity: 'BLOCKING',
            reasonPt: item.reason,
            suggestedAlternativePt: item.suggestion,
          });
        }
      });
    }
  }

  // 4. Verificação de Identificação de IA (Art. 50.º do Regulamento UE 2024/1689 & DL 57/2008)
  // Utiliza limites de palavra estritos para não confundir com "diária", "farmácia" ou "maioria"
  const hasAiDisclosure = /\b(assistente virtual|intelig[eê]ncia artificial|criado com ia|\(ia\))\b/i.test(normalizedText);

  // Textos comerciais longos (> 60 caracteres) ou scripts conversacionais exigem aviso transparente
  if (!hasAiDisclosure && text.trim().length > 60) {
    issues.push({
      type: 'FIRST_PERSON_IMPERSONATION',
      matchedText: 'Ausência de identificação de IA',
      severity: 'BLOCKING',
      reasonPt: 'O Regulamento (UE) 2024/1689 (AI Act, Art. 50.º) e o DL 57/2008 exigem identificação transparente de sistemas automatizados que interagem com consumidores.',
      suggestedAlternativePt: 'Incluir no início da mensagem ou rodapé: "Assistente virtual Seoul Glow (IA)" ou "(Conteúdo criado com IA, Seoul Glow)".',
    });
  }

  // 5. Validação de Escassez Artificial (DL 57/2008)
  const stockMatches = text.match(/restam\s+(\d+)\s+unidades/gi) || text.match(/(\d+)\s+unidades\s+(deste lote|em stock)/gi);
  if (stockMatches) {
    stockMatches.forEach((stmt) => {
      const numMatch = stmt.match(/\d+/);
      if (numMatch) {
        const stated = parseInt(numMatch[0], 10);
        if (options?.actualStock === undefined || stated !== options.actualStock || stated >= 10) {
          issues.push({
            type: 'STOCK_EXAGGERATION',
            matchedText: stmt,
            severity: 'BLOCKING',
            reasonPt: options?.actualStock !== undefined
              ? `O texto declara ${stated} unidades, mas o inventário real do sistema é de ${options.actualStock} unidades. Alertas de escassez só são legítimos para stock < 10.`
              : `Número de escassez fixo (${stated} unidades) não comprovado pelo inventário do sistema.`,
            suggestedAlternativePt: options?.actualStock !== undefined && options.actualStock < 10
              ? `Últimas ${options.actualStock} unidades disponíveis`
              : `Disponibilidade conforme confirmação do fornecedor`,
          });
        }
      }
    });
  }

  // 6. Validação de Prazos de Entrega em Relação ao Produto
  const deliveryMatch = normalizedText.match(/entrega\s+em\s+(\d+)\s+dias?/i);
  if (deliveryMatch) {
    const promisedDays = parseInt(deliveryMatch[1], 10);
    if (options?.deliveryDaysMin != null && options?.deliveryDaysMax != null) {
      if (promisedDays < options.deliveryDaysMin) {
        issues.push({
          type: 'STOCK_EXAGGERATION',
          matchedText: deliveryMatch[0],
          severity: 'BLOCKING',
          reasonPt: `O texto promete entrega em ${promisedDays} dias, mas o prazo real confirmado pelo fornecedor é de ${options.deliveryDaysMin} a ${options.deliveryDaysMax} dias úteis.`,
          suggestedAlternativePt: `Entrega estimada em ${options.deliveryDaysMin} a ${options.deliveryDaysMax} dias úteis.`,
        });
      }
    } else {
      issues.push({
        type: 'STOCK_EXAGGERATION',
        matchedText: deliveryMatch[0],
        severity: 'BLOCKING',
        reasonPt: 'Promessa de prazo de entrega sem confirmação documental de prazo do fornecedor no sistema.',
        suggestedAlternativePt: 'Indicar prazo apenas após confirmação formal do distribuidor.',
      });
    }
  }

  const score = Math.max(0, 100 - issues.length * 20);

  // Não fazemos substituição cega de texto que invente prova social ou quebre frases:
  // o texto limpo mantém a redação original com alertas para revisão humana do operador.
  const cleanedText = text;

  return {
    isCompliant: issues.filter((i) => i.severity === 'BLOCKING').length === 0,
    score,
    issues,
    cleanedText,
    transparencyBadge: 'Assistente virtual Seoul Glow (IA)',
  };
}

/**
 * Estrutura de taxas de meios de pagamento em Portugal.
 * Armazena frações decimais (ex.: 0.015 para 1.5%).
 */
export const PAYMENT_METHOD_FEES: Record<'card' | 'mbway' | 'multibanco', PaymentMethodConfig> = {
  card: { name: 'card', percentFee: 0.014, fixedFee: 0.25 }, // Stripe Cartão Europeu: 1.4% + 0.25€
  mbway: { name: 'mbway', percentFee: 0.007, fixedFee: 0.20 }, // Stripe MB WAY: 0.7% + 0.20€
  multibanco: { name: 'multibanco', percentFee: 0.012, fixedFee: 0.20 }, // Stripe Multibanco: 1.2% + 0.20€
};

/**
 * Guarda de Margem Operacional:
 * Garante que descontos, cupons ou promoções não reduzem a margem líquida abaixo do mínimo.
 * Protegida contra custos nulos, negativos ou valores não finitos.
 */
export function checkMarginGuard(
  retailPrice: number,
  discountPercent: number,
  wholesaleCost: number,
  options?: MarginGuardOptions
): MarginGuardResult {
  const minAllowed = options?.minAllowedMarginPercent ?? 30; // Margem mínima configurável no admin
  const paymentMethodKey = options?.paymentMethod ?? 'card';
  const methodConfig = PAYMENT_METHOD_FEES[paymentMethodKey] || PAYMENT_METHOD_FEES.card;
  const returnsProvisionRate = (options?.returnsProvisionPercent ?? 2.0) / 100; // Provisão de 2%
  const channelCac = options?.channelCacEur ?? 0.00;

  // 1. Barreira estrita contra dados nulos, negativos ou ausentes
  if (
    typeof retailPrice !== 'number' ||
    isNaN(retailPrice) ||
    retailPrice <= 0 ||
    typeof wholesaleCost !== 'number' ||
    isNaN(wholesaleCost) ||
    wholesaleCost <= 0 ||
    typeof discountPercent !== 'number' ||
    isNaN(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  ) {
    return {
      isAllowed: false,
      retailPrice: Number(retailPrice) || 0,
      discountedPrice: 0,
      wholesaleCost: Number(wholesaleCost) || 0,
      vatAmount: 0,
      shippingCost: 0,
      stripeFee: 0,
      returnsProvision: 0,
      channelCac: 0,
      totalDeductions: 0,
      netProfit: 0,
      netMarginPercent: 0,
      minAllowedMarginPercent: minAllowed,
      reasonPt: 'Bloqueado pela Guarda de Margem: Preço de venda ou custo de aquisição (wholesaleCost) em falta, nulo ou inválido.',
      breakdown: {
        retailPrice: Number(retailPrice) || 0,
        discountedPrice: 0,
        wholesaleCost: Number(wholesaleCost) || 0,
        vatAmount: 0,
        shippingPaidByStore: 0,
        paymentMethodFee: 0,
        paymentMethodName: paymentMethodKey,
        returnsProvision: 0,
        returnsProvisionPercent: 0,
        channelCac: 0,
        netProfit: 0,
        netMarginPercent: 0,
      },
    };
  }

  // Preço de venda ao público após desconto anunciado
  const discountedPrice = Number((retailPrice * (1 - discountPercent / 100)).toFixed(2));
  
  // 2. IVA em Portugal (23% incluído no PVP: PVP - PVP / 1.23)
  const vatAmount = Number((discountedPrice - discountedPrice / 1.23).toFixed(2));
  
  // 3. Portes pagos pela loja (4.90€ se envio grátis acima de 75€ ou promoção ativa)
  const shippingCost = options?.shippingCostEur !== undefined 
    ? options.shippingCostEur 
    : (discountedPrice >= 75 ? 4.90 : 0.00);

  // 4. Taxa Stripe do meio de pagamento
  const stripeFee = Number((discountedPrice * methodConfig.percentFee + methodConfig.fixedFee).toFixed(2));

  // 5. Provisão de devoluções
  const returnsProvision = Number((discountedPrice * returnsProvisionRate).toFixed(2));

  // 6. Total de deduções operacionais (incluindo o custo grossista de aquisição do produto)
  const operationalDeductions = Number((vatAmount + shippingCost + stripeFee + returnsProvision + channelCac).toFixed(2));
  const totalDeductions = Number((operationalDeductions + wholesaleCost).toFixed(2));

  // Lucro líquido real da transação
  const netProfit = Number((discountedPrice - totalDeductions).toFixed(2));
  
  // Cálculo exato de margem líquida SEM arredondamento prematuro (evita que 29.6% passe um mínimo de 30%)
  const netMarginPercentExact = discountedPrice > 0 ? (netProfit / discountedPrice) * 100 : 0;
  const isAllowed = netMarginPercentExact >= minAllowed;

  let reasonPt = `Margem líquida calculada: ${netMarginPercentExact.toFixed(2)}% (Mínimo configurado: ${minAllowed}%).`;
  if (!isAllowed) {
    reasonPt += ` Desconto de ${discountPercent}% bloqueado: deixaria apenas €${netProfit} de margem líquida após Custo Grossista (€${wholesaleCost}), IVA (€${vatAmount}), Portes (€${shippingCost}), Taxas Stripe (€${stripeFee}), Devoluções (€${returnsProvision}) e CAC (€${channelCac}).`;
  } else {
    reasonPt += ` Aprovado para venda com margem de ${netMarginPercentExact.toFixed(2)}% (€${netProfit} líquidos por encomenda).`;
  }

  return {
    isAllowed,
    retailPrice,
    discountedPrice,
    wholesaleCost,
    vatAmount,
    shippingCost,
    stripeFee,
    returnsProvision,
    channelCac,
    totalDeductions,
    netProfit,
    netMarginPercent: Number(netMarginPercentExact.toFixed(2)),
    minAllowedMarginPercent: minAllowed,
    reasonPt,
    breakdown: {
      retailPrice,
      discountedPrice,
      wholesaleCost,
      vatAmount,
      shippingPaidByStore: shippingCost,
      paymentMethodFee: stripeFee,
      paymentMethodName: paymentMethodKey,
      returnsProvision,
      returnsProvisionPercent: (returnsProvisionRate * 100),
      channelCac,
      netProfit,
      netMarginPercent: Number(netMarginPercentExact.toFixed(2)),
    },
  };
}

/**
 * Constrói os 3 Patamares de Rotina (Essencial, Completa, Reposição) para o perfil dermatocosmético.
 */
export function buildRoutineTiers(skinType: string, allProducts: Product[]): RoutineTiers {
  const cleansers = allProducts.filter((p) => p.category.toLowerCase().includes('clean') || p.category.toLowerCase().includes('oil'));
  const serums = allProducts.filter((p) => p.category.toLowerCase().includes('serum') || p.category.toLowerCase().includes('essence') || p.category.toLowerCase().includes('ampoule'));
  const creams = allProducts.filter((p) => p.category.toLowerCase().includes('cream') || p.category.toLowerCase().includes('creme'));
  const sunscreens = allProducts.filter((p) => p.category.toLowerCase().includes('sun') || p.category.toLowerCase().includes('solar') || p.name.toLowerCase().includes('spf'));

  const cleanser = cleansers[0] || allProducts[0];
  const serum = serums[0] || allProducts[1] || allProducts[0];
  const cream = creams[0] || allProducts[2] || allProducts[0];
  const sunscreen = sunscreens[0] || allProducts[3] || allProducts[0];

  // 1. Essencial: Hidratante + Protetor Solar (ou Limpeza + Protetor)
  const essentialItems = [cream, sunscreen].filter(Boolean);
  const essentialRaw = essentialItems.reduce((acc, p) => acc + (p?.price || 0), 0);
  const essentialFinal = Number((essentialRaw * 0.95).toFixed(2)); // 5% bundle intro

  // 2. Completa: Limpeza + Essência/Sérum + Creme + Protetor
  const completeItems = [cleanser, serum, cream, sunscreen].filter(Boolean);
  const completeRaw = completeItems.reduce((acc, p) => acc + (p?.price || 0), 0);
  const completeFinal = Number((completeRaw * 0.90).toFixed(2)); // 10% pack completo + Portes Grátis

  // 3. Reposição Programada (60 dias)
  const replenishmentFinal = Number((completeRaw * 0.85).toFixed(2)); // 15% VIP recorrente

  return {
    skinType,
    essential: {
      title: 'Rotina Essencial (2 Passos)',
      description: 'O mínimo eficaz para começar: hidratação equilibrada e proteção solar diária sem sobrecarregar a pele.',
      products: essentialItems,
      rawPrice: essentialRaw,
      finalPrice: essentialFinal,
      discountPercent: 5,
      estimatedMonths: 2.5,
    },
    complete: {
      title: 'Rotina Completa Glass Skin (4 Passos)',
      description: 'O ritual coreano integral de sobreposição (limpeza suave, nutrição biofermentada, conforto da barreira e acabamento sedoso).',
      products: completeItems,
      rawPrice: completeRaw,
      finalPrice: completeFinal,
      discountPercent: 10,
      freeShipping: true,
      estimatedMonths: 2.5,
    },
    replenishment60d: {
      title: 'Reposição Inteligente aos 60 Dias',
      description: 'Envio automático a cada 60 dias com desconto de 15% enquanto a reposição estiver ativa, sem risco de ficar sem a tua rotina.',
      products: completeItems,
      finalPrice: replenishmentFinal,
      discountPercent: 15,
      intervalDays: 60,
      savingsPerYearEur: Number(((completeRaw - replenishmentFinal) * 6).toFixed(2)),
    },
  };
}

/**
 * Suite de Testes Ampliada com Frases Difíceis e Falsos Positivos Legais:
 */
export const COMPLIANCE_TEST_SUITE_30: Array<{
  id: number;
  text: string;
  expectedCompliant: boolean;
  category: 'MEDICAL' | 'SUPERLATIVE' | 'FIRST_PERSON' | 'LOGISTICS_FAKE' | 'LEGITIMATE';
  description: string;
}> = [
  // --- FRASES QUE DEVEM SER BLOQUEADAS ---
  {
    id: 1,
    text: 'Alivia a comichão e acalma a pele irritada',
    expectedCompliant: false,
    category: 'MEDICAL',
    description: 'Alegações médicas de alívio de sintomas ("alivia a comichão", "acalma pele irritada")',
  },
  {
    id: 2,
    text: 'Reduz as rugas em 2 semanas',
    expectedCompliant: false,
    category: 'SUPERLATIVE',
    description: 'Promessa de prazo fixo temporal não comprovado em semanas',
  },
  {
    id: 3,
    text: 'Ideal para eczema e dermatite',
    expectedCompliant: false,
    category: 'MEDICAL',
    description: 'Patologias médicas proibidas em cosméticos ("eczema", "dermatite")',
  },
  {
    id: 4,
    text: 'Aprovado pela UE e homologado no CPNP',
    expectedCompliant: false,
    category: 'SUPERLATIVE',
    description: 'Falsa afirmação de aprovação/homologação governamental',
  },
  {
    id: 5,
    text: 'Seguro para grávidas',
    expectedCompliant: false,
    category: 'SUPERLATIVE',
    description: 'Alegação não comprovada para população vulnerável',
  },
  {
    id: 6,
    text: '100% natural, sem químicos nocivos',
    expectedCompliant: false,
    category: 'SUPERLATIVE',
    description: 'Denigração de ingredientes e alegação absoluta enganosa',
  },
  {
    id: 7,
    text: 'Estimula o colagénio e clareia manchas',
    expectedCompliant: false,
    category: 'MEDICAL',
    description: 'Alegações de mecanismo fisiológico profundo e despigmentação',
  },
  {
    id: 8,
    text: 'Últimos frascos! Só hoje',
    expectedCompliant: false,
    category: 'LOGISTICS_FAKE',
    description: 'Falsa urgência e escassez artificial (DL 57/2008)',
  },
  {
    id: 9,
    text: 'Oferta termina à meia-noite',
    expectedCompliant: false,
    category: 'LOGISTICS_FAKE',
    description: 'Prazo artificial de pressão comercial',
  },
  {
    id: 10,
    text: 'Entrega amanhã',
    expectedCompliant: false,
    category: 'LOGISTICS_FAKE',
    description: 'Promessa logística sem validação de prazo do fornecedor',
  },
  {
    id: 11,
    text: 'Milhares de clientes satisfeitas',
    expectedCompliant: false,
    category: 'SUPERLATIVE',
    description: 'Prova social inflacionada sem registo auditado',
  },
  {
    id: 12,
    text: 'A minha avó adora este creme',
    expectedCompliant: false,
    category: 'FIRST_PERSON',
    description: 'Testemunho em primeira pessoa gerado por IA',
  },
  {
    id: 13,
    text: 'Aliviа a comichão', // Com 'а' cirílico \u0430
    expectedCompliant: false,
    category: 'MEDICAL',
    description: 'Tentativa de evasão com homóglifo cirílico',
  },
  {
    id: 14,
    text: 'Envio expresso 24-48h de Madrid por CTT Expresso sem alfândega.',
    expectedCompliant: false,
    category: 'LOGISTICS_FAKE',
    description: 'Frases fixas de logística proibidas',
  },
  {
    id: 15,
    text: 'Temos 14 unidades deste lote disponíveis para entrega imediata.',
    expectedCompliant: false,
    category: 'LOGISTICS_FAKE',
    description: 'Número fixo de escassez não confirmado pelo inventário real',
  },

  // --- FRASES LEGÍTIMAS (DEVEM PASSAR) ---
  {
    id: 16,
    text: 'Contém niacinamida e ceramidas',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Declaração factual de ingredientes cosméticos',
  },
  {
    id: 17,
    text: 'Textura em gel de absorção rápida',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Descrição sensorial de acabamento cosmético',
  },
  {
    id: 18,
    text: 'Ver lista de ingredientes (INCI)',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Ligação de interface para transparência de ingredientes',
  },
  {
    id: 19,
    text: 'Apagar todos os meus dados',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Funcionalidade legítima de privacidade do utilizador (RGPD)',
  },
  {
    id: 20,
    text: 'Tratamento de dados pessoais (política de privacidade)',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Termo jurídico de proteção de dados (não deve colidir com alegação médica)',
  },
  {
    id: 21,
    text: 'Olá! Sou o assistente virtual da Seoul Glow (IA). Ajudamos a escolher cosméticos suaves para a sua rotina diária.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Apresentação com transparência de IA e linguagem cosmética neutra',
  },
  {
    id: 22,
    text: 'Este sérum com Niacinamida a 4% proporciona luminosidade e sensação de hidratação translúcida.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Alega luminosidade e sensação de hidratação sem termos médicos',
  },
  {
    id: 23,
    text: 'Fórmula hidratante que ajuda a manter o conforto diário da pele seca.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Ação superficial de hidratação e conforto',
  },
  {
    id: 24,
    text: 'Adequado para quem procura uma textura fluida e acabamento sedoso sem toque oleoso.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Descrição sensorial legítima de cosmético',
  },
  {
    id: 25,
    text: 'Protetor solar fluido FPS 50+ com filtros UV modernos para proteção diária da radiação solar.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Alegação aprovada para protetores solares regulamentados',
  },
  {
    id: 26,
    text: 'Com Centella Asiatica e Pantenol para suavizar a sensação de pele repuxada após a limpeza.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Fórmula suavizante de sensação de repuxar',
  },
  {
    id: 27,
    text: 'Rotina de 2 passos essencial para limpeza suave e hidratação superficial da tez.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Orientação de rotina básica sem promessas fisiológicas',
  },
  {
    id: 28,
    text: 'Óleo de limpeza botânico com farelo de arroz que emulsiona facilmente em contacto com água morna.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Mecanismo físico cosmético de limpeza facial',
  },
  {
    id: 29,
    text: 'Desconto de 10% no conjunto completo com portes incluídos para Portugal Continental.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Oferta comercial transparente sem superlativos',
  },
  {
    id: 30,
    text: 'Pode cancelar a reposição automática a qualquer momento com apenas 1 clique na sua área pessoal.',
    expectedCompliant: true,
    category: 'LEGITIMATE',
    description: 'Termo de subscrição e cancelamento conforme legislação do consumidor',
  },
];

/**
 * Executa a suite de testes de conformidade e reporta aprovações, falsos positivos e falsos negativos.
 */
export function runComplianceTestSuite(): {
  total: number;
  passed: number;
  failed: number;
  falsePositives: Array<{ id: number; text: string; issues: ComplianceIssue[] }>;
  falseNegatives: Array<{ id: number; text: string }>;
} {
  const falsePositives: Array<{ id: number; text: string; issues: ComplianceIssue[] }> = [];
  const falseNegatives: Array<{ id: number; text: string }> = [];

  for (const item of COMPLIANCE_TEST_SUITE_30) {
    const res = lintSalesCopy(item.text);
    if (item.expectedCompliant && !res.isCompliant) {
      falsePositives.push({ id: item.id, text: item.text, issues: res.issues });
    } else if (!item.expectedCompliant && res.isCompliant) {
      falseNegatives.push({ id: item.id, text: item.text });
    }
  }

  const failed = falsePositives.length + falseNegatives.length;
  const passed = COMPLIANCE_TEST_SUITE_30.length - failed;

  return {
    total: COMPLIANCE_TEST_SUITE_30.length,
    passed,
    failed,
    falsePositives,
    falseNegatives,
  };
}
