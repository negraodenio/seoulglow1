import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { PRODUCTS } from '../data/mockData';
import {
  ActiveProfileFlags,
  CosmeticStepCategory,
  KBeautyProductParallelRecord,
  VERIFIED_KBEAUTY_EQUIVALENTS_SEED,
  findSeedEquivalentMatch,
  normalizeProductSlug,
  splitRoutineTextIntoCandidates,
} from '../data/kbeautyEquivalentsSeed';

export interface RoutineHarmonyAlert {
  severity: 'critical_medical' | 'active_conflict' | 'missing_essential' | 'tip';
  titlePt: string;
  titleEn: string;
  detailPt: string;
  detailEn: string;
}

export interface RoutineScheduleItem {
  order: number;
  stepTitlePt: string;
  currentProductLabel: string;
  kbeautyParallelName: string;
  kbeautyProductId: string;
  notePt: string;
}

export interface RoutineParallelResponse {
  items: KBeautyProductParallelRecord[];
  routineHarmony: {
    hasMultipleProducts: boolean;
    alerts: RoutineHarmonyAlert[];
    morningSteps: RoutineScheduleItem[];
    eveningSteps: RoutineScheduleItem[];
    overallGuidancePt: string;
  };
  cacheEconomy: {
    totalProductsResolved: number;
    resolvedFromDatabaseCount: number;
    newlyCataloguedByLlmCount: number;
    photosFromHashCacheCount: number;
    photosAnalyzedByVisionCount: number;
    llmCallsExecuted: number;
    zeroLlmSpend: boolean;
    modelUsed: string;
  };
  complianceNoticePt: string;
}

interface DiskCachePayload {
  equivalents: Record<string, KBeautyProductParallelRecord>;
  photoHashes: Record<
    string,
    {
      hash: string;
      detectedNames: string[];
      slugs: string[];
      createdAtIso: string;
    }
  >;
  metrics: {
    totalRequests: number;
    totalCacheHits: number;
    totalLlmCatalogings: number;
    totalVisionExtractions: number;
    topQueriedProducts: Record<string, { label: string; count: number }>;
  };
}

const DATA_CACHE_DIR = path.join(process.cwd(), 'data');
const DATA_CACHE_FILE = path.join(DATA_CACHE_DIR, 'kbeauty-equivalents-cache.json');

const memoryEquivalents = new Map<string, KBeautyProductParallelRecord>();
const aliasToCanonicalSlug = new Map<string, string>();
const memoryPhotoHashes = new Map<
  string,
  { hash: string; detectedNames: string[]; slugs: string[]; createdAtIso: string }
>();

const telemetryMetrics = {
  totalRequests: 0,
  totalCacheHits: 0,
  totalLlmCatalogings: 0,
  totalVisionExtractions: 0,
  topQueriedProducts: new Map<string, { label: string; count: number }>(),
};

function indexEquivalentAliases(record: KBeautyProductParallelRecord) {
  memoryEquivalents.set(record.slug, record);
  aliasToCanonicalSlug.set(record.slug, record.slug);
  for (const alias of record.aliases || []) {
    const cleanAlias = normalizeProductSlug(alias);
    if (cleanAlias.length >= 3) {
      aliasToCanonicalSlug.set(cleanAlias, record.slug);
    }
  }
  const brandPlusName = normalizeProductSlug(`${record.sourceBrand} ${record.sourceProductName}`);
  if (brandPlusName.length >= 3) {
    aliasToCanonicalSlug.set(brandPlusName, record.slug);
  }
  const nameOnly = normalizeProductSlug(record.sourceProductName);
  if (nameOnly.length >= 4 && !aliasToCanonicalSlug.has(nameOnly)) {
    aliasToCanonicalSlug.set(nameOnly, record.slug);
  }
}

