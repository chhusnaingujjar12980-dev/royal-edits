import { memo, useEffect, useRef, useState } from 'react';

interface MarqueeRibbonProps {
  items: string[];
}

function MarqueeRibbonInner({ items }: MarqueeRibbonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setPaused(!entries[0]?.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="border-y border-[#D4AF37]/15 bg-[#0D0D11] py-4 overflow-hidden select-none paint-isolate"
      aria-hidden="true"
    >
      <div
        data-paused={paused ? 'true' : 'false'}
        className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap"
      >
        {[...items, ...items].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-10 text-[13px] font-display tracking-[0.18em] text-[#D7D1C5]/80 uppercase"
          >
            <span>{item}</span>
            <span className="text-[#D4AF37]">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export const MarqueeRibbon = memo(MarqueeRibbonInner);
