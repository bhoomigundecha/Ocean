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

  let allowed = access.allowed && permissionGranted;
  let requiresStepUp = false;

  // If they don't have the permission, check if we can offer a step-up
  if (!permissionGranted) {
    // Only allow step-up for Medium Trust activities
    if (["view", "download"].includes(requestedPermission)) {
      requiresStepUp = true;
    }
  } else {
    // They have the permission, but the class itself might always require step-up
    requiresStepUp = access.requiresStepUp;
  }

  return {
    organizationId: policy.organizationId,
    policyId: policy.id,
    policyVersion: policy.version,
    actionType: action.type || policy.actionType,
    trustScore,
    trustClass: trustClass.name,
    allowed,
    requiresStepUp,
    grantedPermissions: access.permissions,
    signals,
    reasons: signals.map((signal) => `${signal.key}: ${signal.score} (${signal.source})`),
  };
}

module.exports = { evaluate };