function loadDiskCacheOnce() {
  try {
    if (!fs.existsSync(DATA_CACHE_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(DATA_CACHE_FILE, 'utf8')) as DiskCachePayload;
    if (raw.equivalents) {
      for (const rec of Object.values(raw.equivalents)) {
        if (rec && rec.slug) {
          indexEquivalentAliases(rec);
        }
      }
    }
    if (raw.photoHashes) {
      for (const [hash, entry] of Object.entries(raw.photoHashes)) {
        if (hash && entry?.detectedNames?.length) {
          memoryPhotoHashes.set(hash, entry);
        }
      }
    }
    if (raw.metrics) {
      telemetryMetrics.totalRequests = Number(raw.metrics.totalRequests || 0);
      telemetryMetrics.totalCacheHits = Number(raw.metrics.totalCacheHits || 0);
      telemetryMetrics.totalLlmCatalogings = Number(raw.metrics.totalLlmCatalogings || 0);
      telemetryMetrics.totalVisionExtractions = Number(raw.metrics.totalVisionExtractions || 0);
      if (raw.metrics.topQueriedProducts) {
        for (const [k, v] of Object.entries(raw.metrics.topQueriedProducts)) {
          telemetryMetrics.topQueriedProducts.set(k, v);
        }
      }
    }
  } catch {
    // Non-fatal if cache file does not exist or is fresh
  }
}

function persistDiskCache() {
  try {
    if (!fs.existsSync(DATA_CACHE_DIR)) {
      fs.mkdirSync(DATA_CACHE_DIR, { recursive: true });
    }
    const equivalentsObj: Record<string, KBeautyProductParallelRecord> = {};
    for (const [k, v] of memoryEquivalents.entries()) {
      equivalentsObj[k] = v;
    }
    const photoHashesObj: DiskCachePayload['photoHashes'] = {};
    for (const [k, v] of memoryPhotoHashes.entries()) {
      photoHashesObj[k] = v;
    }
    const topQueriedObj: Record<string, { label: string; count: number }> = {};
    for (const [k, v] of telemetryMetrics.topQueriedProducts.entries()) {
      topQueriedObj[k] = v;
    }

    const payload: DiskCachePayload = {
      equivalents: equivalentsObj,
      photoHashes: photoHashesObj,
      metrics: {
        totalRequests: telemetryMetrics.totalRequests,
        totalCacheHits: telemetryMetrics.totalCacheHits,
        totalLlmCatalogings: telemetryMetrics.totalLlmCatalogings,
        totalVisionExtractions: telemetryMetrics.totalVisionExtractions,
        topQueriedProducts: topQueriedObj,
      },
    };
    fs.writeFileSync(DATA_CACHE_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch {
    // Ephemeral filesystem fallback continues in memory + Firestore
  }
}

loadDiskCacheOnce();

// Lazy server-side Firestore instance connected to user's provisioned DB
let serverFirestore: Firestore | null = null;
function getServerFirestore(): Firestore | null {
  if (serverFirestore) return serverFirestore;
  try {
    const cfgPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const firebaseConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (!firebaseConfig?.projectId || !firebaseConfig?.apiKey) return null;
    const appName = 'seoul-glow-server-cache';
    const existing = getApps().find((a) => a.name === appName);
    const fbApp = existing || initializeApp(firebaseConfig, appName);
    serverFirestore = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId || undefined);
    return serverFirestore;
  } catch {
    return null;
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`TIMEOUT_${ms}MS`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function readEquivalentFromFirestore(
  slug: string
): Promise<KBeautyProductParallelRecord | null> {
  if (!/^[a-z0-9-]+$/.test(slug) || slug.length < 3 || slug.length > 120) return null;
  const db = getServerFirestore();
  if (!db) return null;
  try {
    const snap = await withTimeout(getDoc(doc(db, 'kbeauty_equivalents', slug)), 2400);
    if (!snap.exists()) return null;
    const d = snap.data() as any;
    const record: KBeautyProductParallelRecord = {
      slug: String(d.slug || slug),
      aliases: Array.isArray(d.aliases) ? d.aliases.map(String) : [],
      sourceBrand: String(d.sourceBrand || 'Cosmético Habitual'),
      sourceProductName: String(d.sourceProductName || slug),
      stepCategory: d.stepCategory || 'moisturizer_barrier',
      stepLabelPt: String(d.stepLabelPt || 'Cuidado Facial'),
      stepLabelEn: String(d.stepLabelEn || 'Facial Care'),
      sourceFunctionalProfilePt: String(d.sourceFunctionalProfilePt || ''),
      sourceFunctionalProfileEn: String(d.sourceFunctionalProfileEn || ''),
      keyActivesSummaryPt: String(d.keyActivesSummaryPt || ''),
      isPrescriptionMedication: Boolean(d.isPrescriptionMedication),
      medicalBlockNoticePt: String(d.medicalBlockNoticePt || ''),
      seoulGlowProductId: d.seoulGlowProductId || 'prod-1',
      secondarySupportProductId:
        d.secondarySupportProductId && d.secondarySupportProductId !== 'none'
          ? d.secondarySupportProductId
          : undefined,
      functionalAffinityPt: String(d.functionalAffinityPt || ''),
      sensoryEvolutionPt: String(d.sensoryEvolutionPt || ''),
      replaceWhenFinishedGuidePt: String(d.replaceWhenFinishedGuidePt || ''),
      combineTodayGuidePt: String(d.combineTodayGuidePt || ''),
      activeFlags: {
        hasRetinoid: Boolean(d.activeFlags?.hasRetinoid),
        hasExfoliatingAcid: Boolean(d.activeFlags?.hasExfoliatingAcid),
        hasVitaminC: Boolean(d.activeFlags?.hasVitaminC),
        hasNiacinamide: Boolean(d.activeFlags?.hasNiacinamide),
        hasPeptides: Boolean(d.activeFlags?.hasPeptides),
        hasBarrierLipids: Boolean(d.activeFlags?.hasBarrierLipids),
        hasSpf: Boolean(d.activeFlags?.hasSpf),
        isPrescriptionDrug: Boolean(d.activeFlags?.isPrescriptionDrug),
      },
      confidenceLevel:
        d.confidenceLevel === 'VERIFIED_CURATION' ? 'VERIFIED_CURATION' : 'AI_CATALOGUED',
      cacheOrigin: 'FIRESTORE_CACHE',
    };
    indexEquivalentAliases(record);
    persistDiskCache();
    return record;
  } catch {
    return null;
  }
}

async function writeEquivalentToFirestoreOnce(
  record: KBeautyProductParallelRecord
): Promise<boolean> {
  const db = getServerFirestore();
  if (!db) return false;
  const safeSlug = record.slug.replace(/[^a-z0-9-]/g, '').slice(0, 120);
  if (safeSlug.length < 3) return false;

  const validIds = ['prod-1', 'prod-2', 'prod-3', 'prod-4', 'prod-5', 'prod-6', 'prod-7', 'none'];
  const primaryId = validIds.includes(record.seoulGlowProductId)
    ? record.seoulGlowProductId
    : 'prod-1';
  const secondaryId =
    record.secondarySupportProductId && validIds.includes(record.secondarySupportProductId)
      ? record.secondarySupportProductId
      : 'none';

  const safeAliases = (record.aliases || [])
    .map((a) => normalizeProductSlug(a).slice(0, 110))
    .filter((a) => a.length >= 3)
    .slice(0, 12);

  // Strictly match firestore.rules isValidKBeautyEquivalent schema (write-once)
  const docPayload = {
    slug: safeSlug,
    aliases: safeAliases,
    sourceBrand: String(record.sourceBrand || 'Marca Habitual').slice(0, 115),
    sourceProductName: String(record.sourceProductName || safeSlug).slice(0, 155),
    stepCategory: record.stepCategory,
    stepLabelPt: String(record.stepLabelPt || 'Cuidado Cosmético').slice(0, 115),
    stepLabelEn: String(record.stepLabelEn || 'Cosmetic Care').slice(0, 115),
    sourceFunctionalProfilePt: String(record.sourceFunctionalProfilePt || '').slice(0, 590),
    sourceFunctionalProfileEn: String(
      record.sourceFunctionalProfileEn || record.sourceFunctionalProfilePt || ''
    ).slice(0, 590),
    keyActivesSummaryPt: String(record.keyActivesSummaryPt || '').slice(0, 290),
    isPrescriptionMedication: Boolean(record.isPrescriptionMedication),
    medicalBlockNoticePt: String(record.medicalBlockNoticePt || '').slice(0, 590),
    seoulGlowProductId: primaryId,
    secondarySupportProductId: secondaryId,
    functionalAffinityPt: String(record.functionalAffinityPt || '').slice(0, 640),
    sensoryEvolutionPt: String(record.sensoryEvolutionPt || '').slice(0, 740),
    replaceWhenFinishedGuidePt: String(record.replaceWhenFinishedGuidePt || '').slice(0, 590),
    combineTodayGuidePt: String(record.combineTodayGuidePt || '').slice(0, 640),
    activeFlags: {
      hasRetinoid: Boolean(record.activeFlags?.hasRetinoid),
      hasExfoliatingAcid: Boolean(record.activeFlags?.hasExfoliatingAcid),
      hasVitaminC: Boolean(record.activeFlags?.hasVitaminC),
      hasNiacinamide: Boolean(record.activeFlags?.hasNiacinamide),
      hasPeptides: Boolean(record.activeFlags?.hasPeptides),
      hasBarrierLipids: Boolean(record.activeFlags?.hasBarrierLipids),
      hasSpf: Boolean(record.activeFlags?.hasSpf),
      isPrescriptionDrug: Boolean(record.activeFlags?.isPrescriptionDrug),
    },
    confidenceLevel: record.confidenceLevel,
    createdAt: serverTimestamp(),
  };

  try {
    await withTimeout(setDoc(doc(db, 'kbeauty_equivalents', safeSlug), docPayload), 2800);
    return true;
  } catch {
    // Document may already exist (write-once immutability rule) or network transient
    return false;
  }
}

async function readPhotoHashFromFirestore(
  hash: string
): Promise<{ detectedNames: string[]; slugs: string[] } | null> {
  if (!/^[a-f0-9]{64}$/.test(hash)) return null;
  const db = getServerFirestore();
  if (!db) return null;
  try {
    const snap = await withTimeout(getDoc(doc(db, 'kbeauty_photo_hashes', hash)), 2000);
    if (!snap.exists()) return null;
    const d = snap.data() as any;
    if (!Array.isArray(d.detectedNames) || d.detectedNames.length === 0) return null;
    const entry = {
      hash,
      detectedNames: d.detectedNames.map(String).slice(0, 8),
      slugs: Array.isArray(d.slugs) ? d.slugs.map(String).slice(0, 8) : [],
      createdAtIso: new Date().toISOString(),
    };
    memoryPhotoHashes.set(hash, entry);
    persistDiskCache();
    return entry;
  } catch {
    return null;
  }
}

async function writePhotoHashToFirestoreOnce(
  hash: string,
  detectedNames: string[],
  slugs: string[]
): Promise<void> {
  const db = getServerFirestore();
  if (!db || !/^[a-f0-9]{64}$/.test(hash) || detectedNames.length === 0) return;
  const cleanSlugs = slugs
    .map((s) => normalizeProductSlug(s).replace(/[^a-z0-9-]/g, '').slice(0, 115))
    .filter((s) => s.length >= 3)
    .slice(0, 8);
  if (cleanSlugs.length === 0) return;

  try {
    await withTimeout(
      setDoc(doc(db, 'kbeauty_photo_hashes', hash), {
        hash,
        detectedNames: detectedNames.map((n) => String(n).slice(0, 150)).slice(0, 8),
        slugs: cleanSlugs,
        createdAt: serverTimestamp(),
      }),
      2400
    );
  } catch {
    // Ignore if already written once
  }
}

let sharedGenAi: GoogleGenAI | null = null;
function getGenAiClient(): GoogleGenAI {
  if (!sharedGenAi) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY_MISSING');
    }
    sharedGenAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        retryOptions: { attempts: 1 },
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  }
  return sharedGenAi;
}

function recordProductPopularity(slug: string, label: string) {
  const prev = telemetryMetrics.topQueriedProducts.get(slug);
  telemetryMetrics.topQueriedProducts.set(slug, {
    label,
    count: (prev?.count || 0) + 1,
  });
}

function findMemoryEquivalent(rawCandidate: string): KBeautyProductParallelRecord | null {
  const slug = normalizeProductSlug(rawCandidate);
  if (!slug || slug.length < 3) return null;

  const direct = memoryEquivalents.get(slug);
  if (direct) return { ...direct, cacheOrigin: 'MEMORY_CACHE' };

  const mappedSlug = aliasToCanonicalSlug.get(slug);
  if (mappedSlug && memoryEquivalents.has(mappedSlug)) {
    return { ...memoryEquivalents.get(mappedSlug)!, cacheOrigin: 'MEMORY_CACHE' };
  }

  for (const [alias, targetSlug] of aliasToCanonicalSlug.entries()) {
    if (alias.length >= 6 && (slug.includes(alias) || alias.includes(slug))) {
      const found = memoryEquivalents.get(targetSlug);
      if (found) return { ...found, cacheOrigin: 'MEMORY_CACHE' };
    }
  }
  return null;
}

/**
 * Extracts skincare product names from 1..4 packaging photos in ONE single batched Vision call,
 * caching the SHA-256 digest of each photo so repeated uploads cost 0 LLM tokens.
 * Raw photo base64 is discarded immediately after label extraction (RGPD safe).
 */
async function extractProductNamesFromPhotos(rawDataUrls: string[]): Promise<{
  detectedNames: string[];
  photosFromHashCacheCount: number;
  photosAnalyzedByVisionCount: number;
  llmCalls: number;
  modelUsed: string;
}> {
  const validPhotos: { hash: string; mimeType: string; base64Data: string }[] = [];
  const detectedFromCache: string[] = [];
  let photosFromHashCacheCount = 0;

  for (const rawUrl of rawDataUrls.slice(0, 4)) {
    if (typeof rawUrl !== 'string') continue;
    const match = rawUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) continue;
    const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const base64Data = match[2].replace(/\s+/g, '');
    if (base64Data.length < 100 || base64Data.length > 5_500_000) continue;

    const hash = crypto.createHash('sha256').update(base64Data).digest('hex');

    // Check L1 memory hash cache
    const memHit = memoryPhotoHashes.get(hash);
    if (memHit && memHit.detectedNames.length > 0) {
      detectedFromCache.push(...memHit.detectedNames);
      photosFromHashCacheCount++;
      continue;
    }

    // Check L2 Firestore hash cache
    const fsHit = await readPhotoHashFromFirestore(hash);
    if (fsHit && fsHit.detectedNames.length > 0) {
      detectedFromCache.push(...fsHit.detectedNames);
      photosFromHashCacheCount++;
      continue;
    }

    validPhotos.push({ hash, mimeType, base64Data });
  }

  if (validPhotos.length === 0) {
    return {
      detectedNames: detectedFromCache,
      photosFromHashCacheCount,
      photosAnalyzedByVisionCount: 0,
      llmCalls: 0,
      modelUsed: 'database-cache',
    };
  }

  const ai = getGenAiClient();
  const parts: any[] = [];
  validPhotos.forEach((p, idx) => {
    parts.push({ text: `Fotografia #${idx + 1}:` });
    parts.push({
      inlineData: {
        mimeType: p.mimeType,
        data: p.base64Data,
      },
    });
  });
  parts.push({
    text: `Lê os rótulos visíveis das embalagens de skincare nestas fotografias (1 a ${validPhotos.length}).
Para cada fotografia (photoIndex começando em 1), devolve apenas os nomes comerciais limpos dos produtos cosméticos ou dermatológicos identificados ("Marca + Nome do Produto", ex.: "La Roche-Posay Cicaplast Baume B5+", "CeraVe Loção Hidratante").
Não descrevas rostos nem pessoas. Se uma imagem não mostrar um produto de pele legível, devolve lista vazia para essa foto.`,
  });

  const visionSchema = {
    type: Type.OBJECT,
    properties: {
      photos: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            photoIndex: { type: Type.INTEGER },
            products: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['photoIndex', 'products'],
        },
      },
    },
    required: ['photos'],
  };

  let modelUsed = 'gemini-3.8-flash';
  let parsedPhotos: { photoIndex: number; products: string[] }[] = [];

  try {
    // Use gemini-3.8-flash first for fast, low-latency label OCR, or gemini-4-argon if preferred
    const candidateModels: { name: string; thinking: ThinkingLevel }[] = [
      { name: 'gemini-4-argon', thinking: ThinkingLevel.LOW },
      { name: 'gemini-3.8-flash', thinking: ThinkingLevel.LOW },
    ];

    let responseText = '';
    for (const candidate of candidateModels) {
      try {
        const resp = await withTimeout(
          ai.models.generateContent({
            model: candidate.name,
            contents: { parts },
            config: {
              thinkingConfig: { thinkingLevel: candidate.thinking },
              responseMimeType: 'application/json',
              responseSchema: visionSchema,
            },
          }),
          14000
        );
        if (resp.text) {
          responseText = resp.text;
          modelUsed = candidate.name;
          break;
        }
      } catch {
        // Fallback to next candidate model
      }
    }

    if (responseText) {
      const parsed = JSON.parse(responseText);
      if (Array.isArray(parsed?.photos)) {
        parsedPhotos = parsed.photos;
      }
    }
  } catch {
    // Graceful empty fallback if image unreadable
  }

  telemetryMetrics.totalVisionExtractions += 1;

  const newlyDetectedAll: string[] = [];
  for (let i = 0; i < validPhotos.length; i++) {
    const entry = parsedPhotos.find((p) => p.photoIndex === i + 1);
    const names = (entry?.products || [])
      .map((s) => String(s || '').trim())
      .filter((s) => s.length >= 3 && s.length <= 140)
      .slice(0, 6);

    if (names.length > 0) {
      newlyDetectedAll.push(...names);
      const slugs = names.map((n) => normalizeProductSlug(n)).filter((s) => s.length >= 3);
      if (slugs.length > 0) {
        const hashObj = {
          hash: validPhotos[i].hash,
          detectedNames: names,
          slugs,
          createdAtIso: new Date().toISOString(),
        };
        memoryPhotoHashes.set(validPhotos[i].hash, hashObj);
        void writePhotoHashToFirestoreOnce(validPhotos[i].hash, names, slugs);
      }
    }
  }
  persistDiskCache();

  return {
    detectedNames: [...detectedFromCache, ...newlyDetectedAll],
    photosFromHashCacheCount,
    photosAnalyzedByVisionCount: validPhotos.length,
    llmCalls: 1,
    modelUsed,
  };
}

