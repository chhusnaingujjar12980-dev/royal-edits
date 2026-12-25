import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  clampSliderPosition,
  classifyMediaFile,
  computeEstimateSummary,
  filterPortfolioProjects,
  formatFileSize,
  generateReferenceCode,
  isVerifiedCloudinaryUrl,
  parseStoredStudioContact,
  validateCloudinaryConfig,
  validateInquiryForm,
  validateStudioContact,
  type InquiryFormData,
  type PortfolioItem,
} from './royalLogic';

const sampleProjects: PortfolioItem[] = [
  {
    id: 'p1',
    title: 'Tunnel Drift Reel',
    client: 'Apex Motorsport',
    category: 'Reels & TikTok',
    duration: '00:32',
    platform: 'Instagram Reels',
    outcome: '4.2M organic views',
    year: '2026',
    image: '/a.jpg',
    aspect: '9:16',
    summary: 'High-retention vertical cut.',
    deliverables: ['9:16 Master'],
    cameraLogProfile: 'ARRI LogC4',
    finalGradeName: 'Obsidian Gold',
    beforeFilter: 'none',
    afterFilter: 'none',
    gradeMetrics: { contrast: '+22%', shadows: '-14%', highlights: '+8%', saturation: '+12%' },
  },
  {
    id: 'p2',
    title: 'Cliffside Residence Film',
    client: 'Atelier Aurelia',
    category: 'Color Grading',
    duration: '02:45',
    platform: '4K Cinema',
    outcome: '+310% booking inquiries',
    year: '2026',
    image: '/b.jpg',
    aspect: '16:9',
    summary: 'Twilight architectural grade.',
    deliverables: ['4K ProRes 422'],
    cameraLogProfile: 'RED IPP2',
    finalGradeName: 'Mediterranean Amber',
    beforeFilter: 'none',
    afterFilter: 'none',
    gradeMetrics: { contrast: '+18%', shadows: '-10%', highlights: '+6%', saturation: '+10%' },
  },
];

test('clampSliderPosition enforces safe visual bounds', () => {
  assert.equal(clampSliderPosition(-10), 4);
  assert.equal(clampSliderPosition(120), 96);
  assert.equal(clampSliderPosition(52.34), 52.3);
  assert.equal(clampSliderPosition(Number.NaN), 50);
});

test('filterPortfolioProjects returns all or matching category items', () => {
  assert.equal(filterPortfolioProjects(sampleProjects, 'All').length, 2);
  const reels = filterPortfolioProjects(sampleProjects, 'Reels & TikTok');
  assert.equal(reels.length, 1);
  assert.equal(reels[0].id, 'p1');
  assert.equal(filterPortfolioProjects(sampleProjects, 'YouTube').length, 0);
});

test('validateInquiryForm catches missing or invalid fields and accepts valid input', () => {
  const emptyForm: InquiryFormData = {
    name: ' ',
    whatsapp: '123',
    serviceId: 'reels',
    planId: 'creator',
    urgentTurnaround: false,
    brief: 'too short',
  };
  const invalid = validateInquiryForm(emptyForm);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.whatsapp);
  assert.ok(invalid.errors.brief);

  const validForm: InquiryFormData = {
    name: 'Tariq Mahmood',
    whatsapp: '+971 50 123 4567',
    serviceId: 'grading',
    planId: 'flagship',
    urgentTurnaround: true,
    brief: 'Need 4K DaVinci color grading and sound mix for our luxury launch film.',
  };
  const valid = validateInquiryForm(validForm);
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppUrl includes uploaded cloud links or local filenames without email or Drive fields', () => {
  const uploadedMessage = buildWhatsAppMessage({
    name: 'Sara Khan',
    whatsapp: '+923001112233',
    serviceTitle: 'Reels & TikTok Editing',
    planName: 'Studio Retainer',
    deliveryWindow: '24-Hour Express Delivery',
    totalPrice: 8000,
    uploadedFiles: [
      {
        name: 'hero_clip.mp4',
        size: 12 * 1024 * 1024,
        kind: 'video',
        url: 'https://res.cloudinary.com/demo/video/upload/v1/royal-edits-inquiries/hero_clip.mp4',
      },
    ],
    brief: 'Need vertical 4K edits with gold captions.',
    referenceCode: 'RE-AB12CD',
  });
  assert.match(uploadedMessage, /Sara Khan/);
  assert.match(uploadedMessage, /Estimated Budget: Rs\. 8,000 PKR/);
  assert.doesNotMatch(uploadedMessage, /USD|\$/);
  assert.doesNotMatch(uploadedMessage, /Email:/);
  assert.match(uploadedMessage, /Uploaded Footage & Photos:/);
  assert.match(uploadedMessage, /hero_clip\.mp4 \(12\.0 MB\): https:\/\/res\.cloudinary\.com\//);

  const localMessage = buildWhatsAppMessage({
    name: 'Zainab',
    serviceTitle: 'Color Grading & Cinematic VFX',
    localFileNames: ['clip1.mp4', 'still.jpg'],
    brief: 'Warm gold grade please.',
  });
  assert.match(localMessage, /Files to attach in this chat \(2\): clip1\.mp4, still\.jpg/);

  const url = buildWhatsAppUrl('+923455738006', {
    name: 'Sara Khan',
    serviceTitle: 'Reels & TikTok Editing',
    brief: 'Need vertical 4K edits with gold captions.',
  });
  assert.ok(url.startsWith('https://wa.me/923455738006?text='));
});

