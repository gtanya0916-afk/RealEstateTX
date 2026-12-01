import express from 'express';
import {
  SERVICES, TESTIMONIALS, AMENITY_LIST, CITY_ZIPS, COMMUNITIES, TEMPLATES,
} from '../db/seedData.js';
import { getSchoolsForCity } from '../services/greatschools.js';

const router = express.Router();

// GET /api/content
router.get('/content', (req, res) => {
  res.json({
    services: SERVICES,
    testimonials: TESTIMONIALS,
    amenities: AMENITY_LIST,
    cityZips: CITY_ZIPS,
  });
});

// GET /api/communities
router.get('/communities', (req, res) => {
  res.json(COMMUNITIES);
});

// GET /api/schools?city=
router.get('/schools', async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).json({ error: 'city query parameter is required.' });
  const schools = await getSchoolsForCity(city);
  res.json(schools);
});

// GET /api/templates?category=&type=
router.get('/templates', (req, res) => {
  const { category, type } = req.query;
  let results = TEMPLATES;
  if (category) results = results.filter((t) => t.category === category);
  if (type) results = results.filter((t) => t.type === type);
  res.json(results);
});

export default router;
