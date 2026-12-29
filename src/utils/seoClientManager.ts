import { resolveSeoRouteMetadata } from '../data/seoKnowledgeGraph';

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(selector: string) {
  if (typeof document === 'undefined') return;
  const el = document.head.querySelector(selector);
  if (el) el.remove();
}

function upsertLinkTag(rel: string, href: string, hreflang?: string) {
  if (typeof document === 'undefined') return;
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const PRODUCT_META_SELECTORS = [
  'meta[property="product:brand"]',
  'meta[property="product:availability"]',
  'meta[property="product:condition"]',
  'meta[property="product:price:amount"]',
  'meta[property="product:price:currency"]',
  'meta[property="product:retailer_item_id"]',
  'meta[property="product:category"]',
  'meta[name="twitter:label1"]',
  'meta[name="twitter:data1"]',
  'meta[name="twitter:label2"]',
  'meta[name="twitter:data2"]',
];

export function syncClientSeoForPath(pathname?: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const targetPath = pathname || window.location.pathname || '/';
  const lower = targetPath.toLowerCase();

  // Never override private B2B noindex protection
  if (
    lower === '/b2b' ||
    lower.startsWith('/b2b/') ||
    lower === '/admin' ||
    lower.startsWith('/admin/') ||
    window.location.hostname.toLowerCase().startsWith('b2b.') ||
    window.location.hostname.toLowerCase().startsWith('admin.')
  ) {
    return;
  }

  const baseUrl = window.location.origin;
  const meta = resolveSeoRouteMetadata(targetPath, baseUrl);

  document.title = meta.title;

  upsertMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  upsertMetaTag('meta[name="keywords"]', 'name', 'keywords', meta.keywords);
  upsertMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.isNotFound
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );

  // Canonical & Hreflang
  upsertLinkTag('canonical', meta.canonicalUrl);
  upsertLinkTag('alternate', meta.canonicalUrl, 'pt-PT');
  upsertLinkTag('alternate', meta.canonicalUrl, 'x-default');

  // OpenGraph Core Tags
  upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', meta.ogImageUrl);
  upsertMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', meta.ogImageUrl);
  upsertMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', meta.ogImageAlt);
  upsertMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'Seoul Glow');
  upsertMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'pt_PT');

  // Twitter / X Summary Large Image Card
  upsertMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMetaTag(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    meta.description
  );
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', meta.ogImageUrl);
  upsertMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', meta.ogImageAlt);

  // Product-Specific OpenGraph & Twitter Commerce Meta Tags
  if (meta.productMeta) {
    const pm = meta.productMeta;
    upsertMetaTag('meta[property="product:brand"]', 'property', 'product:brand', pm.brand);
    upsertMetaTag(
      'meta[property="product:availability"]',
      'property',
      'product:availability',
      pm.availability
    );
    upsertMetaTag(
      'meta[property="product:condition"]',
      'property',
      'product:condition',
      pm.condition
    );
    upsertMetaTag(
      'meta[property="product:price:amount"]',
      'property',
      'product:price:amount',
      pm.priceAmount
    );
    upsertMetaTag(
      'meta[property="product:price:currency"]',
      'property',
      'product:price:currency',
      pm.priceCurrency
    );
    upsertMetaTag(
      'meta[property="product:retailer_item_id"]',
      'property',
      'product:retailer_item_id',
      pm.retailerItemId
    );
    upsertMetaTag(
      'meta[property="product:category"]',
      'property',
      'product:category',
      pm.category
    );
    upsertMetaTag('meta[name="twitter:label1"]', 'name', 'twitter:label1', pm.twitterLabel1);
    upsertMetaTag('meta[name="twitter:data1"]', 'name', 'twitter:data1', pm.twitterData1);
    upsertMetaTag('meta[name="twitter:label2"]', 'name', 'twitter:label2', pm.twitterLabel2);
    upsertMetaTag('meta[name="twitter:data2"]', 'name', 'twitter:data2', pm.twitterData2);
  } else {
    for (const sel of PRODUCT_META_SELECTORS) {
      removeMetaTag(sel);
    }
  }

  // JSON-LD @graph
  let scriptEl = document.getElementById('seoul-glow-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'seoul-glow-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(meta.jsonLdGraph);
}

export function pushPublicSeoPath(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  syncClientSeoForPath(path);
  window.dispatchEvent(new Event('seoulglow:routechange'));
}
