'use strict';

/**
 * @module history
 * @description In-memory login-history store with a database-ready interface.
 *
 *              All public methods are async so they can be swapped for
 *              database queries (MongoDB, Postgres, Neo4j) without changing
 *              the call sites.
 *
 *              Seeded with realistic mock data for `user123` to enable
 *              immediate testing without any external dependencies.
 */

// ─── In-Memory Storage ────────────────────────────────────────────────────────

/**
 * Map<userId, LoginRecord[]>
 *
 * @typedef  {Object} LoginRecord
 * @property {string}      fingerprint
 * @property {string}      browser
 * @property {string}      operatingSystem
 * @property {string}      ipAddress
 * @property {string}      city
 * @property {string}      country
 * @property {number|null} lat
 * @property {number|null} lon
 * @property {number}      trustScore
 * @property {string}      timestamp    - ISO 8601
 */

/** @type {Map<string, LoginRecord[]>} */
const store = new Map();

// ─── Seed Mock Data ───────────────────────────────────────────────────────────

const MOCK_USER_ID = 'user123';

store.set(MOCK_USER_ID, [
  {
    fingerprint:     'fp-abc-001',
    browser:         'chrome',
    operatingSystem: 'windows',
    ipAddress:       '203.0.113.10',
    city:            'new york',
    country:         'us',
    lat:             40.7128,
    lon:             -74.0060,
    trustScore:      88,
    timestamp:       new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    fingerprint:     'fp-abc-001',
    browser:         'chrome',
    operatingSystem: 'windows',
    ipAddress:       '203.0.113.11',
    city:            'new york',
    country:         'us',
    lat:             40.7128,
    lon:             -74.0060,
    trustScore:      91,
    timestamp:       new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    fingerprint:     'fp-abc-002',
    browser:         'firefox',
    operatingSystem: 'macos',
    ipAddress:       '198.51.100.5',
    city:            'boston',
    country:         'us',
    lat:             42.3601,
    lon:             -71.0589,
    trustScore:      72,
    timestamp:       new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
]);

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Returns all unique device fingerprints seen for a user.
 *
 * @param  {string} userId
 * @returns {Promise<string[]>}
 */
async function getKnownDevices(userId) {
  const logins = store.get(userId) || [];
  const seen = new Set(logins.map((l) => l.fingerprint).filter(Boolean));
  return [...seen];
}

/**
 * Returns all unique browsers seen for a user.
 *
 * @param  {string} userId
 * @returns {Promise<string[]>}
 */
async function getKnownBrowsers(userId) {
  const logins = store.get(userId) || [];
  const seen = new Set(logins.map((l) => l.browser).filter(Boolean));
  return [...seen];
}

/**
 * Returns all unique locations (city+country combos) seen for a user.
 *
 * @param  {string} userId
 * @returns {Promise<Array<{city: string, country: string, lat: number|null, lon: number|null}>>}
 */
async function getKnownLocations(userId) {
  const logins = store.get(userId) || [];
  const seen = new Map();

  for (const login of logins) {
    const key = `${login.city}|${login.country}`;
    if (!seen.has(key)) {
      seen.set(key, {
        city:    login.city,
        country: login.country,
        lat:     login.lat,
        lon:     login.lon,
      });
    }
  }

  return [...seen.values()];
}

/**
 * Returns all login records for a user, ordered newest-first.
 *
 * @param  {string} userId
 * @returns {Promise<LoginRecord[]>}
 */
async function getPreviousLogins(userId) {
  const logins = store.get(userId) || [];
  return [...logins].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Persists a new login record for a user.
 *
 * @param  {string} userId
 * @param  {Object} context    - Normalized LoginContext
 * @param  {number} trustScore - Final trust score
 * @returns {Promise<LoginRecord>}
 */
async function saveLogin(userId, context, trustScore) {
  const record = {
    fingerprint:     context.fingerprint     || '',
    browser:         context.browser         || '',
    operatingSystem: context.operatingSystem || '',
    ipAddress:       context.ipAddress       || '',
    city:            context.city            || '',
    country:         context.country         || '',
    lat:             context.lat             ?? null,
    lon:             context.lon             ?? null,
    trustScore,
    timestamp:       context.loginTimestamp  || new Date().toISOString(),
  };

  const existing = store.get(userId) || [];
  store.set(userId, [...existing, record]);

  return record;
}

module.exports = {
  getKnownDevices,
  getKnownBrowsers,
  getKnownLocations,
  getPreviousLogins,
  saveLogin,
};