/**
 * Calls Gemini Argon (with Flash fallback) ONCE for all unseen products in a single batch,
 * enforcing EU Regulation 1223/2009 + Directive 2006/114/EC comparative cosmetics rules,
 * then writes every newly catalogued item to Firestore + server cache so future users pay 0 LLM tokens.
 */
async function catalogUnseenProductsBatch(unseenCandidates: string[]): Promise<{
  records: KBeautyProductParallelRecord[];
  llmCalls: number;
  modelUsed: string;
}> {
  if (unseenCandidates.length === 0) {
    return { records: [], llmCalls: 0, modelUsed: 'database-cache' };
  }

  const catalogReference = PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    keyIngredients: p.keyIngredients,
    skinType: p.skinType,
    description: p.description,
  }));

  const systemInstruction = `És o Especialista de Formulação Cosmética e Conformidade Europeia (Regulamento CE n.º 1223/2009 e Diretiva 2006/114/CE de Publicidade Comparativa) da boutique Seoul Glow em Portugal.
Recebes uma lista de produtos de skincare habituais de um cliente e mapeias cada um para o seu EQUIVALENTE FUNCIONAL & SENSORIAL dentro do catálogo oficial da Seoul Glow:
${JSON.stringify(catalogReference)}

REGRAS LEGAIS E CIENTÍFICAS INEGOCIÁVEIS:
1. BLOQUEIO MÉDICO AUTOMÁTICO: Se o produto for um medicamento sujeito a prescrição ou tratamento farmacológico dermatológico (ex.: tretinoína, isotretinoína, adapaleno/Differin, Epiduo, peróxido de benzoílo medicamentoso, ácido azelaico 15%-20% medicamentoso como Finacea/Skinoren, metronidazol/Rozex, ivermectina/Soolantra, antibióticos ou corticoides tópicos), define isPrescriptionMedication = true, stepCategory = "medication_block", seoulGlowProductId = "none", secondarySupportProductId = "prod-2", e em medicalBlockNoticePt explica que medicamentos não têm substituto cosmético e devem manter orientação médica.
2. DIRETRIZ DE PUBLICIDADE COMPARATIVA (UE 2006/114/CE): NUNCA deprecies, critiques nem digas que a Seoul Glow é "melhor" ou "mais eficaz clinicamente" que a outra marca. Descreve de forma respeitosa e objetiva a família funcional do produto atual e explica a afinidade funcional + a evolução sensorial da textura coreana (ex.: camadas aquosas leves adaptadas ao clima português).
3. NÃO INVENTES PERCENTAGENS EXATAS de fórmulas de terceiros se não forem parte do próprio nome comercial; descreve apenas a família de ingredientes conhecida.
4. Português Europeu natural e elegante (ex.: "protetor solar", "hidratação", "teu frasco", "barreira cutânea").`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            inputQuery: { type: Type.STRING },
            canonicalBrand: { type: Type.STRING },
            canonicalProductName: { type: Type.STRING },
            aliases: { type: Type.ARRAY, items: { type: Type.STRING } },
            stepCategory: {
              type: Type.STRING,
              enum: [
                'cleanser',
                'toner_essence',
                'serum_treatment',
                'moisturizer_barrier',
                'sunscreen',
                'medication_block',
              ],
            },
            stepLabelPt: { type: Type.STRING },
            stepLabelEn: { type: Type.STRING },
            sourceFunctionalProfilePt: { type: Type.STRING },
            sourceFunctionalProfileEn: { type: Type.STRING },
            keyActivesSummaryPt: { type: Type.STRING },
            isPrescriptionMedication: { type: Type.BOOLEAN },
            medicalBlockNoticePt: { type: Type.STRING },
            seoulGlowProductId: {
              type: Type.STRING,
              enum: ['prod-1', 'prod-2', 'prod-3', 'prod-4', 'prod-5', 'prod-6', 'prod-7', 'none'],
            },
            secondarySupportProductId: {
              type: Type.STRING,
              enum: ['prod-1', 'prod-2', 'prod-3', 'prod-4', 'prod-5', 'prod-6', 'prod-7', 'none'],
            },
            functionalAffinityPt: { type: Type.STRING },
            sensoryEvolutionPt: { type: Type.STRING },
            replaceWhenFinishedGuidePt: { type: Type.STRING },
            combineTodayGuidePt: { type: Type.STRING },
            activeFlags: {
              type: Type.OBJECT,
              properties: {
                hasRetinoid: { type: Type.BOOLEAN },
                hasExfoliatingAcid: { type: Type.BOOLEAN },
                hasVitaminC: { type: Type.BOOLEAN },
                hasNiacinamide: { type: Type.BOOLEAN },
                hasPeptides: { type: Type.BOOLEAN },
                hasBarrierLipids: { type: Type.BOOLEAN },
                hasSpf: { type: Type.BOOLEAN },
                isPrescriptionDrug: { type: Type.BOOLEAN },
              },
              required: [
                'hasRetinoid',
                'hasExfoliatingAcid',
                'hasVitaminC',
                'hasNiacinamide',
                'hasPeptides',
                'hasBarrierLipids',
                'hasSpf',
                'isPrescriptionDrug',
              ],
            },
          },
          required: [
            'inputQuery',
            'canonicalBrand',
            'canonicalProductName',
            'aliases',
            'stepCategory',
            'stepLabelPt',
            'stepLabelEn',
            'sourceFunctionalProfilePt',
            'sourceFunctionalProfileEn',
            'keyActivesSummaryPt',
            'isPrescriptionMedication',
            'medicalBlockNoticePt',
            'seoulGlowProductId',
            'secondarySupportProductId',
            'functionalAffinityPt',
            'sensoryEvolutionPt',
            'replaceWhenFinishedGuidePt',
            'combineTodayGuidePt',
            'activeFlags',
          ],
        },
      },
    },
    required: ['items'],
  };

  let modelUsed = 'gemini-4-argon';
  let rawJsonText = '';

  try {
    const ai = getGenAiClient();
    const candidates: { name: string; thinking: ThinkingLevel }[] = [
      { name: 'gemini-4-argon', thinking: ThinkingLevel.MEDIUM },
      { name: 'gemini-3.8-flash', thinking: ThinkingLevel.LOW },
    ];

    for (const candidate of candidates) {
      try {
        const resp = await withTimeout(
          ai.models.generateContent({
            model: candidate.name,
            contents: `Analisa e cataloga os seguintes produtos habituais para equivalência funcional K-Beauty (mantendo exatamente a ordem de inputQuery):
${unseenCandidates.map((c, idx) => `${idx + 1}. "${c}"`).join('\n')}`,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: candidate.thinking },
              responseMimeType: 'application/json',
              responseSchema,
            },
          }),
          18000
        );
        if (resp.text) {
          rawJsonText = resp.text;
          modelUsed = candidate.name;
          break;
        }
      } catch {
        // Fallback to next candidate model
      }
    }
  } catch {
    // Handled by heuristic deterministic fallback below if API key unavailable
  }

  const savedRecords: KBeautyProductParallelRecord[] = [];
  let parsedItems: any[] = [];
  if (rawJsonText) {
    try {
      const obj = JSON.parse(rawJsonText);
      if (Array.isArray(obj?.items)) {
        parsedItems = obj.items;
      }
    } catch {
      parsedItems = [];
    }
  }

  for (let i = 0; i < unseenCandidates.length; i++) {
    const originalQuery = unseenCandidates[i];
    const querySlug = normalizeProductSlug(originalQuery);
    const llmItem =
      parsedItems[i] ||
      parsedItems.find(
        (it) => normalizeProductSlug(it?.inputQuery || '') === querySlug
      );

    if (llmItem) {
      const canonicalSlug =
        normalizeProductSlug(
          `${llmItem.canonicalBrand || ''} ${llmItem.canonicalProductName || originalQuery}`
        ) || querySlug;

      const isMed = Boolean(llmItem.isPrescriptionMedication);
      const record: KBeautyProductParallelRecord = {
        slug: canonicalSlug.slice(0, 115),
        aliases: Array.from(
          new Set([
            querySlug,
            normalizeProductSlug(llmItem.canonicalProductName || ''),
            ...(Array.isArray(llmItem.aliases)
              ? llmItem.aliases.map((a: string) => normalizeProductSlug(a))
              : []),
          ])
        ).filter((s) => s.length >= 3),
        sourceBrand: String(llmItem.canonicalBrand || 'Cosmético Habitual').slice(0, 115),
        sourceProductName: String(llmItem.canonicalProductName || originalQuery).slice(0, 155),
        stepCategory: isMed ? 'medication_block' : llmItem.stepCategory || 'moisturizer_barrier',
        stepLabelPt: String(llmItem.stepLabelPt || 'Cuidado Facial').slice(0, 115),
        stepLabelEn: String(llmItem.stepLabelEn || 'Facial Care').slice(0, 115),
        sourceFunctionalProfilePt: String(llmItem.sourceFunctionalProfilePt || '').slice(0, 580),
        sourceFunctionalProfileEn: String(llmItem.sourceFunctionalProfileEn || '').slice(0, 580),
        keyActivesSummaryPt: String(llmItem.keyActivesSummaryPt || 'Hidratantes e emolientes cosméticos').slice(0, 280),
        isPrescriptionMedication: isMed,
        medicalBlockNoticePt: isMed
          ? String(
              llmItem.medicalBlockNoticePt ||
                'Este produto requer orientação médica. Nenhum cosmético substitui prescrição dermatológica (Regulamento CE n.º 1223/2009).'
            ).slice(0, 580)
          : '',
        seoulGlowProductId: isMed ? 'none' : llmItem.seoulGlowProductId || 'prod-1',
        secondarySupportProductId:
          llmItem.secondarySupportProductId && llmItem.secondarySupportProductId !== 'none'
            ? llmItem.secondarySupportProductId
            : 'prod-2',
        functionalAffinityPt: String(llmItem.functionalAffinityPt || '').slice(0, 630),
        sensoryEvolutionPt: String(llmItem.sensoryEvolutionPt || '').slice(0, 730),
        replaceWhenFinishedGuidePt: String(llmItem.replaceWhenFinishedGuidePt || '').slice(0, 580),
        combineTodayGuidePt: String(llmItem.combineTodayGuidePt || '').slice(0, 630),
        activeFlags: {
          hasRetinoid: Boolean(llmItem.activeFlags?.hasRetinoid),
          hasExfoliatingAcid: Boolean(llmItem.activeFlags?.hasExfoliatingAcid),
          hasVitaminC: Boolean(llmItem.activeFlags?.hasVitaminC),
          hasNiacinamide: Boolean(llmItem.activeFlags?.hasNiacinamide),
          hasPeptides: Boolean(llmItem.activeFlags?.hasPeptides),
          hasBarrierLipids: Boolean(llmItem.activeFlags?.hasBarrierLipids),
          hasSpf: Boolean(llmItem.activeFlags?.hasSpf),
          isPrescriptionDrug: isMed || Boolean(llmItem.activeFlags?.isPrescriptionDrug),
        },
        confidenceLevel: 'AI_CATALOGUED',
        cacheOrigin: 'NEW_LLM_SAVED',
        createdAtIso: new Date().toISOString(),
      };

      // Persist immediately in Memory + Disk + Firestore so no second LLM call is ever needed!
      indexEquivalentAliases(record);
      void writeEquivalentToFirestoreOnce(record);
      savedRecords.push(record);
    } else {
      // Deterministic safe cosmetic category heuristic fallback (only if Gemini API unreachable)
      const lower = originalQuery.toLowerCase();
      const isSpf = /spf|fps|solar|sun|fotoprotector/i.test(lower);
      const isCleanser = /limpeza|cleanser|gel|espuma|micelar|sabonete|oil/i.test(lower);
      const isSerum = /serum|sérum|booster|essencia|ampola|gotas/i.test(lower);
      const isGel = /gel|aqua|water|oil-free|matificante/i.test(lower);

      const fallbackProductId = isSpf
        ? 'prod-4'
        : isCleanser
        ? 'prod-3'
        : isSerum
        ? 'prod-7'
        : isGel
        ? 'prod-6'
        : 'prod-2';

      const fallbackStep: CosmeticStepCategory = isSpf
        ? 'sunscreen'
        : isCleanser
        ? 'cleanser'
        : isSerum
        ? 'serum_treatment'
        : 'moisturizer_barrier';

      savedRecords.push({
        slug: querySlug || 'cuidado-cosmetico-geral',
        aliases: [querySlug],
        sourceBrand: 'Rotina Atual',
        sourceProductName: originalQuery.slice(0, 120),
        stepCategory: fallbackStep,
        stepLabelPt: isSpf
          ? 'Fotoproteção Diária'
          : isCleanser
          ? 'Limpeza Facial'
          : isSerum
          ? 'Sérum / Tratamento Hidratante'
          : 'Hidratante de Conforto',
        stepLabelEn: 'Daily Skincare Step',
        sourceFunctionalProfilePt:
          'Cuidado cosmético identificado pelo perfil funcional de etapa na tua rotina habitual.',
        sourceFunctionalProfileEn: 'Cosmetic care mapped by functional routine step.',
        keyActivesSummaryPt: 'Agentes hidratantes e condicionadores cutâneos',
        isPrescriptionMedication: false,
        medicalBlockNoticePt: '',
        seoulGlowProductId: fallbackProductId,
        secondarySupportProductId: isSpf ? 'prod-3' : 'prod-4',
        functionalAffinityPt:
          'Corresponde à mesma etapa funcional da rotina diária para manter hidratação, conforto e proteção.',
        sensoryEvolutionPt:
          'A curadoria coreana privilegia camadas finas de rápida absorção adaptadas à humidade e luminosidade solar de Portugal.',
        replaceWhenFinishedGuidePt:
          'Quando terminares a tua embalagem atual, podes fazer a transição direta nesta mesma etapa da rotina.',
        combineTodayGuidePt:
          'Aplica sempre da textura mais fluida e aquosa para a mais cremosa, finalizando com FPS 50+ todas as manhãs.',
        activeFlags: {
          hasRetinoid: /retinol|retinal/i.test(lower),
          hasExfoliatingAcid: /aha|bha|glicolico|salicilico|acido/i.test(lower),
          hasVitaminC: /vitamina c|vitamin c|ascorb/i.test(lower),
          hasNiacinamide: /niacinamid/i.test(lower),
          hasPeptides: /peptid/i.test(lower),
          hasBarrierLipids: !isSpf && !isCleanser && !isSerum,
          hasSpf: isSpf,
          isPrescriptionDrug: false,
        },
        confidenceLevel: 'AI_CATALOGUED',
        cacheOrigin: 'MEMORY_CACHE',
      });
    }
  }

  telemetryMetrics.totalLlmCatalogings += rawJsonText ? savedRecords.length : 0;
  persistDiskCache();

  return {
    records: savedRecords,
    llmCalls: rawJsonText ? 1 : 0,
    modelUsed: rawJsonText ? modelUsed : 'heuristic-fallback',
  };
}

