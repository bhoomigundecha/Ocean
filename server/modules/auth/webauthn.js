/**
 * webauthn.js
 *
 * Passkey (WebAuthn) registration and authentication.
 * Uses @simplewebauthn/server v13 (pure ESM) via dynamic import.
 *
 * Credential storage shape per contracts.md:
 *   { id: string, publicKey: string (base64url), counter: number }
 *
 * Exports:
 *   generateRegistrationOptions(username)  -> Promise<options>
 *   verifyRegistration(username, response) -> Promise<{ verified }>
 *   generateAuthenticationOptions(username)  -> Promise<options>
 *   verifyAuthentication(username, response) -> Promise<{ verified }>
 */

"use strict";

const db = require("../../shared/db");
const { RP_NAME, RP_ID, ORIGIN } = require("../../shared/config");

// ---------------------------------------------------------------------------
// Helper: lazily load @simplewebauthn/server (ESM-only in v13)
// ---------------------------------------------------------------------------
let _swa = null;
async function swa() {
  if (!_swa) {
    _swa = await import("@simplewebauthn/server");
  }
  return _swa;
}

// ---------------------------------------------------------------------------
// Helper: convert a base64url string → Uint8Array (for verifyAuthentication)
// ---------------------------------------------------------------------------
function base64urlToBuffer(b64url) {
  // Add padding if needed, swap URL-safe chars back, then decode
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLen);
  return Buffer.from(base64, "base64");
}

// ---------------------------------------------------------------------------
// Registration — Step 1: generate options
// ---------------------------------------------------------------------------

/**
 * Generate WebAuthn registration options for a user.
 * Stores the challenge on the user record so it can be verified in step 2.
 *
 * @param {string} username
 * @returns {Promise<PublicKeyCredentialCreationOptionsJSON>}
 */
async function generateRegistrationOptions(username) {
  const { generateRegistrationOptions: genOpts } = await swa();

  // Get existing credentials so we can exclude them (prevents re-registration
  // of an already-registered authenticator for this account).
  const user = db.getUser(username) || {};
  const existingCredentials = (user.credentials || []).map((c) => ({
    id: c.id,
  }));

  const options = await genOpts({
    rpName: RP_NAME,
    rpID: RP_ID,
    userName: username,
    // Tell the browser: don't offer authenticators we already know about
    excludeCredentials: existingCredentials,
    authenticatorSelection: {
      // Force platform authenticator (Windows Hello TPM, Touch ID Secure Enclave)
      // so the private key is stored in device hardware, NOT in Google Password Manager
      authenticatorAttachment: "platform",
      residentKey: "required",
      userVerification: "required",
    },
  });

  // Persist the challenge so we can verify it in step 2
  db.upsertUser(username, { currentChallenge: options.challenge });

  return options;
}

// ---------------------------------------------------------------------------
// Registration — Step 2: verify the browser's attestation response
// ---------------------------------------------------------------------------

/**
 * Verify a WebAuthn registration response and persist the new credential.
 *
 * @param {string} username
 * @param {RegistrationResponseJSON} response  — body from the browser
 * @returns {Promise<{ verified: boolean }>}
 */
async function verifyRegistration(username, response) {
  const { verifyRegistrationResponse } = await swa();

  const user = db.getUser(username);
  if (!user || !user.currentChallenge) {
    throw new Error("No pending registration challenge for user");
  }

  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: user.currentChallenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
  });

  const { verified, registrationInfo } = verification;

  if (verified && registrationInfo) {
    const { credential } = registrationInfo;

    // credential.id         — base64url string
    // credential.publicKey  — Uint8Array
    // credential.counter    — number

    // Convert Uint8Array publicKey → base64url string for JSON storage
    const publicKeyB64 = Buffer.from(credential.publicKey).toString("base64url");

    const newCred = {
      id: credential.id,
      publicKey: publicKeyB64,
      counter: credential.counter,
    };

    const existing = user.credentials || [];
    db.upsertUser(username, {
      credentials: [...existing, newCred],
      currentChallenge: null,
    });
  }

  return { verified };
}

// ---------------------------------------------------------------------------
// Authentication — Step 1: generate options
// ---------------------------------------------------------------------------

/**
 * Generate WebAuthn authentication (assertion) options.
 * Stores the challenge on the user record for step 2 verification.
 *
 * @param {string} username
 * @returns {Promise<PublicKeyCredentialRequestOptionsJSON>}
 */
async function generateAuthenticationOptions(username) {
  const { generateAuthenticationOptions: genAuthOpts } = await swa();

  const user = db.getUser(username);
  if (!user) throw new Error("User not found");

  const allowCredentials = (user.credentials || []).map((c) => ({
    id: c.id,
  }));

  const options = await genAuthOpts({
    rpID: RP_ID,
    allowCredentials,
    userVerification: "preferred",
  });

  db.upsertUser(username, { currentChallenge: options.challenge });

  return options;
}

// ---------------------------------------------------------------------------
// Authentication — Step 2: verify the browser's assertion response
// ---------------------------------------------------------------------------

/**
 * Verify a WebAuthn authentication response and update the credential counter.
 *
 * @param {string} username
 * @param {AuthenticationResponseJSON} response — body from the browser
 * @returns {Promise<{ verified: boolean }>}
 */
async function verifyAuthentication(username, response) {
  const { verifyAuthenticationResponse } = await swa();

  const user = db.getUser(username);
  if (!user || !user.currentChallenge) {
    throw new Error("No pending authentication challenge for user");
  }

  // Find the credential the browser used (matched by response.id)
  const storedCred = (user.credentials || []).find(
    (c) => c.id === response.id
  );
  if (!storedCred) {
    throw new Error("Credential not found for this user");
  }

  // Re-hydrate publicKey from base64url string → Uint8Array
  const publicKeyBuffer = base64urlToBuffer(storedCred.publicKey);

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: user.currentChallenge,
    expectedOrigin: ORIGIN,
    expectedRPID: RP_ID,
    credential: {
      id: storedCred.id,
      publicKey: new Uint8Array(publicKeyBuffer),
      counter: storedCred.counter,
    },
  });

  const { verified, authenticationInfo } = verification;

  if (verified && authenticationInfo) {
    // Update the counter to guard against cloned authenticators
    const updatedCredentials = (user.credentials || []).map((c) =>
      c.id === storedCred.id
        ? { ...c, counter: authenticationInfo.newCounter }
        : c
    );
    db.upsertUser(username, {
      credentials: updatedCredentials,
      currentChallenge: null,
    });
  }

  return { verified };
}

module.exports = {
  generateRegistrationOptions,
  verifyRegistration,
  generateAuthenticationOptions,
  verifyAuthentication,
};
