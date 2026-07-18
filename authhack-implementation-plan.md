# AuthHack — Implementation Plan (3-person build)

This is a complete build spec, structured so three people can work in parallel on
completely separate files with zero merge conflicts. Give this whole document to
your IDE agent (Claude Code, Cursor, etc.) as context — each module section is
also written to be pasted on its own to whoever's building that module.

---

## 1. Scope for 24 hours

**Building:**
1. Passkey (WebAuthn) registration + login
2. TOTP fallback registration + login
3. A risk rule that forces step-up re-auth on a "high-value" action
4. A hash-chained audit ledger with live tamper-detection
5. A single-page UI that demos all of the above

**Explicitly not building** (say so in the pitch, don't apologize for it):
account recovery flow, multi-region failover, real database, JWT/refresh-token
rotation, SDK for third parties. These are "how we'd extend this" answers, not code.

---

## 2. Tech stack

- **Backend:** Node.js + Express
- **Passkeys:** `@simplewebauthn/server` (backend), `@simplewebauthn/browser` (frontend, via CDN)
- **TOTP:** `otplib` + `qrcode`
- **Storage:** a single JSON file (`data.json`) via a tiny shared module — zero native deps, zero setup, works on any laptop
- **Frontend:** plain HTML/JS, no build step (keeps it demo-able instantly, no bundler issues on stage)
- **IDs/tokens:** `nanoid`

No database server, no ORM, no auth framework. Every dependency choice here is
"fastest thing that's still a real, correct implementation of the concept" —
not a placeholder we intend to rip out.

---

## 3. Repo structure

```
authhack/
├── package.json                 # root — do not edit after kickoff (see §4)
├── server/
│   ├── app.js                   # kickoff file — mounts all routers, then frozen
│   ├── shared/
│   │   ├── db.js                # kickoff file — generic store, then frozen
│   │   ├── config.js            # kickoff file — RP_ID, ORIGIN, PORT, then frozen
│   │   └── contracts.md         # kickoff file — the API contract, source of truth
│   ├── modules/
│   │   ├── auth/                 # === MODULE 1 owns this folder, only this folder ===
│   │   │   ├── routes.js
│   │   │   ├── webauthn.js
│   │   │   ├── totp.js
│   │   │   └── session.js
│   │   └── trust/                # === MODULE 2 owns this folder, only this folder ===
│   │       ├── routes.js
│   │       ├── riskEngine.js
│   │       └── auditLedger.js
├── client/                       # === MODULE 3 owns this folder, only this folder ===
│   ├── index.html
│   ├── app.js
│   ├── api.js                    # thin wrapper around fetch calls, matches contracts.md
│   └── styles.css
└── README.md                     # demo script, owned by whoever's presenting
```

**The rule that makes this conflict-free:** every person only ever edits files
inside their own folder. Nobody edits `app.js`, `db.js`, `config.js`, or
`contracts.md` after kickoff — those are written together, once, in the first
30 minutes, and then treated as read-only law for the rest of the build. If a
module genuinely needs something added to a shared file mid-build, that's a
2-minute conversation and a joint edit, not a solo change.

---

## 4. The kickoff contract (do this together, first ~30 minutes, before splitting up)

This is the part that actually prevents merge conflicts. Nobody starts their
module until these four things exist and everyone has read them.

### 4a. Data models (`server/shared/contracts.md`)

```
User
  username: string (unique key)
  credentials: Credential[]        // passkeys
  totpSecret: string | null
  currentChallenge: string | null  // pending WebAuthn challenge

Credential
  id: string            // credential ID, base64url
  publicKey: string      // base64url
  counter: number

AuditEntry
  seq: number
  timestamp: string (ISO 8601)
  type: string           // "passkey_register" | "passkey_login" | "totp_login" |
                          // "stepup_challenge" | "stepup_approved" | "stepup_denied"
  username: string
  detail: object
  prevHash: string
  hash: string

Session
  token: string -> username   // in-memory map, not persisted
```

### 4b. API contract (also in `contracts.md`) — every endpoint, frozen before coding

| Method | Path | Owner | Request body | Response |
|---|---|---|---|---|
| POST | `/api/register/passkey/options` | Module 1 | `{username}` | WebAuthn registration options JSON |
| POST | `/api/register/passkey/verify` | Module 1 | `{username, response}` | `{verified: bool}` |
| POST | `/api/login/passkey/options` | Module 1 | `{username}` | WebAuthn auth options JSON |
| POST | `/api/login/passkey/verify` | Module 1 | `{username, response, purpose}` | `{verified, token?, stepup?}` |
| POST | `/api/register/totp` | Module 1 | `{username}` | `{secret, qr}` |
| POST | `/api/login/totp` | Module 1 | `{username, code}` | `{verified, token?, elevatedRisk?}` |
| POST | `/api/action/risky` | Module 2 | `{amount}` + `Authorization: Bearer <token>` | `{requiresStepUp: bool, allowed?}` |
| GET | `/api/audit` | Module 2 | — | `AuditEntry[]` |
| GET | `/api/audit/verify` | Module 2 | — | `{valid, length}` or `{valid: false, brokenAt, reason}` |
| POST | `/api/audit/tamper` | Module 2 | — | `{tampered, entry}` (demo-only) |
| POST | `/api/reset` | shared | — | `{reset: true}` |

**Why this table is the whole point:** Module 3 (frontend) can build the entire
UI against this table today, using fake/mocked responses, without Module 1 or
2 having written a single line of real logic yet. Nobody blocks anybody.

### 4c. `server/shared/db.js` — write once, freeze

```js
const fs = require("fs");
const path = require("path");
const DB_FILE = path.join(__dirname, "..", "data.json");

function load() {
  if (!fs.existsSync(DB_FILE)) return { users: {}, auditLog: [] };
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function save(data) { fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2)); }
let state = load();

module.exports = {
  getUser: (u) => state.users[u],
  upsertUser: (u, patch) => { state.users[u] = { ...(state.users[u]||{}), ...patch }; save(state); return state.users[u]; },
  getAuditLog: () => state.auditLog,
  appendAudit: (e) => { state.auditLog.push(e); save(state); },
  reset: () => { state = { users: {}, auditLog: [] }; save(state); },
};
```

Both modules import this. Neither edits it. If Module 1 needs a new field on
`User`, they just pass it in `upsertUser`'s patch object — no schema migration,
no shared-file edit required, because it's a plain JSON blob.

### 4d. `server/shared/config.js` — write once, freeze

```js
module.exports = {
  RP_NAME: "AuthHack Demo",
  RP_ID: "localhost",
  ORIGIN: "http://localhost:3000",
  PORT: 3000,
};
```

### 4e. `server/app.js` — write once, freeze (this is the only file that "mounts" everyone's work)

```js
const express = require("express");
const cors = require("cors");
const { PORT } = require("./shared/config");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("../client"));

app.use("/api", require("./modules/auth/routes"));   // Module 1
app.use("/api", require("./modules/trust/routes"));  // Module 2

app.post("/api/reset", (req, res) => {
  require("./shared/db").reset();
  res.json({ reset: true });
});

app.listen(PORT, () => console.log(`AuthHack running at http://localhost:${PORT}`));
```

Because both routers are already wired up here at kickoff, **nobody ever needs
to touch `app.js` again** — Module 1 and Module 2 each just fill in the logic
inside their own `routes.js`, which already exists as an empty stub exporting
an `express.Router()`.

Once 4a–4e exist and are committed, split up. From here, the three sections
below are fully independent.

---

## 5. Module 1 — Identity & Credentials

**Owns:** `server/modules/auth/` only. Never touches anything outside it.

**Builds:**
- `webauthn.js` — passkey registration options/verify, login options/verify, using `@simplewebauthn/server`. Store `{id, publicKey, counter}` per credential via `db.upsertUser`.
- `totp.js` — `otplib` secret generation + QR code (`qrcode`) for enrollment, code verification for login.
- `session.js` — a `Map<token, username>`, plus a `requireSession` Express middleware that reads `Authorization: Bearer <token>`.
- `routes.js` — wires the five auth endpoints from the contract table to the above, and calls `auditLedger.append(...)` (imported from Module 2's folder — this is the **one** intentional cross-module import, in one direction only, auth → trust, never the reverse) after every register/login/failure event.

**Acceptance criteria:**
- Registering and logging in with a passkey works end-to-end in a real browser with Touch ID/Windows Hello/a security key.
- TOTP enrollment shows a scannable QR, and a code from an authenticator app logs in successfully.
- Every event type in the contract's `AuditEntry.type` enum gets appended exactly once per action.

**Prompt to hand an IDE agent for this module:**
> Build `server/modules/auth/{webauthn.js, totp.js, session.js, routes.js}` per
> the API contract in `server/shared/contracts.md`. Use `@simplewebauthn/server`
> for passkeys and `otplib`+`qrcode` for TOTP. Import `db` from
> `../../shared/db` and `config` from `../../shared/config`. After every
> register/login success or failure, call
> `require("../trust/auditLedger").append(type, username, detail)` with a type
> from the contract's enum. Do not modify any file outside
> `server/modules/auth/`.

---

## 6. Module 2 — Trust Layer (Risk + Audit)

**Owns:** `server/modules/trust/` only. Never touches anything outside it.

**Builds:**
- `auditLedger.js` — `append(type, username, detail)` which reads the last entry from `db.getAuditLog()`, computes `sha256` over `{seq, prevHash, timestamp, type, username, detail}`, and pushes the new entry via `db.appendAudit`. Also `verifyChain()`, which walks the full log recomputing every hash and returns exactly where it breaks if it's been tampered with.
- `riskEngine.js` — one function, `evaluate(action, context)`, that returns `requiresStepUp: true` when e.g. `action.amount > 100`. Written as a function that takes rules as data, so it's trivial to add a second rule later without restructuring.
- `routes.js` — wires `/api/action/risky`, `/api/audit`, `/api/audit/verify`, `/api/audit/tamper` from the contract table, using `session.requireSession` middleware imported from Module 1's folder (same one-directional cross-import pattern, trust → auth, only for this one thing).

**Acceptance criteria:**
- `verifyChain()` reports `valid: true` on an untouched log.
- Directly mutating one old entry's `detail` field and calling `verifyChain()` again correctly reports which `seq` broke.
- A risky action over the threshold returns `requiresStepUp: true` and does not get logged as `action_allowed`.

**Prompt to hand an IDE agent for this module:**
> Build `server/modules/trust/{auditLedger.js, riskEngine.js, routes.js}` per
> the API contract in `server/shared/contracts.md`. `auditLedger.append` must
> hash `{seq, prevHash, timestamp, type, username, detail}` with sha256 and
> chain each entry to the previous one's hash. `verifyChain` must walk the
> whole log and return the first broken `seq` if any hash doesn't match.
> Import `db` from `../../shared/db` and, for the session check only, import
> `requireSession` from `../auth/session`. Do not modify any file outside
> `server/modules/trust/`.

---

## 7. Module 3 — Frontend & Experience

**Owns:** `client/` only. Never touches server files at all — builds entirely against `contracts.md`.

**Builds:**
- `api.js` — one function per endpoint in the contract table, each just a `fetch` call with the right method/body/headers. This is the *only* place that needs to change if a backend response shape ever shifts.
- `app.js` — all UI logic: calling `startRegistration`/`startAuthentication` from `@simplewebauthn/browser` (CDN script in `index.html`), wiring buttons to `api.js` calls, rendering the audit log, handling the step-up flow (call risky action → if `requiresStepUp`, immediately trigger a passkey login with `purpose: "stepup"`).
- `index.html` / `styles.css` — the actual page. This person also owns making the demo *look* finished, since judges respond to polish.
- Can start immediately at hour 0 using hardcoded fake JSON matching the contract table — doesn't need to wait for Module 1 or 2 to have real logic, since the contract *is* the spec.

**Acceptance criteria:**
- Full demo flow works clicking through the actual UI: register passkey → login passkey → set up TOTP → login TOTP → risky action triggers step-up → audit log displays and updates live → tamper button + verify button visibly catch the tampering.

**Prompt to hand an IDE agent for this module:**
> Build `client/{index.html, app.js, api.js, styles.css}`. Use
> `@simplewebauthn/browser` from a CDN script tag for `startRegistration` and
> `startAuthentication`. Every network call goes through `api.js`, matching
> `server/shared/contracts.md` exactly. Build the full demo flow: passkey
> register/login, TOTP register/login, a risky-action button that triggers a
> passkey step-up when required, and an audit log view with "verify chain" and
> a demo-only "tamper an entry" button. Do not modify any file outside `client/`.

---

## 8. Git workflow

- One branch per module: `module/auth`, `module/trust`, `module/frontend`, all off `main`.
- Because folder ownership is exclusive, a merge conflict would only happen if
  someone edits outside their folder — which the rules above forbid. PRs should
  almost always merge cleanly.
- Merge order doesn't matter much, but merging Module 1 and 2 before Module 3's
  final polish pass lets the frontend dev swap from mocked to real responses
  and catch contract mismatches early rather than at the very end.
- Integration checkpoint at the halfway mark: everyone pulls `main`, runs the
  full app together for 10 minutes, confirms the three modules actually talk
  to each other correctly. Fix contract drift immediately if found — don't
  let it wait until hour 20.

---

## 9. Definition of done (demo checklist)

- [ ] `npm install && npm start` works from a clean clone, no manual steps
- [ ] Register a passkey → prompts real biometric/PIN, succeeds
- [ ] Log in with that passkey → succeeds, no typing involved
- [ ] Set up TOTP → QR renders, code from an authenticator app logs in
- [ ] TOTP login is visibly flagged as elevated-risk in the audit log
- [ ] Risky action (amount > 100) forces a step-up passkey prompt before completing
- [ ] Audit log view refreshes and shows every event in order
- [ ] "Verify chain" reports valid on a clean log
- [ ] "Tamper an entry" followed by "Verify chain" correctly reports the exact broken entry
