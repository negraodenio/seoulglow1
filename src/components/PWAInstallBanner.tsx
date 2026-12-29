import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

export const PWAInstallBanner: React.FC = () => {
  const { language } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode
    const isStandaloneMode = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(isStandaloneMode);

    // Check if iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstallable(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  if (isStandalone || dismissed || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 bg-zinc-900/95 backdrop-blur-xl border border-[#d4af37]/40 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3 text-zinc-200 animate-slideUp">
        <div className="flex items-center gap-3">
          <BrandLogo variant="icon" size="sm" />
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{language === 'pt' ? 'App Seoul Glow' : language === 'es' ? 'App Seoul Glow' : 'Seoul Glow App'}</span>
              <span className="text-[9px] font-mono bg-[#d4af37]/20 text-[#d4af37] px-1.5 py-0.2 rounded font-bold">
                PWA
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 line-clamp-1">
              {language === 'pt' 
                ? 'Instale no telemóvel para acesso rápido'
                : language === 'es'
                ? 'Instala en tu móvil para acceso rápido'
                : 'Install on mobile for fast instant access'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-1.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">install_mobile</span>
            <span>{language === 'pt' ? 'Instalar' : language === 'es' ? 'Instalar' : 'Install'}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            title="Fechar"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>

      {/* iOS Safari Instructions Modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-zinc-900 border border-[#d4af37]/40 rounded-2xl p-5 max-w-sm w-full text-zinc-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-[#d4af37]">phone_iphone</span>
                {language === 'pt' ? 'Instalar no iPhone / iPad' : language === 'es' ? 'Instalar en iPhone / iPad' : 'Install on iPhone / iPad'}
              </h3>
              <button onClick={() => setShowIOSModal(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            
            <p className="text-xs text-zinc-300">
              {language === 'pt'
                ? 'Para instalar este aplicativo no seu ecrã principal:'
                : language === 'es'
                ? 'Para instalar esta aplicación en tu pantalla de inicio:'
                : 'To install this application on your home screen:'}
            </p>

            <ol className="space-y-2.5 text-xs text-zinc-300">
              <li className="flex items-center gap-2.5 bg-zinc-800/60 p-2.5 rounded-xl border border-white/5">
                <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] font-bold flex items-center justify-center text-[10px] shrink-0">1</span>
                <span>
                  {language === 'pt'
                    ? 'Toque no botão de Compartilhar no Safari (ícone com seta para cima)'
                    : language === 'es'
                    ? 'Toca el botón Compartir en Safari (icono con flecha hacia arriba)'
                    : 'Tap the Share button in Safari (box with upward arrow)'}
                </span>
              </li>
              <li className="flex items-center gap-2.5 bg-zinc-800/60 p-2.5 rounded-xl border border-white/5">
                <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] font-bold flex items-center justify-center text-[10px] shrink-0">2</span>
                <span>
                  {language === 'pt'
                    ? 'Selecione "Adicionar à Tela de Início"'
                    : language === 'es'
                    ? 'Selecciona "Añadir a la pantalla de inicio"'
                    : 'Select "Add to Home Screen"'}
                </span>
              </li>
              <li className="flex items-center gap-2.5 bg-zinc-800/60 p-2.5 rounded-xl border border-white/5">
                <span className="w-5 h-5 rounded-full bg-[#d4af37]/20 text-[#d4af37] font-bold flex items-center justify-center text-[10px] shrink-0">3</span>
                <span>
                  {language === 'pt'
                    ? 'Toque em "Adicionar" no canto superior direito'
                    : language === 'es'
                    ? 'Toca "Añadir" en la esquina superior derecha'
                    : 'Tap "Add" in the top right corner'}
                </span>
              </li>
            </ol>

            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full py-2.5 bg-[#d4af37] hover:bg-[#c5a028] text-black font-bold text-xs uppercase rounded-xl cursor-pointer"
            >
              {language === 'pt' ? 'Entendido' : language === 'es' ? 'Entendido' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
