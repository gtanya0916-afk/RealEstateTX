// GreatSchools lookup. Real path: with GREATSCHOOLS_API_KEY set, this module
// would call the GreatSchools API for the given city and map its response into
// our { name, level, rating } shape. That mapping is intentionally isolated in
// fetchFromGreatSchoolsApi() below so a real key can be dropped in later without
// touching any caller.
import { SCHOOLS } from '../db/seedData.js';

// eslint-disable-next-line no-unused-vars
async function fetchFromGreatSchoolsApi(city) {
  // Real implementation would call GreatSchools' API here, e.g.:
  //   const res = await fetch(`https://api.greatschools.org/...&city=${city}&key=${apiKey}`);
  //   const data = await res.json();
  //   return data.schools.map(s => ({ name: s.name, level: s.level, rating: s.rating }));
  throw new Error('GreatSchools API integration not implemented — add it here once a key is confirmed.');
}

export async function getSchoolsForCity(city) {
  if (SCHOOLS[city]) return SCHOOLS[city];

  if (process.env.GREATSCHOOLS_API_KEY) {
    try {
      return await fetchFromGreatSchoolsApi(city);
    } catch (err) {
      console.error('[greatschools] API call failed, falling back to placeholder:', err.message);
    }
  }

  return [{ name: 'School data not yet available for this area', level: '—', rating: '—' }];
}
