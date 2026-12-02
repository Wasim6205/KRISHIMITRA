import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import Bid from '../src/models/Bid.js';
import CropLot from '../src/models/CropLot.js';
import Deal from '../src/models/Deal.js';
import User from '../src/models/User.js';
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
  await Promise.all([
    Deal.deleteMany({}),
    Bid.deleteMany({}),
    CropLot.deleteMany({}),
    User.deleteMany({})
  ]);
});

afterAll(async () => {
  if (dbHandle) await dbHandle.stop();
});

describe('Slice 8: Crop Bidding (फसल बोली)', () => {
  async function registerUser(name, identifier, role = 'farmer') {
    const res = await request(app).post('/api/v1/auth/register').send({
      name,
      identifier,
      password: 'Password1',
      role
    });
    return res.body.data;
  }

  it('supports lower-rate bid selection, private buyer bids, self-bid block, owner checks, and concurrent accept safety', async () => {
    const farmer = await registerUser('Ramesh Farmer', '9111111111', 'farmer');
    const otherFarmer = await registerUser('Other Farmer', '9222222222', 'farmer');
    const buyerHigh = await registerUser('High Buyer', 'high@buyer.in', 'buyer');
    const buyerLow = await registerUser('Low Buyer', 'low@buyer.in', 'buyer');

    const lotRes = await request(app)
      .post('/api/v1/crop-lots')
      .set('Authorization', `Bearer ${farmer.token}`)
      .send({
        crop: 'Wheat',
        variety: 'Lokwan',
        quantity: 12.5,
        unit: 'Quintal',
        state: 'Madhya Pradesh',
        district: 'Sehore',
        qualityDescription: 'Dry cleaned grains, moisture 11%',
        closingAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      });

    expect(lotRes.status).toBe(201);
    const lotId = lotRes.body.data.lot.id;

    // Buyer 1 (higher rate: 2600) and Buyer 2 (lower rate: 2450 with better terms)
    const bidHighRes = await request(app)
      .post(`/api/v1/crop-lots/${lotId}/bids`)
      .set('Authorization', `Bearer ${buyerHigh.token}`)
      .send({ pricePerUnit: 2600, terms: 'Payment in 7 days' });
    expect(bidHighRes.status).toBe(201);
    expect(bidHighRes.body.data.bid.totalAmount).toBe(32500);

    const bidLowRes = await request(app)
      .post(`/api/v1/crop-lots/${lotId}/bids`)
      .set('Authorization', `Bearer ${buyerLow.token}`)
      .send({ pricePerUnit: 2450, terms: 'Same-day UPI + farm pickup' });
    expect(bidLowRes.status).toBe(201);
    expect(bidLowRes.body.data.bid.totalAmount).toBe(30625);

    // Private bids: buyerLow only sees own bid; owner sees both
    const buyerView = await request(app)
      .get(`/api/v1/crop-lots/${lotId}/bids`)
      .set('Authorization', `Bearer ${buyerLow.token}`);
    expect(buyerView.body.data.bids).toHaveLength(1);
    expect(buyerView.body.data.bids[0].buyerId).toBe(buyerLow.user.id);

    const ownerView = await request(app)
      .get(`/api/v1/crop-lots/${lotId}/bids`)
      .set('Authorization', `Bearer ${farmer.token}`);
    expect(ownerView.body.data.bids).toHaveLength(2);

    // Other farmer cannot accept bid
    const hijack = await request(app)
      .post(`/api/v1/crop-lots/${lotId}/accept`)
      .set('Authorization', `Bearer ${otherFarmer.token}`)
      .send({ bidId: bidLowRes.body.data.bid.id });
    expect(hijack.status).toBe(403);

    // Concurrent accept attempt: farmer chooses lower-rate bidLow while another request tries bidHigh
    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/v1/crop-lots/${lotId}/accept`)
        .set('Authorization', `Bearer ${farmer.token}`)
        .send({ bidId: bidLowRes.body.data.bid.id }),
      request(app)
        .post(`/api/v1/crop-lots/${lotId}/accept`)
        .set('Authorization', `Bearer ${farmer.token}`)
        .send({ bidId: bidHighRes.body.data.bid.id })
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const deals = await Deal.find({ lotId });
    expect(deals).toHaveLength(1);

    // Idempotent re-confirm on the chosen deal
    const chosenBidId = deals[0].acceptedBidId;
    const idempotent = await request(app)
      .post(`/api/v1/crop-lots/${lotId}/accept`)
      .set('Authorization', `Bearer ${farmer.token}`)
      .send({ bidId: String(chosenBidId) });
    expect(idempotent.status).toBe(200);
    expect(idempotent.body.data.deal.id).toBe(String(deals[0]._id));
  });

  it('rejects bids after closingAt deadline passes', async () => {
    const farmer = await registerUser('Ramesh', '9111111111', 'farmer');
    const buyer = await registerUser('Buyer', 'b@buyer.in', 'buyer');

    const expiredLot = await CropLot.create({
      farmerId: farmer.user.id,
      farmerName: farmer.user.name,
      crop: 'Onion',
      quantity: 10,
      unit: 'Quintal',
      state: 'Maharashtra',
      district: 'Nashik',
      closingAt: new Date(Date.now() - 60000),
      status: 'open'
    });

    const res = await request(app)
      .post(`/api/v1/crop-lots/${expiredLot._id}/bids`)
      .set('Authorization', `Bearer ${buyer.token}`)
      .send({ pricePerUnit: 1800 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('LOT_DEADLINE_PASSED');
  });
});
