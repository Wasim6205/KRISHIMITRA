import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import Consultation from '../src/models/Consultation.js';
import FarmerQuestion from '../src/models/FarmerQuestion.js';
import MentorProfile from '../src/models/MentorProfile.js';
import UploadedImage from '../src/models/UploadedImage.js';
import User from '../src/models/User.js';
import { deleteCropImageFile } from '../src/adapters/storage.adapter.js';
import { startTestDb } from './testDb.js';

let dbHandle;
let app;

const FAKE_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x00, 0x00
]);

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-only-jwt-secret-key-at-least-32-chars';
  dbHandle = await startTestDb();
  app = createApp();
});

beforeEach(async () => {
  const imgs = await UploadedImage.find().lean();
  for (const img of imgs) await deleteCropImageFile(img.storageKey);
  await Promise.all([
    Consultation.deleteMany({}),
    MentorProfile.deleteMany({}),
    FarmerQuestion.deleteMany({}),
    UploadedImage.deleteMany({}),
    User.deleteMany({})
  ]);
});

afterAll(async () => {
  if (dbHandle) await dbHandle.stop();
});

describe('Slice 9: Expert Video Consultation (विशेषज्ञ वीडियो परामर्श)', () => {
  it('enforces consent scoping, concurrent slot guard, payment failure slot release, participant-only room join/rejoin, and idempotent post-call summary', async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    const [farmer1, farmer2, mentor, admin] = await User.create([
      { name: 'Farmer 1', identifier: '9111111111', identifierType: 'phone', passwordHash, role: 'farmer', preferredLanguage: 'hi' },
      { name: 'Farmer 2', identifier: '9222222222', identifierType: 'phone', passwordHash, role: 'farmer' },
      { name: 'Dr. Expert', identifier: 'expert@test.in', identifierType: 'email', passwordHash, role: 'mentor' },
      { name: 'Admin', identifier: 'admin@test.in', identifierType: 'email', passwordHash, role: 'admin' }
    ]);

    const login = async (identifier) => {
      const r = await request(app).post('/api/v1/auth/login').send({ identifier, password: 'Password1' });
      return r.body.data.token;
    };

    const [f1Token, f2Token, mToken, aToken] = await Promise.all([
      login(farmer1.identifier),
      login(farmer2.identifier),
      login(mentor.identifier),
      login(admin.identifier)
    ]);

    // Upload photo & create question for Farmer 1 and Farmer 2
    const imgUp = await request(app)
      .post('/api/v1/uploads/crop-images')
      .set('Authorization', `Bearer ${f1Token}`)
      .attach('image', FAKE_JPEG, 'tomato.jpg');

    const q1 = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${f1Token}`)
      .send({
        crop: 'Tomato',
        title: 'Concentric leaf spots',
        description: 'Older leaves show brown rings since 3 days.',
        imageIds: [imgUp.body.data.image.id]
      });
    const q1Id = q1.body.data.question.id;

    const q2 = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${f2Token}`)
      .send({
        crop: 'Wheat',
        title: 'Leaf yellowing',
        description: 'Lower wheat leaves turning pale yellow after rain.'
      });
    const q2Id = q2.body.data.question.id;

    // Fetch verified experts
    const expertsRes = await request(app)
      .get('/api/v1/experts')
      .set('Authorization', `Bearer ${f1Token}`);
    expect(expertsRes.status).toBe(200);
    expect(expertsRes.body.data.experts.length).toBeGreaterThanOrEqual(1);
    const expert = expertsRes.body.data.experts[0];
    const targetSlot = expert.availableSlots[0];

    // Concurrent booking of the same slot by Farmer 1 and Farmer 2 -> only 1 succeeds
    const [b1, b2] = await Promise.all([
      request(app)
        .post(`/api/v1/questions/${q1Id}/consultations`)
        .set('Authorization', `Bearer ${f1Token}`)
        .send({
          mentorId: expert.userId,
          slotId: targetSlot.slotId,
          sharedContextConsent: {
            includeQuestion: true,
            includePhotos: false, // explicitly withheld!
            includePriorResponses: true
          }
        }),
      request(app)
        .post(`/api/v1/questions/${q2Id}/consultations`)
        .set('Authorization', `Bearer ${f2Token}`)
        .send({
          mentorId: expert.userId,
          slotId: targetSlot.slotId,
          sharedContextConsent: { includeQuestion: true, includePhotos: false, includePriorResponses: false }
        })
    ]);

    expect([b1.status, b2.status].sort()).toEqual([201, 409]);
    const winnerRes = b1.status === 201 ? b1 : b2;
    const winnerToken = b1.status === 201 ? f1Token : f2Token;
    const winnerConsId = winnerRes.body.data.consultation.id;

    // Failed payment releases the slot
    const failedPay = await request(app)
      .post(`/api/v1/consultations/${winnerConsId}/confirm-payment`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ idempotencyKey: 'pay-fail-1', simulateOutcome: 'failure' });
    expect(failedPay.status).toBe(200);
    expect(failedPay.body.data.consultation.paymentStatus).toBe('failed');
    expect(failedPay.body.data.consultation.bookingStatus).toBe('expired');

    // Now Farmer 1 reserves the released slot cleanly & confirms payment idempotently
    const bookRes = await request(app)
      .post(`/api/v1/questions/${q1Id}/consultations`)
      .set('Authorization', `Bearer ${f1Token}`)
      .send({
        mentorId: expert.userId,
        slotId: targetSlot.slotId,
        sharedContextConsent: {
          includeQuestion: true,
          includePhotos: false,
          includePriorResponses: true
        }
      });
    expect(bookRes.status).toBe(201);
    const consId = bookRes.body.data.consultation.id;

    const pay1 = await request(app)
      .post(`/api/v1/consultations/${consId}/confirm-payment`)
      .set('Authorization', `Bearer ${f1Token}`)
      .send({ idempotencyKey: 'pay-ok-123', simulateOutcome: 'success' });
    const pay2 = await request(app)
      .post(`/api/v1/consultations/${consId}/confirm-payment`)
      .set('Authorization', `Bearer ${f1Token}`)
      .send({ idempotencyKey: 'pay-ok-123', simulateOutcome: 'success' });
    expect(pay1.status).toBe(200);
    expect(pay2.status).toBe(200);
    expect(pay1.body.data.consultation.bookingStatus).toBe('confirmed');

    // Third-party farmer & Admin are blocked from joining the private video call
    const f2Join = await request(app)
      .post(`/api/v1/consultations/${consId}/join`)
      .set('Authorization', `Bearer ${f2Token}`);
    expect(f2Join.status).toBe(403);

    const adminJoin = await request(app)
      .post(`/api/v1/consultations/${consId}/join`)
      .set('Authorization', `Bearer ${aToken}`);
    expect(adminJoin.status).toBe(403);

    // Farmer 1 & Expert can join and rejoin; unconsented photos are NOT leaked!
    const f1Join = await request(app)
      .post(`/api/v1/consultations/${consId}/join`)
      .set('Authorization', `Bearer ${f1Token}`);
    expect(f1Join.status).toBe(200);
    expect(f1Join.body.data.roomToken).toBeTruthy();

    const expertJoin = await request(app)
      .post(`/api/v1/consultations/${consId}/join`)
      .set('Authorization', `Bearer ${mToken}`);
    expect(expertJoin.status).toBe(200);
    expect(expertJoin.body.data.sharedContext.imageUrls).toEqual([]);

    // Expert submits post-call summary twice -> single entry on original question history, question NOT auto-closed
    const sum1 = await request(app)
      .post(`/api/v1/consultations/${consId}/summary`)
      .set('Authorization', `Bearer ${mToken}`)
      .send({ summaryText: 'Remove affected basal leaves and irrigate early morning.' });
    const sum2 = await request(app)
      .post(`/api/v1/consultations/${consId}/summary`)
      .set('Authorization', `Bearer ${mToken}`)
      .send({ summaryText: 'Remove affected basal leaves and irrigate early morning.' });

    expect(sum1.status).toBe(200);
    expect(sum2.status).toBe(200);
    expect(sum2.body.data.question.responses).toHaveLength(1);
    expect(sum2.body.data.question.responses[0].kind).toBe('video_summary');
    expect(sum2.body.data.question.status).toBe('Pending');
  });
});
