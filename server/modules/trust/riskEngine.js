const rules = [
  {
    condition: (action) => action.type === "transfer" && action.amount > 100,
    requiresStepUp: true,
  },
];

function evaluate(action, context) {
  const matchedRule = rules.find((rule) => rule.condition(action, context));
  return { requiresStepUp: Boolean(matchedRule && matchedRule.requiresStepUp) };
}

module.exports = { evaluate };
