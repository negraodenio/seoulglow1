export type ViewMode = 
  | 'home'
  | 'discover'
  | 'create'
  | 'influence'
  | 'publish'
  | 'sell'
  | 'learn'
  | 'overview' 
  | 'retail' 
  | 'trend-scout' 
  | 'product-mgmt' 
  | 'supplier-intel' 
  | 'compliance' 
  | 'ai-agents' 
  | 'settings'
  | 'curso';

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  scenario?: string;
}

export interface CourseLesson {
  id: string;
  moduleId: number;
  lessonNumber: number;
  title: string;
  objective: string;
  estimatedMinutes: number;
  explanation: string[];
  realWorldExample: {
    title: string;
    description: string;
  };
  seoulGlowExample: {
    title: string;
    description: string;
    screenTarget?: string;
  };
  practicalAction: {
    instruction: string;
    actionLabel?: string;
  };
  commonMistake: {
    mistake: string;
    solution: string;
  };
  keyTakeaway: string;
  quiz?: QuizQuestion[];
}

export interface CourseModule {
  id: number;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  lessons: CourseLesson[];
}

export interface GlossaryTerm {
  term: string;
  acronym?: string;
  category: 'Negócio' | 'Cosmética' | 'Sourcing' | 'Finanças' | 'Tecnologia' | 'Regulamentação';
  simpleDefinition: string;
  seoulGlowExample: string;
  cautionNote?: string;
}

export type DataMode = 
  | 'REAL' 
  | 'VERIFIED' 
  | 'PARTIALLY_VERIFIED' 
  | 'DEMO' 
  | 'SIMULATED' 
  | 'STALE' 
  | 'ERROR' 
  | 'NOT_CONFIGURED'
  | 'FAILED'
  | 'UNKNOWN';

export type VerificationStatus = 
  | 'DISCOVERED'
  | 'RESEARCHED'
  | 'DOCUMENTS_REQUESTED'
  | 'PARTIALLY_VERIFIED'
  | 'PARTIALLY VERIFIED'
  | 'VERIFIED'
  | 'OFFICIALLY_VERIFIED'
  | 'UNVERIFIED'
  | 'BLOCKED'
  | 'UNKNOWN';

export type SupplierResearchStage = 
  | 'SEARCH'
  | 'DISCOVERED'
  | 'RESEARCHED'
  | 'DOCUMENTS_REQUESTED'
  | 'PARTIALLY_VERIFIED'
  | 'VERIFIED'
  | 'APPROVED_FOR_SOURCING';

export type AcquisitionStrategy = 
  | 'TEST FIRST'
  | 'MICRO-STOCK'
  | 'WHOLESALE'
  | 'PRIVATE LABEL'
  | 'WATCH'
  | 'AVOID';

export type SupplierType = 
  | 'Korean Manufacturer'
  | 'Korean Wholesaler'
  | 'Korean Exporter'
  | 'European Distributor'
  | 'Authorized Distributor'
  | 'OEM'
  | 'ODM'
  | 'Private-Label Manufacturer'
  | 'Affiliate Supplier'
  | 'Dropship Supplier';

export interface EconomicsBreakdown {
  wholesaleCost: number;
  shippingCost: number;
  packagingCost: number;
  paymentProcessing: number;
  cac: number;
  retailPrice: number;
  totalCost: number;
  grossProfit: number;
  grossMarginPercent: number;
  netProfit: number;
  netMarginPercent: number;
  roiPercent: number;
  dataMode: DataMode;
  formula: string;
}

export interface SupplierScoreBreakdown {
  overall: number; // 0-100
  authenticity: number;
  reliability: number;
  brandAuthorization: number;
  euReadiness: number;
  moqFlexibility: number;
  priceCompetitiveness: number;
  shippingEfficiency: number;
  documentationQuality: number;
  reputation: number;
  marginPotential: number;
  confidence: number;
  evidenceConfidence?: number;
}

export interface SupplierOption {
  supplierId: string;
  supplierName: string;
  supplierType: SupplierType;
  moq: number;
  unitCost: number;
  shippingCostPerUnit: number;
  estimatedLandedCost: number;
  estimatedMargin: number;
  euStatus: 'CPNP Pre-approved' | 'PIF Available' | 'Pending Audit' | 'Not EU Ready';
  supplierScore: number;
  leadTime: string;
  recommendedAction: string;
  isRecommended?: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  dataMode?: DataMode;
  source?: string;
  verificationStatus?: VerificationStatus;
}

export interface AISourcingVerdict {
  trendScore: number;
  supplierScore: number;
  euReadiness: 'YES' | 'PENDING' | 'NO';
  estimatedMargin: number;
  moq: number;
  capitalRequired: number;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendation: AcquisitionStrategy;
  recommendedInitialOrder: number;
  confidence: number;
  reasoning: string;
  dataMode?: DataMode;
  evidenceStatus?: string;
  economicCalculation?: EconomicsBreakdown;
}

export type FulfillmentModel = 'stock_proprio' | 'dropshipping' | 'pre_encomenda' | 'afiliado';

