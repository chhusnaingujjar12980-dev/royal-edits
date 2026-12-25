import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  clampSliderPosition,
  computeEstimateSummary,
  filterPortfolioProjects,
  generateReferenceCode,
  parseStoredStudioContact,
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
    footageUrl: 'ftp://bad-link',
    brief: 'too short',
  };
  const invalid = validateInquiryForm(emptyForm);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.whatsapp);
  assert.ok(invalid.errors.footageUrl);
  assert.ok(invalid.errors.brief);

  const validForm: InquiryFormData = {
    name: 'Tariq Mahmood',
    whatsapp: '+971 50 123 4567',
    serviceId: 'grading',
    planId: 'flagship',
    urgentTurnaround: true,
    footageUrl: 'https://drive.google.com/drive/folders/abc123',
    brief: 'Need 4K DaVinci color grading and sound mix for our luxury launch film.',
  };
  const valid = validateInquiryForm(validForm);
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppUrl encodes studio phone and inquiry details without collecting email', () => {
  const options = {
    name: 'Sara Khan',
    whatsapp: '+923001112233',
    serviceTitle: 'Reels & TikTok Editing',
    planName: 'Studio Retainer',
    urgentTurnaround: true,
    deliveryWindow: '24-Hour Express Delivery',
    totalPrice: 2600,
    footageUrl: 'https://drive.google.com/drive/folders/sample',
    brief: 'Need vertical 4K edits with gold captions.',
    referenceCode: 'RE-AB12CD',
  };
  const message = buildWhatsAppMessage(options);
  assert.match(message, /Sara Khan/);
  assert.doesNotMatch(message, /Email:/);
  assert.match(message, /\+923001112233/);
  assert.match(message, /Reels & TikTok Editing/);
  assert.match(message, /Studio Retainer/);
  assert.match(message, /24-Hour Express Delivery/);
  assert.match(message, /\$2,600 USD/);
  assert.match(message, /https:\/\/drive\.google\.com\/drive\/folders\/sample/);
  assert.match(message, /Need vertical 4K edits with gold captions\./);
  assert.match(message, /RE-AB12CD/);

  const url = buildWhatsAppUrl('+923455738006', options);
  assert.ok(url.startsWith('https://wa.me/923455738006?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.equal(decoded, message);
});

test('computeEstimateSummary calculates rush fee accurately', () => {
  const standard = computeEstimateSummary(600, false, '48–72 Hours');
  assert.equal(standard.rushFee, 0);
  assert.equal(standard.totalPrice, 600);
  assert.equal(standard.deliveryWindow, '48–72 Hours');

  const rush = computeEstimateSummary(600, true, '48–72 Hours');
  assert.equal(rush.rushFee, 210);
  assert.equal(rush.totalPrice, 810);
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


