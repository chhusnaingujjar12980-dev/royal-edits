export type PortfolioCategory =
  | 'All'
  | 'Reels & TikTok'
  | 'YouTube'
  | 'Color Grading'
  | 'Commercial';

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: Exclude<PortfolioCategory, 'All'>;
  duration: string;
  platform: string;
  outcome: string;
  year: string;
  image: string;
  aspect: '16:9' | '4:3' | '9:16';
  summary: string;
  deliverables: string[];
  cameraLogProfile: string;
  finalGradeName: string;
  beforeFilter: string;
  afterFilter: string;
  gradeMetrics: {
    contrast: string;
    shadows: string;
    highlights: string;
    saturation: string;
  };
}

export interface GradePreset {
  id: string;
  label: string;
  description: string;
  cssFilter: string;
  overlayTint: string;
  lutCode: string;
  contrast: string;
  shadows: string;
  highlights: string;
  saturation: string;
  halation: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  turnaround: string;
  startingPrice: number;
  unit: string;
  deliverables: string[];
  image?: string;
  aspect?: '16:9' | '9:16';
  featured?: boolean;
}

export interface PlanTier {
  id: string;
  name: string;
  price: number;
  cadence: string;
  idealFor: string;
  turnaround: string;
  features: string[];
  highlighted?: boolean;
}

export interface InquiryFormData {
  name: string;
  whatsapp: string;
  serviceId: string;
  planId: string;
  urgentTurnaround: boolean;
  brief: string;
}

export interface UploadedFileEntry {
  name: string;
  size: number;
  kind: 'image' | 'video';
  url: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormData, string>>;
}

export interface EstimateSummary {
  basePrice: number;
  rushFee: number;
  totalPrice: number;
  deliveryWindow: string;
  currency: 'PKR';
}

export function formatPkr(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rs. ${safeAmount.toLocaleString('en-US')}`;
}

export function clampSliderPosition(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(96, Math.max(4, Math.round(value * 10) / 10));
}

export function filterPortfolioProjects(
  projects: PortfolioItem[],
  category: PortfolioCategory,
): PortfolioItem[] {
  if (category === 'All') return projects;
  return projects.filter((item) => item.category === category);
}

export function validateInquiryForm(data: InquiryFormData): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormData, string>> = {};
  const trimmedName = data.name.trim();
  const trimmedWhatsapp = data.whatsapp.trim();
  const trimmedBrief = data.brief.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name or brand name.';
  }

  if (trimmedWhatsapp.length > 0) {
    const digits = trimmedWhatsapp.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.whatsapp = 'Include country code and 7 to 15 digits.';
    }
  }

  if (trimmedBrief.length < 15) {
    errors.brief = 'Share a brief note about your footage and goal (at least 15 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeWhatsAppDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export interface WhatsAppMessageOptions {
  name?: string;
  whatsapp?: string;
  serviceTitle?: string;
  planName?: string;
  urgentTurnaround?: boolean;
  deliveryWindow?: string;
  totalPrice?: number;
  uploadedFiles?: UploadedFileEntry[];
  localFileNames?: string[];
  brief?: string;
  referenceCode?: string;
}

export function buildWhatsAppMessage(options: WhatsAppMessageOptions): string {
  const lines = ['Hello ROYAL EDITS, I would like to book a video editing project.'];
  if (options.referenceCode?.trim()) lines.push(`Reference: ${options.referenceCode.trim()}`);
  if (options.name?.trim()) lines.push(`Name / Brand: ${options.name.trim()}`);
  if (options.whatsapp?.trim()) lines.push(`WhatsApp Number: ${options.whatsapp.trim()}`);
  if (options.serviceTitle?.trim()) lines.push(`Service: ${options.serviceTitle.trim()}`);
  if (options.planName?.trim()) lines.push(`Package: ${options.planName.trim()}`);
  if (options.deliveryWindow?.trim()) {
    lines.push(`Turnaround: ${options.deliveryWindow.trim()}`);
  } else if (options.urgentTurnaround) {
    lines.push('Turnaround: Priority 24-Hour Express');
  }
  if (typeof options.totalPrice === 'number' && Number.isFinite(options.totalPrice)) {
    lines.push(`Estimated Budget: ${formatPkr(options.totalPrice)} PKR`);
  }
  if (options.uploadedFiles && options.uploadedFiles.length > 0) {
    lines.push('', 'Uploaded Footage & Photos:');
    for (const file of options.uploadedFiles) {
      if (isVerifiedCloudinaryUrl(file.url)) {
        lines.push(`- ${file.name} (${formatFileSize(file.size)}): ${file.url}`);
      }
    }
  } else if (options.localFileNames && options.localFileNames.length > 0) {
    lines.push(
      '',
      `Files to attach in this chat (${options.localFileNames.length}): ${options.localFileNames.join(', ')}`,
    );
  }
  if (options.brief?.trim()) {
    lines.push('', `Project Brief: ${options.brief.trim()}`);
  }
  return lines.join('\n');
}

export function buildWhatsAppUrl(
  studioPhone: string,
  options: WhatsAppMessageOptions,
): string {
  const digits = sanitizeWhatsAppDigits(studioPhone);
  const message = encodeURIComponent(buildWhatsAppMessage(options));
  return `https://wa.me/${digits}?text=${message}`;
}

