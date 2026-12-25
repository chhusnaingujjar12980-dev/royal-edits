import { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  GRADE_PRESETS,
  MARQUEE_ITEMS,
  MEDIA_ASSETS,
  PLAN_TIERS,
  PORTFOLIO_ITEMS,
  PROCESS_STEPS,
  PROOF_METRICS,
  RAW_LOG_FILTER,
  SERVICES,
  STUDIO_CONTACT,
  TESTIMONIALS,
} from './data/studioData';
import {
  filterPortfolioProjects,
  formatPkr,
  parseStoredStudioContact,
  sanitizeWhatsAppDigits,
  type EditableStudioContact,
  type PortfolioCategory,
  type PortfolioItem,
} from './utils/royalLogic';
import { Navbar } from './components/Navbar';
import { RoyalLogo } from './components/RoyalLogo';
import { RoyalApertureCanvas } from './components/RoyalApertureCanvas';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import { ContactSection, type InquiryPrefill } from './components/ContactSection';
import { SafeMedia } from './components/SafeMedia';
import { MarqueeRibbon } from './components/MarqueeRibbon';

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  'Reels & TikTok',
  'YouTube',
  'Color Grading',
  'Commercial',
];

const GRADING_SCENES = [
  {
    id: 'scene-hypercar',
    label: 'Hypercar Dusk',
    camera: 'ARRI LogC4 · 12-Bit Raw',
    image: MEDIA_ASSETS.supercarGrade,
  },
  {
    id: 'scene-villa',
    label: 'Cliffside Villa',
    camera: 'DJI D-Log M · 10-Bit',
    image: MEDIA_ASSETS.travelCinema,
  },
  {
    id: 'scene-watch',
    label: 'Tourbillon Macro',
    camera: 'RED RAW R3D · 8K',
    image: MEDIA_ASSETS.watchCommercial,
  },
];

const STUDIO_CONTACT_STORAGE_KEY = 'royal_edits_studio_contact_v2';

const DEFAULT_STUDIO_CONTACT: EditableStudioContact = {
  whatsappDisplay: STUDIO_CONTACT.whatsappDisplay,
  email: STUDIO_CONTACT.email,
};

