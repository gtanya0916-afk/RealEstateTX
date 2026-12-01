import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { runSync } from '../services/mls.js';

const router = express.Router();
router.use(requireAuth);

function nowIso() {
  return new Date().toISOString();
}

// GET /api/mls/config — apiKey masked/omitted
router.get('/config', (req, res) => {
  const config = db.prepare('SELECT * FROM mls_config WHERE id = 1').get();
  if (!config) {
    return res.json({ platform: null, apiUrl: null, officeId: null, configuredAt: null, hasApiKey: false });
  }
  const { apiKey, ...rest } = config;
  res.json({ ...rest, hasApiKey: Boolean(apiKey) });
});

// POST /api/mls/config — upsert singleton
router.post('/config', (req, res) => {
  const { platform, apiUrl, apiKey, officeId } = req.body || {};
  const existing = db.prepare('SELECT * FROM mls_config WHERE id = 1').get();
  const configuredAt = nowIso();

  if (existing) {
    db.prepare('UPDATE mls_config SET platform = ?, apiUrl = ?, apiKey = ?, officeId = ?, configuredAt = ? WHERE id = 1')
      .run(platform ?? existing.platform, apiUrl ?? existing.apiUrl, apiKey ?? existing.apiKey, officeId ?? existing.officeId, configuredAt);
  } else {
    db.prepare('INSERT INTO mls_config (id, platform, apiUrl, apiKey, officeId, configuredAt) VALUES (1, ?, ?, ?, ?, ?)')
      .run(platform || null, apiUrl || null, apiKey || null, officeId || null, configuredAt);
  }

  const saved = db.prepare('SELECT * FROM mls_config WHERE id = 1').get();
  const { apiKey: _omit, ...rest } = saved;
  res.json({ ...rest, hasApiKey: Boolean(saved.apiKey) });
});

// POST /api/mls/sync
router.post('/sync', async (req, res) => {
  const result = await runSync();
  res.json(result);
});

export default router;
