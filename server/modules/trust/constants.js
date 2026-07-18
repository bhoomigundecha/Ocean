'use strict';

/**
 * @module constants
 * @description Single source of truth for all Trust Engine constants.
 *              No business logic — only named values.
 */

// ─── Rule Keys ────────────────────────────────────────────────────────────────

/** @type {string[]} Ordered list of all supported rule identifiers. */
const RULE_KEYS = [
  'deviceFingerprint',
  'browser',
  'operatingSystem',
  'ipAddress',
  'location',
  'vpnDetection',
  'loginTime',
  'knownDevice',
  'knownBrowser',
  'knownLocation',
  'impossibleTravel',
  'failedAttempts',
];

// ─── Rule Result Statuses ─────────────────────────────────────────────────────

/** Rule evaluated and matched (positive contribution). */
const STATUS_PASS = 'PASS';

/** Rule evaluated and matched a negative condition (penalty triggered). */
const STATUS_FAIL = 'FAIL';

/** Rule evaluated but the negative condition was NOT triggered. */
const STATUS_NOT_TRIGGERED = 'NOT_TRIGGERED';

/** Rule was disabled in policy and therefore skipped. */
const STATUS_SKIPPED = 'SKIPPED';

/** Rule returned an error during evaluation. */
const STATUS_ERROR = 'ERROR';

// ─── Trust Levels ─────────────────────────────────────────────────────────────

/**
 * Trust level definitions. Each level has an inclusive min and exclusive max,
 * except "Very High" where max === 100 is inclusive.
 *
 * @type {Array<{level: string, min: number, max: number}>}
 */
const TRUST_LEVELS = [
  { level: 'Very High', min: 90, max: 100 },
  { level: 'High',      min: 75, max: 90  },
  { level: 'Medium',    min: 50, max: 75  },
  { level: 'Low',       min: 25, max: 50  },
  { level: 'Critical',  min: 0,  max: 25  },
];

// ─── Default Trust Policy ─────────────────────────────────────────────────────

/**
 * Default weights applied when a company has not customized a rule.
 * Negative weights represent penalties.
 *
 * @type {Object<string, {enabled: boolean, weight: number}>}
 */
const DEFAULT_TRUST_POLICY = {
  deviceFingerprint: { enabled: true,  weight:  30 },
  browser:           { enabled: true,  weight:  15 },
  operatingSystem:   { enabled: true,  weight:  10 },
  ipAddress:         { enabled: true,  weight:   5 },
  location:          { enabled: true,  weight:  20 },
  vpnDetection:      { enabled: true,  weight: -25 },
  loginTime:         { enabled: true,  weight:  10 },
  knownDevice:       { enabled: true,  weight:  25 },
  knownBrowser:      { enabled: true,  weight:  15 },
  knownLocation:     { enabled: true,  weight:  20 },
  impossibleTravel:  { enabled: true,  weight: -40 },
  failedAttempts:    { enabled: true,  weight: -30 },
};

// ─── Score Bounds ─────────────────────────────────────────────────────────────

const SCORE_MIN = 0;
const SCORE_MAX = 100;

// ─── Impossible Travel ────────────────────────────────────────────────────────

/** Minimum minutes between logins for impossible-travel check. */
const IMPOSSIBLE_TRAVEL_MIN_MINUTES = 30;

/** Maximum realistic travel speed in km/h (commercial aviation). */
const IMPOSSIBLE_TRAVEL_MAX_KMH = 900;

// ─── Failed Attempts ──────────────────────────────────────────────────────────

/** Number of failed attempts above which the rule triggers. */
const FAILED_ATTEMPTS_THRESHOLD = 3;

// ─── Business Hours ───────────────────────────────────────────────────────────

/** Default business hours window (inclusive 24h clock). */
const BUSINESS_HOURS_START = 6;  // 06:00
const BUSINESS_HOURS_END   = 22; // 22:00

module.exports = {
  RULE_KEYS,
  STATUS_PASS,
  STATUS_FAIL,
  STATUS_NOT_TRIGGERED,
  STATUS_SKIPPED,
  STATUS_ERROR,
  TRUST_LEVELS,
  DEFAULT_TRUST_POLICY,
  SCORE_MIN,
  SCORE_MAX,
  IMPOSSIBLE_TRAVEL_MIN_MINUTES,
  IMPOSSIBLE_TRAVEL_MAX_KMH,
  FAILED_ATTEMPTS_THRESHOLD,
  BUSINESS_HOURS_START,
  BUSINESS_HOURS_END,
};
