'use strict';

/**
 * @module rules
 * @description All twelve Trust Engine rules, each implemented as an
 *              independent function with the same signature:
 *
 *                evaluate(context, history, rulePolicy) → RuleResult | null
 *
 *              Rules return null only when disabled (handled by the evaluator).
 *              Every rule is self-contained — no rule imports another rule.
 *
 *              Negative-weight rules (vpnDetection, impossibleTravel,
 *              failedAttempts) follow the convention:
 *                - NOT_TRIGGERED → score 0   (condition absent, no penalty)
 *                - FAIL          → score < 0  (condition present, penalty)
 *
 *              Positive-weight rules follow the convention:
 *                - PASS          → score > 0  (condition met, bonus)
 *                - FAIL          → score 0    (condition not met)
 */


const { pass, fail, notTriggered } = require('./models/RuleResult');
const { isBusinessHour, haversineDistance, minutesBetween, normalizeString } = require('./utils');
const config = require('./config');

// ─── 1. Device Fingerprint ────────────────────────────────────────────────────

/**
 * Checks whether the current device fingerprint matches a known device.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {import('./history')}              history  - Pre-loaded history object
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function deviceFingerprint(context, history, rulePolicy) {
  if (!context.fingerprint) {
    return fail(0, 'No device fingerprint provided — cannot verify device');
  }

  const isKnown = (history.knownDevices || []).includes(
    normalizeString(context.fingerprint),
  );

  return isKnown
    ? pass(rulePolicy.weight, 'Device fingerprint matches a known device')
    : fail(0, 'Unrecognized device fingerprint');
}

// ─── 2. Browser ───────────────────────────────────────────────────────────────

/**
 * Checks whether the browser name is consistent with previous logins.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function browser(context, history, rulePolicy) {
  if (!context.browser) {
    return fail(0, 'No browser information provided');
  }

  // Any previous login is evidence of consistency; unknown users pass by default
  if (!history.knownBrowsers || history.knownBrowsers.length === 0) {
    return pass(rulePolicy.weight, 'First-time browser — no history to compare against');
  }

  const isKnown = history.knownBrowsers.includes(normalizeString(context.browser));

  return isKnown
    ? pass(rulePolicy.weight, `Browser "${context.browser}" matches login history`)
    : fail(0, `Unrecognized browser: "${context.browser}"`);
}

// ─── 3. Operating System ─────────────────────────────────────────────────────

/**
 * Checks OS consistency against previous logins.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function operatingSystem(context, history, rulePolicy) {
  if (!context.operatingSystem) {
    return fail(0, 'No operating system information provided');
  }

  const knownOses = new Set(
    (history.previousLogins || [])
      .map((l) => normalizeString(l.operatingSystem))
      .filter(Boolean),
  );

  if (knownOses.size === 0) {
    return pass(rulePolicy.weight, 'First-time OS — no history to compare against');
  }

  const isKnown = knownOses.has(normalizeString(context.operatingSystem));

  return isKnown
    ? pass(rulePolicy.weight, `OS "${context.operatingSystem}" is consistent with history`)
    : fail(0, `Unrecognized OS: "${context.operatingSystem}"`);
}

// ─── 4. IP Address ────────────────────────────────────────────────────────────

/**
 * Checks whether the IP address has been seen before.
 * Low-weight signal — IP addresses change legitimately.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function ipAddress(context, history, rulePolicy) {
  if (!context.ipAddress) {
    return fail(0, 'No IP address provided');
  }

  const knownIps = new Set(
    (history.previousLogins || []).map((l) => l.ipAddress).filter(Boolean),
  );

  if (knownIps.size === 0) {
    return pass(rulePolicy.weight, 'No IP history — first login, IP accepted');
  }

  const isKnown = knownIps.has(context.ipAddress);

  return isKnown
    ? pass(rulePolicy.weight, `IP address ${context.ipAddress} seen in login history`)
    : fail(0, `New IP address: ${context.ipAddress}`);
}

// ─── 5. Geographic Location ───────────────────────────────────────────────────

/**
 * Checks whether the current city+country matches a known location.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function location(context, history, rulePolicy) {
  const city    = normalizeString(context.city);
  const country = normalizeString(context.country);

  if (!city && !country) {
    return fail(0, 'No geographic location provided');
  }

  const knownLocations = history.knownLocations || [];

  if (knownLocations.length === 0) {
    return pass(rulePolicy.weight, 'No location history — first login, location accepted');
  }

  const isKnown = knownLocations.some(
    (loc) =>
      normalizeString(loc.city) === city && normalizeString(loc.country) === country,
  );

  return isKnown
    ? pass(rulePolicy.weight, `Location "${context.city}, ${context.country}" is known`)
    : fail(0, `Unrecognized location: "${context.city}, ${context.country}"`);
}

// ─── 6. VPN / Proxy Detection ─────────────────────────────────────────────────

/**
 * Applies a penalty when a VPN or proxy is detected.
 * This is a negative rule — it contributes a penalty (negative score) when triggered.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy   - weight should be ≤ 0
 * @returns {import('./models/RuleResult').RuleResult}
 */
