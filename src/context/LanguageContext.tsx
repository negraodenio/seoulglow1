import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'pt' | 'en' | 'es';
export type Currency = 'EUR' | 'BRL' | 'USD';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  formatPrice: (amountEur: number | null | undefined) => string;
  t: (key: string) => string;
}

export const translations = {
  pt: {
    // Brand & Taglines
    'brand.name': 'Seoul Glow',
    'brand.tagline': 'Inteligência de Tendências K-Beauty & Formulação OEM',
    'brand.retail_tagline': 'Boutique Cosmética K-Beauty • Cuidado Diário & Luminosidade',

    // Sidebar & Navigation
    'nav.overview': 'Visão Geral & Dashboard',
    'nav.retail': 'Boutique & Loja',
    'nav.trend_scout': 'Rastreador de Tendências',
    'nav.products': 'Produtos & Stock',
    'nav.suppliers': 'Inteligência de Fornecedores',
    'nav.compliance': 'Conformidade & Dossiês UE',
    'nav.ai_agents': 'Frota de Agentes IA',
    'nav.settings': 'Configurações',
    'nav.run_analysis': 'Executar Nova Análise',
    'nav.switch_to_retail': 'Ir para a Loja Virtual',
    'nav.switch_to_admin': 'Voltar ao Dashboard B2B',
    'nav.live_intel': 'Sinais ao Vivo de Seul',
    'nav.system_status': 'Pipeline CPNP Ativo',
    'nav.language': 'Idioma',

    // Overview View
    'overview.badge': 'MATRIZ DE INTELIGÊNCIA EM TEMPO REAL',
    'overview.title': 'Comando de Tendências K-Beauty',
    'overview.subtitle': 'Sincronização direta com laboratórios de Seul, algoritmos do Olive Young e conformidade com o Regulamento de Cosméticos da UE (EC 1223/2009).',
    'overview.kpi.signals_scanned': 'Sinais Rastreados (24h)',
    'overview.kpi.signals_sub': 'Spikes virais no TikTok & Naver',
    'overview.kpi.avg_margin': 'Margem Bruta Estimada',
    'overview.kpi.margin_sub': 'Média das formulações OEM',
    'overview.kpi.compliance_rate': 'Conformidade CPNP / UE',
    'overview.kpi.compliance_sub': 'Pronto para distribuição europeia',
    'overview.kpi.fleet_accuracy': 'Acurácia dos Agentes IA',
    'overview.kpi.fleet_sub': 'Validação cruzada toxicológica',
    'overview.chart.title': 'Velocidade de Tendências vs. Margem Comercial',
    'overview.chart.subtitle': 'Matriz de dispersão em tempo real avaliando oportunidade de mercado e custo de formulação',
    'overview.recent_signals': 'Sinais Prioritários de Alta Velocidade',
    'overview.view_all_trends': 'Ver Todos os Sinais',
    'overview.confidence': 'Índice de Confiança',
    'overview.regulatory_cleared': 'Liberado CPNP',
    'overview.explore_signal': 'Explorar Ativo',
    'overview.quick_actions': 'Ações Rápidas do Sistema',
    'overview.action.screen_ing': 'Rastrear Ingrediente CPNP',
    'overview.action.rfq': 'Emitir RFQ para Seul',
    'overview.action.routine_test': 'Testar Análise Facial IA',

    // Trend Scout View
    'trend.badge': 'SISTEMA DE PREDIÇÃO DE TENDÊNCIAS EM SEUL',
    'trend.title': 'Rastreador de Tendências & Ativos',
    'trend.subtitle': 'Monitore novos ingredientes, protocolos de Glass Skin e ativos com hiper-crescimento no mercado asiático.',
    'trend.search_placeholder': 'Buscar ativo, formulação ou tendência (ex: PDRN, Espículas, Galactomyces)...',
    'trend.filter.all': 'Todos os Sinais',
    'trend.filter.high_velocity': 'Alta Velocidade',
    'trend.filter.emerging': 'Emergentes',
    'trend.filter.viral': 'Virais',
    'trend.filter.ingredients': 'Biotecnologia',
    'trend.active_signals_count': 'Sinais Ativos',
    'trend.select_prompt': 'Selecione um sinal à esquerda para examinar o relatório detalhado de inteligência.',
    'trend.confidence_score': 'Confiança de Mercado',
    'trend.search_momentum': 'Momento de Busca',
    'trend.engagement_views': 'Visualizações Globais',
    'trend.source_verified': 'Fonte Verificada',
    'trend.market_catalyst': 'Catalisador de Crescimento & Mecanismo',
    'trend.strategic_recs': 'Recomendações de Formulação & Posicionamento',
    'trend.compliance_breakdown': 'Status Regulatório CPNP & CosIng (UE)',
    'trend.commercial_viability': 'Viabilidade Comercial & Margens OEM',
    'trend.gross_margin': 'Margem Bruta Projetada',
    'trend.market_saturation': 'Saturação de Mercado no Ocidente',
    'trend.analyze_btn': 'Analisar com IA',
    'trend.start_sourcing_btn': 'Iniciar Cotação OEM (RFQ)',

    // Product Management
    'products.badge': 'CATÁLOGO & GESTÃO DE ESTOQUE',
    'products.title': 'Gerenciador de Formulações & Produtos',
    'products.subtitle': 'Acompanhe rentabilidade, níveis de estoque, certificações toxicológicas e status de registro europeu.',
    'products.filter.all': 'Todos os Produtos',
    'products.filter.cpnp_ready': 'CPNP Pronto',
    'products.filter.pif_missing': 'PIF Pendente',
    'products.filter.under_review': 'Em Análise',
    'products.table.product': 'Produto & Ativo Principal',
    'products.table.category': 'Categoria',
    'products.table.price': 'Preço Venda',
    'products.table.stock': 'Estoque',
    'products.table.margin': 'Margem',
    'products.table.trend_score': 'Score Tendência',
    'products.table.compliance': 'Status CPNP',
    'products.table.actions': 'Ações',
    'products.btn.add_product': 'Cadastrar Nova Formulação',
    'products.btn.view_dossier': 'Ver Dossiê',
    'products.btn.margin_analysis': 'Auditoria de Custos',

    // Supplier Intel
    'suppliers.badge': 'MATRIZ DE FABRICANTES OEM/ODM CERTIFICADOS',
    'suppliers.title': 'Inteligência de Fornecedores',
    'suppliers.subtitle': 'Pipelines diretos com os maiores laboratórios e centros de P&D de Seul.',
    'suppliers.btn.audit': 'Auditar Fornecedor',
    'suppliers.readiness': 'Prontidão',
    'suppliers.lead_time': 'Prazo de Exportação',
    'suppliers.moq': 'Pedido Mínimo (MOQ)',
    'suppliers.capabilities': 'Especialidades Laboratoriais:',
    'suppliers.certifications': 'Certificações:',
    'suppliers.btn.request_rfq': 'Solicitar Cotação / Lote Piloto',
    'suppliers.rfq_modal.title': 'Solicitação de Cotação (RFQ)',
    'suppliers.rfq_modal.subtitle': 'Canal direto com a matriz em Seul',
    'suppliers.rfq_modal.category_label': 'Categoria de Produto / Tipo de Formulação',
    'suppliers.rfq_modal.volume_label': 'Volume Alvo (Unidades)',
    'suppliers.rfq_modal.destination_label': 'Região de Entrega & Regulamentação',
    'suppliers.rfq_modal.requirements_label': 'Requisitos Especiais & Testes de Estabilidade',
    'suppliers.rfq_modal.cancel': 'Cancelar',
    'suppliers.rfq_modal.submit': 'Transmitir RFQ para Seul',
    'suppliers.toast.rfq_sent': 'RFQ transmitido com sucesso para a equipe de exportação de Seul!',

    // Compliance & Safety
    'compliance.badge': 'REGULAMENTO EUROPEU DE COSMÉTICOS (CE) Nº 1223/2009',
    'compliance.title': 'Conformidade & Dossiês de Segurança',
    'compliance.subtitle': 'Geração automatizada de PIF, pareceres de avaliadores de segurança e submissões no portal CPNP.',
    'compliance.btn.screen': 'Triar Nova Formulação',
    'compliance.kpi.validated': 'CPNP Validado',
    'compliance.kpi.validated_sub': 'Catálogo liberado para a UE',
    'compliance.kpi.pending': 'Ações Pendentes',
    'compliance.kpi.pending_sub': 'Dossiês aguardando validação',
    'compliance.kpi.sla': 'SLA do Avaliador',
    'compliance.kpi.sla_sub': 'Prazo médio com a Eurofins',
    'compliance.table.title': 'Alertas Regulatórios Ativos & Dossiês',
    'compliance.table.col_product': 'Nome do Produto',
    'compliance.table.col_standard': 'Padrão Regulatório',
    'compliance.table.col_status': 'Status',
    'compliance.table.col_severity': 'Severidade',
    'compliance.table.col_deadline': 'Prazo Limite',
    'compliance.table.col_action': 'Ação',
    'compliance.btn.resolve_sign': 'Resolver & Assinar',
    'compliance.status.approved': '✓ Dossiê Aprovado',
    'compliance.toast.resolved': 'Dossiê PIF assinado e transmitido para o portal CPNP!',

    // AI Agents
    'agents.badge': 'ORQUESTRAÇÃO AUTÔNOMA DE AGENTES IA',
    'agents.title': 'Frota de Agentes de Inteligência',
    'agents.subtitle': 'Coordenação multiagente contínua monitorando sinais de mercado, registros regulatórios e margens.',
    'agents.btn.prompt_fleet': 'Consultar Frota de Agentes',
    'agents.last_sync': 'Último Ciclo',
    'agents.processed': 'Processados',
    'agents.accuracy': 'Acurácia',
    'agents.btn.trigger': 'Disparar Ciclo Imediato',
    'agents.running': 'Executando Ciclo...',

    // Settings
    'settings.title': 'Configurações da Plataforma',
    'settings.subtitle': 'Configure parâmetros de inteligência, idioma, conectividade de API e alertas de conformidade.',
    'settings.section.sync': 'Sincronização de Dados & Idioma',
    'settings.language_label': 'Idioma da Interface',
    'settings.currency_label': 'Moeda de Exibição',
    'settings.sync_interval_label': 'Frequência de Rastreamento de Tendências',
    'settings.section.triggers': 'Gatilhos de Inteligência & Sentinela Regulatório',
    'settings.trigger.velocity': 'Alerta de Ativo de Alta Velocidade (>400% pico 30d)',
    'settings.trigger.velocity_desc': 'Notificar imediatamente quando uma nova formulação explodir no TikTok ou Naver.',
    'settings.trigger.cpnp': 'Sentinela de Vencimento de CPNP & PIF',
    'settings.trigger.cpnp_desc': 'Sinalizar produtos com prazos de segurança inferiores a 30 dias ou alterações no CosIng.',
    'settings.btn.cancel': 'Cancelar',
    'settings.btn.save': 'Salvar Configurações',
    'settings.toast.saved': 'Configurações salvas e aplicadas com sucesso!',

    // Retail Storefront
    'retail.top.search_placeholder': 'Procurar séruns, cremes, protetores solares coreanos...',
    'retail.top.skin_diagnostic': 'Análise Facial com IA',
    'retail.top.course': 'Masterclass & Curso',
    'retail.top.suppliers': 'Fornecedores UE',
    'retail.top.menu': 'Menu',
    'retail.top.cart': 'Cesto',
    'retail.hero.badge': 'CURADORIA COSMÉTICA • SEUL & UNIÃO EUROPEIA',
    'retail.hero.title': 'A Próxima Geração do Glass Skin.',
    'retail.hero.subtitle': 'Cuidados cosméticos coreanos selecionados em Seul. Texturas leves com Centella Asiática, fermentos Galactomyces, Niacinamida e Ceramidas para conforto e luminosidade diária.',
    'retail.hero.btn_diagnostic': 'Fazer Análise Facial com IA',
    'retail.hero.btn_explore': 'Explorar Catálogo',
    'retail.filter.all': 'Todos os Produtos',
    'retail.filter.serums': 'Séruns & Ampolas',
    'retail.filter.creams': 'Cremes de Barreira',
    'retail.filter.masks': 'Máscaras Hidrogel',
    'retail.filter.sunscreen': 'Protetores Solares',
    'retail.filter.cleansers': 'Limpeza Suave',
    'retail.filter.toners': 'Essências & Tónicos',
    'retail.card.reviews': 'avaliações',
    'retail.card.btn_add': 'Adicionar ao Cesto',
    'retail.card.in_stock': 'Em Stock',
    'retail.card.key_actives': 'Ingredientes em destaque:',
    'retail.routine_banner.title': 'Construa a sua Rotina Coreana em 3 Passos',
    'retail.routine_banner.subtitle': 'Envie uma selfie ou responda ao questionário de pele para receber uma sugestão cosmética adaptada ao seu perfil.',
    'retail.routine_banner.btn': 'Iniciar Análise Gratuita',
    'retail.footer.guarantee': 'Cosmética Coreana Autêntica • Conformidade Reg. (CE) n.º 1223/2009',

    // Cart Drawer
    'cart.title': 'O seu Cesto',
    'cart.empty_title': 'O seu cesto está vazio',
    'cart.empty_subtitle': 'Descubra os cuidados K-Beauty e adicione-os à sua rotina diária.',
    'cart.free_shipping_unlocked': 'Parabéns! Desbloqueou Portes Grátis para Portugal e UE ✈️',
    'cart.free_shipping_needed': 'Adicione mais {amount} para usufruir de Portes Grátis!',
    'cart.coupon_placeholder': 'Código promocional (ex: PACK10 ou GLOW15)',
    'cart.coupon_apply': 'Aplicar',
    'cart.coupon_applied': 'Código promocional aplicado',
    'cart.summary.subtotal': 'Subtotal',
    'cart.summary.discount': 'Desconto',
    'cart.summary.shipping': 'Portes Estimados (UE)',
    'cart.summary.shipping_free': 'GRÁTIS',
    'cart.summary.total': 'Total (IVA incluído)',
    'cart.btn.checkout': 'Finalizar Encomenda com Segurança',
    'cart.btn.clear': 'Esvaziar Cesto',
    'cart.guarantee': 'Expedição com seguimento na UE, IVA incluído e 14 dias para livre resolução.',

    // Skin Analysis Modal
    'skin_modal.title': 'Análise Facial de Pele com IA',
    'skin_modal.subtitle': 'Envie uma selfie ou responda ao questionário e receba uma sugestão de rotina K-beauty adaptada a si. Orientação cosmética, não diagnóstico médico.',
    'skin_modal.step': 'Passo {current} de {total}',
    'skin_modal.step1.question': 'Qual é o seu tipo principal de pele?',
    'skin_modal.step1.opt1': 'Seca / Desidratada',
    'skin_modal.step1.opt1_desc': 'Sensação de repuxar frequente e menor luminosidade',
    'skin_modal.step1.opt2': 'Mista',
    'skin_modal.step1.opt2_desc': 'Zona T com mais brilho e maçãs do rosto normais ou secas',
    'skin_modal.step1.opt3': 'Oleosa / Tendência a Imperfeições',
    'skin_modal.step1.opt3_desc': 'Brilho visível e poros aparentes',
    'skin_modal.step1.opt4': 'Normal / Equilibrada',
    'skin_modal.step1.opt4_desc': 'Textura confortável e equilibrada',
    'skin_modal.step2.question': 'Qual é o seu principal objetivo cosmético?',
    'skin_modal.step2.opt1': 'Glass Skin & Luminosidade',
    'skin_modal.step2.opt2': 'Nutrição & Aspeto Firme',
    'skin_modal.step2.opt3': 'Conforto da Barreira & Suavidade',
    'skin_modal.step2.opt4': 'Aspeto Mais Uniforme',
    'skin_modal.step3.question': 'Como reage a sua pele a novos cosméticos?',
    'skin_modal.step3.opt1': 'Tolerante / Resistente',
    'skin_modal.step3.opt2': 'Sensibilidade Moderada',
    'skin_modal.step3.opt3': 'Sensível / Tende a Vermelhidão Aparente',
    'skin_modal.step4.question': 'Qual é o clima predominante onde vive?',
    'skin_modal.step4.opt1': 'Quente e Húmido',
    'skin_modal.step4.opt2': 'Seco / Ar Condicionado Frequente',
    'skin_modal.step4.opt3': 'Temperado / Frio',
    'skin_modal.btn.back': 'Voltar',
    'skin_modal.btn.next': 'Seguinte',
    'skin_modal.btn.synthesize': 'Ver Sugestão de Rotina',
    'skin_modal.analyzing': 'A preparar sugestão cosmética para o seu perfil...',
    'skin_modal.result.title': 'Resumo da sua Análise Cosmética',
    'skin_modal.result.confidence': 'Adequação ao Perfil',
    'skin_modal.result.morning_routine': 'Rotina da Manhã (Hidratação & Proteção Solar)',
    'skin_modal.result.night_routine': 'Rotina da Noite (Limpeza Suave & Conforto)',
    'skin_modal.result.key_actives': 'Ativos sugeridos para o seu perfil',
    'skin_modal.result.btn_add_all': 'Adicionar Pack com -10% ao Cesto',
    'skin_modal.result.toast_added': 'Rotina adicionada ao seu cesto!',

    // Questionnaire keys
    'diagnostic.q1': 'Qual é o seu Tipo Principal de Pele?',
    'diagnostic.q2': 'Objetivos Cosméticos',
    'diagnostic.q3': 'Sensibilidade Aparente da Pele',
    'diagnostic.q4': 'Clima & Exposição Diária',
    'diagnostic.btn_add_all': 'Comprar Rotina Sugerida',

    // Run Analysis Modal
    'analysis_modal.title': 'Inteligência de Formulação & Mercado IA',
    'analysis_modal.subtitle': 'Sintetize pesquisas clínicas coreanas, segurança CPNP da UE e viabilidade comercial.',
    'analysis_modal.input_label': 'Digite o Ingrediente, Tendência ou Conceito de Produto',
    'analysis_modal.input_placeholder': 'ex: PDRN Salmon DNA, VT Reedle Shot, Peptídeos de Exossomos...',
    'analysis_modal.btn_execute': 'Executar Análise',
    'analysis_modal.analyzing': 'Analisando...',
    'analysis_modal.presets': 'Sugestões Rápidas:',
    'analysis_modal.loading_text': 'Cruzando dados dermatológicos de Seul, índice Olive Young e regulamentos CosIng UE...',
    'analysis_modal.metric.confidence': 'Índice de Confiança',
    'analysis_modal.metric.velocity': 'Velocidade Global',
    'analysis_modal.metric.margin': 'Margem Bruta Estimada',
    'analysis_modal.section.synthesis': 'Síntese Executiva',
    'analysis_modal.section.actives': 'Ativos Sinérgicos Recomendados',
    'analysis_modal.section.compliance': 'Prontidão Regulatória CPNP (UE)',
    'analysis_modal.section.roadmap': 'Roteiro Estratégico Comercial',
    'analysis_modal.btn_save': 'Salvar no Portfólio de Tendências',
  },

  en: {
    // Brand & Taglines
    'brand.name': 'Seoul Glow',
    'brand.tagline': 'K-Beauty Trend Intelligence & OEM Formulation Matrix',
    'brand.retail_tagline': 'K-Beauty Cosmetic Boutique • Daily Care & Radiance',

    // Sidebar & Navigation
    'nav.overview': 'Overview & Dashboard',
    'nav.retail': 'Storefront & Boutique',
    'nav.trend_scout': 'Trend Scout',
    'nav.products': 'Products & Inventory',
    'nav.suppliers': 'Supplier Intel',
    'nav.compliance': 'Compliance & PIF (EU)',
    'nav.ai_agents': 'AI Agent Fleet',
    'nav.settings': 'Settings',
    'nav.run_analysis': 'Run New Analysis',
    'nav.switch_to_retail': 'Switch to Storefront',
    'nav.switch_to_admin': 'Return to B2B Dashboard',
    'nav.live_intel': 'Live Seoul Signals',
    'nav.system_status': 'CPNP Pipeline Active',
    'nav.language': 'Language',

    // Overview View
    'overview.badge': 'REAL-TIME INTELLIGENCE MATRIX',
    'overview.title': 'K-Beauty Intelligence Command',
    'overview.subtitle': 'Direct synchronization with Seoul R&D centers, Olive Young retail velocity indices, and EU Cosmetics Regulation (EC 1223/2009).',
    'overview.kpi.signals_scanned': 'Signals Scanned (24h)',
    'overview.kpi.signals_sub': 'Viral spikes on TikTok & Naver',
    'overview.kpi.avg_margin': 'Avg. Projected Margin',
    'overview.kpi.margin_sub': 'Across OEM formulations',
    'overview.kpi.compliance_rate': 'CPNP / EU Cleared',
    'overview.kpi.compliance_sub': 'Market ready dossier status',
    'overview.kpi.fleet_accuracy': 'AI Fleet Accuracy',
    'overview.kpi.fleet_sub': 'Toxicological cross-validation',
    'overview.chart.title': 'Trend Velocity vs. Commercial Margin',
    'overview.chart.subtitle': 'Real-time scatter analysis evaluating market momentum against formulation cost',
    'overview.recent_signals': 'High-Velocity Priority Signals',
    'overview.view_all_trends': 'View All Signals',
    'overview.confidence': 'Confidence Score',
    'overview.regulatory_cleared': 'CPNP Cleared',
    'overview.explore_signal': 'Explore Active',
    'overview.quick_actions': 'Quick Actions',
    'overview.action.screen_ing': 'Screen CPNP Ingredient',
    'overview.action.rfq': 'Issue Seoul RFQ',
    'overview.action.routine_test': 'Run Diagnostic Test',

    // Trend Scout View
    'trend.badge': 'SEOUL TREND PREDICTION SENTINEL',
    'trend.title': 'Trend Scout & Actives Explorer',
    'trend.subtitle': 'Identify hyper-growth ingredients, viral skin protocols, and clinical bio-actives before Western market saturation.',
    'trend.search_placeholder': 'Search active ingredient, formulation, or trend signal (e.g., PDRN, Spicules, Galactomyces)...',
    'trend.filter.all': 'All Signals',
    'trend.filter.high_velocity': 'High Velocity',
    'trend.filter.emerging': 'Emerging',
    'trend.filter.viral': 'Viral',
    'trend.filter.ingredients': 'Biotech Actives',
    'trend.active_signals_count': 'Active Signals',
    'trend.select_prompt': 'Select a trend signal on the left to examine the complete intelligence report.',
    'trend.confidence_score': 'Market Confidence Score',
    'trend.search_momentum': 'Search Momentum',
    'trend.engagement_views': 'Engagement Views',
    'trend.source_verified': 'Source Verified',
    'trend.market_catalyst': 'Market Catalyst & Mechanism',
    'trend.strategic_recs': 'Formulation & Strategic Recommendations',
    'trend.compliance_breakdown': 'EU Compliance & CPNP Breakdown',
    'trend.commercial_viability': 'Commercial Viability & OEM Margins',
    'trend.gross_margin': 'Projected Gross Margin',
    'trend.market_saturation': 'Western Market Saturation',
    'trend.analyze_btn': 'Analyze with AI',
    'trend.start_sourcing_btn': 'Start OEM Sourcing (RFQ)',

    // Product Management
    'products.badge': 'CATALOG & INVENTORY MANAGEMENT',
    'products.title': 'Formulation & Product Manager',
    'products.subtitle': 'Monitor profitability, stock levels, safety assessor dossiers, and European CPNP registration status.',
    'products.filter.all': 'All Products',
    'products.filter.cpnp_ready': 'CPNP Ready',
    'products.filter.pif_missing': 'PIF Missing',
    'products.filter.under_review': 'Under Review',
    'products.table.product': 'Product & Key Active',
    'products.table.category': 'Category',
    'products.table.price': 'Retail Price',
    'products.table.stock': 'Stock',
    'products.table.margin': 'Margin',
    'products.table.trend_score': 'Trend Score',
    'products.table.compliance': 'CPNP Status',
    'products.table.actions': 'Actions',
    'products.btn.add_product': 'Register New Formulation',
    'products.btn.view_dossier': 'View Dossier',
    'products.btn.margin_analysis': 'Cost Audit',

    // Supplier Intel
    'suppliers.badge': 'VERIFIED KOREAN OEM/ODM MATRIX',
    'suppliers.title': 'Supplier Intelligence',
    'suppliers.subtitle': 'Direct sourcing pipelines with certified Seoul laboratory formulation centers.',
    'suppliers.btn.audit': 'Run Supplier Audit',
    'suppliers.readiness': 'Readiness',
    'suppliers.lead_time': 'Export Lead Time',
    'suppliers.moq': 'Min. Order Qty',
    'suppliers.capabilities': 'Specialized Capabilities:',
    'suppliers.certifications': 'Certifications:',
    'suppliers.btn.request_rfq': 'Request RFQ / Sample Batch',
    'suppliers.rfq_modal.title': 'Request Quotation (RFQ)',
    'suppliers.rfq_modal.subtitle': 'Direct pipeline to Seoul HQ',
    'suppliers.rfq_modal.category_label': 'Product Category / Formulation Type',
    'suppliers.rfq_modal.volume_label': 'Target Volume (Units)',
    'suppliers.rfq_modal.destination_label': 'Target Delivery Region & Regulation',
    'suppliers.rfq_modal.requirements_label': 'Special Requirements / Stability Testing',
    'suppliers.rfq_modal.cancel': 'Cancel',
    'suppliers.rfq_modal.submit': 'Transmit RFQ to Seoul HQ',
    'suppliers.toast.rfq_sent': 'RFQ transmitted successfully to Seoul export team!',

    // Compliance & Safety
    'compliance.badge': 'EU COSMETICS REGULATION (EC) NO 1223/2009',
    'compliance.title': 'Compliance & Safety Dossiers',
    'compliance.subtitle': 'Automated PIF generation, safety assessor sign-offs, and CPNP regulatory submissions.',
    'compliance.btn.screen': 'Screen New Formulation',
    'compliance.kpi.validated': 'CPNP Validated',
    'compliance.kpi.validated_sub': 'Catalog EU Market Cleared',
    'compliance.kpi.pending': 'Action Pending',
    'compliance.kpi.pending_sub': 'Dossiers needing safety sign-off',
    'compliance.kpi.sla': 'Assessor SLA',
    'compliance.kpi.sla_sub': 'Average turnaround with Eurofins',
    'compliance.table.title': 'Active Compliance Alerts & Dossiers',
    'compliance.table.col_product': 'Product Name',
    'compliance.table.col_standard': 'Regulation Standard',
    'compliance.table.col_status': 'Status',
    'compliance.table.col_severity': 'Severity',
    'compliance.table.col_deadline': 'Deadline',
    'compliance.table.col_action': 'Action',
    'compliance.btn.resolve_sign': 'Resolve & Sign',
    'compliance.status.approved': '✓ Dossier Approved',
    'compliance.toast.resolved': 'PIF dossier signed and submitted to CPNP portal!',

    // AI Agents
    'agents.badge': 'AUTONOMOUS AI ORCHESTRATION PIPELINE',
    'agents.title': 'AI Agent Fleet Status',
    'agents.subtitle': 'Live multi-agent coordination monitoring K-Beauty market signals, regulatory registries, and margins.',
    'agents.btn.prompt_fleet': 'Prompt Intelligence Fleet',
    'agents.last_sync': 'Last Sync',
    'agents.processed': 'Processed',
    'agents.accuracy': 'Accuracy',
    'agents.btn.trigger': 'Trigger Immediate Cycle',
    'agents.running': 'Running Cycle...',

    // Settings
    'settings.title': 'Platform Settings',
    'settings.subtitle': 'Configure intelligence thresholds, language, API connectivity, and EU compliance notification triggers.',
    'settings.section.sync': 'Data Synchronization & Language',
    'settings.language_label': 'Interface Language',
    'settings.currency_label': 'Display Currency',
    'settings.sync_interval_label': 'Trend Crawl Frequency',
    'settings.section.triggers': 'Intelligence Triggers & Regulatory Sentinel',
    'settings.trigger.velocity': 'High-Velocity Active Alert (>400% 30d spike)',
    'settings.trigger.velocity_desc': 'Notify immediately when a new K-Beauty formulation surges on TikTok/Naver.',
    'settings.trigger.cpnp': 'EU CPNP & PIF Expiry Sentinel',
    'settings.trigger.cpnp_desc': 'Flag products with upcoming 30-day safety assessor deadlines or CosIng changes.',
    'settings.btn.cancel': 'Cancel',
    'settings.btn.save': 'Save Configuration',
    'settings.toast.saved': 'Settings successfully persisted!',

    // Retail Storefront
    'retail.top.search_placeholder': 'Search Korean serums, barrier creams, sunscreens...',
    'retail.top.skin_diagnostic': 'AI Skin Analysis',
    'retail.top.course': 'Masterclass & Course',
    'retail.top.suppliers': 'EU Suppliers',
    'retail.top.menu': 'Menu',
    'retail.top.cart': 'Basket',
    'retail.hero.badge': 'COSMETIC K-BEAUTY CURATION • SEOUL & EU',
    'retail.hero.title': 'The Next Generation of Glass Skin.',
    'retail.hero.subtitle': 'Authentic Korean skincare curated in Seoul. Lightweight textures with Centella Asiatica, Galactomyces ferments, Niacinamide, and Ceramides for daily comfort and radiance.',
    'retail.hero.btn_diagnostic': 'Start AI Skin Analysis',
    'retail.hero.btn_explore': 'Explore Catalog',
    'retail.filter.all': 'All Products',
    'retail.filter.serums': 'Serums & Ampoules',
    'retail.filter.creams': 'Barrier Creams',
    'retail.filter.masks': 'Hydrogel Masks',
    'retail.filter.sunscreen': 'Sunscreens',
    'retail.filter.cleansers': 'Gentle Cleansers',
    'retail.filter.toners': 'Essences & Toners',
    'retail.card.reviews': 'reviews',
    'retail.card.btn_add': 'Add to Basket',
    'retail.card.in_stock': 'In Stock',
    'retail.card.key_actives': 'Featured ingredients:',
    'retail.routine_banner.title': 'Build Your 3-Step Korean Routine',
    'retail.routine_banner.subtitle': 'Upload a selfie or complete our skin questionnaire to receive a tailored K-beauty cosmetic routine suggestion.',
    'retail.routine_banner.btn': 'Start Free Analysis',
    'retail.footer.guarantee': 'Authentic Korean Cosmetics • EU Regulation (EC) No 1223/2009 Compliant',

    // Cart Drawer
    'cart.title': 'Your Basket',
    'cart.empty_title': 'Your basket is empty',
    'cart.empty_subtitle': 'Discover K-Beauty daily care essentials and add them to your routine.',
    'cart.free_shipping_unlocked': 'Congratulations! You unlocked Free EU Delivery ✈️',
    'cart.free_shipping_needed': 'Add {amount} more for Free Delivery!',
    'cart.coupon_placeholder': 'Promo code (e.g., PACK10 or GLOW15)',
    'cart.coupon_apply': 'Apply',
    'cart.coupon_applied': 'Promo code applied',
    'cart.summary.subtotal': 'Subtotal',
    'cart.summary.discount': 'Discount',
    'cart.summary.shipping': 'Estimated Delivery (EU)',
    'cart.summary.shipping_free': 'FREE',
    'cart.summary.total': 'Order Total (VAT incl.)',
    'cart.btn.checkout': 'Proceed to Secure Checkout',
    'cart.btn.clear': 'Clear Basket',
    'cart.guarantee': 'Tracked EU dispatch, VAT included, and 14-day EU withdrawal right.',

    // Skin Analysis Modal
    'skin_modal.title': 'AI Facial Skin Analysis',
    'skin_modal.subtitle': 'Upload a selfie or answer the questionnaire for a tailored K-beauty routine suggestion. Cosmetic guidance, not medical diagnosis.',
    'skin_modal.step': 'Step {current} of {total}',
    'skin_modal.step1.question': 'What is your primary skin type?',
    'skin_modal.step1.opt1': 'Dry / Dehydrated',
    'skin_modal.step1.opt1_desc': 'Frequent tightness and dull appearance',
    'skin_modal.step1.opt2': 'Combination',
    'skin_modal.step1.opt2_desc': 'Shiny T-zone with normal or dry cheeks',
    'skin_modal.step1.opt3': 'Oily / Blemish-Prone',
    'skin_modal.step1.opt3_desc': 'Visible shine and apparent pores',
    'skin_modal.step1.opt4': 'Normal / Balanced',
    'skin_modal.step1.opt4_desc': 'Balanced comfort and smooth feel',
    'skin_modal.step2.question': 'What is your primary cosmetic goal?',
    'skin_modal.step2.opt1': 'Glass Skin & Luminous Radiance',
    'skin_modal.step2.opt2': 'Nourishment & Smooth Appearance',
    'skin_modal.step2.opt3': 'Barrier Comfort & Soothing Feel',
    'skin_modal.step2.opt4': 'More Even-Looking Tone',
    'skin_modal.step3.question': 'How does your skin react to new cosmetics?',
    'skin_modal.step3.opt1': 'Resilient / Tolerant',
    'skin_modal.step3.opt2': 'Moderate Sensitivity',
    'skin_modal.step3.opt3': 'Sensitive / Prone to Visible Redness',
    'skin_modal.step4.question': 'What climate do you live in?',
    'skin_modal.step4.opt1': 'Warm & Humid',
    'skin_modal.step4.opt2': 'Dry / Frequent Air-Conditioning',
    'skin_modal.step4.opt3': 'Temperate / Cool',
    'skin_modal.btn.back': 'Back',
    'skin_modal.btn.next': 'Next',
    'skin_modal.btn.synthesize': 'View Routine Suggestion',
    'skin_modal.analyzing': 'Preparing cosmetic routine suggestion for your profile...',
    'skin_modal.result.title': 'Your Cosmetic Analysis Summary',
    'skin_modal.result.confidence': 'Profile Match',
    'skin_modal.result.morning_routine': 'Morning Routine (Hydration & Sun Care)',
    'skin_modal.result.night_routine': 'Evening Routine (Gentle Cleanse & Comfort)',
    'skin_modal.result.key_actives': 'Suggested ingredients for your profile',
    'skin_modal.result.btn_add_all': 'Add Routine Bundle (-10%) to Basket',
    'skin_modal.result.toast_added': 'Routine added to your basket!',

    // Diagnostic question keys
    'diagnostic.q1': 'Primary Skin Type',
    'diagnostic.q2': 'Skin Goals & Focus Areas',
    'diagnostic.q3': 'Dermal Sensitivity Level',
    'diagnostic.q4': 'Climate & Daily Exposure',
    'diagnostic.btn_add_all': 'Shop Complete Routine',

    // Run Analysis Modal
    'analysis_modal.title': 'AI Formulation & Market Intelligence',
    'analysis_modal.subtitle': 'Synthesize Korean clinical active research, EU regulatory CPNP safety, and commercial feasibility.',
    'analysis_modal.input_label': 'Enter Ingredient, Trend, or Product Concept',
    'analysis_modal.input_placeholder': 'e.g., PDRN Salmon DNA, VT Reedle Shot, Exosome Peptides...',
    'analysis_modal.btn_execute': 'Execute Analysis',
    'analysis_modal.analyzing': 'Analyzing...',
    'analysis_modal.presets': 'Quick Presets:',
    'analysis_modal.loading_text': 'Cross-referencing Seoul dermatology databases, Olive Young retail index, and EU CosIng regulations...',
    'analysis_modal.metric.confidence': 'Confidence Score',
    'analysis_modal.metric.velocity': 'Global Velocity',
    'analysis_modal.metric.margin': 'Estimated Gross Margin',
    'analysis_modal.section.synthesis': 'Executive Synthesis',
    'analysis_modal.section.actives': 'Recommended Synergistic Actives',
    'analysis_modal.section.compliance': 'EU Regulatory CPNP Readiness',
    'analysis_modal.section.roadmap': 'Commercial Roadmap',
    'analysis_modal.btn_save': 'Save to Trend Portfolio',
  },

  es: {
    // Brand & Taglines
    'brand.name': 'Seoul Glow',
    'brand.tagline': 'Inteligencia de Tendencias K-Beauty y Formulación OEM',
    'brand.retail_tagline': 'Boutique Cosmética K-Beauty • Cuidado Diario y Luminosidad',

    // Sidebar & Navigation
    'nav.overview': 'Visión General y Dashboard',
    'nav.retail': 'Boutique y Tienda',
    'nav.trend_scout': 'Rastreador de Tendencias',
    'nav.products': 'Productos e Inventario',
    'nav.suppliers': 'Inteligencia de Proveedores',
    'nav.compliance': 'Conformidad y PIF (UE)',
    'nav.ai_agents': 'Flota de Agentes IA',
    'nav.settings': 'Configuración',
    'nav.run_analysis': 'Ejecutar Nuevo Análisis',
    'nav.switch_to_retail': 'Ir a la Tienda Virtual',
    'nav.switch_to_admin': 'Volver al Dashboard B2B',
    'nav.live_intel': 'Señales en Vivo de Seúl',
    'nav.system_status': 'Pipeline CPNP Activo',
    'nav.language': 'Idioma',

    // Overview View
    'overview.badge': 'MATRIZ DE INTELIGENCIA EN TIEMPO REAL',
    'overview.title': 'Comando de Tendencias K-Beauty',
    'overview.subtitle': 'Sincronización directa con laboratorios de Seúl, algoritmos de Olive Young y conformidad con el Reglamento de Cosméticos de la UE (CE 1223/2009).',
    'overview.kpi.signals_scanned': 'Señales Rastreadas (24h)',
    'overview.kpi.signals_sub': 'Picos virales en TikTok y Naver',
    'overview.kpi.avg_margin': 'Margen Bruto Estimado',
    'overview.kpi.margin_sub': 'Promedio de formulaciones OEM',
    'overview.kpi.compliance_rate': 'Conformidad CPNP / UE',
    'overview.kpi.compliance_sub': 'Listo para distribución europea',
    'overview.kpi.fleet_accuracy': 'Precisión de Agentes IA',
    'overview.kpi.fleet_sub': 'Validación toxicológica cruzada',
    'overview.chart.title': 'Velocidad de Tendencias vs. Margen Comercial',
    'overview.chart.subtitle': 'Matriz de dispersión en tiempo real evaluando oportunidad de mercado y coste de formulación',
    'overview.recent_signals': 'Señales Prioritarias de Alta Velocidad',
    'overview.view_all_trends': 'Ver Todas las Señales',
    'overview.confidence': 'Índice de Confianza',
    'overview.regulatory_cleared': 'Aprobado CPNP',
    'overview.explore_signal': 'Explorar Activo',
    'overview.quick_actions': 'Acciones Rápidas del Sistema',
    'overview.action.screen_ing': 'Rastrear Ingrediente CPNP',
    'overview.action.rfq': 'Emitir RFQ para Seúl',
    'overview.action.routine_test': 'Ejecutar Diagnóstico IA',

    // Trend Scout View
    'trend.badge': 'SISTEMA DE PREDICCIÓN DE TENDENCIAS EN SEÚL',
    'trend.title': 'Rastreador de Tendencias y Activos',
    'trend.subtitle': 'Monitoriza nuevos ingredientes, protocolos de Glass Skin y activos con hiper-crecimiento en el mercado asiático.',
    'trend.search_placeholder': 'Buscar activo, formulación o tendencia (ej: PDRN, Espículas, Galactomyces)...',
    'trend.filter.all': 'Todas las Señales',
    'trend.filter.high_velocity': 'Alta Velocidad',
    'trend.filter.emerging': 'Emergentes',
    'trend.filter.viral': 'Virales',
    'trend.filter.ingredients': 'Biotecnología',
    'trend.active_signals_count': 'Señales Activas',
    'trend.select_prompt': 'Selecciona una señal a la izquierda para examinar el informe detallado de inteligencia.',
    'trend.confidence_score': 'Confianza de Mercado',
    'trend.search_momentum': 'Momento de Búsqueda',
    'trend.engagement_views': 'Visualizaciones Globales',
    'trend.source_verified': 'Fuente Verificada',
    'trend.market_catalyst': 'Catalizador de Crecimiento y Mecanismo',
    'trend.strategic_recs': 'Recomendaciones de Formulación y Posicionamiento',
    'trend.compliance_breakdown': 'Estado Regulatorio CPNP y CosIng (UE)',
    'trend.commercial_viability': 'Viabilidad Comercial y Márgenes OEM',
    'trend.gross_margin': 'Margen Bruto Proyectado',
    'trend.market_saturation': 'Saturación de Mercado en Occidente',
    'trend.analyze_btn': 'Analizar con IA',
    'trend.start_sourcing_btn': 'Iniciar Cotización OEM (RFQ)',

    // Product Management
    'products.badge': 'CATÁLOGO Y GESTIÓN DE STOCK',
    'products.title': 'Gestor de Formulaciones y Productos',
    'products.subtitle': 'Controla rentabilidad, niveles de stock, certificaciones toxicológicas y estado de registro europeo.',
    'products.filter.all': 'Todos los Productos',
    'products.filter.cpnp_ready': 'CPNP Listo',
    'products.filter.pif_missing': 'PIF Pendiente',
    'products.filter.under_review': 'En Revisión',
    'products.table.product': 'Producto y Activo Principal',
    'products.table.category': 'Categoría',
    'products.table.price': 'Precio Venta',
    'products.table.stock': 'Stock',
    'products.table.margin': 'Margen',
    'products.table.trend_score': 'Score Tendencia',
    'products.table.compliance': 'Estado CPNP',
    'products.table.actions': 'Acciones',
    'products.btn.add_product': 'Registrar Nueva Formulación',
    'products.btn.view_dossier': 'Ver Dossier',
    'products.btn.margin_analysis': 'Auditoría de Costes',

    // Supplier Intel
    'suppliers.badge': 'MATRIZ DE FABRICANTES OEM/ODM CERTIFICADOS',
    'suppliers.title': 'Inteligencia de Proveedores',
    'suppliers.subtitle': 'Conexión directa con laboratorios de Seúl y distribuidores con almacén en la UE.',
    'suppliers.btn.audit': 'Auditar Proveedor',
    'suppliers.readiness': 'Preparación',
    'suppliers.lead_time': 'Plazo de Entrega',
    'suppliers.moq': 'Pedido Mínimo (MOQ)',
    'suppliers.capabilities': 'Especialidades:',
    'suppliers.certifications': 'Certificaciones:',
    'suppliers.btn.request_rfq': 'Solicitar Cotización (RFQ)',
    'suppliers.rfq_modal.title': 'Solicitud de Cotización (RFQ)',
    'suppliers.rfq_modal.subtitle': 'Canal directo con exportadores oficiales',
    'suppliers.rfq_modal.category_label': 'Categoría de Producto',
    'suppliers.rfq_modal.volume_label': 'Volumen Objetivo (Unidades)',
    'suppliers.rfq_modal.destination_label': 'Región de Entrega y Regulación',
    'suppliers.rfq_modal.requirements_label': 'Requisitos Especiales y Estabilidad',
    'suppliers.rfq_modal.cancel': 'Cancelar',
    'suppliers.rfq_modal.submit': 'Enviar RFQ',
    'suppliers.toast.rfq_sent': '¡RFQ enviado con éxito a exportadores autorizados!',

    // Compliance & Safety
    'compliance.badge': 'REGLAMENTO EUROPEO DE COSMÉTICOS (CE) Nº 1223/2009',
    'compliance.title': 'Conformidad y Dossiers de Seguridad',
    'compliance.subtitle': 'Generación automatizada de PIF, informes toxicológicos y registros en portal CPNP.',
    'compliance.btn.screen': 'Comprobar Nueva Formulación',
    'compliance.kpi.validated': 'CPNP Validado',
    'compliance.kpi.validated_sub': 'Catálogo habilitado para la UE',
    'compliance.kpi.pending': 'Acciones Pendientes',
    'compliance.kpi.pending_sub': 'Dossiers en validación',
    'compliance.kpi.sla': 'SLA del Evaluador',
    'compliance.kpi.sla_sub': 'Plazo medio de evaluación',
    'compliance.table.title': 'Alertas Regulatorias Activas y Dossiers',
    'compliance.table.col_product': 'Nombre del Producto',
    'compliance.table.col_standard': 'Estándar Regulatorio',
    'compliance.table.col_status': 'Estado',
    'compliance.table.col_severity': 'Severidad',
    'compliance.table.col_deadline': 'Fecha Límite',
    'compliance.table.col_action': 'Acción',
    'compliance.btn.resolve_sign': 'Resolver y Firmar',
    'compliance.status.approved': '✓ Dossier Aprobado',
    'compliance.toast.resolved': '¡Dossier PIF firmado y remitido al portal CPNP!',

    // AI Agents
    'agents.badge': 'ORQUESTACIÓN AUTÓNOMA DE AGENTES IA',
    'agents.title': 'Flota de Agentes de Inteligencia',
    'agents.subtitle': 'Coordinación multiagente continua monitorizando señales de mercado, registros regulatorios y márgenes.',
    'agents.btn.prompt_fleet': 'Consultar Flota de Agentes',
    'agents.last_sync': 'Último Ciclo',
    'agents.processed': 'Procesados',
    'agents.accuracy': 'Precisión',
    'agents.btn.trigger': 'Disparar Ciclo Inmediato',
    'agents.running': 'Ejecutando Ciclo...',

    // Settings
    'settings.title': 'Configuración de la Plataforma',
    'settings.subtitle': 'Configura parámetros de inteligencia, idioma, moneda y alertas de conformidad.',
    'settings.section.sync': 'Sincronización de Datos e Idioma',
    'settings.language_label': 'Idioma de la Interfaz',
    'settings.currency_label': 'Moneda de Visualización',
    'settings.sync_interval_label': 'Frecuencia de Rastreo de Tendencias',
    'settings.section.triggers': 'Disparadores de Inteligencia y Centinela Regulatorio',
    'settings.trigger.velocity': 'Alerta de Activo de Alta Velocidad (>400% pico 30d)',
    'settings.trigger.velocity_desc': 'Notificar inmediatamente cuando una formulación se vuelva viral en TikTok o Naver.',
    'settings.trigger.cpnp': 'Centinela de Caducidad de CPNP y PIF',
    'settings.trigger.cpnp_desc': 'Avisar productos con plazos de seguridad inferiores a 30 días o cambios en CosIng.',
    'settings.btn.cancel': 'Cancelar',
    'settings.btn.save': 'Guardar Configuración',
    'settings.toast.saved': '¡Configuraciones guardadas y aplicadas con éxito!',

    // Retail Storefront
    'retail.top.search_placeholder': 'Buscar sérums, cremas barrera, protectores solares coreanos...',
    'retail.top.skin_diagnostic': 'Análisis Facial con IA',
    'retail.top.course': 'Masterclass y Curso',
    'retail.top.suppliers': 'Proveedores UE',
    'retail.top.menu': 'Menú',
    'retail.top.cart': 'Cesta',
    'retail.hero.badge': 'CURADURÍA COSMÉTICA • SEÚL Y UNIÓN EUROPEA',
    'retail.hero.title': 'La Próxima Generación del Glass Skin.',
    'retail.hero.subtitle': 'Cosmética coreana seleccionada en Seúl. Texturas ligeras con Centella Asiática, fermentos Galactomyces, Niacinamida y Ceramidas para confort y luminosidad diaria.',
    'retail.hero.btn_diagnostic': 'Hacer Análisis con IA',
    'retail.hero.btn_explore': 'Explorar Catálogo',
    'retail.filter.all': 'Todos los Productos',
    'retail.filter.serums': 'Sérums y Ampollas',
    'retail.filter.creams': 'Cremas Barrera',
    'retail.filter.masks': 'Mascarillas Hidrogel',
    'retail.filter.sunscreen': 'Protectores Solares',
    'retail.filter.cleansers': 'Limpiadores Suaves',
    'retail.filter.toners': 'Esencias y Tónicos',
    'retail.card.reviews': 'opiniones',
    'retail.card.btn_add': 'Añadir a la Cesta',
    'retail.card.in_stock': 'En Stock',
    'retail.card.key_actives': 'Ingredientes destacados:',
    'retail.routine_banner.title': 'Construye tu Rutina Coreana en 3 Pasos',
    'retail.routine_banner.subtitle': 'Sube una selfie o responde al cuestionario de piel para recibir una sugerencia cosmética adaptada a tu perfil.',
    'retail.routine_banner.btn': 'Iniciar Análisis Gratuito',
    'retail.footer.guarantee': 'Cosmética Coreana Auténtica • Cumplimiento Reg. (CE) n.º 1223/2009',

    // Cart Drawer
    'cart.title': 'Tu Cesta',
    'cart.empty_title': 'Tu cesta está vacía',
    'cart.empty_subtitle': 'Descubre el cuidado K-Beauty y añádelo a tu rutina diaria.',
    'cart.free_shipping_unlocked': '¡Felicidades! Tienes Envío Gratis en la UE ✈️',
    'cart.free_shipping_needed': '¡Añade {amount} más para conseguir Envío Gratis!',
    'cart.coupon_placeholder': 'Código promocional (ej: PACK10 o GLOW15)',
    'cart.coupon_apply': 'Aplicar',
    'cart.coupon_applied': 'Código promocional aplicado',
    'cart.summary.subtotal': 'Subtotal',
    'cart.summary.discount': 'Descuento',
    'cart.summary.shipping': 'Envío Estimado (UE)',
    'cart.summary.shipping_free': 'GRATIS',
    'cart.summary.total': 'Total (IVA incluido)',
    'cart.btn.checkout': 'Finalizar Pedido con Seguridad',
    'cart.btn.clear': 'Vaciar Cesta',
    'cart.guarantee': 'Envío con seguimiento en la UE, IVA incluido y 14 días de desistimiento.',

    // Skin Analysis Modal
    'skin_modal.title': 'Análisis Facial de Piel con IA',
    'skin_modal.subtitle': 'Sube una selfie o responde al cuestionario para recibir una sugerencia de rutina K-beauty. Orientación cosmética, no diagnóstico médico.',
    'skin_modal.step': 'Paso {current} de {total}',
    'skin_modal.step1.question': '¿Cuál es tu tipo principal de piel?',
    'skin_modal.step1.opt1': 'Seca / Deshidratada',
    'skin_modal.step1.opt1_desc': 'Tirantez frecuente y menor luminosidad',
    'skin_modal.step1.opt2': 'Mixta',
    'skin_modal.step1.opt2_desc': 'Zona T brillante con mejillas normales o secas',
    'skin_modal.step1.opt3': 'Grasa / Tendencia a Imperfecciones',
    'skin_modal.step1.opt3_desc': 'Brillo visible y poros aparentes',
    'skin_modal.step1.opt4': 'Normal / Equilibrada',
    'skin_modal.step1.opt4_desc': 'Textura equilibrada y confortable',
    'skin_modal.step2.question': '¿Cuál es tu principal objetivo cosmético?',
    'skin_modal.step2.opt1': 'Glass Skin y Luminosidad',
    'skin_modal.step2.opt2': 'Nutrición y Aspecto Firme',
    'skin_modal.step2.opt3': 'Confort de Barrera y Suavidad',
    'skin_modal.step2.opt4': 'Aspecto Más Uniforme',
    'skin_modal.step3.question': '¿Cómo reacciona tu piel a nuevos cosméticos?',
    'skin_modal.step3.opt1': 'Tolerante / Resistente',
    'skin_modal.step3.opt2': 'Sensibilidad Moderada',
    'skin_modal.step3.opt3': 'Sensible / Tiende a Rojeces Aparentes',
    'skin_modal.step4.question': '¿Cuál es el clima donde vives?',
    'skin_modal.step4.opt1': 'Cálido y Húmedo',
    'skin_modal.step4.opt2': 'Seco / Aire Acondicionado Frecuente',
    'skin_modal.step4.opt3': 'Templado / Frío',
    'skin_modal.btn.back': 'Volver',
    'skin_modal.btn.next': 'Siguiente',
    'skin_modal.btn.synthesize': 'Ver Sugerencia de Rutina',
    'skin_modal.analyzing': 'Preparando sugerencia cosmética para tu perfil...',
    'skin_modal.result.title': 'Resumen de tu Análisis Cosmético',
    'skin_modal.result.confidence': 'Adecuación al Perfil',
    'skin_modal.result.morning_routine': 'Rutina de Mañana (Hidratación y Protección Solar)',
    'skin_modal.result.night_routine': 'Rutina de Noche (Limpieza Suave y Confort)',
    'skin_modal.result.key_actives': 'Ingredientes sugeridos para tu perfil',
    'skin_modal.result.btn_add_all': 'Añadir Pack (-10%) a la Cesta',
    'skin_modal.result.toast_added': '¡Rutina añadida a tu cesta!',

    // Diagnostic question keys
    'diagnostic.q1': 'Tipo de Piel Principal',
    'diagnostic.q2': 'Objetivos y Necesidades de la Piel',
    'diagnostic.q3': 'Sensibilidad Cutánea',
    'diagnostic.q4': 'Clima y Entorno',
    'diagnostic.btn_add_all': 'Comprar Rutina Completa',

    // Run Analysis Modal
    'analysis_modal.title': 'Inteligencia de Formulación y Mercado con IA',
    'analysis_modal.subtitle': 'Sintetiza investigación clínica coreana, seguridad CPNP europea y viabilidad comercial.',
    'analysis_modal.input_label': 'Ingresa Ingrediente, Tendencia o Concepto',
    'analysis_modal.input_placeholder': 'ej: PDRN Salmon DNA, VT Reedle Shot, Exosomas...',
    'analysis_modal.btn_execute': 'Ejecutar Análisis',
    'analysis_modal.analyzing': 'Analizando...',
    'analysis_modal.presets': 'Preajustes Rápidos:',
    'analysis_modal.loading_text': 'Cruzando bases de datos de dermatología de Seúl, ventas de Olive Young y regulación CosIng de la UE...',
    'analysis_modal.metric.confidence': 'Puntuación de Confianza',
    'analysis_modal.metric.velocity': 'Velocidad Global',
    'analysis_modal.metric.margin': 'Margen Bruto Estimado',
    'analysis_modal.section.synthesis': 'Síntesis Ejecutiva',
    'analysis_modal.section.actives': 'Activos Sinergistas Recomendados',
    'analysis_modal.section.compliance': 'Disponibilidad CPNP Regulatoria en la UE',
    'analysis_modal.section.roadmap': 'Hoja de Ruta Comercial',
    'analysis_modal.btn_save': 'Guardar en Portafolio de Tendencias',
  },
};

