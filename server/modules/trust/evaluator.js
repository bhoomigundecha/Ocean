'use strict';

/**
 * @module evaluator
 * @description Iterates the rule registry and collects per-rule results.
 *
 *              The evaluator contains NO business logic.
 *              It only:
 *                1. Iterates all known rule keys
 *                2. Checks whether the rule is enabled in the policy
 *                3. Calls the corresponding rule function
 *                4. Collects score, reason, and status
 *
 *              Responsibilities explicitly NOT owned by the evaluator:
 *                - Score normalization
 *                - Trust level assignment
 *                - History fetching
 *                - Policy loading
 */

const { RULE_KEYS, STATUS_SKIPPED } = require('./constants');
const { RULE_REGISTRY } = require('./rules');
const { skipped, error: ruleError } = require('./models/RuleResult');

/**
 * @typedef  {Object} EvaluatorResult
 * @property {Object<string, import('./models/RuleResult').RuleResult>} results
 *           Full per-rule result map (including skipped rules)
 * @property {string[]} evaluatedRules - Rules that were enabled and ran
 * @property {string[]} skippedRules   - Rules that were disabled
 */

/**
 * Evaluates all rules against the supplied context and history.
 *
 * @param  {import('./context').LoginContext} context    - Normalized login context
 * @param  {Object}                          history    - Pre-loaded history data
 * @param  {import('./policy').TrustPolicy}  policy     - Company trust policy
 * @returns {EvaluatorResult}
 */
function evaluate(context, history, policy) {
  /** @type {Object<string, import('./models/RuleResult').RuleResult>} */
  const results = {};
  const evaluatedRules = [];
  const skippedRules   = [];

  for (const ruleKey of RULE_KEYS) {
    const rulePolicy = policy[ruleKey];

    // Rule not in policy at all — treat as disabled
    if (!rulePolicy || !rulePolicy.enabled) {
      results[ruleKey] = skipped(ruleKey);
      skippedRules.push(ruleKey);
      continue;
    }

    const ruleFn = RULE_REGISTRY[ruleKey];

    if (typeof ruleFn !== 'function') {
      // Should never happen unless a new constant was added without a rule impl
      results[ruleKey] = ruleError(ruleKey, new Error('Rule function not found in registry'));
      evaluatedRules.push(ruleKey);
      continue;
    }

    try {
      const result = ruleFn(context, history, rulePolicy);
      results[ruleKey] = { ...result, rule: ruleKey };
      evaluatedRules.push(ruleKey);
    } catch (err) {
      results[ruleKey] = { ...ruleError(ruleKey, err), rule: ruleKey };
      evaluatedRules.push(ruleKey);
    }
  }

  return { results, evaluatedRules, skippedRules };
}

module.exports = { evaluate };
