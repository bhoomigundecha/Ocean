# Biometric Passkey SDK

A self-contained, SDK-style authentication module built on WebAuthn. Devices
create hardware-bound key pairs during enrollment. Authentication issues a
short-lived **swipe task** — the browser asks the OS for a biometric/PIN
check, which unlocks the private key, which signs the challenge. The server
verifies the signature and creates a session. The private key **never**
leaves the device.

## Quick Start (3 lines)

### Server

```js
const biometricPasskey = require("./modules/auth/biometric_passkey");

// Mount all routes under /api/biometric-passkey/*
app.use("/api", biometricPasskey.createMiddleware());

// (Optional) Listen to lifecycle events
biometricPasskey.on("auth:completed", ({ username }) => {
  console.log(username, "authenticated via biometric passkey");
});
```

### Browser

```html
<script src="/api/biometric-passkey/sdk.js"></script>
<script>
  const auth = BiometricPasskey.createClient({ apiBase: "/api" });

  // Register a new device (triggers biometric enrollment)
  await auth.registerDevice({ username: "ada", deviceName: "Ada's laptop" });

  // Log in (triggers biometric swipe task)
  const { token } = await auth.authenticate({
    username: "ada",
    onTask(task) {
      console.log("Swipe to unlock:", task.message);
    },
  });

  // Session is now active
  console.log(auth.isAuthenticated()); // true
  console.log(auth.getUser());         // "ada"
</script>
```

---

## How It Works

```
┌──────────┐         ┌──────────┐         ┌──────────────────┐
│  Browser  │         │  Server  │         │  OS Authenticator │
└────┬─────┘         └────┬─────┘         └────────┬─────────┘
     │  POST /devices/options   │                    │
     │ ─────────────────────────>│                    │
     │  { registration options } │                    │
     │ <─────────────────────────│                    │
     │                           │                    │
     │  navigator.credentials.create()  ──────────────>│
     │                           │   Biometric/PIN    │
     │  { attestation }         <──────────────────────│
     │                           │  Private key stored │
     │  POST /devices/verify     │  in hardware        │
     │ ─────────────────────────>│                     │
     │  { verified, device }     │                     │
     │ <─────────────────────────│                     │
     │                           │                     │
     ╞══════════ LOGIN ══════════╡                     │
     │                           │                     │
     │  POST /authentication/tasks                     │
     │ ─────────────────────────>│                     │
     │  { locked task + options }│                     │
     │ <─────────────────────────│                     │
     │                           │                     │
     │  navigator.credentials.get()  ─────────────────>│
     │                           │  Biometric/PIN      │
     │  { signed assertion }    <──────────────────────│
     │                           │  Private key signs   │
     │  POST /tasks/:id/verify   │  the challenge      │
     │ ─────────────────────────>│                     │
     │  { verified, token }      │                     │
     │ <─────────────────────────│                     │
```

---

## Server API

### Middleware

| Export | Description |
|---|---|
| `createMiddleware(options?)` | Returns an Express router mounting all biometric passkey routes |
| `requireBiometricAuth()` | Middleware that enforces a valid session on any route |
| `withStepUp(purpose?)` | Middleware that forces a biometric re-auth before proceeding |

### Service Functions

| Function | Description |
|---|---|
| `beginDeviceRegistration({ username, deviceName })` | Start passkey enrollment |
| `completeDeviceRegistration({ username, response })` | Verify and store the credential |
| `createAuthenticationTask({ username, purpose? })` | Issue a locked swipe task |
| `completeAuthenticationTask({ username, taskId, response })` | Verify the signed assertion |
| `listDevices(username)` | List all registered devices |
| `revokeDevice(username, credentialId, options?)` | Revoke a device |
| `getAuthenticationStatus(username)` | Check registration status |

### Events

| Event | Payload |
|---|---|
| `device:registered` | `{ username, device: { id, name, createdAt } }` |
| `device:revoked` | `{ username, credentialId }` |
| `auth:task_created` | `{ username, taskId, purpose, expiresAt }` |
| `auth:completed` | `{ username, taskId, purpose, deviceId }` |
| `auth:failed` | `{ username, taskId, code, message }` |
| `session:created` | `{ username, token }` |
| `session:destroyed` | `{ username, token }` |

---

## REST Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/biometric-passkey/devices/options` | — | Start device enrollment |
| POST | `/biometric-passkey/devices/verify` | — | Verify and save credential |
| GET | `/biometric-passkey/devices` | Bearer | List registered devices |
| DELETE | `/biometric-passkey/devices/:credentialId` | Bearer | Revoke a device |
| POST | `/biometric-passkey/authentication/tasks` | — | Issue a locked swipe task |
| POST | `/biometric-passkey/authentication/tasks/:taskId/verify` | — | Verify biometric assertion, create session |
| GET | `/biometric-passkey/status?username=X` | — | Check registration status |
| POST | `/biometric-passkey/logout` | Bearer | Destroy session |
| GET | `/biometric-passkey/sdk.js` | — | Serve browser SDK |

---

## Browser SDK Reference

### `BiometricPasskey.createClient(options?)`

Creates a new client instance.

| Option | Default | Description |
|---|---|---|
| `apiBase` | `"/api"` | Base path for all API calls |
| `tokenStorageKey` | `"bp_token"` | sessionStorage key for token persistence (`null` to disable) |
| `autoAttachToken` | `true` | Auto-attach bearer token on SDK requests |

### Client Methods

| Method | Description |
|---|---|
| `registerDevice({ username, deviceName? })` | Enroll a new device |
| `authenticate({ username, purpose?, onTask?, timeout? })` | Full login flow |
| `listDevices()` | List devices (requires auth) |
| `revokeDevice(credentialId, { force? })` | Revoke a device (requires auth) |
| `getStatus(username)` | Check if user has registered devices |
| `logout()` | Destroy session and clear state |
| `isAuthenticated()` | `true` if a session token exists |
| `getToken()` | Current bearer token or `null` |
| `getUser()` | Current username or `null` |
| `authenticatedFetch(url, options?)` | `fetch()` with bearer token attached |

### Client Events

```js
auth.on("registered", ({ username, device }) => { ... });
auth.on("authenticated", ({ username, task, token }) => { ... });
auth.on("logout", ({ username }) => { ... });
auth.on("error", ({ path, error }) => { ... });
```

### Static

| Method | Description |
|---|---|
| `BiometricPasskey.isSupported()` | `true` if this browser supports passkeys |

---

## Configuration

The WebAuthn `userVerification` requirement is set to `"required"` for both
enrollment and authentication. The OS decides whether to use a fingerprint,
face scan, or device PIN — that decision is correctly owned by the device,
not by the server or JavaScript.

Relying party details are read from `server/shared/config.js`:
- `RP_NAME` — display name shown in the biometric prompt
- `RP_ID` — the domain (e.g., `"localhost"`)
- `ORIGIN` — the full origin (e.g., `"http://localhost:3000"`)
