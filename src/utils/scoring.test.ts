import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildComparisonRows,
  computeCategoryScores,
  formatConvertedPrice,
  rankDevicesForBuyer,
  searchCatalog,
} from './scoring';
import type { Article, Device } from '../types/ahadex';

const mockGamingPhone: Device = {
  id: 'gaming-a',
  name: 'Gaming Reference A',
  brand: 'POCO',
  category: 'smartphone',
  intents: ['gaming', 'value'],
  releaseDate: '2026-01',
  priceUsd: 289,
  priceVerifiedDate: 'Dec 2026',
  image: '/test-a.jpg',
  imageAlt: 'Gaming Reference A',
  summary: 'Performance first phone.',
  bestFor: 'Sustained gaming',
  specs: {
    display: '6.67" 120Hz AMOLED',
    processor: 'Snapdragon 7+ Gen 3',
    gpu: 'Adreno 732',
    ram: '12GB LPDDR5X',
    storage: '256GB UFS 4.0',
    camera: '50MP OIS + 8MP Ultrawide',
    battery: '5500 mAh',
    charging: '90W Wired',
    connectivity: '5G, Wi-Fi 6',
    softwareSupport: '3 OS / 4 yrs security',
    cooling: '5000mm² Vapor Chamber',
    weight: '193g',
    build: 'Glass front, polymer frame',
  },
  metrics: {
    antutuPublicEstimate: 1410000,
    batteryCapacityMah: 5500,
    chargingWatts: 90,
    refreshRateHz: 120,
    peakBrightnessNits: 2400,
    storageSpeedScore: 92,
    thermalStabilityPct: 86,
    mainSensorSizeMm: 74,
  },
  scores: {
    gaming: {
      processorGpu: 92,
      thermalDesign: 88,
      batteryEndurance: 84,
      displayResponse: 90,
      softwareSupport: 74,
    },
    camera: {
      mainSensor: 72,
      imageProcessing: 68,
      ultrawide: 55,
      telephoto: 35,
      videoCapability: 70,
    },
    battery: {
      capacityWhOrMah: 86,
      chargingSpeed: 92,
      chipEfficiency: 84,
    },
    value: {
      priceToSpecRatio: 94,
      buildDurability: 74,
      longevity: 76,
    },
  },
  pros: ['High GPU headroom'],
  cons: ['No telephoto lens'],
  evidenceNote: 'Public spec sheet verified.',
  limitationNote: 'Ultrawide camera is basic.',
  dataSource: 'Manufacturer Spec Sheet',
  availabilityRegions: ['Global'],
  has3DModel: true,
  finishHex: '#1e293b',
};

const mockCameraPhone: Device = {
  ...mockGamingPhone,
  id: 'camera-b',
  name: 'Camera Reference B',
  brand: 'Google',
  intents: ['photography'],
  bestFor: 'Computational photography',
  priceUsd: 469,
  metrics: {
    ...mockGamingPhone.metrics,
    antutuPublicEstimate: 980000,
    batteryCapacityMah: 4950,
    chargingWatts: 30,
  },
  scores: {
    gaming: {
      processorGpu: 72,
      thermalDesign: 68,
      batteryEndurance: 74,
      displayResponse: 82,
      softwareSupport: 96,
    },
    camera: {
      mainSensor: 92,
      imageProcessing: 95,
      ultrawide: 84,
      telephoto: 62,
      videoCapability: 88,
    },
    battery: {
      capacityWhOrMah: 74,
      chargingSpeed: 54,
      chipEfficiency: 76,
    },
    value: {
      priceToSpecRatio: 82,
      buildDurability: 88,
      longevity: 95,
    },
  },
};

test('formatConvertedPrice converts USD to BDT accurately', () => {
  assert.equal(formatConvertedPrice(300, 'USD'), '$300');
  assert.equal(formatConvertedPrice(100, 'BDT'), '৳12,100');
});

test('computeCategoryScores returns bounded weighted scores', () => {
  const gScores = computeCategoryScores(mockGamingPhone);
  const cScores = computeCategoryScores(mockCameraPhone);
  assert.ok(gScores.gamingScore > cScores.gamingScore);
  assert.ok(cScores.cameraScore > gScores.cameraScore);
  assert.ok(gScores.batteryScore > cScores.batteryScore);
});

test('rankDevicesForBuyer prioritizes within-budget devices and adapts to usage intent', () => {
  const gamingRanked = rankDevicesForBuyer([mockCameraPhone, mockGamingPhone], {
    budgetUsd: 350,
    country: 'United States',
    currency: 'USD',
    preferredBrand: 'Any',
    mainUsage: 'gaming',
    category: 'smartphone',
    gamingPriority: 10,
    cameraPriority: 2,
    batteryPriority: 6,
  });

  assert.equal(gamingRanked[0].device.id, 'gaming-a');
  assert.equal(gamingRanked[0].withinBudget, true);
  assert.equal(gamingRanked[1].withinBudget, false);

  const photoRanked = rankDevicesForBuyer([mockGamingPhone, mockCameraPhone], {
    budgetUsd: 600,
    country: 'United States',
    currency: 'USD',
    preferredBrand: 'Any',
    mainUsage: 'photography',
    category: 'smartphone',
    gamingPriority: 2,
    cameraPriority: 10,
    batteryPriority: 4,
  });

  assert.equal(photoRanked[0].device.id, 'camera-b');
});

test('buildComparisonRows produces 11 structured comparison rows with winners', () => {
  const rows = buildComparisonRows(mockGamingPhone, mockCameraPhone);
  assert.equal(rows.length, 11);
  const priceRow = rows.find((r) => r.label === 'Verified Price');
  assert.equal(priceRow?.winner, 'left');
  const camRow = rows.find((r) => r.label === 'Camera');
  assert.equal(camRow?.winner, 'right');
});

test('searchCatalog filters devices and articles case-insensitively', () => {
  const articles: Article[] = [
    {
      slug: 'best-gaming-phones',
      title: 'Best Gaming Phones Under $300',
      shortTitle: 'Gaming Under $300',
      category: 'Buying Guide',
      pillar: true,
      intent: 'gaming',
      summary: 'Sustained frame rates and heat.',
      intro: 'Intro',
      author: 'Editorial Team',
      authorRole: 'Hardware Researcher',
      reviewer: 'Lead Editor',
      publishedDate: 'Dec 12, 2026',
      updatedDate: 'Dec 22, 2026',
      readingTime: '11 min read',
      researchMethod: 'Public specs & benchmarks',
      heroImage: '/hero.jpg',
      heroImageAlt: 'Hero',
      heroCaption: 'Caption',
      isFeatured: true,
      relatedSlugs: [],
      toc: [],
      quickVerdicts: [],
      spotlights: [],
      buyingAdvice: [],
      keyTakeaways: [],
      faqs: [],
    },
  ];
  const res = searchCatalog('gaming', [mockGamingPhone, mockCameraPhone], articles);
  assert.equal(res.devices.length, 1);
  assert.equal(res.devices[0].id, 'gaming-a');
  assert.equal(res.articles.length, 1);
});
