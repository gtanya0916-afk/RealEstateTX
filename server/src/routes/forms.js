import express from 'express';
import { randomUUID } from 'node:crypto';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { isValidEmail, isNonEmptyString } from '../utils/validate.js';
import { getListingById } from '../db/listingsRepo.js';
import {
  sendInquiryNotification, sendValuationNotification, sendConsultationNotification,
} from '../services/email.js';

const router = express.Router();

function nowIso() {
  return new Date().toISOString();
}

// POST /api/inquiries
router.post('/inquiries', (req, res) => {
  const { listingId, name, email, message } = req.body || {};
  if (!isNonEmptyString(name) || !isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid name and email are required.' });
  }

  const listing = listingId ? getListingById(listingId) : null;
  const listingAddress = listing ? listing.address : null;

  const record = {
    id: randomUUID(), listingId: listingId || null, listingAddress, name, email,
    message: message || '', createdAt: nowIso(),
  };

  db.prepare(`
    INSERT INTO inquiries (id, listingId, listingAddress, name, email, message, createdAt)
    VALUES (@id, @listingId, @listingAddress, @name, @email, @message, @createdAt)
  `).run(record);

  sendInquiryNotification(record).catch((err) => console.error('[email] inquiry notify failed:', err.message));
  res.status(201).json(record);
});

// GET /api/inquiries — agent only
router.get('/inquiries', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY createdAt DESC').all();
  res.json(rows);
});

// POST /api/valuations
router.post('/valuations', (req, res) => {
  const { address, name, email, timeframe } = req.body || {};
  if (!isNonEmptyString(address) || !isNonEmptyString(name) || !isValidEmail(email)) {
    return res.status(400).json({ error: 'address, name, and a valid email are required.' });
  }

  const record = { id: randomUUID(), address, name, email, timeframe: timeframe || null, createdAt: nowIso() };
  db.prepare(`
    INSERT INTO valuation_requests (id, address, name, email, timeframe, createdAt)
    VALUES (@id, @address, @name, @email, @timeframe, @createdAt)
  `).run(record);

  sendValuationNotification(record).catch((err) => console.error('[email] valuation notify failed:', err.message));
  res.status(201).json(record);
});

// POST /api/consultations
router.post('/consultations', (req, res) => {
  const { name, role, email, date, time } = req.body || {};
  if (!isNonEmptyString(name) || !isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid name and email are required.' });
  }

  const record = { id: randomUUID(), name, role: role || null, email, date: date || null, time: time || null, createdAt: nowIso() };
  db.prepare(`
    INSERT INTO consultation_requests (id, name, role, email, date, time, createdAt)
    VALUES (@id, @name, @role, @email, @date, @time, @createdAt)
  `).run(record);

  sendConsultationNotification(record).catch((err) => console.error('[email] consultation notify failed:', err.message));
  res.status(201).json(record);
});

export default router;
