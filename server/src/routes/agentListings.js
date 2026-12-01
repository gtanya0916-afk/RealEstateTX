import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { isNonEmptyString } from '../utils/validate.js';
import {
  getAllListingsRaw, deserializeListing, createListing, patchListing,
  deleteListing, getListingById, insertImportedListing,
} from '../db/listingsRepo.js';
import { complete } from '../services/ai.js';
import { mapImportUrl } from '../services/mls.js';

const router = express.Router();
// NOTE: auth is applied per-route (not via router.use) because this router
// shares the /api/listings mount point with the public listings router —
// a blanket router.use(requireAuth) here would 401 every request under that
// prefix before it could ever fall through to the public GET routes.

function buildDescriptionPrompt({ type, address, city, priceLabel, specSummary }) {
  return 'Write a warm, professional 2-sentence real estate listing description for this property. '
    + 'No fluff, no exclamation points. Details: '
    + JSON.stringify({ type, address, city, price: priceLabel, spec: specSummary });
}

async function draftDescription(details) {
  try {
    const reply = await complete({
      system: 'You write concise, professional real estate listing copy.',
      messages: [{ role: 'user', text: buildDescriptionPrompt(details) }],
    });
    return reply || 'AI description unavailable right now — edit this listing to add your own description.';
  } catch (err) {
    console.error('[ai] listing description draft failed:', err.message);
    return 'AI description unavailable right now — edit this listing to add your own description.';
  }
}

// GET /api/listings/all — every listing regardless of status
router.get('/all', requireAuth, (req, res) => {
  res.json(getAllListingsRaw().map(deserializeListing));
});

// POST /api/listings — create (AI drafts description synchronously)
router.post('/', requireAuth, async (req, res) => {
  const { address, city, type, priceValue, specSummary, county } = req.body || {};
  if (!isNonEmptyString(address) || !isNonEmptyString(city) || !isNonEmptyString(type)) {
    return res.status(400).json({ error: 'address, city, and type are required.' });
  }
  if (!['residential', 'commercial', 'land'].includes(type)) {
    return res.status(400).json({ error: "type must be 'residential', 'commercial', or 'land'." });
  }

  const priceLabel = priceValue != null ? `$${Number(priceValue).toLocaleString()}` : undefined;
  const description = await draftDescription({ type, address, city, priceLabel, specSummary });

  const listing = createListing({
    address, city, type, priceValue, priceLabel, specSummary, county, description,
  });
  res.status(201).json(listing);
});

// PATCH /api/listings/:id
router.patch('/:id', requireAuth, (req, res) => {
  const updated = patchListing(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: 'Listing not found.' });
  res.json(updated);
});

// DELETE /api/listings/:id
router.delete('/:id', requireAuth, (req, res) => {
  const deleted = deleteListing(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Listing not found.' });
  res.status(204).end();
});

// POST /api/listings/:id/regenerate-description
router.post('/:id/regenerate-description', requireAuth, async (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const description = await draftDescription({
    type: listing.type, address: listing.address, city: listing.city,
    priceLabel: listing.priceLabel, specSummary: listing.specSummary,
  });
  const updated = patchListing(req.params.id, { description });
  res.json(updated);
});

// POST /api/listings/import — demonstration-only import
router.post('/import', requireAuth, async (req, res) => {
  const { url } = req.body || {};
  if (!isNonEmptyString(url)) {
    return res.status(400).json({ error: 'url is required.' });
  }
  const data = await mapImportUrl(url);
  const listing = insertImportedListing(data);
  res.status(201).json(listing);
});

export default router;
