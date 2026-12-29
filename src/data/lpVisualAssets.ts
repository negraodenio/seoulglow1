import { Product } from '../types';

import seoulHeroCampaign from '../assets/images/seoul_hero_campaign_1792789956605.jpg';
import luminousEssenceBottle from '../assets/images/luminous_essence_bottle_1792789956180.jpg';
import barrierCreamJar from '../assets/images/barrier_cream_jar_1792789958512.jpg';
import purityCleansingOil from '../assets/images/purity_cleansing_oil_1792789958883.jpg';
import sheerSunscreenFluid from '../assets/images/sheer_sunscreen_fluid_1792789961069.jpg';
import propolisGlowSerum from '../assets/images/propolis_glow_serum_1792789961237.jpg';
import centellaGelJar from '../assets/images/centella_gel_jar_1792789963625.jpg';
import pdrnSerumBottle from '../assets/images/pdrn_serum_bottle_1792793543790.jpg';
import glassSkinTextures from '../assets/images/glass_skin_textures_1792789963225.jpg';
import stepEssencePress from '../assets/images/step_essence_press_1792791053416.jpg';
import stepCreamDosage from '../assets/images/step_cream_dosage_1792791054003.jpg';
import stepTwoFingerSpf from '../assets/images/step_twofinger_spf_1792791054519.jpg';
import oilDryMassage from '../assets/images/oil_dry_massage_1792792982368.jpg';
import oilMilkyEmulsion from '../assets/images/oil_milky_emulsion_1792792983514.jpg';
import oilLukewarmRinse from '../assets/images/oil_lukewarm_rinse_1792792983899.jpg';
import essencePalmDrops from '../assets/images/essence_palm_drops_1792792984930.jpg';
import essenceFingertipPat from '../assets/images/essence_fingertip_pat_1792792985994.jpg';
import creamUpwardDots from '../assets/images/cream_upward_dots_1792792986021.jpg';
import creamWarmSeal from '../assets/images/cream_warm_seal_1792792987336.jpg';
import spfThinLayer from '../assets/images/spf_thin_layer_1792792988601.jpg';
import spfGlassFinish from '../assets/images/spf_glass_finish_1792792988659.jpg';
import seoulGlowEmblem from '../assets/images/seoul_glow_emblem_1792791856262.jpg';

export const LP_BRAND_EMBLEM = seoulGlowEmblem;

export const LP_EDITORIAL_IMAGES = {
  heroCampaign: seoulHeroCampaign,
  glassSkinTextures,
  brandEmblem: seoulGlowEmblem,
} as const;

export const LP_COURSE_STEP_IMAGES: Record<'01' | '02' | '03' | '04', string> = {
  '01': oilDryMassage,
  '02': stepEssencePress,
  '03': stepCreamDosage,
  '04': stepTwoFingerSpf,
};

export const LP_COURSE_PHASE_SEQUENCES: Record<
  '01' | '02' | '03' | '04',
  readonly [string, string, string]
> = {
  '01': [oilDryMassage, oilMilkyEmulsion, oilLukewarmRinse],
  '02': [essencePalmDrops, stepEssencePress, essenceFingertipPat],
  '03': [stepCreamDosage, creamUpwardDots, creamWarmSeal],
  '04': [stepTwoFingerSpf, spfThinLayer, spfGlassFinish],
};

const LP_PRODUCT_IMAGE_BY_ID: Record<string, string> = {
  'prod-1': luminousEssenceBottle,
  'prod-2': barrierCreamJar,
  'prod-3': purityCleansingOil,
  'prod-4': sheerSunscreenFluid,
  'prod-5': propolisGlowSerum,
  'prod-6': centellaGelJar,
  'prod-7': pdrnSerumBottle,
};

const LP_CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  Serum: luminousEssenceBottle,
  Cream: barrierCreamJar,
  Cleanser: purityCleansingOil,
  Sunscreen: sheerSunscreenFluid,
};

export const LP_SKIN_DEMO_PORTRAITS = [
  {
    id: 'demo-hydration',
    labelPt: 'Exemplo: Falta de Hidratação Superficial',
    labelEn: 'Sample: Surface Moisture Need',
    url: creamWarmSeal,
  },
  {
    id: 'demo-tzone',
    labelPt: 'Exemplo: Pele Mista / Brilho Zona T',
    labelEn: 'Sample: Combination / T-Zone Shine',
    url: essenceFingertipPat,
  },
  {
    id: 'demo-sensitive',
    labelPt: 'Exemplo: Pele Sensível / Conforto',
    labelEn: 'Sample: Sensitive Comfort',
    url: spfGlassFinish,
  },
] as const;

const LP_ASSET_BY_FILENAME: Record<string, string> = {
  'seoul_hero_campaign_1792789956605.jpg': seoulHeroCampaign,
  'luminous_essence_bottle_1792789956180.jpg': luminousEssenceBottle,
  'barrier_cream_jar_1792789958512.jpg': barrierCreamJar,
  'purity_cleansing_oil_1792789958883.jpg': purityCleansingOil,
  'sheer_sunscreen_fluid_1792789961069.jpg': sheerSunscreenFluid,
  'propolis_glow_serum_1792789961237.jpg': propolisGlowSerum,
  'centella_gel_jar_1792789963625.jpg': centellaGelJar,
  'pdrn_serum_bottle_1792793543790.jpg': pdrnSerumBottle,
  'glass_skin_textures_1792789963225.jpg': glassSkinTextures,
  'oil_dry_massage_1792792982368.jpg': oilDryMassage,
  'step_twofinger_spf_1792791054519.jpg': stepTwoFingerSpf,
};

export function resolveLpAssetByFilename(filename?: string): string {
  if (filename && LP_ASSET_BY_FILENAME[filename]) {
    return LP_ASSET_BY_FILENAME[filename];
  }
  return seoulHeroCampaign;
}

/**
 * Resolves the cohesive studio travertine photograph for the public B2C Landing Page
 * without altering any B2B backoffice product data structures.
 */
export function resolveLpProductImage(product: Product): string {
  if (LP_PRODUCT_IMAGE_BY_ID[product.id]) {
    return LP_PRODUCT_IMAGE_BY_ID[product.id];
  }
  if (product.image && product.image.trim().length > 0) {
    return product.image;
  }
  return LP_CATEGORY_FALLBACK_IMAGE[product.category] || luminousEssenceBottle;
}

export function resolveLpFallbackImage(category?: string): string {
  if (category && LP_CATEGORY_FALLBACK_IMAGE[category]) {
    return LP_CATEGORY_FALLBACK_IMAGE[category];
  }
  return luminousEssenceBottle;
}
