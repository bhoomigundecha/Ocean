'use strict';

/**
 * @module models/TrustResult
 * @description Data shape for the final output of the Trust Engine.
 *              Provides a factory function to enforce a consistent contract.
 */

/**
 * @typedef  {Object} BreakdownEntry
 * @property {boolean} enabled - Whether the rule was enabled
 * @property {number}  weight  - Configured weight for this rule
 * @property {number}  result  - Actual score contribution
 * @property {string}  status  - Rule evaluation status
 * @property {string}  reason  - Human-readable reason
 */

/**
 * @typedef  {Object} TrustResult
 * @property {number}                          trustScore     - Normalized 0–100 score
 * @property {string}                          level          - Trust level label
 * @property {string[]}                        reasons        - Reasons for the evaluation
 * @property {Object<string, BreakdownEntry>}  breakdown      - Per-rule breakdown
 * @property {string[]}                        evaluatedRules - Rules that ran
 * @property {string[]}                        skippedRules   - Rules that were skipped
 * @property {string}                          companyId      - Company the policy belongs to
 * @property {string}                          userId         - User who was evaluated
 * @property {string}                          evaluatedAt    - ISO timestamp
 */

/**
 * Constructs a TrustResult object.
 *
 * @param  {Object} params
 * @param  {number}                         params.trustScore
 * @param  {string}                         params.level
 * @param  {string[]}                       params.reasons
 * @param  {Object<string, BreakdownEntry>} params.breakdown
 * @param  {string[]}                       params.evaluatedRules
 * @param  {string[]}                       params.skippedRules
 * @param  {string}                         params.companyId
 * @param  {string}                         params.userId
 * @returns {TrustResult}
 */
function create({
  trustScore,
  level,
  reasons,
  breakdown,
  evaluatedRules,
  skippedRules,
  companyId,
  userId,
}) {
  return {
    trustScore,
    level,
    reasons,
    breakdown,
    evaluatedRules,
    skippedRules,
    companyId,
    userId,
    evaluatedAt: new Date().toISOString(),
  };
}

module.exports = { create };
