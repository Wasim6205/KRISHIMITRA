import env from '../config/env.js';
import MandiPriceRecord from '../models/MandiPriceRecord.js';

export const SEEDED_MANDI_RECORDS = [
  {
    state: 'Maharashtra',
    district: 'Nashik',
    market: 'Lasalgaon APMC',
    crop: 'Onion',
    variety: 'Red Nashik',
    minPrice: 1450,
    modalPrice: 1820,
    maxPrice: 2100,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-MH-NASHIK-ONION-1'
  },
  {
    state: 'Madhya Pradesh',
    district: 'Sehore',
    market: 'Sehore Krishi Upaj Mandi',
    crop: 'Wheat',
    variety: 'Lokwan',
    minPrice: 2380,
    modalPrice: 2510,
    maxPrice: 2640,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-MP-SEHORE-WHEAT-1'
  },
  {
    state: 'Madhya Pradesh',
    district: 'Indore',
    market: 'Indore Laxmibai Mandi',
    crop: 'Soybean',
    variety: 'Yellow JS-335',
    minPrice: 4200,
    modalPrice: 4480,
    maxPrice: 4650,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-MP-INDORE-SOY-1'
  },
  {
    state: 'Punjab',
    district: 'Ludhiana',
    market: 'Khanna Grain Market',
    crop: 'Rice (Paddy)',
    variety: 'Basmati 1121',
    minPrice: 3650,
    modalPrice: 3920,
    maxPrice: 4180,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-PB-KHANNA-PADDY-1'
  },
  {
    state: 'Karnataka',
    district: 'Kolar',
    market: 'Kolar Tomato Market',
    crop: 'Tomato',
    variety: 'Hybrid Natti',
    minPrice: 900,
    modalPrice: 1250,
    maxPrice: 1550,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-KA-KOLAR-TOMATO-1'
  },
  {
    state: 'Gujarat',
    district: 'Rajkot',
    market: 'Gondal APMC',
    crop: 'Cotton',
    variety: 'Shankar-6',
    minPrice: 6850,
    modalPrice: 7180,
    maxPrice: 7420,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-GJ-GONDAL-COTTON-1'
  },
  {
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Pune Gultekdi Market',
    crop: 'Onion',
    variety: 'Garwa Grade-A (Verified Sample)',
    grade: 'Grade-A',
    gradeVerified: true,
    minPrice: 1700,
    modalPrice: 2050,
    maxPrice: 2300,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Verified Grade Example)',
    sourceRecordId: 'SAMPLE-MH-PUNE-ONION-GA'
  },
  {
    state: 'Madhya Pradesh',
    district: 'Sehore',
    market: 'Ashta Krishi Mandi',
    crop: 'Chickpea (Chana)',
    variety: 'Desi Kanta',
    minPrice: 5450,
    modalPrice: 5820,
    maxPrice: 6080,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-MP-ASHTA-CHANA-1'
  },
  {
    state: 'Rajasthan',
    district: 'Kota',
    market: 'Kota Bhamaashah Mandi',
    crop: 'Mustard',
    variety: 'Black Bold',
    minPrice: 5300,
    modalPrice: 5640,
    maxPrice: 5920,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-RJ-KOTA-MUSTARD-1'
  },
  {
    state: 'Uttar Pradesh',
    district: 'Agra',
    market: 'Agra Mandi Samiti',
    crop: 'Potato',
    variety: 'Kufri Bahar',
    minPrice: 1120,
    modalPrice: 1380,
    maxPrice: 1590,
    unit: '₹/Quintal',
    recordDate: new Date('2026-12-01T00:00:00.000Z'),
    sourceType: 'sample',
    sourceRef: 'KrishiMitra Demo Sample (Not Live Official Rate)',
    sourceRecordId: 'SAMPLE-UP-AGRA-POTATO-1'
  }
];

const liveCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function parseDataGovDate(raw) {
  if (raw == null || !String(raw).trim()) return null;
  const value = String(raw).trim();
  // data.gov.in typically returns DD/MM/YYYY
  const parts = value.split('/');
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts;
    const day = Number(dd);
    const month = Number(mm);
    const year = Number(yyyy);
    if (![day, month, year].every(Number.isInteger)) return null;

    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    ) {
      return parsed;
    }
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function normalizeLiveAgmarknetRecords(rawList) {
  const normalized = [];

  for (const r of rawList) {
    const minPrice = Number(r.min_price);
    const maxPrice = Number(r.max_price);
    const modalPrice = Number(r.modal_price);
    const recordDate = parseDataGovDate(r.arrival_date);
    if (!Number.isFinite(modalPrice) || modalPrice <= 0 || !recordDate) continue;

    const validBounds =
      Number.isFinite(minPrice) &&
      Number.isFinite(maxPrice) &&
      minPrice <= modalPrice &&
      modalPrice <= maxPrice;

    normalized.push({
      id: `live-${r.state}-${r.market}-${r.commodity}-${r.arrival_date}-${normalized.length}`,
      state: r.state || '',
      district: r.district || '',
      market: r.market || '',
      crop: r.commodity || '',
      variety: r.variety || 'Standard',
      grade: '',
      gradeVerified: false,
      minPrice: validBounds ? minPrice : null,
      maxPrice: validBounds ? maxPrice : null,
      modalPrice,
      unit: '₹/Quintal',
      recordDate,
      sourceType: 'official',
      sourceRef: 'data.gov.in • AGMARKNET',
      isSample: false
    });
  }

  return normalized;
}

async function fetchLiveAgmarknetRecords({ state, district, crop, limit = 15 }) {
  if (process.env.NODE_ENV === 'test' || !env.mandiApiUrl || !env.mandiApiKey) {
    return { records: [], liveStatus: 'unavailable' };
  }

  const cacheKey = `${state || ''}|${district || ''}|${crop || ''}`;
  const cached = liveCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return { records: cached.records, liveStatus: 'ok' };
  }

  try {
    const url = new URL(env.mandiApiUrl);
    url.searchParams.set('api-key', env.mandiApiKey);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', String(limit));
    if (state && state !== 'All') url.searchParams.set('filters[state]', state);
    if (district && district !== 'All') url.searchParams.set('filters[district]', district);
    if (crop && crop !== 'All') url.searchParams.set('filters[commodity]', crop.replace(/\s*\(.*\)/, ''));

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
    if (!res.ok) {
      return { records: [], liveStatus: 'error' };
    }

    const json = await res.json();
    const rawList = Array.isArray(json.records) ? json.records : [];
    const normalized = normalizeLiveAgmarknetRecords(rawList);

    liveCache.set(cacheKey, { at: Date.now(), records: normalized });
    return { records: normalized, liveStatus: 'ok' };
  } catch {
    return { records: [], liveStatus: 'error' };
  }
}

export async function ensureSeededMandiRecords() {
  const count = await MandiPriceRecord.countDocuments();
  if (count === 0) {
    await MandiPriceRecord.insertMany(SEEDED_MANDI_RECORDS);
  }
}

export async function listMandiPrices({
  state,
  district,
  market,
  crop,
  variety,
  sourceType,
  date,
  includeLive = false,
  page = 1,
  limit = 25
}) {
  await ensureSeededMandiRecords();

  let liveRows = [];
  let liveStatus = 'disabled';
  if (includeLive && sourceType !== 'sample') {
    const liveRes = await fetchLiveAgmarknetRecords({ state, district, crop, limit: 15 });
    liveRows = liveRes.records;
    liveStatus = liveRes.liveStatus;
  }

  const filter = {};
  const makeExactOrContains = (v) =>
    new RegExp(v.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  if (state && state !== 'All') filter.state = makeExactOrContains(state);
  if (district && district !== 'All') filter.district = makeExactOrContains(district);
  if (market && market.trim()) filter.market = makeExactOrContains(market);
  if (crop && crop !== 'All') filter.crop = makeExactOrContains(crop);
  if (variety && variety.trim()) filter.variety = makeExactOrContains(variety);
  if (sourceType && sourceType !== 'All') filter.sourceType = sourceType;
  if (date && date.trim()) {
    const start = new Date(`${date.trim()}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      filter.recordDate = { $gte: start, $lt: end };
    }
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);

  const [rows, total] = await Promise.all([
    MandiPriceRecord.find(filter)
      .sort({ recordDate: -1, crop: 1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    MandiPriceRecord.countDocuments(filter)
  ]);

  const dbPrices = rows.map((r) => r.toSafeDTO());
  const combined =
    sourceType === 'official'
      ? liveRows.concat(dbPrices.filter((p) => p.sourceType === 'official'))
      : liveRows.concat(dbPrices);

  return {
    prices: combined,
    meta: {
      page: safePage,
      limit: safeLimit,
      total: total + liveRows.length,
      includesSampleData: combined.some((r) => r.sourceType === 'sample'),
      includesOfficialLive: liveRows.length > 0,
      liveStatus
    }
  };
}
