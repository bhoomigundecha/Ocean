# AuthHack contracts

## Data models

- `User {username, credentials: Credential[], totpSecret, currentChallenge}`
- `Credential {id, publicKey, counter}`
- `AuditEntry {seq, timestamp, type, username, detail, prevHash, hash}`
- `Session (token -> username, in-memory only)`

## API contract

| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| POST | `/api/register/passkey/options` | `{username}` | WebAuthn options JSON |
| POST | `/api/register/passkey/verify` | `{username, response}` | `{verified}` |
| POST | `/api/login/passkey/options` | `{username}` | WebAuthn options JSON |
| POST | `/api/login/passkey/verify` | `{username, response, purpose}` | `{verified, token?, stepup?}` |
| POST | `/api/register/totp` | `{username}` | `{secret, qr}` |
| POST | `/api/login/totp` | `{username, code}` | `{verified, token?, elevatedRisk?}` |
| POST | `/api/action/risky` | `{amount}` + `Authorization: Bearer <token>` | `{requiresStepUp, allowed?}` |
| GET | `/api/audit` | — | `AuditEntry[]` |
| GET | `/api/audit/verify` | — | `{valid, length}` or `{valid:false, brokenAt, reason}` |
| POST | `/api/audit/tamper` | — | `{tampered, entry}` |
| POST | `/api/reset` | — | `{reset: true}` |
