# VentureRadar AI

> **Discover what's next. Connect with what's possible.**

VentureRadar AI is a full-stack MERN startup intelligence and personalized outreach platform built for developers, students, and job seekers exploring emerging AI companies.

---

## Architecture Overview

- **Frontend (`client/`)**: React.js, Vite, Tailwind CSS, React Router, Lucide React, Recharts, Axios. Preserves a cinematic editorial / brutalist dark interface (`#0B0B0B`, `#F4F2EB`, `#D7FF00`, `#353535`).
- **Backend (`server/`)**: Node.js (ES Modules), Express.js, MongoDB Atlas + Mongoose, JWT authentication (`bcrypt` password hashing), Helmet, CORS, Express Rate Limit, Zod validation, `node-cron` daily scheduler.
- **External Integrations**:
  - **Tavily Search API**: Targeted emerging AI startup discovery across 7 AI domains.
  - **Playwright**: SSRF-guarded public website enrichment extracting company descriptions, technologies, careers portals, business contacts, and social links.
  - **Gemini API**: Grounded personalized outreach draft generation using verified company intelligence and the user's developer profile.

### Backend Directory Structure

```text
server/
  config/       # Environment loader & MongoDB connection
  models/       # User, Startup, Contact, Opportunity, DiscoveryRun, OutreachDraft, Bookmark
  controllers/  # Thin HTTP controllers delegating to services
  routes/       # Express REST API routers
  middleware/   # JWT auth, Zod validator, rate limiting, centralized error handling
  validators/   # Zod request schemas
  services/     # auth, profile, tavily, enrichment, opportunity, discovery, gemini, outreach, analytics
  jobs/         # node-cron daily discovery scheduler with overlap protection
  utils/        # SSRF URL/DNS validator, domain normalization, API helpers
  tests/        # Jest + Supertest integration & unit suite (mongodb-memory-server)
```

---

## Features

1. **Authentication & Developer Profile**: JWT-protected accounts with `bcrypt` hashing, profile editing, and dynamic completeness scoring.
2. **Startup Discovery Pipeline**: Multi-parameter search queries (`Generative AI`, `AI Agents`, `Machine Learning`, `Computer Vision`, `NLP`, `Robotics`, `Enterprise AI`) via Tavily with domain normalization, aggregator filtering, deduplication, and `DiscoveryRun` logging.
3. **SSRF-Guarded Playwright Enrichment**: Visits validated public HTTP/HTTPS URLs only (blocking localhost, private IPs, metadata endpoints, and private DNS resolutions), enforces concurrency/timeouts, respects CAPTCHAs/access restrictions, and preserves startup records even if enrichment fails.
4. **Career Opportunities Classification**: Explicitly separates `Verified Job Listing`, `Careers Page`, and `Unconfirmed Signal` without fabricating job openings.
5. **Gemini Personalized Outreach Studio**: Generates grounded drafts across 4 purposes (`Internship Inquiry`, `Full-time Job Inquiry`, `Technical Collaboration`, `Professional Introduction`) and 3 tones (`Professional`, `Friendly`, `Concise`), with MongoDB persistence, inline editing, status updates, and copy-to-clipboard (no automatic bulk sending).
6. **Database-Driven Analytics**: Real-time MongoDB aggregations for KPIs, industry/country/technology distributions, enrichment rates, and discovery trends.
7. **Daily Discovery Scheduler**: Configurable `node-cron` job sharing the same discovery service as manual scans and preventing overlapping runs.

---

## Installation & Environment Setup

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
npx playwright install chromium
cp .env.example .env
```

Populate `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_jwt_secret
TAVILY_API_KEY=your_tavily_api_key
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
DISCOVERY_TIMEZONE=UTC
```

### 2. Frontend Setup (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Default `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Running the Application

Start the backend API server (from `server/`):

```bash
npm run dev
```

Start the frontend development server (from `client/`):

```bash
npm run dev
```

---

## REST API Reference

| Group | Method & Endpoint | Description |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Server & integration key status |
| Auth | `POST /api/auth/register` | Register account (returns JWT) |
| Auth | `POST /api/auth/login` | Sign in (returns JWT) |
| Auth | `GET /api/auth/me` | Fetch authenticated user |
| Profile | `GET /api/profile` | Get user profile & completeness |
| Profile | `PUT /api/profile` | Update developer profile |
| Discovery | `POST /api/discovery/run` | Trigger manual Tavily + Playwright discovery |
| Discovery | `GET /api/discovery/runs` | List discovery run history |
| Discovery | `GET /api/discovery/runs/:id` | Get single discovery run |
| Startups | `GET /api/startups` | Search, filter, sort, paginate startups |
| Startups | `GET /api/startups/:id` | Startup dossier with contacts & opportunities |
| Startups | `POST /api/startups/:id/enrich` | Trigger Playwright website enrichment |
| Bookmarks | `GET /api/bookmarks` | List user's bookmarked startups |
| Bookmarks | `POST /api/bookmarks/:startupId` | Bookmark a startup |
| Bookmarks | `DELETE /api/bookmarks/:startupId` | Remove bookmark |
| Opportunities | `GET /api/opportunities` | Filter career opportunities & signals |
| Opportunities | `GET /api/opportunities/:id` | Get opportunity details |
| Outreach | `POST /api/outreach/generate` | Generate & save Gemini outreach draft |
| Outreach | `GET /api/outreach` | List user's outreach drafts |
| Outreach | `PUT /api/outreach/:id` | Edit saved draft |
| Outreach | `PATCH /api/outreach/:id/status` | Update draft status (`draft`, `reviewed`, `archived`) |
| Outreach | `DELETE /api/outreach/:id` | Delete user's draft |
| Analytics | `GET /api/analytics/overview` | Database-driven analytics overview |

---

## Testing

Automated tests use **Jest**, **Supertest**, and **mongodb-memory-server** with mocked external APIs (Tavily, Playwright page fetcher, and Gemini HTTP calls):

```bash
cd server
npm test
```

---

## Code0 Development Documentation

See [docs/code0-usage.md](docs/code0-usage.md) for the structured assessment activity log template to record genuine Code0 development sessions.

---

## Screenshots

*(Add screenshots of the Landing Page, Overview Dashboard, Startup Discovery, Company Intelligence, Outreach Studio, and Analytics after running with your configured environment.)*

---

## Known Limitations

- Requires valid `MONGODB_URI`, `JWT_SECRET`, `TAVILY_API_KEY`, and `GEMINI_API_KEY` values in `server/.env` plus Playwright Chromium installed (`npx playwright install chromium`) for live discovery, enrichment, and Gemini drafting.
- Outbound password-reset email delivery and automated email sending are intentionally omitted; outreach drafts are composed for manual review and copy-to-clipboard.
- Live external API verification (MongoDB Atlas, Tavily, Playwright against public targets, Gemini) must be executed once credentials are provided in `server/.env`.
