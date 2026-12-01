# RealEstateTX — Backend API

Real Node/Express backend for the Tanya Gehani Realty (Trinity Texas Realty, Austin TX)
marketing site: real SQLite persistence, real bcrypt+JWT auth, and service modules for
every third-party integration the design calls for (MLS, GreatSchools, email, maps,
video rendering, AI), each honest about needing real credentials where it doesn't have
them yet.

## Stack

Node (ESM, `"type": "module"`), Express, `better-sqlite3` (file DB), `jsonwebtoken` +
`bcryptjs` for auth, `multer` for uploads, `pdfkit` for flyer PDF export, `nodemailer`
for email, `dotenv`, `cors`. Plain JS, no TypeScript.

## Running it

```bash
cd server
npm install
cp .env.example .env      # then fill in whichever keys you have — see below
npm run dev                # node --watch, restarts on file changes
# or: npm start
```

Listens on `http://localhost:4000` by default (`PORT` in `.env`). On first boot it
creates `data/app.db` (gitignored) and seeds it with the sample listings, communities,
a demo `agent` login, disconnected social accounts, and two demo social message
threads. Re-running keeps existing data.

Quick check once running:

```bash
curl localhost:4000/api/listings
curl localhost:4000/api/listings?type=land
curl -X POST localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"password":"trinity2026"}'
```

## Environment variables

| Variable | Unlocks | Without it |
|---|---|---|
| `PORT` | Which port the server listens on | Defaults to 4000 |
| `JWT_SECRET` | Signs/verifies agent login tokens | A random secret is generated at boot (logged as a warning) — fine for dev, but set a real value before deploying so tokens survive restarts. |
| `AGENT_PASSWORD` | The demo agent's login password, bcrypt-hashed on first boot | Defaults to `trinity2026` — **change this before using this for anything real.** Only takes effect on the very first boot (empty `agents` table). |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | The site-wide "Sage" concierge, the listing-scoped chat, and AI-drafted listing descriptions | Those features fail gracefully — chat returns a canned "assistant unavailable" reply, and descriptions fall back to "AI description unavailable right now — edit this listing to add your own description." |
| `GREATSCHOOLS_API_KEY` | Real school ratings beyond the small hardcoded sample (Lago Vista, Georgetown, Buda, Round Rock) | Other cities return `[{ name: 'School data not yet available for this area', ... }]` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Real email delivery for inquiry/valuation/consultation notifications | Notifications are logged to the server console instead of sent (never fails the request) |
| `GOOGLE_MAPS_API_KEY` | An embeddable map URL for listing detail pages | `services/maps.js#getEmbedUrl` returns `null`; the frontend shows its own placeholder |
| `MLS_GRID_API_URL`, `MLS_GRID_API_KEY` | Real MLS sync via MLS Grid — see `../MLS_SETUP.md` for how to get these | `POST /api/mls/sync` returns an honest "not connected" message |
| `VIDEO_RENDER_API_KEY` | Nothing yet — no rendering vendor is chosen | `services/video.js#renderStoryboard` always reports unavailable |

## What's real vs. stubbed

Real: SQLite persistence, bcrypt+JWT auth (12h tokens), all CRUD and filtering logic,
file uploads (listing photos, custom marketing templates) written to disk and served
back, PDF flyer generation, request validation, parameterized queries throughout.

Stubbed/honest-about-it — each needs an account/key the site owner has to provide:
- **MLS feed** (`services/mls.js`) — see `../MLS_SETUP.md`. `runSync()` and the
  record-mapping logic are isolated and commented so wiring in real credentials is a
  contained change.
- **GreatSchools** (`services/greatschools.js`) — only four sample cities have real data.
- **Email** (`services/email.js`) — logs to console unless full SMTP config is present.
- **Maps** (`services/maps.js`) — returns `null` without a Google Maps key.
- **Video export** (`services/video.js`) — no rendering vendor picked yet; flyer PDFs
  work, video/reel templates return a 400 pointing at this gap.
- **Zillow/MLS "Import a Listing"** (`POST /api/listings/import`) — demonstration only,
  returns a canned sample listing rather than scraping Zillow or calling a real API.

## API surface

All routes under `/api`. Routes marked **(auth)** require `Authorization: Bearer
<token>` from `POST /api/auth/login`.

**Content / browse**
- `GET /api/listings` — filtered public search (type, city, price range, beds/baths min,
  home/listing type, HOA, sqft/lot range, days on market, open house/3D tour, amenities
  (comma-separated, ALL must match), commercial type, lease/sale, zoning, ag exempt, and
  free-text `q`). Always excludes `status=sold`.
- `GET /api/listings/:id`
- `GET /api/content` — services, testimonials, amenity list, city→zip map
- `GET /api/communities`
- `GET /api/schools?city=`
- `GET /api/templates?category=&type=`
- `GET /api/social/links` — public, `[{platform,url}]` for the site footer

**Forms**
- `POST /api/inquiries`, `POST /api/valuations`, `POST /api/consultations`

**AI concierge**
- `POST /api/concierge` — site-wide "Sage" chat
- `POST /api/listings/:id/chat` — listing-scoped chat

**Auth**
- `POST /api/auth/login` — `{ password }` → `{ token }`

**Admin (auth)**
- `GET /api/inquiries`
- `GET /api/listings/all`
- `POST /api/listings`, `PATCH /api/listings/:id`, `DELETE /api/listings/:id`
- `POST /api/listings/:id/regenerate-description`
- `POST /api/listings/import`
- `POST /api/listings/:id/photos` (multipart, field `photos`), `DELETE /api/listings/:id/photos/:photoIndex`
- `GET/POST /api/templates/custom`, `DELETE /api/templates/custom/:id`
- `POST /api/templates/:id/export/pdf?listingId=` — flyer templates only; video 400s
- `GET/POST /api/mls/config`, `POST /api/mls/sync`
- `GET /api/social/accounts`, `POST /api/social/accounts/:platform`
- `GET /api/social/threads`, `POST /api/social/threads/:id/reply`

Uploaded files are served back from `/uploads/*`.

## Project layout

```
server/
  src/
    server.js                # express app, route mounting, CORS, static /uploads
    db/
      index.js                 # better-sqlite3 connection + schema
      seedData.js               # ported constants (listings, communities, schools, ...)
      listingsRepo.js             # row<->listing mapping, filter logic, CRUD
      mlsConfigStore.js             # singleton MLS config row
    middleware/auth.js         # JWT bearer middleware
    routes/                     # one file per resource group
    services/                     # ai.js, email.js, greatschools.js, maps.js, mls.js, video.js
    utils/validate.js
  data/                       # sqlite file (gitignored)
  uploads/                    # listing photos + custom templates (gitignored)
```
