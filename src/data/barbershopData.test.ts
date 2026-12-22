import { AKRUTI_SERVICES, akrutiServicesFor } from './akrutiServices';
import { existsSync } from 'node:fs';
import {
  STYLIST_CURATED_LOOKS, SLOT_ORDER, ITEM_BY_KEY, getCuratedLook, buildDynamicBridalWhatsAppUrl,
} from './bridalLookBuilderData';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_INFO,
  SERVICE_ITEMS,
  FAITHFUL_REVIEWS,
  DEFAULT_HERO_CROP,
  filterServicesByCategory,
  clampHeroCropConfig,
  validatePublicCopyCompliance,
  buildHairSalonSchemaJsonLd,
  calculateHeroParallaxOffsets,
  computeGlimmerFlashIntensity,
  createInitialGlimmerParticles,
  getNextThemeMode,
  getThemePaletteTokens,
  PRODUCT_ITEMS,
  filterProductsByCategory,
  buildProductWhatsAppUrl,
} from './barbershopData';

test('filterServicesByCategory returns all 9 items for "all" and filters subsets accurately', () => {
  const all = filterServicesByCategory(SERVICE_ITEMS, 'all');
  assert.equal(all.length, 9);

  const hair = filterServicesByCategory(SERVICE_ITEMS, 'hair');
  assert.equal(hair.length, 4);
  assert.ok(hair.some((s) => s.id === 'mens-grooming'));
  assert.ok(hair.every((s) => s.category === 'hair'));

  const skin = filterServicesByCategory(SERVICE_ITEMS, 'skin');
  assert.equal(skin.length, 1);
  assert.ok(skin.every((s) => s.category === 'skin'));

  const bridal = filterServicesByCategory(SERVICE_ITEMS, 'bridal');
  assert.equal(bridal.length, 4);
  assert.ok(bridal.every((s) => s.category === 'bridal'));
});

test('validatePublicCopyCompliance passes for official Akruti Salon & Academy Rajkot data and catches unconfirmed prices or unrelated domain', () => {
  const compliance = validatePublicCopyCompliance(SERVICE_ITEMS, FAITHFUL_REVIEWS, BUSINESS_INFO);
  assert.equal(compliance.valid, true);
  assert.deepEqual(compliance.violations, []);

  // Verify it catches a fabricated dollar price in a service card
  const badServices = [
    ...SERVICE_ITEMS,
    {
      ...SERVICE_ITEMS[0],
      id: 'fake-price-card',
      priceNote: 'Starting at $30',
    },
  ];
  const badResult = validatePublicCopyCompliance(badServices, FAITHFUL_REVIEWS, BUSINESS_INFO);
  assert.equal(badResult.valid, false);
  assert.ok(badResult.violations.some((v) => v.includes('fake-price-card')));
});

test('clampHeroCropConfig constrains scale, offset, and overlap within safe responsive bounds', () => {
  const clamped = clampHeroCropConfig({
    cutoutMode: 'hybrid_photo_cutout',
    desktopScale: 2.5,
    desktopOffsetY: -99,
    mobileScale: 0.4,
    mobileOffsetY: 99,
    titleOverlapPercent: 95,
  });

  assert.equal(clamped.desktopScale, 1.25);
  assert.equal(clamped.desktopOffsetY, -40);
  assert.equal(clamped.mobileScale, 0.75);
  assert.equal(clamped.mobileOffsetY, 36);
  assert.equal(clamped.titleOverlapPercent, 60);
  assert.equal(DEFAULT_HERO_CROP.cutoutMode, 'vector_studio_cutout');
});