export type SupplierLifecycleStage = 
  | 'Não contactado'
  | 'Contactado'
  | 'Resposta recebida'
  | 'Documentação recebida'
  | 'Conta aberta'
  | 'Ativo';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Serum' | 'Cream' | 'Mask' | 'Sunscreen' | 'Cleanser' | 'Toner';
  price: number | null;
  wholesaleCost?: number | null;
  rating: number;
  reviewCount: number;
  stock: number;
  trendScore: number;
  margin: number;
  complianceStatus: 'CPNP Ready' | 'PIF Missing' | 'Under Review' | 'Approved' | 'Compliance Review Required';
  image: string;
  badge?: 'Bestseller' | 'Trending' | 'New' | 'Clinical' | 'Novo' | 'Indisponível';
  description: string;
  keyIngredients: string[];
  skinType: string[];
  volume: string;
  // Dynamic Real Fulfillment & Sourcing Fields
  fornecedor?: string | null;
  origem_envio?: string | null;
  prazo_min_dias?: number | null;
  prazo_max_dias?: number | null;
  stock_real?: number | null;
  modelo?: FulfillmentModel | null;
  cpnpNotificationNumber?: string | null;
  responsiblePersonEU?: string | null;
  // Integrity & Evidence fields
  dataMode: DataMode;
  source: string;
  sourceUrl?: string;
  sourceName?: string;
  lastVerifiedAt?: string;
  confidence: number;
  evidence: string;
  verificationStatus: VerificationStatus;
  // Sourcing & Supplier fields
  acquisitionStrategy: AcquisitionStrategy;
  supplierOptions?: SupplierOption[];
  sourcingVerdict?: AISourcingVerdict;
  directKoreaViable?: boolean;
  privateLabelViable?: boolean;
  economics?: EconomicsBreakdown;
  // Sales & Checkout Links
  checkoutUrl?: string;
  affiliateLink?: string;
  whatsappOrderMessage?: string;
  ingredientClaimsVerified?: boolean;
  inciList?: string;
  countryOfOrigin?: string;
  usageInstructions?: string;
  precautionsWarning?: string;
  paoMonths?: string;
  sensitiveSafe?: boolean;
  profileTags?: string[];
}

export interface TrendSignal {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  badgeType: 'HIGH VELOCITY' | 'EMERGING' | 'INGREDIENT' | 'VIRAL';
  confidence: number; // AI confidence
  searchMomentum: string;
  searchMomentumPeriod: string;
  engagementViews: string;
  source: string;
  sourceUrl?: string;
  sourceName?: string;
  capturedAt?: string;
  lastVerifiedAt?: string;
  score: number;
  scoreDisplay?: string;
  description: string;
  catalyst: string;
  recommendations: string[];
  readiness: {
    name: string;
    type: string;
    status: 'APPROVED' | 'PENDING PIF' | 'REQUIRES CPSR' | 'RESTRICTED';
  }[];
  marginRange: string;
  marginPercent: number;
  saturationRate: string;
  saturationPercent: number;
  // Integrity & Evidence fields
  dataMode: DataMode;
  evidence: string;
  evidenceStatus: 'CONNECTED' | 'NOT CONNECTED' | 'ESTIMATE' | 'UNVERIFIED' | 'VERIFIED';
  verificationStatus: VerificationStatus;
  supplierOpportunities?: {
    totalDiscovered: number;
    euReadyCount: number;
    koreanExportersCount: number;
    oemManufacturersCount: number;
    unverifiedCount: number;
    bestOpportunitySupplierId: string;
    bestOpportunityName: string;
    bestOpportunityScore: number;
    bestOpportunityMoq: number;
    bestOpportunityLeadTime: string;
  };
}

export interface Supplier {
  id: string;
  name: string;
  initial: string;
  type: SupplierType;
  country: string;
  city: string;
  website: string;
  brands: string[];
  categories: string[];
  moq: string;
  moqNumeric: number;
  wholesalePriceRange: string;
  exportCapability: 'Global Air/Sea' | 'EU Dedicated Air Cargo' | 'Express DHL/FedEx' | 'Domestic Korea Only';
  euAvailability: boolean;
  registrationRequired?: boolean;
  stockLocation?: string;
  euDocumentation: {
    responsiblePerson: 'Available' | 'Provided by Partner' | 'Not Provided' | 'Dublin EU Hub';
    cpnp: 'Pre-registered' | 'In Progress' | 'Support Provided' | 'Buyer Responsibility';
    pif: 'Full Dossier Ready' | 'Partial (Requires Audit)' | 'Buyer Draft Required';
    authorization: 'Direct Brand Authorized' | 'Official OEM Facility' | 'Wholesale Broker' | 'Independent Exporter';
  };
  shipping: string;
  leadTime: string;
  paymentTerms: 'T/T 30/70' | 'LC at Sight' | 'Credit Card / Wire' | 'Net 30 (Approved Accounts)';
  score: number; // 0-100
  scoreBreakdown: SupplierScoreBreakdown;
  lastVerified: string;
  lastVerifiedAt?: string;
  source: string;
  sourceUrl: string;
  sourceName?: string;
  verificationStatus: VerificationStatus;
  researchStage?: SupplierResearchStage;
  dataMode?: DataMode;
  evidence?: string;
  notes?: string;
  isDemoData: boolean;
  readiness: number;
  verified: boolean;
  certifications: string[];
  topCategories: string[];
  contactEmail: string;
  humanApprovalRequired?: boolean;
  isApprovedForSourcing?: boolean;
  researchWorkflowStatus?: string;
  lifecycleStage?: SupplierLifecycleStage;
}

