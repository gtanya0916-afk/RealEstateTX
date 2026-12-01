import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  LISTINGS, SOCIAL_THREADS_SEED, CITY_ZIPS,
} from './seedData.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'app.db');
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function nowIso() {
  return new Date().toISOString();
}

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      own INTEGER NOT NULL DEFAULT 0,
      source TEXT,
      address TEXT NOT NULL,
      city TEXT,
      county TEXT,
      zip TEXT,
      priceValue INTEGER,
      priceLabel TEXT,
      specSummary TEXT,
      description TEXT,
      photos TEXT NOT NULL DEFAULT '[]',
      rows TEXT NOT NULL DEFAULT '[]',
      stripe INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      -- residential
      beds REAL,
      baths REAL,
      sqft INTEGER,
      hoa INTEGER,
      homeType TEXT,
      listingType TEXT,
      amenities TEXT DEFAULT '[]',
      lotAcres REAL,
      daysOnMarket INTEGER,
      hasOpenHouse INTEGER DEFAULT 0,
      has3dTour INTEGER DEFAULT 0,
      -- commercial
      commercialType TEXT,
      leaseOrSale TEXT,
      capRate TEXT,
      zoningC TEXT,
      -- land
      acreage REAL,
      zoning TEXT,
      utilities TEXT,
      roadFrontage TEXT,
      agExempt INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      listingId TEXT,
      listingAddress TEXT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS valuation_requests (
      id TEXT PRIMARY KEY,
      address TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      timeframe TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consultation_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT,
      email TEXT NOT NULL,
      date TEXT,
      time TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_templates (
      id TEXT PRIMARY KEY,
      fileName TEXT NOT NULL,
      filePath TEXT NOT NULL,
      uploadedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mls_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      platform TEXT,
      apiUrl TEXT,
      apiKey TEXT,
      officeId TEXT,
      configuredAt TEXT
    );

    CREATE TABLE IF NOT EXISTS social_accounts (
      platform TEXT PRIMARY KEY,
      url TEXT DEFAULT '',
      connected INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS social_threads (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      name TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS social_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      threadId TEXT NOT NULL,
      role TEXT NOT NULL,
      text TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (threadId) REFERENCES social_threads(id)
    );
  `);
}

function seedListings() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM listings').get().c;
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO listings (
      id, type, status, own, source, address, city, county, zip,
      priceValue, priceLabel, specSummary, description, photos, rows, stripe,
      createdAt, updatedAt,
      beds, baths, sqft, hoa, homeType, listingType, amenities, lotAcres, daysOnMarket, hasOpenHouse, has3dTour,
      commercialType, leaseOrSale, capRate, zoningC,
      acreage, zoning, utilities, roadFrontage, agExempt
    ) VALUES (
      @id, @type, @status, @own, @source, @address, @city, @county, @zip,
      @priceValue, @priceLabel, @specSummary, @description, @photos, @rows, @stripe,
      @createdAt, @updatedAt,
      @beds, @baths, @sqft, @hoa, @homeType, @listingType, @amenities, @lotAcres, @daysOnMarket, @hasOpenHouse, @has3dTour,
      @commercialType, @leaseOrSale, @capRate, @zoningC,
      @acreage, @zoning, @utilities, @roadFrontage, @agExempt
    )
  `);

  const ts = nowIso();
  const tx = db.transaction((listings) => {
    for (const l of listings) {
      insert.run({
        id: l.id,
        type: l.type,
        status: 'active',
        own: l.own ? 1 : 0,
        source: l.source ?? null,
        address: l.address,
        city: l.city ?? null,
        county: l.county ?? null,
        zip: CITY_ZIPS[l.city] ?? null,
        priceValue: l.priceValue ?? null,
        priceLabel: l.priceLabel ?? null,
        specSummary: l.specSummary ?? null,
        description: l.description ?? '',
        photos: JSON.stringify([]),
        rows: JSON.stringify(l.rows ?? []),
        stripe: l.stripe ?? 0,
        createdAt: ts,
        updatedAt: ts,
        beds: l.beds ?? null,
        baths: l.baths ?? null,
        sqft: l.sqft ?? null,
        hoa: l.hoa ?? null,
        homeType: l.homeType ?? null,
        listingType: l.listingType ?? null,
        amenities: JSON.stringify(l.amenities ?? []),
        lotAcres: l.lotAcres ?? null,
        daysOnMarket: l.daysOnMarket ?? null,
        hasOpenHouse: l.hasOpenHouse ? 1 : 0,
        has3dTour: l.has3dTour ? 1 : 0,
        commercialType: l.commercialType ?? null,
        leaseOrSale: l.leaseOrSale ?? null,
        capRate: l.capRate ?? null,
        zoningC: l.zoningC ?? null,
        acreage: l.acreage ?? null,
        zoning: l.zoning ?? null,
        utilities: l.utilities ?? null,
        roadFrontage: l.roadFrontage ?? null,
        agExempt: l.agExempt ? 1 : 0,
      });
    }
  });
  tx(LISTINGS);
}

function seedAgent() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM agents').get().c;
  if (count > 0) return;
  const password = process.env.AGENT_PASSWORD || 'trinity2026';
  const passwordHash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO agents (id, username, passwordHash, createdAt) VALUES (?, ?, ?, ?)')
    .run('agent-1', 'agent', passwordHash, nowIso());
}

function seedSocialAccounts() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM social_accounts').get().c;
  if (count > 0) return;
  const insert = db.prepare('INSERT INTO social_accounts (platform, url, connected) VALUES (?, ?, ?)');
  insert.run('facebook', '', 0);
  insert.run('instagram', '', 0);
  insert.run('x', '', 0);
}

function seedSocialThreads() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM social_threads').get().c;
  if (count > 0) return;
  const insertThread = db.prepare('INSERT INTO social_threads (id, platform, name, createdAt) VALUES (?, ?, ?, ?)');
  const insertMessage = db.prepare('INSERT INTO social_messages (threadId, role, text, createdAt) VALUES (?, ?, ?, ?)');
  const ts = nowIso();
  const tx = db.transaction((threads) => {
    for (const t of threads) {
      insertThread.run(t.id, t.platform, t.name, ts);
      for (const m of t.messages) {
        insertMessage.run(t.id, m.role, m.text, ts);
      }
    }
  });
  tx(SOCIAL_THREADS_SEED);
}

export function initDb() {
  migrate();
  seedListings();
  seedAgent();
  seedSocialAccounts();
  seedSocialThreads();
}

export function nowIsoString() {
  return nowIso();
}
