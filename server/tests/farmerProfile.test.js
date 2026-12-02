import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import FarmerProfile from '../src/models/FarmerProfile.js';
import { startTestDb } from './testDb.js';

let dbHandle;
let app;

async function registerFarmer(name, phone) {
  const res = await request(app).post('/api/v1/auth/register').send({
    name,
    identifier: phone,
    password: 'Password1'
  });
  return res.body.data;
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-only-jwt-secret-key-at-least-32-chars';

  dbHandle = await startTestDb();
  app = createApp();
});

beforeEach(async () => {
  await FarmerProfile.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  if (dbHandle) {
    await dbHandle.stop();
  }
});

describe('Slice 2: Farmer Crop & District Profile', () => {
  it('rejects unauthenticated requests with 401', async () => {
    const getRes = await request(app).get('/api/v1/farmer/profile');
    expect(getRes.status).toBe(401);

    const patchRes = await request(app).patch('/api/v1/farmer/profile').send({
      state: 'Madhya Pradesh',
      district: 'Sehore',
      crops: ['Wheat']
    });
    expect(patchRes.status).toBe(401);
  });

  it('blocks mentor and admin roles from farmer profile endpoints with 403', async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    await User.create([
      {
        name: 'Mentor',
        identifier: 'mentor@test.in',
        identifierType: 'email',
        passwordHash,
        role: 'mentor'
      },
      {
        name: 'Admin',
        identifier: 'admin@test.in',
        identifierType: 'email',
        passwordHash,
        role: 'admin'
      }
    ]);

    const mLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ identifier: 'mentor@test.in', password: 'Password1' });
    const aLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ identifier: 'admin@test.in', password: 'Password1' });

    const mRes = await request(app)
      .get('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${mLogin.body.data.token}`);
    expect(mRes.status).toBe(403);

    const aRes = await request(app)
      .patch('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${aLogin.body.data.token}`)
      .send({ state: 'Maharashtra', district: 'Nashik', crops: ['Onion'] });
    expect(aRes.status).toBe(403);
  });

  it('persists, deduplicates crops, and reloads the farmer profile accurately', async () => {
    const { token } = await registerFarmer('Ramesh', '9876543210');

    // Initially incomplete
    const initial = await request(app)
      .get('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(initial.status).toBe(200);
    expect(initial.body.data.profile).toBeNull();
    expect(initial.body.data.isComplete).toBe(false);

    // Save profile
    const saved = await request(app)
      .patch('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        state: 'Madhya Pradesh',
        district: 'Sehore',
        villageOrBlock: 'Ashta',
        preferredLanguage: 'hi',
        crops: ['Wheat', 'wheat', 'Soybean'],
        farmSizeAcres: 4.5,
        irrigationType: 'borewell'
      });

    expect(saved.status).toBe(200);
    expect(saved.body.data.isComplete).toBe(true);
    expect(saved.body.data.profile).toMatchObject({
      state: 'Madhya Pradesh',
      district: 'Sehore',
      villageOrBlock: 'Ashta',
      preferredLanguage: 'hi',
      crops: ['Wheat', 'Soybean'],
      farmSizeAcres: 4.5,
      irrigationType: 'borewell'
    });

    // Reload persistence check
    const reloaded = await request(app)
      .get('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(reloaded.status).toBe(200);
    expect(reloaded.body.data.profile.district).toBe('Sehore');
    expect(reloaded.body.data.profile.crops).toEqual(['Wheat', 'Soybean']);
  });

  it('validates missing district/crops and rejects cross-account userId injection', async () => {
    const farmerA = await registerFarmer('Farmer A', '9111111111');
    const farmerB = await registerFarmer('Farmer B', '9222222222');

    // Invalid empty crops & missing district
    const bad = await request(app)
      .patch('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({ state: 'Maharashtra', district: '', crops: [] });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
    expect(bad.body.error.fields.district).toBeDefined();
    expect(bad.body.error.fields.crops).toBeDefined();

    // Strict schema blocks userId tampering
    const tamper = await request(app)
      .patch('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({
        userId: farmerB.user.id,
        state: 'Maharashtra',
        district: 'Nashik',
        crops: ['Onion']
      });
    expect(tamper.status).toBe(400);

    // Save A's profile and verify B does not see A's data
    await request(app)
      .patch('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({ state: 'Maharashtra', district: 'Nashik', crops: ['Onion'] });

    const bProfile = await request(app)
      .get('/api/v1/farmer/profile')
      .set('Authorization', `Bearer ${farmerB.token}`);
    expect(bProfile.status).toBe(200);
    expect(bProfile.body.data.profile).toBeNull();
  });
});
