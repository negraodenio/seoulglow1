import React, { useState } from 'react';
import { AcquisitionStrategy, ApprovalRecord } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface HumanApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (record: ApprovalRecord) => void;
  initialData?: {
    productName: string;
    supplierName: string;
    quantity: number;
    capitalRequired: number;
    strategy: AcquisitionStrategy;
    actionType?: 'BUY_MICRO_STOCK' | 'REQUEST_WHOLESALE' | 'DIRECT_KOREA_NEGOTIATION' | 'TEST_SAMPLE' | 'AVOID';
  };
}

export const HumanApprovalModal: React.FC<HumanApprovalModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialData,
}) => {
  const { language } = useLanguage();
  const [approverName, setApproverName] = useState('Store Owner (Admin)');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !initialData) return null;

  const handleApprove = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const record: ApprovalRecord = {
        id: `app-${Date.now()}`,
        actionType: initialData.actionType || (initialData.strategy === 'TEST FIRST' ? 'TEST_SAMPLE' : 'BUY_MICRO_STOCK'),
        productName: initialData.productName,
        supplierName: initialData.supplierName,
        quantity: initialData.quantity,
        capitalRequired: initialData.capitalRequired,
        approvedBy: approverName,
        approvedAt: new Date().toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        status: 'APPROVED',
        notes: notes.trim() || undefined,
      };

      onConfirm(record);
      setIsProcessing(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-white/10 relative text-zinc-300 animate-scaleIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-zinc-800 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">verified_user</span>
          </div>
          <div>
            <span className="text-[10px] font-mono font-semibold uppercase text-emerald-400 tracking-wider">
              {language === 'pt' ? 'Autorização de Aquisição' : 'Human Authorization Gate'}
            </span>
            <h3 className="font-['Playfair_Display'] text-[22px] font-bold text-white">
              {language === 'pt' ? 'Aprovação de Compra & Sourcing' : 'Approve Sourcing Order'}
            </h3>
          </div>
        </div>

        {/* Order Details Card */}
        <div className="bg-zinc-800/80 rounded-xl p-4 border border-white/10 space-y-3 text-xs mb-5">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-zinc-400">{language === 'pt' ? 'Produto / Ativo' : 'Product / Active'}:</span>
            <strong className="text-white font-medium">{initialData.productName}</strong>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-zinc-400">{language === 'pt' ? 'Fornecedor Designado' : 'Assigned Supplier'}:</span>
            <strong className="text-[#d4af37] font-medium">{initialData.supplierName}</strong>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-zinc-400">{language === 'pt' ? 'Estratégia' : 'Strategy'}:</span>
            <span className="px-2 py-0.5 rounded font-mono font-semibold text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-700/40">
              {initialData.strategy}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-zinc-400">{language === 'pt' ? 'Quantidade' : 'Quantity'}:</span>
            <strong className="text-white font-mono">{initialData.quantity} units</strong>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-zinc-300 font-semibold">{language === 'pt' ? 'Capital Necessário (Comprometimento)' : 'Capital Required'}:</span>
            <strong className="text-emerald-400 text-sm font-mono font-bold">€{initialData.capitalRequired.toLocaleString()}</strong>
          </div>
        </div>

        {/* Inputs */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
              {language === 'pt' ? 'Autorizado Por (Responsável)' : 'Authorized By (Owner/Manager)'}
            </label>
            <input
              type="text"
              value={approverName}
              onChange={(e) => setApproverName(e.target.value)}
              className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#d4af37]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
              {language === 'pt' ? 'Notas / Instruções Especiais de Envio' : 'Audit Notes & Logistics Instructions'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'pt' ? 'Ex: Envio aéreo expresso via Schiphol, solicitar lote recente com validade > 2 anos.' : 'e.g., Fast air freight to Rotterdam, verify CPNP batch certificate.'}
              className="w-full bg-zinc-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer border border-white/10 transition-colors"
          >
            {language === 'pt' ? 'Cancelar' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={isProcessing}
            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 cursor-pointer transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            {isProcessing 
              ? (language === 'pt' ? 'Gravando Aprovação...' : 'Authorizing...')
              : (language === 'pt' ? 'Aprovar Compra' : 'Confirm Purchase')}
          </button>
        </div>
      </div>
    </div>
  );
};
