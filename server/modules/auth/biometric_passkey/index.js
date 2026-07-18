"use strict";

/**
 * Biometric Passkey SDK — Entry Point
 *
 * Usage (3-line integration):
 *
 *   const biometricPasskey = require("./modules/auth/biometric_passkey");
 *   app.use("/api", biometricPasskey.createMiddleware());
 *   biometricPasskey.on("auth:completed", ({ username }) => console.log(username, "authenticated"));
 *
 * Browser side:
 *
 *   <script src="/api/biometric-passkey/sdk.js"></script>
 *   <script>
 *     const auth = BiometricPasskey.createClient({ apiBase: "/api" });
 *     await auth.registerDevice({ username: "ada" });
 *     const { token } = await auth.authenticate({ username: "ada" });
 *   </script>
 */

const service = require("./service");
const { emitter, emit } = require("./events");
const { createMiddleware, requireBiometricAuth, withStepUp } = require("./middleware");

module.exports = {
  // ---- Middleware (drop-in Express integration) ----
  createMiddleware,
  requireBiometricAuth,
  withStepUp,

  // ---- Service functions (programmatic use) ----
  beginDeviceRegistration: service.beginDeviceRegistration,
  completeDeviceRegistration: service.completeDeviceRegistration,
  createAuthenticationTask: service.createAuthenticationTask,
  completeAuthenticationTask: service.completeAuthenticationTask,
  listDevices: service.listDevices,
  revokeDevice: service.revokeDevice,
  getAuthenticationStatus: service.getAuthenticationStatus,

  // ---- Error class ----
  BiometricPasskeyError: service.BiometricPasskeyError,

  // ---- Events (subscribe to lifecycle hooks) ----
  on: (event, listener) => emitter.on(event, listener),
  once: (event, listener) => emitter.once(event, listener),
  off: (event, listener) => emitter.off(event, listener),
  emitter,
};
