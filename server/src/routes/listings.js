import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import {
  getListingById, queryListings, setListingPhotos,
} from '../db/listingsRepo.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.resolve(here, '../../uploads');

const router = express.Router();

// GET /api/listings
router.get('/', (req, res) => {
  const filters = {
    type: req.query.type,
    city: req.query.city,
    priceMin: req.query.priceMin,
    priceMax: req.query.priceMax,
    q: req.query.q,
    beds: req.query.beds,
    baths: req.query.baths,
    homeType: req.query.homeType,
    listingType: req.query.listingType,
    noHoa: req.query.noHoa === 'true',
    sqftMin: req.query.sqftMin,
    sqftMax: req.query.sqftMax,
    lotMin: req.query.lotMin,
    daysOnMarket: req.query.daysOnMarket,
    openHouse: req.query.openHouse === 'true',
    tour3d: req.query.tour3d === 'true',
    amenities: req.query.amenities,
    commercialType: req.query.commercialType,
    leaseOrSale: req.query.leaseOrSale,
    zoning: req.query.zoning,
    agExempt: req.query.agExempt === 'true' ? true : undefined,
  };
  res.json(queryListings(filters));
});

// GET /api/listings/:id
router.get('/:id', (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  res.json(listing);
});

// --- Photo uploads (auth required) ---------------------------------------

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(uploadsRoot, 'listings', req.params.id);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed.'));
    }
    cb(null, true);
  },
});

// POST /api/listings/:id/photos
router.post('/:id/photos', requireAuth, (req, res) => {
  upload.array('photos', 20)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });

    const listing = getListingById(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    const files = req.files || [];
    if (files.length === 0) return res.status(400).json({ error: 'No photos uploaded.' });

    const newUrls = files.map((f) => `/uploads/listings/${req.params.id}/${f.filename}`);
    const updated = setListingPhotos(req.params.id, [...listing.photos, ...newUrls]);
    res.json(updated);
  });
});

// DELETE /api/listings/:id/photos/:photoIndex
router.delete('/:id/photos/:photoIndex', requireAuth, (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const index = Number(req.params.photoIndex);
  if (!Number.isInteger(index) || index < 0 || index >= listing.photos.length) {
    return res.status(400).json({ error: 'Invalid photo index.' });
  }

  const removed = listing.photos[index];
  const remaining = listing.photos.filter((_, i) => i !== index);
  const updated = setListingPhotos(req.params.id, remaining);

  const filePath = path.join(uploadsRoot, removed.replace(/^\/uploads\//, ''));
  fs.unlink(filePath, () => {}); // best-effort cleanup, ignore errors

  res.json(updated);
});

export default router;