test('buildHairSalonSchemaJsonLd includes verified Akruti Salon & Academy Rajkot fields without fabricated ratings or hours', () => {
  const schema = buildHairSalonSchemaJsonLd(BUSINESS_INFO) as Record<string, unknown>;
  assert.equal(schema['@type'], 'HairSalon');
  assert.equal(schema.name, 'Akruti Salon & Academy');
  assert.equal(schema.telephone, '+91-96381-32011');
  assert.deepEqual(schema.sameAs, ['https://www.instagram.com/akruti_salon_academy/']);
  assert.equal(schema.email, 'akrutipatel111144@gmail.com');
  assert.equal(BUSINESS_INFO.phoneHref, 'tel:+919638132011');
  assert.equal(BUSINESS_INFO.bookingUrl, 'https://wa.me/919638132011');
  assert.match(BUSINESS_INFO.fullAddress, /E-212.*Indira Circle.*360005/);
  assert.equal(new URL(BUSINESS_INFO.googleMapsUrl).searchParams.get('query_place_id'), 'ChIJD2jTJCvKWTkRLB_5A1E1WQM');
  assert.equal('aggregateRating' in schema, false);
  assert.equal('openingHours' in schema, false);
  assert.equal('priceRange' in schema, false);
});

test('calculateHeroParallaxOffsets separates title and model planes in opposite directions and zeroes out when disabled', () => {
  const active = calculateHeroParallaxOffsets(0.5, -0.5, true);
  assert.equal(active.titleX, -5);
  assert.equal(active.modelX, 7);
  assert.equal(active.toolsX, 10);

  const disabled = calculateHeroParallaxOffsets(0.8, 0.8, false);
  assert.equal(disabled.titleX, 0);
  assert.equal(disabled.modelX, 0);
  assert.equal(disabled.toolsX, 0);
});

test('createInitialGlimmerParticles and computeGlimmerFlashIntensity produce bounded glints that peak at sin(phase)=1', () => {
  const particles = createInitialGlimmerParticles(64);
  assert.equal(particles.length, 64);
  assert.ok(particles.every((p) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1));

  // At phase = PI/2 (sin = 1), the glint catches maximum light
  const peak = computeGlimmerFlashIntensity(Math.PI / 2, 10, 1);
  // At phase = -PI/2 (sin = -1), specular flash is 0
  const trough = computeGlimmerFlashIntensity(-Math.PI / 2, 10, 1);

  assert.equal(peak.specularFlash, 1);
  assert.equal(trough.specularFlash, 0);
  assert.ok(peak.totalAlpha > trough.totalAlpha);
});

test('getNextThemeMode and getThemePaletteTokens toggle cleanly between dark and light palettes', () => {
  assert.equal(getNextThemeMode('dark'), 'light');
  assert.equal(getNextThemeMode('light'), 'dark');

  const darkTokens = getThemePaletteTokens('dark');
  const lightTokens = getThemePaletteTokens('light');
  assert.equal(darkTokens.canvasBg, '#0C0907');
  assert.equal(lightTokens.canvasBg, '#F5F6F7');
  assert.notEqual(darkTokens.textPrimary, lightTokens.textPrimary);
});

test('filterProductsByCategory and buildProductWhatsAppUrl filter and format salon products accurately', () => {
  const allProducts = filterProductsByCategory(PRODUCT_ITEMS, 'all');
  assert.equal(allProducts.length, 9);

  const hairProducts = filterProductsByCategory(PRODUCT_ITEMS, 'hair');
  assert.equal(hairProducts.length, 3);
  assert.ok(hairProducts.every((p) => p.category === 'hair'));

  const stylingProducts = filterProductsByCategory(PRODUCT_ITEMS, 'styling');
  assert.equal(stylingProducts.length, 3);
  assert.ok(stylingProducts.every((p) => p.category === 'styling'));

  const skinProducts = filterProductsByCategory(PRODUCT_ITEMS, 'skin');
  assert.equal(skinProducts.length, 3);
  assert.ok(skinProducts.every((p) => p.category === 'skin'));

  const waUrl = buildProductWhatsAppUrl(['Matte Molding Hair Clay', 'Moroccan Argan & Rose Hair Elixir']);
  assert.ok(waUrl.startsWith('https://wa.me/919638132011?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Matte Molding Hair Clay'));
  assert.ok(decodeURIComponent(waUrl).includes('Moroccan Argan & Rose Hair Elixir'));
});

