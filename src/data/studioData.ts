import type { GradePreset, PlanTier, PortfolioItem, ServiceItem } from '../utils/royalLogic';

export const STUDIO_CONTACT = {
  brandName: 'ROYAL EDITS',
  email: 'bookings@royaledits.studio',
  whatsappDisplay: '+923455738006',
  whatsappRaw: '923455738006',
  locations: 'Dubai · London · Remote Worldwide',
  hours: 'Mon – Sun · 09:00 – 23:00 GST',
};

export const MEDIA_ASSETS = {
  reelsVertical: '/src/assets/images/service_reels_vertical_1798207169988.jpg',
  youtubeSuite: '/src/assets/images/service_youtube_suite_1798207168442.jpg',
  supercarGrade: '/src/assets/images/portfolio_supercar_grade_1798207168271.jpg',
  watchCommercial: '/src/assets/images/portfolio_watch_commercial_1798207170244.jpg',
  fashionEditorial: '/src/assets/images/portfolio_fashion_editorial_1798207172107.jpg',
  travelCinema: '/src/assets/images/portfolio_travel_cinema_1798207172161.jpg',
};

export const PROOF_METRICS = [
  { value: '480M+', label: 'Client views edited (2024–2026)' },
  { value: '24–48h', label: 'Average short-form turnaround' },
  { value: '4K / 12-Bit', label: 'DaVinci Resolve Studio pipeline' },
  { value: '38+', label: 'Countries served remotely' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'reels',
    index: '01',
    title: 'Reels & TikTok Editing',
    subtitle: 'Short-Form Retention Engineering',
    description:
      'Frame-accurate vertical edits built to hold attention from the first second. Custom kinetic captions, speed ramping, crisp foley risers, and seamless beat transitions for creators and luxury brands.',
    turnaround: '24–48 Hours',
    startingPrice: 95,
    unit: 'per reel',
    deliverables: [
      '9:16 4K 60fps Master',
      'Custom Gold-Branded Subtitles',
      'Sound Design & Riser Mix',
      '2 Hook Variations for Testing',
    ],
    image: MEDIA_ASSETS.reelsVertical,
    aspect: '9:16',
    featured: true,
  },
  {
    id: 'youtube',
    index: '02',
    title: 'YouTube Video Editing',
    subtitle: 'Long-Form Narrative & Documentaries',
    description:
      'Story-first pacing designed to raise average view duration. Structured cold opens, bespoke motion callouts, curated B-roll layering, chapter soundscapes, and thumbnail-matched grading.',
    turnaround: '3–5 Days',
    startingPrice: 450,
    unit: 'per episode',
    deliverables: [
      '16:9 4K Final Export',
      'Retention-Mapped Story Cut',
      'Licensed Score & Audio Master',
      'Custom Lower-Thirds & Graphics',
    ],
    image: MEDIA_ASSETS.youtubeSuite,
    aspect: '16:9',
  },
  {
    id: 'grading',
    index: '03',
    title: 'Color Grading & Cinematic VFX',
    subtitle: 'DaVinci Resolve Color Finishing',
    description:
      'Shot-matched log-to-cinema color pipelines crafted on calibrated reference monitors. Film grain emulation, skin-tone separation, halation polish, sky replacement, and clean object removal.',
    turnaround: '48–72 Hours',
    startingPrice: 280,
    unit: 'per project',
    deliverables: [
      'Custom Show LUT File (.cube)',
      '12-Bit ProRes 422 HQ Master',
      'Noise Reduction & Sharpening',
      'Before / After Stills Package',
    ],
  },
  {
    id: 'commercial',
    index: '04',
    title: 'Commercial & Luxury Brand Films',
    subtitle: 'Campaigns, Automotive & Horology',
    description:
      'International-standard post-production for product launches, supercars, jewelry, real estate, and fashion houses. Multi-ratio campaign deliverables ready for broadcast and paid social.',
    turnaround: '4–7 Days',
    startingPrice: 890,
    unit: 'per campaign',
    deliverables: [
      'Hero Film (16:9) + 3 Cutdowns',
      'Spatial Audio Mastering',
      'Title Animation & End Cards',
      'Priority Creative Director Review',
    ],
    image: MEDIA_ASSETS.watchCommercial,
    aspect: '16:9',
    featured: true,
  },
];

