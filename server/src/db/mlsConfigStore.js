import { db } from './index.js';

export function getMlsConfig() {
  return db.prepare('SELECT * FROM mls_config WHERE id = 1').get() || null;
}