export interface ProductTestItem {
  id: string;
  productName: string;
  brand: string;
  image: string;
  trendScore: number;
  supplier: string;
  investment: number;
  recommendedQty: number;
  expectedRetail: number;
  expectedMargin: number;
  breakEvenUnits: number;
  status: 'RESEARCH' | 'APPROVED' | 'ORDERED' | 'RECEIVED' | 'TESTING' | 'VALIDATED' | 'SCALE' | 'FAILED';
  salesUnits: number;
  testDays: number;
  salesVelocity: number; // units/day
  conversionRate: number; // %
  cac: number; // €
  roas: number;
  aov: number;
  repeatPurchaseRate: number;
  trendVelocity: string;
  stockVelocity: string;
  aiVerdict: 'SCALE' | 'KEEP TESTING' | 'REDUCE' | 'STOP';
  verdictReason: string;
  recommendedScaleOrder?: number;
  dataMode?: DataMode;
  source?: string;
  evidence?: string;
  directKoreaOpportunity?: {
    currentCost: number;
    koreanCost: number;
    koreanMoq: number;
    potentialMargin: number;
  };
  privateLabelOpportunity?: {
    potentialManufacturer: string;
    moq: number;
    productionCost: number;
    estimatedMargin: number;
  };
}

export interface DirectKoreaOpportunity {
  id: string;
  productName: string;
  currentSupplierType: string;
  currentCost: number;
  currentMargin: number;
  koreanManufacturer: string;
  koreanCost: number;
  koreanMoq: number;
  potentialMargin: number;
  annualSavings: number;
  status: 'Viable' | 'Under Negotiation' | 'Active';
  dataMode?: DataMode;
  source?: string;
  evidence?: string;
}

export interface PrivateLabelOpportunity {
  id: string;
  currentProduct: string;
  currentMonthlySales: number;
  trendScore: number;
  potentialManufacturer: string;
  oemAvailable: boolean;
  odmAvailable: boolean;
  moq: number;
  estimatedProductionCost: number;
  estimatedRetail: number;
  estimatedMargin: number;
  potentialBrand: string;
  timeToMarket: string;
  dataMode?: DataMode;
  source?: string;
  evidence?: string;
}

export type UserRole = 'CUSTOMER' | 'CURATOR' | 'ADMIN';

export interface ApprovalRecord {
  id: string;
  approvalId?: string;
  actionType: 'BUY_MICRO_STOCK' | 'REQUEST_WHOLESALE' | 'DIRECT_KOREA_NEGOTIATION' | 'TEST_SAMPLE' | 'AVOID' | 'SUPPLIER_APPROVAL' | 'COMPLIANCE_DECISION' | 'PRODUCT_ACTIVATION' | 'AD_BUDGET';
  productName: string;
  supplierName: string;
  supplier?: string;
  quantity: number;
  capitalRequired: number;
  amount?: number;
  approvedBy: string;
  approvedAt: string;
  status: 'APPROVED' | 'PENDING' | 'EXECUTED' | 'REJECTED';
  notes?: string;
  reason?: string;
  dataMode?: DataMode;
  evidence?: string;
  entityId?: string;
  entityType?: 'PRODUCT' | 'SUPPLIER' | 'PROCUREMENT_LOT' | 'COMPLIANCE' | 'CAMPAIGN';
  role?: UserRole;
}

export interface DailyActionItem {
  id: string;
  type: 'BUY' | 'REQUEST_QUOTE' | 'TEST' | 'AVOID';
  title: string;
  subtitle: string;
  units?: number;
  investment?: number;
  potentialMargin?: number;
  tagColor: 'emerald' | 'amber' | 'red' | 'blue';
  reason: string;
  dataMode: DataMode;
  source: string;
  evidence: string;
  actionData: {
    productName: string;
    supplierName: string;
    quantity: number;
    capital: number;
    strategy: AcquisitionStrategy;
  };
}

export interface ComplianceItem {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  documentType: string; // 'PIF Dossier' | 'CPNP Notification' | 'CPSR Part A/B' | 'Safety Assessment'
  documentReference: string;
  regulation: 'CPNP (EU)' | 'PIF Dossier' | 'CPSR Part A/B' | 'FDA VCRP' | 'UK SCPN';
  status: 'Compliant' | 'Action Required' | 'In Progress' | 'Expiring' | 'UNVERIFIED' | 'REVIEW_REQUIRED';
  source: string;
  sourceUrl?: string;
  issuer: string;
  documentDate?: string;
  expiryDate?: string;
  deadline?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  verificationMethod?: string;
  reason?: string;
  evidence: string;
  severity: 'high' | 'medium' | 'low';
  issue: string;
  dataMode: DataMode;
  verificationStatus: VerificationStatus;
}

export interface AIAgent {
  id: string;
  name: string;
  role: string;
  status: 'Online' | 'Processing' | 'Idle' | 'Syncing' | 'Degraded';
  lastRun: string;
  lastSuccess?: string;
  dataSources?: string[];
  processedItems: number;
  errorsCount?: number;
  accuracy: number;
  confidence: number;
  evidenceCoverage: number; // 0-100%
  description: string;
  dataMode: DataMode;
  isRealTime: boolean;
}

