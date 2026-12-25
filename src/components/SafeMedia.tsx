import { memo, useState } from 'react';
import { Film } from 'lucide-react';

interface SafeMediaProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  style?: React.CSSProperties;
  priority?: boolean;
}

function SafeMediaInner({
  src,
  alt,
  className = '',
  fallbackTitle = 'ROYAL EDITS',
  style,
  priority = false,
}: SafeMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#16151B] via-[#0D0D11] to-[#1D180C] text-[#D4AF37]/80 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-8 h-8 mb-3 stroke-[1.5]" aria-hidden="true" />
        <span className="font-display text-sm tracking-[0.16em] text-[#F5F1E8]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}

export const SafeMedia = memo(SafeMediaInner);
