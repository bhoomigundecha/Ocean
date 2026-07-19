'use strict';

/**
 * @module context
 * @description Validates and normalizes the raw login context supplied by the
 *              caller before it enters the rule-evaluation pipeline.
 *
 *              All fields are optional at the API boundary — missing values are
 *              normalized to safe defaults so rules can always access them
 *              without null-checks.
 */

/**
 * @typedef  {Object} LoginContext
 * @property {string} userId         - User identifier
 * @property {string} fingerprint    - Device fingerprint hash
 * @property {string} browser        - Browser name (e.g. "Chrome")
 * @property {string} operatingSystem- OS name (e.g. "Windows")
 * @property {string} ipAddress      - IPv4 or IPv6 address
 * @property {string} city           - City derived from IP
 * @property {string} country        - Country code (ISO 3166-1 alpha-2)
 * @property {number} loginHour      - Hour of login (0–23, UTC)
 * @property {boolean} vpn           - Whether a VPN/proxy was detected
 * @property {number} failedAttempts - Recent failed login attempts
 * @property {number|null} lat       - Latitude (optional, for travel checks)
 * @property {number|null} lon       - Longitude (optional, for travel checks)
 * @property {string} loginTimestamp - ISO 8601 login time (defaults to now)
 */

/**
 * Builds a fully normalized LoginContext from a raw caller-supplied object.
 * Unknown extra fields are preserved for forward-compatibility.
 *
 * @param  {Object} raw - Raw context from the API request body
 * @returns {LoginContext}
 * @throws  {Error} If the input is not a plain object
 */
function normalize(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Login context must be a plain object');
  }

  return {
    // --- identity & device ---
    userId:          String(raw.userId          ?? ''),
    fingerprint:     String(raw.fingerprint     ?? ''),
    browser:         String(raw.browser         ?? '').toLowerCase().trim(),
    operatingSystem: String(raw.operatingSystem ?? '').toLowerCase().trim(),

    // --- network ---
    ipAddress: String(raw.ipAddress ?? ''),
    vpn:       Boolean(raw.vpn),

    // --- geo ---
    city:    String(raw.city    ?? '').toLowerCase().trim(),
    country: String(raw.country ?? '').toLowerCase().trim(),
    lat:     typeof raw.lat === 'number' ? raw.lat : null,
    lon:     typeof raw.lon === 'number' ? raw.lon : null,

    // --- temporal ---
    loginHour:
      typeof raw.loginHour === 'number' && Number.isFinite(raw.loginHour)
        ? Math.floor(raw.loginHour)
        : new Date().getUTCHours(),

    loginTimestamp:
      raw.loginTimestamp && !Number.isNaN(Date.parse(raw.loginTimestamp))
        ? raw.loginTimestamp
        : new Date().toISOString(),

    // --- risk signals ---
    failedAttempts:
      typeof raw.failedAttempts === 'number' && Number.isFinite(raw.failedAttempts)
        ? Math.max(0, Math.floor(raw.failedAttempts))
        : 0,

    // preserve any extra caller-supplied fields (forward-compatibility)
    ...Object.fromEntries(
      Object.entries(raw).filter(
        ([key]) =>
          ![
            'userId', 'fingerprint', 'browser', 'operatingSystem',
            'ipAddress', 'vpn', 'city', 'country', 'lat', 'lon',
            'loginHour', 'loginTimestamp', 'failedAttempts',
          ].includes(key),
      ),
    ),
  };
}

module.exports = { normalize };
