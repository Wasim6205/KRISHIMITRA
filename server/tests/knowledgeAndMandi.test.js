import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import KnowledgeArticle from '../src/models/KnowledgeArticle.js';
import MandiPriceRecord from '../src/models/MandiPriceRecord.js';
import { normalizeLiveAgmarknetRecords } from '../src/services/mandi.service.js';
import { startTestDb } from './testDb.js';

let dbHandle;
let app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-only-jwt-secret-key-at-least-32-chars';

  dbHandle = await startTestDb();
  app = createApp();
});

beforeEach(async () => {
  await KnowledgeArticle.deleteMany({});
  await MandiPriceRecord.deleteMany({});
});

afterAll(async () => {
  if (dbHandle) await dbHandle.stop();
});

describe('Slice 3 & 6: Knowledge Hub & Sample Mandi Bhav', () => {
  it('excludes live mandi rows without a valid arrival date instead of labeling them as current', () => {
    const prices = normalizeLiveAgmarknetRecords([
      { commodity: 'Wheat', modal_price: '2500', arrival_date: '' },
      { commodity: 'Wheat', modal_price: '2500', arrival_date: '31/02/2026' },
      {
        commodity: 'Wheat',
        modal_price: '2500',
        min_price: '2300',
        max_price: '2700',
        arrival_date: '03/12/2026'
      }
    ]);

    expect(prices).toHaveLength(1);
    expect(prices[0].recordDate.toISOString()).toBe('2026-12-03T00:00:00.000Z');
  });

  it('lists published articles and filters by category, crop, and search query', async () => {
    const allRes = await request(app).get('/api/v1/articles');
    expect(allRes.status).toBe(200);
    expect(allRes.body.data.articles.length).toBeGreaterThanOrEqual(5);

    // Seed an unpublished draft to confirm it is excluded from public reads
    await KnowledgeArticle.create({
      title: 'Unpublished Draft Article',
      slug: 'unpublished-draft-article',
      summary: 'Should not appear',
      body: 'Draft body',
      crop: 'Wheat',
      category: 'Crop Care',
      reviewStatus: 'draft'
    });

    const filtered = await request(app)
      .get('/api/v1/articles')
      .query({ category: 'Water Management', search: 'drip' });
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.articles).toHaveLength(1);
    expect(filtered.body.data.articles[0].slug).toBe('drip-irrigation-scheduling-vegetables');

    const draftDetail = await request(app).get('/api/v1/articles/unpublished-draft-article');
    expect(draftDetail.status).toBe(404);

    const detail = await request(app).get('/api/v1/articles/wheat-yellow-rust-early-prevention');
    expect(detail.status).toBe(200);
    expect(detail.body.data.article.sources.length).toBeGreaterThan(0);
  });

  it('lists sample mandi prices with explicit sample flags, units, dates, and filters', async () => {
    const res = await request(app).get('/api/v1/mandi-prices');
    expect(res.status).toBe(200);
    expect(res.body.data.prices.length).toBeGreaterThanOrEqual(6);
    expect(res.body.meta.includesSampleData).toBe(true);

    for (const row of res.body.data.prices) {
      expect(row.sourceType).toBe('sample');
      expect(row.isSample).toBe(true);
      expect(row.unit).toBeTruthy();
      expect(row.sourceRef).toMatch(/Sample/i);
      expect(row.minPrice).toBeLessThanOrEqual(row.modalPrice);
      expect(row.modalPrice).toBeLessThanOrEqual(row.maxPrice);
    }

    const onionFilter = await request(app)
      .get('/api/v1/mandi-prices')
      .query({ state: 'Maharashtra', crop: 'Onion' });
    expect(onionFilter.status).toBe(200);
    expect(onionFilter.body.data.prices.length).toBe(2);

    // Non-grade-verified record hides grade string
    const lasalgaon = onionFilter.body.data.prices.find((p) => p.district === 'Nashik');
    expect(lasalgaon.gradeVerified).toBe(false);
    expect(lasalgaon.grade).toBe('');
  });

  it('enforces min <= modal <= max invariant on MandiPriceRecord', async () => {
    await expect(
      MandiPriceRecord.create({
        state: 'Test',
        district: 'Test',
        market: 'Test Market',
        crop: 'Wheat',
        variety: 'Test',
        minPrice: 3000,
        modalPrice: 2000,
        maxPrice: 2500,
        unit: '₹/Quintal',
        recordDate: new Date(),
        sourceType: 'sample',
        sourceRef: 'Test Sample'
      })
    ).rejects.toThrow(/minPrice <= modalPrice <= maxPrice/i);
  });
});