test('computeEstimateSummary calculates rush fee accurately in PKR', () => {
  const standard = computeEstimateSummary(2000, false, '48–72 Hours');
  assert.equal(standard.rushFee, 0);
  assert.equal(standard.totalPrice, 2000);
  assert.equal(standard.currency, 'PKR');
  assert.equal(standard.deliveryWindow, '48–72 Hours');

  const rush = computeEstimateSummary(2000, true, '48–72 Hours');
  assert.equal(rush.rushFee, 700);
  assert.equal(rush.totalPrice, 2700);
  assert.equal(rush.currency, 'PKR');
  assert.equal(rush.deliveryWindow, '24-Hour Express Delivery');
});

test('generateReferenceCode produces deterministic RE-prefixed codes', () => {
  const a = generateReferenceCode('Royal Client', 1700000000000);
  const b = generateReferenceCode('Royal Client', 1700000000000);
  assert.equal(a, b);
  assert.match(a, /^RE-[A-Z0-9]{6}$/);
});

test('validateStudioContact accepts valid phone/email and rejects invalid entries', () => {
  const bad = validateStudioContact({ whatsappDisplay: '123', email: 'not-an-email' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.whatsappDisplay);
  assert.ok(bad.errors.email);

  const good = validateStudioContact({
    whatsappDisplay: '+92 300 555 1234',
    email: 'studio@royaledits.com',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('parseStoredStudioContact restores valid saved data and falls back safely', () => {
  const fallback = { whatsappDisplay: '+971 50 884 1920', email: 'bookings@royaledits.studio' };
  assert.deepEqual(parseStoredStudioContact(null, fallback), fallback);
  assert.deepEqual(parseStoredStudioContact('{broken-json', fallback), fallback);
  assert.deepEqual(
    parseStoredStudioContact(
      JSON.stringify({ whatsappDisplay: '12', email: 'bad' }),
      fallback,
    ),
    fallback,
  );
  assert.deepEqual(
    parseStoredStudioContact(
      JSON.stringify({ whatsappDisplay: ' +44 7700 900123 ', email: ' hello@royal.co.uk ' }),
      fallback,
    ),
    { whatsappDisplay: '+44 7700 900123', email: 'hello@royal.co.uk' },
  );
});

test('classifyMediaFile allows gallery photos/videos and blocks unsafe or oversized files', () => {
  assert.deepEqual(
    classifyMediaFile({ name: 'reel.mp4', type: 'video/mp4', size: 4_000_000 }),
    { ok: true, kind: 'video' },
  );
  assert.deepEqual(
    classifyMediaFile({ name: 'photo.HEIC', type: '', size: 1_500_000 }),
    { ok: true, kind: 'image' },
  );
  assert.equal(
    classifyMediaFile({ name: 'xss.svg', type: 'image/svg+xml', size: 1200 }).ok,
    false,
  );
  assert.equal(
    classifyMediaFile({ name: 'malware.exe', type: 'application/octet-stream', size: 2000 }).ok,
    false,
  );
  assert.equal(
    classifyMediaFile({ name: 'huge.mov', type: 'video/quicktime', size: 101 * 1024 * 1024 }).ok,
    false,
  );
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(5 * 1024 * 1024), '5.0 MB');
});

test('validateCloudinaryConfig and isVerifiedCloudinaryUrl enforce strict HTTPS allowlists', () => {
  assert.equal(validateCloudinaryConfig('', '').valid, false);
  assert.equal(validateCloudinaryConfig('bad/cloud', 'preset').valid, false);
  assert.deepEqual(validateCloudinaryConfig('royal-edits', 'unsigned_uploads'), {
    valid: true,
    endpoint: 'https://api.cloudinary.com/v1_1/royal-edits/auto/upload',
  });
  assert.equal(
    isVerifiedCloudinaryUrl('https://res.cloudinary.com/royal-edits/video/upload/v1/a.mp4'),
    true,
  );
  assert.equal(isVerifiedCloudinaryUrl('http://res.cloudinary.com/a.mp4'), false);
  assert.equal(isVerifiedCloudinaryUrl('https://evil.example.com/a.mp4'), false);
});


