# Connecting a Live MLS Feed (MLS Grid)

Step-by-step for getting real, auto-updating listings (status tracked as Active /
Pending / Sold automatically) flowing into this site, instead of manually adding or
importing listings in Agent Login.

## 1. Confirm MLS access

Austin's MLS is **Unlock MLS** (formerly ACTRIS, run by the Austin Board of Realtors).
As of June 2025, you no longer need Realtor association membership — any TREC-licensed
broker or sales agent in Texas can subscribe directly.

- Cost: roughly **$47.97/month** or **$575.64/year** for MLS access alone.
- Subscribe through your brokerage (**Trinity Texas Realty**).

A subscription alone gives you MLS access (listing data, lockbox access, etc.) but
**not** API credentials — that's a separate step below.

## 2. Get a data feed license (MLS Grid)

Unlock MLS delivers data through three RESO Web API vendors: **MLS Grid**, Trestle, or
Bridge Interactive. You only need one — **MLS Grid is the simplest path** (it's both the
administrative gatekeeper for Unlock MLS feeds *and* its own delivery platform, so there's
no extra middleman):

1. Go to **mlsgrid.com** and create an account.
2. When asked which MLS you subscribe to, select **Unlock MLS** and confirm your
   subscriber status (your Trinity Texas Realty / Unlock MLS membership details).
3. Once approved, MLS Grid issues you:
   - An **API base URL** (e.g. `https://api.mlsgrid.com/v2/`)
   - An **access token**
4. Stuck on registration? Email Unlock MLS's data-licensing contact directly:
   **mlsdata@unlockmls.com**

(Trestle or Bridge Interactive are fine alternatives if you specifically want their extra
tooling, but they add a vendor and aren't necessary just to get live data.)

## 3. Enter the credentials in this site

Once you have the API base URL + access token:

1. Go to **Agent Login → MLS Feed** tab.
2. Fill in:
   - **Data platform**: MLS Grid
   - **API base URL**: the URL MLS Grid gave you
   - **API access token**: the token MLS Grid gave you
   - **Originating system ID**: your ABoR/Unlock MLS member or office ID
3. Click **Save Feed Configuration**, then **Sync Now**.

## 4. What happens on the backend

Browsers can't call the MLS API directly — RESO Web API requires server-side auth and
is CORS-blocked from client-side JS. That's exactly why this site has a real backend
(`server/`): your credentials are saved there, never exposed to the browser, and
`server/src/services/mls.js` is the single, clearly-commented place the sync logic lives.

Until credentials are saved, `Sync Now` honestly reports that it isn't connected yet
instead of pretending to sync. Once they're saved, the next implementation step is
wiring `runSync()` to actually call the MLS Grid RESO Web API on a schedule and map each
record into the `listings` table — including mapping MLS status (`Active`/`Pending`/
`Closed`/etc.) to this site's `active`/`pending`/`sold`, which is what finally solves the
"imported listing still shows as available after it sells" problem for good.

## Why this replaces manual imports

Today, **Agent Login → + Import a Listing** (pasting a Zillow/MLS URL) and the manual
**Add a Listing** form are stand-ins for this. Both are one-time snapshots — they don't
update if a listing sells. A live MLS Grid sync removes the need for either: listings
flow in automatically, with status that stays current.
