'use strict';

/**
 * @module calculator
 * @description Converts raw rule results into a normalized Trust Score and Trust Level.
 *
 *              Score normalization algorithm:
 *
 *                rawScore     = Σ result.score  (for all evaluated rules)
 *                maxPossible  = Σ rulePolicy.weight  (for enabled rules with weight > 0)
 *                normalized   = clamp((rawScore / maxPossible) * 100, 0, 100)
 *
 *              This means:
 *                - Administrators can assign any weight — the final score is always 0–100
 *                - Disabling rules automatically adjusts the denominator
 *                - Negative rules (VPN, travel, failed attempts) reduce rawScore
 *                  but never reduce maxPossible (they have weight ≤ 0)
 */

const { TRUST_LEVELS, SCORE_MIN, SCORE_MAX, STATUS_SKIPPED } = require('./constants');
const { clamp, round2 } = require('./utils');

/**
 * @typedef  {Object} CalculatorResult
 * @property {number}                          trustScore     - Normalized 0–100
 * @property {string}                          level          - Trust level label
 * @property {string[]}                        reasons        - Non-empty reasons from rules
 * @property {Object<string, BreakdownEntry>}  breakdown      - Per-rule breakdown
 */

/**
 * @typedef  {Object} BreakdownEntry
 * @property {boolean} enabled
 * @property {number}  weight
 * @property {number}  result  - Actual score contribution
 * @property {string}  status
 * @property {string}  reason
 */

/**
 * Determines the trust level label for a given normalized score.
 *
 * @param  {number} score - Normalized 0–100
 * @returns {string} Trust level label
 */
function getTrustLevel(score) {
  for (const { level, min, max } of TRUST_LEVELS) {
    if (score >= min && score <= max) return level;
  }
  return 'Critical'; // Fallback for edge cases
}

/**
 * Calculates the maximum achievable score based on enabled positive-weight rules.
 *
 * @param  {import('./policy').TrustPolicy}                              policy
 * @param  {Object<string, import('./models/RuleResult').RuleResult>}    results
 * @returns {number}
 */
function computeMaxPossible(policy, results) {
  let max = 0;

  for (const [ruleKey, result] of Object.entries(results)) {
    if (result.status === STATUS_SKIPPED) continue;
    const ruleConfig = policy[ruleKey];
    if (ruleConfig && ruleConfig.weight > 0) {
      max += ruleConfig.weight;
    }
  }

  return max;
}

/**
 * Calculates the raw score sum from evaluated rule results.
 *
 * @param  {Object<string, import('./models/RuleResult').RuleResult>} results
 * @returns {number}
 */
function computeRawScore(results) {
  return Object.values(results).reduce((sum, result) => sum + (result.score || 0), 0);
}

/**
 * Builds the detailed breakdown object for the API response.
 *
 * @param  {Object<string, import('./models/RuleResult').RuleResult>} results
 * @param  {import('./policy').TrustPolicy}                           policy
 * @returns {Object<string, BreakdownEntry>}
 */
function buildBreakdown(results, policy) {
  const breakdown = {};

  for (const [ruleKey, result] of Object.entries(results)) {
    const ruleConfig = policy[ruleKey] || {};
    breakdown[ruleKey] = {
      enabled: ruleConfig.enabled ?? false,
      weight:  ruleConfig.weight  ?? 0,
      result:  result.score       ?? 0,
      status:  result.status,
      reason:  result.reason,
    };
  }

  return breakdown;
}

/**
 * Main calculator function.
 * Takes evaluator results and the policy and produces the final scored output.
 *
 * @param  {import('./evaluator').EvaluatorResult} evaluatorResult
 * @param  {import('./policy').TrustPolicy}        policy
 * @returns {CalculatorResult}
 */
function calculate(evaluatorResult, policy) {
  const { results, evaluatedRules, skippedRules } = evaluatorResult;

  const rawScore    = computeRawScore(results);
  const maxPossible = computeMaxPossible(policy, results);

  // Guard: if no positive rules are enabled, score is 0
  const normalized =
    maxPossible > 0
      ? clamp(round2((rawScore / maxPossible) * 100), SCORE_MIN, SCORE_MAX)
      : SCORE_MIN;

  const level     = getTrustLevel(normalized);
  const breakdown = buildBreakdown(results, policy);

  // Collect human-readable reasons from rules that were evaluated (not skipped)
  const reasons = Object.values(results)
    .filter((r) => r.status !== STATUS_SKIPPED && r.reason)
    .map((r) => r.reason);

  return {
    trustScore: normalized,
    level,
    reasons,
    breakdown,
    evaluatedRules,
    skippedRules,
    _meta: {
      rawScore,
      maxPossible,
    },
  };
}

module.exports = { calculate };
