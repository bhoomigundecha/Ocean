'use strict';

/**
 * @module trust-engine-routes
 * @description Express routes for the standalone Trust Engine.
 *
 *              All routes are mounted under /api by app.js.
 *
 *              Endpoints:
 *                POST   /trust/evaluate              - Evaluate trust for a login attempt
 *                GET    /trust/policy/:companyId     - Get company trust policy
 *                PUT    /trust/policy/:companyId     - Replace company trust policy
 *                PATCH  /trust/policy/:companyId/:rule - Update a single rule (enable/disable/weight)
 *                POST   /trust/policy/reset          - Reset policy to defaults
 */

const router        = require('express').Router();
const trustEngine   = require('./index');
const policyService = require('./policy');
const { RULE_KEYS } = require('./constants');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Wraps an async route handler and forwards errors to Express.
 *
 * @param  {Function} fn
 * @returns {Function}
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Sends a 400 Bad Request response.
 *
 * @param  {Object} res
 * @param  {string} message
 */
function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/trust/evaluate
 *
 * Evaluates the trustworthiness of a login attempt.
 *
 * Request body:
 *   {
 *     "userId":    "123",
 *     "companyId": "company001",
 *     "context":   { ...loginContext }
 *   }
 *
 * Response: TrustResult
 */
router.post('/trust/evaluate', asyncHandler(async (req, res) => {
  const { userId, companyId, context = {} } = req.body || {};

  if (!companyId) {
    return badRequest(res, '"companyId" is required');
  }

  // Merge userId into context if provided at top level (convenience)
  const mergedContext = { ...context };
  if (userId && !mergedContext.userId) {
    mergedContext.userId = userId;
  }

  const result = await trustEngine.calculateTrust(companyId, mergedContext);
  return res.json(result);
}));

/**
 * GET /api/trust/policy/:companyId
 *
 * Returns the current trust policy for a company.
 * Creates and returns the default policy if none exists.
 *
 * Response: TrustPolicy object
 */
router.get('/trust/policy/:companyId', asyncHandler(async (req, res) => {
  const { companyId } = req.params;
  const policy = await policyService.getCompanyTrustPolicy(companyId);
  return res.json({ companyId, trustPolicy: policy });
}));

/**
 * PUT /api/trust/policy/:companyId
 *
 * Replaces the trust policy for a company.
 * Merges with defaults — partial policies are accepted.
 *
 * Request body: { trustPolicy: { ...ruleConfigs } }
 *
 * Response: Updated TrustPolicy
 */
router.put('/trust/policy/:companyId', asyncHandler(async (req, res) => {
  const { companyId } = req.params;
  const { trustPolicy } = req.body || {};

  if (!trustPolicy || typeof trustPolicy !== 'object') {
    return badRequest(res, '"trustPolicy" object is required in request body');
  }

  const updated = await policyService.updateTrustPolicy(companyId, trustPolicy);
  return res.json({ companyId, trustPolicy: updated });
}));

/**
 * PATCH /api/trust/policy/:companyId/:rule
 *
 * Updates a single rule's configuration for a company.
 * Accepts any combination of { enabled, weight } in the body.
 *
 * Request body: { enabled?: boolean, weight?: number }
 *
 * Response: Updated TrustPolicy
 */
router.patch('/trust/policy/:companyId/:rule', asyncHandler(async (req, res) => {
  const { companyId, rule } = req.params;

  if (!RULE_KEYS.includes(rule)) {
    return res.status(404).json({
      error: `Unknown rule: "${rule}"`,
      validRules: RULE_KEYS,
    });
  }

  const { enabled, weight } = req.body || {};
  let policy;

  // Apply enabled change
  if (typeof enabled === 'boolean') {
    policy = enabled
      ? await policyService.enableRule(companyId, rule)
      : await policyService.disableRule(companyId, rule);
  }

  // Apply weight change
  if (typeof weight === 'number') {
    policy = await policyService.changeWeight(companyId, rule, weight);
  }

  if (!policy) {
    return badRequest(res, 'Provide at least one of: "enabled" (boolean) or "weight" (number)');
  }

  return res.json({ companyId, rule, trustPolicy: policy });
}));

/**
 * POST /api/trust/policy/reset
 *
 * Resets a company's trust policy to system defaults.
 *
 * Request body: { companyId: "company001" }
 *
 * Response: Default TrustPolicy
 */
router.post('/trust/policy/reset', asyncHandler(async (req, res) => {
  const { companyId } = req.body || {};

  if (!companyId) {
    return badRequest(res, '"companyId" is required in request body');
  }

  const policy = await policyService.resetPolicy(companyId);
  return res.json({ companyId, trustPolicy: policy, reset: true });
}));

// ─── Error Handler ────────────────────────────────────────────────────────────

// Centralized error handler for this router
// eslint-disable-next-line no-unused-vars
router.use((err, req, res, _next) => {
  console.error('[Trust Engine Route Error]', err.message);
  const status = err.status || 500;
  return res.status(status).json({ error: err.message || 'Internal Trust Engine error' });
});

module.exports = router;
