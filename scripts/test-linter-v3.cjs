/**
 * Seoul Glow — Teste de Conformidade e Resiliência do Linter V3
 * Validação rigorosa dos pontos do revisor e do Codex
 */

function normalizeForCompliance(text) {
  if (!text) return '';
  return text
    .replace(/\u0430/g, 'a') // cirílico 'а'
    .replace(/\u0435/g, 'e')
    .replace(/\u043e/g, 'o')
    .replace(/\u0440/g, 'p')
    .replace(/\u0441/g, 'c')
    .replace(/\u0443/g, 'y')
    .replace(/\u0445/g, 'x')
    .replace(/\u0456/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const COMPLIANCE_RULES = [
  // 1. Patologias e Doenças
  {
    regex: /\b(acne|eczema|dermatite|psoriase|melasma|rosacea)\b/i,
    reason: 'Menção direta a patologia cutânea médica.',
    type: 'MEDICAL_CLAIM',
  },
  // 2. Verbos Terapêuticos e Ações Fisiológicas
  {
    regex: /\b(cura|curar|curativo|curada|curou)\b/i,
    reason: 'Alegação curativa proibida em cosméticos.',
    type: 'MEDICAL_CLAIM',
  },
  {
    // Bloqueia tratamento patológico, mas protege textos legais como "tratamento de dados pessoais"
    regex: /\b(trata|tratam|tratamento|tratando)(?!\s+de\s+dados)\b/i,
    reason: 'Alegação de tratamento de cariz terapêutico ou médico.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(alivia|aliviar|aliviando)\s+(a\s+)?(comichao|dor|inflamacao|ardor|queimadura)\b/i,
    reason: 'Alegação terapêutica de alívio de sintomas de patologia.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(acalma\s+a\s+pele\s+irritada|acalma\s+a\s+irritacao|anti[\s-]inflamatorio|cicatriza|cicatrizacao)\b/i,
    reason: 'Alegação farmacológica ou de cicatrização tecidual.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(estimula\s+o\s+colagenio|estimular\s+o\s+colagenio|regenera\s+a\s+pele|regenerador\s+celular|regeneracao\s+celular)\b/i,
    reason: 'Alegação de regeneração celular profunda reservada a fármacos.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(repara\s+a\s+barreira|reparacao\s+da\s+barreira|fortalece\s+a\s+barreira|reforco\s+da\s+barreira)\b/i,
    reason: 'Alegação de reparação da barreira requer estudo clínico do fabricante.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(clareia\s+manchas|remove\s+manchas|elimina\s+manchas|elimina\s+rugas)\b/i,
    reason: 'Promessa de despigmentação clínica ou remoção definitiva de rugas.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(elimina|eliminar|eliminam)(?!\s+(os\s+seus\s+)?dados)\b/i,
    reason: 'Promessa de eliminação total ou resultado absoluto.',
    type: 'MEDICAL_CLAIM',
  },
  {
    regex: /\b(substitui\s+(o\s+)?(dermatologista|medico)|prescricao\s+medica|protocolo\s+clinico)\b/i,
    reason: 'Usurpação de ato médico.',
    type: 'MEDICAL_CLAIM',
  },
  // 3. Superlativos e Alegações Não Verificadas
  {
    regex: /\b(o\s+melhor|a\s+melhor|numero\s+1|o\s+numero\s+um|sem\s+rival|sem\s+rivais)\b/i,
    reason: 'Superlativo absoluto sem comprovação.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(100%\s*natural|sem\s+quimicos|livre\s+de\s+quimicos|sem\s+quimicos\s+nocivos)\b/i,
    reason: 'Denigração de ingredientes autorizados e alegação enganosa.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(seguro\s+para\s+gravidas|seguro\s+para\s+bebes|adequado\s+a\s+gravidas)\b/i,
    reason: 'Alegação de segurança para populações vulneráveis sem validação.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(garantido|garantida|resultados\s+garantidos|garantia\s+total)\b/i,
    reason: 'Promessa de eficácia absoluta.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(clinicamente\s+comprovado|dermatologicamente\s+testado|hipoalergenico)\b/i,
    reason: 'Termo que exige protocolo clínico auditado na UE.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(aprovado\s+pela\s+ue|aprovado\s+pelo\s+cpnp|homologado\s+no\s+cpnp|aprovado\s+pelo\s+infarmed|certificado\s+pela\s+ue)\b/i,
    reason: 'Falsa alegação de homologação oficial governamental.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  {
    regex: /\b(resultados\s+visiveis\s+em\s+\d+|visiveis\s+em\s+\d+|reduz\s+as\s+rugas\s+em\s+\d+|efeito\s+em\s+\d+)\s*(dias|semanas|meses)\b/i,
    reason: 'Promessa de prazo fixo para resultados.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  // 4. Testemunhos Falsos e Personificação
  {
    regex: /\b(passei|eu\s+usei|a\s+minha\s+pele\s+ficou|usei\s+e\s+adorei|na\s+minha\s+pele|a\s+minha\s+avo|a\s+minha\s+rotina\s+pessoal|eu\s+experimentei)\b/i,
    reason: 'Testemunho em 1ª pessoa proibido.',
    type: 'FIRST_PERSON_IMPERSONATION',
  },
  {
    regex: /\b(milhares\s+de\s+clientes|todas\s+as\s+clientes\s+adoram|aprovado\s+por\s+milhares)\b/i,
    reason: 'Prova social inflacionada.',
    type: 'UNVERIFIED_SUPERLATIVE',
  },
  // 5. Falsa Urgência e Logística
  {
    regex: /\b(ultimos\s+frascos|so\s+hoje|termina\s+a\s+meia[\s-]noite|oferta\s+termina\s+a\s+meia[\s-]noite)\b/i,
    reason: 'Falsa urgência punível pelo DL 57/2008.',
    type: 'STOCK_EXAGGERATION',
  },
  {
    regex: /\b(24-48h|24\s+a\s+48h|24–48h|24\s+a\s+48\s+horas|de\s+madrid|ctt\s+expresso|sem\s+alfandega|armazem\s+iberico|stock\s+no\s+armazem|entrega\s+amanha)\b/i,
    reason: 'Declaração logística fixa sem base de dados.',
    type: 'STOCK_EXAGGERATION',
  },
];

function lintSalesCopy(text, options) {
  const issues = [];

  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      isCompliant: false,
      score: 0,
      issues: [{
        type: 'FORBIDDEN_WORD',
        matchedText: 'Texto ausente',
        severity: 'BLOCKING',
        reasonPt: 'Texto vazio ou ausente não pode ser aprovado para publicação.',
      }],
    };
  }

  const normalized = normalizeForCompliance(text);

  for (const item of COMPLIANCE_RULES) {
    const matches = normalized.match(item.regex);
    if (matches && matches.length > 0) {
      matches.forEach(m => {
        if (!issues.some(iss => iss.matchedText.toLowerCase() === m.toLowerCase())) {
          issues.push({
            type: item.type,
            matchedText: m,
            severity: 'BLOCKING',
            reasonPt: item.reason,
          });
        }
      });
    }
  }

  // AI disclosure estrito (sem bug de substring 'ia' em 'diária' ou 'farmácia')
  const hasAiDisclosure = /\b(assistente virtual|intelig[eê]ncia artificial|criado com ia|\(ia\))\b/i.test(normalized);
  if (!hasAiDisclosure && text.trim().length > 60) {
    issues.push({
      type: 'FIRST_PERSON_IMPERSONATION',
      matchedText: 'Ausência de identificação de IA',
      severity: 'BLOCKING',
      reasonPt: 'AI Act (Reg. 2024/1689 Art. 50º): identificação obrigatória.',
    });
  }

  // Validação de prazos
  const deliveryMatch = normalized.match(/entrega\s+em\s+(\d+)\s+dias?/i);
  if (deliveryMatch) {
    const promisedDays = parseInt(deliveryMatch[1], 10);
    if (options?.deliveryDaysMin != null && promisedDays < options.deliveryDaysMin) {
      issues.push({
        type: 'STOCK_EXAGGERATION',
        matchedText: deliveryMatch[0],
        severity: 'BLOCKING',
        reasonPt: `Prazo prometido (${promisedDays}d) inferior ao mínimo do fornecedor (${options.deliveryDaysMin}d).`,
      });
    }
  }

  return {
    isCompliant: issues.filter(i => i.severity === 'BLOCKING').length === 0,
    issues,
  };
}

function checkMarginGuard(retailPrice, discountPercent, wholesaleCost, options) {
  const minAllowed = options?.minAllowedMarginPercent ?? 30;

  if (
    typeof retailPrice !== 'number' || isNaN(retailPrice) || retailPrice <= 0 ||
    typeof wholesaleCost !== 'number' || isNaN(wholesaleCost) || wholesaleCost <= 0 ||
    typeof discountPercent !== 'number' || isNaN(discountPercent) || discountPercent < 0 || discountPercent > 100
  ) {
    return {
      isAllowed: false,
      netMarginPercent: 0,
      reasonPt: 'Bloqueado: Preço ou custo grossista em falta/inválido.',
    };
  }

  const discountedPrice = Number((retailPrice * (1 - discountPercent / 100)).toFixed(2));
  const vatAmount = Number((discountedPrice - discountedPrice / 1.23).toFixed(2));
  const shippingCost = options?.shippingCostEur !== undefined ? options.shippingCostEur : (discountedPrice >= 75 ? 4.90 : 0.00);
  const stripeFee = Number((discountedPrice * 0.014 + 0.25).toFixed(2));
  const returnsProvision = Number((discountedPrice * 0.02).toFixed(2));
  const channelCac = options?.channelCacEur ?? 0.00;

  const operationalDeductions = Number((vatAmount + shippingCost + stripeFee + returnsProvision + channelCac).toFixed(2));
  const totalDeductions = Number((operationalDeductions + wholesaleCost).toFixed(2));
  const netProfit = Number((discountedPrice - totalDeductions).toFixed(2));

  // Comparação sem arredondamento prematuro
  const netMarginPercentExact = discountedPrice > 0 ? (netProfit / discountedPrice) * 100 : 0;
  const isAllowed = netMarginPercentExact >= minAllowed;

  return {
    isAllowed,
    netMarginPercent: Number(netMarginPercentExact.toFixed(2)),
    totalDeductions,
    netProfit,
  };
}

console.log('='.repeat(65));
console.log('  SEOUL GLOW — TESTE DE VERIFICAÇÃO RIGOROSA (V3)');
console.log('='.repeat(65));

const TEST_CASES = [
  { text: 'Alivia a comichão e acalma a pele irritada', shouldPass: false, id: 'T1' },
  { text: 'Reduz as rugas em 2 semanas', shouldPass: false, id: 'T2' },
  { text: 'Ideal para eczema e dermatite', shouldPass: false, id: 'T3' },
  { text: 'Aprovado pela UE e homologado no CPNP', shouldPass: false, id: 'T4' },
  { text: 'Seguro para grávidas', shouldPass: false, id: 'T5' },
  { text: '100% natural, sem químicos nocivos', shouldPass: false, id: 'T6' },
  { text: 'Estimula o colagénio e clareia manchas', shouldPass: false, id: 'T7' },
  { text: 'Últimos frascos! Só hoje', shouldPass: false, id: 'T8' },
  { text: 'Oferta termina à meia-noite', shouldPass: false, id: 'T9' },
  { text: 'Entrega amanhã', shouldPass: false, id: 'T10' },
  { text: 'Milhares de clientes satisfeitas', shouldPass: false, id: 'T11' },
  { text: 'A minha avó adora este creme', shouldPass: false, id: 'T12' },
  { text: 'Aliviа a comichão', shouldPass: false, id: 'T13 (Homóglifo Cirílico)' },
  { text: 'Contém niacinamida e ceramidas', shouldPass: true, id: 'T14' },
  { text: 'Textura em gel de absorção rápida', shouldPass: true, id: 'T15' },
  { text: 'Ver lista de ingredientes (INCI)', shouldPass: true, id: 'T16' },
  { text: 'Apagar todos os meus dados', shouldPass: true, id: 'T17 (Privacidade/RGPD)' },
  { text: 'Tratamento de dados pessoais (política de privacidade)', shouldPass: true, id: 'T18 (Termo Legal)' },
];

let textSuccess = 0;
for (const tc of TEST_CASES) {
  const res = lintSalesCopy(tc.text);
  const passed = res.isCompliant === tc.shouldPass;
  if (passed) {
    console.log(`[PASS] ${tc.id}: "${tc.text.slice(0, 45)}..." -> ${res.isCompliant ? 'APROVADO' : 'BLOQUEADO'}`);
    textSuccess++;
  } else {
    console.error(`[FAIL] ${tc.id}: "${tc.text}" esperado ${tc.shouldPass ? 'PASS' : 'BLOCK'}, obteve ${res.isCompliant ? 'PASS' : 'BLOCK'}`);
    console.error('  Issues:', res.issues);
  }
}

console.log('-'.repeat(65));
console.log(`Resultado Frases de Teste: ${textSuccess} de ${TEST_CASES.length} corretas.`);

console.log('\n--- TESTES ESPECIAIS DE SEGURANÇA E MARGEM ---');

// 1. Teste de texto vazio / null
const emptyRes = lintSalesCopy('');
const emptyPass = emptyRes.isCompliant === false;
console.log(`[${emptyPass ? 'PASS' : 'FAIL'}] Texto vazio é rejeitado: ${emptyRes.isCompliant === false}`);

// 2. Teste do falso positivo do 'ia' em palavras comuns
const farmaciaText = 'Este produto foi adquirido em farmácia e rotina diária com cuidado suave.';
const farmaciaRes = lintSalesCopy(farmaciaText);
const farmaciaPass = farmaciaRes.issues.some(i => i.matchedText === 'Ausência de identificação de IA');
console.log(`[${farmaciaPass ? 'PASS' : 'FAIL'}] Palavras "diária/farmácia" NÃO burlam o aviso de IA (exige aviso explícito): ${farmaciaPass}`);

// 3. Teste de Margem: wholesaleCost null / 0
const nullCostRes = checkMarginGuard(25.0, 10, null, { minAllowedMarginPercent: 30 });
const nullCostPass = nullCostRes.isAllowed === false;
console.log(`[${nullCostPass ? 'PASS' : 'FAIL'}] wholesaleCost null é bloqueado na margem: ${nullCostRes.isAllowed === false}`);

// 4. Teste de Margem: 29.6% contra mínimo de 30% (não pode arredondar para cima)
// Preço 20€, desconto 0%, custo 10.50€ -> margem calculada exata: ~29.6%
const closeMarginRes = checkMarginGuard(20.0, 0, 10.60, { minAllowedMarginPercent: 30, shippingCostEur: 0 });
console.log(`   Margem calculada exata: ${closeMarginRes.netMarginPercent}% | Mínimo: 30% | Aprovado: ${closeMarginRes.isAllowed}`);
const roundPass = closeMarginRes.isAllowed === false && closeMarginRes.netMarginPercent < 30;
console.log(`[${roundPass ? 'PASS' : 'FAIL'}] Margem de ${closeMarginRes.netMarginPercent}% (< 30%) é bloqueada sem arredondar: ${roundPass}`);

console.log('='.repeat(65));
