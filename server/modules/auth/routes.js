/**
 * routes.js
 *
 * Auth module Express router.
 * Wires all 6 auth endpoints defined in server/shared/contracts.md.
 *
 * Endpoints owned here:
 *   POST /api/register/passkey/options
 *   POST /api/register/passkey/verify
 *   POST /api/login/passkey/options
 *   POST /api/login/passkey/verify
 *   POST /api/register/totp
 *   POST /api/login/totp
 *
 * Audit types used: passkey_register, passkey_login, passkey_login_failed,
 *                   totp_register, totp_login, totp_login_failed,
 *                   stepup_approved, stepup_denied
 */

"use strict";

const router = require("express").Router();
const webauthn = require("./webauthn");
const totp = require("./totp");
const session = require("./session");
const biometricPasskeyRouter = require("./biometric_passkey/routes");
const db = require("../../shared/db");

router.use("/biometric-passkey", biometricPasskeyRouter);

// ---------------------------------------------------------------------------
// Audit helper — intentional single import from the trust module.
// Wrapped in try/catch so auth still works if auditLedger hasn't been
// created yet by the trust team.
// ---------------------------------------------------------------------------
let _ledger = null;
function getLedger() {
  if (_ledger) return _ledger;
  try {
    _ledger = require("../trust/auditLedger");
  } catch {
    // auditLedger not yet implemented — degrade gracefully
    _ledger = {
      append: (type, username, detail) => {
        console.warn(`[audit stub] ${type} | ${username} | ${JSON.stringify(detail)}`);
      },
    };
  }
  return _ledger;
}

function audit(type, username, detail = {}) {
  try {
    getLedger().append(type, username, detail);
  } catch (err) {
    console.error("[audit] Failed to append:", err.message);
  }
}

// ---------------------------------------------------------------------------
// POST /api/register/passkey/options
// Request:  { username }
// Response: WebAuthn PublicKeyCredentialCreationOptionsJSON
// ---------------------------------------------------------------------------
router.post("/register/passkey/options", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: "username required" });

    const options = await webauthn.generateRegistrationOptions(username);
    res.json(options);
  } catch (err) {
    console.error("[register/passkey/options]", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/register/passkey/verify
// Request:  { username, response }
// Response: { verified }
// ---------------------------------------------------------------------------
router.post("/register/passkey/verify", async (req, res) => {
  const { username, response } = req.body;
  if (!username || !response) {
    return res.status(400).json({ error: "username and response required" });
  }

  try {
    const result = await webauthn.verifyRegistration(username, response);

    if (result.verified) {
      audit("passkey_register", username, { credentialId: response.id });
    }

    res.json(result); // { verified: true/false }
  } catch (err) {
    console.error("[register/passkey/verify]", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/login/passkey/options
// Request:  { username }
// Response: WebAuthn PublicKeyCredentialRequestOptionsJSON
// ---------------------------------------------------------------------------
router.post("/login/passkey/options", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: "username required" });

    const options = await webauthn.generateAuthenticationOptions(username);
    res.json(options);
  } catch (err) {
    console.error("[login/passkey/options]", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/login/passkey/verify
// Request:  { username, response, purpose? }
// Response: { verified, token? }   — normal login
//           { verified, stepup? }  — purpose:"stepup"
// ---------------------------------------------------------------------------
router.post("/login/passkey/verify", async (req, res) => {
  const { username, response, purpose } = req.body;
  if (!username || !response) {
    return res.status(400).json({ error: "username and response required" });
  }

  try {
    const result = await webauthn.verifyAuthentication(username, response);

    if (!result.verified) {
      audit("passkey_login_failed", username, { purpose });
      return res.status(401).json({ verified: false, error: "Verification failed" });
    }

    // Step-up flow: just confirm verification, no new session
    if (purpose === "stepup") {
      audit("stepup_approved", username, { method: "passkey" });
      return res.json({ verified: true, stepup: true });
    }

    // Normal login: create a session and return the token
    const token = await session.createSession(username, req);
    audit("passkey_login", username, { credentialId: response.id });
    res.json({ verified: true, token });
  } catch (err) {
    console.error("[login/passkey/verify]", err);
    audit("passkey_login_failed", username, { error: err.message });
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/register/totp
// Request:  { username }
// Response: { secret, qr }
// ---------------------------------------------------------------------------
router.post("/register/totp", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: "username required" });

    const result = await totp.registerTotp(username);
    audit("totp_register", username, {});
    res.json(result); // { secret, qr }
  } catch (err) {
    console.error("[register/totp]", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/login/totp
// Request:  { username, code, purpose? }
// Response: { verified, token? }   — normal login
//           { verified, stepup? }  — purpose:"stepup"
// ---------------------------------------------------------------------------
router.post("/login/totp", async (req, res) => {
  const { username, code, purpose } = req.body;
  if (!username || !code) {
    return res.status(400).json({ error: "username and code required" });
  }

  try {
    const verified = totp.verifyTotp(username, code);

    if (!verified) {
      audit("totp_login_failed", username, { purpose });
      return res.status(401).json({ verified: false, error: "Invalid TOTP code" });
    }

    // Step-up flow: just confirm verification, no new session
    if (purpose === "stepup") {
      audit("stepup_approved", username, { method: "totp" });
      return res.json({ verified: true, stepup: true });
    }

    // Normal login: create a session and return the token
    const token = await session.createSession(username, req);
    audit("totp_login", username, {});
    res.json({ verified: true, token });
  } catch (err) {
    console.error("[login/totp]", err);
    audit("totp_login_failed", username, { error: err.message });
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// GET /api/users
// Response: Array of User objects
// ---------------------------------------------------------------------------
router.get("/users", (req, res) => {
  try {
    const users = db.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error("[GET /api/users]", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/users
// Request:  { username, name, role, department }
// Response: The created User object
// ---------------------------------------------------------------------------
router.post("/users", (req, res) => {
  try {
    const { username, name, role, department } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username is required" });
    }
    
    // Check if user already exists
    const existing = db.getUser(username);
    if (existing) {
      return res.status(400).json({ error: "User already exists" });
    }

    const newUser = db.upsertUser(username, {
      name,
      role,
      department,
      trustScore: 90, // default trust score
      status: "active",
      credentials: [],
      totpSecret: null,
      lastLogin: new Date().toISOString()
    });

    audit("user_created", username, { name, role, department });
    res.status(201).json(newUser);
  } catch (err) {
    console.error("[POST /api/users]", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
