<div align="center">

# Ocean Bank Trust Platform

### Passwordless, risk-aware authentication and authorization for a bank's internal staff

Passkeys and TOTP for sign-in, a configurable trust engine that scores every login, step-up checks for risky actions, and a tamper-evident audit log. All of it is managed from one admin console.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![WebAuthn](https://img.shields.io/badge/Auth-WebAuthn%20Passkeys-4285F4)

</div>

---

## Screenshots

**Dashboard.** Auth requests, blocked logins, PAM sessions and trust distribution at a glance.
![Dashboard](docs/screenshots/dashboard.jpg)

**Trust Policy Studio.** Admins turn trust signals on and off, set their weights, and test a policy live in the trust simulator.
![Trust Policy Studio](docs/screenshots/trust-policy.jpg)

<table>
  <tr>
    <td><img src="docs/screenshots/login.jpg" alt="Sign in"/><br/><sub><b>Sign in.</b> Email, or a passkey through WebAuthn</sub></td>
    <td><img src="docs/screenshots/access-center.jpg" alt="Access Center"/><br/><sub><b>Access Center.</b> Roles, privileges, approval workflows and PAM sessions</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/analytics.jpg" alt="Analytics"/><br/><sub><b>Analytics.</b> Trust score trends, scores by department, risk trends</sub></td>
    <td><img src="docs/screenshots/sdk.jpg" alt="SDK and API"/><br/><sub><b>SDK & API.</b> API keys, OAuth clients, webhooks and code samples</sub></td>
  </tr>
</table>

---

## What it does

| Area | What it does |
|---|---|
| **Passwordless sign-in** | WebAuthn passkeys (`@simplewebauthn`) with TOTP as a fallback (`otplib`, QR enrolment) |
| **Trust engine** | Scores every login on configurable signals: trusted device, known location, VPN, business hours, normal behaviour. Each company can set its own weights and decision rules |
| **Step-up for risky actions** | High-value actions, like a large wire transfer, trigger a re-check against the trust score |
| **Tamper-evident audit log** | Each audit entry is SHA-256 hash-chained to the previous one. `GET /api/audit/verify` detects any edit |
| **Admin console** | Users and trust profiles, roles and privileges, approval workflows, PAM sessions, analytics, and SDK / API key management |

---

## Frontend

The admin console is a **Next.js App Router app written in TypeScript**, with 9 routes and about 7.6k lines.

- **Design system.** Tailwind with a custom dark theme, `class-variance-authority` variants, and shared components: `Button`, `Badge`, `Tabs`, `Modal`, `Drawer`, `Table`, `EmptyState` and loading skeletons.
- **Data-heavy views.** A reusable `Table` component with search and filters (users, audit logs, expandable audit rows), and eight Recharts charts across the dashboard and analytics pages.
- **Auth flow.** `@simplewebauthn/browser` passkey ceremony, a session token in an auth context, and a typed API client (`lib/api-client.ts`) for every backend call.
- **Interactive pieces.** The trust simulator recalculates a score live as signals are toggled. The user "trust passport" side drawer and the tabbed Access Center are built from the same components.
- **Motion.** Framer Motion entrance animations on cards and panels.

**Data sources:** sign-in, users, audit logs and trust evaluation call the Express API. The dashboard, analytics, access center and SDK pages run on seeded sample data (`lib/mock-data.ts`) for the demo.

---

## Architecture

```
Next.js admin console (port 3001)
        │  REST + session token
        ▼
Express API (port 8000)
   ├── auth/    passkeys (WebAuthn), TOTP, sessions, users
   ├── trust/   trust engine, policies, risky-action step-up
   └── audit/   SHA-256 hash-chained ledger + verification
        │
        ▼
     SQLite
```

The trust engine is a standalone module with its own documentation: [`server/modules/trust/README.md`](server/modules/trust/README.md).

---

## Running locally

Requires Node.js 20+.

```bash
git clone https://github.com/bhoomigundecha/Ocean.git
cd Ocean

# Terminal 1: API on http://localhost:8000
npm install
npm start

# Terminal 2: admin console on http://localhost:3001
cd frontend
npm install
npm run dev
```

Open http://localhost:3001 and sign in with a demo user, such as `sarah.chen@oceanbank.com` (Branch Manager) or `james.wilson@oceanbank.com` (Security Officer). Passkeys only work on `localhost` or over HTTPS.

---

## Project structure

```
Ocean/
├── frontend/              # Next.js + TypeScript admin console
│   ├── app/               # dashboard, trust-policy, access-center, users, audit, analytics, sdk, settings
│   ├── components/        # ui/, cards/, charts/, analytics/, authorization/, trust/, users/, layout/
│   ├── lib/               # api-client.ts, auth-context.tsx, mock-data.ts
│   └── types/             # shared TypeScript types
└── server/
    ├── app.js             # Express wiring
    ├── shared/            # config, SQLite store, API contract (contracts.md)
    └── modules/
        ├── auth/          # passkeys, TOTP, sessions, users
        └── trust/         # trust engine, policies, audit ledger
```

---