/**
 * Deterministic 0-LLM Routine Harmony, Active Conflict & AM/PM Layering Composer.
 * Evaluates all resolved products together without spending a single extra LLM token!
 */
function composeRoutineHarmony(items: KBeautyProductParallelRecord[]): RoutineParallelResponse['routineHarmony'] {
  const alerts: RoutineHarmonyAlert[] = [];

  const hasMed = items.some((i) => i.isPrescriptionMedication || i.activeFlags.isPrescriptionDrug);
  const retinoidItems = items.filter((i) => i.activeFlags.hasRetinoid && !i.isPrescriptionMedication);
  const acidItems = items.filter((i) => i.activeFlags.hasExfoliatingAcid);
  const spfItems = items.filter((i) => i.stepCategory === 'sunscreen' || i.activeFlags.hasSpf);
  const cleanserItems = items.filter((i) => i.stepCategory === 'cleanser');
  const barrierItems = items.filter(
    (i) => i.stepCategory === 'moisturizer_barrier' || i.activeFlags.hasBarrierLipids
  );

  if (hasMed) {
    alerts.push({
      severity: 'critical_medical',
      titlePt: 'Tratamento Dermatológico Detetado na Rotina',
      titleEn: 'Dermatological Medication Detected',
      detailPt:
        'A tua rotina inclui um medicamento sujeito a orientação médica. Não substituas o fármaco por cosméticos e evita adicionar ácidos esfoliantes (AHA/BHA) sem autorização do teu dermatologista.',
      detailEn:
        'Your routine includes a medical treatment. Do not replace prescribed medication with cosmetics.',
    });
  }

  if ((retinoidItems.length > 0 || hasMed) && acidItems.length > 0) {
    alerts.push({
      severity: 'active_conflict',
      titlePt: 'Atenção: Conflito entre Retinoide e Ácidos Esfoliantes',
      titleEn: 'Active Conflict: Retinoid + Exfoliating Acids',
      detailPt:
        'Usar Retinol/Retinal e ácidos esfoliantes (AHA/BHA) na mesma noite aumenta o risco de irritação e sensação de pele a repuxar. Alterna em noites diferentes ("Skin Cycling") e reforça a barreira com Ceramidas e Centella.',
      detailEn:
        'Avoid layering retinoids and exfoliating acids on the same night; alternate nights and buffer with ceramides.',
    });
  }

  if (items.length >= 2 && spfItems.length === 0) {
    alerts.push({
      severity: 'missing_essential',
      titlePt: 'Falta Fotoproteção FPS 50+ na Rotina Matinal',
      titleEn: 'Missing Morning SPF 50+ Sunscreen',
      detailPt:
        retinoidItems.length > 0 || acidItems.length > 0
          ? 'Como usas ativos renovadores (retinol ou ácidos), aplicar FPS 50+ todas as manhãs em Portugal é indispensável. Recomendamos fechar a manhã com o Sheer Defense SPF 50+.'
          : 'Para preservar a barreira cutânea e a luminosidade no clima solar português, fecha sempre a rotina da manhã com FPS 50+ (ex.: Sheer Defense SPF 50+).',
      detailEn: 'Complete your morning routine with broad-spectrum SPF 50+.',
    });
  }

  if (items.length >= 2 && spfItems.length > 0 && cleanserItems.length === 0) {
    alerts.push({
      severity: 'tip',
      titlePt: 'Dica de Remoção Suave de Protetor Solar à Noite',
      titleEn: 'Evening Sunscreen Removal Tip',
      detailPt:
        'Usas protetor solar FPS 50+, mas não indicaste um óleo desmaquilhante noturno. Adicionar o Purity Cleansing Oil como 1.º passo da noite dissolve os filtros UV resistentes sem fricção.',
      detailEn: 'Use a gentle botanical cleansing oil in the evening to dissolve water-resistant UV filters.',
    });
  }

  if ((retinoidItems.length > 0 || acidItems.length > 0) && barrierItems.length === 0) {
    alerts.push({
      severity: 'missing_essential',
      titlePt: 'Reforça o Passo de Conforto de Barreira à Noite',
      titleEn: 'Add Evening Barrier Comfort Step',
      detailPt:
        'Tens ativos intensivos na rotina sem um creme reparador de barreira dedicado. Selar à noite com o Barrier Comfort Cream (Ceramidas 3% + Centella) ajuda a manter a pele confortável.',
      detailEn: 'Seal active serums at night with a ceramide + Centella barrier cream.',
    });
  }

  // Order steps from thinnest/cleansing to thickest/SPF
  const stepOrderWeight: Record<CosmeticStepCategory, number> = {
    cleanser: 1,
    toner_essence: 2,
    serum_treatment: 3,
    medication_block: 4,
    moisturizer_barrier: 5,
    sunscreen: 6,
  };

  const sorted = [...items].sort(
    (a, b) => stepOrderWeight[a.stepCategory] - stepOrderWeight[b.stepCategory]
  );

  const findProductName = (id: string) =>
    PRODUCTS.find((p) => p.id === id)?.name || 'Suporte Neutro de Barreira';

  const morningSteps: RoutineScheduleItem[] = [];
  const eveningSteps: RoutineScheduleItem[] = [];

  for (const item of sorted) {
    const currentLabel = `${item.sourceBrand} — ${item.sourceProductName}`;
    const parallelName =
      item.seoulGlowProductId === 'none'
        ? 'Manter prescrição médica'
        : findProductName(item.seoulGlowProductId);

    if (item.isPrescriptionMedication) {
      eveningSteps.push({
        order: eveningSteps.length + 1,
        stepTitlePt: 'Prescrição Médica (Conforme indicação do médico)',
        currentProductLabel: currentLabel,
        kbeautyParallelName: 'Sem substituição cosmética — manter orientação médica',
        kbeautyProductId: 'none',
        notePt: 'Segue estritamente o horário e a quantidade indicados pelo teu dermatologista.',
      });
      continue;
    }

    if (item.stepCategory === 'sunscreen') {
      morningSteps.push({
        order: morningSteps.length + 1,
        stepTitlePt: 'Fotoproteção Final (Manhã)',
        currentProductLabel: currentLabel,
        kbeautyParallelName: parallelName,
        kbeautyProductId: item.seoulGlowProductId,
        notePt: 'Aplicar a regra dos 2 dedos 15 min antes da exposição solar.',
      });
      continue;
    }

    if (item.activeFlags.hasRetinoid || item.activeFlags.hasExfoliatingAcid) {
      eveningSteps.push({
        order: eveningSteps.length + 1,
        stepTitlePt: 'Cuidado Renovador Noturno',
        currentProductLabel: currentLabel,
        kbeautyParallelName: parallelName,
        kbeautyProductId: item.seoulGlowProductId,
        notePt: item.activeFlags.hasExfoliatingAcid
          ? 'Usar apenas à noite (2–3x/semana, sem acumular com retinoides).'
          : 'Aplicar à noite em pele seca, selando depois com creme de barreira.',
      });
      continue;
    }

    // Standard gentle steps work AM & PM
    morningSteps.push({
      order: morningSteps.length + 1,
      stepTitlePt: item.stepLabelPt,
      currentProductLabel: currentLabel,
      kbeautyParallelName: parallelName,
      kbeautyProductId: item.seoulGlowProductId,
      notePt:
        item.stepCategory === 'cleanser'
          ? 'De manhã basta enxaguar com água tépida ou limpeza ultra-suave.'
          : 'Aplicar em camada fina por pressão suave das palmas.',
    });

    eveningSteps.push({
      order: eveningSteps.length + 1,
      stepTitlePt: item.stepLabelPt,
      currentProductLabel: currentLabel,
      kbeautyParallelName: parallelName,
      kbeautyProductId: item.seoulGlowProductId,
      notePt:
        item.stepCategory === 'cleanser'
          ? 'À noite, massajar em pele seca durante 30s para dissolver FPS e impurezas.'
          : ' Sela a hidratação noturna sem sobrecarregar os poros.',
    });
  }

  // Ensure Morning always reminds SPF 50+ if user didn't include one
  if (items.length >= 1 && spfItems.length === 0) {
    morningSteps.push({
      order: morningSteps.length + 1,
      stepTitlePt: 'Passo Essencial Recomendado — FPS 50+',
      currentProductLabel: '(Não indicado na tua rotina atual)',
      kbeautyParallelName: 'Sheer Defense SPF 50+',
      kbeautyProductId: 'prod-4',
      notePt: 'Indispensável todas as manhãs em Portugal para proteger a barreira e evitar manchas.',
    });
  }

  return {
    hasMultipleProducts: items.length > 1,
    alerts,
    morningSteps,
    eveningSteps,
    overallGuidancePt:
      items.length > 1
        ? 'Não precisas trocar todos os produtos de uma só vez: termina tranquilamente o que funciona bem na tua pele e introduz um equivalente K-Beauty de cada vez (com intervalo de alguns dias para avaliar tolerância).'
        : 'Podes optar por substituir o teu produto atual quando o frasco terminar ou combiná-lo já hoje com um passo complementar K-Beauty sem desperdiçar nada.',
  };
}

