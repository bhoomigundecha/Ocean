# Trust Engine

> A standalone, modular, configurable backend module that evaluates the trustworthiness of a login attempt. Designed for production use and built for extensibility.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Folder Structure](#folder-structure)
- [Public API](#public-api)
- [Supported Rules](#supported-rules)
- [Score Normalization](#score-normalization)
- [Trust Levels](#trust-levels)
- [Company Trust Policy](#company-trust-policy)
- [Login History](#login-history)
- [REST API Reference](#rest-api-reference)
- [Example Requests & Responses](#example-requests--responses)
- [Configuration via Environment Variables](#configuration-via-environment-variables)
- [Future Integration Points](#future-integration-points)
- [Design Principles](#design-principles)

---

## Architecture Overview

```
Receive Login Context
       ↓
Normalize Context (context.js)
       ↓
Load Company Trust Policy (policy.js)
       ↓
Load User Login History (history.js)
       ↓
Evaluate Enabled Rules (evaluator.js → rules.js)
       ↓
Calculate Raw Score (calculator.js)
       ↓
Normalize Score 0–100 (calculator.js)
       ↓
Assign Trust Level (calculator.js)
       ↓
Save Login Record (history.js — async, non-blocking)
       ↓
Return TrustResult (models/TrustResult.js)
```

Each step is handled by a dedicated module with a single responsibility. No step knows about the internal implementation of any other step.

---

## Folder Structure

```
server/modules/trust/
├── index.js               ← Public entry point: calculateTrust()
├── calculator.js          ← Score normalization & trust level assignment
├── evaluator.js           ← Iterates rules, collects results (no business logic)
├── rules.js               ← All 12 independent rule implementations
├── config.js              ← Environment variable loading
├── history.js             ← Login history service (async, database-ready)
├── context.js             ← Login context validator/normalizer
├── policy.js              ← Company trust policy service (async, database-ready)
├── constants.js           ← Shared constants (rule keys, statuses, thresholds)
├── utils.js               ← Pure utility functions (Haversine, clamp, etc.)
├── trust-engine-routes.js ← REST API route handlers
├── models/
│   ├── RuleResult.js      ← Data shape for individual rule results
│   └── TrustResult.js     ← Data shape for the final evaluation result
└── README.md
```

---

## Public API

The Trust Engine exposes **one public function**:

```js
const { calculateTrust } = require('./modules/trust');

const result = await calculateTrust(companyId, loginContext);
```

This signature will never change. Internal implementation can evolve freely.

### Parameters

| Parameter     | Type   | Description                                                    |
|---------------|--------|----------------------------------------------------------------|
| `companyId`   | string | Company identifier used to load the trust policy              |
| `loginContext`| Object | Raw login context (validated internally — partial input is OK) |

### Login Context Shape

```json
{
  "userId":          "user123",
  "fingerprint":     "fp-abc-001",
  "browser":         "Chrome",
  "operatingSystem": "Windows",
  "ipAddress":       "203.0.113.10",
  "city":            "New York",
  "country":         "US",
  "loginHour":       14,
  "vpn":             false,
  "failedAttempts":  0,
  "lat":             40.7128,
  "lon":             -74.0060,
  "loginTimestamp":  "2026-07-18T09:00:00.000Z"
}
```

All fields are optional at the API boundary. Missing values receive safe defaults.

---

## Supported Rules

| Rule Key          | Type     | Description                                              |
|-------------------|----------|----------------------------------------------------------|
| `deviceFingerprint` | Positive | Known device fingerprint comparison                    |
| `browser`           | Positive | Browser consistency vs. login history                  |
| `operatingSystem`   | Positive | OS consistency vs. login history                       |
| `ipAddress`         | Positive | IP address seen in history                             |
| `location`          | Positive | City + country matches a known location                |
| `vpnDetection`      | Negative | Penalty when VPN/proxy is detected                     |
| `loginTime`         | Positive | Bonus for logins during business hours                 |
| `knownDevice`       | Positive | Device is in the trusted device registry               |
| `knownBrowser`      | Positive | Browser is in the trusted browser list                 |
| `knownLocation`     | Positive | Location is in the trusted location registry           |
| `impossibleTravel`  | Negative | Penalty for physically impossible travel between logins|
| `failedAttempts`    | Negative | Penalty when recent failed attempts exceed threshold   |

### Rule Result Statuses

| Status          | Meaning                                                       |
|-----------------|---------------------------------------------------------------|
| `PASS`          | Positive condition met — bonus score applied                  |
| `FAIL`          | Positive rule: condition not met. Negative rule: penalty applied |
| `NOT_TRIGGERED` | Negative rule evaluated but condition was absent (no penalty) |
| `SKIPPED`       | Rule is disabled in the company policy                        |
| `ERROR`         | Rule threw an unexpected error (score = 0, logged)            |

---

## Score Normalization

The calculator uses a ratio-based normalization that works with **any weight values**:

```
rawScore    = Σ score contributions from all evaluated rules
maxPossible = Σ weight of all enabled positive-weight rules

normalized  = clamp((rawScore / maxPossible) × 100, 0, 100)
```

**Key properties:**
- Negative rules reduce `rawScore` but never reduce `maxPossible`
- Disabling rules automatically adjusts `maxPossible`
- Administrators can assign any numeric weight — score is always 0–100
- If `maxPossible` is 0 (all rules disabled), score is 0

---

## Trust Levels

| Score   | Level     |
|---------|-----------|
| 90–100  | Very High |
| 75–89   | High      |
| 50–74   | Medium    |
| 25–49   | Low       |
| 0–24    | Critical  |

---

## Company Trust Policy

Each company owns its trust policy. The engine **never contains hardcoded weights**.

### Default Policy

```json
{
  "deviceFingerprint": { "enabled": true, "weight": 30 },
  "browser":           { "enabled": true, "weight": 15 },
  "operatingSystem":   { "enabled": true, "weight": 10 },
  "ipAddress":         { "enabled": true, "weight":  5 },
  "location":          { "enabled": true, "weight": 20 },
  "vpnDetection":      { "enabled": true, "weight": -25 },
  "loginTime":         { "enabled": true, "weight": 10 },
  "knownDevice":       { "enabled": true, "weight": 25 },
  "knownBrowser":      { "enabled": true, "weight": 15 },
  "knownLocation":     { "enabled": true, "weight": 20 },
  "impossibleTravel":  { "enabled": true, "weight": -40 },
  "failedAttempts":    { "enabled": true, "weight": -30 }
}
```

Administrators can:
- Enable or disable any rule
- Assign any numeric weight (positive or negative)
- Reset to defaults at any time

---

## Login History

Login history is stored in memory (interface is database-ready for MongoDB, Postgres, Neo4j):

```js
getKnownDevices(userId)    → string[]
getKnownBrowsers(userId)   → string[]
getKnownLocations(userId)  → { city, country, lat, lon }[]
getPreviousLogins(userId)  → LoginRecord[]
saveLogin(userId, context, trustScore) → LoginRecord
```

Mock data is seeded for `user123` with realistic multi-device, multi-location history.

---

## REST API Reference

All endpoints are mounted under `/api`.

### `POST /api/trust/evaluate`

Evaluates trust for a login attempt.

**Request:**
```json
{
  "userId":    "user123",
  "companyId": "company001",
  "context": {
    "fingerprint":     "fp-abc-001",
    "browser":         "Chrome",
    "operatingSystem": "Windows",
    "ipAddress":       "203.0.113.10",
    "city":            "New York",
    "country":         "US",
    "loginHour":       14,
    "vpn":             false,
    "failedAttempts":  0,
    "lat":             40.7128,
    "lon":             -74.0060
  }
}
```

---

### `GET /api/trust/policy/:companyId`

Returns the current trust policy.

---

### `PUT /api/trust/policy/:companyId`

Replaces the trust policy (partial updates accepted).

**Request:**
```json
{
  "trustPolicy": {
    "vpnDetection": { "enabled": true, "weight": -65 },
    "deviceFingerprint": { "enabled": true, "weight": 42 }
  }
}
```

---

### `PATCH /api/trust/policy/:companyId/:rule`

Updates a single rule.

**Request:**
```json
{ "enabled": true, "weight": -65 }
```

---

### `POST /api/trust/policy/reset`

Resets to default policy.

**Request:**
```json
{ "companyId": "company001" }
```

---

## Example Requests & Responses

### Trusted login (known device, known location, business hours)

**Request:**
```json
POST /api/trust/evaluate
{
  "userId": "user123",
  "companyId": "company001",
  "context": {
    "fingerprint": "fp-abc-001",
    "browser": "chrome",
    "operatingSystem": "windows",
    "ipAddress": "203.0.113.10",
    "city": "new york",
    "country": "us",
    "loginHour": 10,
    "vpn": false,
    "failedAttempts": 0,
    "lat": 40.7128,
    "lon": -74.0060
  }
}
```

**Response:**
```json
{
  "trustScore": 100,
  "level": "Very High",
  "reasons": [
    "Device fingerprint matches a known device",
    "Browser \"chrome\" matches login history",
    "OS \"windows\" is consistent with history",
    "IP address 203.0.113.10 seen in login history",
    "Location \"new york, us\" is known",
    "No VPN or proxy detected",
    "Login at hour 10 is within business hours",
    "Device is in the trusted device registry",
    "Browser \"chrome\" is in the trusted browser list",
    "Location \"new york, us\" is in the trusted location registry",
    "No previous logins — impossible travel check skipped",
    "Failed attempts (0) within acceptable threshold (3)"
  ],
  "breakdown": {
    "deviceFingerprint": { "enabled": true, "weight": 30, "result": 30, "status": "PASS", "reason": "Device fingerprint matches a known device" },
    "vpnDetection":      { "enabled": true, "weight": -25, "result": 0,  "status": "NOT_TRIGGERED", "reason": "No VPN or proxy detected" }
  },
  "evaluatedRules": ["deviceFingerprint", "browser", "operatingSystem", "ipAddress", "location", "vpnDetection", "loginTime", "knownDevice", "knownBrowser", "knownLocation", "impossibleTravel", "failedAttempts"],
  "skippedRules": [],
  "companyId": "company001",
  "userId": "user123",
  "evaluatedAt": "2026-07-18T09:00:00.000Z"
}
```

### Suspicious login (VPN + brute force)

```json
POST /api/trust/evaluate
{
  "userId": "user123",
  "companyId": "company001",
  "context": {
    "fingerprint": "fp-unknown-999",
    "browser": "tor",
    "operatingSystem": "linux",
    "ipAddress": "10.99.0.1",
    "city": "moscow",
    "country": "ru",
    "loginHour": 3,
    "vpn": true,
    "failedAttempts": 8
  }
}
```

Response will show `trustScore` near 0, `level: "Critical"`, with VPN penalty and failed attempts penalty applied.

---

## Configuration via Environment Variables

| Variable                           | Default | Description                              |
|------------------------------------|---------|------------------------------------------|
| `TRUST_ENGINE_ENV`                 | `development` | Runtime environment              |
| `TRUST_BUSINESS_HOURS_START`       | `6`     | Start of business hours (0–23)           |
| `TRUST_BUSINESS_HOURS_END`         | `22`    | End of business hours (0–23)             |
| `TRUST_TRAVEL_MAX_KMH`             | `900`   | Max travel speed (km/h) for travel check |
| `TRUST_TRAVEL_MIN_MINUTES`         | `30`    | Min minutes between logins for travel check |
| `TRUST_FAILED_ATTEMPTS_THRESHOLD`  | `3`     | Failed attempts before penalty triggers  |

---

## Future Integration Points

The `calculateTrust(companyId, context)` interface is designed to remain stable across all future integrations:

| Integration                  | How it connects                                      |
|------------------------------|------------------------------------------------------|
| Passkey Authentication       | Call `calculateTrust()` after passkey verification   |
| AI Trust Scoring (XGBoost)   | Replace or augment rule results in `evaluator.js`    |
| Neo4j Trust Graph            | Replace `history.js` with Neo4j queries              |
| AI-PAM                       | Consume `TrustResult.level` for privilege decisions  |
| Multi-Level Authorization    | Use `trustScore` as gate for permission levels       |
| Continuous Session Monitoring| Call `calculateTrust()` periodically, not just login |
| Admin Dashboard              | Consume the REST API for policy management           |

---

## Design Principles

- **Single Responsibility**: Every file does one thing
- **No Hardcoded Weights**: All weights live in company policies
- **Async by Default**: All services are async for database-readiness
- **Error Isolation**: Rule failures never abort the full evaluation
- **No Side Effects in Rules**: Each rule is a pure function
- **Stable Public API**: `calculateTrust()` is the only interface external code calls
- **Forward Compatible**: Extra context fields are preserved, not rejected