test('six bridal presets have local photos, compatible layers and matching booking details', () => {
  assert.equal(new Set(STYLIST_CURATED_LOOKS.map(p => p.photo)).size, 6);
  for (const preset of STYLIST_CURATED_LOOKS) {
    const { selection, name, jewellery, photo } = preset;
    assert.ok(existsSync('public' + photo));
    assert.equal(getCuratedLook(selection), preset);
    const text = new URL(buildDynamicBridalWhatsAppUrl(selection, [])).searchParams.get('text')!;
    assert.ok(text.includes(name) && text.includes(jewellery));
    for (const slot of SLOT_ORDER) {
      const item = ITEM_BY_KEY[selection[slot]];
      assert.equal(item.slot, slot);
      assert.ok(text.includes(item.name));
      if (slot !== 'nails') assert.ok(existsSync('public/assets/bridals/try-on/' + item.key + '.webp'));
    }
    assert.equal(getCuratedLook({ ...selection, makeup: '' }), undefined);
  }
});

test('Akruti filters cover each illustrated service and both academy courses', () => {
  const all = akrutiServicesFor('all');
  assert.deepEqual(all, AKRUTI_SERVICES);
  assert.equal(new Set(all.map(item => item.id)).size, all.length);
  for (const service of all) {
    assert.ok(existsSync(`public/assets/characters/services/${service.image}.webp`));
  }
  assert.deepEqual(akrutiServicesFor('academy').map(item => item.id), ['makeup-training', 'hair-training']);
  for (const category of ['hair', 'skin', 'bridal'] as const) {
    assert.equal(akrutiServicesFor(category).length, 3);
    assert.ok(akrutiServicesFor(category).every(service => service.category === category));
  }
});

test('product gallery has unique selectable labels and local images', async () => {
  const { productGallery } = await import('./productGallery');
  assert.equal(new Set(productGallery.map(item => item.label)).size, productGallery.length);
  for (const item of productGallery) assert.ok(existsSync('public' + item.src), item.src);
});

test('Our Works uses local photos and a looping tunnel with distinct neighbours', async () => {
  const { workImages } = await import('./workImages');
  const { TUBE, autoDive, photoFor } = await import('../components/ui/cylinder-tunnel-gallery');
  const count = workImages.length;
  assert.equal(new Set(workImages.map(image => image.src)).size, count);
  for (const { src, alt } of workImages) assert.ok(alt && existsSync('public' + src), src);
  const used = new Set<number>();
  for (let ring = 0; ring < TUBE.rings; ring++) {
    for (let i = 0; i < TUBE.around; i++) {
      const index = photoFor(ring, i, count);
      used.add(index);
      assert.notEqual(index, photoFor(ring, (i + 1) % TUBE.around, count));
      assert.notEqual(index, photoFor(ring + 1, i, count));
    }
  }
  assert.equal(used.size, count);
  assert.equal(autoDive(0, 15), autoDive(15, 15));
  assert.equal(autoDive(8, 15), 1);
  assert.equal(autoDive(-7, 15), autoDive(8, 15));
});

test('Akruti carousel has local packshots and a product for each filter', async () => {
  const { akrutiProducts } = await import('./akrutiProducts');
  const { existsSync } = await import('node:fs');
  assert.equal(new Set(akrutiProducts.map(p => p.id)).size, akrutiProducts.length);
  for (const category of ['hair', 'styling', 'skin']) {
    assert.ok(akrutiProducts.some(p => p.category === category));
  }
  for (const product of akrutiProducts) {
    assert.ok(existsSync('public' + product.image), product.image);
  }
});

test('bridal looks have local images and individual Akruti booking links', async () => {
  const { BRIDAL_LOOKS, buildBridalWhatsAppUrl } = await import('./bridalLookbookData');
  const { existsSync } = await import('node:fs');
  assert.equal(BRIDAL_LOOKS.length, 6);
  for (const look of BRIDAL_LOOKS) {
    assert.ok(existsSync('public' + look.image), look.image);
    const link = new URL(buildBridalWhatsAppUrl(look));
    assert.equal(link.pathname, '/919638132011');
    assert.ok(link.searchParams.get('text')?.includes(look.name));
  }
});
