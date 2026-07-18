'use strict';

/**
 * @module models/RuleResult
 * @description Data shape returned by every individual rule.
 *              Provides a factory function so the rest of the engine
 *              never constructs raw objects inline.
 */

const {
  STATUS_PASS,
  STATUS_FAIL,
  STATUS_NOT_TRIGGERED,
  STATUS_SKIPPED,
  STATUS_ERROR,
} = require('../constants');

/**
 * @typedef  {Object} RuleResult
 * @property {number}  score   - Points contributed by this rule (may be negative)
 * @property {string}  reason  - Human-readable explanation
 * @property {string}  status  - One of the STATUS_* constants
 * @property {string}  [rule]  - Rule key (populated by evaluator)
 */

/**
 * Creates a PASS result (rule evaluated, positive condition met).
 *
 * @param  {number} score
 * @param  {string} reason
 * @returns {RuleResult}
 */
function pass(score, reason) {
  return { score, reason, status: STATUS_PASS };
}

/**
 * Creates a FAIL result (rule evaluated, penalty condition triggered).
 *
 * @param  {number} score  - Should be ≤ 0 for penalties
 * @param  {string} reason
 * @returns {RuleResult}
 */
function fail(score, reason) {
  return { score, reason, status: STATUS_FAIL };
}

/**
 * Creates a NOT_TRIGGERED result (negative rule evaluated but condition absent).
 *
 * @param  {string} reason
 * @returns {RuleResult}
 */
function notTriggered(reason) {
  return { score: 0, reason, status: STATUS_NOT_TRIGGERED };
}

/**
 * Creates a SKIPPED result for disabled rules.
 *
 * @param  {string} ruleKey
 * @returns {RuleResult}
 */
function skipped(ruleKey) {
  return { score: 0, reason: `Rule "${ruleKey}" is disabled`, status: STATUS_SKIPPED };
}

/**
 * Creates an ERROR result when a rule throws unexpectedly.
 *
 * @param  {string} ruleKey
 * @param  {Error}  error
 * @returns {RuleResult}
 */
function error(ruleKey, err) {
  return {
    score: 0,
    reason: `Rule "${ruleKey}" failed: ${err.message}`,
    status: STATUS_ERROR,
  };
}

module.exports = { pass, fail, notTriggered, skipped, error };