export const GRADE_PRESETS: GradePreset[] = [
  {
    id: 'royal-gold',
    label: 'Royal Obsidian Gold',
    description: 'Deep velvety shadows paired with sculpted champagne highlights and controlled cyan separation.',
    cssFilter: 'contrast(1.16) saturate(1.14) brightness(0.98) sepia(0.14)',
    overlayTint: 'radial-gradient(circle at 72% 32%, rgba(212,175,55,0.16), transparent 60%)',
    lutCode: 'RE-2383 GOLD',
    contrast: '+24%',
    shadows: '-18%',
    highlights: '+11%',
    saturation: '+14%',
    halation: 'Soft 0.18',
  },
  {
    id: 'cinema-noir',
    label: 'Cinema Noir',
    description: 'High-contrast monochrome metallic aesthetic tuned for luxury automotive, watches, and fashion teasers.',
    cssFilter: 'grayscale(0.92) contrast(1.3) brightness(0.92)',
    overlayTint: 'linear-gradient(135deg, rgba(212,175,55,0.08), rgba(7,7,9,0.22))',
    lutCode: 'RE-MONO NOIR',
    contrast: '+38%',
    shadows: '-26%',
    highlights: '+16%',
    saturation: '-92%',
    halation: 'Crisp 0.10',
  },
  {
    id: 'editorial-amber',
    label: 'Editorial Kodak Warm',
    description: 'Rich tungsten warmth with gentle rolled-off highlights built for architecture, hospitality, and portraits.',
    cssFilter: 'contrast(1.1) saturate(1.22) sepia(0.24) brightness(1.02) hue-rotate(-6deg)',
    overlayTint: 'linear-gradient(180deg, rgba(232,184,88,0.14) 0%, rgba(16,12,8,0.2) 100%)',
    lutCode: 'RE-5219 WARM',
    contrast: '+16%',
    shadows: '-9%',
    highlights: '+14%',
    saturation: '+22%',
    halation: 'Rich 0.28',
  },
  {
    id: 'midnight-steel',
    label: 'Midnight Steel',
    description: 'Cool slate shadow density offsetting crisp amber practical lights for night cityscapes and thrillers.',
    cssFilter: 'contrast(1.22) saturate(1.08) brightness(0.94) hue-rotate(8deg)',
    overlayTint: 'linear-gradient(160deg, rgba(32,58,88,0.22) 0%, rgba(212,175,55,0.08) 100%)',
    lutCode: 'RE-NIGHT TEAL',
    contrast: '+29%',
    shadows: '-21%',
    highlights: '+9%',
    saturation: '+8%',
    halation: 'Subtle 0.14',
  },
];

