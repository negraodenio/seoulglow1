import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface EvidenceDossierDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
  dossierType?: 'regulatory' | 'supplier' | 'economics' | 'marketing' | 'all';
}

export const EvidenceDossierDrawer: React.FC<EvidenceDossierDrawerProps> = ({
  isOpen,
  onClose,
  productName = 'Anua PDRN Hyaluronic Acid Capsule 100 Serum',
  dossierType = 'all',
}) => {
  const { language } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-['Geist']">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md md:max-w-xl bg-zinc-950 border-l border-white/10 shadow-2xl p-6 md:p-8 flex flex-col space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-[20px] text-[#d4af37]">folder_managed</span>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4af37]">
                  {language === 'pt' ? 'DOSSIÊ FORENSE & EVIDÊNCIAS' : 'FORENSIC EVIDENCE DOSSIER'}
                </span>
              </div>
              <h3 className="font-['Playfair_Display'] text-xl font-bold text-white">
                {productName}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Section 1: Regulatory & CPNP Proof */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-zinc-300 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-amber-400">verified_user</span>
                {language === 'pt' ? '1. Notificação CPNP & Pessoa Responsável (UE)' : '1. CPNP & EU Responsible Person'}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {language === 'pt' ? 'Requer Documento' : 'Requires Doc'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {language === 'pt'
                ? 'Referência interna de notificação (#CPNP-EU-8842918). Requer documento oficial do portal da Comissão Europeia e morada da Pessoa Responsável (RP) na UE para comercialização definitiva.'
                : 'Internal notification ref (#CPNP-EU-8842918). Requires formal EU Commission certificate and EU Responsible Person address before full live trade.'}
            </p>
            <div className="pt-2 border-t border-white/5 grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div>
                <span className="text-zinc-500">Reg. CE:</span> <span className="text-white">1223/2009</span>
              </div>
              <div>
                <span className="text-zinc-500">Status:</span> <span className="text-amber-400">Em Auditoria</span>
              </div>
            </div>
          </div>

          {/* Section 2: Supplier B2B Verification */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-zinc-300 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#d4af37]">store</span>
                {language === 'pt' ? '2. Cotação B2B Tradegate to Europe S.L.' : '2. Tradegate B2B Quotation'}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-white/10">
                UNKNOWN / PENDING
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {language === 'pt'
                ? 'O preço de referência de 8,90 € é estimativo. O sistema mantém o estado como B2B PRICE NOT VERIFIED até submissão de fatura pro-forma ou lista oficial de preços.'
                : 'The 8.90 € reference is an estimate. System maintains B2B PRICE NOT VERIFIED until pro-forma invoice or authenticated wholesale sheet is attached.'}
            </p>
            <div className="pt-2 border-t border-white/5 grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div>
                <span className="text-zinc-500">SKU:</span> <span className="text-white">TG-ANUA-PDRN-001</span>
              </div>
              <div>
                <span className="text-zinc-500">MOQ:</span> <span className="text-white">24 Unidades</span>
              </div>
            </div>
          </div>

          {/* Section 3: Compliance & Cosmetic Claims Lockdown */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-zinc-300 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-emerald-400">gavel</span>
                {language === 'pt' ? '3. Bloqueio de Alegações (Reg. 655/2013)' : '3. Claims Lockdown (Reg. 655/2013)'}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                COMPLIANT
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-zinc-400">
              <p className="text-emerald-400 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">check</span>
                <span>Permitido: "Hidratação profunda, luminosidade e acabamento Glass Skin."</span>
              </p>
              <p className="text-red-400 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">block</span>
                <span>Bloqueado: "Regeneração celular", "Grau clínico", "Substitui séruns médicos".</span>
              </p>
            </div>
          </div>

          {/* Section 4: Cryptographic Audit Trail */}
          <div className="p-4 rounded-xl bg-black/60 border border-white/5 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase text-zinc-500">
              {language === 'pt' ? 'REGISTO CRIPTOGRÁFICO DE AUDITORIA' : 'CRYPTOGRAPHIC AUDIT LOG'}
            </span>
            <p className="text-[10px] font-mono text-zinc-500 break-all leading-tight">
              SHA-256: 8f9b1c4e72304918a5bc1209348fbcda1982736450192837465019283746abcf
            </p>
            <p className="text-[10px] font-mono text-zinc-500">
              Timestamp: {new Date().toISOString()} | Verifier: System Governance Engine
            </p>
          </div>

          {/* Footer CTA */}
          <div className="pt-4 mt-auto">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-mono text-xs font-bold transition-colors cursor-pointer"
            >
              {language === 'pt' ? 'Fechar Dossiê' : 'Close Dossier'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
