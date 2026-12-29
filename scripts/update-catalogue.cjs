const fs = require('fs');
const path = require('path');

// 1. Update data/server_products.json
const serverProductsPath = path.join(__dirname, '..', 'data', 'server_products.json');
const serverProducts = JSON.parse(fs.readFileSync(serverProductsPath, 'utf8'));

const updatedServerProducts = serverProducts.map(p => {
  let brand = p.brand;
  let name = p.name;
  let description = p.description || '';
  let fornecedor = 'Qudo Beauty';
  let origem_envio = 'Bucareste, Roménia (UE)';

  if (p.id === 'prod-1') {
    brand = 'Beauty of Joseon';
    name = 'Glow Deep Rice Essence';
    description = 'Essência facial de cosmética coreana autêntica formulada com filtrado fermentado, niacinamida e ácido hialurónico multimolecular para hidratação e luminosidade suave.';
  } else if (p.id === 'prod-7') {
    brand = 'Anua';
    name = 'PDRN Hyaluronic Peptide Serum';
    description = 'Sérum facial com Sodium DNA (PDRN), tripeptídeos e niacinamida, desenvolvido para hidratação e suporte cosmético de firmeza aparente.';
  } else if (p.id === 'prod-2') {
    brand = 'COSRX';
    name = 'Balancium Comfort Ceramide Cream';
    description = 'Creme nutritivo com ceramidas e extrato de centella asiatica para hidratação e conforto da pele sensível ou ressequida.';
    fornecedor = 'SilkRoad K-Beauty EU Distrib';
    origem_envio = 'Roterdão, Países Baixos (UE)';
  } else if (p.id === 'prod-3') {
    brand = 'Skin1004';
    name = 'Madagascar Centella Light Cleansing Oil';
    description = 'Óleo de limpeza botânico leve com óleo vegetal e centella asiatica que emulsiona suavemente para remoção de resíduos e proteção solar.';
  } else if (p.id === 'prod-4') {
    brand = 'Haruharu Wonder';
    name = 'Black Rice Pure Mineral Moisture Sunscreen SPF 50+';
    description = 'Emulsão solar facial de proteção diária FPS 50+ com filtros minerais e arroz negro fermentado para proteção contra radiação UV.';
  } else if (p.id === 'prod-5') {
    brand = 'Beauty of Joseon';
    name = 'Glow Serum: Propolis + Niacinamide';
    description = 'Sérum hidratante com extrato de própolis e niacinamida para conferir suavidade e aspeto luminoso à pele.';
  } else if (p.id === 'prod-6') {
    brand = 'COSRX';
    name = 'Pure Fit Cica Cream Gel';
    description = 'Gel creme refrescante com complexo de Centella Asiatica para hidratação leve e sensação de conforto.';
    fornecedor = 'SilkRoad K-Beauty EU Distrib';
    origem_envio = 'Roterdão, Países Baixos (UE)';
  }

  return {
    ...p,
    brand,
    name,
    description,
    badge: 'Novo',
    rating: 0,
    reviewCount: 0,
    stock: 0,
    stock_real: 0,
    prazo_min_dias: 3,
    prazo_max_dias: 6,
    fornecedor,
    origem_envio,
    modelo: 'pre_encomenda',
    wholesaleCost: p.wholesaleCost || (p.price * 0.42),
  };
});

fs.writeFileSync(serverProductsPath, JSON.stringify(updatedServerProducts, null, 2), 'utf8');
console.log('Successfully updated data/server_products.json with truth-based fields.');