export const RAW_LOG_FILTER = 'contrast(0.68) saturate(0.32) brightness(1.14) sepia(0.05)';

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'hypercar-boulevard',
    title: 'Midnight Carbon',
    client: 'Veloce Atelier, Dubai',
    category: 'Color Grading',
    duration: '01:18',
    platform: '4K Cinema · YouTube',
    outcome: '+280% launch replay rate',
    year: '2026',
    image: MEDIA_ASSETS.supercarGrade,
    aspect: '16:9',
    summary:
      'Full ARRI LogC4 color finishing, rain-surface specular enhancement, dynamic speed-ramp pacing, and layered V12 engine sound design for a flagship hypercar reveal.',
    deliverables: ['16:9 4K ProRes Master', '9:16 Launch Cutdown', 'Custom Show LUT', '5.1 Audio Stem Mix'],
    cameraLogProfile: 'ARRI LogC4 · 12-Bit Raw',
    finalGradeName: 'Royal Obsidian Gold',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.16) saturate(1.16) brightness(0.98) sepia(0.1)',
    gradeMetrics: { contrast: '+26%', shadows: '-19%', highlights: '+12%', saturation: '+18%' },
  },
  {
    id: 'tunnel-drift-reel',
    title: 'Nocturne Tunnel',
    client: 'Apex Motorsport Club',
    category: 'Reels & TikTok',
    duration: '00:34',
    platform: 'Instagram Reels · TikTok',
    outcome: '6.4M organic views in 14 days',
    year: '2026',
    image: MEDIA_ASSETS.reelsVertical,
    aspect: '9:16',
    summary:
      'Beat-synced short-form series engineered with sub-second visual hooks, optical speed ramps, exhaust bass drops, and minimal gold caption typography.',
    deliverables: ['3 Vertical 4K Reels', 'A/B Opening Hook Cuts', 'Custom SFX Pack', 'Subtitle Master'],
    cameraLogProfile: 'Sony S-Log3 · 10-Bit 4:2:2',
    finalGradeName: 'Amber Asphalt',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.2) saturate(1.18) brightness(0.96) sepia(0.14)',
    gradeMetrics: { contrast: '+29%', shadows: '-22%', highlights: '+9%', saturation: '+21%' },
  },
  {
    id: 'tourbillon-macro',
    title: 'Calibre No. 08',
    client: 'Maison Valmont, Geneva',
    category: 'Commercial',
    duration: '00:45',
    platform: 'Global Digital Campaign',
    outcome: '+190% boutique booking requests',
    year: '2026',
    image: MEDIA_ASSETS.watchCommercial,
    aspect: '4:3',
    summary:
      'Ultra-clean macro retouching, dust and reflection cleanup, micro-contrast dial grading, and crisp mechanical escapement sound layering.',
    deliverables: ['Hero 45s Spot', '15s Paid Social Cut', 'Square Carousel Loop', 'Clean Textless Master'],
    cameraLogProfile: 'RED RAW R3D · 8K',
    finalGradeName: 'Brushed Champagne',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.18) saturate(1.14) brightness(1.0) sepia(0.12)',
    gradeMetrics: { contrast: '+22%', shadows: '-16%', highlights: '+14%', saturation: '+15%' },
  },
  {
    id: 'velvet-monolith',
    title: 'Autumn Chiaroscuro',
    client: 'Sorelle Milan',
    category: 'Commercial',
    duration: '01:05',
    platform: 'Runway & Instagram',
    outcome: '3.1M campaign impressions',
    year: '2025',
    image: MEDIA_ASSETS.fashionEditorial,
    aspect: '4:3',
    summary:
      'Sculpted skin-tone fidelity and rich velvet black recovery paired with restrained rhythmic editing inspired by European cinema trailers.',
    deliverables: ['65s Campaign Film', '2 Vertical Teasers', 'Color Reference Stills', 'Dolby Stereo Mix'],
    cameraLogProfile: 'ARRI LogC3 · Open Gate',
    finalGradeName: 'Editorial Gold',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.22) saturate(1.06) brightness(0.97) sepia(0.16)',
    gradeMetrics: { contrast: '+31%', shadows: '-24%', highlights: '+8%', saturation: '+9%' },
  },
  {
    id: 'mediterranean-villa',
    title: 'Villa Horizon',
    client: 'Aurelia Estates, Mallorca',
    category: 'YouTube',
    duration: '12:40',
    platform: 'YouTube 4K HDR',
    outcome: '68% average view duration',
    year: '2026',
    image: MEDIA_ASSETS.travelCinema,
    aspect: '16:9',
    summary:
      'Long-form YouTube property tour combining aerial twilight transitions, seamless architectural pacing, licensed ambient score, and warm-cool contrast balancing.',
    deliverables: ['12-Min 4K Episode', '3 Shorts Teasers', 'Thumbnail Color Still', 'Chapter Markers'],
    cameraLogProfile: 'DJI D-Log M · 10-Bit',
    finalGradeName: 'Twilight Sapphire',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.16) saturate(1.2) brightness(0.99) sepia(0.08)',
    gradeMetrics: { contrast: '+20%', shadows: '-14%', highlights: '+13%', saturation: '+20%' },
  },
  {
    id: 'color-suite-story',
    title: 'Behind the Grade',
    client: 'Royal Edits Original',
    category: 'YouTube',
    duration: '08:15',
    platform: 'YouTube Documentary',
    outcome: '142K saves & shares',
    year: '2026',
    image: MEDIA_ASSETS.youtubeSuite,
    aspect: '16:9',
    summary:
      'Educational breakdown demonstrating our node tree pipeline, halation layering, skin-tone vectors, and final broadcast loudness compliance.',
    deliverables: ['8-Min 4K Master', 'On-Screen Node Callouts', 'Audio Mastering', 'Downloadable LUT Preview'],
    cameraLogProfile: 'Blackmagic Film Gen 5',
    finalGradeName: 'Walnut & Brass',
    beforeFilter: RAW_LOG_FILTER,
    afterFilter: 'contrast(1.14) saturate(1.12) brightness(0.98) sepia(0.14)',
    gradeMetrics: { contrast: '+19%', shadows: '-12%', highlights: '+10%', saturation: '+12%' },
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Upload Raw Footage',
    description:
      'Share your camera files, Frame.io, Google Drive, or Dropbox link along with your target mood and reference clips.',
    timeframe: 'Same Day',
  },
  {
    step: '02',
    title: 'Precision Cut & Grade',
    description:
      'Dedicated senior editors assemble the narrative, engineer pacing, layer sound design, and finish the 12-bit DaVinci color grade.',
    timeframe: '24h – 5 Days',
  },
  {
    step: '03',
    title: 'Review & Final Master',
    description:
      'Receive timestamped review links, request fine adjustments, and download platform-ready 4K masters in every required ratio.',
    timeframe: '2 Revision Rounds',
  },
];

