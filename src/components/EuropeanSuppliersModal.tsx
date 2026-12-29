import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface EuropeanSuppliersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EUSupplier {
  id: string;
  name: string;
  country: string;
  flag: string;
  warehouseCity: string;
  leadTimeToPortugal: string;
  minOrder: string;
  freeShippingThreshold?: string;
  statusCPNP: string;
  brands: string[];
  strengths: string[];
  website: string;
  email: string;
  notes: {
    pt: string;
    es: string;
    en: string;
  };
}

const EU_LEGAL_SUPPLIERS: EUSupplier[] = [
  {
    id: 'tradegate',
    name: 'Tradegate to Europe S.L.',
    country: 'Espanha',
    flag: '🇪🇸',
    warehouseCity: 'Madrid (Armazém Central)',
    leadTimeToPortugal: '24 a 72 horas (Península Ibérica)',
    minOrder: 'Sem MOQ fixo rígido (B2B Atacado)',
    freeShippingThreshold: 'Portes Grátis para Portugal Continental > 600€',
    statusCPNP: '100% Legalizado UE • Notificação CPNP & Distribuição Oficial',
    brands: [
      'COSRX', 'Beauty of Joseon', 'Haruharu Wonder', 'Some By Mi', 
      'Benton', 'TONYMOLY', 'SKINMISO', 'Esfolio', 'Purito', 'Pyunkang Yul', 
      'Mizon', 'Holika Holika', 'Coxir', 'G9SKIN'
    ],
    strengths: [
      'Envio ultra-rápido para Portugal (24-72h)',
      'Mais de 50 marcas coreanas oficiais',
      'Portes grátis acima de €600',
      'Faturação com IVA intracomunitário (Espanha ➔ Portugal)'
    ],
    website: 'https://b2b.tradegate.es/',
    email: 'info@tradegate.es',
    notes: {
      pt: 'Distribuidor espanhol B2B. Exige contacto direto, validação de CPNP e registo comercial com NIF antes de qualquer encomenda.',
      es: 'Distribuidor español B2B. Requiere contacto directo, validación de CPNP y registro comercial con CIF/VAT.',
      en: 'Spanish B2B distributor. Requires direct verification, CPNP documentation check, and commercial VAT registration.'
    }
  },
  {
    id: 'qudo',
    name: 'Qudo Beauty',
    country: 'Romênia (Hub UE)',
    flag: '🇷🇴',
    warehouseCity: 'Bucareste (Armazém Europeu)',
    leadTimeToPortugal: '3 a 5 dias úteis (DHL/DPD Express)',
    minOrder: '€300 (MOA Baixo - Ideal para Testes)',
    statusCPNP: 'Verificado • Registrado no CPNP com Lote & PIF',
    brands: [
      'Anua', 'Beauty of Joseon', 'Skin1004', 'Round Lab', 
      'TirTir', 'Torriden', 'Medicube', 'Haruharu Wonder'
    ],
    strengths: [
      'Pedido mínimo de apenas €300',
      '1.800+ produtos K-Beauty em estoque imediato',
      'Foco em cosméticos virais do TikTok e Instagram',
      'Documentação CPNP fornecida para revendedores'
    ],
    website: 'https://qudobeauty.com/b2b',
    email: 'b2b@qudobeauty.com',
    notes: {
      pt: 'Excelente para quem quer começar pequeno sem empatar muito capital: pedido mínimo de apenas 300€ e marcas que mais vendem no momento (Anua, Skin1004, TirTir).',
      es: 'Excelente para comenzar con poco capital: pedido mínimo de solo 300€ y marcas virales (Anua, Skin1004, TirTir).',
      en: 'Great low-capital entry point: minimum order of only €300 and immediate access to viral trending SKUs.'
    }
  },
  {
    id: 'kss',
    name: 'Korean Skincare Supply (KSS)',
    country: 'Holanda',
    flag: '🇳🇱',
    warehouseCity: 'Rotterdam (Porto Europeu)',
    leadTimeToPortugal: '3 a 4 dias úteis',
    minOrder: '€350 (MOA Baixo)',
    statusCPNP: 'Totalmente Regularizado • Pessoa Responsável (RP) na UE',
    brands: [
      'Purito', "I'm From", 'Klairs', 'Dr. Althea', 
      'Beauty of Joseon', 'Isntree', 'Tocobo'
    ],
    strengths: [
      'Curadoria 100% vegana, hipoalergênica e clean',
      'Rótulos com Pessoa Responsável (RP) na UE',
      'Envio expresso a partir do porto de Rotterdam',
      'Materiais de marketing para lojistas'
    ],
    website: 'https://koreanskincaresupply.eu',
    email: 'wholesale@koreanskincaresupply.eu',
    notes: {
      pt: 'Focado no segmento de pele sensível, Glass Skin e cosméticos veganos limpos. Muito respeitado na UE pela conformidade rigorosa dos rótulos.',
      es: 'Especializado en piel sensible, Glass Skin y cosméticos veganos limpios con estricto cumplimiento legal europeo.',
      en: 'Specialized in sensitive skin, Glass Skin, and clean vegan K-Beauty with verified EU Responsible Person labels.'
    }
  },
  {
    id: 'baekho',
    name: 'Baekho Beauty',
    country: 'Bélgica',
    flag: '🇧🇪',
    warehouseCity: 'Arlon (Hub Central UE)',
    leadTimeToPortugal: '3 a 5 dias úteis',
    minOrder: '€400',
    statusCPNP: 'Distribuidores Autorizados • CPNP Completo',
    brands: [
      'VT Cosmetics (Reedle Shot)', 'Tirtir', 'Medicube', 
      'Torriden', 'Abib', 'Anua'
    ],
    strengths: [
      'Especialista nas maiores novidades em microagulhamento botânico',
      'Estoque pronto para envio dentro do espaço Schengen',
      'Preços competitivos para caixas fechadas'
    ],
    website: 'https://baekhobeauty.com',
    email: 'info@baekhobeauty.com',
    notes: {
      pt: 'Distribuidor referência para os produtos mais avançados de Seul, incluindo a febre do VT Reedle Shot com espículas marinhas.',
      es: 'Distribuidor referencia para las tendencias más avanzadas de Seúl, incluyendo el VT Reedle Shot.',
      en: 'Key distributor for advanced biotechnology trends like Reedle Shot micro-spicules and clinical cushions.'
    }
  },
  {
    id: 'silicon2',
    name: 'Silicon2 Europe B2B (StyleKorean)',
    country: 'Alemanha / Holanda',
    flag: '🇩🇪',
    warehouseCity: 'Frankfurt / Rotterdam',
    leadTimeToPortugal: '3 a 5 dias úteis',
    minOrder: '€500',
    statusCPNP: 'Líder Global • Registros CPNP & Certificações Cosméticas',
    brands: [
      'COSRX', 'Beauty of Joseon', 'Innisfree', 'Laneige', 
      'Sulwhasoo', 'Round Lab', 'Peripera', 'Rom&nd', '200+ marcas'
    ],
    strengths: [
      'O maior distribuidor de cosméticos coreanos do planeta',
      'Armazém central na Europa para entrega sem desembaraço aduaneiro',
      'Acesso direto aos lançamentos que saem na Coreia do Sul',
      'Tabelas de atacado oficiais por escala'
    ],
    website: 'https://stylekorean.com',
    email: 'wholesale@silicon2.net',
    notes: {
      pt: 'A gigante que abastece as principais lojas do mundo. Quando o seu volume de vendas crescer, a Silicon2 oferece as melhores margens de escala.',
      es: 'El gigante que abastece a las principales tiendas mundiales. Excelente para márgenes por volumen.',
      en: 'The global powerhouse supplying major retailers worldwide. Offers unmatched volume scale once sales ramp up.'
    }
  },
  {
    id: 'bigbuy',
    name: 'BigBuy Europe B2B',
    country: 'Espanha',
    flag: '🇪🇸',
    warehouseCity: 'Valência (Espanha)',
    leadTimeToPortugal: '24 a 48 horas',
    minOrder: 'Sem pedido mínimo obrigatório (Permite 1 unidade / Dropshipping)',
    statusCPNP: 'Operador Logístico Europeu • Produtos em Livre Circulação',
    brands: ['COSRX', 'Holika Holika', 'Missha', 'TonyMoly', 'Etude House'],
    strengths: [
      'Entrega em 24/48h em Portugal Continental',
      'Possibilidade de comprar unidades avulsas para teste',
      'Faturação espanhola com NIF intracomunitário',
      'Integração com plataformas de e-commerce'
    ],
    website: 'https://bigbuy.eu',
    email: 'b2b@bigbuy.eu',
    notes: {
      pt: 'Opção rápida na Península Ibérica para complementar catálogo ou enviar pedidos de teste sem exigir estoque grande.',
      es: 'Opción rápida en la Península Ibérica para probar catálogo sin inversión previa.',
      en: 'Iberian logistics partner for test units and verified inventory.'
    }
  }
];

