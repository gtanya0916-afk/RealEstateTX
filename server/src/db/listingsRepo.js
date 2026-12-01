import { randomUUID } from 'node:crypto';
import { db } from './index.js';
import { CITY_ZIPS, SCHOOLS } from './seedData.js';

function toBool(v) {
  return v === 1 || v === true;
}

export function deserializeListing(row) {
  if (!row) return null;
  return {
    ...row,
    own: toBool(row.own),
    hasOpenHouse: toBool(row.hasOpenHouse),
    has3dTour: toBool(row.has3dTour),
    agExempt: toBool(row.agExempt),
    photos: JSON.parse(row.photos || '[]'),
    rows: JSON.parse(row.rows || '[]'),
    amenities: JSON.parse(row.amenities || '[]'),
    ownBadge: !toBool(row.own) && row.status !== 'pending',
    pendingBadge: row.status === 'pending',
  };
}

export function getListingById(id) {
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  return deserializeListing(row);
}

export function getAllListingsRaw() {
  return db.prepare('SELECT * FROM listings ORDER BY createdAt DESC').all();
}

export function queryListings(filters = {}) {
  const rows = getAllListingsRaw().filter((row) => row.status !== 'sold');
  const listings = rows.map(deserializeListing);

  return listings.filter((l) => {
    if (filters.type && filters.type !== 'all' && l.type !== filters.type) return false;
    if (filters.city && l.city?.toLowerCase() !== String(filters.city).toLowerCase()) return false;
    if (filters.priceMin != null && l.priceValue != null && l.priceValue < Number(filters.priceMin)) return false;
    if (filters.priceMax != null && l.priceValue != null && l.priceValue > Number(filters.priceMax)) return false;

    if (filters.q) {
      const q = String(filters.q).toLowerCase();
      const schoolNames = (SCHOOLS[l.city] || []).map((s) => s.name).join(' ').toLowerCase();
      const haystack = [
        l.address, l.city, l.county, l.zip, l.description, l.specSummary, schoolNames,
      ].filter(Boolean).join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filters.beds != null && Number(l.beds || 0) < Number(filters.beds)) return false;
    if (filters.baths != null && Number(l.baths || 0) < Number(filters.baths)) return false;
    if (filters.homeType && l.homeType !== filters.homeType) return false;
    if (filters.listingType && l.listingType !== filters.listingType) return false;
    if (filters.noHoa && !(l.hoa == null || l.hoa === 0)) return false;
    if (filters.sqftMin != null && Number(l.sqft || 0) < Number(filters.sqftMin)) return false;
    if (filters.sqftMax != null && l.sqft != null && Number(l.sqft) > Number(filters.sqftMax)) return false;
    if (filters.lotMin != null && Number(l.lotAcres || 0) < Number(filters.lotMin)) return false;
    if (filters.daysOnMarket != null && l.daysOnMarket != null && Number(l.daysOnMarket) > Number(filters.daysOnMarket)) return false;
    if (filters.openHouse && !l.hasOpenHouse) return false;
    if (filters.tour3d && !l.has3dTour) return false;

    if (filters.amenities) {
      const required = String(filters.amenities).split(',').map((s) => s.trim()).filter(Boolean);
      if (required.length && !required.every((a) => l.amenities.includes(a))) return false;
    }

    if (filters.commercialType && l.commercialType !== filters.commercialType) return false;
    if (filters.leaseOrSale && l.leaseOrSale !== filters.leaseOrSale) return false;
    if (filters.zoning && l.zoning !== filters.zoning) return false;
    if (filters.agExempt != null) {
      const want = filters.agExempt === true || filters.agExempt === 'true';
      if (want && !l.agExempt) return false;
    }

    return true;
  });
}

function nowIso() {
  return new Date().toISOString();
}

