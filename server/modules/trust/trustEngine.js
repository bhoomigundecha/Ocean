const { evaluateSignal } = require("./signalCatalog");

function trustClassFor(score, classes) {
  return classes.find((trustClass) => (
    score >= trustClass.minScore
    && (score < trustClass.maxScore || (trustClass.maxScore === 100 && score === 100))
  ));
}

function evaluate(policy, action = {}, context = {}) {
  const signals = policy.signals.map((configuredSignal) => ({
    ...evaluateSignal(configuredSignal.key, context),
    weight: configuredSignal.weight,
  }));
  const totalWeight = signals.reduce((total, signal) => total + signal.weight, 0);
  const trustScore = Math.round((signals.reduce(
    (total, signal) => total + signal.score * signal.weight,
    0,
  ) / totalWeight) * 100) / 100;
  const trustClass = trustClassFor(trustScore, policy.classes);
  const access = trustClass.access;
  const requestedPermission = action.permission || action.requiredPermission;
  const permissionGranted = !requestedPermission
    || access.permissions.includes("*")
    || access.permissions.includes(requestedPermission);

  return {
    organizationId: policy.organizationId,
    policyId: policy.id,
    policyVersion: policy.version,
    actionType: action.type || policy.actionType,
    trustScore,
    trustClass: trustClass.name,
    allowed: access.allowed && permissionGranted,
    requiresStepUp: access.requiresStepUp,
    grantedPermissions: access.permissions,
    signals,
    reasons: signals.map((signal) => `${signal.key}: ${signal.score} (${signal.source})`),
  };
}

module.exports = { evaluate };
