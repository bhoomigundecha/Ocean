"use strict";

const express = require("express");
const session = require("../session");
const passkey = require("./service");
const biometricRoutes = require("./routes");

/**
 * Creates a pre-configured Express router that mounts every biometric-passkey
 * endpoint under a single prefix. Drop-in integration for any Express app:
 *
 *   const { createMiddleware } = require("./biometric_passkey");
 *   app.use("/auth", createMiddleware());
 *
 * All passkey routes will be available under /auth/biometric-passkey/*.
 *
 * @param {object} [options]
 * @param {string} [options.prefix="/biometric-passkey"] — route prefix
 * @returns {express.Router}
 */
function createMiddleware({ prefix = "/biometric-passkey" } = {}) {
  const router = express.Router();
  router.use(prefix, biometricRoutes);
  return router;
}

/**
 * Express middleware that enforces a valid biometric-passkey session.
 * Identical to session.requireSession — provided here so SDK consumers
 * don't need to import from a separate file.
 *
 *   app.get("/protected", requireBiometricAuth(), (req, res) => {
 *     res.json({ user: req.username });
 *   });
 */
function requireBiometricAuth() {
  return session.requireSession;
}

/**
 * Express middleware that forces a step-up re-authentication.
 *
 * When attached to a route, it checks whether the request carries a
 * `x-stepup-verified: true` header (set by the browser SDK after a
 * successful step-up swipe). If not, it responds with 403 and a JSON
 * body telling the client to trigger a biometric step-up.
 *
 *   app.post("/transfer", requireBiometricAuth(), withStepUp("transfer"), handler);
 *
 * @param {string} [purpose="stepup"] — the purpose string for the auth task
 */
function withStepUp(purpose = "stepup") {
  return (req, res, next) => {
    const verified = req.headers["x-stepup-verified"];
    if (verified === "true") {
      return next();
    }
    return res.status(403).json({
      requiresStepUp: true,
      purpose,
      message: "This action requires biometric step-up authentication.",
      hint: "Create an authentication task with purpose='" + purpose + "', complete the biometric swipe, then retry with x-stepup-verified: true header.",
    });
  };
}

module.exports = { createMiddleware, requireBiometricAuth, withStepUp };
