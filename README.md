# RealEstateTX — Tanya Gehani Realty

The production website for **Tanya Gehani**, a real estate advisor with **Trinity Texas
Realty**, covering the Austin metro (Travis, Williamson, and Hays counties) across three
property types: residential, commercial, and land.

This repo implements the design specified in a Claude Design prototype (`.dc.html`
handoff bundle) — see **Status** below for where that implementation currently stands.

## What the site does

- **Browse & filter listings** by property type (Residential / Commercial / Land), city,
  price range, and type-specific filters (beds/baths/home type for residential, cap
  rate/lease-or-sale for commercial, acreage/zoning/ag-exemption for land), plus free-text
  search by zip, keyword, or school name.
- **Individual listing pages** with their own shareable URL (`/listings/:id`) — photo
  gallery, specs, description, a "Schools Nearby" widget, a map placeholder, a QR code +
  email-capture, one-click social sharing, and an inquiry form.
- **Featured Communities** section (Travisso, Tessera on Lake Travis, Lago Vista,
  Georgetown) with a comparison table, plus About/Services/Testimonials/Contact sections
  (home valuation request + consultation booking).
- **"Sage"**, an AI concierge chat (site-wide bubble + a per-listing embed) that answers
  buyer questions and can recommend listings.
- **Agent Login / Admin dashboard** — inquiries inbox, listing management (status,
  photos, AI-drafted descriptions), a marketing template library (flyers/reels) with
  auto-filled previews and PDF export, an MLS feed configuration screen, and social
  account/message management.
- **Import a Listing** — pulls in an MLS/Zillow listing as a buyer-representation
  opportunity (demo mapping today; a real MLS Grid feed is the documented upgrade path).

## Tech stack

- **`client/`** — React + Vite + React Router. Plain CSS, no component framework,
  matching the brand's navy (`#1a1c2e`) / gold (`#c9a84c`) / cream (`#f5f3ef`) palette with
  Lora (headings) + Work Sans (body).
- **`server/`** — Node/Express + SQLite (`better-sqlite3`), bcrypt + JWT auth, REST API.
  Integration points for MLS (MLS Grid / Unlock MLS), GreatSchools, email delivery
  (SMTP), Google Maps, and an AI provider (for Sage + AI-drafted listing descriptions) —
  each works for real once the corresponding account/API key is supplied, and degrades
  gracefully (clearly labeled as a demo/placeholder) without one.

## Status

🚧 **Implementation in progress.** The data model, API contract, and full page-by-page
UI spec have been worked out in detail from the original design; the `client/` and
`server/` apps are being (re)built directly in this repo next.

## Getting started

Once `client/` and `server/` land:

```bash
# Backend
cd server && npm install && cp .env.example .env && npm run dev   # http://localhost:4000

# Frontend (separate terminal)
cd client && npm install && cp .env.example .env && npm run dev   # http://localhost:5173
```

Full environment-variable and API documentation will live in `server/README.md` and
`client/README.md` alongside the code.
