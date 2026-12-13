import request from 'supertest';
import { describe, it, expect, jest } from '@jest/globals';
import { createApp } from '../app.js';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { Opportunity } from '../models/Opportunity.js';
import { createGeminiService } from '../services/geminiService.js';
import { createOutreachService } from '../services/outreachService.js';

const app = createApp();

async function registerUser(email, name = 'Builder') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123',
  });
  return {
    token: res.body.data.token,
    user: res.body.data.user,
  };
}

describe('Outreach (Mocked Gemini), Opportunities & Analytics API', () => {
  it('generates outreach via mocked Gemini API, saves draft, enforces IDOR protection, and updates/deletes', async () => {
    const userA = await registerUser('usera@example.com', 'Alice');
    const userB = await registerUser('userb@example.com', 'Bob');

    const startup = await Startup.create({
      name: 'Lattice NLP',
      normalizedDomain: 'latticenlp.ai',
      website: 'https://latticenlp.ai',
      description: 'Scientific retrieval pipelines.',
      industry: 'NLP',
      technologies: ['PyTorch', 'vLLM'],
      location: 'Toronto, Canada',
      country: 'Canada',
      enrichmentStatus: 'Enriched',
      careersUrl: 'https://latticenlp.ai/careers',
    });

    const mockGeminiHttp = {
      post: jest.fn().mockResolvedValue({
        data: {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      subject: 'Internship Inquiry — Alice (Lattice NLP)',
                      body: 'Hello Lattice NLP team, I am writing regarding your PyTorch and vLLM retrieval work.',
                      personalizationPoints: ['Referenced PyTorch and vLLM stack'],
                      profilePoints: ['Highlighted Alice background'],
                    }),
                  },
                ],
              },
            },
          ],
        },
      }),
    };

    const gemini = createGeminiService(mockGeminiHttp);
    const outreach = createOutreachService(gemini);

    const draft = await outreach.generateAndSaveDraft({
      userId: userA.user._id,
      startupId: startup._id,
      purpose: 'Internship Inquiry',
      tone: 'Professional',
    });

    expect(draft.subject).toContain('Lattice NLP');
    expect(draft.status).toBe('draft');

    // User A can update via REST API
    const updateRes = await request(app)
      .put(`/api/outreach/${draft._id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        subject: 'Updated Subject — Lattice NLP',
        body: 'Updated personalized email body.',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.subject).toBe('Updated Subject — Lattice NLP');

    // User A can update status
    const statusRes = await request(app)
      .patch(`/api/outreach/${draft._id}/status`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ status: 'reviewed' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('reviewed');

    // IDOR check: User B must receive 404 trying to update or delete User A's draft
    const idorUpdate = await request(app)
      .put(`/api/outreach/${draft._id}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ subject: 'Hacked', body: 'Hacked' });
    expect(idorUpdate.status).toBe(404);

    const idorDelete = await request(app)
      .delete(`/api/outreach/${draft._id}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(idorDelete.status).toBe(404);

    // User A deletes draft
    const delRes = await request(app)
      .delete(`/api/outreach/${draft._id}`)
      .set('Authorization', `Bearer ${userA.token}`);
    expect(delRes.status).toBe(200);
  });

  it('computes database-driven analytics and lists opportunities cleanly', async () => {
    const user = await registerUser('analytics@example.com');

    const startup = await Startup.create({
      name: 'Caldera Control',
      normalizedDomain: 'calderacontrol.ai',
      website: 'https://calderacontrol.ai',
      industry: 'Machine Learning',
      country: 'United States',
      location: 'Austin, US',
      technologies: ['JAX', 'PyTorch'],
      careersUrl: 'https://calderacontrol.ai/careers',
      enrichmentStatus: 'Enriched',
    });

    await Contact.create({
      startup: startup._id,
      type: 'email',
      value: 'jobs@calderacontrol.ai',
      sourceUrl: 'https://calderacontrol.ai',
    });

    await Opportunity.create({
      startup: startup._id,
      title: 'ML Engineer — Grid Control',
      roleCategory: 'ML Engineer',
      sourceUrl: 'https://calderacontrol.ai/careers',
      applicationUrl: 'https://calderacontrol.ai/careers/ml',
      verificationStatus: 'Verified Job Listing',
    });

    await request(app)
      .post(`/api/bookmarks/${startup._id}`)
      .set('Authorization', `Bearer ${user.token}`);

    const oppRes = await request(app)
      .get('/api/opportunities?roleCategory=ML%20Engineer')
      .set('Authorization', `Bearer ${user.token}`);
    expect(oppRes.status).toBe(200);
    expect(oppRes.body.data).toHaveLength(1);
    expect(oppRes.body.meta.breakdown.verified).toBe(1);

    const analyticsRes = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${user.token}`);

    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.kpis.totalStartups).toBe(1);
    expect(analyticsRes.body.data.kpis.enrichedStartups).toBe(1);
    expect(analyticsRes.body.data.kpis.careersPagesCount).toBe(1);
    expect(analyticsRes.body.data.kpis.availablePublicContacts).toBe(1);
    expect(analyticsRes.body.data.kpis.savedCompaniesCount).toBe(1);
    expect(analyticsRes.body.data.rates.enrichmentRate).toBe(100);
    expect(analyticsRes.body.data.industryDistribution[0].name).toBe('Machine Learning');
  });
});
