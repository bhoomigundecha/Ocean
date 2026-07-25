## first 
run the command : 
``` bash
npm install sqlite3
```

start the backend in one terminal by the command : 
``` bash
npm start 
```


for the frontend

in another terminal run the command 

``` bash
npm run dev
```



# AuthHack Demo

AuthHack is a small, demo-focused authentication application that combines
passkeys, TOTP fallback, risk-based step-up checks, and a tamper-evident audit
ledger. It is deliberately dependency-light: Express serves a plain HTML client
and a JSON file provides the only persistent storage.

## Current status

The project base is ready for module work. The server wiring, storage layer,
API contract, placeholder client, and empty module routers are in place. The
authentication, trust, and frontend features can now be implemented in their
respective folders without changing the shared kickoff files.

## Tech stack

- Node.js and Express
- `@simplewebauthn/server` for passkey operations
- `otplib` and `qrcode` for TOTP enrolment and verification
- `nanoid` for identifiers and session tokens
- A local JSON file (`server/shared/data.json`) for persistent demo data

## Prerequisites

- Node.js 20 or newer
- npm
- A modern browser if you are testing passkeys

## Run locally

```bash
npm install
npm start
```

Open <http://localhost:3000>. The current client page is a placeholder until
the frontend module is implemented.

The application is configured for local development only:

| Setting | Value |
| --- | --- |
| Relying-party name | `AuthHack Demo` |
| Relying-party ID | `localhost` |
| Origin | `http://localhost:3000` |
| Port | `3000` |

## Project layout

```text
client/                         Plain browser client
  index.html                    Temporary placeholder page
server/
  app.js                        Express wiring and reset endpoint
  shared/
    config.js                   Local WebAuthn/server configuration
    db.js                       Synchronous JSON-backed shared store
    data.json                   Persisted demo users and audit records
    contracts.md                Frozen API and data-model contract
  modules/
    auth/routes.js              Authentication module router (stub)
    trust/routes.js             Trust/audit module router (stub)
authhack-implementation-plan.md Team implementation plan
```

## API

The source of truth for request and response shapes is
[server/shared/contracts.md](server/shared/contracts.md). The Express app
mounts both module routers at `/api` and includes `POST /api/reset`, which
clears the local JSON store for a fresh demo.

Planned endpoint groups are:

- Passkey registration and sign-in
- TOTP enrolment and sign-in
- Risky-action step-up checks
- Audit log retrieval, verification, and demo tampering

## Storage and reset

`server/shared/db.js` keeps the data set cached in memory and flushes it to
`server/shared/data.json` on every write. It contains users and the audit log;
sessions remain in memory only. To reset persistent demo data, send a `POST`
request to `/api/reset` or edit the JSON file while the server is stopped.

## Collaboration boundaries

To keep the implementation conflict-free, treat `server/app.js`,
`server/shared/config.js`, `server/shared/db.js`, and
`server/shared/contracts.md` as shared kickoff files. Implement the main work
inside the owned module folders:

- `server/modules/auth/` — WebAuthn, TOTP, sessions, and auth routes
- `server/modules/trust/` — risk engine, audit ledger, and trust routes
- `client/` — browser API wrapper, user interface, and styles

The complete suggested build sequence and ownership guidance are in
[authhack-implementation-plan.md](authhack-implementation-plan.md).

## Demo-only note

This repository is a hack/demo foundation, not a production authentication
service. Before any real deployment, replace the JSON store, use HTTPS and a
production RP configuration, add secure session handling, and introduce
appropriate rate limiting, monitoring, recovery, and security review.
