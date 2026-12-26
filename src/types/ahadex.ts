export type DeviceCategory = 'smartphone' | 'laptop' | 'tablet';
export type DiscoveryIntent = 'gaming' | 'photography' | 'battery' | 'value';

export type AppView =
  | { type: 'home' }
  | { type: 'article'; slug: string }
  | { type: 'compare'; leftId?: string; rightId?: string }
  | { type: 'buyer-engine' }
  | { type: 'category'; filter: 'all' | DeviceCategory | DiscoveryIntent | 'guides' }
  | { type: 'trust'; page: TrustPageId }
  | { type: 'not-found'; requestedPath: string };

export type TrustPageId =
  | 'about'
  | 'contact'
  | 'editorial-policy'
  | 'review-methodology'
  | 'privacy-policy'
  | 'cookie-policy'
  | 'terms-of-service'
  | 'affiliate-disclosure';

export interface ComponentScoreBreakdown {
  gaming: {
    processorGpu: number;
    thermalDesign: number;
    batteryEndurance: number;
    displayResponse: number;
    softwareSupport: number;
  };
  camera: {
    mainSensor: number;
    imageProcessing: number;
    ultrawide: number;
    telephoto: number;
    videoCapability: number;
  };
  battery: {
    capacityWhOrMah: number;
    chargingSpeed: number;
    chipEfficiency: number;
  };
  value: {
    priceToSpecRatio: number;
    buildDurability: number;
    longevity: number;
  };
}

export interface Device {
  id: string;
  name: string;
  brand: string;
  category: DeviceCategory;
  intents: DiscoveryIntent[];
  releaseDate: string;
  priceUsd: number;
  priceVerifiedDate: string;
  image: string;
  imageAlt: string;
  summary: string;
  bestFor: string;
  specs: {
    display: string;
    processor: string;
    gpu: string;
    ram: string;
    storage: string;
    camera: string;
    battery: string;
    charging: string;
    connectivity: string;
    softwareSupport: string;
    cooling: string;
    weight: string;
    build: string;
  };
  metrics: {
    antutuPublicEstimate: number; // public reference score
    batteryCapacityMah: number;
    chargingWatts: number;
    refreshRateHz: number;
    peakBrightnessNits: number;
    storageSpeedScore: number; // 0-100 normalized for visual bar
    thermalStabilityPct: number; // public sustained stress %
    mainSensorSizeMm: number; // diagonal or optical factor normalized for bar
  };
  scores: ComponentScoreBreakdown;
  pros: string[];
  cons: string[];
  evidenceNote: string;
  limitationNote: string;
  dataSource: string;
  availabilityRegions: string[];
  has3DModel: boolean;
  finishHex: string;
}

export interface HardwareHotspot {
  id: string;
  label: string;
  part: string;
  view: 'front' | 'rear' | 'internals';
  position: [number, number, number];
  summary: string;
  whyItMatters: string;
  realSpecNote: string;
}

export interface ArticleDeviceSpotlight {
  deviceId: string;
  awardLabel: string;
  verdictSummary: string;
  performanceAnalysis: string;
  cameraAnalysis: string;
  batteryAnalysis: string;
  idealBuyer: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface Article {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  pillar: boolean;
  intent: DiscoveryIntent;
  summary: string;
  intro: string;
  author: string;
  authorRole: string;
  reviewer: string;
  publishedDate: string;
  updatedDate: string;
  readingTime: string;
  researchMethod: string;
  heroImage: string;
  heroImageAlt: string;
  heroCaption: string;
  isFeatured: boolean;
  toc: { id: string; label: string }[];
  quickVerdicts: { label: string; deviceId: string; reason: string }[];
  spotlights: ArticleDeviceSpotlight[];
  buyingAdvice: { profile: string; deviceId: string; reason: string }[];
  keyTakeaways: string[];
  faqs: ArticleFaq[];
  relatedSlugs: string[];
}

export interface ExplainerTopic {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  summary: string;
  comparisonA: { label: string; points: string[] };
  comparisonB: { label: string; points: string[] };
  takeaway: string;
  visualImage: string;
  visualAlt: string;
  interactiveMetricLabel: string;
  interactiveValues: { label: string; a: number; b: number; unit: string; note: string }[];
}

export interface SmartBuyerInput {
  budgetUsd: number;
  country: 'United States' | 'Bangladesh' | 'India' | 'United Kingdom' | 'European Union';
  currency: 'USD' | 'BDT' | 'INR' | 'GBP' | 'EUR';
  preferredBrand: string; // 'Any' or brand name
  mainUsage: DiscoveryIntent;
  category: 'smartphone' | 'laptop' | 'tablet' | 'all';
  gamingPriority: number; // 1-10
  cameraPriority: number; // 1-10
  batteryPriority: number; // 1-10
}

export interface RankedDeviceResult {
  device: Device;
  overallScore: number;
  gamingScore: number;
  cameraScore: number;
  batteryScore: number;
  valueScore: number;
  whyRecommended: string;
  tradeoffNote: string;
  withinBudget: boolean;
}
