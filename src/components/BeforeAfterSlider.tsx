import { memo, useCallback, useId, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { clampSliderPosition } from '../utils/royalLogic';
import { SafeMedia } from './SafeMedia';

interface BeforeAfterSliderProps {
  image: string;
  alt: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeFilter: string;
  afterFilter: string;
  overlayTint?: string;
  aspectClass?: string;
  initialPosition?: number;
}

function BeforeAfterSliderInner({
  image,
  alt,
  beforeLabel = 'Raw Log Footage',
  afterLabel = 'Royal Final Grade',
  beforeFilter,
  afterFilter,
  overlayTint,
  aspectClass = 'aspect-[16/9]',
  initialPosition = 50,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(() => clampSliderPosition(initialPosition));
  const sliderId = useId();

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPosition(clampSliderPosition(Number(e.target.value)));
  }, []);

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-xl bg-[#0D0D11] royal-hairline select-none group touch-pan-y paint-isolate`}
    >
      {/* After (Full Color Graded Layer) */}
      <SafeMedia
        src={image}
        alt={`${alt} — final cinematic color grade`}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: afterFilter }}
      />
      {overlayTint && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: overlayTint }}
          aria-hidden="true"
        />
      )}

      {/* Before (Clipped Raw LOG Layer) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        aria-hidden="true"
      >
        <SafeMedia
          src={image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: beforeFilter }}
        />
        <div className="absolute inset-0 bg-[#8d949b]/12 mix-blend-screen" />
      </div>

      {/* Measured contrast scrims at top corners for legible unboxed labels */}
      <div
        className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none"
        aria-hidden="true"
      />
      <div className="absolute top-3 left-3 right-3 sm:top-3.5 sm:left-4 sm:right-4 flex items-center justify-between gap-3 text-[10px] sm:text-[12px] font-mono tracking-wider pointer-events-none">
        <span className="text-[#F5F1E8]/90 uppercase drop-shadow truncate max-w-[46%]">{beforeLabel}</span>
        <span className="text-[#EDD27B] uppercase drop-shadow truncate max-w-[46%] text-right">{afterLabel}</span>
      </div>

      {/* Vertical Gold Hairline Divider & Handle */}
      <div
        className="absolute top-0 bottom-0 w-px bg-[#EDD27B] shadow-[0_0_12px_rgba(212,175,55,0.6)] pointer-events-none"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#070709]/92 border border-[#D4AF37] text-[#EDD27B] flex items-center justify-center shadow-[0_6px_24px_rgba(0,0,0,0.6)]">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>

      {/* Screen-reader + Pointer/Touch Accessible Native Range Control (pan-y preserves vertical mobile scroll) */}
      <label htmlFor={sliderId} className="sr-only">
        Compare raw log footage and final color grade
      </label>
      <input
        id={sliderId}
        type="range"
        min={4}
        max={96}
        step={0.5}
        value={position}
        onChange={handleChange}
        aria-label="Before and after color grading comparison slider"
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20 m-0 touch-pan-y"
      />

      {/* Quiet bottom readout */}
      <div
        className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent pointer-events-none flex items-end justify-between px-4 pb-2.5 text-[12px] font-mono tabular-nums text-[#F5F1E8]/80"
        aria-hidden="true"
      >
        <span>Drag to compare</span>
        <span>Split {Math.round(position)}%</span>
      </div>
    </div>
  );
}

export const BeforeAfterSlider = memo(BeforeAfterSliderInner);
