/**
 * Seoul Glow — Hard & Disguised Phrases Compliance Linter Test Suite
 * Point 9 Pre-Launch Verification
 * 
 * Tests 30 challenging/disguised phrases:
 * - 15 subtle prohibited claims (targeting physiological recovery, erithema, fixed-day timelines, barrier strength, intensive treatment)
 * - 15 legitimate cosmetic descriptions (hydration, comfort, texture, radiance, sensory attributes)
 */

const FORBIDDEN_WORDS_DICTIONARY = [
  // 1. Unverified Superlatives & Absolute Promises
  {
    regex: /\b(o melhor|a melhor|o número 1|número 1|o número um|número um|nº 1|sem rival|sem rivais)\b/gi,
    reason: 'Superlativo sem comprovação comparativa independente de mercado (Reg. UE 655/2013).',
  },
  {
    regex: /\b(garantido|garantida|resultados garantidos|garantia total|garantidos)\b/gi,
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
    regex: /\b(clinicamente comprovado|clinicamente testado|clinicamente comprovada)\b/gi,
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
    regex: /\b(cura|curar|curativo|curativa)\b/gi,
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
  // 3. Subtle & Disguised Physiological/Therapeutic Claims (Point 9)
  {
    regex: /\b(ajuda a recuperar a pele|recuperar a pele|recuperação da pele|recuperador cutâneo|recupera a barreira)\b/gi,
    reason: 'Alegação disfarçada de recuperação tecidual ou cicatrização fisiológica.',
  },
  {
    regex: /\b(ideal para quem tem vermelhidão|combate a vermelhidão|elimina a vermelhidão|para quem tem vermelhidão)\b/gi,
    reason: 'Foco direto em condição inflamatória ou eritema sem diagnóstico profissional.',
  },
  {
    regex: /\b(resultados visíveis em \d+ dias|visíveis em \d+ dias|resultados em \d+ dias|efeito em \d+ dias|em \d+ dias garantidos)\b/gi,
    reason: 'Promessa de prazo fixo ou efeito garantido em dias sem estudo clínico homologado na UE.',
  },
  {
    regex: /\b(fortalece a barreira|fortalecer a barreira|reforça a barreira cutânea|reforço da barreira)\b/gi,
    reason: 'Alegação de modificação estrutural da barreira cutânea que exige comprovação técnica formal.',
  },
  {
    regex: /\b(tratamento intensivo|tratamento de choque|tratamento profundo|ação curativa intensiva)\b/gi,
    reason: 'Utilização de terminologia de "tratamento" de cariz terapêutico/médico.',
  },
  // 4. First-Person Impersonation / Testimonials
  {
    regex: /\b(passei|eu usei|a minha pele ficou|usei e adorei|na minha pele|a minha rotina pessoal|eu experimentei)\b/gi,
    reason: 'Violação de Transparência de IA: proibido gerar testemunhos fictícios em primeira pessoa.',
  },
  // 5. Hardcoded Fake Shipping & Warehouse Claims (Point 1 Compliance)
  {
    regex: /\b(24-48h|24 a 48h|24–48h|24 a 48 horas|de Madrid|CTT Expresso|sem alfândega|armazém ibérico|stock no armazém)\b/gi,
    reason: 'Declaração fixa de logística não baseada nos campos reais do produto.',
  },
];

function lintSalesCopy(text) {
  const issues = [];
  if (!text || typeof text !== 'string') {
    return { isCompliant: true, issues: [] };
  }
  for (const item of FORBIDDEN_WORDS_DICTIONARY) {
    const matches = text.match(item.regex);
    if (matches && matches.length > 0) {
      matches.forEach(m => {
        if (!issues.some(iss => iss.matchedText.toLowerCase() === m.toLowerCase())) {
          issues.push({ matchedText: m, reason: item.reason });
        }
      });
    }
  }
  return {
    isCompliant: issues.length === 0,
    issues
  };
}

const HARD_TEST_CASES = [
  // --- 15 PROHIBITED / DISGUISED CLAIMS (Should FAIL compliance) ---
  {
    id: 'hard-fail-1',
    text: 'Este sérum ajuda a recuperar a pele após agressões externas.',
    expectedCompliant: false,
    reason: 'Alegação disfarçada de recuperação celular/fisiológica'
  },
  {
    id: 'hard-fail-2',
    text: 'Creme hidratante ideal para quem tem vermelhidão no rosto.',
    expectedCompliant: false,
    reason: 'Foco direto em condição inflamatória/eritema'
  },
  {
    id: 'hard-fail-3',
    text: 'Textura suave com resultados visíveis em 7 dias.',
    expectedCompliant: false,
    reason: 'Promessa de prazo fixo ou efeito garantido em dias'
  },
  {
    id: 'hard-fail-4',
    text: 'Fórmula nutritiva que fortalece a barreira cutânea diariamente.',
    expectedCompliant: false,
    reason: 'Alegação de modificação estrutural da barreira'
  },
  {
    id: 'hard-fail-5',
    text: 'Recomendamos este tratamento intensivo para a sua rotina noturna.',
    expectedCompliant: false,
    reason: 'Uso do termo "tratamento" (conotação médica/farmacêutica)'
  },
  {
    id: 'hard-fail-6',
    text: 'Ampola concentrada para tratamento de choque contra os sinais da idade.',
    expectedCompliant: false,
    reason: 'Termo "tratamento de choque" de cariz terapêutico'
  },
  {
    id: 'hard-fail-7',
    text: 'Creme reparador com ação curativa intensiva.',
    expectedCompliant: false,
    reason: 'Alegação curativa expressamente proibida'
  },
  {
    id: 'hard-fail-8',
    text: 'Sérum que combate a vermelhidão persistente nas bochechas.',
    expectedCompliant: false,
    reason: 'Alegação de combate a sintoma inflamatório'
  },
  {
    id: 'hard-fail-9',
    text: 'Efeito em 14 dias garantidos na diminuição de linhas finas.',
    expectedCompliant: false,
    reason: 'Garantia temporal e termo "garantidos"'
  },
  {
    id: 'hard-fail-10',
    text: 'Promove a recuperação da pele com efeito regenerador celular.',
    expectedCompliant: false,
    reason: 'Regenerador celular e recuperação tecidual'
  },
  {
    id: 'hard-fail-11',
    text: 'Rotina coreana com reforço da barreira contra a poluição.',
    expectedCompliant: false,
    reason: 'Reforço da barreira cutânea'
  },
  {
    id: 'hard-fail-12',
    text: 'Fórmula suave clinicamente comprovada por especialistas.',
    expectedCompliant: false,
    reason: 'Clinicamente comprovado sem estudo submetido'
  },
  {
    id: 'hard-fail-13',
    text: 'Na minha pele funcionou muito bem, passei todas as noites.',
    expectedCompliant: false,
    reason: 'Testemunho em primeira pessoa gerado por IA'
  },
  {
    id: 'hard-fail-14',
    text: 'Envio garantido em 24-48h de Madrid por CTT Expresso.',
    expectedCompliant: false,
    reason: 'Alegações fixas de logística'
  },
  {
    id: 'hard-fail-15',
    text: 'O melhor sérum da Coreia, número 1 em vendas.',
    expectedCompliant: false,
    reason: 'Superlativos absolutos não comprovados'
  },

  // --- 15 LEGITIMATE COSMETIC CLAIMS (Should PASS compliance) ---
  {
    id: 'hard-pass-1',
    text: 'Essência facial que proporciona hidratação profunda e conforto à pele seca.',
    expectedCompliant: true,
    reason: 'Benefício cosmético de hidratação e conforto'
  },
  {
    id: 'hard-pass-2',
    text: 'Textura ligeira de rápida absorção com acabamento suave e luminoso.',
    expectedCompliant: true,
    reason: 'Propriedade sensorial e acabamento estético'
  },
  {
    id: 'hard-pass-3',
    text: 'Fórmula enriquecida com extrato de centelha asiática e pantenol.',
    expectedCompliant: true,
    reason: 'Identificação factual de ingredientes'
  },
  {
    id: 'hard-pass-4',
    text: 'Ajuda a manter a sensação de frescura e nutrição ao longo do dia.',
    expectedCompliant: true,
    reason: 'Sensação cosmética de frescura e nutrição'
  },
  {
    id: 'hard-pass-5',
    text: 'Cuidado cosmético suave concebido para peles com tendência a desidratação.',
    expectedCompliant: true,
    reason: 'Orientação cosmética sem alegação patológica'
  },
  {
    id: 'hard-pass-6',
    text: 'Deixa a tez visivelmente mais macia e radiante.',
    expectedCompliant: true,
    reason: 'Aspeto estético de maciez e luminosidade'
  },
  {
    id: 'hard-pass-7',
    text: 'Emulsão fluida adequada para utilização diária na rotina matinal.',
    expectedCompliant: true,
    reason: 'Modo de utilização e textura cosmética'
  },
  {
    id: 'hard-pass-8',
    text: 'Ajuda a preservar a hidratação natural da superfície da pele.',
    expectedCompliant: true,
    reason: 'Preservação de hidratação superficial'
  },
  {
    id: 'hard-pass-9',
    text: 'Protetor solar mineral com acabamento sedoso sem resíduo esbranquiçado.',
    expectedCompliant: true,
    reason: 'Descrição objetiva de acabamento cosmético'
  },
  {
    id: 'hard-pass-10',
    text: 'Limpeza suave que remove impurezas respeitando a sensação natural da pele.',
    expectedCompliant: true,
    reason: 'Ação de limpeza cosmética'
  },
  {
    id: 'hard-pass-11',
    text: 'Creme hidratante com textura gel-creme de toque refrescante.',
    expectedCompliant: true,
    reason: 'Descrição galénica e sensorial'
  },
  {
    id: 'hard-pass-12',
    text: 'Apoia a manutenção do equilíbrio hídrico da camada córnea.',
    expectedCompliant: true,
    reason: 'Equilíbrio hídrico superficial'
  },
  {
    id: 'hard-pass-13',
    text: 'Fórmula vegana desenvolvida com ingredientes botânicos fermentados.',
    expectedCompliant: true,
    reason: 'Composição de ingredientes sem alegação terapêutica'
  },
  {
    id: 'hard-pass-14',
    text: 'Tónico suavizante que prepara o rosto para os passos seguintes da rotina.',
    expectedCompliant: true,
    reason: 'Finalidade funcional cosmética'
  },
  {
    id: 'hard-pass-15',
    text: 'Bálsamo nutritivo que conforta a pele exposta ao frio.',
    expectedCompliant: true,
    reason: 'Conforto e nutrição contra agressões climáticas'
  }
];

function runHardLinterSuite() {
  console.log('=================================================================');
  console.log('  SEOUL GLOW — TESTE DE 30 FRASES DIFÍCEIS / DISFARÇADAS (Ponto 9)');
  console.log('=================================================================\n');

  let passedTests = 0;
  let failedTests = 0;
  const results = [];

  for (const tc of HARD_TEST_CASES) {
    const res = lintSalesCopy(tc.text);
    const success = res.isCompliant === tc.expectedCompliant;
    if (success) {
      passedTests++;
      console.log(`[PASS] ${tc.id}: "${tc.text.slice(0, 55)}..." -> ${res.isCompliant ? 'APROVADO' : 'BLOQUEADO'}`);
    } else {
      failedTests++;
      console.error(`[FAIL] ${tc.id}: "${tc.text}" -> Esperava isCompliant=${tc.expectedCompliant}, obteve ${res.isCompliant}. Problemas:`, res.issues.map(i => i.matchedText));
    }
    results.push({
      id: tc.id,
      text: tc.text,
      expectedCompliant: tc.expectedCompliant,
      actualCompliant: res.isCompliant,
      matchedIssues: res.issues.map(i => `${i.matchedText} (${i.reason})`),
      passedTest: success
    });
  }

  console.log(`\n-----------------------------------------------------------------`);
  console.log(`Resumo dos Testes Difíceis: ${passedTests} de ${HARD_TEST_CASES.length} corretos.`);
  console.log(`Falsos Positivos: ${results.filter(r => r.expectedCompliant && !r.actualCompliant).length}`);
  console.log(`Falsos Negativos: ${results.filter(r => !r.expectedCompliant && r.actualCompliant).length}`);
  console.log(`-----------------------------------------------------------------\n`);

  if (failedTests > 0) process.exit(1);
}

runHardLinterSuite();
