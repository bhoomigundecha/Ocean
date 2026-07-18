/**
 * totp.js
 *
 * TOTP (Time-based One-Time Password) registration and verification.
 * Uses otplib v13 standalone API (generateSecret, generateURI, verifySync).
 * Uses qrcode to render the otpauth URI as a base64 PNG data URL.
 *
 * Exports:
 *   registerTotp(username) -> Promise<{ secret, qr }>
 *   verifyTotp(username, code) -> boolean
 */

"use strict";

// otplib v13 exports standalone functions — the authenticator singleton was removed.
const { generateSecret, generateURI, verifySync } = require("otplib");
const QRCode = require("qrcode");
const db = require("../../shared/db");
const { RP_NAME } = require("../../shared/config");

/**
 * Generate a new TOTP secret for a user, persist it, and return a QR code.
 *
 * @param {string} username
 * @returns {Promise<{ secret: string, qr: string }>}
 *   secret — the raw base32 TOTP secret (display to user for manual entry)
 *   qr     — data URL (image/png;base64) of the QR code the user scans
 */
async function registerTotp(username) {
  // 1. Generate a cryptographically random base32 TOTP secret
  const secret = generateSecret();

  // 2. Build an otpauth:// URI that authenticator apps understand
  //    label = "issuer:username" is the standard display format
  const uri = generateURI({
    type: "totp",
    issuer: RP_NAME,
    label: username,   // NOTE: param is 'label' not 'accountName' in v13
    secret,
  });

  // 3. Render the URI as a base64 PNG data URL
  const qr = await QRCode.toDataURL(uri);

  // 4. Persist the secret on the user record
  db.upsertUser(username, { totpSecret: secret });

  return { secret, qr };
}

/**
 * Verify a TOTP code submitted by the user against their stored secret.
 * verifySync applies a built-in ±1 step window (~30 seconds each side).
 *
 * @param {string} username
 * @param {string} code  — 6-digit code from the authenticator app
 * @returns {boolean}
 */
function verifyTotp(username, code) {
  const user = db.getUser(username);
  if (!user || !user.totpSecret) return false;

  try {
    const result = verifySync({ token: code, secret: user.totpSecret, type: "totp" });
    // verifySync returns { valid, delta, epoch, timeStep } or throws
    return result.valid === true;
  } catch {
    return false;
  }
}

module.exports = { registerTotp, verifyTotp };
