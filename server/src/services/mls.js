// MLS integration. Two isolated, clearly-marked plug-in points:
//   - runSync(): what "Sync Now" in the admin dashboard calls.
//   - mapImportUrl(url): what POST /api/listings/import calls.
// Both are demo/stub today — real MLS Grid (or another provider) credentials
// would replace the body of each function without changing any caller.

import { getMlsConfig } from '../db/mlsConfigStore.js';

export async function runSync() {
  const config = getMlsConfig();
  if (!config || !config.apiKey) {
    return {
      ok: false,
      message: 'Sync requires a connected backend to call the MLS API — once credentials are verified server-side, this button will pull active/pending/sold listings automatically.',
    };
  }

  // -----------------------------------------------------------------------
  // REAL MLS SYNC GOES HERE. With config.platform / config.apiUrl / config.apiKey
  // / config.officeId available, this would:
  //   1. Call the MLS Grid (or chosen platform) listings endpoint.
  //   2. Map each record into our listings table shape (see mapImportUrl below
  //      for the per-field mapping pattern).
  //   3. Upsert by MLS id, updating status (active/pending/sold) and photos.
  // -----------------------------------------------------------------------
  return {
    ok: false,
    message: 'MLS credentials are present, but the live sync call is not implemented in this demo build yet.',
  };
}

/**
 * mapImportUrl(url) — isolated mapping point for "Import a Listing".
 * Real implementation would fetch the URL (or hit MLS Grid/Zillow's API with an
 * identifier parsed from it), then map the external listing into our shape:
 *   { type, own:false, source, address, city, county, priceValue, priceLabel,
 *     specSummary, beds, baths, sqft, hoa, rows, description, photos }
 * Today it always returns the same demo placeholder listing regardless of `url`,
 * clearly labeled as such, per the product spec.
 */
export async function mapImportUrl(url) {
  return {
    type: 'residential',
    own: false,
    source: 'Zillow import',
    address: 'Sample Import — Anderson Mill Road',
    city: 'Round Rock',
    county: 'Williamson',
    priceValue: 459000,
    priceLabel: '$459,000',
    specSummary: '3 bd · 2 ba · 1,950 sqft',
    beds: 3,
    baths: 2,
    sqft: 1950,
    hoa: 0,
    rows: [{ l: 'Beds', v: '3' }, { l: 'Baths', v: '2' }, { l: 'Sq Ft', v: '1,950' }, { l: 'HOA', v: 'None' }],
    description: 'Demo placeholder — in production, importing a real Zillow URL maps its actual photos and specs into this template automatically. Not one of my listings; shown as a buyer-representation example.',
    _sourceUrl: url,
  };
}
