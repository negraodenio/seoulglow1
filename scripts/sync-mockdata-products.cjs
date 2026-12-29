const fs = require('fs');
const path = require('path');

const mockDataPath = path.join(__dirname, '..', 'src', 'data', 'mockData.ts');
const serverProductsPath = path.join(__dirname, '..', 'data', 'server_products.json');

const serverProducts = JSON.parse(fs.readFileSync(serverProductsPath, 'utf8'));
let mockContent = fs.readFileSync(mockDataPath, 'utf8');

// Build the TypeScript replacement for PRODUCTS
const tsProducts = `export const PRODUCTS: Product[] = ` + JSON.stringify(serverProducts, null, 2)
  .replace(/"([^"]+)":/g, '$1:') // clean key quotes
  .replace(/"IMAGES\.([^"]+)"/g, 'IMAGES.$1') + ';';

// Replace PRODUCTS array in mockData.ts
mockContent = mockContent.replace(
  /export const PRODUCTS: Product\[\] = \[[\s\S]*?\n\];/,
  tsProducts
);

// Update supp-tradegate with lifecycleStage: "Contactado"
mockContent = mockContent.replace(
  /id: "supp-tradegate",([\s\S]*?)isApprovedForSourcing: false,/,
  `id: "supp-tradegate",$1lifecycleStage: "Contactado",\n    isApprovedForSourcing: false,`
);

// Update supp-qudo with lifecycleStage: "Ativo"
mockContent = mockContent.replace(
  /id: "supp-qudo",([\s\S]*?)verified: true,/,
  `id: "supp-qudo",$1lifecycleStage: "Ativo",\n    verified: true,`
);

// Replace "garantir sempre envio expresso de 24-48h sem alfândega"
mockContent = mockContent.replace(
  /garantir sempre envio expresso de 24-48h sem alfândega/gi,
  'confirmar prazo e condições por escrito com cada fornecedor'
);

fs.writeFileSync(mockDataPath, mockContent, 'utf8');
console.log('Successfully updated src/data/mockData.ts with truth-based products and supplier lifecycle stages.');
