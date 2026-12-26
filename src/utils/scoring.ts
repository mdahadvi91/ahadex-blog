import type {
  Article,
  Device,
  RankedDeviceResult,
  SmartBuyerInput,
} from '../types/ahadex';

export const CURRENCY_RATES: Record<SmartBuyerInput['currency'], { rate: number; symbol: string }> = {
  USD: { rate: 1, symbol: '$' },
  BDT: { rate: 121, symbol: '৳' },
  INR: { rate: 84, symbol: '₹' },
  GBP: { rate: 0.79, symbol: '£' },
  EUR: { rate: 0.92, symbol: '€' },
};

export function formatConvertedPrice(
  priceUsd: number,
  currency: SmartBuyerInput['currency'],
): string {
  const { rate, symbol } = CURRENCY_RATES[currency];
  const converted = Math.round(priceUsd * rate);
  return `${symbol}${converted.toLocaleString('en-US')}`;
}

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function computeCategoryScores(device: Device) {
  const g = device.scores.gaming;
  const c = device.scores.camera;
  const b = device.scores.battery;
  const v = device.scores.value;

  const gamingScore = Math.round(
    g.processorGpu * 0.34 +
      g.thermalDesign * 0.22 +
      g.batteryEndurance * 0.16 +
      g.displayResponse * 0.18 +
      g.softwareSupport * 0.1,
  );

  const cameraScore = Math.round(
    c.mainSensor * 0.32 +
      c.imageProcessing * 0.26 +
      c.ultrawide * 0.14 +
      c.telephoto * 0.12 +
      c.videoCapability * 0.16,
  );

  const batteryScore = Math.round(
    b.capacityWhOrMah * 0.42 + b.chargingSpeed * 0.28 + b.chipEfficiency * 0.3,
  );

  const valueScore = Math.round(
    avg([v.priceToSpecRatio * 1.15, v.buildDurability * 0.9, v.longevity * 0.95]),
  );

  return {
    gamingScore: Math.min(100, gamingScore),
    cameraScore: Math.min(100, cameraScore),
    batteryScore: Math.min(100, batteryScore),
    valueScore: Math.min(100, valueScore),
  };
}

