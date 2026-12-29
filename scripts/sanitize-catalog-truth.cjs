/**
 * Seoul Glow — Catalog & Supplier Truth Sanitization
 * Enforces Point 1 & Point 2 Pre-Launch Directives:
 * - Zero invented delivery days, shipping origins, prices, wholesale costs, CPNP numbers.
 * - All unverified fields set to null.
 * - All suppliers reset to "Não contactado" / "Pendente".
 */

const fs = require('fs');
const path = require('path');

// 1. Sanitize data/server_products.json
const serverProductsPath = path.join(__dirname, '..', 'data', 'server_products.json');
const rawProducts = JSON.parse(fs.readFileSync(serverProductsPath, 'utf8'));

const sanitizedServerProducts = rawProducts.map(p => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  category: p.category || 'Serum',
  price: null,
  priceEur: null,
  wholesaleCost: null,
  wholesaleCostEur: null,
  rating: 0,
  reviewCount: 0,
  stock: 0,
  stock_real: 0,
  trendScore: p.trendScore || 85,
  margin: 0,
  complianceStatus: 'Under Review',
  image: p.image,
  badge: 'Indisponível',
  description: p.description,
  keyIngredients: p.keyIngredients || [],
  skinType: p.skinType || [],
  volume: p.volume || '',
  fornecedor: null,
  origem_envio: null,
  prazo_min_dias: null,
  prazo_max_dias: null,
  modelo: null,
  cpnpNotificationNumber: null,
  responsiblePersonEU: null,
  status: 'Indisponível',
}));

fs.writeFileSync(serverProductsPath, JSON.stringify(sanitizedServerProducts, null, 2), 'utf8');
console.log(`[Sanitizer] data/server_products.json sanitizado: ${sanitizedServerProducts.length} produtos colocados em estado Indisponível (campos nulos).`);

// 2. Sanitize src/data/mockData.ts suppliers and products
const mockDataPath = path.join(__dirname, '..', 'src', 'data', 'mockData.ts');
let mockDataContent = fs.readFileSync(mockDataPath, 'utf8');

// Replace all supplier lifecycleStage occurrences with "Não contactado"
mockDataContent = mockDataContent.replace(/lifecycleStage:\s*["'][^"']+["']/g, 'lifecycleStage: "Não contactado"');

// Replace all supplier status occurrences to "Pendente"
mockDataContent = mockDataContent.replace(/status:\s*["']Ativo["']/g, 'status: "Pendente"');
mockDataContent = mockDataContent.replace(/isApprovedForSourcing:\s*true/g, 'isApprovedForSourcing: false');

// Sanitize PRODUCTS array in mockData.ts
// For all products, set price: null, fornecedor: null, etc.
mockDataContent = mockDataContent.replace(/fornecedor:\s*["'][^"']+["']/g, 'fornecedor: null');
mockDataContent = mockDataContent.replace(/origem_envio:\s*["'][^"']+["']/g, 'origem_envio: null');
mockDataContent = mockDataContent.replace(/prazo_min_dias:\s*\d+/g, 'prazo_min_dias: null');
mockDataContent = mockDataContent.replace(/prazo_max_dias:\s*\d+/g, 'prazo_max_dias: null');
mockDataContent = mockDataContent.replace(/modelo:\s*["'][^"']+["']/g, 'modelo: null');
mockDataContent = mockDataContent.replace(/cpnpNotificationNumber:\s*["'][^"']+["']/g, 'cpnpNotificationNumber: null');
mockDataContent = mockDataContent.replace(/responsiblePersonEU:\s*["'][^"']+["']/g, 'responsiblePersonEU: null');
mockDataContent = mockDataContent.replace(/badge:\s*["'][^"']+["']/g, 'badge: "Indisponível"');

fs.writeFileSync(mockDataPath, mockDataContent, 'utf8');
console.log('[Sanitizer] src/data/mockData.ts sanitizado: fornecedores resetados para "Não contactado", produtos colocados com campos nulos.');