const LanguageContext = createContext<LanguageContextType>({
  language: 'pt',
  setLanguage: () => {},
  currency: 'EUR',
  setCurrency: () => {},
  formatPrice: (amountEur: number | null | undefined) =>
    amountEur == null || !Number.isFinite(amountEur) || amountEur <= 0 ? 'Indisponível' : `€${amountEur.toFixed(2)}`,
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('seoul_glow_lang') as Language | null;
        if (saved === 'en' || saved === 'pt' || saved === 'es') {
          return saved;
        }
      }
    } catch {
      // ignore
    }
    return 'pt';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('seoul_glow_curr') as Currency | null;
        if (saved === 'EUR' || saved === 'BRL' || saved === 'USD') {
          return saved;
        }
      }
    } catch {
      // ignore
    }
    return 'EUR';
  });

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem('seoul_glow_lang', newLang);
      document.documentElement.lang = newLang;
    } catch {
      // ignore
    }
    // Auto-align default currency if not explicitly locked
    if (newLang === 'en' && currency === 'EUR') {
      setCurrency('USD');
    } else if ((newLang === 'pt' || newLang === 'es') && currency === 'USD') {
      setCurrency('EUR');
    }
  };

  const setCurrency = (newCurr: Currency) => {
    setCurrencyState(newCurr);
    try {
      localStorage.setItem('seoul_glow_curr', newCurr);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const formatPrice = (amountEur: number | null | undefined): string => {
    if (amountEur == null || !Number.isFinite(amountEur) || amountEur <= 0) {
      return language === 'pt' ? 'Indisponível' : 'Unavailable';
    }
    switch (currency) {
      case 'BRL': {
        const brl = amountEur * 6.10;
        return `R$ ${brl.toFixed(2).replace('.', ',')}`;
      }
      case 'USD': {
        const usd = amountEur * 1.08;
        return `$${usd.toFixed(2)}`;
      }
      case 'EUR':
      default:
        return `€${amountEur.toFixed(2).replace('.', ',')}`;
    }
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations.en;
    if (key in dict) {
      return (dict as any)[key];
    }
    const enDict = translations.en;
    if (key in enDict) {
      return (enDict as any)[key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, currency, setCurrency, formatPrice, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