export const EuropeanSuppliersModal: React.FC<EuropeanSuppliersModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { language } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'fast_pt' | 'low_moq'>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<EUSupplier | null>(EU_LEGAL_SUPPLIERS[0]);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredSuppliers = EU_LEGAL_SUPPLIERS.filter((s) => {
    if (filter === 'fast_pt') {
      return s.country === 'Espanha' || s.leadTimeToPortugal.includes('24');
    }
    if (filter === 'low_moq') {
      return s.minOrder.includes('300') || s.minOrder.includes('350') || s.minOrder.includes('Sem');
    }
    return true;
  });

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-zinc-950 rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl border border-[#d4af37]/40 relative text-zinc-300 animate-scaleIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 rounded-full hover:bg-zinc-900 cursor-pointer transition-colors z-20"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>

        {/* Header */}
        <div className="border-b border-white/10 pb-5 mb-6 pr-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-mono font-bold border border-emerald-500/30 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px]">verified</span>
              {language === 'pt' ? 'REGULAMENTO (CE) Nº 1223/2009 • CPNP UE' : language === 'es' ? 'REGLAMENTO (CE) Nº 1223/2009 • CPNP UE' : 'EU COSMETICS REGULATION (EC) 1223/2009'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#d4af37]/15 text-[#d4af37] text-[11px] font-mono font-bold border border-[#d4af37]/30 hidden sm:inline-flex">
              {language === 'pt' ? 'Estoque na Europa • Sem Alfândega' : language === 'es' ? 'Stock en Europa • Sin Aduana' : 'EU Warehouse Stock • No Customs'}
            </span>
          </div>

          <h2 className="font-['Playfair_Display'] text-[24px] sm:text-[30px] font-bold text-white leading-tight">
            {language === 'pt' 
              ? 'Fornecedores de K-Beauty Legalizados na Europa'
              : language === 'es'
              ? 'Proveedores de K-Beauty Legalizados en Europa'
              : 'Verified Legal European K-Beauty Distributors'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            {language === 'pt'
              ? 'Lista verificada de distribuidores com armazéns intra-UE, documentação de conformidade (CPNP e Pessoa Responsável) prontos para revenda imediata em Portugal, Espanha e União Europeia.'
              : language === 'es'
              ? 'Lista verificada de distribuidores con almacenes intra-UE, CPNP y Persona Responsable para venta inmediata en la Unión Europea.'
              : 'Verified directory of distributors with intra-EU warehouses, CPNP notification, and Responsible Person ready for immediate resale.'}
          </p>
        </div>

        {/* Quick Legal Notice Pill */}
        <div className="mb-6 p-3.5 bg-zinc-900/90 rounded-xl border border-white/10 text-xs text-zinc-300 flex items-start gap-3">
          <span className="material-symbols-outlined text-[#d4af37] text-[20px] shrink-0 mt-0.5">policy</span>
          <div>
            <strong className="text-white block font-mono text-[11px] uppercase mb-0.5">
              {language === 'pt' ? 'Regra de Ouro para Vender Cosméticos em Portugal & UE:' : language === 'es' ? 'Regla de Oro para Vender Cosméticos en la UE:' : 'Golden Rule for EU Cosmetic Sales:'}
            </strong>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              {language === 'pt'
                ? 'Ao comprar destes distribuidores já sediados na UE, os produtos já possuem CPNP e circulam livremente no mercado único europeu. A sua empresa não precisa atuar como importador primário nem registrar novos PIF do zero, bastando cumprir os requisitos de rotulagem e faturação.'
                : language === 'es'
                ? 'Al comprar de estos distribuidores en la UE, los productos ya cuentan con CPNP y circulan libremente en el mercado europeo sin pagar aduanas adicionales.'
                : 'Purchasing from these EU-based distributors means items already hold CPNP notifications and circulate freely under the Single Market without import customs.'}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'all'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white'
            }`}
          >
            {language === 'pt' ? 'Todos os Fornecedores (6)' : language === 'es' ? 'Todos los Proveedores (6)' : 'All Distributors (6)'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('fast_pt')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'fast_pt'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white'
            }`}
          >
            ⚡ {language === 'pt' ? 'Entrega 24-72h Portugal (Espanha)' : language === 'es' ? 'Entrega 24-72h Península' : '24-72h Express Iberian Transit'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('low_moq')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'low_moq'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white'
            }`}
          >
            🏷️ {language === 'pt' ? 'Baixo Pedido Mínimo (≤ €350)' : language === 'es' ? 'Bajo Pedido Mínimo (≤ €350)' : 'Low MOA (≤ €350)'}
          </button>
        </div>

        {/* Suppliers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {filteredSuppliers.map((supp) => {
            const isSelected = selectedSupplier?.id === supp.id;
            return (
              <div
                key={supp.id}
                onClick={() => setSelectedSupplier(supp)}
                className={`p-4 rounded-xl border transition-all cursor-pointer text-left flex flex-col justify-between ${
                  isSelected
                    ? 'bg-zinc-900/90 border-[#d4af37] ring-1 ring-[#d4af37]/40 shadow-lg'
                    : 'bg-zinc-900/50 border-white/10 hover:border-white/30 hover:bg-zinc-900/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{supp.flag}</span>
                      <h3 className="font-bold text-white text-sm">{supp.name}</h3>
                    </div>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800 shrink-0">
                      CPNP OK
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 mb-2">
                    📍 <strong className="text-zinc-300">{supp.warehouseCity}</strong>
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-3 bg-zinc-950/70 p-2.5 rounded-lg border border-white/5">
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">
                        {language === 'pt' ? 'Prazo Portugal:' : language === 'es' ? 'Plazo Portugal:' : 'Portugal Transit:'}
                      </span>
                      <strong className="text-amber-400">{supp.leadTimeToPortugal}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">
                        {language === 'pt' ? 'Pedido Mínimo:' : language === 'es' ? 'Pedido Mínimo:' : 'Min Order:'}
                      </span>
                      <strong className="text-white">{supp.minOrder}</strong>
                    </div>
                  </div>

                  <div className="space-y-1 mb-3">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase block">
                      {language === 'pt' ? 'Marcas em Destaque:' : language === 'es' ? 'Marcas Principales:' : 'Key Brands:'}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {supp.brands.slice(0, 5).map((b, idx) => (
                        <span key={idx} className="text-[10px] bg-white/5 text-zinc-300 px-2 py-0.5 rounded border border-white/10 font-mono">
                          {b}
                        </span>
                      ))}
                      {supp.brands.length > 5 && (
                        <span className="text-[10px] text-[#d4af37] px-1.5 py-0.5 font-mono">
                          +{supp.brands.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                  <a
                    href={supp.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs text-[#d4af37] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>{language === 'pt' ? 'Abrir Portal B2B' : language === 'es' ? 'Abrir Portal B2B' : 'Open B2B Portal'}</span>
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyEmail(supp.email);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-white px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[13px]">content_copy</span>
                    <span>{copiedEmail === supp.email ? (language === 'pt' ? 'Copiado!' : 'Copied!') : supp.email}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Supplier Deep Dive */}
        {selectedSupplier && (
          <div className="p-4 bg-zinc-900 rounded-xl border border-[#d4af37]/40 text-xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <span>{selectedSupplier.flag}</span>
                <span>{selectedSupplier.name}</span>
                <span className="text-zinc-500 font-normal">— {selectedSupplier.country}</span>
              </h4>
              {selectedSupplier.freeShippingThreshold && (
                <span className="text-[10px] bg-[#d4af37]/20 text-[#d4af37] px-2 py-0.5 rounded font-mono font-bold border border-[#d4af37]/30">
                  {selectedSupplier.freeShippingThreshold}
                </span>
              )}
            </div>

            <p className="text-zinc-300 leading-relaxed mb-3">
              {language === 'pt' 
                ? selectedSupplier.notes.pt 
                : language === 'es' 
                ? selectedSupplier.notes.es 
                : selectedSupplier.notes.en}
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={selectedSupplier.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase tracking-wider rounded-xl text-center flex items-center justify-center gap-1.5 shadow-md"
              >
                <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                <span>{language === 'pt' ? 'Criar Conta de Revendedor / Ver Preços Atacado' : language === 'es' ? 'Crear Cuenta Mayorista' : 'Register Wholesale Account'}</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
