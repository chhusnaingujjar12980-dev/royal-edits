import { memo, useId } from 'react';

interface RoyalLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

function RoyalLogoInner({ className = '', size = 'md' }: RoyalLogoProps) {
  const gradId = useId();
  const iconSize = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  const textClass =
    size === 'sm' ? 'text-[15px] tracking-[0.2em]' : 'text-[17px] tracking-[0.22em]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9A761C" />
            <stop offset="45%" stopColor="#F1D67A" />
            <stop offset="78%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8B6816" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="3"
          width="34"
          height="34"
          rx="8"
          fill="#0D0D11"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
        />
        <path
          d="M11 26L10 15.5L16 20L20 12.5L24 20L30 15.5L29 26H11Z"
          fill={`url(#${gradId})`}
        />
        <rect x="11" y="27.5" width="18" height="2" rx="1" fill={`url(#${gradId})`} />
        <path d="M20 17.5L22.6 22H17.4L20 17.5Z" fill="#0D0D11" />
      </svg>
      <span
        className={`font-display font-semibold text-[#F5F1E8] uppercase leading-none ${textClass}`}
      >
        Royal <span className="text-[#D4AF37]">Edits</span>
      </span>
    </span>
  );
}

export const RoyalLogo = memo(RoyalLogoInner);
