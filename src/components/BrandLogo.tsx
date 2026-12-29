import React, { useState } from 'react';
import seoulGlowEmblem from '../assets/images/seoul_glow_emblem_1792791856262.jpg';

export interface BrandLogoProps {
  variant?: 'primary' | 'horizontal' | 'compact' | 'icon' | 'monochrome';
  theme?: 'dark' | 'light' | 'auto';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  subtitleText?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  showSubtitle = true,
  subtitleText = 'MAISON K-BEAUTY · SEOUL',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const dimensions = {
    sm: {
      medallion: 'w-9 h-9',
      svgSize: 'w-5 h-5',
      text: 'text-[15.5px] sm:text-[17px]',
      sub: 'text-[8px]',
      space: 'gap-2.5',
    },
    md: {
      medallion: 'w-11 h-11',
      svgSize: 'w-6 h-6',
      text: 'text-[20px]',
      sub: 'text-[9px]',
      space: 'gap-3',
    },
    lg: {
      medallion: 'w-14 h-14',
      svgSize: 'w-8 h-8',
      text: 'text-[26px]',
      sub: 'text-[10px]',
      space: 'gap-3.5',
    },
    xl: {
      medallion: 'w-20 h-20',
      svgSize: 'w-11 h-11',
      text: 'text-[34px]',
      sub: 'text-[11px]',
      space: 'gap-4',
    },
  }[size];

  const isLight = theme === 'light';
  const isMono = variant === 'monochrome';

  const textColor = isMono
    ? isLight
      ? 'text-zinc-900'
      : 'text-[#F5F1EA]'
    : isLight
      ? 'text-[#141210]'
      : 'text-[#F5F1EA]';

  const subtitleColor = isMono
    ? 'text-zinc-400'
    : isLight
      ? 'text-[#8C6D3B]'
      : 'text-[#C9A96E]';

  const bezelClasses = isLight
    ? 'bg-[#0C0B0A] border-[#8C6D3B]/45 shadow-sm'
    : 'bg-[#0C0B0A] border-[#C9A96E]/35 shadow-[0_0_20px_rgba(201,169,110,0.12)]';

  // Vector fallback mirroring the sculpted lunar crescent + botanical dewdrop emblem
  const FallbackVector = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions.svgSize} shrink-0`}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" stroke="#C9A96E" strokeWidth="1.2" strokeOpacity="0.65" />
      <path
        d="M27.5 15.5C18.8 18.8 14.5 28.8 18.2 38.2C21.9 47.6 32.5 51.8 41.8 47.2C45.2 45.5 47.8 42.8 49.4 39.5C45.6 43.4 39.8 45.2 34.1 43.8C26.4 41.9 21.8 34.1 23.7 26.4C24.4 23.2 25.8 18.9 27.5 15.5Z"
        fill="url(#sg-lunar-gold)"
      />
      <path
        d="M33.5 18.5C33.5 18.5 24.5 29.2 24.5 35.6C24.5 40.6 28.5 44.5 33.5 44.5C38.5 44.5 42.5 40.6 42.5 35.6C42.5 29.2 33.5 18.5 33.5 18.5Z"
        fill="url(#sg-dew-gold)"
      />
      <path
        d="M33.5 44.5C34.2 38.6 37.8 34.6 41.2 31.8"
        stroke="#0C0B0A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="sg-lunar-gold" x1="17" y1="16" x2="48" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5E7C6" />
          <stop offset="0.5" stopColor="#C9A96E" />
          <stop offset="1" stopColor="#8F6F3E" />
        </linearGradient>
        <linearGradient id="sg-dew-gold" x1="33.5" y1="18.5" x2="33.5" y2="44.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FAF1DC" />
          <stop offset="0.55" stopColor="#D4B57B" />
          <stop offset="1" stopColor="#9E7D47" />
        </linearGradient>
      </defs>
    </svg>
  );

  const EmblemMark = (
    <span
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 border transition-all duration-500 group-hover:border-[#C9A96E]/65 group-hover:scale-[1.03] ${bezelClasses} ${dimensions.medallion}`}
    >
      {!imgError ? (
        <img
          src={seoulGlowEmblem}
          alt="Seoul Glow"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover scale-[1.44] select-none pointer-events-none ${
            isMono ? 'grayscale contrast-125' : ''
          }`}
        />
      ) : (
        FallbackVector
      )}
    </span>
  );

  // Icon Only Mark
  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center group ${className}`}>
        {EmblemMark}
      </div>
    );
  }

  // Primary Vertical Centered
  if (variant === 'primary') {
    return (
      <div className={`flex flex-col items-center text-center group ${className}`}>
        {EmblemMark}
        <span
          className={`font-['Playfair_Display'] font-medium tracking-[0.16em] uppercase ${textColor} ${dimensions.text} mt-3`}
        >
          SEOUL GLOW
        </span>
        {showSubtitle && (
          <span
            className={`font-['JetBrains_Mono'] font-normal tracking-[0.22em] ${subtitleColor} uppercase ${dimensions.sub} mt-1`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    );
  }

  // Compact Minimalist (Primary Storefront Navbar Lockup)
  if (variant === 'compact') {
    return (
      <div className={`flex items-center ${dimensions.space} group ${className}`}>
        {EmblemMark}
        <span
          className={`font-['Playfair_Display'] font-medium tracking-[0.14em] uppercase leading-none ${textColor} ${dimensions.text}`}
        >
          SEOUL GLOW
        </span>
      </div>
    );
  }

  // Default: Horizontal Logo (Footer, Sidebar & Institutional Surfaces)
  return (
    <div className={`flex items-center ${dimensions.space} group ${className}`}>
      {EmblemMark}
      <div className="flex flex-col justify-center">
        <span
          className={`font-['Playfair_Display'] font-medium tracking-[0.14em] uppercase leading-none ${textColor} ${dimensions.text}`}
        >
          SEOUL GLOW
        </span>
        {showSubtitle && (
          <span
            className={`font-['JetBrains_Mono'] font-normal tracking-[0.2em] ${subtitleColor} uppercase ${dimensions.sub} mt-1.5`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};