export const PLAN_TIERS: PlanTier[] = [
  {
    id: 'creator',
    name: 'Creator Reels Pack',
    price: 490,
    cadence: '6 vertical edits',
    idealFor: 'Creators, coaches & personal brands scaling daily reach on Reels & TikTok.',
    turnaround: '24–48 Hours / video',
    features: [
      '6 high-retention 9:16 4K edits',
      'Custom typography & motion subtitles',
      'Cinematic LUT color polish',
      'Sound effects & beat-synced transitions',
      'Direct WhatsApp revision line',
    ],
  },
  {
    id: 'flagship',
    name: 'YouTube Flagship',
    price: 1150,
    cadence: '2 long-form + 4 reels',
    idealFor: 'Established channels and founders building authority with cinema-grade episodes.',
    turnaround: '3–4 Days / episode',
    highlighted: true,
    features: [
      '2 edited 4K YouTube videos (up to 15 min)',
      '4 repurposed vertical Shorts / Reels',
      'Full DaVinci color grading & audio mix',
      'Custom motion graphics & B-roll sourcing',
      'Thumbnail color-matched still frame',
    ],
  },
  {
    id: 'retainer',
    name: 'Studio Retainer',
    price: 2600,
    cadence: 'monthly dedicated team',
    idealFor: 'Luxury brands, agencies & media houses needing continuous international output.',
    turnaround: 'Priority 24–48h Queue',
    features: [
      'Up to 18 vertical reels + 3 long-form films',
      'Dedicated senior editor & lead colorist',
      'Bespoke brand LUT & motion template library',
      'Multi-ratio commercial cutdowns (16:9 / 9:16 / 1:1)',
      'Unlimited minor revisions & Slack/WhatsApp desk',
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'After moving our launch reels and documentary cuts to Royal Edits, average watch time climbed from 31% to 66% across four consecutive campaigns.',
    name: 'Kamil Al-Mansoori',
    role: 'Founder, Veloce Atelier',
    location: 'Dubai',
  },
  {
    quote:
      'Their color grading suite turned flat S-Log3 footage into the exact brushed-gold commercial look we used to pay three times more to achieve in Zurich.',
    name: 'Claire Dubois',
    role: 'Creative Director, Maison Valmont',
    location: 'Geneva',
  },
  {
    quote:
      'Reliable 48-hour delivery, zero dropped frames, and WhatsApp communication that actually respects international production deadlines.',
    name: 'Daniel Brooks',
    role: 'Executive Producer, Northline Media',
    location: 'London',
  },
];

export const MARQUEE_ITEMS = [
  'Reels & TikTok Editing',
  'YouTube Documentaries',
  'DaVinci Color Grading',
  'Commercial Brand Films',
  'Sound Design & Foley',
  'Cinematic VFX Cleanup',
  '4K ProRes Mastering',
];
