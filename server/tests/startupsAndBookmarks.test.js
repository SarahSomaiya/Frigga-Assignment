import request from 'supertest';
import { describe, it, expect } from '@jest/globals';
import { createApp } from '../app.js';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';

const app = createApp();

async function createAuthedUser(email = 'tester@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email,
    password: 'Password123',
  });
  return res.body.data.token;
}

describe('Startups, Duplicate Domain Prevention & Bookmarks API', () => {
  it('enforces unique normalizedDomain index on Startup creation', async () => {
    await Startup.create({
      name: 'Kestrel Inference',
      normalizedDomain: 'kestrel.ai',
      website: 'https://kestrel.ai',
      industry: 'Generative AI',
    });

    await expect(
      Startup.create({
        name: 'Kestrel Duplicate',
        normalizedDomain: 'kestrel.ai',
        website: 'https://www.kestrel.ai',
        industry: 'Generative AI',
      })
    ).rejects.toThrow();
  });

  it('supports search, filtering, and pagination on GET /api/startups', async () => {
    const token = await createAuthedUser();

    const s1 = await Startup.create({
      name: 'Alpha Robotics',
      normalizedDomain: 'alpharobotics.ai',
      website: 'https://alpharobotics.ai',
      industry: 'Robotics',
      country: 'Germany',
      location: 'Munich, Germany',
      technologies: ['ROS2', 'CUDA'],
      careersUrl: 'https://alpharobotics.ai/careers',
      enrichmentStatus: 'Enriched',
    });

    await Contact.create({
      startup: s1._id,
      type: 'email',
      value: 'talent@alpharobotics.ai',
      sourceUrl: 'https://alpharobotics.ai',
    });

    await Startup.create({
      name: 'Beta Agents',
      normalizedDomain: 'betaagents.io',
      website: 'https://betaagents.io',
      industry: 'AI Agents',
      country: 'United States',
      location: 'Austin, US',
      technologies: ['TypeScript'],
      enrichmentStatus: 'Pending',
    });

    const filteredRes = await request(app)
      .get('/api/startups?industry=Robotics&careers=Available&contact=Available&page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);

    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data).toHaveLength(1);
    expect(filteredRes.body.data[0].name).toBe('Alpha Robotics');
    expect(filteredRes.body.meta.pagination.total).toBe(1);

    const searchRes = await request(app)
      .get('/api/startups?search=Beta')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].normalizedDomain).toBe('betaagents.io');
  });

  it('bookmarks and unbookmarks startups per user and rejects invalid IDs', async () => {
    const token = await createAuthedUser('bookmark@example.com');
    const startup = await Startup.create({
      name: 'Gamma Vision',
      normalizedDomain: 'gammavision.ai',
      website: 'https://gammavision.ai',
      industry: 'Computer Vision',
    });

    const addRes = await request(app)
      .post(`/api/bookmarks/${startup._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(addRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/bookmarks')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].startup.name).toBe('Gamma Vision');

    const delRes = await request(app)
      .delete(`/api/bookmarks/${startup._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const badIdRes = await request(app)
      .get('/api/startups/not-an-object-id')
      .set('Authorization', `Bearer ${token}`);
    expect(badIdRes.status).toBe(400);
  });
});
