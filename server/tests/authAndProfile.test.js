import request from 'supertest';
import { describe, it, expect } from '@jest/globals';
import { createApp } from '../app.js';

const app = createApp();

describe('Authentication & Developer Profile API', () => {
  it('registers a user, hashes password, and omits passwordHash in response', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Elena Vance',
      email: 'elena@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('elena@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('prevents duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'dup@example.com',
      password: 'Password123',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'dup@example.com',
      password: 'Password123',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Elena Vance',
      email: 'login@example.com',
      password: 'Password123',
    });

    const validRes = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'Password123',
    });
    expect(validRes.status).toBe(200);
    expect(validRes.body.data.token).toBeTruthy();

    const invalidRes = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'WrongPassword',
    });
    expect(invalidRes.status).toBe(401);
  });

  it('blocks protected routes without a valid JWT and allows /api/auth/me with JWT', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Auth Guard User',
      email: 'guard@example.com',
      password: 'Password123',
    });
    const token = reg.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('guard@example.com');
  });

  it('reads and updates developer profile and computes completeness', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Profile User',
      email: 'profile@example.com',
      password: 'Password123',
    });
    const token = reg.body.data.token;

    const updateRes = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        education: 'M.S. Computer Science',
        university: 'ETH Zurich',
        technicalSkills: ['CUDA', 'vLLM'],
        programmingLanguages: ['Python', 'Rust'],
        projects: [{ name: 'SpecKV', summary: 'Low-latency inference engine.' }],
        experience: 'ML Systems Intern',
        careerInterests: ['AI Engineer'],
        preferredLocations: ['Zurich'],
        resumeSummary: 'Systems engineer focused on distributed LLM inference and profiling.',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.completeness).toBe(100);

    const getRes = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.user.profile.university).toBe('ETH Zurich');
  });
});