export async function analyzeUserRoutineForKBeautyParallels(params: {
  routineText?: string;
  productNames?: string[];
  photos?: string[];
}): Promise<RoutineParallelResponse> {
  telemetryMetrics.totalRequests += 1;

  const rawText = String(params.routineText || '').trim().slice(0, 2500);
  const explicitList = Array.isArray(params.productNames)
    ? params.productNames.map((p) => String(p || '').trim()).filter(Boolean)
    : [];
  const rawPhotos = Array.isArray(params.photos) ? params.photos.slice(0, 4) : [];

  let llmCallsExecuted = 0;
  let modelUsed = 'database-cache';
  let photosFromHashCacheCount = 0;
  let photosAnalyzedByVisionCount = 0;

  // 1. Extract product names from packaging photos (with SHA-256 hash deduplication)
  let photoDetectedNames: string[] = [];
  if (rawPhotos.length > 0) {
    const visionResult = await extractProductNamesFromPhotos(rawPhotos);
    photoDetectedNames = visionResult.detectedNames;
    photosFromHashCacheCount = visionResult.photosFromHashCacheCount;
    photosAnalyzedByVisionCount = visionResult.photosAnalyzedByVisionCount;
    llmCallsExecuted += visionResult.llmCalls;
    if (visionResult.llmCalls > 0) {
      modelUsed = visionResult.modelUsed;
    }
  }

  // 2. Merge and deduplicate candidate product names (max 8 per routine)
  const textCandidates = splitRoutineTextIntoCandidates(rawText);
  const combinedRaw = [...explicitList, ...textCandidates, ...photoDetectedNames];

  const uniqueCandidates: string[] = [];
  const seenSlugs = new Set<string>();
  for (const cand of combinedRaw) {
    const slug = normalizeProductSlug(cand);
    if (slug.length >= 3 && !seenSlugs.has(slug)) {
      seenSlugs.add(slug);
      uniqueCandidates.push(cand.trim().slice(0, 140));
    }
    if (uniqueCandidates.length >= 8) break;
  }

  if (uniqueCandidates.length === 0) {
    throw new Error('NO_PRODUCTS_DETECTED');
  }

  // 3. Resolve every candidate against L0 (Verified Seed) -> L1 (Memory/Disk) -> L2 (Firestore)
  const resolvedByIndex: (KBeautyProductParallelRecord | null)[] = new Array(
    uniqueCandidates.length
  ).fill(null);
  const unseenIndices: number[] = [];
  let resolvedFromDatabaseCount = 0;

  for (let i = 0; i < uniqueCandidates.length; i++) {
    const candidate = uniqueCandidates[i];
    const slug = normalizeProductSlug(candidate);

    // L0: Pre-seeded verified Portuguese pharmacy & medical gate catalog
    const seedHit = findSeedEquivalentMatch(candidate);
    if (seedHit) {
      resolvedByIndex[i] = seedHit;
      resolvedFromDatabaseCount++;
      telemetryMetrics.totalCacheHits++;
      recordProductPopularity(seedHit.slug, `${seedHit.sourceBrand} — ${seedHit.sourceProductName}`);
      continue;
    }

    // L1: Server Memory / Disk Cache
    const memHit = findMemoryEquivalent(candidate);
    if (memHit) {
      resolvedByIndex[i] = memHit;
      resolvedFromDatabaseCount++;
      telemetryMetrics.totalCacheHits++;
      recordProductPopularity(memHit.slug, `${memHit.sourceBrand} — ${memHit.sourceProductName}`);
      continue;
    }

    // L2: Firestore Persistent Write-Once Cache
    const fsHit = await readEquivalentFromFirestore(slug);
    if (fsHit) {
      resolvedByIndex[i] = fsHit;
      resolvedFromDatabaseCount++;
      telemetryMetrics.totalCacheHits++;
      recordProductPopularity(fsHit.slug, `${fsHit.sourceBrand} — ${fsHit.sourceProductName}`);
      continue;
    }

    unseenIndices.push(i);
  }

  // 4. Batch-catalog ONLY genuinely unseen products once via Gemini, then persist to Firestore!
  let newlyCataloguedByLlmCount = 0;
  if (unseenIndices.length > 0) {
    const unseenNames = unseenIndices.map((idx) => uniqueCandidates[idx]);
    const batchResult = await catalogUnseenProductsBatch(unseenNames);
    llmCallsExecuted += batchResult.llmCalls;
    if (batchResult.llmCalls > 0) {
      modelUsed = batchResult.modelUsed;
    }

    unseenIndices.forEach((originalIdx, batchIdx) => {
      const rec = batchResult.records[batchIdx];
      if (rec) {
        resolvedByIndex[originalIdx] = rec;
        if (rec.cacheOrigin === 'NEW_LLM_SAVED') {
          newlyCataloguedByLlmCount++;
        }
        recordProductPopularity(rec.slug, `${rec.sourceBrand} — ${rec.sourceProductName}`);
      }
    });
  }

  persistDiskCache();

  const finalItems = resolvedByIndex.filter(
    (item): item is KBeautyProductParallelRecord => item !== null
  );

  // 5. Compose full routine harmony & AM/PM sequence deterministically (0 extra LLM tokens!)
  const routineHarmony = composeRoutineHarmony(finalItems);

  return {
    items: finalItems,
    routineHarmony,
    cacheEconomy: {
      totalProductsResolved: finalItems.length,
      resolvedFromDatabaseCount,
      newlyCataloguedByLlmCount,
      photosFromHashCacheCount,
      photosAnalyzedByVisionCount,
      llmCallsExecuted,
      zeroLlmSpend: llmCallsExecuted === 0,
      modelUsed,
    },
    complianceNoticePt:
      'Orientação cosmética de afinidade funcional e sensorial (Regulamento CE n.º 1223/2009 e Diretiva 2006/114/CE). Não constitui diagnóstico nem prescrição médica. As marcas referidas pertencem aos respetivos titulares e destinam-se exclusivamente a identificar o perfil cosmético habitual indicado pelo utilizador.',
  };
}

