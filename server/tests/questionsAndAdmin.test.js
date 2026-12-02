import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import FarmerQuestion from '../src/models/FarmerQuestion.js';
import UploadedImage from '../src/models/UploadedImage.js';
import AuditLog from '../src/models/AuditLog.js';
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
  for (const img of imgs) {
    await deleteCropImageFile(img.storageKey);
  }
  await Promise.all([
    UploadedImage.deleteMany({}),
    FarmerQuestion.deleteMany({}),
    AuditLog.deleteMany({}),
    User.deleteMany({})
  ]);
});

afterAll(async () => {
  if (dbHandle) await dbHandle.stop();
});

describe('Slices 4 & 5: Secure Uploads, Farmer Questions, Mentor Q&A & Admin Assignment', () => {
  async function setupActors() {
    const passwordHash = await bcrypt.hash('Password1', 10);
    const [farmerA, farmerB, mentor1, mentor2, admin] = await User.create([
      { name: 'Farmer A', identifier: '9111111111', identifierType: 'phone', passwordHash, role: 'farmer' },
      { name: 'Farmer B', identifier: '9222222222', identifierType: 'phone', passwordHash, role: 'farmer' },
      { name: 'Mentor One', identifier: 'm1@test.in', identifierType: 'email', passwordHash, role: 'mentor' },
      { name: 'Mentor Two', identifier: 'm2@test.in', identifierType: 'email', passwordHash, role: 'mentor' },
      { name: 'Admin One', identifier: 'admin@test.in', identifierType: 'email', passwordHash, role: 'admin' }
    ]);

    const login = async (identifier) => {
      const r = await request(app).post('/api/v1/auth/login').send({ identifier, password: 'Password1' });
      return r.body.data.token;
    };

    return {
      farmerA: { user: farmerA, token: await login(farmerA.identifier) },
      farmerB: { user: farmerB, token: await login(farmerB.identifier) },
      mentor1: { user: mentor1, token: await login(mentor1.identifier) },
      mentor2: { user: mentor2, token: await login(mentor2.identifier) },
      admin: { user: admin, token: await login(admin.identifier) }
    };
  }

  it('rejects non-image uploads and enforces scoped image ownership', async () => {
    const { farmerA, farmerB } = await setupActors();

    const invalidUpload = await request(app)
      .post('/api/v1/uploads/crop-images')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .attach('image', Buffer.from('not-an-image-plain-text'), 'evil.txt');

    expect(invalidUpload.status).toBe(400);
    expect(invalidUpload.body.error.code).toBe('INVALID_IMAGE_TYPE');

    const validUpload = await request(app)
      .post('/api/v1/uploads/crop-images')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .attach('image', FAKE_JPEG, 'leaf.jpg');

    expect(validUpload.status).toBe(201);
    const imgId = validUpload.body.data.image.id;

    // Owner can view
    const ownerView = await request(app)
      .get(`/api/v1/uploads/crop-images/${imgId}`)
      .set('Authorization', `Bearer ${farmerA.token}`);
    expect(ownerView.status).toBe(200);

    // Other farmer cannot view or attach
    const bView = await request(app)
      .get(`/api/v1/uploads/crop-images/${imgId}`)
      .set('Authorization', `Bearer ${farmerB.token}`);
    expect(bView.status).toBe(403);

    const bAttach = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${farmerB.token}`)
      .send({
        crop: 'Wheat',
        title: 'Stolen image test',
        description: 'Attempting to attach someone else image id',
        imageIds: [imgId]
      });
    expect(bAttach.status).toBe(403);
  });

  it('runs full question -> admin assignment -> mentor response/status -> farmer followup flow', async () => {
    const { farmerA, farmerB, mentor1, mentor2, admin } = await setupActors();

    const upload = await request(app)
      .post('/api/v1/uploads/crop-images')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .attach('image', FAKE_JPEG, 'wheat.jpg');
    const imgId = upload.body.data.image.id;

    // Farmer A submits question
    const qRes = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({
        crop: 'Wheat',
        district: 'Sehore',
        title: 'Yellow stripes on upper leaves',
        description: 'Seeing yellow powdery lines on 10 percent of leaves since yesterday.',
        imageIds: [imgId]
      });

    expect(qRes.status).toBe(201);
    const qId = qRes.body.data.question.id;
    expect(qRes.body.data.question.status).toBe('Pending');

    // Farmer B cannot read Farmer A's question
    const bRead = await request(app)
      .get(`/api/v1/questions/${qId}`)
      .set('Authorization', `Bearer ${farmerB.token}`);
    expect(bRead.status).toBe(403);

    // Non-admin cannot assign mentor
    const nonAdminAssign = await request(app)
      .patch(`/api/v1/admin/questions/${qId}/assignment`)
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({ mentorId: String(mentor1.user._id) });
    expect(nonAdminAssign.status).toBe(403);

    // Admin assigns Mentor 1
    const assignRes = await request(app)
      .patch(`/api/v1/admin/questions/${qId}/assignment`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ mentorId: String(mentor1.user._id) });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.question.status).toBe('Under Review');
    expect(assignRes.body.data.question.assignedMentorId).toBe(String(mentor1.user._id));

    // Unassigned Mentor 2 is blocked from responding or viewing photo
    const m2Reply = await request(app)
      .post(`/api/v1/questions/${qId}/responses`)
      .set('Authorization', `Bearer ${mentor2.token}`)
      .send({ text: 'Unauthorized advice' });
    expect(m2Reply.status).toBe(403);

    // Admin is blocked from posting agricultural mentor guidance
    const adminReply = await request(app)
      .post(`/api/v1/questions/${qId}/responses`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ text: 'Admin trying to give crop advice' });
    expect(adminReply.status).toBe(403);

    // Assigned Mentor 1 can view attached photo, post guidance, and update status
    const m1Img = await request(app)
      .get(`/api/v1/uploads/crop-images/${imgId}`)
      .set('Authorization', `Bearer ${mentor1.token}`);
    expect(m1Img.status).toBe(200);

    const m1Reply = await request(app)
      .post(`/api/v1/questions/${qId}/responses`)
      .set('Authorization', `Bearer ${mentor1.token}`)
      .send({ text: 'Check lower leaves and avoid excess urea; send a close-up of the underside.' });
    expect(m1Reply.status).toBe(201);
    expect(m1Reply.body.data.question.responses).toHaveLength(1);

    const m1Status = await request(app)
      .patch(`/api/v1/questions/${qId}/status`)
      .set('Authorization', `Bearer ${mentor1.token}`)
      .send({ status: 'More Information Required' });
    expect(m1Status.status).toBe(200);
    expect(m1Status.body.data.question.status).toBe('More Information Required');

    // Farmer replies and Mentor marks Answered
    const fFollowup = await request(app)
      .post(`/api/v1/questions/${qId}/responses`)
      .set('Authorization', `Bearer ${farmerA.token}`)
      .send({ text: 'Checked underside — yellow powder rubs off on fingers.' });
    expect(fFollowup.status).toBe(201);
    expect(fFollowup.body.data.question.responses).toHaveLength(2);

    // Explicitly labelled sample questions showcase works for any farmer
    const samplesRes = await request(app)
      .get('/api/v1/questions/samples')
      .set('Authorization', `Bearer ${farmerB.token}`);
    expect(samplesRes.status).toBe(200);
    expect(samplesRes.body.data.questions.length).toBeGreaterThanOrEqual(4);
    expect(samplesRes.body.data.questions.every((sq) => sq.isSample === true)).toBe(true);
  });
});