export interface AuditLogEntry {
  id: string;
  agent?: string;
  actor?: string;
  actorRole?: UserRole;
  action?: string;
  timestamp: string;
  inputs?: string;
  sources?: string[];
  evidence?: string;
  output?: string;
  confidence?: number;
  dataMode?: DataMode;
  humanApproval?: 'REQUIRED' | 'APPROVED' | 'REJECTED' | 'NOT_REQUIRED';
  approvedBy?: string;
  actionTaken?: string;
  who?: string;
  what?: string;
  when?: string;
  entity?: string;
  entityId?: string;
  entityName?: string;
  entityType?: string;
  previousState?: string;
  newState?: string;
  reason?: string;
  complianceApproved?: boolean;
}

export interface ConnectedService {
  id: string;
  name: string;
  category: 'Infrastructure' | 'AI & Models' | 'Commerce & Payment' | 'Market & Trends' | 'Social Intelligence' | 'Supplier Data';
  status: 'CONNECTED' | 'NOT CONNECTED' | 'DEMO' | 'LOCAL_PERSISTED' | 'ERROR';
  description: string;
  credentialName?: string;
  lastPing?: string;
  dataLatency?: string;
  actionCta?: string;
}

export interface IntelligenceHealth {
  dataCoverage: number; // 0-100
  evidenceQuality: number; // 0-100
  sourceConnectivity: number; // 0-100
  freshness: number; // 0-100
  verificationRate: number; // 0-100
  overallScore: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BiometricZoneDetail {
  id: 't-zone' | 'u-zone' | 'cheeks' | 'periorbital' | 'perioral';
  name: string;
  namePt?: string;
  score: number; // 0-100
  status: 'Optimal' | 'Mild Imbalance' | 'Requires Attention';
  statusPt?: string;
  finding: string;
  findingPt?: string;
  primaryActive: string;
  alternativeActives?: string[];
  limitationNotePt?: string;
  limitationNoteEn?: string;
  xPercent: number; // position on face overlay
  yPercent: number;
}

export interface ClinicalBiomarker {
  name: string;
  namePt?: string;
  code: string;
  value: string;
  score: number; // 0-100
  benchmark: string;
  status: 'optimal' | 'moderate' | 'compromised';
}

export interface SkinPhotoValidationChecks {
  lightingOk: boolean;
  frontalPoseOk: boolean;
  noFilterOrHeavyMakeup: boolean;
  zonesVisibleOk: boolean;
  sharpnessOk: boolean;
  hasGlasses?: boolean;
}

export interface SkinPhotoAnalysisResult {
  qualityOk?: boolean;
  qualityIssuePt?: string;
  qualityIssueEn?: string;
  confidenceLevel?: 'high' | 'moderate' | 'limited';
  limitationReasonsPt?: string[];
  limitationReasonsEn?: string[];
  rednessCautionPt?: string;
  rednessCautionEn?: string;
  photoValidation?: SkinPhotoValidationChecks;
  skinTypeDetected: string;
  barrierIntegrityScore: number; // 0-100
  hydrationLevelScore: number; // 0-100
  poreVisibilityIndex: 'Minimal' | 'Moderate' | 'Pronounced';
  rednessSensitivityLevel: 'Calm' | 'Mild Erythema' | 'High Reactive';
  textureUniformity: number; // 0-100
  diagnosedConcerns: string[];
  aiAnalysisSummary: string;
  recommendedIngredients: string[];
  // Cosmetic Visual Estimation Metadata
  modelUsed?: string;
  estimatedSkinAge?: number;
  sebumIndex?: number; // 0-100
  elasticityIndex?: number; // 0-100
  tewlIndex?: number;
  zones?: BiometricZoneDetail[];
  biomarkers?: ClinicalBiomarker[];
}

export interface SupplierCatalogueProduct {
  id: string;
  supplierId: string;
  supplierName: string;
  productName: string;
  brand: string;
  sku: string;
  ean?: string;
  category: string;
  description: string;
  ingredients?: string[];
  publicCatalogPrice?: number;
  publicPriceCurrency?: string;
  wholesalePriceStatus: 'UNKNOWN' | 'ACCOUNT_REQUIRED' | string;
  moqStatus: 'UNKNOWN' | 'ACCOUNT_REQUIRED' | string;
  shippingStatus: 'FREE_OVER_600_EUR' | 'UNKNOWN' | string;
  trendScoreStatus: 'TREND DATA NOT CONNECTED' | number;
  opportunityScoreStatus: 'INSUFFICIENT DATA (Requires Wholesale Pricing)' | number;
  availability: 'IN STOCK' | 'CHECK_STOCK' | 'PREORDER';
  complianceClaim: string;
  complianceVerification: 'REQUIRES_VERIFICATION' | 'CPNP_CLAIMED' | 'VERIFIED';
  sourceUrl: string;
  capturedAt: string;
  dataMode: DataMode;
  notes?: string;
}

export interface SupplierOnboardingTask {
  id: string;
  supplierId: string;
  supplierName: string;
  title: string;
  status: 'REGISTRATION_REQUIRED' | 'DOCUMENTS_SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  requiredDocs: string[];
  businessConditions: string[];
  notes: string;
  ctaUrl: string;
  ctaText: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierRFQTemplate {
  id: string;
  supplierId: string;
  supplierName: string;
  recipientEmail: string;
  subject: string;
  body: string;
  requestedItems: {
    sku?: string;
    productName: string;
    brand: string;
    targetMoqSample?: string;
  }[];
  complianceInquiries: string[];
  commercialInquiries: string[];
  status: 'DRAFT' | 'READY_FOR_APPROVAL' | 'APPROVED_TO_SEND' | 'SENT';
  createdAt: string;
  humanApprovalRequired: boolean;
  approvedBy?: string;
  approvedAt?: string;
}

// ==========================================
// GLOW INFLUENCE OS TYPES & INTERFACES
// ==========================================

export interface OpportunityScoreRecord {
  id: string;
  trendId: string;
  trendName: string;
  productId?: string;
  productName: string;
  brand: string;
  category: string;
  opportunityScore: number; // 0-100
  trendVelocity: number; // 0-100
  productFit: number; // 0-100
  marginScore: number; // 0-100
  contentPotential: number; // 0-100
  aiDiscoveryScore: number; // 0-100
  competitionScore: number; // 0-100
  estimatedPotentialEur: number;
  dataMode: DataMode;
  provenance: {
    source: string;
    sourceUrl: string;
    timestamp: string;
    confidence: number;
    evidenceSnippet: string;
  };
  decision: DecisionInsight;
}

export interface DecisionInsight {
  whyNow: string;
  whyProduct: string;
  whyAudience: string;
  whyChannel: string;
  expectedUpside: string;
  risks: string[];
  marginPercent: number;
  confidenceScore: number;
  recommendedAction: 'CREATE_CAMPAIGN' | 'TEST_MICRO_STOCK' | 'SOURCE_WHOLESALE' | 'WATCH' | 'IGNORE';
}

export type CreativeConceptAngle = 
  | 'EDUCATIONAL' 
  | 'DEMO_IA'
  | 'INGREDIENTES'
  | 'UGC' 
  | 'CLINICAL' 
  | 'TREND' 
  | 'LUXURY_EDITORIAL';

export interface CreativeConcept {
  id: string;
  angle: CreativeConceptAngle;
  angleLabel: string;
  hook: string;
  visualDirection: string;
  script: string;
  voiceDirection: string;
  onScreenText: string;
  cta: string;
  caption: string;
  hashtags: string[];
  targetAudience: string;
  channel: 'TikTok' | 'Instagram Reels' | 'YouTube Shorts' | 'Pinterest' | 'Meta Ads';
  expectedObjective: 'Brand Awareness' | 'High CTR' | 'Direct Checkout' | 'Routine Bundle';
}

export type VideoFormat = '9:16' | '1:1' | '16:9';
export type VideoProviderType = 'SiliconFlow' | 'Google' | 'OpenAI' | 'Runway' | 'Kling' | 'Mock';

export type VideoJobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface VideoJob {
  id: string;
  videoId: string;
  campaignId: string;
  creativeId: string;
  productId: string;
  influencerId: string;
  opportunityId?: string;
  provider: VideoProviderType;
  model: string;
  prompt: string;
  negativePrompt?: string;
  inputImage?: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  resolution: '720p' | '1080p' | '4k';
  duration: number;
  requestId?: string;
  status: VideoJobStatus;
  progress?: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  assetUrl?: string;
  thumbnailUrl?: string;
  error?: string;
  dataMode: DataMode;
  estimatedCost?: string | number;
  generationId: string;
}

export interface VideoProviderModel {
  id: string;
  name: string;
  type: 'TEXT_TO_VIDEO' | 'IMAGE_TO_VIDEO' | 'MULTIMODAL';
}

export interface VideoProviderCapability {
  id: VideoProviderType;
  name: string;
  configured: boolean;
  status: 'READY' | 'NOT_CONFIGURED' | 'INTEGRATION_READY' | 'ERROR';
  supportedModes: ('REAL' | 'DEMO')[];
  defaultModel: string;
  models: VideoProviderModel[];
  aspectRatios: string[];
  resolutions: string[];
}

export interface VideoGenerationJob {
  id: string;
  prompt: string;
  script?: string;
  sourceImageUrl?: string;
  format: VideoFormat;
  provider: VideoProviderType;
  status: 'IDLE' | 'PENDING' | 'RENDERING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  videoUrl?: string;
  progress?: number;
  error?: string;
  createdAt: string;
}

export type VoiceLanguage = 'pt-PT' | 'pt-BR' | 'en' | 'es' | 'fr' | 'it' | 'ko';
export type VoiceStyle = 'UGC' | 'Expert' | 'Clinical' | 'Luxury' | 'Friendly' | 'Energetic' | 'Educational';

export interface AIInfluencerPersona {
  id: string;
  name: string;
  moniker: string;
  avatarUrl: string;
  audience: string;
  personality: string;
  tone: string;
  expertise: string;
  visualIdentity: string;
  voiceStyle: VoiceStyle;
  preferredProducts: string[];
  preferredChannels: string[];
  brandRules: string[];
  complianceRules: string[];
  totalCampaigns: number;
  avgEngagementRate: number;
  avgConversionRate: number;
  isSynthetic: true;
}

export type CampaignStatus = 
  | 'DRAFT' 
  | 'READY_FOR_REVIEW' 
  | 'APPROVED' 
  | 'SCHEDULED' 
  | 'PUBLISHING' 
  | 'PUBLISHED' 
  | 'FAILED' 
  | 'CANCELLED';

export interface InfluenceCampaign {
  id: string;
  title: string;
  productId: string;
  productName: string;
  trendId: string;
  trendName: string;
  personaId: string;
  personaName: string;
  creativeConceptAngle: CreativeConceptAngle;
  hook: string;
  script: string;
  mediaType: 'VIDEO' | 'IMAGE' | 'CAROUSEL';
  targetChannels: ('instagram' | 'tiktok' | 'youtube' | 'pinterest' | 'facebook')[];
  status: CampaignStatus;
  estimatedPotentialEur: number;
  actualRevenueEur?: number;
  humanApprovalRequired: boolean;
  approvedBy?: string;
  approvedAt?: string;
  scheduledAt?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  dataMode: DataMode;
}

export interface LearningEvent {
  id: string;
  campaignId: string;
  metric: string;
  predictedValue: number;
  actualValue: number;
  variancePercent: number;
  rootCauseAnalysis: string;
  learningRule: string;
  confidence: number;
  appliedToAgent: string;
  timestamp: string;
}

export interface AgentMemoryRecord {
  id: string;
  agentId: string;
  type: string;
  title: string;
  insight: string;
  evidence: string;
  confidence: number;
  createdAt: string;
}

export interface AuditTrailRecord {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string;
  platform?: string;
  accountId?: string;
  publicationId?: string;
  campaignId?: string;
  creativeId?: string;
  approvalId?: string;
  correlationId?: string;
  previousState?: string;
  newState?: string;
  reason: string;
  dataMode?: DataMode;
  version?: string;
  buildId?: string;
  timestamp: string;
}

export interface DistributionChannelInfo {
  id: 'instagram' | 'tiktok' | 'youtube' | 'pinterest' | 'facebook';
  name: string;
  icon: string;
  isConnected: boolean;
  accountHandle?: string;
  tokenExpiry?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'AUTHENTICATION_REQUIRED';
  scheduledPostsCount: number;
}

export interface ProductKnowledgePack {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  ean?: string;
  inciKeyIngredients: string[];
  skinConcerns: string[];
  targetAudience: string;
  pricingEur: number;
  availability: 'IN_STOCK' | 'PREORDER' | 'LOW_STOCK';
  euComplianceVerified: boolean;
  cpnpReference?: string;
  clinicalEvidence: string[];
  alternatives: string[];
  complementaryProducts: string[];
  aiReadinessScore: number;
  source: string;
  timestamp: string;
  dataMode: DataMode;
}

export interface CreativeExperiment {
  id: string;
  name: string;
  hypothesis: string;
  controlCreative: string;
  variantCreative: string;
  targetMetric: 'CTR' | 'CONVERSION_RATE' | 'ROAS' | 'CAC';
  sampleSize: number;
  currentControlValue: number;
  currentVariantValue: number;
  winningVariant?: 'A' | 'B' | 'IN_PROGRESS';
  status: 'RUNNING' | 'COMPLETED' | 'PAUSED';
  learningNote?: string;
}

export interface VarianceRecord {
  id: string;
  campaignId: string;
  campaignName: string;
  metricName: string;
  predictedValue: number;
  actualValue: number;
  variancePercent: number;
  unit: string;
  learningTakeaway: string;
}

export interface AIGrowthTeamAgent {
  id: string;
  name: string;
  role: string;
  avatarIcon: string;
  status: 'IDLE' | 'ACTIVE' | 'ANALYZING' | 'WAITING_APPROVAL';
  currentMission: string;
  lastAction: string;
  nextRecommendedAction: string;
  consultativeOnly: true;
}

export type GenerationType = 
  | 'APPLICATION_ASSEMBLED' 
  | 'IMAGE_CREATIVE_ASSET' 
  | 'NATIVE_GENERATIVE_VIDEO'
  | 'STORYBOARD_DIRECTED';

export type SupportedPlatform = 
  | 'Instagram Reels' 
  | 'TikTok' 
  | 'YouTube Shorts' 
  | 'Facebook Reels' 
  | 'Pinterest';

export interface ScenePlanItem {
  sceneNumber: number;
  timeframe: string;
  visualAction: string;
  audioVoiceover: string;
  onScreenText: string;
  cameraAngle: string;
}

export interface PlatformVariant {
  platform: SupportedPlatform;
  format: '9:16' | '1:1' | '16:9';
  hook: string;
  caption: string;
  cta: string;
  textDensity: 'Low' | 'Medium' | 'High';
  hashtags: string[];
  durationRecommendation: string;
  safeAreas: {
    topPaddingPx: number;
    bottomPaddingPx: number;
    rightMarginPx: number;
  };
  recommendedAudioStyle: string;
}

export interface CreativeScore {
  overallScore: number; // 0-100
  scoreType: 'PREDICTED' | 'ACTUAL';
  hookStrength: number; // 0-100
  productFit: number;
  trendFit: number;
  audienceFit: number;
  clarity: number;
  ctaStrength: number;
  brandFit: number;
  complianceSafety: number;
  aiDiscoveryPotential: number;
  explanation: string;
}

export interface ComplianceAnalysis {
  status: 'SAFE' | 'WARNING' | 'FLAGGED';
  riskScore: number; // 0-100 (0=safe, 100=high risk)
  flaggedClaims: {
    claim: string;
    riskCategory: 'MEDICAL_CLAIM' | 'UNVERIFIED_EFFECT' | 'BEFORE_AFTER_MISLEADING' | 'CPNP_UNVERIFIED' | 'ABSOLUTE_PROMISE';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    suggestedAlternative: string;
  }[];
  euCosmeticsComplianceStatus: 'CPNP_COMPLIANT' | 'CPSR_REVIEW_RECOMMENDED' | 'NON_COMPLIANT';
  verifiedEvidenceSources: string[];
  auditTimestamp: string;
}

export interface CreativeObject {
  creativeId: string;
  campaignId: string;
  productId: string;
  productName?: string;
  opportunityId?: string;
  influencerId: string;
  influencerName?: string;
  platform: SupportedPlatform;
  format: VideoFormat;
  hook: string;
  concept: string;
  conceptAngle: CreativeConceptAngle;
  script: string;
  scenePlan: ScenePlanItem[];
  visualDirection: string;
  cta: string;
  caption: string;
  hashtags: string[];
  assetUrl?: string;
  thumbnailUrl?: string;
  storageAssetId?: string;
  voiceStatus: 'IDLE' | 'BROWSER_TTS_READY' | 'SYNTHESIZING' | 'PLAYING';
  status: CampaignStatus;
  dataMode: DataMode;
  generationType: GenerationType;
  score: CreativeScore;
  compliance: ComplianceAnalysis;
  platformVariants: Record<SupportedPlatform, PlatformVariant>;
  knowledgePack?: ProductKnowledgePack;
  createdAt: string;
  updatedAt: string;
}

export interface CreativeVariationPackage {
  productId: string;
  trendId: string;
  influencerId: string;
  campaignObjective: string;
  hooks: string[]; // 5 variations
  concepts: {
    angle: CreativeConceptAngle;
    title: string;
    description: string;
    targetPersona: string;
  }[]; // 3 concepts
  captions: string[]; // 3 variations
  ctas: string[]; // 3 variations
  visualDirections: string[]; // 3 variations
  scenePlan: ScenePlanItem[];
  platformVariants: Record<SupportedPlatform, PlatformVariant>;
  score: CreativeScore;
  compliance: ComplianceAnalysis;
  knowledgePack: ProductKnowledgePack;
  generationType: GenerationType;
  dataMode: DataMode;
  createdAt: string;
}

export interface AssetStorageRecord {
  assetId: string;
  storagePath: string;
  contentType: 'image/svg+xml' | 'image/png' | 'image/jpeg' | 'image/webp' | 'video/mp4' | 'video/webm' | 'audio/wav' | 'audio/mpeg';
  sizeBytes: number;
  campaignId: string;
  creativeId: string;
  dataMode: DataMode;
  generationType: GenerationType;
  metadata: {
    format: string;
    aspectRatio: string;
    resolution: string;
    provider: string;
    model: string;
    prompt: string;
    tags?: string[];
  };
  publicUrl: string;
  createdAt: string;
}

// ==========================================
// GLOW PUBLISH OS & SOCIAL DISTRIBUTION TYPES
// ==========================================

export type SocialPlatform = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'pinterest';

export type SocialAccountStatus = 
  | 'NOT_CONNECTED' 
  | 'CONNECTING' 
  | 'CONNECTED' 
  | 'TOKEN_EXPIRING' 
  | 'EXPIRED' 
  | 'ERROR' 
  | 'PENDING' 
  | 'NOT_CONFIGURED';

export type SocialAccountType =
  | 'INSTAGRAM_BUSINESS'
  | 'FACEBOOK_PAGE'
  | 'TIKTOK_CREATOR'
  | 'YOUTUBE_CHANNEL'
  | 'PINTEREST_BUSINESS';

export interface SocialAccount {
  id: string;
  accountId: string;
  provider: 'meta' | 'tiktok' | 'youtube' | 'pinterest';
  platform: SocialPlatform;
  externalAccountId: string;
  accountName: string;
  accountType: SocialAccountType;
  avatarUrl?: string;
  scopes: string[];
  status: SocialAccountStatus;
  tokenReference?: string;
  tokenExpiry?: string;
  connectedAt?: string;
  lastValidatedAt?: string;
  lastSync?: string;
  createdBy?: string;
  isConfigured: boolean;
  dataMode: DataMode;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicationJobStatus = 
  | 'DRAFT' 
  | 'READY_FOR_REVIEW' 
  | 'APPROVED' 
  | 'SCHEDULED' 
  | 'PUBLISHING' 
  | 'PUBLISHED' 
  | 'FAILED' 
  | 'CANCELLED' 
  | 'NOT_CONFIGURED';

export interface PlatformValidationReport {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  aspectRatio: string;
  captionLength: number;
  maxCaptionLength: number;
  durationSeconds?: number;
  safeZoneCompliant: boolean;
  euCompliancePassed: boolean;
}

export interface HumanApprovalRecord {
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
}

export interface PublicationJob {
  publicationId: string;
  campaignId: string;
  creativeId: string;
  productId?: string;
  productName?: string;
  influencerId?: string;
  influencerName?: string;
  platform: SocialPlatform;
  accountId?: string;
  accountName?: string;
  assetUrl: string;
  mediaType: 'VIDEO' | 'IMAGE' | 'CAROUSEL';
  caption: string;
  hashtags: string[];
  cta?: string;
  title?: string;
  description?: string;
  status: PublicationJobStatus;
  approval: HumanApprovalRecord;
  approvalId?: string;
  correlationId?: string;
  validation: PlatformValidationReport;
  scheduledAt?: string;
  timezone?: string;
  publishedAt?: string;
  platformPostId?: string;
  platformUrl?: string;
  error?: string;
  retryCount: number;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
  dataMode: DataMode;
  metrics?: {
    views?: number;
    reach?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    saves?: number;
    clicks?: number;
    ctr?: number;
    conversions?: number;
    revenueEur?: number;
    lastSyncedAt?: string;
  };
}

export interface SocialPlatformSpec {
  platform: SocialPlatform;
  displayName: string;
  icon: string;
  color: string;
  aspectRatios: string[];
  maxCaptionLength: number;
  maxHashtags: number;
  supportedMedia: ('VIDEO' | 'IMAGE' | 'CAROUSEL')[];
  maxDurationSeconds: number;
  safeZonePadding: { top: number; bottom: number; left: number; right: number };
  requiredScopes: string[];
  officialDocUrl: string;
}

export interface SupplierPriceRecord {
  supplierId: string;
  supplierName: string;
  productId: string;
  productName: string;
  sku: string;
  b2bPriceEur: number | 'UNKNOWN';
  currency: string;
  moq: number;
  stockAvailable: number | 'UNKNOWN';
  priceTier: string;
  validFrom: string;
  quotationReference: string;
  sourceUrl: string;
  documentAttachmentUrl?: string;
  timestamp: string;
  verifiedBy?: string;
  verificationStatus: 'REQUESTED' | 'RECEIVED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  dataMode: DataMode;
  notes?: string;
}

export type RegulatoryDocumentType = 
  | 'CPNP_NOTIFICATION'
  | 'PIF_DOSSIER'
  | 'CPSR_SAFETY_ASSESSMENT'
  | 'RESPONSIBLE_PERSON_CERTIFICATE'
  | 'INCI_PORTUGUESE_LABEL'
  | 'BATCH_LOT_RECORD'
  | 'SUPPLIER_AUTHORIZATION';

export interface RegulatoryDossierRecord {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  cpnpReference: string;
  cpnpStatus: 'DOCUMENT_REQUESTED' | 'DOCUMENT_RECEIVED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'REQUIRES_VERIFICATION';
  pifStatus: 'DOCUMENT_REQUESTED' | 'DOCUMENT_RECEIVED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'REQUIRES_VERIFICATION';
  cpsrStatus: 'DOCUMENT_REQUESTED' | 'DOCUMENT_RECEIVED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'REQUIRES_VERIFICATION';
  responsiblePerson: {
    name: string;
    address: string;
    country: string;
    status: 'VERIFIED' | 'UNKNOWN' | 'REQUIRES_VERIFICATION';
  };
  portugueseLabeling: {
    status: 'VERIFIED' | 'REQUIRES_VERIFICATION' | 'REJECTED';
    mandatoryElementsIncluded: boolean;
  };
  documents: {
    type: RegulatoryDocumentType;
    reference: string;
    issuer: string;
    url?: string;
    status: 'DOCUMENT_REQUESTED' | 'DOCUMENT_RECEIVED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
    timestamp: string;
    verifiedBy?: string;
  }[];
  lastAuditedAt: string;
  verifiedBy?: string;
  dataMode: DataMode;
}

export interface FirstSaleReadinessGate {
  supplierPrice: 'VERIFIED' | 'ACTION_REQUIRED' | 'BLOCKED';
  regulatoryDossier: 'VERIFIED' | 'ACTION_REQUIRED' | 'BLOCKED';
  productEconomics: 'VERIFIED' | 'ACTION_REQUIRED' | 'BLOCKED';
  stripeGateway: 'CONNECTED' | 'NOT_CONFIGURED' | 'TEST_MODE';
  marketingClaims: 'APPROVED' | 'ACTION_REQUIRED' | 'QUARANTINED';
  storefront: 'READY' | 'BLOCKED';
  humanApproval: 'READY' | 'REQUIRED';
  softwareReady: boolean;
  businessReady: boolean;
  firstSaleStatus: 'READY' | 'BLOCKED';
  blockers: {
    id: string;
    title: string;
    description: string;
    priority: 'P0' | 'P1' | 'P2';
    actionRequired: string;
  }[];
}

export interface SocialPublishResult {
  success?: boolean;
  status?: 'PUBLISHED' | 'FAILED' | 'NOT_CONFIGURED';
  dataMode: DataMode;
  platformPostId?: string;
  platformUrl?: string;
  publishedAt?: string;
  error?: string;
  message?: string;
}



