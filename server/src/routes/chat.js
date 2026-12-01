import express from 'express';
import { complete } from '../services/ai.js';
import { queryListings, getListingById } from '../db/listingsRepo.js';
import { getSchoolsForCity } from '../services/greatschools.js';

const router = express.Router();

function historyToMessages(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((h) => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'assistant'))
    .map((h) => ({ role: h.role, text: h.text }));
}

// POST /api/concierge — site-wide chat
router.post('/concierge', async (req, res) => {
  const messages = historyToMessages(req.body?.history);
  if (messages.length === 0) {
    return res.status(400).json({ error: 'history must include at least one message.' });
  }

  const sampleListings = queryListings({ type: 'all' })
    .slice(0, 8)
    .map((l) => `${l.address} (${l.city}, ${l.priceLabel}, ${l.type})`)
    .join('; ');

  const system = 'You are a friendly, concise real estate assistant for Tanya Gehani, an Austin-metro agent at '
    + 'Trinity Texas Realty covering residential, commercial and land. Answer buying/selling questions and '
    + `recommend listings from this sample set when relevant: ${sampleListings}. If the user seems ready to move `
    + 'forward, ask for their name and email so Tanya can follow up. Keep answers under 80 words.';

  try {
    const reply = await complete({ system, messages });
    res.json({ reply: reply || "I'm here to help — could you tell me a bit more about what you're looking for?" });
  } catch (err) {
    console.error('[ai] concierge chat failed:', err.message);
    res.json({ reply: "I'm having trouble connecting right now, but Tanya's team can help directly — feel free to leave your contact info and someone will follow up." });
  }
});

// POST /api/listings/:id/chat — listing-scoped "Sage" chat
router.post('/listings/:id/chat', async (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const messages = historyToMessages(req.body?.history);
  if (messages.length === 0) {
    return res.status(400).json({ error: 'history must include at least one message.' });
  }

  const schools = await getSchoolsForCity(listing.city);
  const schoolsSummary = schools.map((s) => `${s.name} (${s.level}, rating ${s.rating})`).join('; ');
  const specRows = listing.rows.map((r) => `${r.l}: ${r.v}`).join('; ');

  const system = "You are Sage, a helpful assistant answering questions about one specific real estate listing. "
    + "Only use the facts given below — never invent details. If you don't know something, say Tanya can confirm "
    + `it. Keep answers under 70 words. Listing: ${listing.address}, ${listing.city}, ${listing.priceLabel}. `
    + `Specs: ${specRows}. Description: ${listing.description}. Nearby schools: ${schoolsSummary}.`;

  try {
    const reply = await complete({ system, messages });
    res.json({ reply: reply || 'Tanya can confirm specifics on this one — want me to pass along your question?' });
  } catch (err) {
    console.error('[ai] listing chat failed:', err.message);
    res.json({ reply: "I'm having trouble connecting right now — Tanya can confirm details on this listing directly if you leave your contact info." });
  }
});

export default router;