export function rankDevicesForBuyer(
  devices: Device[],
  input: SmartBuyerInput,
): RankedDeviceResult[] {
  const filtered = devices.filter((device) => {
    if (input.category !== 'all' && device.category !== input.category) {
      return false;
    }
    if (
      input.preferredBrand !== 'Any' &&
      device.brand.toLowerCase() !== input.preferredBrand.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const weightSum = Math.max(
    1,
    input.gamingPriority + input.cameraPriority + input.batteryPriority + 4,
  );

  const usageBonus: Record<SmartBuyerInput['mainUsage'], keyof ReturnType<typeof computeCategoryScores>> = {
    gaming: 'gamingScore',
    photography: 'cameraScore',
    battery: 'batteryScore',
    value: 'valueScore',
  };

  const results: RankedDeviceResult[] = filtered.map((device) => {
    const scores = computeCategoryScores(device);
    const primaryKey = usageBonus[input.mainUsage];
    const baseWeighted =
      (scores.gamingScore * input.gamingPriority +
        scores.cameraScore * input.cameraPriority +
        scores.batteryScore * input.batteryPriority +
        scores.valueScore * 4) /
      weightSum;

    const withinBudget = device.priceUsd <= input.budgetUsd;
    const budgetPenalty = withinBudget
      ? 0
      : Math.min(28, ((device.priceUsd - input.budgetUsd) / Math.max(100, input.budgetUsd)) * 35);

    const intentBoost = device.intents.includes(input.mainUsage) ? 3 : 0;
    const overallScore = Math.max(
      1,
      Math.min(100, Math.round(baseWeighted * 0.85 + scores[primaryKey] * 0.15 + intentBoost - budgetPenalty)),
    );

    let whyRecommended = device.evidenceNote;
    if (input.mainUsage === 'gaming') {
      whyRecommended = `${device.specs.processor} paired with ${device.specs.cooling.toLowerCase()} yields strong sustained stability for this price tier.`;
    } else if (input.mainUsage === 'photography') {
      whyRecommended = `${device.specs.camera} prioritizes daylight detail and reliable optical consistency.`;
    } else if (input.mainUsage === 'battery') {
      whyRecommended = `${device.specs.battery} with ${device.specs.charging} offers dependable multi-hour endurance away from a charger.`;
    } else if (input.mainUsage === 'value') {
      whyRecommended = `Balances ${device.specs.ram}, ${device.specs.display}, and ${device.specs.softwareSupport} at $${device.priceUsd}.`;
    }

    const tradeoffNote = withinBudget
      ? device.limitationNote
      : `Exceeds your $${input.budgetUsd} ceiling by $${device.priceUsd - input.budgetUsd}. ${device.limitationNote}`;

    return {
      device,
      overallScore,
      ...scores,
      whyRecommended,
      tradeoffNote,
      withinBudget,
    };
  });

  return results.sort((a, b) => {
    if (a.withinBudget !== b.withinBudget) {
      return a.withinBudget ? -1 : 1;
    }
    return b.overallScore - a.overallScore;
  });
}

export interface ComparisonRow {
  label: string;
  leftValue: string;
  rightValue: string;
  winner: 'left' | 'right' | 'tie';
  practicalMeaning: string;
}

export function buildComparisonRows(left: Device, right: Device): ComparisonRow[] {
  const leftScores = computeCategoryScores(left);
  const rightScores = computeCategoryScores(right);

  const pickWinner = (a: number, b: number, lowerIsBetter = false): 'left' | 'right' | 'tie' => {
    if (Math.abs(a - b) < 2) return 'tie';
    if (lowerIsBetter) return a < b ? 'left' : 'right';
    return a > b ? 'left' : 'right';
  };

  return [
    {
      label: 'Display',
      leftValue: left.specs.display,
      rightValue: right.specs.display,
      winner: pickWinner(left.metrics.refreshRateHz + left.metrics.peakBrightnessNits / 100, right.metrics.refreshRateHz + right.metrics.peakBrightnessNits / 100),
      practicalMeaning: 'Higher refresh rates make scrolling smoother, while higher brightness improves outdoor sunlight legibility.',
    },
    {
      label: 'Processor',
      leftValue: left.specs.processor,
      rightValue: right.specs.processor,
      winner: pickWinner(left.metrics.antutuPublicEstimate, right.metrics.antutuPublicEstimate),
      practicalMeaning: 'Determines app launch speed, multitasking headroom, and how smoothly demanding games maintain frame pacing.',
    },
    {
      label: 'GPU',
      leftValue: left.specs.gpu,
      rightValue: right.specs.gpu,
      winner: pickWinner(left.scores.gaming.processorGpu, right.scores.gaming.processorGpu),
      practicalMeaning: 'Handles 3D rendering, frame stability in competitive titles, and hardware-accelerated video workflows.',
    },
    {
      label: 'RAM',
      leftValue: left.specs.ram,
      rightValue: right.specs.ram,
      winner: 'tie',
      practicalMeaning: 'More memory keeps background games and browser tabs open without forcing frequent reloads.',
    },
    {
      label: 'Storage',
      leftValue: left.specs.storage,
      rightValue: right.specs.storage,
      winner: pickWinner(left.metrics.storageSpeedScore, right.metrics.storageSpeedScore),
      practicalMeaning: 'Faster storage trims game level loading times and large file transfers significantly.',
    },
    {
      label: 'Camera',
      leftValue: left.specs.camera,
      rightValue: right.specs.camera,
      winner: pickWinner(leftScores.cameraScore, rightScores.cameraScore),
      practicalMeaning: 'Sensor size and optical stabilization matter more for low-light photos than raw megapixel counts.',
    },
    {
      label: 'Battery',
      leftValue: left.specs.battery,
      rightValue: right.specs.battery,
      winner: pickWinner(left.metrics.batteryCapacityMah, right.metrics.batteryCapacityMah),
      practicalMeaning: 'Larger capacity combined with an efficient chipset extends screen-on time during travel and long sessions.',
    },
    {
      label: 'Charging',
      leftValue: left.specs.charging,
      rightValue: right.specs.charging,
      winner: pickWinner(left.metrics.chargingWatts, right.metrics.chargingWatts),
      practicalMeaning: 'Higher wattage tops up a depleted battery faster when you only have 15–20 minutes near an outlet.',
    },
    {
      label: 'Connectivity',
      leftValue: left.specs.connectivity,
      rightValue: right.specs.connectivity,
      winner: 'tie',
      practicalMeaning: 'Modern Wi-Fi and 5G bands reduce ping jitter and improve wireless transfer reliability.',
    },
    {
      label: 'Software Support',
      leftValue: left.specs.softwareSupport,
      rightValue: right.specs.softwareSupport,
      winner: pickWinner(left.scores.gaming.softwareSupport, right.scores.gaming.softwareSupport),
      practicalMeaning: 'Longer security and OS update promises protect resale value and keep banking apps supported for years.',
    },
    {
      label: 'Verified Price',
      leftValue: `$${left.priceUsd} (${left.priceVerifiedDate})`,
      rightValue: `$${right.priceUsd} (${right.priceVerifiedDate})`,
      winner: pickWinner(left.priceUsd, right.priceUsd, true),
      practicalMeaning: 'Always compare total value against your actual needs—spending more only pays off if you use the upgrade.',
    },
  ];
}

export function searchCatalog(
  query: string,
  devices: Device[],
  articles: Article[],
): { devices: Device[]; articles: Article[] } {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { devices: devices.slice(0, 4), articles: articles.slice(0, 4) };
  }

  const matchedDevices = devices.filter(
    (d) =>
      d.name.toLowerCase().includes(normalized) ||
      d.brand.toLowerCase().includes(normalized) ||
      d.category.toLowerCase().includes(normalized) ||
      d.specs.processor.toLowerCase().includes(normalized) ||
      d.bestFor.toLowerCase().includes(normalized) ||
      d.intents.some((i) => i.includes(normalized)),
  );

  const matchedArticles = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(normalized) ||
      a.category.toLowerCase().includes(normalized) ||
      a.summary.toLowerCase().includes(normalized) ||
      a.intent.includes(normalized),
  );

  return { devices: matchedDevices, articles: matchedArticles };
}