function vpnDetection(context, history, rulePolicy) {
  if (context.vpn === true) {
    return fail(rulePolicy.weight, 'VPN or proxy connection detected');
  }
  return notTriggered('No VPN or proxy detected');
}

// ─── 7. Login Time ────────────────────────────────────────────────────────────

/**
 * Awards a bonus for logins during business hours.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function loginTime(context, history, rulePolicy) {
  const hour = context.loginHour;

  const withinBusiness = isBusinessHour(
    hour,
    config.businessHoursStart,
    config.businessHoursEnd,
  );

  return withinBusiness
    ? pass(rulePolicy.weight, `Login at hour ${hour} is within business hours`)
    : fail(0, `Login at hour ${hour} is outside business hours (${config.businessHoursStart}–${config.businessHoursEnd})`);
}

// ─── 8. Known Device ─────────────────────────────────────────────────────────

/**
 * Checks the device fingerprint against the saved known-device registry.
 * Higher-weight companion to the raw `deviceFingerprint` rule.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function knownDevice(context, history, rulePolicy) {
  if (!context.fingerprint) {
    return fail(0, 'No fingerprint — cannot check known device registry');
  }

  const knownDevices = history.knownDevices || [];

  if (knownDevices.length === 0) {
    return fail(0, 'No known devices registered for this user');
  }

  const isKnown = knownDevices.includes(normalizeString(context.fingerprint));

  return isKnown
    ? pass(rulePolicy.weight, 'Device is in the trusted device registry')
    : fail(0, 'Device not in trusted device registry');
}

// ─── 9. Known Browser ────────────────────────────────────────────────────────

/**
 * Checks the browser against the saved known-browser list.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function knownBrowser(context, history, rulePolicy) {
  if (!context.browser) {
    return fail(0, 'No browser — cannot check known browser list');
  }

  const knownBrowsers = history.knownBrowsers || [];

  if (knownBrowsers.length === 0) {
    return fail(0, 'No known browsers registered for this user');
  }

  const isKnown = knownBrowsers.includes(normalizeString(context.browser));

  return isKnown
    ? pass(rulePolicy.weight, `Browser "${context.browser}" is in the trusted browser list`)
    : fail(0, `Browser "${context.browser}" is not in the trusted browser list`);
}

// ─── 10. Known Location ───────────────────────────────────────────────────────

/**
 * Checks the city+country pair against the saved known-location list.
 * Companion to the generic `location` rule with a higher weight.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy
 * @returns {import('./models/RuleResult').RuleResult}
 */
function knownLocation(context, history, rulePolicy) {
  const city    = normalizeString(context.city);
  const country = normalizeString(context.country);

  if (!city && !country) {
    return fail(0, 'No location — cannot check known location registry');
  }

  const knownLocations = history.knownLocations || [];

  if (knownLocations.length === 0) {
    return fail(0, 'No known locations registered for this user');
  }

  const isKnown = knownLocations.some(
    (loc) =>
      normalizeString(loc.city) === city && normalizeString(loc.country) === country,
  );

  return isKnown
    ? pass(rulePolicy.weight, `Location "${context.city}, ${context.country}" is in the trusted location registry`)
    : fail(0, `Location "${context.city}, ${context.country}" is not in the trusted location registry`);
}

