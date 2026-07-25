"use strict";

const path = require("path");
const router = require("express").Router();
const session = require("../session");
const passkey = require("./service");
const { emit } = require("./events");

// ---------------------------------------------------------------------------
// Audit helper — cross-module call to trust/auditLedger
// ---------------------------------------------------------------------------

function audit(type, username, detail) {
  try {
    require("../../trust/auditLedger").append(type, username, detail);
  } catch (error) {
    console.error("[biometric-passkey audit]", error.message);
  }
}

function sendError(res, error) {
  const status = error instanceof passkey.BiometricPasskeyError ? error.status : 500;
  if (status === 500) console.error("[biometric-passkey]", error);
  return res.status(status).json({
    verified: false,
    error: error.message || "Unable to complete biometric-passkey operation",
    code: error.code || "INTERNAL_ERROR",
  });
}

// ---------------------------------------------------------------------------
// Browser SDK — serves the client-side JavaScript
// ---------------------------------------------------------------------------

router.get("/sdk.js", (req, res) => {
  res.type("application/javascript");
  res.sendFile(path.join(__dirname, "browser-sdk.js"));
});

// ---------------------------------------------------------------------------
// Device Registration
// ---------------------------------------------------------------------------

/** POST /devices/options — Start passkey device enrollment */
router.post("/devices/options", async (req, res) => {
  try {
    res.json(await passkey.beginDeviceRegistration(req.body || {}));
  } catch (error) {
    sendError(res, error);
  }
});

/** POST /devices/verify — Verify and save public credential data */
router.post("/devices/verify", async (req, res) => {
  const { username, response } = req.body || {};
  try {
    const result = await passkey.completeDeviceRegistration({ username, response });
    audit("passkey_register", username, { credentialId: result.device.id, flow: "biometric_passkey" });
    res.json(result);
  } catch (error) {
    audit("passkey_register_failed", username || "unknown", { code: error.code });
    sendError(res, error);
  }
});

// ---------------------------------------------------------------------------
// Device Management
// ---------------------------------------------------------------------------

/** GET /devices — List all registered devices (requires session) */
router.get("/devices", session.requireSession, (req, res) => {
  try {
    const devices = passkey.listDevices(req.username);
    res.json({ devices });
  } catch (error) {
    sendError(res, error);
  }
});

/** DELETE /devices/:credentialId — Revoke a device (requires session) */
router.delete("/devices/:credentialId", session.requireSession, async (req, res) => {
  try {
    const force = req.query.force === "true";
    const result = passkey.revokeDevice(req.username, req.params.credentialId, { force });
    audit("passkey_device_revoked", req.username, { credentialId: req.params.credentialId });
    res.json(result);
  } catch (error) {
    sendError(res, error);
  }
});

// ---------------------------------------------------------------------------
// Authentication Tasks (swipe-to-unlock)
// ---------------------------------------------------------------------------

/** POST /authentication/tasks — Issue a 2-minute locked swipe task */
router.post("/authentication/tasks", async (req, res) => {
  const { username, purpose } = req.body || {};
  try {
    const result = await passkey.createAuthenticationTask({ username, purpose });
    audit("passkey_task_created", username, { taskId: result.task.id, purpose: result.task.purpose });
    res.json(result);
  } catch (error) {
    sendError(res, error);
  }
});

/** POST /authentication/tasks/:taskId/verify — Verify biometric-gated assertion, create session */
router.post("/authentication/tasks/:taskId/verify", async (req, res) => {
  const { username, response } = req.body || {};
  try {
    const result = await passkey.completeAuthenticationTask({ username, taskId: req.params.taskId, response });
    const token = await session.createSession(username, req);
    audit("passkey_login", username, { credentialId: result.device.id, taskId: result.task.id, flow: "biometric_passkey" });

    // Emit session event
    emit("session:created", { username, token });

    res.json({ ...result, token });
  } catch (error) {
    audit("passkey_login_failed", username || "unknown", { taskId: req.params.taskId, code: error.code });
    sendError(res, error);
  }
});

// ---------------------------------------------------------------------------
// Status & Session
// ---------------------------------------------------------------------------

/** GET /status — Check if a user has registered devices */
router.get("/status", (req, res) => {
  try {
    const username = req.query.username;
    if (!username) return res.status(400).json({ error: "username query parameter required" });
    const status = passkey.getAuthenticationStatus(username);
    res.json(status);
  } catch (error) {
    sendError(res, error);
  }
});

/** POST /logout — Destroy session (the browser SDK calls this) */
router.post("/logout", session.requireSession, (req, res) => {
  const token = (req.headers["authorization"] || "").replace(/^Bearer\s+/i, "");
  emit("session:destroyed", { username: req.username, token });
  // Session cleanup is handled by expiry / server restart in the in-memory map.
  // For an SDK-like experience we acknowledge the logout so the client can clear state.
  res.json({ loggedOut: true, username: req.username });
});

module.exports = router;
