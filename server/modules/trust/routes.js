const router = require("express").Router();
const db = require("../../shared/db");
const { requireSession } = require("../auth/session");
const auditLedger = require("./auditLedger");
const policyStore = require("./policyStore");
const riskEngine = require("./riskEngine");
const trustEngine = require("./trustEngine");

function usernameFor(req) {
  return req.username || (req.user && req.user.username) || "unknown";
}

function badRequest(res, error) {
  return res.status(400).json({ error });
}

router.post("/action/risky", requireSession, (req, res) => {
  const action = { type: "transfer", amount: req.body.amount };
  const username = usernameFor(req);
  const decision = riskEngine.evaluate(action, { username });

  if (decision.requiresStepUp) {
    auditLedger.append("stepup_challenge", username, { amount: action.amount });
    return res.json({ requiresStepUp: true });
  }

  auditLedger.append("action_allowed", username, { amount: action.amount });
  return res.json({ requiresStepUp: false, allowed: true });
});

router.get("/audit", (req, res) => {
  res.json(db.getAuditLog());
});

router.get("/audit/verify", (req, res) => {
  res.json(auditLedger.verifyChain());
});

router.post("/audit/tamper", (req, res) => {
  const entry = db.getAuditLog()[0];

  if (!entry) {
    return res.status(404).json({ tampered: false, entry: null });
  }

  entry.detail = { ...entry.detail, tampered: true };
  return res.json({ tampered: true, entry });
});

router.get("/trust/templates", (req, res) => {
  res.json(policyStore.listTemplates());
});

router.post("/trust/policies", requireSession, (req, res) => {
  try {
    const policy = policyStore.createPolicy(req.body);
    auditLedger.append("trust_policy_created", usernameFor(req), {
      organizationId: policy.organizationId,
      policyId: policy.id,
      policyVersion: policy.version,
    });
    return res.status(201).json(policy);
  } catch (error) {
    return badRequest(res, error.message);
  }
});

router.get("/trust/policies/:organizationId", requireSession, (req, res) => {
  res.json(policyStore.listPolicies(req.params.organizationId));
});

router.post("/trust/evaluate", requireSession, (req, res) => {
  const { organizationId, policyId, action = {}, context = {} } = req.body || {};
  if (!organizationId || !action.type) {
    return badRequest(res, "organizationId and action.type are required");
  }

  const policy = policyStore.findPolicy(organizationId, action.type, policyId);
  if (!policy) {
    return res.status(404).json({ error: "No matching trust policy found" });
  }

  const decision = trustEngine.evaluate(policy, action, context);
  auditLedger.append("trust_evaluation", usernameFor(req), {
    organizationId,
    policyId: decision.policyId,
    policyVersion: decision.policyVersion,
    actionType: decision.actionType,
    trustScore: decision.trustScore,
    trustClass: decision.trustClass,
    allowed: decision.allowed,
    requiresStepUp: decision.requiresStepUp,
  });
  return res.json(decision);
});

module.exports = router;
