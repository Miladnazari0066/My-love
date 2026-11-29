import React from 'react';

export function GoldFiligreeDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 w-full max-w-[240px] mx-auto ${className}`}
    >
      <span className="h-[1px] flex-1 bg-gradient-to-l from-[#E6C58F]/80 via-[#D8B27A]/40 to-transparent" />
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="shrink-0 text-[#E8C78E]"
      >
        <path
          d="M8 1L10.2 5.8L15 8L10.2 10.2L8 15L5.8 10.2L1 8L5.8 5.8L8 1Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
      </svg>
      <span className="h-[1px] flex-1 bg-gradient-to-r from-[#E6C58F]/80 via-[#D8B27A]/40 to-transparent" />
    </div>
  );
}

export function RubyHeartIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`inline-block align-middle ${className}`}
    >
      <defs>
        <linearGradient id="ruby-heart-grad" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8A3B6" />
          <stop offset="45%" stopColor="#D93D5E" />
          <stop offset="100%" stopColor="#851731" />
        </linearGradient>
      </defs>
      <path
        d="M12 20.6C12 20.6 3.5 15.1 3.5 8.9C3.5 5.8 5.9 3.6 8.8 3.6C10.5 3.6 11.4 4.5 12 5.4C12.6 4.5 13.5 3.6 15.2 3.6C18.1 3.6 20.5 5.8 20.5 8.9C20.5 15.1 12 20.6 12 20.6Z"
        fill="url(#ruby-heart-grad)"
      />
    </svg>
  );
}

/**
 * High-craft corner botanical rose & antique gold leaf cluster for luxury greeting card corners.
 */
export function CornerRoseFlourish({
  position,
  className = '',
}: {
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  className?: string;
}) {
  const transforms: Record<typeof position, string> = {
    'top-left': 'top-2 left-2',
    'top-right': 'top-2 right-2 -scale-x-100',
    'bottom-left': 'bottom-2 left-2 -scale-y-100',
    'bottom-right': 'bottom-2 right-2 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none absolute w-16 h-16 sm:w-20 sm:h-20 opacity-90 ${transforms[position]} ${className}`}
    >
      <defs>
        <radialGradient id="rose-crimson" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F2A4B4" />
          <stop offset="52%" stopColor="#B03350" />
          <stop offset="100%" stopColor="#581224" />
        </radialGradient>
        <radialGradient id="rose-blush" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FCE1E6" />
          <stop offset="58%" stopColor="#CE6B80" />
          <stop offset="100%" stopColor="#7A2B3F" />
        </radialGradient>
        <linearGradient id="leaf-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#55614B" stopOpacity="0.85" />
          <stop offset="65%" stopColor="#9A8E62" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#E6C58D" stopOpacity="0.65" />
        </linearGradient>
      </defs>

      {/* Delicate botanical foliage */}
      <path d="M24 24 Q60 12 96 28 Q62 40 24 24 Z" fill="url(#leaf-gold)" />
      <path d="M24 24 Q12 60 28 96 Q40 62 24 24 Z" fill="url(#leaf-gold)" />
      <path d="M28 28 Q60 44 74 74 Q42 62 28 28 Z" fill="url(#leaf-gold)" opacity="0.68" />
      <path d="M24 24 L86 27 M24 24 L27 86" stroke="#E8CA94" strokeOpacity="0.45" strokeWidth="0.9" />

      {/* Blush secondary bud */}
      <g transform="translate(66 26)">
        <circle cx="0" cy="0" r="13" fill="url(#rose-blush)" />
        <path d="M-7 -3 Q0 -11 7 -2 Q8 7 -1 7 Q-8 5 -7 -3 Z" stroke="#FCE7EB" strokeOpacity="0.38" strokeWidth="0.9" fill="none" />
        <circle cx="0" cy="0" r="4" fill="#8B2D44" />
      </g>

      {/* Champagne-blush side bud */}
      <g transform="translate(26 66)">
        <circle cx="0" cy="0" r="12" fill="url(#rose-blush)" />
        <path d="M-6 -2 Q0 -10 6 -2 Q7 6 -1 6 Q-7 4 -6 -2 Z" stroke="#FCE7EB" strokeOpacity="0.35" strokeWidth="0.9" fill="none" />
        <circle cx="0" cy="0" r="3.6" fill="#8B2D44" />
      </g>

      {/* Main velvet crimson rose */}
      <g transform="translate(30 30)">
        <circle cx="0" cy="0" r="20" fill="url(#rose-crimson)" />
        <path
          d="M-13 -6 C-12 -16 6 -18 13 -7 C18 3 10 15 -2 14 C-13 13 -16 2 -10 -5 C-5 -11 7 -10 8 -2 C9 5 1 9 -4 5 C-8 2 -5 -5 1 -4"
          stroke="#FBE1E7"
          strokeOpacity="0.42"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="0" cy="0" r="4.5" fill="#4C0E1E" />
      </g>
    </svg>
  );
}
