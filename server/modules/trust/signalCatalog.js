const SIGNAL_KEYS = [
  "trustedDevice",
  "networkReputation",
  "locationMatch",
  "timeWindow",
  "authenticationStrength",
  "behaviorConsistency",
  "ipVelocity",
  "sessionAge",
  "transactionRisk",
  "accountReputation",
];

const FALLBACK_SCORE = 50;

function clampScore(score) {
  const numericScore = Number(score);
  if (!Number.isFinite(numericScore)) return FALLBACK_SCORE;
  return Math.max(0, Math.min(100, numericScore));
}

function suppliedScore(key, context) {
  const supplied = context.signals && context.signals[key];
  if (typeof supplied === "number") return supplied;
  if (supplied && typeof supplied.score === "number") return supplied.score;
  return undefined;
}

function booleanScore(value) {
  return value === undefined ? undefined : value ? 100 : 0;
}

function calculatedScore(key, context) {
  switch (key) {
    case "trustedDevice":
      return booleanScore(context.device && context.device.trusted);
    case "networkReputation":
      return context.network && context.network.reputation;
    case "locationMatch":
      return booleanScore(context.location && context.location.matchesKnown);
    case "timeWindow":
      return booleanScore(context.time && context.time.withinAllowedWindow);
    case "authenticationStrength":
      return context.authentication && context.authentication.strength;
    case "behaviorConsistency":
      return context.behavior && context.behavior.consistency;
    case "ipVelocity": {
      const events = context.network && context.network.ipEventsLastHour;
      return Number.isFinite(events) ? 100 - events * 10 : undefined;
    }
    case "sessionAge": {
      const ageMinutes = context.session && context.session.ageMinutes;
      return Number.isFinite(ageMinutes) ? 100 - (ageMinutes / 1440) * 50 : undefined;
    }
    case "transactionRisk": {
      const risk = context.transaction && context.transaction.risk;
      return Number.isFinite(risk) ? 100 - risk : undefined;
    }
    case "accountReputation":
      return context.account && context.account.reputation;
    default:
      return undefined;
  }
}

function evaluateSignal(key, context = {}) {
  const provided = suppliedScore(key, context);
  const calculated = provided === undefined ? calculatedScore(key, context) : provided;
  const available = calculated !== undefined;

  return {
    key,
    score: clampScore(available ? calculated : FALLBACK_SCORE),
    source: available ? (provided === undefined ? "derived" : "provided") : "fallback",
  };
}

module.exports = { SIGNAL_KEYS, evaluateSignal };
