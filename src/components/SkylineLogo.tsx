import React from 'react';

export const SKYLINE_LOGO_SRC = '/assets/aistudio/Skyline_Logo_dcb0c42f.png';

interface EmblemProps {
  size?: number;
  className?: string;
}

export const SkylineEmblem: React.FC<EmblemProps> = ({ size = 48, className = '' }) => {
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ height: `${size}px` }}
    >
      {/* Bright 24K Metallic Gold Crest (Zero Outer Halo/Glow) */}
      <img
        src={SKYLINE_LOGO_SRC}
        alt="Skyline Real Estate Dubai Properties Logo"
        style={{ height: `${size}px`, width: 'auto' }}
        className="relative z-10 object-contain brightness-[1.42] contrast-[1.16] saturate-[1.24]"
      />

      {/* Masked Specular Gold Surface Shine Clipped Strictly Inside Logo */}
      <span
        aria-hidden="true"
        className="absolute inset-0 z-20 overflow-hidden pointer-events-none"
        style={{
          WebkitMaskImage: `url(${SKYLINE_LOGO_SRC})`,
          maskImage: `url(${SKYLINE_LOGO_SRC})`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
        }}
      >
        {/* Static Warm Gold Specular Edge Sheen */}
        <span
          className="absolute inset-0 block"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,250,224,0.34) 0%, transparent 42%, rgba(255,238,173,0.28) 100%)',
          }}
        />
        {/* Bright Animated Champagne-Gold Reflection Sweep */}
        <span
          className="logo-shine-bar block w-2/3 h-full will-change-transform"
          style={{
            background:
              'linear-gradient(100deg, transparent 0%, rgba(245,225,164,0.45) 30%, rgba(255,254,242,0.98) 50%, rgba(245,225,164,0.45) 70%, transparent 100%)',
          }}
        />
      </span>
    </span>
  );
};

interface WordmarkProps {
  className?: string;
  compact?: boolean;
}

export const SkylineWordmark: React.FC<WordmarkProps> = ({ className = '', compact = false }) => {
  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <SkylineEmblem size={compact ? 38 : 48} />
      <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#F5E1A4] whitespace-nowrap shrink-0">
        Skyline <span className="text-[#F4F6F4] font-medium">Real Estate</span>
      </span>
    </span>
  );
};
