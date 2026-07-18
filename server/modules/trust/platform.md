# Trust Platform API (MVP)

The original `/api/action/risky` endpoint remains unchanged. These tenant-scoped
endpoints are an additive platform API.

## Policy templates

`GET /api/trust/templates` returns starter policies for `banking`, `education`,
and `enterprise`.

## Create a policy

`POST /api/trust/policies` requires a session and accepts:

```json
{
  "organizationId": "acme-bank",
  "template": "banking",
  "policy": {
    "actionType": "wire_transfer",
    "signals": [{ "key": "trustedDevice", "weight": 30 }]
  }
}
```

The ten supported signal keys are `trustedDevice`, `networkReputation`,
`locationMatch`, `timeWindow`, `authenticationStrength`, `behaviorConsistency`,
`ipVelocity`, `sessionAge`, `transactionRisk`, and `accountReputation`.

## Evaluate access

`POST /api/trust/evaluate` requires a session and accepts an organization,
optional policy ID, action, and signal context. Direct numeric values in
`context.signals` are normalized to the range 0-100. Missing signals use a
visible neutral fallback score of 50.

```json
{
  "organizationId": "acme-bank",
  "action": { "type": "wire_transfer", "permission": "approve" },
  "context": {
    "signals": {
      "trustedDevice": 100,
      "networkReputation": 80,
      "transactionRisk": 30
    }
  }
}
```

Trust-class ranges are `[0,20)`, `[20,40)`, `[40,60)`, `[60,80)`, and
`[80,100]`. Each class owns its access, permission, and step-up rules.
