import React from 'react';
import { useLanguage, Language } from '../context/LanguageContext';

interface LanguageToggleProps {
  variant?: 'compact' | 'full' | 'pill' | 'badge';
  className?: string;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { language, setLanguage } = useLanguage();

  const options: { id: Language; flag: string; label: string; short: string; title: string }[] = [
    { id: 'pt', flag: '🇵🇹', label: 'Português', short: 'PT', title: 'Português (Portugal / Brasil)' },
    { id: 'en', flag: '🇬🇧', label: 'English', short: 'EN', title: 'English (US / Global)' },
    { id: 'es', flag: '🇪🇸', label: 'Español', short: 'ES', title: 'Español (España / Latam)' },
  ];

  if (variant === 'pill') {
    return (
      <div
        id="language-toggle-pill"
        className={`inline-flex items-center bg-zinc-900/95 border border-[#d4af37]/40 rounded-full p-1 shadow-lg backdrop-blur-md ${className}`}
      >
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            id={`btn-lang-${opt.id}-pill`}
            onClick={() => setLanguage(opt.id)}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold tracking-wider transition-all cursor-pointer ${
              language === opt.id
                ? 'bg-[#d4af37] text-black shadow-md font-extrabold scale-105'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80'
            }`}
            title={opt.title}
          >
            <span className="text-[12px] sm:text-[13px]">{opt.flag}</span>
            <span>{opt.short}</span>
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div id="language-toggle-full" className={`grid grid-cols-3 gap-1.5 p-1.5 bg-zinc-900 border border-white/10 rounded-xl ${className}`}>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            id={`btn-lang-${opt.id}-full`}
            onClick={() => setLanguage(opt.id)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              language === opt.id
                ? 'bg-[#d4af37] text-black font-bold shadow-xs'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <span>{opt.flag}</span>
            <span className="truncate">{opt.label}</span>
          </button>
        ))}
      </div>
    );
  }

  // Default compact switch (clean, prominent, easy to spot)
  return (
    <div
      id="language-toggle-compact"
      className={`inline-flex items-center border border-[#d4af37]/40 rounded-lg p-1 bg-zinc-950/90 shadow-sm text-xs font-mono backdrop-blur-xs ${className}`}
    >
      {options.map((opt, i) => (
        <React.Fragment key={opt.id}>
          {i > 0 && <span className="text-zinc-600 px-0.5 font-sans">|</span>}
          <button
            type="button"
            id={`btn-lang-${opt.id}`}
            onClick={() => setLanguage(opt.id)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
              language === opt.id
                ? 'bg-[#d4af37] text-black shadow-xs'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
            title={opt.title}
          >
            <span className="text-[11px]">{opt.flag}</span>
            <span>{opt.short}</span>
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};