export function createListing({ address, city, type, priceValue, priceLabel, specSummary, county, description }) {
  const id = `l-${randomUUID().slice(0, 8)}`;
  const ts = nowIso();
  db.prepare(`
    INSERT INTO listings (
      id, type, status, own, source, address, city, county, zip,
      priceValue, priceLabel, specSummary, description, photos, rows, stripe,
      createdAt, updatedAt
    ) VALUES (
      @id, @type, 'active', 1, NULL, @address, @city, @county, @zip,
      @priceValue, @priceLabel, @specSummary, @description, '[]', '[]', @stripe,
      @createdAt, @updatedAt
    )
  `).run({
    id,
    type,
    address,
    city: city || null,
    county: county || 'Williamson',
    zip: CITY_ZIPS[city] || null,
    priceValue: priceValue ?? null,
    priceLabel: priceLabel ?? (priceValue != null ? `$${Number(priceValue).toLocaleString()}` : null),
    specSummary: specSummary || null,
    description: description || '',
    stripe: Math.floor(Math.random() * 4),
    createdAt: ts,
    updatedAt: ts,
  });
  return getListingById(id);
}

const PATCHABLE_FIELDS = [
  'type', 'status', 'own', 'source', 'address', 'city', 'county', 'zip',
  'priceValue', 'priceLabel', 'specSummary', 'description', 'stripe',
  'beds', 'baths', 'sqft', 'hoa', 'homeType', 'listingType', 'lotAcres',
  'daysOnMarket', 'hasOpenHouse', 'has3dTour',
  'commercialType', 'leaseOrSale', 'capRate', 'zoningC',
  'acreage', 'zoning', 'utilities', 'roadFrontage', 'agExempt',
];
const JSON_FIELDS = ['photos', 'rows', 'amenities'];
const BOOL_FIELDS = ['own', 'hasOpenHouse', 'has3dTour', 'agExempt'];

export function patchListing(id, patch) {
  const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!existing) return null;

  const sets = [];
  const params = { id };

  for (const field of PATCHABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(patch, field)) {
      let value = patch[field];
      if (BOOL_FIELDS.includes(field)) value = value ? 1 : 0;
      sets.push(`${field} = @${field}`);
      params[field] = value;
    }
  }
  for (const field of JSON_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(patch, field)) {
      sets.push(`${field} = @${field}`);
      params[field] = JSON.stringify(patch[field]);
    }
  }

  if (sets.length === 0) return getListingById(id);

  sets.push('updatedAt = @updatedAt');
  params.updatedAt = nowIso();

  db.prepare(`UPDATE listings SET ${sets.join(', ')} WHERE id = @id`).run(params);
  return getListingById(id);
}

export function setListingPhotos(id, photos) {
  const existing = db.prepare('SELECT id FROM listings WHERE id = ?').get(id);
  if (!existing) return null;
  db.prepare('UPDATE listings SET photos = ?, updatedAt = ? WHERE id = ?')
    .run(JSON.stringify(photos), nowIso(), id);
  return getListingById(id);
}

export function deleteListing(id) {
  const result = db.prepare('DELETE FROM listings WHERE id = ?').run(id);
  return result.changes > 0;
}

export function insertImportedListing(data) {
  const id = `imp-${Date.now()}`;
  const ts = nowIso();
  db.prepare(`
    INSERT INTO listings (
      id, type, status, own, source, address, city, county, zip,
      priceValue, priceLabel, specSummary, description, photos, rows, stripe,
      createdAt, updatedAt, beds, baths, sqft, hoa
    ) VALUES (
      @id, @type, 'active', 0, @source, @address, @city, @county, @zip,
      @priceValue, @priceLabel, @specSummary, @description, '[]', @rows, @stripe,
      @createdAt, @updatedAt, @beds, @baths, @sqft, @hoa
    )
  `).run({
    id,
    type: data.type,
    source: data.source,
    address: data.address,
    city: data.city,
    county: data.county,
    zip: CITY_ZIPS[data.city] || null,
    priceValue: data.priceValue,
    priceLabel: data.priceLabel,
    specSummary: data.specSummary,
    description: data.description,
    rows: JSON.stringify(data.rows || []),
    stripe: Math.floor(Math.random() * 4),
    createdAt: ts,
    updatedAt: ts,
    beds: data.beds ?? null,
    baths: data.baths ?? null,
    sqft: data.sqft ?? null,
    hoa: data.hoa ?? null,
  });
  return getListingById(id);
}