export function computeEstimateSummary(
  basePrice: number,
  urgentTurnaround: boolean,
  standardWindow: string,
): EstimateSummary {
  const safeBase = Math.max(0, Math.round(basePrice));
  const rushFee = urgentTurnaround ? Math.round(safeBase * 0.35) : 0;
  return {
    basePrice: safeBase,
    rushFee,
    totalPrice: safeBase + rushFee,
    deliveryWindow: urgentTurnaround ? '24-Hour Express Delivery' : standardWindow,
    currency: 'PKR',
  };
}

export function generateReferenceCode(seedText: string, timestampMs: number): string {
  let hash = 2166136261;
  const input = `${seedText.trim().toLowerCase()}-${timestampMs}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = Math.abs(hash).toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  return `RE-${suffix}`;
}

export interface EditableStudioContact {
  whatsappDisplay: string;
  email: string;
}

export interface StudioContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof EditableStudioContact, string>>;
}

export function validateStudioContact(
  contact: EditableStudioContact,
): StudioContactValidationResult {
  const errors: Partial<Record<keyof EditableStudioContact, string>> = {};
  const digits = sanitizeWhatsAppDigits(contact.whatsappDisplay);
  if (digits.length < 7 || digits.length > 15) {
    errors.whatsappDisplay = 'Enter a valid WhatsApp number with country code (7–15 digits).';
  }

  const trimmedEmail = contact.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Enter a valid business email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseStoredStudioContact(
  raw: string | null,
  fallback: EditableStudioContact,
): EditableStudioContact {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<EditableStudioContact>;
    if (
      typeof parsed?.whatsappDisplay !== 'string' ||
      typeof parsed?.email !== 'string'
    ) {
      return fallback;
    }
    const candidate: EditableStudioContact = {
      whatsappDisplay: parsed.whatsappDisplay.trim(),
      email: parsed.email.trim(),
    };
    return validateStudioContact(candidate).valid ? candidate : fallback;
  } catch {
    return fallback;
  }
}

export const INQUIRY_FIELD_LIMITS = {
  name: 120,
  whatsapp: 32,
  serviceId: 40,
  planId: 40,
  brief: 3000,
} as const;

export const MAX_UPLOAD_FILES = 10;
export const MAX_UPLOAD_FILE_BYTES = 100 * 1024 * 1024; // 100 MB per file

const BLOCKED_EXTENSIONS = new Set([
  '.svg',
  '.svgz',
  '.html',
  '.htm',
  '.xhtml',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.php',
  '.exe',
  '.dll',
  '.sh',
  '.bat',
  '.cmd',
  '.msi',
  '.apk',
]);

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.heic',
  '.heif',
  '.gif',
  '.avif',
  '.bmp',
]);

const VIDEO_EXTENSIONS = new Set([
  '.mp4',
  '.mov',
  '.m4v',
  '.webm',
  '.3gp',
  '.3gpp',
  '.mkv',
  '.avi',
  '.mpeg',
  '.mpg',
]);

function getLowerExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : '';
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
}

export function classifyMediaFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true; kind: 'image' | 'video' } | { ok: false; error: string } {
  const ext = getLowerExtension(file.name);
  const mime = (file.type || '').toLowerCase().trim();

  if (BLOCKED_EXTENSIONS.has(ext) || mime === 'image/svg+xml' || mime === 'text/html') {
    return {
      ok: false,
      error: `"${file.name}" is not a supported photo or video format.`,
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: `"${file.name}" appears to be empty.`,
    };
  }

  if (file.size > MAX_UPLOAD_FILE_BYTES) {
    return {
      ok: false,
      error: `"${file.name}" exceeds the 100 MB limit per file.`,
    };
  }

  const isImage = mime.startsWith('image/') || (!mime && IMAGE_EXTENSIONS.has(ext));
  const isVideo = mime.startsWith('video/') || (!mime && VIDEO_EXTENSIONS.has(ext));

  if (isImage) return { ok: true, kind: 'image' };
  if (isVideo) return { ok: true, kind: 'video' };

  return {
    ok: false,
    error: `"${file.name}" must be a photo or video file.`,
  };
}

export function validateCloudinaryConfig(
  cloudName: string,
  uploadPreset: string,
): { valid: boolean; endpoint?: string } {
  const safeCloud = cloudName.trim();
  const safePreset = uploadPreset.trim();
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(safeCloud)) return { valid: false };
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(safePreset)) return { valid: false };
  return {
    valid: true,
    endpoint: `https://api.cloudinary.com/v1_1/${safeCloud}/auto/upload`,
  };
}

export function isVerifiedCloudinaryUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
  } catch {
    return false;
  }
}



