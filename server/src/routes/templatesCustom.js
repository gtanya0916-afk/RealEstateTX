import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import PDFDocument from 'pdfkit';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../db/index.js';
import { getListingById } from '../db/listingsRepo.js';
import { TEMPLATES } from '../db/seedData.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.resolve(here, '../../uploads');
const templatesDir = path.join(uploadsRoot, 'templates');

const router = express.Router();
router.use(requireAuth);

function nowIso() {
  return new Date().toISOString();
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(templatesDir, { recursive: true });
    cb(null, templatesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `${randomUUID()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

// GET /api/templates/custom
router.get('/custom', (req, res) => {
  res.json(db.prepare('SELECT * FROM custom_templates ORDER BY uploadedAt DESC').all());
});

// POST /api/templates/custom
router.post('/custom', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'file is required.' });

    const record = {
      id: randomUUID(),
      fileName: req.file.originalname,
      filePath: `/uploads/templates/${req.file.filename}`,
      uploadedAt: nowIso(),
    };
    db.prepare('INSERT INTO custom_templates (id, fileName, filePath, uploadedAt) VALUES (@id, @fileName, @filePath, @uploadedAt)').run(record);
    res.status(201).json(record);
  });
});

// DELETE /api/templates/custom/:id
router.delete('/custom/:id', (req, res) => {
  const record = db.prepare('SELECT * FROM custom_templates WHERE id = ?').get(req.params.id);
  if (!record) return res.status(404).json({ error: 'Template not found.' });

  const filePath = path.join(uploadsRoot, record.filePath.replace(/^\/uploads\//, ''));
  fs.unlink(filePath, () => {});

  db.prepare('DELETE FROM custom_templates WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

// POST /api/templates/:id/export/pdf?listingId=
router.post('/:id/export/pdf', (req, res) => {
  const template = TEMPLATES.find((t) => t.id === req.params.id);
  if (!template) return res.status(404).json({ error: 'Template not found.' });

  if (template.category !== 'flyer') {
    return res.status(400).json({ error: 'Video export needs a rendering service — only flyer templates can be exported as a PDF here.' });
  }

  const listingId = req.query.listingId;
  const listing = listingId ? getListingById(listingId) : null;
  if (!listing) return res.status(400).json({ error: 'A valid listingId query parameter is required.' });

  const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${template.id}-${listing.id}.pdf"`);
  doc.pipe(res);

  // Hero placeholder box
  doc.rect(50, 50, 512, 280).fill('#1a1c2e');
  doc.fillColor('#c9a84c').fontSize(14).text('PHOTO', 50, 180, { width: 512, align: 'center' });

  doc.moveDown(2);
  doc.fillColor('#1a1c2e').fontSize(28).text(listing.priceLabel || '', 50, 350);
  doc.fontSize(18).fillColor('#333').text(listing.address, 50, 390);
  doc.fontSize(12).fillColor('#555').text(listing.specSummary || '', 50, 420);

  doc.moveDown(2);
  doc.fontSize(10).fillColor('#999').text('Tanya Gehani · Realtor® · Trinity Texas Realty', 50, 700);

  doc.end();
});

export default router;
