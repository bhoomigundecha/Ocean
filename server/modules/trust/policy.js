'use strict';

/**
 * @module policy
 * @description Company Trust Policy service with in-memory storage.
 *
 *              All public methods are async for drop-in database replacement.
 *              Seeded with a default policy for "company001".
 *
 *              The Trust Engine never contains hardcoded weights — all weights
 *              are owned by the policy store and can be changed at runtime via
 *              the Admin API.
 */

const { DEFAULT_TRUST_POLICY, RULE_KEYS } = require('./constants');

// ─── Deep Clone Helper ────────────────────────────────────────────────────────

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// ─── In-Memory Storage ────────────────────────────────────────────────────────

/**
 * Map<companyId, TrustPolicy>
 *
 * @typedef  {Object} RuleConfig
 * @property {boolean} enabled
 * @property {number}  weight  - Any numeric value (positive = bonus, negative = penalty)
 *
 * @typedef  {Object<string, RuleConfig>} TrustPolicy
 */

/** @type {Map<string, TrustPolicy>} */
const store = new Map();

// Seed default company
store.set('company001', clone(DEFAULT_TRUST_POLICY));

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validates that a rule key is recognized by the engine.
 *
 * @param  {string} rule
 * @throws {Error}
 */
function assertValidRule(rule) {
  if (!RULE_KEYS.includes(rule)) {
    throw new Error(`Unknown rule key: "${rule}". Valid keys: ${RULE_KEYS.join(', ')}`);
  }
}

/**
 * Ensures the policy object contains all required rule keys with valid shapes.
 * Unknown keys are silently ignored.
 *
 * @param  {Object} policy
 * @returns {TrustPolicy} Normalized policy
 * @throws  {Error}
 */
function normalizePolicy(policy) {
  if (!policy || typeof policy !== 'object') {
    throw new Error('Trust policy must be a plain object');
  }

  const normalized = clone(DEFAULT_TRUST_POLICY);

  for (const key of RULE_KEYS) {
    const rule = policy[key];
    if (!rule || typeof rule !== 'object') continue;

    if (typeof rule.enabled === 'boolean') {
      normalized[key].enabled = rule.enabled;
    }

    if (typeof rule.weight === 'number' && Number.isFinite(rule.weight)) {
      normalized[key].weight = rule.weight;
    }
  }

  return normalized;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Retrieves the trust policy for a company.
 * Creates the default policy if the company is not yet known.
 *
 * @param  {string} companyId
 * @returns {Promise<TrustPolicy>}
 */
async function getCompanyTrustPolicy(companyId) {
  if (!store.has(companyId)) {
    store.set(companyId, clone(DEFAULT_TRUST_POLICY));
  }
  return clone(store.get(companyId));
}

/**
 * Replaces the trust policy for a company.
 * Merges with defaults so partial updates don't lose rule keys.
 *
 * @param  {string}      companyId
 * @param  {TrustPolicy} newPolicy
 * @returns {Promise<TrustPolicy>} The stored policy
 */
async function updateTrustPolicy(companyId, newPolicy) {
  const normalized = normalizePolicy(newPolicy);
  store.set(companyId, normalized);
  return clone(normalized);
}

/**
 * Enables a specific rule for a company.
 *
 * @param  {string} companyId
 * @param  {string} rule
 * @returns {Promise<TrustPolicy>}
 */
async function enableRule(companyId, rule) {
  assertValidRule(rule);
  const policy = await getCompanyTrustPolicy(companyId);
  policy[rule].enabled = true;
  store.set(companyId, policy);
  return clone(policy);
}

/**
 * Disables a specific rule for a company.
 *
 * @param  {string} companyId
 * @param  {string} rule
 * @returns {Promise<TrustPolicy>}
 */
async function disableRule(companyId, rule) {
  assertValidRule(rule);
  const policy = await getCompanyTrustPolicy(companyId);
  policy[rule].enabled = false;
  store.set(companyId, policy);
  return clone(policy);
}

/**
 * Changes the weight of a specific rule for a company.
 * Accepts any finite number — positive or negative.
 *
 * @param  {string} companyId
 * @param  {string} rule
 * @param  {number} weight
 * @returns {Promise<TrustPolicy>}
 * @throws  {Error} If weight is not a finite number
 */
async function changeWeight(companyId, rule, weight) {
  assertValidRule(rule);

  if (typeof weight !== 'number' || !Number.isFinite(weight)) {
    throw new Error(`Weight must be a finite number, got: ${weight}`);
  }

  const policy = await getCompanyTrustPolicy(companyId);
  policy[rule].weight = weight;
  store.set(companyId, policy);
  return clone(policy);
}

/**
 * Resets a company's trust policy to system defaults.
 *
 * @param  {string} companyId
 * @returns {Promise<TrustPolicy>}
 */
async function resetPolicy(companyId) {
  const defaultPolicy = clone(DEFAULT_TRUST_POLICY);
  store.set(companyId, defaultPolicy);
  return clone(defaultPolicy);
}

/**
 * Lists all company IDs that have a stored policy.
 *
 * @returns {Promise<string[]>}
 */
async function listCompanies() {
  return [...store.keys()];
}

module.exports = {
  getCompanyTrustPolicy,
  updateTrustPolicy,
  enableRule,
  disableRule,
  changeWeight,
  resetPolicy,
  listCompanies,
};
