import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { isNonEmptyString } from '../utils/validate.js';

const router = express.Router();

function nowIso() {
  return new Date().toISOString();
}

// GET /api/social/links — PUBLIC, no auth. Used by the site footer.
router.get('/links', (req, res) => {
  const rows = db.prepare('SELECT platform, url FROM social_accounts WHERE connected = 1 AND url != \'\'').all();
  res.json(rows);
});

// GET /api/social/accounts — agent-only, full admin view
router.get('/accounts', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT platform, url, connected FROM social_accounts').all()
    .map((r) => ({ ...r, connected: Boolean(r.connected) }));
  res.json(rows);
});

// POST /api/social/accounts/:platform
router.post('/accounts/:platform', requireAuth, (req, res) => {
  const { platform } = req.params;
  const valid = ['facebook', 'instagram', 'x'];
  if (!valid.includes(platform)) {
    return res.status(400).json({ error: `platform must be one of: ${valid.join(', ')}` });
  }
  const { url, connected } = req.body || {};
  const existing = db.prepare('SELECT * FROM social_accounts WHERE platform = ?').get(platform);
  if (!existing) {
    db.prepare('INSERT INTO social_accounts (platform, url, connected) VALUES (?, ?, ?)')
      .run(platform, url || '', connected ? 1 : 0);
  } else {
    db.prepare('UPDATE social_accounts SET url = ?, connected = ? WHERE platform = ?')
      .run(url != null ? url : existing.url, connected != null ? (connected ? 1 : 0) : existing.connected, platform);
  }
  const updated = db.prepare('SELECT platform, url, connected FROM social_accounts WHERE platform = ?').get(platform);
  res.json({ ...updated, connected: Boolean(updated.connected) });
});

function getThreadWithMessages(id) {
  const thread = db.prepare('SELECT * FROM social_threads WHERE id = ?').get(id);
  if (!thread) return null;
  const messages = db.prepare('SELECT role, text, createdAt FROM social_messages WHERE threadId = ? ORDER BY id ASC').all(id);
  return { ...thread, messages };
}

// GET /api/social/threads — agent-only
router.get('/threads', requireAuth, (req, res) => {
  const threads = db.prepare('SELECT id FROM social_threads ORDER BY createdAt ASC').all();
  res.json(threads.map((t) => getThreadWithMessages(t.id)));
});

// POST /api/social/threads/:id/reply
router.post('/threads/:id/reply', requireAuth, (req, res) => {
  const { text } = req.body || {};
  if (!isNonEmptyString(text)) return res.status(400).json({ error: 'text is required.' });

  const thread = db.prepare('SELECT id FROM social_threads WHERE id = ?').get(req.params.id);
  if (!thread) return res.status(404).json({ error: 'Thread not found.' });

  db.prepare('INSERT INTO social_messages (threadId, role, text, createdAt) VALUES (?, ?, ?, ?)')
    .run(req.params.id, 'me', text, nowIso());

  res.json(getThreadWithMessages(req.params.id));
});

export default router;
