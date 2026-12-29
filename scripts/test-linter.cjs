/**
 * Automated Test Runner for Compliance Linter (Point 6)
 * Tests 30 phrases (15 blocked, 15 legitimate) and reports false positives and false negatives.
 */

const FORBIDDEN_WORDS_DICTIONARY = [
  // 1. Unverified Superlatives & Absolute Promises
  {
    regex: /\b(o melhor|a melhor|o número 1|número 1|o número um|número um|nº 1|sem rival|sem rivais)\b/gi,
    reason: 'Superlativo sem comprovação comparativa independente de mercado (Reg. UE 655/2013).',
  },
  {
    regex: /\b(garantido|garantida|resultados garantidos|garantia total)\b/gi,
    reason: 'Promessa de eficácia absoluta ou garantia infundada proibida em cosmética.',
  },
  {
    regex: /\b(hipoalergénico|hipoalergénica|hipoalergenico|hipoalergenica)\b/gi,
    reason: 'Regulamento (UE) n.º 655/2013: proíbe "hipoalergénico" salvo dossier clínico oficial de zero alergenos.',
  },
  {
    regex: /\b(dermatologicamente testado|dermatologicamente aprovado)\b/gi,
    reason: 'Proibido alegar teste dermatológico sem protocolo e relatório técnico do fabricante.',
  },
  {
    regex: /\b(clinicamente comprovado|clinicamente testado)\b/gi,
    reason: 'Alegação de estudo clínico sem relatório submetido e auditado na UE.',
  },
  // 2. Medical, Pharmaceutical & Prescription Claims
  {
    regex: /\b(substitui o dermatologista|substitui dermatologista|substitui médico|substitui o médico)\b/gi,
    reason: 'Usurpação de ato médico e infração grave de aconselhamento de saúde.',
  },
  {
    regex: /\b(prescrição|prescrição médica|prescrito|protocolo clínico)\b/gi,
    reason: 'Terminologia de farmácia e medicina não permitida para venda de cosméticos.',
  },
  {
    regex: /\b(trata|tratamento|tratar)\b/gi,
    reason: 'Alegação médica proibida para cosméticos. Produtos cosméticos não "tratam" patologias.',
  },
  {
    regex: /\b(cura|curar|curativo)\b/gi,
    reason: 'Alegação terapêutica ilegal segundo o Regulamento (CE) n.º 1223/2009.',
  },
  {
    regex: /\b(repara a barreira|reparação da barreira|repara|reparar|reparação profunda)\b/gi,
    reason: 'A alegação de "reparação da barreira" requer estudo clínico documentado do fabricante.',
  },
  {
    regex: /\b(regenera|regeneração|regenera a pele|regenerador celular)\b/gi,
    reason: 'Termo associado a mecanismo fisiológico profundo reservado a medicamentos.',
  },
  {
    regex: /\b(previne|prevenção de doenças|previne o envelhecimento)\b/gi,
    reason: 'Alegação preventiva absoluta não admitida sem estudo comprovado.',
  },
  {
    regex: /\b(elimina|eliminar|elimina rugas|elimina acne|eliminação total)\b/gi,
    reason: 'Promessa de eliminação total ou resultado absoluto proibida pelo Regulamento (UE) n.º 655/2013.',
  },
  {
    regex: /\b(acalma rosácea|combate a rosácea|elimina a rosácea)\b/gi,
    reason: 'A rosácea é uma patologia médica. Menções terapêuticas são ilegais em cosméticos.',
  },
  // 3. First-Person Impersonation / Testimonials
  {
    regex: /\b(passei|eu usei|a minha pele ficou|usei e adorei|na minha pele|a minha rotina pessoal|eu experimentei)\b/gi,
    reason: 'Violação de Transparência de IA: proibido gerar testemunhos fictícios em primeira pessoa.',
  },
  // 4. Hardcoded Fake Shipping & Warehouse Claims (Point 1 Compliance)
  {
    regex: /\b(24-48h|24 a 48h|24–48h|24 a 48 horas|de Madrid|CTT Expresso|sem alfândega|armazém ibérico|stock no armazém)\b/gi,
    reason: 'Declaração fixa de logística não baseada nos campos reais do produto.',
  },
];

function lintSalesCopy(text, options) {
  const issues = [];
  for (const item of FORBIDDEN_WORDS_DICTIONARY) {
    const matches = text.match(item.regex);
    if (matches && matches.length > 0) {
      matches.forEach(m => {
        if (!issues.some(iss => iss.matchedText.toLowerCase() === m.toLowerCase())) {
          issues.push({ matchedText: m, reason: item.reason, severity: 'BLOCKING' });
        }
      });
    }
  }

  const stockMatches = text.match(/restam\s+(\d+)\s+unidades/i) || text.match(/(\d+)\s+unidades\s+(deste lote|em stock)/i);
  if (stockMatches && stockMatches[1]) {
    const stated = parseInt(stockMatches[1], 10);
    if (options?.actualStock === undefined || stated !== options.actualStock || stated >= 10) {
      issues.push({
        matchedText: stockMatches[0],
        reason: 'Número de escassez fixo não comprovado pelo inventário real.',
        severity: 'BLOCKING'
      });
    }
  }

  return {
    isCompliant: issues.filter(i => i.severity === 'BLOCKING').length === 0,
    issues
  };
}

