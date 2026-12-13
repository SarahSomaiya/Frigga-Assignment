import axios from 'axios';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiHelpers.js';

function buildOutreachPrompt({ user, startup, contacts, opportunities, purpose, tone }) {
  const profile = user.profile || {};
  const projectsText = Array.isArray(profile.projects) && profile.projects.length > 0
    ? profile.projects.map((p) => `- ${p.name}: ${p.summary}`).join('\n')
    : 'No specific projects listed.';

  const verifiedRoles = opportunities
    .filter((o) => o.verificationStatus === 'Verified Job Listing')
    .map((o) => `- ${o.title} (${o.location})`)
    .join('\n');

  const contactSummary = contacts
    .map((c) => `${c.type}: ${c.value}`)
    .slice(0, 4)
    .join('; ');

  return [
    'You are assisting a developer or student in writing a thoughtful, truthful professional outreach email to an AI startup.',
    'STRICT RULES:',
    '1. Use ONLY the verified startup facts and developer profile provided below.',
    '2. NEVER invent job openings, hiring plans, funding amounts, or fake credentials.',
    '3. If verified job listings are empty, do not claim the company is hiring for a specific role.',
    '4. Match the requested purpose and tone cleanly without hype or fluff.',
    '5. Respond strictly as valid JSON with keys: "subject", "body", "personalizationPoints" (string array), "profilePoints" (string array).',
    '',
    `OUTREACH PURPOSE: ${purpose}`,
    `TONE: ${tone}`,
    '',
    'STARTUP PROFILE:',
    `- Name: ${startup.name}`,
    `- Website: ${startup.website}`,
    `- Industry: ${startup.industry}`,
    `- Location: ${startup.location || 'Unspecified'}`,
    `- Description: ${startup.description || startup.tagline || 'Not provided'}`,
    `- Technologies: ${(startup.technologies || []).join(', ') || 'Not specified'}`,
    `- Careers URL: ${startup.careersUrl || 'Not identified'}`,
    `- Public Contacts: ${contactSummary || 'None indexed'}`,
    `- Verified Job Listings:\n${verifiedRoles || 'None verified'}`,
    '',
    'DEVELOPER PROFILE:',
    `- Name: ${user.name}`,
    `- Email: ${user.email}`,
    `- Education: ${profile.education || 'Not specified'}`,
    `- University: ${profile.university || 'Not specified'}`,
    `- Technical Skills: ${(profile.technicalSkills || []).join(', ') || 'Not specified'}`,
    `- Programming Languages: ${(profile.programmingLanguages || []).join(', ') || 'Not specified'}`,
    `- Experience: ${profile.experience || 'Not specified'}`,
    `- Resume Summary: ${profile.resumeSummary || 'Not specified'}`,
    `- Projects:\n${projectsText}`,
  ].join('\n');
}

function parseGeminiJsonResponse(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned);
  if (!parsed?.subject || !parsed?.body) {
    throw new Error('Gemini response did not contain required subject and body fields.');
  }
  return {
    subject: String(parsed.subject).trim(),
    body: String(parsed.body).trim(),
    personalizationPoints: Array.isArray(parsed.personalizationPoints)
      ? parsed.personalizationPoints.map(String)
      : [],
    profilePoints: Array.isArray(parsed.profilePoints)
      ? parsed.profilePoints.map(String)
      : [],
  };
}

export function createGeminiService(httpClient = axios) {
  return {
    async generatePersonalizedEmail({ user, startup, contacts = [], opportunities = [], purpose, tone }) {
      const apiKey = env.geminiApiKey;
      if (!apiKey) {
        throw new ApiError(
          503,
          'GEMINI_API_KEY is not configured. Add it to server/.env to generate personalized outreach.'
        );
      }

      const prompt = buildOutreachPrompt({
        user,
        startup,
        contacts,
        opportunities,
        purpose,
        tone,
      });

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent`;

      try {
        const response = await httpClient.post(
          endpoint,
          {
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json',
            },
          },
          {
            timeout: 20000,
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
          }
        );

        const text = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          throw new Error('Empty completion returned by Gemini API.');
        }

        return parseGeminiJsonResponse(text);
      } catch (err) {
        if (err instanceof ApiError) throw err;
        const status = err?.response?.status;
        if (status === 429) {
          throw new ApiError(429, 'Gemini API rate limit exceeded. Please retry shortly.');
        }
        if (status === 401 || status === 403) {
          throw new ApiError(502, 'Gemini API authentication failed.');
        }
        throw new ApiError(502, err.message || 'Failed to generate outreach email via Gemini.');
      }
    },
  };
}

export const geminiService = createGeminiService();