export default function App() {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(null);
  const [activeSceneId, setActiveSceneId] = useState<string>(GRADING_SCENES[0].id);
  const [activeGradeId, setActiveGradeId] = useState<string>(GRADE_PRESETS[0].id);
  const [studioContact, setStudioContact] = useState<EditableStudioContact>(() => {
    try {
      return parseStoredStudioContact(
        window.localStorage.getItem(STUDIO_CONTACT_STORAGE_KEY),
        DEFAULT_STUDIO_CONTACT,
      );
    } catch {
      return DEFAULT_STUDIO_CONTACT;
    }
  });
  const [prefill, setPrefill] = useState<InquiryPrefill | null>(null);

  const handleUpdateStudioContact = useCallback((next: EditableStudioContact) => {
    setStudioContact(next);
    try {
      window.localStorage.setItem(STUDIO_CONTACT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleResetStudioContact = useCallback(() => {
    setStudioContact(DEFAULT_STUDIO_CONTACT);
    try {
      window.localStorage.removeItem(STUDIO_CONTACT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const filteredProjects = useMemo(
    () => filterPortfolioProjects(PORTFOLIO_ITEMS, activeCategory),
    [activeCategory],
  );

  const activeScene = useMemo(
    () => GRADING_SCENES.find((s) => s.id === activeSceneId) ?? GRADING_SCENES[0],
    [activeSceneId],
  );
  const activeGrade = useMemo(
    () => GRADE_PRESETS.find((g) => g.id === activeGradeId) ?? GRADE_PRESETS[0],
    [activeGradeId],
  );

  const floatingWhatsAppUrl = useMemo(
    () =>
      `https://wa.me/${sanitizeWhatsAppDigits(studioContact.whatsappDisplay)}?text=${encodeURIComponent(
        'Hello ROYAL EDITS, I would like to discuss a video editing project.',
      )}`,
    [studioContact.whatsappDisplay],
  );

  const scrollToSection = useCallback((id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleBookClick = useCallback(() => {
    scrollToSection('contact');
  }, [scrollToSection]);

  const handleSelectService = useCallback(
    (serviceId: string) => {
      setPrefill({ serviceId, planId: 'single', version: Date.now() });
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  const handleSelectPlan = useCallback(
    (planId: string) => {
      const mappedService =
        planId === 'creator' ? 'reels' : planId === 'flagship' ? 'youtube' : 'commercial';
      setPrefill({ planId, serviceId: mappedService, version: Date.now() });
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  const handleCommissionSimilar = useCallback(
    (project: PortfolioItem) => {
      const mappedService =
        project.category === 'Reels & TikTok'
          ? 'reels'
          : project.category === 'YouTube'
            ? 'youtube'
            : project.category === 'Color Grading'
              ? 'grading'
              : 'commercial';
      setPrefill({
        serviceId: mappedService,
        brief: `I would like an edit inspired by "${project.title}" (${project.category}, ${project.duration}).`,
        version: Date.now(),
      });
      setSelectedProject(null);
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  const handleCloseLightbox = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#070709] text-[#F5F1E8]">
      <Navbar onBookClick={handleBookClick} onNavigate={scrollToSection} />

      <main>
        {/* HERO SECTION — Split-screen on desktop with live Three.js 3D sculpture */}
        <section className="relative pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24 bg-[#070709]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
              {/* Left Copy Column */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6 animate-rise">
                <p className="text-[13px] tracking-[0.16em] text-[#D4AF37] uppercase">
                  International Post-Production Studio
                </p>

                <h1 className="font-display font-semibold text-[#F5F1E8] leading-[1.08] tracking-tight text-[clamp(2.25rem,4.4vw,3.85rem)]">
                  Cinematic Video Editing for{' '}
                  <span className="text-gold-gradient">Luxury Brands &amp; Creators</span>
                </h1>

                <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#A9A295] max-w-xl">
                  From high-retention Instagram Reels and TikTok cuts to 4K YouTube documentaries
                  and DaVinci Resolve color grading—engineered for audiences worldwide.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="min-h-[50px] px-7 py-3 rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold tracking-wide inline-flex items-center gap-2 transition-transform active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    <span>Start Your Project</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href="#grading"
                    className="min-h-[44px] inline-flex items-center gap-2 text-[14px] text-[#F5F1E8] hover:text-[#EDD27B] border-b border-[#D4AF37]/40 hover:border-[#EDD27B] pb-0.5 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>View Before &amp; After</span>
                  </a>
                </div>
              </div>

              {/* Right Live 3D WebGL Sculpture */}
              <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[400px] lg:min-h-[460px] flex items-center justify-center rounded-2xl bg-[#09090D] royal-hairline overflow-hidden paint-isolate">
                <RoyalApertureCanvas className="w-full h-[320px] sm:h-[400px] lg:h-[460px]" />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070709]/85 to-transparent flex items-end justify-between px-5 pb-3 text-[11px] font-mono tracking-[0.14em] text-[#A9A295] uppercase"
                  aria-hidden="true"
                >
                  <span>3D Cinema Aperture</span>
                  <span>Dubai · London · Remote</span>
                </div>
              </div>
            </div>

            {/* Full-Width Proof Strip directly below Hero Split */}
            <div className="mt-12 sm:mt-16 pt-8 border-t border-[#D4AF37]/18 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
              {PROOF_METRICS.map((metric) => (
                <div key={metric.label} className="space-y-1">
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#EDD27B]">
                    {metric.value}
                  </div>
                  <div className="text-[13px] text-[#A9A295]">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MARQUEE DIVIDER (auto-pauses offscreen) */}
        <MarqueeRibbon items={MARQUEE_ITEMS} />

        {/* SERVICES — Asymmetric Bento Grid */}
        <section id="services" className="scroll-mt-16 py-20 sm:py-28 bg-[#070709]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl space-y-3 mb-12 sm:mb-16">
              <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                Signature Capabilities
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8] leading-tight">
                Post-Production Built to Hold Every Frame
              </h2>
              <p className="text-[15px] leading-relaxed text-[#A9A295]">
                Senior editors, motion artists, and DaVinci colorists working under one roof with
                reliable international turnaround schedules.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* 01. Reels & TikTok — Featured Wide Card */}
              <article className="lg:col-span-7 rounded-2xl bg-[#0D0D11] royal-hairline-muted overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="text-[13px] font-mono tabular-nums text-[#D4AF37]">
                      {SERVICES[0].index}. {SERVICES[0].subtitle}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {SERVICES[0].title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#A9A295]">
                      {SERVICES[0].description}
                    </p>
                    <ul className="space-y-2 pt-2 text-[14px] text-[#D7D1C5]">
                      {SERVICES[0].deliverables.map((d) => (
                        <li key={d} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-[13px] text-[#A9A295]">
                      From{' '}
                      <span className="font-mono tabular-nums text-[#EDD27B] font-medium text-[15px]">
                        {formatPkr(SERVICES[0].startingPrice)}
                      </span>{' '}
                      {SERVICES[0].unit} · {SERVICES[0].turnaround}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectService(SERVICES[0].id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EDD27B] hover:text-[#F5F1E8] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Select Service</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-5 relative min-h-[260px] bg-[#14141A]">
                  <SafeMedia
                    src={MEDIA_ASSETS.reelsVertical}
                    alt="Luxury matte-black sports car drifting in golden-lit tunnel framed for vertical Reels editing"
                    className="w-full h-full object-cover"
                    fallbackTitle="REELS & TIKTOK"
                  />
                </div>
              </article>

              {/* 02. YouTube Video Editing */}
              <article className="lg:col-span-5 rounded-2xl bg-[#0D0D11] royal-hairline-muted overflow-hidden flex flex-col">
                <div className="relative aspect-[16/9] bg-[#14141A]">
                  <SafeMedia
                    src={MEDIA_ASSETS.youtubeSuite}
                    alt="Luxury dark color grading suite with dual reference monitors and DaVinci Resolve console"
                    className="w-full h-full object-cover"
                    fallbackTitle="YOUTUBE EDITING"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="text-[13px] font-mono tabular-nums text-[#D4AF37]">
                      {SERVICES[1].index}. {SERVICES[1].subtitle}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {SERVICES[1].title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#A9A295]">
                      {SERVICES[1].description}
                    </p>
                  </div>
                  <div className="pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-[13px] text-[#A9A295]">
                      From{' '}
                      <span className="font-mono tabular-nums text-[#EDD27B] font-medium text-[15px]">
                        {formatPkr(SERVICES[1].startingPrice)}
                      </span>{' '}
                      {SERVICES[1].unit}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectService(SERVICES[1].id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EDD27B] hover:text-[#F5F1E8] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Select Service</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>

              {/* 03. Color Grading & Cinematic VFX */}
              <article className="lg:col-span-5 rounded-2xl bg-[#111116] royal-hairline p-7 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="text-[13px] font-mono tabular-nums text-[#D4AF37]">
                    {SERVICES[2].index}. {SERVICES[2].subtitle}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                    {SERVICES[2].title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#A9A295]">
                    {SERVICES[2].description}
                  </p>
                  <ul className="space-y-2 pt-2 text-[14px] text-[#D7D1C5]">
                    {SERVICES[2].deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-[13px] text-[#A9A295]">
                    From{' '}
                    <span className="font-mono tabular-nums text-[#EDD27B] font-medium text-[15px]">
                      {formatPkr(SERVICES[2].startingPrice)}
                    </span>{' '}
                    {SERVICES[2].unit}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectService(SERVICES[2].id)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EDD27B] hover:text-[#F5F1E8] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Select Service</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>

              {/* 04. Commercial & Luxury Brand Films — Wide Card */}
              <article className="lg:col-span-7 rounded-2xl bg-[#0D0D11] royal-hairline-muted overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-6 p-7 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="text-[13px] font-mono tabular-nums text-[#D4AF37]">
                      {SERVICES[3].index}. {SERVICES[3].subtitle}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                      {SERVICES[3].title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#A9A295]">
                      {SERVICES[3].description}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-[13px] text-[#A9A295]">
                      From{' '}
                      <span className="font-mono tabular-nums text-[#EDD27B] font-medium text-[15px]">
                        {formatPkr(SERVICES[3].startingPrice)}
                      </span>{' '}
                      {SERVICES[3].unit}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectService(SERVICES[3].id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EDD27B] hover:text-[#F5F1E8] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Select Service</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-6 relative min-h-[240px] bg-[#14141A]">
                  <SafeMedia
                    src={MEDIA_ASSETS.watchCommercial}
                    alt="Macro commercial frame of an 18k brushed gold and black tourbillon wristwatch on volcanic slate"
                    className="w-full h-full object-cover"
                    fallbackTitle="BRAND FILMS"
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* INTERACTIVE BEFORE & AFTER COLOR GRADING SUITE */}
        <section id="grading" className="scroll-mt-16 py-20 sm:py-28 bg-[#0D0D11] border-t border-[#D4AF37]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl space-y-3">
                <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                  Before &amp; After Color Suite
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8] leading-tight">
                  Slide to Reveal the Final Grade
                </h2>
                <p className="text-[15px] leading-relaxed text-[#A9A295]">
                  Drag across the frame to compare flat camera log footage against our finished
                  DaVinci Resolve look presets.
                </p>
              </div>

              {/* Scene Selector Tabs */}
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#14141A] royal-hairline-muted self-start"
                role="tablist"
                aria-label="Choose grading scene"
              >
                {GRADING_SCENES.map((scene) => {
                  const active = scene.id === activeSceneId;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSceneId(scene.id)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37] text-[#070709]'
                          : 'text-[#A9A295] hover:text-[#F5F1E8]'
                      }`}
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Main Slider Stage */}
              <div className="lg:col-span-8">
                <BeforeAfterSlider
                  image={activeScene.image}
                  alt={activeScene.label}
                  beforeLabel={activeScene.camera}
                  afterLabel={activeGrade.label}
                  beforeFilter={RAW_LOG_FILTER}
                  afterFilter={activeGrade.cssFilter}
                  overlayTint={activeGrade.overlayTint}
                  aspectClass="aspect-[16/9]"
                  initialPosition={48}
                />
              </div>

              {/* Look Switcher & Readout */}
              <div className="lg:col-span-4 rounded-2xl bg-[#14141A] royal-hairline-muted p-6 space-y-6">
                <div className="flex items-center gap-2 text-[13px] text-[#EDD27B]">
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  <span>Select Color Look</span>
                </div>

                <div className="space-y-2">
                  {GRADE_PRESETS.map((preset) => {
                    const isSelected = preset.id === activeGradeId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setActiveGradeId(preset.id)}
                        className={`w-full text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1D1910] border-[#D4AF37]/60 text-[#F5F1E8]'
                            : 'bg-[#0D0D11] border-white/6 text-[#A9A295] hover:text-[#F5F1E8] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-medium">{preset.label}</span>
                          <span className="font-mono text-[11px] text-[#D4AF37] whitespace-nowrap">
                            {preset.lutCode}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[13px] leading-relaxed text-[#A9A295]">
                  {activeGrade.description}
                </p>

                <dl className="pt-4 border-t border-white/8 grid grid-cols-2 gap-x-4 gap-y-3 text-[12px] font-mono tabular-nums">
                  <div>
                    <dt className="text-[#A9A295]">Contrast</dt>
                    <dd className="text-[#F5F1E8] text-[14px] mt-0.5">{activeGrade.contrast}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A9A295]">Shadows</dt>
                    <dd className="text-[#F5F1E8] text-[14px] mt-0.5">{activeGrade.shadows}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A9A295]">Highlights</dt>
                    <dd className="text-[#F5F1E8] text-[14px] mt-0.5">{activeGrade.highlights}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A9A295]">Halation</dt>
                    <dd className="text-[#F5F1E8] text-[14px] mt-0.5">{activeGrade.halation}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* PORTFOLIO GALLERY WITH FILTER & LIGHTBOX */}
        <section id="portfolio" className="scroll-mt-16 py-20 sm:py-28 bg-[#070709] border-t border-[#D4AF37]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="space-y-3">
                <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                  Selected Works
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                  Editing &amp; Grading Portfolio
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#0D0D11] royal-hairline-muted"
                role="tablist"
                aria-label="Filter portfolio by category"
              >
                {PORTFOLIO_CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37] text-[#070709]'
                          : 'text-[#A9A295] hover:text-[#F5F1E8]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-[13px] text-[#A9A295] mb-6 font-mono tabular-nums">
              Showing {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'}
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group rounded-2xl bg-[#0D0D11] royal-hairline-muted overflow-hidden flex flex-col hover:border-[#D4AF37]/45 transition-colors duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-left flex flex-col h-full cursor-pointer"
                    aria-label={`Open ${project.title} project details`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#14141A]">
                      <SafeMedia
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        fallbackTitle={project.title}
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute bottom-3 left-4 text-[12px] font-mono tabular-nums text-[#F5F1E8]">
                        {project.duration} · {project.year}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[#A9A295]">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.client}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#F5F1E8] group-hover:text-[#EDD27B] transition-colors">
                          {project.title}
                        </h3>
                      </div>

                      <div className="pt-3 border-t border-white/8 flex items-center justify-between gap-2 text-[13px]">
                        <span className="text-[#EDD27B]">{project.outcome}</span>
                        <span className="inline-flex items-center gap-1 text-[#A9A295] group-hover:text-[#F5F1E8] whitespace-nowrap">
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WORKFLOW & PACKAGES */}
        <section id="pricing" className="scroll-mt-16 py-20 sm:py-28 bg-[#0D0D11] border-t border-[#D4AF37]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
            {/* 3-Step Production Workflow */}
            <div>
              <div className="max-w-2xl space-y-3 mb-12">
                <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                  How We Work
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                  Streamlined International Workflow
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#D4AF37]/18">
                {PROCESS_STEPS.map((item) => (
                  <div key={item.step} className="space-y-3">
                    <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                      <span className="text-[#D4AF37]">Step {item.step}</span>
                      <span className="text-[#A9A295]">{item.timeframe}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">
                      {item.title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#A9A295]">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Transparent Packages */}
            <div>
              <div className="max-w-2xl space-y-3 mb-12">
                <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                  Transparent Packages
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
                  Predictable Monthly &amp; Pack Rates
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {PLAN_TIERS.map((plan) => (
                  <div
                    key={plan.id}
                    className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-7 ${
                      plan.highlighted
                        ? 'bg-[#16140F] border border-[#D4AF37]/55'
                        : 'bg-[#14141A] royal-hairline-muted'
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">
                            {plan.name}
                          </h3>
                          {plan.highlighted && (
                            <span className="text-[12px] text-[#EDD27B] whitespace-nowrap">
                              Most Selected
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-[#A9A295]">{plan.turnaround}</p>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono tabular-nums text-3xl sm:text-4xl font-medium text-[#F5F1E8]">
                          {formatPkr(plan.price)}
                        </span>
                        <span className="text-[13px] text-[#A9A295]">/ {plan.cadence}</span>
                      </div>

                      <p className="text-[14px] leading-relaxed text-[#A9A295]">{plan.idealFor}</p>

                      <ul className="space-y-2.5 pt-4 border-t border-white/8 text-[14px] text-[#D7D1C5]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check
                              className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full min-h-[48px] px-5 py-3 rounded-md text-[14px] font-semibold transition-colors cursor-pointer ${
                        plan.highlighted
                          ? 'bg-gold-metallic text-[#070709]'
                          : 'royal-hairline text-[#F5F1E8] hover:border-[#D4AF37]/60 hover:text-[#EDD27B]'
                      }`}
                    >
                      Choose {plan.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CLIENT TESTIMONIALS */}
        <section className="py-20 sm:py-24 bg-[#070709] border-t border-[#D4AF37]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="p-7 rounded-2xl bg-[#0D0D11] royal-hairline-muted flex flex-col justify-between gap-6"
                >
                  <p className="text-[15px] leading-relaxed text-[#D7D1C5]">“{t.quote}”</p>
                  <footer className="pt-4 border-t border-white/8 text-[13px]">
                    <div className="font-medium text-[#F5F1E8]">{t.name}</div>
                    <div className="text-[#A9A295]">
                      {t.role} · {t.location}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT & WHATSAPP BOOKING */}
        <ContactSection
          prefill={prefill}
          studioContact={studioContact}
          onUpdateStudioContact={handleUpdateStudioContact}
          onResetStudioContact={handleResetStudioContact}
        />
      </main>

      {/* QUIET FOOTER */}
      <footer className="bg-[#070709] border-t border-[#D4AF37]/15 py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2.5">
            <RoyalLogo size="sm" />
            <p className="text-[13px] text-[#A9A295]">
              {STUDIO_CONTACT.locations} · {STUDIO_CONTACT.hours}
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6 text-[13px] text-[#A9A295]"
            aria-label="Footer navigation"
          >
            <a href="#services" className="hover:text-[#EDD27B] transition-colors">
              Services
            </a>
            <a href="#grading" className="hover:text-[#EDD27B] transition-colors">
              Color Grading
            </a>
            <a href="#portfolio" className="hover:text-[#EDD27B] transition-colors">
              Portfolio
            </a>
            <a href="#contact" className="hover:text-[#EDD27B] transition-colors">
              Contact
            </a>
          </nav>

          <p className="text-[12px] text-[#8E887B]">
            © 2026 {STUDIO_CONTACT.brandName}. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button (strictly single corner action) */}
      <a
        href={floatingWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ROYAL EDITS on WhatsApp"
        className="fixed bottom-5 right-5 z-30 h-13 w-13 sm:w-auto sm:px-4 rounded-full bg-gold-metallic text-[#070709] shadow-[0_10px_30px_rgba(0,0,0,0.65)] inline-flex items-center justify-center gap-2 font-semibold text-[13px] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] transform-gpu"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </a>

      {/* Accessible Fullscreen Portfolio Lightbox */}
      <PortfolioLightbox
        project={selectedProject}
        onClose={handleCloseLightbox}
        onCommission={handleCommissionSimilar}
      />
    </div>
  );
}
