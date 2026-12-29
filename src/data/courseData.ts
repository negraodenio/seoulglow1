import { CourseModule, GlossaryTerm, QuizQuestion } from '../types';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 0,
    title: 'Módulo 0: Bem-vindo e Filosofia',
    tagline: 'Antes de Começar: O Seu Ponto de Partida',
    description: 'Compreenda a visão do Seoul Glow, o que precisa (e não precisa) de saber, e a regra de ouro: A IA recomenda, a evidência verifica, o humano decide.',
    icon: 'school',
    lessons: [
      {
        id: 'm0-l1',
        moduleId: 0,
        lessonNumber: 1,
        title: 'O que é o Seoul Glow e para quem é este curso?',
        objective: 'Entender a proposta do negócio e eliminar qualquer receio técnico inicial.',
        estimatedMinutes: 8,
        explanation: [
          'O Seoul Glow é uma plataforma inteligente concebida para identificar tendências reais de cosmética coreana (K-Beauty), avaliar fornecedores autorizados na Europa e Ásia, e permitir que venda produtos autênticos com margem de lucro saudável.',
          'Este curso foi desenhado para quem está a começar do absoluto zero. Não precisa de ser programador, não precisa de saber falar coreano, não precisa de ser químico de cosmética nem de ter gerido uma loja antes.',
          'Iremos explicar cada conceito passo a passo, em linguagem simples e com exemplos do dia a dia.'
        ],
        realWorldExample: {
          title: 'A analogia da Mercearia de Bairro',
          description: 'Imagine que tem uma pequena loja de bairro. Não precisa de fabricar o azeite nem de saber programar a caixa registadora: apenas precisa de saber a que preço compra ao distribuidor, a que preço vende aos clientes e garantir que o produto é genuíno e de alta qualidade.'
        },
        seoulGlowExample: {
          title: 'Onde isto se reflete na plataforma',
          description: 'No ecrã "Visão Geral", o sistema resume as oportunidades descobertas em Seul e calcula automaticamente o custo de aquisição e a margem estimada, para que nunca tenha de fazer contas complicadas de cabeça.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Explore o menu lateral e familiarize-se com as opções: Visão Geral, Tendências, Produtos, Fornecedores e Conformidade.',
          actionLabel: 'Ver Visão Geral'
        },
        commonMistake: {
          mistake: 'Achar que precisa de investir milhares de euros ou aprender a programar para começar.',
          solution: 'O método Seoul Glow baseia-se em micro-lotes de teste (€300 a €500) com ferramentas pré-configuradas.'
        },
        keyTakeaway: 'O Seoul Glow faz o trabalho pesado de pesquisa e cálculo, mas a decisão final é sempre sua.',
        quiz: [
          {
            id: 'q0-1-1',
            question: 'É necessário saber programar ou falar coreano para utilizar o Seoul Glow?',
            options: [
              { id: 'a', text: 'Sim, é obrigatório saber código e coreano avançado.', isCorrect: false, explanation: 'Incorreto. A plataforma foi desenhada para ser operada por qualquer pessoa sem conhecimentos técnicos.' },
              { id: 'b', text: 'Não. O sistema organiza os dados e apresenta tudo em português com cálculos automáticos.', isCorrect: true, explanation: 'Correto! Não necessita de qualquer formação técnica prévia.' },
              { id: 'c', text: 'Apenas é necessário saber finanças corporativas.', isCorrect: false, explanation: 'Incorreto. As métricas são explicadas de forma simples no próprio sistema.' }
            ]
          },
          {
            id: 'q0-1-2',
            question: 'O Seoul Glow promete lucros garantidos sem qualquer esforço?',
            options: [
              { id: 'a', text: 'Sim, o sistema gera dinheiro 100% automático.', isCorrect: false, explanation: 'Incorreto. Todo o comércio envolve trabalho, disciplina e gestão de risco.' },
              { id: 'b', text: 'Não. O comércio real envolve risco e exige boas decisões de compra e venda.', isCorrect: true, explanation: 'Exato! O Seoul Glow fornece inteligência e segurança, mas o sucesso depende da execução consistente.' }
            ]
          }
        ]
      },
      {
        id: 'm0-l2',
        moduleId: 0,
        lessonNumber: 2,
        title: 'A Filosofia Central: IA Recomenda, Evidência Verifica, Humano Decide',
        objective: 'Compreender por que a inteligência artificial nunca deve gastar o seu dinheiro sem a sua autorização expressa.',
        estimatedMinutes: 10,
        explanation: [
          'Muitas ferramentas modernas prometem automatizar tudo, mas no comércio real isso é perigoso. Se um algoritmo cometer um erro, o dinheiro perdido é o seu.',
          'Por isso, o Seoul Glow segue um princípio inviolável de três camadas:',
          '1. A IA Recomenda: Os nossos algoritmos analisam milhões de pesquisas em Seul, redes sociais e catálogos.',
          '2. A Evidência Verifica: O sistema exige faturas reais, números de registo europeu (CPNP) e comprovativos de stock antes de considerar um dado como válido.',
          '3. O Humano Decide: Nenhuma encomenda de stock é feita e nenhum pagamento é processado sem que você clique em "Aprovar".'
        ],
        realWorldExample: {
          title: 'O Copiloto de um Carro',
          description: 'A IA é como o GPS do seu automóvel: sugere o caminho mais rápido e avisa sobre o trânsito, mas quem tem as mãos no volante e decide quando travar ou acelerar é o condutor.'
        },
        seoulGlowExample: {
          title: 'O Gate de Aprovação Humana no Seoul Glow',
          description: 'Quando o sistema deteta uma oportunidade rentável, cria uma "Recomendação com Bloqueio de Segurança". Apenas um utilizador com perfil ADMIN pode assinar digitalmente e emitir a encomenda.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Repare no botão de "Aprovação de Lote Piloto" na Visão Geral e veja como o sistema exige confirmação antes de avançar.',
          actionLabel: 'Ver Fluxo de Aprovação'
        },
        commonMistake: {
          mistake: 'Confiar cegamente em ferramentas automáticas sem verificar as faturas ou a conformidade legal.',
          solution: 'Exigir sempre evidências documentadas antes de alocar capital de compra.'
        },
        keyTakeaway: 'A inteligência artificial potencia o seu tempo; o seu bom senso protege o seu dinheiro.',
        quiz: [
          {
            id: 'q0-2-1',
            question: 'Qual é o papel da Inteligência Artificial no Seoul Glow?',
            options: [
              { id: 'a', text: 'Comprar stock e gastar dinheiro na conta bancária de forma autónoma.', isCorrect: false, explanation: 'Incorreto! A IA nunca pode gastar dinheiro sem a sua aprovação.' },
              { id: 'b', text: 'Pesquisar tendências, comparar preços e sugerir oportunidades com base em dados.', isCorrect: true, explanation: 'Correto! A IA funciona como assistente analítico.' },
              { id: 'c', text: 'Substituir a necessidade de ter produtos físicos.', isCorrect: false, explanation: 'Incorreto. O comércio de cosmética requer produtos físicos reais.' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 1,
    title: 'Módulo 1: Como Funciona o Negócio',
    tagline: 'O Ciclo Comercial do Zero ao Lucro Real',
    description: 'Aprenda a mecânica simples de comprar a um preço de atacado e vender no retalho, compreendendo receitas, custos e margem.',
    icon: 'account_balance',
    lessons: [
      {
        id: 'm1-l1',
        moduleId: 1,
        lessonNumber: 1,
        title: 'O Ciclo Completo: Do Fornecedor ao Cliente',
        objective: 'Compreender os 9 passos fundamentais de uma operação de comércio eletrónico.',
        estimatedMinutes: 12,
        explanation: [
          'Vender cosmética online resume-se a um fluxo lógico de 9 etapas:',
          '1. Fornecedor: Encontrar um fornecedor ou distribuidor grossista B2B que venda a preço de revenda.',
          '2. Produto: Escolher um cosmético com alta procura e boa margem.',
          '3. Compra: Adquirir um micro-lote de teste (ex: 20 a 50 unidades).',
          '4. Stock: Confirmar o prazo e local de expedição por escrito com o fornecedor.',
          '5. Loja: Apresentar o produto na sua montra online com fotos e benefícios claros.',
          '6. Cliente: Um consumidor descobre o produto através das redes sociais ou pesquisa.',
          '7. Pagamento: O cliente paga de forma segura com Cartão ou Multibanco via Stripe.',
          '8. Envio: A encomenda é embalada e expedida para a morada do cliente.',
          '9. Lucro: O valor que sobra na sua conta após deduzir o custo do produto, portes, anúncios e taxas.'
        ],
        realWorldExample: {
          title: 'Exemplo Prático com Números Reais',
          description: 'Compra um Sérum de Centella ao fornecedor por 8,00 €. Gasta 1,50 € de portes e embalagem. Vende na sua loja por 24,90 €. Gasta 5,00 € em publicidade para conseguir a venda e 0,80 € em taxas de pagamento. Custo total = 15,30 €. Lucro líquido no seu bolso = 9,60 € por unidade.'
        },
        seoulGlowExample: {
          title: 'O Simulador de Rentabilidade por SKU',
          description: 'No separador "Produtos", cada item tem uma discriminação de Landed Cost (custo total posto em armazém) e Margem de Contribuição.',
          screenTarget: 'product-mgmt'
        },
        practicalAction: {
          instruction: 'Abra a calculadora de margens no separador "Calculadoras" deste curso e teste diferentes preços de compra e venda.',
          actionLabel: 'Abrir Calculadora'
        },
        commonMistake: {
          mistake: 'Pensar que se compra por 8 € e vende por 24 €, o lucro é de 16 €.',
          solution: 'Não se esqueça dos custos "invisíveis": transporte, taxas de pagamento (Stripe), embalagem e publicidade.'
        },
        keyTakeaway: 'O que importa não é quanto fatura, mas sim quanto lucro líquido permanece no seu banco.',
        quiz: [
          {
            id: 'q1-1-1',
            question: 'Se compra um produto por 10 € e o vende por 25 €, o seu lucro líquido é de 15 €?',
            options: [
              { id: 'a', text: 'Sim, exatamente 15 €.', isCorrect: false, explanation: 'Incorreto. Faltam abater portes de envio, taxas de processamento e despesas de marketing.' },
              { id: 'b', text: 'Não. É necessário subtrair os portes, custos de embalagem, taxas de pagamento e publicidade.', isCorrect: true, explanation: 'Correto! Apenas após deduzir todas as despesas operacionais obtém o lucro real.' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'Módulo 2: O Mundo da K-Beauty',
    tagline: 'Categorias, Ativos e Regras Cosméticas',
    description: 'Entenda o fascínio mundial pela beleza coreana, os ingredientes em destaque e a fronteira legal entre alegações cosméticas e médicas.',
    icon: 'spa',
    lessons: [
      {
        id: 'm2-l1',
        moduleId: 2,
        lessonNumber: 1,
        title: 'Por que a Cosmética Coreana é um Fenómeno Global?',
        objective: 'Aprender os conceitos de Glass Skin, rotina por camadas e as categorias principais de produto.',
        estimatedMinutes: 10,
        explanation: [
          'A Coreia do Sul tornou-se o centro mundial de inovação em cuidados de pele por três razões principais:',
          '1. Foco na barreira cutânea e hidratação profunda em vez de tratamentos agressivos.',
          '2. Ingredientes naturais fermentados de alta tecnologia com texturas ultra-leves.',
          '3. Excelente relação qualidade/preço e embalagens funcionais.',
          'As categorias fundamentais que qualquer operador deve conhecer são: Limpeza Suave (Cleanser), Tónico Hidratante (Toner), Essência Fermentada (Essence), Séruns e Ampolas Concentradas (Serum/Ampoule), Cremes Barreira (Moisturizer) e Protetores Solares Invisíveis (Sunscreen).'
        ],
        realWorldExample: {
          title: 'O Ritual das 4 Camadas (Layering)',
          description: 'Ao contrário do cuidado ocidental tradicional (apenas sabonete e creme), as clientes de K-Beauty adoram aplicar camadas leves que se complementam, o que aumenta o valor médio do cesto de compras.'
        },
        seoulGlowExample: {
          title: 'O Diagnóstico de Pele por IA no Seoul Glow',
          description: 'A nossa montra pública inclui um assistente interativo que recomenda o conjunto ideal de 3 a 4 passos de acordo com o tipo de pele da cliente.',
          screenTarget: 'retail'
        },
        practicalAction: {
          instruction: 'Clique no botão "Ver Loja (Boutique)" e experimente o Diagnóstico Facial para ver a experiência da sua cliente.',
          actionLabel: 'Ver Diagnóstico na Loja'
        },
        commonMistake: {
          mistake: 'Fazer alegações médicas como "este sérum cura a acne" ou "elimina doenças de pele".',
          solution: 'Na União Europeia, cosméticos destinam-se a limpar, hidratar, proteger e perfumar. Nunca use palavras de âmbito médico.'
        },
        keyTakeaway: 'Vender K-Beauty é promover saúde e luminosidade natural da pele com fórmulas comprovadas.',
        quiz: [
          {
            id: 'q2-1-1',
            question: 'Um vendedor de cosmética na União Europeia pode anunciar que um creme "cura o eczema"?',
            options: [
              { id: 'a', text: 'Sim, desde que o produto venha da Coreia.', isCorrect: false, explanation: 'Incorreto. As leis da UE aplicam-se a todos os produtos vendidos no espaço europeu.' },
              { id: 'b', text: 'Não. Cosméticos não podem fazer alegações terapêuticas ou médicas de cura.', isCorrect: true, explanation: 'Correto! Alegações médicas são estritamente reservadas a medicamentos com receita ou registo farmacêutico.' }
            ]
          }
        ]
      },
      {
        id: 'm2-l2',
        moduleId: 2,
        lessonNumber: 2,
        title: 'Os 7 Ingredientes-Estrela de K-Beauty',
        objective: 'Conhecer os ingredientes mais procurados pelos clientes para saber explicar os benefícios com clareza.',
        estimatedMinutes: 12,
        explanation: [
          'Os consumidores de K-Beauty procuram frequentemente produtos pelos seus ativos principais:',
          '1. Centella Asiatica (CICA): Acalma a vermelhidão e repara a pele sensível.',
          '2. Niacinamida (Vitamina B3): Uniformiza o tom da pele e reduz o aspeto dos poros.',
          '3. Ácido Hialurónico: Atrai e retém água nas camadas superficiais da pele.',
          '4. Ceramidas: Reconstroem os lípidos da barreira cutânea, impedindo a desidratação.',
          '5. Baba de Caracol (Snail Mucin): Hidratação elástica e regeneração de texturas ásperas.',
          '6. PDRN (DNA de Salmão Biocompatível): O ativo mais viral de 2025/2026 para firmeza e renovação celular.',
          '7. Extrato de Arroz e Galactomyces: Proporcionam o brilho translúcido característico da Glass Skin.'
        ],
        realWorldExample: {
          title: 'A febre do PDRN',
          description: 'O PDRN passou das clínicas dermatológicas de Gangnam (Seul) para séruns de venda livre, tornando-se numa das palavras-chave mais pesquisadas em Portugal e Espanha.'
        },
        seoulGlowExample: {
          title: 'O Radar de Ativos no Trend Scout',
          description: 'No ecrã "Radar de Tendências", o Seoul Glow categoriza os produtos pelos seus ativos e mede a velocidade com que estão a crescer nas pesquisas.',
          screenTarget: 'trend-scout'
        },
        practicalAction: {
          instruction: 'Consulte o glossário deste curso e reveja as definições de PDRN, Centella e Ceramidas.',
          actionLabel: 'Ver Glossário'
        },
        commonMistake: {
          mistake: 'Escolher produtos apenas pela embalagem bonita, sem verificar a concentração de ingredientes ativos.',
          solution: 'Focar sempre em fórmulas com ingredientes comprovados e alta procura demonstrada pelos dados.'
        },
        keyTakeaway: 'Conhecer os ingredientes dá-lhe autoridade e confiança para responder às dúvidas dos seus clientes.'
      }
    ]
  },
  {
    id: 3,
    title: 'Módulo 3: Como Comprar para Revender',
    tagline: 'Grossistas, B2B, MOQ e o Exemplo Real da Tradegate Espanha',
    description: 'Descubra a diferença entre preço de retalho e atacado, como funcionam os distribuidores autorizados e as vantagens de começar com stock europeu.',
    icon: 'local_shipping',
    lessons: [
      {
        id: 'm3-l1',
        moduleId: 3,
        lessonNumber: 1,
        title: 'O Vocabulário do Comprador: B2B, Atacado, MOQ e SKU',
        objective: 'Dominar os termos essenciais para negociar com fornecedores sem cometer erros dispendiosos.',
        estimatedMinutes: 12,
        explanation: [
          'No mundo comercial existem termos padrão que deve conhecer:',
          '• B2B (Business-to-Business): Venda entre empresas (de um distribuidor para a sua loja).',
          '• Wholesale / Atacado: O preço com desconto para revendedores (normalmente 40% a 65% mais barato que o preço de loja).',
          '• MOQ (Minimum Order Quantity): A quantidade mínima de unidades que o fornecedor exige por encomenda (ex: mínimo de 10 unidades por produto ou 150 € no total).',
          '• SKU (Stock Keeping Unit): O código único interno que identifica cada variante de produto.',
          '• EAN / Código de Barras: O número internacional de 13 dígitos que vem impresso na embalagem para verificação de autenticidade.'
        ],
        realWorldExample: {
          title: 'Exemplo de MOQ num Distribuidor',
          description: 'Se um fornecedor tiver um MOQ de 5 unidades para um creme de 7,50 €, significa que tem de comprar pelo menos 5 unidades desse creme (37,50 €) para obter o preço de atacado.'
        },
        seoulGlowExample: {
          title: 'Etiquetas de MOQ e B2B no Fornecedor',
          description: 'No ecrã "Inteligência de Fornecedores", cada parceiro exibe claramente o seu MOQ e o tempo de entrega estimado.',
          screenTarget: 'supplier-intel'
        },
        practicalAction: {
          instruction: 'Abra a "Matriz de Fornecedores" no Seoul Glow e localize o cartão da Tradegate Espanha.',
          actionLabel: 'Ver Fornecedores'
        },
        commonMistake: {
          mistake: 'Confundir o preço que vê no site público do fornecedor com o preço de atacado.',
          solution: 'Muitos sites mostram preços com IVA ao consumidor até que crie e aprove uma conta profissional B2B.'
        },
        keyTakeaway: 'Compreender o MOQ permite-lhe planear exatamente quanto capital precisa para fazer o seu primeiro teste.'
      },
      {
        id: 'm3-l2',
        moduleId: 3,
        lessonNumber: 2,
        title: 'Stock Europeu vs Importação Direta da Coreia: Por Onde Começar?',
        objective: 'Avaliar as vantagens e desvantagens de comprar a distribuidores na UE vs importar diretamente de Seul.',
        estimatedMinutes: 14,
        explanation: [
          'Quando começa a sua operação de K-Beauty, tem duas opções de abastecimento:',
          'Opção A: Distribuidor Europeu (ex: Tradegate Espanha / Armazém em Madrid ou Roterdão)',
          '• Vantagens: Envio expresso em 24–72h, sem burocracia alfandegária, produtos já registados no portal CPNP europeu, fatura intracomunitária com NIF.',
          '• Desvantagem: Margem ligeiramente inferior (o distribuidor fica com uma pequena comissão).',
          'Opção B: Importação Direta de Seul (Fábrica / OEM)',
          '• Vantagens: Preço de fábrica mais baixo em grandes volumes.',
          '• Desvantagens: MOQ de 500 a 1.000 unidades por produto, transporte aéreo/marítimo demorado (2 a 6 semanas), taxas de desalfandegamento e necessidade de criar o dossiê toxicológico europeu (PIF).',
          'Recomendação Seoul Glow: Comece SEMPRE com distribuidores europeus (Opção A) para validar a procura sem riscos. Só avance para importação direta de Seul quando já vender centenas de unidades por mês.'
        ],
        realWorldExample: {
          title: 'O Caso da Tradegate Espanha',
          description: 'A Tradegate Espanha permite que um operador em Portugal ou Espanha encomende pequenas quantidades de marcas coreanas autênticas (Beauty of Joseon, Anua, Skin1004, Cosrx) com entrega em 48 horas.'
        },
        seoulGlowExample: {
          title: 'O Espaço de Trabalho Tradegate no Seoul Glow',
          description: 'Criámos um separador dedicado no módulo de Fornecedores com os 14 SKUs verificados, link direto para o portal B2B e lista de tarefas de registo.',
          screenTarget: 'supplier-intel'
        },
        practicalAction: {
          instruction: 'Abra a aba "Espaço Tradegate Espanha" no menu Fornecedores e reveja os 14 produtos catalogados.',
          actionLabel: 'Ver Espaço Tradegate'
        },
        commonMistake: {
          mistake: 'Tentar encomendar 1.000 unidades diretamente de uma fábrica na Coreia no primeiro dia.',
          solution: 'Validar sempre a aceitação do mercado com micro-lotes de fornecedores com stock na Europa.'
        },
        keyTakeaway: 'A velocidade e a segurança do stock europeu superam a tentação de margens maiores com risco de alfândega.'
      }
    ]
  },
  {
    id: 4,
    title: 'Módulo 4: Como Escolher um Fornecedor',
    tagline: 'O Pipeline de 7 Fases e a Linguagem de Integridade de Dados',
    description: 'Aprenda a auditar fornecedores, solicitar documentos legais e entender os selos REAL, VERIFICADO, DEMO e SIMULADO.',
    icon: 'fact_check',
    lessons: [
      {
        id: 'm4-l1',
        moduleId: 4,
        lessonNumber: 1,
        title: 'As 7 Etapas de Qualificação de um Fornecedor',
        objective: 'Compreender o percurso rigoroso desde a descoberta inicial até à aprovação para compra.',
        estimatedMinutes: 14,
        explanation: [
          'No Seoul Glow, nenhum fornecedor é utilizado para compras sem passar por 7 etapas claras:',
          '1. PESQUISA (Search): Identificação de empresas com catálogo de cosmética coreana.',
          '2. DESCOBERTO (Discovered): O fornecedor é registado no sistema com os dados de contacto.',
          '3. INVESTIGADO (Researched): Verificação da existência jurídica da empresa (NIF, morada e anos de atividade).',
          '4. DOCUMENTOS SOLICITADOS (Documents Requested): Pedido de lista de preços B2B, certificados de autenticidade e autorização de revenda.',
          '5. PARCIALMENTE VERIFICADO (Partially Verified): Catálogo e preços confirmados, a aguardar validação de registo europeu.',
          '6. VERIFICADO (Verified): Toda a documentação e histórico foram auditados com sucesso.',
          '7. APROVADO PARA SOURCING (Approved for Sourcing): Fornecedor apto para receber ordens de compra e cotações (RFQ).'
        ],
        realWorldExample: {
          title: 'Por que não comprar a qualquer site da internet?',
          description: 'Existem réplicas e contrafações no mercado de cosméticos. Comprar apenas a fornecedores auditados garante que nunca venderá um produto adulterado aos seus clientes.'
        },
        seoulGlowExample: {
          title: 'O Funil Visual de Fornecedores',
          description: 'No topo do ecrã de Fornecedores, pode ver exatamente quantos parceiros estão em cada fase do funil.',
          screenTarget: 'supplier-intel'
        },
        practicalAction: {
          instruction: 'Verifique no ecrã de Fornecedores em que estágio se encontra a Tradegate Espanha (Etapa 4/7).',
          actionLabel: 'Ver Estágio de Fornecedor'
        },
        commonMistake: {
          mistake: 'Fazer transferências bancárias para contas sem fatura pró-forma e sem validação prévia.',
          solution: 'Seguir o pipeline passo a passo e utilizar o botão de RFQ formal do sistema.'
        },
        keyTakeaway: 'Um fornecedor sério fornece documentação transparente com rapidez.'
      },
      {
        id: 'm4-l2',
        moduleId: 4,
        lessonNumber: 2,
        title: 'A Linguagem Visual de Integridade de Dados',
        objective: 'Distinguir instantaneamente o que são dados reais comprovados e o que são simulações no sistema.',
        estimatedMinutes: 10,
        explanation: [
          'Para proteger a integridade do seu negócio, o Seoul Glow utiliza etiquetas de cor obrigatórias:',
          '• REAL (Verde): Dado com origem comprovada (ex: catálogo público ou fatura descarregada).',
          '• VERIFIED (Azul): Dado validado com documento oficial ou registo CPNP.',
          '• PARTIALLY VERIFIED (Âmbar): Dado confirmado em parte, a aguardar último documento.',
          '• DEMO (Roxo): Dado de exemplo ou teste no sistema.',
          '• SIMULATED (Rosa): Projeção matemática gerada por algoritmo para ajudar no planeamento.',
          '• UNKNOWN (Cinzento): Dado ainda não confirmado (ex: preço de atacado antes da abertura de conta B2B).'
        ],
        realWorldExample: {
          title: 'Preço Público vs Preço de Atacado Desconhecido',
          description: 'Nos produtos da Tradegate Espanha, o preço de 18,95 € é rotulado como "PUBLIC_CATALOG_PRICE", enquanto o preço de atacado é marcado como "UNKNOWN" até que a conta B2B seja ativada.'
        },
        seoulGlowExample: {
          title: 'Badges de Integridade no Seoul Glow',
          description: 'Estes selos aparecem em todos os cartões de produtos, tabelas e relatórios para que nunca confunda uma estimativa com um facto.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Observe a barra superior de auditoria na Visão Geral e veja a etiqueta de modo de integridade ativa.',
          actionLabel: 'Ver Barra de Integridade'
        },
        commonMistake: {
          mistake: 'Assumir que uma estimativa ou simulação é uma garantia de lucro.',
          solution: 'Olhar sempre para a etiqueta de integridade antes de tomar decisões financeiras.'
        },
        keyTakeaway: 'Se sabemos, mostramos a prova. Se é estimativa, identificamos como SIMULADO. Se não sabemos, dizemos UNKNOWN.'
      }
    ]
  },
  {
    id: 5,
    title: 'Módulo 5: Como Usar o Supplier Intelligence',
    tagline: 'Matriz, Tradegate Workspace e Emissão de RFQ',
    description: 'Guia prático para navegar na matriz de fornecedores, gerir contas B2B e enviar pedidos formais de cotação.',
    icon: 'business_center',
    lessons: [
      {
        id: 'm5-l1',
        moduleId: 5,
        lessonNumber: 1,
        title: 'Navegar na Matriz de Fornecedores e Usar o RFQ',
        objective: 'Aprender a emitir um pedido formal de cotação (RFQ) e gerir tarefas de registo.',
        estimatedMinutes: 12,
        explanation: [
          'O módulo de "Inteligência de Fornecedores" é a sua central de compras. Aqui pode:',
          '1. Filtrar parceiros por país de origem (Espanha, Coreia do Sul, Holanda).',
          '2. Aceder ao Espaço Tradegate para gerir a sua adesão à plataforma B2B.',
          '3. Clicar em "Emitir RFQ Formal" para solicitar preços por volume e condições de pagamento.',
          '4. Ver o Livro de Auditoria (Ledger) com o registo imutável de todas as ações de compras realizadas.'
        ],
        realWorldExample: {
          title: 'O que é um RFQ (Request for Quotation)?',
          description: 'É o documento padrão de comércio em que pergunta ao fornecedor: "Qual é o preço para 25 unidades do SKU X entregues em Portugal com pagamento a 14 dias?".'
        },
        seoulGlowExample: {
          title: 'O Modal de RFQ com Gate de Administrador',
          description: 'No Seoul Glow, o botão de emissão de RFQ abre uma janela de confirmação que regista a sua assinatura digital no livro de auditoria.',
          screenTarget: 'supplier-intel'
        },
        practicalAction: {
          instruction: 'Abra a aba "Espaço Tradegate Espanha" e experimente o botão "Emitir RFQ Formal".',
          actionLabel: 'Testar Emissão de RFQ'
        },
        commonMistake: {
          mistake: 'Pedir cotações por mensagens informais sem referência de SKU ou quantidade desejada.',
          solution: 'Usar sempre o formato estruturado gerado pelo sistema para obter respostas profissionais rápidas.'
        },
        keyTakeaway: 'A comunicação formal e documentada garante melhores preços e prioridade no armazém.'
      }
    ]
  },
  {
    id: 6,
    title: 'Módulo 6: Como Encontrar Produtos Vencedores',
    tagline: 'O Opportunity Score e por que "Viral" não significa Bom Negócio',
    description: 'Aprenda a avaliar procura, margem, concorrência, capital e conformidade antes de escolher o que vender.',
    icon: 'star',
    lessons: [
      {
        id: 'm6-l1',
        moduleId: 6,
        lessonNumber: 1,
        title: 'Os 6 Pilares de um Produto Vencedor',
        objective: 'Descobrir por que um produto viral nas redes pode dar prejuízo se não tiver margem ou se tiver problemas alfandegários.',
        estimatedMinutes: 14,
        explanation: [
          'Muitos principiantes cometem o erro de escolher produtos apenas porque têm milhões de visualizações no TikTok. No entanto, um produto vencedor exige 6 critérios obrigatórios:',
          '1. Procura Real: Pessoas a pesquisar ativamente pelo nome do produto ou ativo (Google Trends / TikTok Search).',
          '2. Margem Saudável: Diferença de pelo menos 60% entre o preço de atacado e o preço de venda para suportar portes e anúncios.',
          '3. Disponibilidade de Stock: O fornecedor tem unidades prontas para envio imediato sem atrasos de semanas.',
          '4. Conformidade Legal CPNP: O produto está notificado no portal cosmético da UE com rotulagem em português.',
          '5. Baixo Capital de Entrada: MOQ reduzido que permite começar com menos de 300 € a 500 €.',
          '6. Concorrência Sustentável: Não competir apenas por preço mais baixo contra grandes supermercados.'
        ],
        realWorldExample: {
          title: 'O Sérum Viral vs O Creme Estável',
          description: 'Um sérum viral pode ter uma margem de apenas 2 € devido a guerra de preços. Um creme de barreira com ceramidas pode ter 11 € de margem e vender de forma constante todos os meses.'
        },
        seoulGlowExample: {
          title: 'O Opportunity Score do Seoul Glow (0 a 100)',
          description: 'O algoritmo combina estes 6 fatores numa pontuação única de oportunidade para que saiba de imediato se o produto é COMPRAR, TESTAR, VIGIAR ou EVITAR.',
          screenTarget: 'trend-scout'
        },
        practicalAction: {
          instruction: 'Aceda ao "Radar de Tendências" e ordene as oportunidades pelo "Score de Oportunidade".',
          actionLabel: 'Ver Radar de Tendências'
        },
        commonMistake: {
          mistake: 'Comprar um produto da moda sem verificar se o fornecedor tem stock ou se a margem cobre o custo de publicidade.',
          solution: 'Consultar sempre o Opportunity Score e os custos detalhados no Seoul Glow.'
        },
        keyTakeaway: 'Viralidade atrai olhares; margem e conformidade geram lucro sustentável.'
      }
    ]
  },
  {
    id: 7,
    title: 'Módulo 7: Como Entender Tendências',
    tagline: 'Velocidade de Tendência, Sinais vs Certezas e Fontes Globais',
    description: 'Como o Seoul Glow monitoriza sinais de Seul, redes sociais e pesquisas sem inventar dados.',
    icon: 'insights',
    lessons: [
      {
        id: 'm7-l1',
        moduleId: 7,
        lessonNumber: 1,
        title: 'Sinais de Seul: Como Antecipar o Mercado Europeu em 3 a 6 Meses',
        objective: 'Compreender o ciclo de difusão de tendências desde Gangnam até às capitais europeias.',
        estimatedMinutes: 12,
        explanation: [
          'As grandes tendências de beleza nascem nas clínicas de dermatologia e lojas de Gangnam/Myeongdong em Seul. Cerca de 3 a 6 meses depois, explodem no TikTok global e chegam aos consumidores europeus.',
          'Ao monitorizar dados de redes sociais e retalhistas coreanos (ex: Olive Young), o Seoul Glow deteta os ativos em ascensão antes de chegarem às prateleiras das grandes cadeias de distribuição europeias.',
          'Isto permite-lhe posicionar a sua loja como pioneira ("K-Beauty, antes de se tornar convencional").'
        ],
        realWorldExample: {
          title: 'A Antecipação do Spicule / Reedle Shot',
          description: 'As micro-agulhas naturais de esponja marinha foram detetadas em Seul em 2024, meses antes de se tornarem virais na Europa em 2025.'
        },
        seoulGlowExample: {
          title: 'O Gráfico de Velocidade de Tendência',
          description: 'No Trend Scout, cada tendência apresenta um gráfico de aceleração com indicação da fonte (Google, TikTok, Fóruns Coreanos) e selo de integridade.',
          screenTarget: 'trend-scout'
        },
        practicalAction: {
          instruction: 'Abra a ficha do "PDRN Salmon DNA" no Trend Scout e observe as fontes de evidência registadas.',
          actionLabel: 'Ver Ficha de Tendência'
        },
        commonMistake: {
          mistake: 'Confundir um pico temporário de 2 dias com uma tendência sólida de longo prazo.',
          solution: 'Analisar a consistência dos dados em múltiplas fontes durante várias semanas.'
        },
        keyTakeaway: 'Identificar tendências na fase certa permite-lhe vender com margens mais elevadas e menor concorrência.'
      }
    ]
  },
  {
    id: 8,
    title: 'Módulo 8: Preço, Custo e Margem',
    tagline: 'A Matemática do Comércio: Fórmulas Passo a Passo sem Complicações',
    description: 'Aprenda a calcular o Landed Cost, a Margem de Contribuição, o CAC e o ROAS com exemplos transparentes.',
    icon: 'calculate',
    lessons: [
      {
        id: 'm8-l1',
        moduleId: 8,
        lessonNumber: 1,
        title: 'Do Custo Grossista à Margem de Contribuição Real',
        objective: 'Dominar a fórmula financeira que garante que nunca perde dinheiro numa venda.',
        estimatedMinutes: 16,
        explanation: [
          'Vamos decompor todos os custos de uma venda de cosmética de forma simples:',
          '1. Custo Grossista (Wholesale): O valor pago ao fornecedor (ex: 8,00 €).',
          '2. Portes de Chegada (Inbound): O transporte do fornecedor para o seu armazém dividido pelas unidades (ex: 0,80 € por frasco).',
          '3. Embalagem e Caixa (Packaging): Caixa de envio, fita adesiva e folha de seda (ex: 0,70 €).',
          '→ LANDED COST (Custo Posto em Armazém) = 8,00 € + 0,80 € + 0,70 € = 9,50 €.',
          '4. Preço de Venda ao Público (PVP): O valor pago pelo cliente na loja (ex: 24,90 €).',
          '5. Taxa de Pagamento (Stripe / Cartão): Cerca de 1,4% + 0,25 € (ex: 0,60 €).',
          '6. Custo de Aquisição por Anúncio (CAC): O valor médio gasto em publicidade para gerar esta compra (ex: 5,00 €).',
          '→ MARGEM DE CONTRIBUIÇÃO (Lucro Operacional) = 24,90 € - 9,50 € - 0,60 € - 5,00 € = 9,80 € (39,4% de margem líquida).'
        ],
        realWorldExample: {
          title: 'A Tabela Visual de Custos',
          description: 'Preço Venda: 24,90 € | (-) Custo Produto: 8,00 € | (-) Portes/Embalagem: 1,50 € | (-) Stripe: 0,60 € | (-) Anúncios: 5,00 € | (=) Lucro Líquido: 9,80 €.'
        },
        seoulGlowExample: {
          title: 'A Calculadora de SKUs no Seoul Glow',
          description: 'No módulo "Gestão de Produtos", pode alterar os sliders de preço e ver a margem calculada instantaneamente com gráficos de rentabilidade.',
          screenTarget: 'product-mgmt'
        },
        practicalAction: {
          instruction: 'Abra a Calculadora Prática deste curso e insira os seus próprios valores para simular um produto.',
          actionLabel: 'Abrir Calculadora Prática'
        },
        commonMistake: {
          mistake: 'Esquecer a taxa de processamento do cartão e o custo da caixa de envio.',
          solution: 'Incluir sempre 1,50 € de margem de segurança para despesas operacionais.'
        },
        keyTakeaway: 'Uma margem de contribuição acima de 30% a 40% confere estabilidade e protege o seu negócio contra oscilações.'
      }
    ]
  },
  {
    id: 9,
    title: 'Módulo 9: Comprar o Primeiro Stock',
    tagline: 'A Estratégia de Micro-Stock e o Gate de Aprovação Humana',
    description: 'Como alocar capital com segurança, testar lotes de €300 a €500 e nunca comprar centenas de unidades sem validação prévia.',
    icon: 'inventory_2',
    lessons: [
      {
        id: 'm9-l1',
        moduleId: 9,
        lessonNumber: 1,
        title: 'A Regra do Micro-Stock: Testar Pequeno para Ganhar Grande',
        objective: 'Compreender como alocar 300 €, 500 € ou 1.000 € sem colocar as finanças pessoais em risco.',
        estimatedMinutes: 12,
        explanation: [
          'O maior erro dos novatos no comércio eletrónico é comprar 500 ou 1.000 unidades de um produto desconhecido e ficar com o armazém cheio sem conseguir vender.',
          'O método Seoul Glow assenta na regra do Micro-Stock:',
          '• Nível 1 (€300 de Teste): Comprar 20 a 30 unidades de 1 a 2 produtos com alta pontuação de oportunidade.',
          '• Nível 2 (€500 de Validação): Expandir para 3 produtos complementares para incentivar cestos múltiplos.',
          '• Nível 3 (€1.000 de Escala): Reinvestir os lucros obtidos nas vendas anteriores para obter melhores descontos por quantidade.',
          'Se um produto vender em 7 dias, fazemos uma nova encomenda de reposição. Se não vender ao ritmo esperado, ajustamos a comunicação sem sofrer perdas pesadas.'
        ],
        realWorldExample: {
          title: 'O Teste Inteligente de 25 Unidades',
          description: 'Compra 25 frascos a 8,00 € = 200,00 €. Vende a 24,90 € = 622,50 €. Recupera os 200 € e tem mais de 240 € de lucro líquido para financiar o lote seguinte.'
        },
        seoulGlowExample: {
          title: 'O Painel de Alocação de Capital',
          description: 'Na Visão Geral, o cartão "Lote Piloto Recomendado" sugere exatamente o valor de investimento inicial (ex: 200 € a 400 €) com estimativa de retorno.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Analise a recomendação de compra na Visão Geral e confirme como o capital de teste é mantido em níveis baixos.',
          actionLabel: 'Ver Lote Recomendado'
        },
        commonMistake: {
          mistake: 'Gastar todo o orçamento de uma vez num único produto sem reservar capital para anúncios e embalagens.',
          solution: 'Regra 60/30/10: 60% para stock, 30% para anúncios/marketing e 10% para caixa de emergência.'
        },
        keyTakeaway: 'Comprar pouco e repor com frequência é o segredo para nunca ficar com dinheiro retido em stock parado.'
      }
    ]
  },
  {
    id: 10,
    title: 'Módulo 10: Criar a Loja e Vender',
    tagline: 'Página de Produto, Prova Social, Stripe e a Jornada do Cliente',
    description: 'Descubra a anatomia de uma montra de cosmética que converte visitantes em clientes fiéis.',
    icon: 'storefront',
    lessons: [
      {
        id: 'm10-l1',
        moduleId: 10,
        lessonNumber: 1,
        title: 'A Jornada do Cliente: Do Clique ao Checkout Seguro',
        objective: 'Aprender os 6 elementos essenciais de uma página de produto que geram confiança e vendas.',
        estimatedMinutes: 14,
        explanation: [
          'Uma cliente que visita a sua loja procura respostas a 4 perguntas em menos de 5 segundos:',
          '1. "O que é este produto?" → Título claro e fotografia com iluminação natural.',
          '2. "Para que serve e o que faz na minha pele?" → Lista de benefícios e ingredientes ativos (ex: PDRN, Centella).',
          '3. "Posso confiar nesta loja?" → Selos de importação autêntica de Seul, CPNP europeu e envio expresso 24–48h.',
          '4. "Como faço o pagamento?" → Botão de adicionar ao cesto destacado e checkout seguro com Stripe (Apple Pay, Cartão, Multibanco/MB Way).'
        ],
        realWorldExample: {
          title: 'A Montra Boutique do Seoul Glow',
          description: 'A nossa loja pública foi construída com design editorial limpo, texto legível, selos de garantia e gaveta lateral de cesto para uma compra sem atritos.'
        },
        seoulGlowExample: {
          title: 'A Gaveta de Cesto e Checkout no Seoul Glow',
          description: 'Ao clicar em "Ver Loja" e adicionar qualquer produto, a gaveta do carrinho abre instantaneamente com resumo de valores e botão de pagamento.',
          screenTarget: 'retail'
        },
        practicalAction: {
          instruction: 'Abra a loja virtual, adicione um produto ao cesto e visualize o fluxo do checkout.',
          actionLabel: 'Ver Fluxo da Loja'
        },
        commonMistake: {
          mistake: 'Ter descrições técnicas cheias de termos químicos incompreensíveis que assustam a cliente.',
          solution: 'Focar na transformação e na sensação que o cosmético proporciona: pele luminosa, hidratada e calma.'
        },
        keyTakeaway: 'A confiança visual e a clareza dos benefícios são os maiores motores de conversão na cosmética.'
      }
    ]
  },
  {
    id: 11,
    title: 'Módulo 11: Marketing e Aquisição',
    tagline: 'Anúncios, Redes Sociais, CTR, CPC, CAC e ROAS Explicados',
    description: 'Como atrair visitantes com Meta Ads (Instagram/Facebook) e TikTok sem desperdiçar orçamento.',
    icon: 'campaign',
    lessons: [
      {
        id: 'm11-l1',
        moduleId: 11,
        lessonNumber: 1,
        title: 'O Vocabulário do Marketing Digital Sem Rodeios',
        objective: 'Compreender métricas de publicidade como CTR, CPC, CAC e ROAS com exemplos simples.',
        estimatedMinutes: 14,
        explanation: [
          'Para conseguir clientes na internet, pode anunciar no Instagram, Facebook ou TikTok. Aqui estão as métricas que precisa de entender:',
          '• Impressões: Quantas vezes o seu anúncio apareceu no ecrã das pessoas.',
          '• CTR (Click-Through Rate): A percentagem de pessoas que clicaram no anúncio (ex: se 1.000 viram e 30 clicaram, o CTR é de 3%).',
          '• CPC (Custo por Clique): Quanto paga por cada pessoa que entra na sua loja (ex: gasta 10 € para 50 cliques = 0,20 € por clique).',
          '• CAC (Custo de Aquisição de Cliente): Quanto dinheiro gasta em anúncios para conseguir 1 venda final (ex: gasta 20 € e faz 4 vendas = CAC de 5,00 €).',
          '• ROAS (Return on Ad Spend): O retorno sobre o dinheiro gasto em anúncios (ex: gastou 100 € e faturou 300 € = ROAS de 3x).'
        ],
        realWorldExample: {
          title: 'O Funil de 100 € de Anúncios',
          description: 'Gasta 100 € em anúncios no Instagram → 500 pessoas visitam a loja (CPC de 0,20 €) → 12 pessoas compram (taxa de conversão de 2,4%) → Faturação = 12 x 25 € = 300 € (ROAS 3x).'
        },
        seoulGlowExample: {
          title: 'O Estúdio de Conteúdo Viral e Campanhas IA',
          description: 'No Seoul Glow, o botão "Criar Anúncios IA" gera textos persuasivos e ganchos virais prontos para copiar para o Instagram ou TikTok.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Abra o botão "Criar Anúncios IA" no topo do painel e gere um texto para o Sérum de PDRN.',
          actionLabel: 'Abrir Gerador de Anúncios'
        },
        commonMistake: {
          mistake: 'Celebrar um ROAS de 2x sem verificar se a margem do produto suporta esse custo de anúncio.',
          solution: 'Se a sua margem de produto for de 50%, precisa de um ROAS superior a 2x para ter lucro líquido real.'
        },
        keyTakeaway: 'O bom marketing não precisa de orçamentos gigantes, mas sim de mensagens claras alinhadas com o produto certo.'
      }
    ]
  },
  {
    id: 12,
    title: 'Módulo 12: Operar o Seoul Glow Todos os Dias',
    tagline: 'A Checklist Diária do Operador e os 12 Erros Fatais a Evitar',
    description: 'A rotina diária de 20 minutos para gerir o negócio com tranquilidade e as regras de segurança para proteger o seu capital.',
    icon: 'checklist',
    lessons: [
      {
        id: 'm12-l1',
        moduleId: 12,
        lessonNumber: 1,
        title: 'A Checklist Diária do Operador Seoul Glow (20 Minutos)',
        objective: 'Aprender a rotina simples dividida por períodos do dia para manter o negócio organizado.',
        estimatedMinutes: 12,
        explanation: [
          'Não precisa de passar o dia todo em frente ao computador. Uma rotina disciplinada de 20 minutos é suficiente:',
          '• MANHÃ (5 Minutos):',
          '  1. Abrir a Visão Geral e ler o "Briefing Matinal de Seul".',
          '  2. Verificar encomendas recebidas durante a noite e emitir etiquetas de envio.',
          '  3. Confirmar alertas de stock baixo.',
          '• TARDE (10 Minutos):',
          '  1. Consultar o Radar de Tendências para ver novos ativos em aceleração.',
          '  2. Verificar o desempenho dos anúncios ativos (CAC e ROAS).',
          '  3. Responder a eventuais dúvidas de clientes na loja.',
          '• NOITE / FIM DO DIA (5 Minutos):',
          '  1. Registar a faturação e o lucro de contribuição do dia.',
          '  2. Rever se há recomendações de compra que requeiram Aprovação Humana.',
          '• SEMANAL:',
          '  1. Analisar os produtos mais vendidos vs produtos lentos.',
          '  2. Repor stock dos produtos vencedores.'
        ],
        realWorldExample: {
          title: 'A Consistência de um Operador Profissional',
          description: 'Dedicar 20 minutos focados todos os dias evita surpresas de falta de stock e garante que o seu dinheiro está sempre a trabalhar com máxima eficiência.'
        },
        seoulGlowExample: {
          title: 'O Briefing Matinal no Ecrã Principal',
          description: 'Todos os dias às 09:30 KST, o sistema compila os dados principais num resumo direto na Visão Geral.',
          screenTarget: 'overview'
        },
        practicalAction: {
          instruction: 'Guarde esta checklist nos seus favoritos ou imprima-a para ter sempre à mão.',
          actionLabel: 'Ver Briefing na Visão Geral'
        },
        commonMistake: {
          mistake: 'Operar sem rotina e só olhar para os números quando o stock já esgotou ou os anúncios já gastaram o orçamento.',
          solution: 'Fazer o check-in diário de 5 minutos de manhã e ao fim do dia.'
        },
        keyTakeaway: 'Rotina simples e consistente é o que separa amadores de operadores de sucesso.'
      },
      {
        id: 'm12-l2',
        moduleId: 12,
        lessonNumber: 2,
        title: 'Os 12 Erros Fatais que NUNCA Deve Cometer',
        objective: 'Blindar o seu negócio contra as armadilhas mais comuns do comércio eletrónico.',
        estimatedMinutes: 15,
        explanation: [
          'Para proteger o seu dinheiro, memorize esta lista de 12 regras invioláveis:',
          '1. NUNCA compre 500 unidades apenas porque um vídeo do TikTok teve muitas visualizações.',
          '2. NUNCA faça pagamentos a fornecedores não auditados ou sem fatura oficial com NIF.',
          '3. NUNCA confunda preço de retalho com preço de atacado.',
          '4. NUNCA faça alegações médicas (ex: "cura acne", "elimina rugas") num produto cosmético.',
          '5. NUNCA venda cosméticos na Europa sem confirmação de notificação no CPNP.',
          '6. NUNCA gaste dinheiro em anúncios antes de confirmar que o produto tem stock disponível.',
          '7. NUNCA use avaliações falsas ou invente depoimentos de clientes.',
          '8. NUNCA assuma que a IA pode tomar decisões financeiras por si sem a sua aprovação.',
          '9. NUNCA ignore as taxas de pagamento (Stripe) e os custos de embalagem ao calcular o lucro.',
          '10. NUNCA compita apenas por preço mais baixo; aposte em curadoria, confiança e rapidez de envio.',
          '11. NUNCA venda produtos sem instruções em português na rotulagem ou no folheto.',
          '12. NUNCA desista no primeiro obstáculo: o comércio aprende-se testando com prudência e dados reais.'
        ],
        realWorldExample: {
          title: 'A Diferença Entre Quem Perde e Quem Prospera',
          description: 'Quem perde dinheiro arrisca orçamentos gigantes em apostas cegas. Quem prospera segue o método: testa em micro-lotes, audita com evidências e decide com a cabeça fria.'
        },
        seoulGlowExample: {
          title: 'O Módulo de Conformidade e Alertas de Risco',
          description: 'O Seoul Glow inclui um detetor automático de ingredientes restritos e lista de verificação de conformidade para evitar qualquer infração legal.',
          screenTarget: 'compliance'
        },
        practicalAction: {
          instruction: 'Aceda ao separador "Conformidade" e veja como o sistema verifica as substâncias proibidas segundo a regulamentação europeia.',
          actionLabel: 'Ver Módulo de Conformidade'
        },
        commonMistake: {
          mistake: 'Achar que "as regras não importam" para quem está a começar pequeno.',
          solution: 'Construir o negócio sobre bases legais e transparentes desde o primeiro dia.'
        },
        keyTakeaway: 'Evitar os erros fatais é o caminho mais rápido para alcançar a rentabilidade sustentável.'
      }
    ]
  }
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'B2B (Business-to-Business)',
    acronym: 'B2B',
    category: 'Negócio',
    simpleDefinition: 'Transações comerciais realizadas exclusivamente entre empresas (por exemplo, um distribuidor atacadista que vende cosméticos para a sua loja online).',
    seoulGlowExample: 'O portal da Tradegate Espanha (b2b.tradegate.es) é um ambiente B2B onde compra a preços de atacado mediante validação de NIF empresarial.'
  },
  {
    term: 'MOQ (Minimum Order Quantity)',
    acronym: 'MOQ',
    category: 'Sourcing',
    simpleDefinition: 'A quantidade mínima de unidades que um fornecedor exige por encomenda para conceder o preço de revenda com desconto.',
    seoulGlowExample: 'Na Tradegate Espanha, o MOQ por produto varia geralmente entre 3 e 10 unidades, permitindo compras de teste com menos de 100 €.',
    cautionNote: 'Evite fornecedores que exijam MOQs de 500+ unidades na sua primeira fase de testes.'
  },
  {
    term: 'SKU (Stock Keeping Unit)',
    acronym: 'SKU',
    category: 'Sourcing',
    simpleDefinition: 'Código identificador exclusivo atribuído a cada produto específico (incluindo marca, tamanho e variante).',
    seoulGlowExample: 'O sérum "Beauty of Joseon Glow Serum 30ml" tem o SKU interno "BOJ-GLOW-30ML".'
  },
  {
    term: 'Landed Cost (Custo Posto em Armazém)',
    acronym: 'LC',
    category: 'Finanças',
    simpleDefinition: 'O custo total final de uma unidade de produto após somar o preço pago ao fornecedor, o transporte até ao seu armazém, taxas aduaneiras (se houver) e custos da caixa de embalagem.',
    seoulGlowExample: 'Se o produto custa 8,00 €, os portes fracionados custam 0,80 € e a caixa 0,70 €, o Landed Cost é exatamente 9,50 €.'
  },
  {
    term: 'Margem de Contribuição',
    acronym: 'MC',
    category: 'Finanças',
    simpleDefinition: 'O dinheiro líquido que sobra de cada venda após deduzir o Landed Cost, as taxas de pagamento (Stripe) e o custo de publicidade por venda (CAC).',
    seoulGlowExample: 'Venda de 24,90 € - Landed Cost de 9,50 € - Stripe de 0,60 € - Anúncios de 5,00 € = 9,80 € de Margem de Contribuição líquida.'
  },
  {
    term: 'CPNP (Cosmetic Products Notification Portal)',
    acronym: 'CPNP',
    category: 'Regulamentação',
    simpleDefinition: 'O portal oficial da União Europeia onde todos os cosméticos comercializados no espaço europeu têm de estar obrigatoriamente registados antes de serem vendidos.',
    seoulGlowExample: 'No módulo de Conformidade do Seoul Glow, verificamos se cada produto possui número CPNP ativo para assegurar que a sua venda é 100% legal.'
  },
  {
    term: 'PIF (Product Information File)',
    acronym: 'PIF',
    category: 'Regulamentação',
    simpleDefinition: 'O dossiê técnico de segurança que inclui relatórios toxicológicos, testes de estabilidade e certificação de conformidade com o Regulamento (CE) n.º 1223/2009.',
    seoulGlowExample: 'Ao trabalhar com distribuidores europeus autorizados, estes já possuem o PIF aprovado, poupando-lhe milhares de euros em testes laboratoriais.'
  },
  {
    term: 'CAC (Custo de Aquisição de Cliente)',
    acronym: 'CAC',
    category: 'Finanças',
    simpleDefinition: 'O valor médio que gasta em anúncios de marketing para conseguir conquistar uma venda de um cliente.',
    seoulGlowExample: 'Se investir 50 € em anúncios no Instagram e conseguir 10 vendas, o seu CAC é de 5,00 € por cliente.'
  },
  {
    term: 'ROAS (Return on Ad Spend)',
    acronym: 'ROAS',
    category: 'Finanças',
    simpleDefinition: 'Métrica que mede quanto dinheiro fatura por cada 1 euro investido em publicidade paga.',
    seoulGlowExample: 'Se gastou 100 € em anúncios e faturou 350 € em encomendas, o seu ROAS é de 3,5x (ou 350%).'
  },
  {
    term: 'Gate de Aprovação Humana (Human Approval Gate)',
    acronym: 'HAG',
    category: 'Tecnologia',
    simpleDefinition: 'Regra de segurança no Seoul Glow que impede a inteligência artificial de efetuar compras ou pagamentos sem a assinatura e confirmação manual do operador.',
    seoulGlowExample: 'A recomendação de Lote Piloto permanece bloqueada até que o administrador clique no botão "Aprovar Lote" e confirme a sua identidade.'
  },
  {
    term: 'PDRN (Polydeoxyribonucleotide)',
    acronym: 'PDRN',
    category: 'Cosmética',
    simpleDefinition: 'Ativo derivado do DNA de salmão purificado e biocompatível, utilizado na cosmética coreana para acelerar a regeneração celular, firmeza e hidratação elástica.',
    seoulGlowExample: 'O sérum PDRN Salmon DNA é atualmente um dos produtos com maior Velocity Score no radar de tendências do Seoul Glow.'
  },
  {
    term: 'Glass Skin (Pele de Vidro)',
    acronym: 'GS',
    category: 'Cosmética',
    simpleDefinition: 'Conceito icónico de K-Beauty que descreve uma pele perfeitamente hidratada, uniforme, calma e luminosa, com o aspeto translúcido e brilhante do vidro polido.',
    seoulGlowExample: 'O protocolo de 4 passos na loja pública do Seoul Glow foi desenhado especificamente para ensinar os clientes a alcançar o efeito Glass Skin.'
  },
  {
    term: 'Stripe',
    acronym: 'STRIPE',
    category: 'Tecnologia',
    simpleDefinition: 'A plataforma internacional de pagamentos que processa com segurança os cartões de crédito/débito, Apple Pay e referências dos seus clientes.',
    seoulGlowExample: 'O checkout da loja Seoul Glow liga-se diretamente à infraestrutura da Stripe para receber os fundos com liquidação automática na sua conta bancária.'
  },
  {
    term: 'Data Integrity (Integridade de Dados)',
    acronym: 'DI',
    category: 'Tecnologia',
    simpleDefinition: 'O princípio pelo qual todas as métricas no sistema são identificadas com selos de transparência (REAL, VERIFICADO, DEMO, SIMULADO, UNKNOWN) para evitar decisões com base em dados falsos.',
    seoulGlowExample: 'Os preços da Tradegate exibem o selo REAL nos preços de catálogo e UNKNOWN nos preços de atacado até confirmação documental.'
  }
];

export const FINAL_EXAM_SCENARIO = {
  productName: 'Anua Heartleaf 77% Soothing Toner 250ml',
  category: 'Toner Facial Calmante',
  brand: 'Anua',
  supplier: 'Tradegate B2B Espanha (Armazém Madrid)',
  supplierStatus: 'DOCUMENTS_REQUESTED (Verificação em Curso)',
  evidence: 'Catálogo de Preços B2B Fornecido | CPNP 3491829 Válido UE',
  wholesalePrice: 8.20,
  shippingPerUnit: 0.90,
  packagingPerUnit: 0.60,
  recommendedPVP: 23.90,
  estimatedCAC: 4.80,
  stripeFeePerUnit: 0.65,
  moq: 15,
  trendScore: 92,
  trendVelocity: '+28% este mês',
  cpnpStatus: 'REGISTADO NA UE (Regulamento 1223/2009)'
};

export const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fe-q1',
    scenario: 'Com base nos dados fornecidos do Anua Heartleaf Toner:',
    question: '1. Qual é o Landed Cost (Custo Posto em Armazém) de cada unidade antes de custos de venda?',
    options: [
      { id: 'a', text: '8,20 €', isCorrect: false, explanation: 'Incorreto. Faltam somar os portes de transporte e a caixa de embalagem.' },
      { id: 'b', text: '9,70 € (8,20 € produto + 0,90 € portes + 0,60 € embalagem)', isCorrect: true, explanation: 'Correto! O Landed Cost é exatamente 9,70 €.' },
      { id: 'c', text: '14,50 €', isCorrect: false, explanation: 'Incorreto. Esse valor incluiria publicidade, que é um custo de venda e não de chegada ao armazém.' }
    ]
  },
  {
    id: 'fe-q2',
    scenario: 'Se vender o produto por 23,90 €, com Landed Cost de 9,70 €, taxa Stripe de 0,65 € e anúncio de 4,80 €:',
    question: '2. Qual é a Margem de Contribuição (Lucro Líquido por Unidade)?',
    options: [
      { id: 'a', text: '8,75 € por frasco (36,6% de margem líquida)', isCorrect: true, explanation: 'Correto! 23,90 € - 9,70 € - 0,65 € - 4,80 € = 8,75 € de lucro líquido limpo.' },
      { id: 'b', text: '15,70 € por frasco', isCorrect: false, explanation: 'Incorreto. Esse seria o lucro bruto sem descontar anúncios e Stripe.' },
      { id: 'c', text: '3,20 € por frasco', isCorrect: false, explanation: 'Incorreto. Verifique as subtrações.' }
    ]
  },
  {
    id: 'fe-q3',
    scenario: 'O fornecedor tem um MOQ de 15 unidades a 8,20 € cada:',
    question: '3. Qual é o investimento de capital necessário para o primeiro lote de teste?',
    options: [
      { id: 'a', text: '1.500,00 €', isCorrect: false, explanation: 'Incorreto. O MOQ é de apenas 15 unidades, não de centenas.' },
      { id: 'b', text: '123,00 € (15 unidades x 8,20 €)', isCorrect: true, explanation: 'Correto! O capital necessário é extremamente acessível (123 €), respeitando a regra do Micro-Stock.' },
      { id: 'c', text: '500,00 €', isCorrect: false, explanation: 'Incorreto. Com 123 € adquire o lote mínimo completo.' }
    ]
  },
  {
    id: 'fe-q4',
    scenario: 'O fornecedor está em Madrid (Espanha) e o produto tem CPNP ativo na UE:',
    question: '4. É necessário pagar taxas de alfândega ou aguardar 4 semanas por navio da Ásia?',
    options: [
      { id: 'a', text: 'Sim, todos os cosméticos passam pela alfândega.', isCorrect: false, explanation: 'Incorreto. Dentro do espaço comunitário da UE não há alfândega nem taxas de importação adicionais.' },
      { id: 'b', text: 'Não. A expedição é intracomunitária na UE, sujeita ao prazo acordado por escrito com o fornecedor.', isCorrect: true, explanation: 'Exato! As compras intracomunitárias na UE não têm desembaraço aduaneiro adicional, devendo o prazo real ser confirmado com o fornecedor.' }
    ]
  },
  {
    id: 'fe-q5',
    scenario: 'A IA do Seoul Glow sugere comprar 15 unidades deste produto:',
    question: '5. O sistema pode debitar o seu cartão e fazer a encomenda sozinho sem a sua confirmação?',
    options: [
      { id: 'a', text: 'Sim, a IA faz tudo automaticamente.', isCorrect: false, explanation: 'Incorreto! A filosofia do Seoul Glow proíbe compras autónomas da IA.' },
      { id: 'b', text: 'Não. É obrigatório passar pelo Gate de Aprovação Humana, onde o operador clica e autoriza.', isCorrect: true, explanation: 'Correto! O operador é quem detém sempre o controlo final das finanças.' }
    ]
  },
  {
    id: 'fe-q6',
    scenario: 'Avaliação final do cenário:',
    question: '6. Qual deve ser o veredito final do operador para este produto?',
    options: [
      { id: 'a', text: 'TEST (Testar Micro-Lote de 15 Unidades com segurança)', isCorrect: true, explanation: 'Excelente decisão! Alta procura, conformidade legal, margem acima de 35% e baixo investimento (123 €).' },
      { id: 'b', text: 'AVOID (Evitar o produto)', isCorrect: false, explanation: 'Incorreto. O produto preenche todos os requisitos positivos de viabilidade comercial.' },
      { id: 'c', text: 'BUY 500 (Comprar logo 500 unidades)', isCorrect: false, explanation: 'Incorreto. Nunca se compra 500 unidades sem antes validar o primeiro lote de 15 unidades.' }
    ]
  }
];
