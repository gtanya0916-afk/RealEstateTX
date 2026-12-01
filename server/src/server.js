import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { initDb } from './db/index.js';

import authRoutes from './routes/auth.js';
import agentListingsRoutes from './routes/agentListings.js';
import listingsRoutes from './routes/listings.js';
import contentRoutes from './routes/content.js';
import formsRoutes from './routes/forms.js';
import chatRoutes from './routes/chat.js';
import socialRoutes from './routes/social.js';
import templatesCustomRoutes from './routes/templatesCustom.js';
import mlsRoutes from './routes/mls.js';

if (!process.env.JWT_SECRET) {
  // Dev convenience: generate an ephemeral secret rather than crash, but warn loudly.
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('[server] JWT_SECRET not set in environment — using a random ephemeral secret for this run. Set JWT_SECRET in .env for stable sessions across restarts.');
}

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(here, '../uploads');

initDb();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json());

// Static file serving for uploaded photos / templates
app.use('/uploads', express.static(uploadsDir));

// --- API routes -----------------------------------------------------------
app.use('/api/auth', authRoutes);

// Agent-only listings routes (GET /all, POST /, PATCH /:id, DELETE /:id,
// regenerate-description, import) must be registered before the public
// listings router so e.g. GET /api/listings/all doesn't fall through to the
// public GET /api/listings/:id handler.
app.use('/api/listings', agentListingsRoutes);
app.use('/api/listings', listingsRoutes);

app.use('/api', contentRoutes);
app.use('/api', formsRoutes);
app.use('/api', chatRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/templates', templatesCustomRoutes);
app.use('/api/mls', mlsRoutes);

// --- Error handling ---------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[server] Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`RealEstateTX server listening on http://localhost:${PORT}`);
});
