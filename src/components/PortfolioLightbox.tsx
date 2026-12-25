import { memo, useEffect, useRef } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import type { PortfolioItem } from '../utils/royalLogic';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface PortfolioLightboxProps {
  project: PortfolioItem | null;
  onClose: () => void;
  onCommission: (project: PortfolioItem) => void;
}

function PortfolioLightboxInner({ project, onClose, onCommission }: PortfolioLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 sm:p-6 overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-[#0D0D11] royal-hairline rounded-2xl overflow-hidden shadow-2xl animate-modal-in my-auto">
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#D4AF37]/15">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#A9A295] mb-1">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.client}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>
            <h3
              id="lightbox-project-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#F5F1E8]"
            >
              {project.title}
            </h3>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-md royal-hairline text-[#F5F1E8] hover:text-[#EDD27B] hover:border-[#D4AF37]/50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            aria-label="Close project preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[82vh] overflow-y-auto overscroll-contain touch-pan-y">
          <BeforeAfterSlider
            image={project.image}
            alt={project.title}
            beforeLabel={project.cameraLogProfile}
            afterLabel={project.finalGradeName}
            beforeFilter={project.beforeFilter}
            afterFilter={project.afterFilter}
            aspectClass="aspect-[16/9]"
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-4">
              <p className="text-[15px] leading-relaxed text-[#D7D1C5]">{project.summary}</p>
              <div className="pt-2 border-t border-white/10">
                <h4 className="text-[13px] font-medium text-[#EDD27B] mb-3">
                  Deliverables included
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px] text-[#A9A295]">
                  {project.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-5 space-y-5">
              <div className="bg-[#14141A] royal-hairline-muted rounded-xl p-4 space-y-3">
                <div className="space-y-0.5 text-[13px]">
                  <span className="block text-[#A9A295]">Campaign Outcome</span>
                  <span className="block font-medium text-[#EDD27B] text-[15px]">{project.outcome}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-white/8 text-[12px] font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#A9A295]">Contrast</span>
                    <span className="text-[#F5F1E8]">{project.gradeMetrics.contrast}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A9A295]">Shadows</span>
                    <span className="text-[#F5F1E8]">{project.gradeMetrics.shadows}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A9A295]">Highlights</span>
                    <span className="text-[#F5F1E8]">{project.gradeMetrics.highlights}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A9A295]">Saturation</span>
                    <span className="text-[#F5F1E8]">{project.gradeMetrics.saturation}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onCommission(project)}
                className="w-full min-h-[48px] px-5 py-3 rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Commission Similar Edit</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const PortfolioLightbox = memo(PortfolioLightboxInner);