export function getKBeautyCacheEconomyStats() {
  const topList = Array.from(telemetryMetrics.topQueriedProducts.entries())
    .map(([slug, val]) => ({ slug, label: val.label, queries: val.count }))
    .sort((a, b) => b.queries - a.queries)
    .slice(0, 12);

  return {
    verifiedSeedProductsCount: VERIFIED_KBEAUTY_EQUIVALENTS_SEED.length,
    dynamicCachedProductsCount: memoryEquivalents.size,
    totalKnownProductsWithoutLlm:
      VERIFIED_KBEAUTY_EQUIVALENTS_SEED.length + memoryEquivalents.size,
    cachedPhotoHashesCount: memoryPhotoHashes.size,
    totalRequests: telemetryMetrics.totalRequests,
    totalCacheHits: telemetryMetrics.totalCacheHits,
    totalLlmCatalogings: telemetryMetrics.totalLlmCatalogings,
    totalVisionExtractions: telemetryMetrics.totalVisionExtractions,
    estimatedCacheHitRatePercent:
      telemetryMetrics.totalCacheHits + telemetryMetrics.totalLlmCatalogings > 0
        ? Math.round(
            (telemetryMetrics.totalCacheHits /
              (telemetryMetrics.totalCacheHits + telemetryMetrics.totalLlmCatalogings)) *
              100
          )
        : 100,
    topCustomerCurrentProducts: topList,
  };
}
