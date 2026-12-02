import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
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
  await User.deleteMany({});
});

afterAll(async () => {
  if (dbHandle) {
    await dbHandle.stop();
  }
});

describe('Slice 1: Accounts, Authentication, and Role Guards', () => {
  it('registers a farmer with a normalized Indian mobile number and omits passwordHash', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Suresh Patel',
      identifier: '+91 98765-43210',
      password: 'Password1',
      preferredLanguage: 'hi'
    });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user).toMatchObject({
      name: 'Suresh Patel',
      identifier: '9876543210',
      identifierType: 'phone',
      role: 'farmer',
      accountStatus: 'active',
      preferredLanguage: 'hi'
    });
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('registers a farmer with a lowercase normalized email', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Meena Kumari',
      identifier: 'Meena.Farmer@Example.com',
      password: 'Password1'
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.identifier).toBe('meena.farmer@example.com');
    expect(res.body.data.user.identifierType).toBe('email');
    expect(res.body.data.user.role).toBe('farmer');
  });

  it('rejects duplicate normalized phone numbers with 409', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Farmer One',
      identifier: '9876543210',
      password: 'Password1'
    });

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Farmer Two',
      identifier: '+91 9876543210',
      password: 'Password1'
    });

    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('IDENTIFIER_EXISTS');
  });

  it('rejects attempts to self-assign admin or mentor roles during registration', async () => {
    const adminAttempt = await request(app).post('/api/v1/auth/register').send({
      name: 'Sneaky User',
      identifier: '9988776655',
      password: 'Password1',
      role: 'admin'
    });

    expect(adminAttempt.status).toBe(403);
    expect(adminAttempt.body.error.code).toBe('ROLE_ASSIGNMENT_FORBIDDEN');

    const mentorAttempt = await request(app).post('/api/v1/auth/register').send({
      name: 'Sneaky Mentor',
      identifier: '9988776644',
      password: 'Password1',
      role: 'mentor'
    });

    expect(mentorAttempt.status).toBe(403);
    expect(mentorAttempt.body.error.code).toBe('ROLE_ASSIGNMENT_FORBIDDEN');
  });

  it('rejects invalid registration payloads with 400 and field details', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      identifier: '123',
      password: 'short'
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toBeDefined();
    expect(res.body.error.fields.name).toBeDefined();
    expect(res.body.error.fields.identifier).toBeDefined();
    expect(res.body.error.fields.password).toBeDefined();
  });

  it('logs in with valid credentials and resolves /auth/me', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Kisan Bhai',
      identifier: '9811223344',
      password: 'Password1'
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      identifier: '+91 98112 23344',
      password: 'Password1'
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.identifier).toBe('9811223344');
    expect(meRes.body.data.user.role).toBe('farmer');
  });

  it('rejects invalid login credentials with 401 and unauthenticated /auth/me with 401', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Kisan Bhai',
      identifier: '9811223344',
      password: 'Password1'
    });

    const badPass = await request(app).post('/api/v1/auth/login').send({
      identifier: '9811223344',
      password: 'WrongPassword1'
    });
    expect(badPass.status).toBe(401);
    expect(badPass.body.error.code).toBe('INVALID_CREDENTIALS');

    const unauthMe = await request(app).get('/api/v1/auth/me');
    expect(unauthMe.status).toBe(401);
    expect(unauthMe.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('enforces role boundaries on protected role endpoints', async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    const [farmer, mentor, admin] = await User.create([
      {
        name: 'Farmer User',
        identifier: '9111111111',
        identifierType: 'phone',
        passwordHash,
        role: 'farmer'
      },
      {
        name: 'Mentor User',
        identifier: 'mentor@test.in',
        identifierType: 'email',
        passwordHash,
        role: 'mentor'
      },
      {
        name: 'Admin User',
        identifier: 'admin@test.in',
        identifierType: 'email',
        passwordHash,
        role: 'admin'
      }
    ]);

    const farmerLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: farmer.identifier,
      password: 'Password1'
    });
    const mentorLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: mentor.identifier,
      password: 'Password1'
    });
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: admin.identifier,
      password: 'Password1'
    });

    const fToken = farmerLogin.body.data.token;
    const mToken = mentorLogin.body.data.token;
    const aToken = adminLogin.body.data.token;

    // Farmer allowed on farmer-check, blocked on mentor-check & admin-check
    expect((await request(app).get('/api/v1/auth/roles/farmer-check').set('Authorization', `Bearer ${fToken}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/auth/roles/mentor-check').set('Authorization', `Bearer ${fToken}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/auth/roles/admin-check').set('Authorization', `Bearer ${fToken}`)).status).toBe(403);

    // Mentor allowed on mentor-check, blocked on admin-check & farmer-check
    expect((await request(app).get('/api/v1/auth/roles/mentor-check').set('Authorization', `Bearer ${mToken}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/auth/roles/admin-check').set('Authorization', `Bearer ${mToken}`)).status).toBe(403);

    // Admin allowed on admin-check, blocked on mentor-check (admin != agricultural expert)
    expect((await request(app).get('/api/v1/auth/roles/admin-check').set('Authorization', `Bearer ${aToken}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/auth/roles/mentor-check').set('Authorization', `Bearer ${aToken}`)).status).toBe(403);
  });

  it('blocks suspended accounts from logging in', async () => {
    const passwordHash = await bcrypt.hash('Password1', 10);
    await User.create({
      name: 'Suspended User',
      identifier: '9222222222',
      identifierType: 'phone',
      passwordHash,
      role: 'farmer',
      accountStatus: 'suspended'
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: '9222222222',
      password: 'Password1'
    });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  it('serves health endpoints and allows Vercel & localhost origins via CORS', async () => {
    const rootRes = await request(app)
      .get('/')
      .set('Origin', 'https://krishimitra-eosin.vercel.app');
    expect(rootRes.status).toBe(200);
    expect(rootRes.body.data.status).toBe('ok');
    expect(rootRes.headers['access-control-allow-origin']).toBe(
      'https://krishimitra-eosin.vercel.app'
    );

    const healthRes = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173');
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const blockedRes = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://untrusted-site.example.com');
    expect(blockedRes.status).toBe(200);
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });
});
