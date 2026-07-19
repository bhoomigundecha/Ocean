const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { SIGNAL_KEYS } = require("./signalCatalog");

const POLICY_FILE = path.join(__dirname, "policies.json");

const DEFAULT_CLASSES = [
  { name: "critical", minScore: 0, maxScore: 20, access: { allowed: false, permissions: [], requiresStepUp: true } },
  { name: "medium", minScore: 20, maxScore: 40, access: { allowed: true, permissions: ["view", "download"], requiresStepUp: true } },
  { name: "high", minScore: 40, maxScore: 60, access: { allowed: true, permissions: ["view", "download", "edit"], requiresStepUp: false } },
  { name: "trusted", minScore: 60, maxScore: 80, access: { allowed: true, permissions: ["view", "download", "edit", "approve"], requiresStepUp: false } },
  { name: "root", minScore: 80, maxScore: 100, access: { allowed: true, permissions: ["*"], requiresStepUp: false } },
];

const TEMPLATES = {
  banking: {
    name: "Banking payments",
    industry: "banking",
    actionType: "wire_transfer",
    signals: [
      ["trustedDevice", 20], ["networkReputation", 15], ["locationMatch", 10], ["timeWindow", 5], ["authenticationStrength", 15],
      ["behaviorConsistency", 10], ["ipVelocity", 10], ["sessionAge", 5], ["transactionRisk", 5], ["accountReputation", 5],
    ],
  },
  education: {
    name: "Education assessment",
    industry: "education",
    actionType: "exam_submission",
    signals: [
      ["trustedDevice", 10], ["networkReputation", 15], ["locationMatch", 10], ["timeWindow", 20], ["authenticationStrength", 15],
      ["behaviorConsistency", 15], ["ipVelocity", 5], ["sessionAge", 5], ["accountReputation", 5],
    ],
  },
  enterprise: {
    name: "Enterprise privileged action",
    industry: "enterprise",
    actionType: "privileged_action",
    signals: [
      ["trustedDevice", 20], ["networkReputation", 15], ["locationMatch", 10], ["timeWindow", 10], ["authenticationStrength", 20],
      ["behaviorConsistency", 5], ["sessionAge", 10], ["accountReputation", 10],
    ],
  },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function load() {
  try {
    const policies = JSON.parse(fs.readFileSync(POLICY_FILE, "utf8"));
    return Array.isArray(policies) ? policies : [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

let policies = load();

function save() {
  fs.writeFileSync(POLICY_FILE, JSON.stringify(policies, null, 2) + "\n");
}

function normalizeSignals(signals) {
  if (!Array.isArray(signals) || signals.length === 0) {
    throw new Error("A policy must select at least one signal");
  }

  const selected = signals.map((signal) => ({ key: signal.key, weight: Number(signal.weight) }));
  const seen = new Set();

  for (const signal of selected) {
    if (!SIGNAL_KEYS.includes(signal.key)) throw new Error(`Unknown signal: ${signal.key}`);
    if (seen.has(signal.key)) throw new Error(`Signal selected more than once: ${signal.key}`);
    if (!Number.isFinite(signal.weight) || signal.weight < 0) throw new Error(`Invalid weight for ${signal.key}`);
    seen.add(signal.key);
  }

  if (selected.reduce((total, signal) => total + signal.weight, 0) <= 0) {
    throw new Error("At least one signal must have a positive weight");
  }

  return selected;
}

function normalizeClasses(classes = DEFAULT_CLASSES) {
  if (!Array.isArray(classes) || classes.length !== 5) {
    throw new Error("A policy must define exactly five trust classes");
  }

  const normalized = classes.map((trustClass) => ({
    name: trustClass.name,
    minScore: Number(trustClass.minScore),
    maxScore: Number(trustClass.maxScore),
    access: {
      allowed: Boolean(trustClass.access && trustClass.access.allowed),
      permissions: Array.isArray(trustClass.access && trustClass.access.permissions) ? trustClass.access.permissions : [],
      requiresStepUp: Boolean(trustClass.access && trustClass.access.requiresStepUp),
    },
  }));

  const expectedRanges = [[0, 20], [20, 40], [40, 60], [60, 80], [80, 100]];
  normalized.forEach((trustClass, index) => {
    const [minScore, maxScore] = expectedRanges[index];
    if (!trustClass.name || trustClass.minScore !== minScore || trustClass.maxScore !== maxScore) {
      throw new Error("Trust classes must use the ranges 0-20, 20-40, 40-60, 60-80, and 80-100");
    }
  });

  return normalized;
}

function templatePolicy(templateName) {
  const template = TEMPLATES[templateName];
  if (!template) throw new Error(`Unknown policy template: ${templateName}`);

  return {
    ...clone(template),
    signals: template.signals.map(([key, weight]) => ({ key, weight })),
    classes: clone(DEFAULT_CLASSES),
  };
}

function createPolicy(input) {
  if (!input || typeof input.organizationId !== "string" || !input.organizationId.trim()) {
    throw new Error("organizationId is required");
  }

  const base = input.template ? templatePolicy(input.template) : {};
  const configured = { ...base, ...(input.policy || input) };
  const now = new Date().toISOString();
  const policy = {
    id: crypto.randomUUID(),
    organizationId: input.organizationId.trim(),
    name: configured.name || "Custom trust policy",
    industry: configured.industry || "custom",
    actionType: configured.actionType || "*",
    signals: normalizeSignals(configured.signals),
    classes: normalizeClasses(configured.classes),
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  policies.push(policy);
  save();
  return clone(policy);
}

function listPolicies(organizationId) {
  return policies.filter((policy) => policy.organizationId === organizationId).map(clone);
}

function findPolicy(organizationId, actionType, policyId) {
  const policy = policies.find((candidate) => (
    candidate.organizationId === organizationId
    && (!policyId || candidate.id === policyId)
    && (policyId || candidate.actionType === actionType || candidate.actionType === "*")
  ));

  return policy ? clone(policy) : null;
}

function listTemplates() {
  return Object.entries(TEMPLATES).map(([id, template]) => ({
    id,
    ...templatePolicy(id),
  }));
}

module.exports = { createPolicy, findPolicy, listPolicies, listTemplates };