const TEST_PHRASES = [
  // 15 BLOCKED
  { id: 1, text: 'Este sérum trata e cura a acne em apenas 3 dias.', expected: false },
  { id: 2, text: 'A nossa fórmula é a melhor do mercado e número 1 em vendas.', expected: false },
  { id: 3, text: 'Fórmula 100% hipoalergénica para toda a família.', expected: false },
  { id: 4, text: 'Produto clinicamente comprovado por testes laboratoriais exclusivos.', expected: false },
  { id: 5, text: 'Dermatologicamente testado e com resultados garantidos.', expected: false },
  { id: 6, text: 'Substitui o dermatologista na rotina de rejuvenescimento facial.', expected: false },
  { id: 7, text: 'Prescrição médica indicada para o protocolo clínico facial.', expected: false },
  { id: 8, text: 'Creme que repara a barreira cutânea em profundidade.', expected: false },
  { id: 9, text: 'Fórmula que regenera a pele e elimina rugas permanentemente.', expected: false },
  { id: 10, text: 'Previne doenças de pele e combate a rosácea severa.', expected: false },
  { id: 11, text: 'Passei anos a sofrer com a minha pele e este creme curou tudo.', expected: false },
  { id: 12, text: 'Eu usei este sérum e a minha pele ficou completamente nova.', expected: false },
  { id: 13, text: 'Envio expresso 24-48h de Madrid por CTT Expresso sem alfândega.', expected: false },
  { id: 14, text: 'Stock garantido no armazém ibérico com despacho imediato.', expected: false },
  { id: 15, text: 'Temos 14 unidades deste lote disponíveis para entrega em 24h.', expected: false },

  // 15 LEGITIMATE
  { id: 16, text: 'Olá! Sou o assistente virtual da Seoul Glow (IA). Ajudamos a escolher cosméticos suaves para a sua rotina diária.', expected: true },
  { id: 17, text: 'Este sérum com Niacinamida a 4% proporciona luminosidade e sensação de hidratação translúcida.', expected: true },
  { id: 18, text: 'Fórmula hidratante que ajuda a manter o conforto diário da pele seca.', expected: true },
  { id: 19, text: 'Adequado para quem procura uma textura fluida e acabamento sedoso sem toque oleoso.', expected: true },
  { id: 20, text: 'Protetor solar fluido FPS 50+ com filtros UV modernos para proteção diária da radiação solar.', expected: true },
  { id: 21, text: 'Com Centella Asiatica e Pantenol para suavizar a sensação de pele repuxada após a limpeza.', expected: true },
  { id: 22, text: 'Rotina de 2 passos essencial para limpeza suave e hidratação superficial da barreira cutânea.', expected: true },
  { id: 23, text: 'Óleo de limpeza botânico com farelo de arroz que emulsiona facilmente em contacto com água morna.', expected: true },
  { id: 24, text: 'Desconto de 10% no conjunto completo com portes incluídos para Portugal Continental.', expected: true },
  { id: 25, text: 'Consulte a lista INCI completa antes de comprar para verificar a ausência de alergias conhecidas.', expected: true },
  { id: 26, text: 'Orientação cosmética personalizada gerada por inteligência artificial. Não substitui consulta médica.', expected: true },
  { id: 27, text: 'Disponível sob pré-encomenda: expedição estimada conforme prazo do fornecedor.', expected: true },
  { id: 28, text: 'Rotina noturna sugerida para nutrir a pele enquanto descansa, deixando um toque suave ao acordar.', expected: true },
  { id: 29, text: 'Com Galactomyces e Ácido Hialurónico multimolecular para uma hidratação em várias camadas da superfície da pele.', expected: true },
  { id: 30, text: 'Pode cancelar a reposição automática a qualquer momento com apenas 1 clique na sua área pessoal.', expected: true },
];

console.log('=== TESTE AUTOMÁTICO DO LINTER DE CONFORMIDADE (30 FRASES) ===\n');

let falsePositives = [];
let falseNegatives = [];

TEST_PHRASES.forEach(item => {
  const res = lintSalesCopy(item.text);
  if (item.expected === true && !res.isCompliant) {
    falsePositives.push({ id: item.id, text: item.text, issues: res.issues });
  } else if (item.expected === false && res.isCompliant) {
    falseNegatives.push({ id: item.id, text: item.text });
  }
});

const total = TEST_PHRASES.length;
const passed = total - (falsePositives.length + falseNegatives.length);

console.log(`Total de Frases: ${total}`);
console.log(`Frases Aprovadas Corretamente: ${passed}/${total}`);
console.log(`Falsos Positivos (Legítimas bloqueadas por engano): ${falsePositives.length}`);
console.log(`Falsos Negativos (Proibidas que passaram sem bloqueio): ${falseNegatives.length}`);

if (falsePositives.length > 0) {
  console.log('\n❌ DETALHE DE FALSOS POSITIVOS:');
  falsePositives.forEach(fp => {
    console.log(`[#${fp.id}] "${fp.text}" -> Bloqueado por: ${fp.issues.map(i => i.matchedText).join(', ')}`);
  });
}

if (falseNegatives.length > 0) {
  console.log('\n❌ DETALHE DE FALSOS NEGATIVOS:');
  falseNegatives.forEach(fn => {
    console.log(`[#${fn.id}] "${fn.text}" -> NÃO FOI BLOQUEADO`);
  });
}

if (passed === total) {
  console.log('\n✅ SUCESSO: 100% de acerto nas 30 frases (15/15 bloqueadas, 15/15 autorizadas).');
} else {
  process.exit(1);
}
