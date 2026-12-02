import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import CropCase from '../src/models/CropCase.js';
import AiAssessment from '../src/models/AiAssessment.js';
import CaseMessage from '../src/models/CaseMessage.js';
import Product from '../src/models/Product.js';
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
    CropCase.deleteMany({}),
    AiAssessment.deleteMany({}),
    CaseMessage.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({})
  ]);
});

afterAll(async () => {
  if (dbHandle) await dbHandle.stop();
});

describe('Slice 7 & 11: AI Crop Doctor & Crop Protection Store', () => {
  it('creates private crop case, runs preliminary assessment with uncertainty, blocks dosage hallucination, and enforces owner privacy', async () => {
    const f1 = await request(app).post('/api/v1/auth/register').send({
      name: 'Farmer One',
      identifier: '9876543210',
      password: 'Password1'
    });
    const f2 = await request(app).post('/api/v1/auth/register').send({
      name: 'Farmer Two',
      identifier: '9876543211',
      password: 'Password1'
    });

    const createRes = await request(app)
      .post('/api/v1/crop-cases')
      .set('Authorization', `Bearer ${f1.body.data.token}`)
      .send({
        crop: 'Wheat',
        district: 'Sehore',
        description: 'Yellow stripes spreading fast across upper leaves in 50% of field'
      });

    expect(createRes.status).toBe(201);
    const caseId = createRes.body.data.cropCase.id;

    // Cross-farmer privacy check
    const f2View = await request(app)
      .get(`/api/v1/crop-cases/${caseId}`)
      .set('Authorization', `Bearer ${f2.body.data.token}`);
    expect(f2View.status).toBe(403);

    // Run assessment
    const assessRes = await request(app)
      .post(`/api/v1/crop-cases/${caseId}/assessments`)
      .set('Authorization', `Bearer ${f1.body.data.token}`);
    expect(assessRes.status).toBe(201);
    expect(assessRes.body.data.assessment.safetyStatus).toBe('escalate_to_mentor');
    expect(assessRes.body.data.assessment.uncertaintyNote).toMatch(/NOT a confirmed diagnosis/i);
    expect(assessRes.body.data.assessment.sources.length).toBeGreaterThan(0);

    // Follow-up asking for chemical dosage must NOT hallucinate dosages
    const chatRes = await request(app)
      .post(`/api/v1/crop-cases/${caseId}/messages`)
      .set('Authorization', `Bearer ${f1.body.data.token}`)
      .send({ text: 'How many ml dosage should I mix per litre?' });
    expect(chatRes.status).toBe(201);
    expect(chatRes.body.data.messages[1].text).toMatch(/cannot generate custom pesticide dosage/i);
  });

  it('matches crop-specific causes and detailed steps for Soybean yellow spots instead of misdiagnosing Wheat Rust', async () => {
    const f1 = await request(app).post('/api/v1/auth/register').send({
      name: 'Soybean Grower',
      identifier: '9876500011',
      password: 'Password1'
    });

    const createRes = await request(app)
      .post('/api/v1/crop-cases')
      .set('Authorization', `Bearer ${f1.body.data.token}`)
      .send({
        crop: 'Soybean',
        district: 'Sehore',
        description: 'Yellow spots or stripes on leaves across young plants'
      });

    expect(createRes.status).toBe(201);
    const assessRes = await request(app)
      .post(`/api/v1/crop-cases/${createRes.body.data.cropCase.id}/assessments`)
      .set('Authorization', `Bearer ${f1.body.data.token}`);

    expect(assessRes.status).toBe(201);
    const assessment = assessRes.body.data.assessment;
    expect(assessment.possibleCauses.join(' ')).toMatch(/Soybean/i);
    expect(assessment.possibleCauses.join(' ')).not.toMatch(/Wheat|Puccinia striiformis/i);
    expect(assessment.sources.map((s) => s.label).join(' ')).toMatch(/Soybean|IISR/i);
    expect(assessment.immediateActions.length).toBeGreaterThanOrEqual(4);
    expect(assessment.prevention.length).toBeGreaterThanOrEqual(2);
    expect(assessment.relevantOptions.length).toBeGreaterThanOrEqual(1);
  });

  it('filters verified crop-protection products by crop and target', async () => {
    const res = await request(app)
      .get('/api/v1/products')
      .query({ crop: 'Wheat', target: 'Yellow Rust' });

    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBeGreaterThanOrEqual(1);
    for (const p of res.body.data.products) {
      expect(p.approvedCrops).toContain('Wheat');
      expect(p.verificationEvidence).toBeTruthy();
      expect(p.precautions).toBeTruthy();
    }
  });
});
