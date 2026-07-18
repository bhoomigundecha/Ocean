'use strict';

/**
 * @module index
 * @description Public entry point for the Trust Engine.
 *
 *              Exposes a single function:
 *
 *                calculateTrust(companyId, context) → Promise<TrustResult>
 *
 *              This is the only API surface that external modules (auth,
 *              session monitoring, AI scoring, Neo4j graph, etc.) should
 *              call. Internal implementation may evolve freely behind this
 *              interface.
 *
 *              Pipeline:
 *                1. Normalize context
 *                2. Load company trust policy
 *                3. Load user login history
 *                4. Evaluate enabled rules
 *                5. Calculate raw + normalized score
 *                6. Assign trust level
 *                7. Save login record
 *                8. Return TrustResult
 */

const contextModule    = require('./context');
const policyService    = require('./policy');
const historyService   = require('./history');
const evaluator        = require('./evaluator');
const calculator       = require('./calculator');
const TrustResult      = require('./models/TrustResult');
const { normalizeString } = require('./utils');

/**
 * Assembles the history snapshot needed by the rule evaluator.
 *
 * @param  {string} userId
 * @returns {Promise<Object>}
 */
async function loadHistory(userId) {
  const [knownDevices, knownBrowsers, knownLocations, previousLogins] =
    await Promise.all([
      historyService.getKnownDevices(userId),
      historyService.getKnownBrowsers(userId),
      historyService.getKnownLocations(userId),
      historyService.getPreviousLogins(userId),
    ]);

  // Normalize stored values to lowercase for comparison
  return {
    knownDevices:    knownDevices.map(normalizeString),
    knownBrowsers:   knownBrowsers.map(normalizeString),
    knownLocations,
    previousLogins,
  };
}

/**
 * Evaluates the trustworthiness of a login attempt.
 *
 * @param  {string} companyId - Company whose trust policy to apply
 * @param  {Object} rawContext - Raw login context from the API
 * @returns {Promise<import('./models/TrustResult').TrustResult>}
 * @throws {Error} If companyId is missing or context is invalid
 */
async function calculateTrust(companyId, rawContext) {
  if (!companyId || typeof companyId !== 'string') {
    throw new Error('companyId is required and must be a string');
  }

  // Step 1 — Normalize context (validates shape, fills defaults)
  const context = contextModule.normalize(rawContext || {});

  // Step 2 — Load company trust policy
  const policy = await policyService.getCompanyTrustPolicy(companyId);

  // Step 3 — Load user login history
  const history = await loadHistory(context.userId);

  // Step 4 — Evaluate all enabled rules
  const evaluatorResult = evaluator.evaluate(context, history, policy);

  // Step 5 & 6 — Calculate normalized score and assign trust level
  const scored = calculator.calculate(evaluatorResult, policy);

  // Step 7 — Persist login record (fire-and-forget, never throws)
  historyService
    .saveLogin(context.userId, context, scored.trustScore)
    .catch((err) => console.error('[Trust Engine] Failed to save login record:', err.message));

  // Step 8 — Return structured result
  return TrustResult.create({
    trustScore:     scored.trustScore,
    level:          scored.level,
    reasons:        scored.reasons,
    breakdown:      scored.breakdown,
    evaluatedRules: scored.evaluatedRules,
    skippedRules:   scored.skippedRules,
    companyId,
    userId:         context.userId,
  });
}

module.exports = { calculateTrust };