// ─── 11. Impossible Travel ────────────────────────────────────────────────────

/**
 * Detects physically impossible travel between the current location and
 * the most recent login location.
 *
 * Applies a penalty when:
 *   - Both coordinates are available
 *   - Time elapsed < minimum threshold
 *   - Distance / time > max speed threshold
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy   - weight should be ≤ 0
 * @returns {import('./models/RuleResult').RuleResult}
 */
function impossibleTravel(context, history, rulePolicy) {
  const previousLogins = history.previousLogins || [];

  if (previousLogins.length === 0) {
    return notTriggered('No previous logins — impossible travel check skipped');
  }

  // Find the most recent login with coordinates
  const lastWithCoords = previousLogins.find(
    (l) => typeof l.lat === 'number' && typeof l.lon === 'number',
  );

  if (!lastWithCoords) {
    return notTriggered('No previous login has coordinate data — travel check skipped');
  }

  if (typeof context.lat !== 'number' || typeof context.lon !== 'number') {
    return notTriggered('Current login has no coordinates — travel check skipped');
  }

  const distKm = haversineDistance(
    { lat: lastWithCoords.lat, lon: lastWithCoords.lon },
    { lat: context.lat,        lon: context.lon },
  );

  const elapsedMinutes = minutesBetween(lastWithCoords.timestamp, context.loginTimestamp);

  if (!Number.isFinite(elapsedMinutes) || elapsedMinutes <= 0) {
    return notTriggered('Could not compute time elapsed between logins');
  }

  // Skip check if enough time has passed for any travel
  if (elapsedMinutes >= config.impossibleTravelMinMinutes) {
    const speedKmh = (distKm / elapsedMinutes) * 60;

    if (speedKmh > config.impossibleTravelMaxKmh) {
      return fail(
        rulePolicy.weight,
        `Impossible travel detected — ${Math.round(distKm)} km in ${Math.round(elapsedMinutes)} min (${Math.round(speedKmh)} km/h)`,
      );
    }
  } else if (distKm > 50) {
    // Very short window but large distance
    return fail(
      rulePolicy.weight,
      `Impossible travel detected — ${Math.round(distKm)} km in only ${Math.round(elapsedMinutes)} min`,
    );
  }

  return notTriggered(
    `Travel check passed — ${Math.round(distKm)} km in ${Math.round(elapsedMinutes)} min`,
  );
}

// ─── 12. Failed Login Attempts ────────────────────────────────────────────────

/**
 * Applies a penalty when recent failed login attempts exceed the threshold.
 * This is a negative rule — it penalizes brute-force activity.
 *
 * @param   {import('./context').LoginContext} context
 * @param   {Object}                          history
 * @param   {{ weight: number }}               rulePolicy   - weight should be ≤ 0
 * @returns {import('./models/RuleResult').RuleResult}
 */
function failedAttempts(context, history, rulePolicy) {
  const attempts = context.failedAttempts || 0;

  if (attempts > config.failedAttemptsThreshold) {
    return fail(
      rulePolicy.weight,
      `${attempts} recent failed login attempts (threshold: ${config.failedAttemptsThreshold})`,
    );
  }

  return notTriggered(
    `Failed attempts (${attempts}) within acceptable threshold (${config.failedAttemptsThreshold})`,
  );
}

// ─── Rule Registry ────────────────────────────────────────────────────────────

/**
 * Maps each rule key to its evaluation function.
 * The evaluator uses this map — it never imports individual rules.
 *
 * @type {Object<string, Function>}
 */
const RULE_REGISTRY = {
  deviceFingerprint,
  browser,
  operatingSystem,
  ipAddress,
  location,
  vpnDetection,
  loginTime,
  knownDevice,
  knownBrowser,
  knownLocation,
  impossibleTravel,
  failedAttempts,
};

module.exports = { RULE_REGISTRY };
