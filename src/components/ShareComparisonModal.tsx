import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export interface ShareComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProductName?: string;
  kBeautyProductName?: string;
  kBeautyBrand?: string;
  kBeautyPrice?: number;
  kBeautyImg?: string;
  skinType?: string;
  routineName?: string;
  shareUrl?: string;
  onExportPdf?: () => void;
}

export const ShareComparisonModal: React.FC<ShareComparisonModalProps> = ({
  isOpen,
  onClose,
  userProductName,
  kBeautyProductName = 'Barrier Comfort Cream',
  kBeautyBrand = 'SEOUL GLOW',
  kBeautyPrice,
  kBeautyImg,
  skinType = 'Mista / Equilibrada',
  routineName = 'Rotina Cosmética Glass Skin',
  shareUrl: customShareUrl,
  onExportPdf,
}) => {
  const { language, formatPrice } = useLanguage();
  const isPt = language === 'pt';
  const [copiedToast, setCopiedToast] = useState(false);

  if (!isOpen) return null;

  const appUrl = (import.meta as any).env?.VITE_APP_URL || '';
  const origin = typeof window !== 'undefined' ? window.location.origin : appUrl;
  const displayUserProduct = userProductName || (isPt ? 'Produto Atual' : 'Current Skincare Product');
  const encodedProduct = encodeURIComponent(displayUserProduct);
  const encodedKBeauty = encodeURIComponent(kBeautyProductName);

  const finalShareUrl =
    customShareUrl ||
    `${origin}/?compare=${encodedProduct}&kbeauty=${encodedKBeauty}&ref=share_comparison`;

  const shareTitle = isPt
    ? `Análise de Pele & Equivalente Coreano: ${displayUserProduct} vs. ${kBeautyProductName}`
    : `Skin Analysis & K-Beauty Equivalent: ${displayUserProduct} vs. ${kBeautyProductName}`;

  const shareText = isPt
    ? `Descobri o equivalente coreano K-Beauty para o meu creme (${displayUserProduct}) na Seoul Glow! O ${kBeautyProductName} oferece sensorial leve de rápida absorção e acabamento Glass Skin. Vê a análise e a rotina passo a passo aqui:`
    : `I found the Korean K-Beauty equivalent for my current product (${displayUserProduct}) at Seoul Glow! Check out the comparative analysis and personalized routine:`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(finalShareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = finalShareUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${shareText}\n\n`,
          url: finalShareUrl,
        });
      } catch (err) {
        // User canceled or share dialog closed
      }
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  // Social share intent links
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `✨ *Seoul Glow · Análise de Pele & Equivalente Coreano*\n\n` +
      `Fiz o paralelo entre o meu cuidado atual (*${displayUserProduct}*) e a alternativa K-Beauty (*${kBeautyProductName}*).\n\n` +
      `• Acabamento: Glass Skin com Centella & Ceramidas\n` +
      `• Tipo de pele: ${skinType}\n` +
      `• Rotina: ${routineName}\n\n` +
      `Podes ver a comparação detalhada e passo a passo aqui:\n${finalShareUrl}`
  )}`;

  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
    finalShareUrl
  )}&text=${encodeURIComponent(`${shareTitle}\n${shareText}`)}`;

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Encontrei o equivalente coreano para ${displayUserProduct} na Seoul Glow! 🇰🇷✨ Acabamento Glass Skin e fórmula aprovada na UE.`
  )}&url=${encodeURIComponent(finalShareUrl)}`;

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    finalShareUrl
  )}`;

  const emailSubject = encodeURIComponent(
    isPt ? `Análise de Pele Seoul Glow: ${displayUserProduct} vs. ${kBeautyProductName}` : shareTitle
  );
  const emailBody = encodeURIComponent(
    `${shareText}\n\n${finalShareUrl}\n\n(Partilhado via Seoul Glow · K-Beauty Portugal & UE)`
  );
  const mailtoUrl = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#12100E] border border-[#d4af37]/45 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative text-zinc-200 space-y-5 animate-scale-in-subtle max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          title={isPt ? 'Fechar' : 'Close'}
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Editorial Header */}
        <div className="space-y-1.5 pr-8">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4af37] font-bold bg-[#d4af37]/15 px-2.5 py-0.5 rounded border border-[#d4af37]/30">
              {isPt ? 'PARTILHA SEGURA · RGPD' : 'SECURE SHARE · PRIVACY SAFE'}
            </span>
            <span className="text-[10px] font-mono text-zinc-400">
              {isPt ? 'Sem Telemetria Facial' : 'No Facial Biometrics'}
            </span>
          </div>

          <h3 className="font-['Playfair_Display'] text-xl sm:text-2xl font-bold text-white">
            {isPt ? 'Partilhar Relatório de Comparação' : 'Share Comparison Report'}
          </h3>

          <p className="text-xs text-zinc-400 leading-relaxed">
            {isPt
              ? 'Partilhe a comparação entre o seu produto e o equivalente coreano com amigos ou consulte no seu telemóvel.'
              : 'Share your skincare comparison and Korean routine recommendation with friends or save it to your devices.'}
          </p>
        </div>

        {/* Visual Summary Card */}
        <div className="p-3.5 bg-zinc-950/90 border border-white/10 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400">
            <span>{isPt ? 'Resumo da Comparação' : 'Comparison Summary'}</span>
            <span className="text-[#d4af37] font-bold">SEOUL GLOW</span>
          </div>

          <div className="flex items-center gap-3">
            {kBeautyImg && (
              <img
                src={kBeautyImg}
                alt={kBeautyProductName}
                className="w-13 h-13 rounded-lg object-cover border border-[#d4af37]/30 shrink-0 bg-black"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-300 truncate">
                <span className="text-zinc-400 line-through truncate max-w-[42%]">{displayUserProduct}</span>
                <span className="material-symbols-outlined text-[14px] text-[#d4af37]">arrow_forward</span>
                <span className="font-bold text-[#d4af37] truncate">{kBeautyProductName}</span>
              </div>
              <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                {routineName} {kBeautyPrice ? `· ${formatPrice(kBeautyPrice)}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* 1-Click Copy Link Box */}
        <div className="space-y-2">
          <label className="block text-[11px] font-mono uppercase font-bold text-zinc-300">
            {isPt ? 'Ligação Direta para o Relatório' : 'Direct Link to Report'}
          </label>

          <div className="flex items-center gap-2 bg-black/70 border border-white/15 rounded-xl p-1.5 focus-within:border-[#d4af37] transition-colors">
            <input
              type="text"
              readOnly
              value={finalShareUrl}
              className="flex-1 bg-transparent border-none text-xs text-zinc-300 font-mono px-2 py-1 outline-hidden select-all"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                copiedToast
                  ? 'bg-emerald-500 text-black'
                  : 'bg-[#d4af37] hover:bg-[#c5a028] text-black active:scale-96'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {copiedToast ? 'check' : 'content_copy'}
              </span>
              <span>{copiedToast ? (isPt ? 'Copiado!' : 'Copied!') : isPt ? 'Copiar' : 'Copy'}</span>
            </button>
          </div>

          {copiedToast && (
            <p className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 animate-fadeIn">
              <span className="material-symbols-outlined text-[15px]">check_circle</span>
              <span>{isPt ? 'Ligação copiada para a área de transferência!' : 'Link copied to clipboard!'}</span>
            </p>
          )}
        </div>

        {/* Native Web Share Button (Mobile / AirDrop) */}
        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-850 text-[#d4af37] border border-[#d4af37]/40 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98"
          >
            <span className="material-symbols-outlined text-[18px]">share</span>
            <span>
              {isPt
                ? 'Partilha Direta do Dispositivo (AirDrop / Mensagens)'
                : 'Device Direct Share (AirDrop / Messages)'}
            </span>
          </button>
        )}

        {/* Social Media Sharing Buttons Grid */}
        <div className="space-y-2">
          <span className="block text-[10.5px] font-mono uppercase text-zinc-400 font-bold">
            {isPt ? 'Partilhar nas Redes Sociais & Mensagens' : 'Share on Social & Messaging'}
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-zinc-950/90 hover:bg-zinc-900 border border-white/10 hover:border-emerald-500/50 rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-950/80 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">chat</span>
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-emerald-400">
                WhatsApp
              </span>
            </a>

            {/* Telegram */}
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-zinc-950/90 hover:bg-zinc-900 border border-white/10 hover:border-sky-500/50 rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-sky-950/80 text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">send</span>
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-sky-400">
                Telegram
              </span>
            </a>

            {/* X / Twitter */}
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-zinc-950/90 hover:bg-zinc-900 border border-white/10 hover:border-white/40 rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="font-mono text-sm font-bold">𝕏</span>
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-white">
                X / Twitter
              </span>
            </a>

            {/* E-mail */}
            <a
              href={mailtoUrl}
              className="p-3 bg-zinc-950/90 hover:bg-zinc-900 border border-white/10 hover:border-[#d4af37]/50 rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-amber-950/80 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[18px]">mail</span>
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 group-hover:text-amber-400">
                E-mail
              </span>
            </a>
          </div>
        </div>

        {/* Export PDF Alternative in Share Dialog */}
        {onExportPdf && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
            <span className="text-zinc-400 text-[11px]">
              {isPt ? 'Prefere enviar um documento formal?' : 'Prefer sending a formal document?'}
            </span>
            <button
              type="button"
              onClick={() => {
                onExportPdf();
                onClose();
              }}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-[#d4af37] border border-[#d4af37]/30 rounded-xl font-mono text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
            >
              <span className="material-symbols-outlined text-[15px]">picture_as_pdf</span>
              <span>{isPt ? 'Descarregar PDF' : 'Download PDF'}</span>
            </button>
          </div>
        )}

        {/* Permanent RGPD Guarantee Footer */}
        <p className="pt-2 border-t border-white/10 text-[10px] text-zinc-400 leading-relaxed text-center font-mono">
          {isPt
            ? 'Proteção de Privacidade RGPD: Nenhuma fotografia facial, identificador biométrico ou dados pessoais sensíveis são partilhados. Apenas a comparação de produto e a rotina são transmitidas.'
            : 'GDPR Privacy Protection: No facial photos, biometrics, or personal telemetry are shared. Only product comparison references and routine steps are transmitted.'}
        </p>
      </div>
    </div>
  );
};
