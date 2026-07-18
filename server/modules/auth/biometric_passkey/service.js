"use strict";

const crypto = require("crypto");
const db = require("../../../shared/db");
const { RP_ID, RP_NAME, ORIGIN } = require("../../../shared/config");
const { emit } = require("./events");

const TASK_TTL_MS = 2 * 60 * 1000;
const REGISTRATION_TTL_MS = 5 * 60 * 1000;

// ---------------------------------------------------------------------------
// Error class
// ---------------------------------------------------------------------------

class BiometricPasskeyError extends Error {
  constructor(message, status = 400, code = "BIOMETRIC_PASSKEY_ERROR") {
    super(message);
    this.name = "BiometricPasskeyError";
    this.status = status;
    this.code = code;
  }
}

// ---------------------------------------------------------------------------
// Lazy ESM import for @simplewebauthn/server
// ---------------------------------------------------------------------------

let simpleWebAuthn;
async function getSimpleWebAuthn() {
  if (!simpleWebAuthn) {
    simpleWebAuthn = await import("@simplewebauthn/server");
  }
  return simpleWebAuthn;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function base64urlToBuffer(value) {
  return Buffer.from(value, "base64url");
}

function getPasskeyData(user) {
  return user && user.biometricPasskey ? user.biometricPasskey : { devices: [] };
}

function assertUsername(username) {
  if (typeof username !== "string" || username.trim().length === 0) {
    throw new BiometricPasskeyError("username is required", 400, "USERNAME_REQUIRED");
  }
  return username.trim();
}

function assertFresh(pending, message, code) {
  if (!pending || !pending.expiresAt || new Date(pending.expiresAt).getTime() <= Date.now()) {
    throw new BiometricPasskeyError(message, 410, code);
  }
}

function toCredential(device) {
  return {
    id: device.id,
    publicKey: new Uint8Array(base64urlToBuffer(device.publicKey)),
    counter: device.counter,
    transports: device.transports,
  };
}

function toAllowedCredential(device) {
  return {
    id: device.id,
    transports: device.transports,
  };
}

function taskView(task) {
  return {
    id: task.id,
    type: "swipe",
    status: "locked",
    message: "Swipe/confirm on this device to unlock the authentication task.",
    purpose: task.purpose,
    expiresAt: task.expiresAt,
  };
}

// ---------------------------------------------------------------------------
// Device registration
// ---------------------------------------------------------------------------

/**
 * Starts platform-authenticator enrollment. The device's authenticator creates
 * the key pair; its private key never enters this process or the JSON store.
 */
async function beginDeviceRegistration({ username, deviceName }) {
  const cleanUsername = assertUsername(username);
  const { generateRegistrationOptions } = await getSimpleWebAuthn();
  const user = db.getUser(cleanUsername) || { username: cleanUsername };
  const passkey = getPasskeyData(user);
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: RP_ID,
    userName: cleanUsername,
    excludeCredentials: passkey.devices.map(toAllowedCredential),
    authenticatorSelection: {
      // A platform passkey is local to the user's biometric/PIN protected device.
      authenticatorAttachment: "platform",
      residentKey: "required",
      requireResidentKey: true,
      userVerification: "required",
    },
    attestationType: "none",
  });

  const pendingRegistration = {
    challenge: options.challenge,
    deviceName: typeof deviceName === "string" ? deviceName.slice(0, 100) : null,
    expiresAt: new Date(Date.now() + REGISTRATION_TTL_MS).toISOString(),
  };

  db.upsertUser(cleanUsername, {
    biometricPasskey: { ...passkey, pendingRegistration },
  });

  return {
    options,
    enrollment: {
      expiresAt: pendingRegistration.expiresAt,
      message: "Your device will create and retain a hardware-protected private key.",
    },
  };
}

async function completeDeviceRegistration({ username, response }) {
  const cleanUsername = assertUsername(username);
  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  assertFresh(
    passkey.pendingRegistration,
    "No active device-registration request was found",
    "REGISTRATION_EXPIRED"
  );

  const { verifyRegistrationResponse } = await getSimpleWebAuthn();
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: passkey.pendingRegistration.challenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
      requireUserVerification: true,
    });
  } catch (error) {
    throw new BiometricPasskeyError(error.message, 401, "REGISTRATION_REJECTED");
  }

  if (!verification.verified || !verification.registrationInfo) {
    throw new BiometricPasskeyError("Device registration could not be verified", 401, "REGISTRATION_REJECTED");
  }

  const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
  const existingDevice = passkey.devices.find((device) => device.id === credential.id);
  const device = {
    id: credential.id,
    publicKey: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter,
    transports: Array.isArray(response.response && response.response.transports)
      ? response.response.transports
      : [],
    name: passkey.pendingRegistration.deviceName || "This device",
    deviceType: credentialDeviceType,
    backedUp: credentialBackedUp,
    createdAt: existingDevice ? existingDevice.createdAt : new Date().toISOString(),
    lastUsedAt: null,
  };

  const devices = existingDevice
    ? passkey.devices.map((item) => (item.id === credential.id ? device : item))
    : [...passkey.devices, device];
  db.upsertUser(cleanUsername, {
    biometricPasskey: { devices, pendingRegistration: null, pendingTask: null },
  });

  const result = {
    verified: true,
    device: { id: device.id, name: device.name, createdAt: device.createdAt },
  };

  // Emit SDK event
  emit("device:registered", { username: cleanUsername, device: result.device });

  return result;
}

// ---------------------------------------------------------------------------
// Authentication task (swipe-to-unlock)
// ---------------------------------------------------------------------------

/**
 * Creates a short-lived, server-locked authentication task. A successful
 * WebAuthn assertion is the only operation that unlocks it: the authenticator
 * first enforces local biometric/PIN verification, then signs this task's
 * challenge with its non-exportable private key.
 */
async function createAuthenticationTask({ username, purpose = "login" }) {
  const cleanUsername = assertUsername(username);
  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  if (!user || passkey.devices.length === 0) {
    throw new BiometricPasskeyError("No biometric passkey device is registered", 404, "DEVICE_NOT_FOUND");
  }

  const { generateAuthenticationOptions } = await getSimpleWebAuthn();
  const options = await generateAuthenticationOptions({
    rpID: RP_ID,
    allowCredentials: passkey.devices.map(toAllowedCredential),
    userVerification: "required",
  });
  const task = {
    id: crypto.randomUUID(),
    challenge: options.challenge,
    purpose: typeof purpose === "string" && purpose ? purpose.slice(0, 64) : "login",
    expiresAt: new Date(Date.now() + TASK_TTL_MS).toISOString(),
  };

  db.upsertUser(cleanUsername, {
    biometricPasskey: { ...passkey, pendingTask: task },
  });

  // Emit SDK event
  emit("auth:task_created", {
    username: cleanUsername,
    taskId: task.id,
    purpose: task.purpose,
    expiresAt: task.expiresAt,
  });

  return { task: taskView(task), options };
}

async function completeAuthenticationTask({ username, taskId, response }) {
  const cleanUsername = assertUsername(username);
  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  const task = passkey.pendingTask;
  assertFresh(task, "This authentication task has expired", "TASK_EXPIRED");
  if (typeof taskId !== "string" || task.id !== taskId) {
    throw new BiometricPasskeyError("This authentication task is not valid", 401, "TASK_MISMATCH");
  }

  const device = passkey.devices.find((item) => item.id === response.id);
  if (!device) {
    throw new BiometricPasskeyError("The responding device is not registered", 401, "DEVICE_NOT_FOUND");
  }

  const { verifyAuthenticationResponse } = await getSimpleWebAuthn();
  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: task.challenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
      credential: toCredential(device),
      requireUserVerification: true,
    });
  } catch (error) {
    emit("auth:failed", { username: cleanUsername, taskId: task.id, code: "TASK_UNLOCK_REJECTED", message: error.message });
    throw new BiometricPasskeyError(error.message, 401, "TASK_UNLOCK_REJECTED");
  }

  if (!verification.verified || !verification.authenticationInfo) {
    emit("auth:failed", { username: cleanUsername, taskId: task.id, code: "TASK_UNLOCK_REJECTED", message: "Verification failed" });
    throw new BiometricPasskeyError("The authentication task was not unlocked", 401, "TASK_UNLOCK_REJECTED");
  }

  const devices = passkey.devices.map((item) =>
    item.id === device.id
      ? { ...item, counter: verification.authenticationInfo.newCounter, lastUsedAt: new Date().toISOString() }
      : item
  );
  db.upsertUser(cleanUsername, {
    biometricPasskey: { ...passkey, devices, pendingTask: null },
  });

  const result = {
    verified: true,
    task: { id: task.id, status: "unlocked", purpose: task.purpose },
    device: { id: device.id, name: device.name },
  };

  // Emit SDK event
  emit("auth:completed", {
    username: cleanUsername,
    taskId: task.id,
    purpose: task.purpose,
    deviceId: device.id,
  });

  return result;
}

// ---------------------------------------------------------------------------
// Device management
// ---------------------------------------------------------------------------

/**
 * List all registered biometric passkey devices for a user.
 * Returns safe metadata only — never exposes public keys.
 */
function listDevices(username) {
  const cleanUsername = assertUsername(username);
  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  return passkey.devices.map((device) => ({
    id: device.id,
    name: device.name,
    deviceType: device.deviceType || "unknown",
    backedUp: device.backedUp || false,
    createdAt: device.createdAt,
    lastUsedAt: device.lastUsedAt,
  }));
}

/**
 * Revoke (delete) a registered device by credential ID.
 * The user must have at least one remaining device after revocation,
 * unless `force` is true.
 */
function revokeDevice(username, credentialId, { force = false } = {}) {
  const cleanUsername = assertUsername(username);
  if (typeof credentialId !== "string" || credentialId.length === 0) {
    throw new BiometricPasskeyError("credentialId is required", 400, "CREDENTIAL_ID_REQUIRED");
  }

  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  const deviceIndex = passkey.devices.findIndex((d) => d.id === credentialId);
  if (deviceIndex === -1) {
    throw new BiometricPasskeyError("Device not found", 404, "DEVICE_NOT_FOUND");
  }

  if (!force && passkey.devices.length <= 1) {
    throw new BiometricPasskeyError(
      "Cannot revoke the last registered device. Use force=true to override.",
      409,
      "LAST_DEVICE"
    );
  }

  const devices = passkey.devices.filter((d) => d.id !== credentialId);
  db.upsertUser(cleanUsername, {
    biometricPasskey: { ...passkey, devices },
  });

  emit("device:revoked", { username: cleanUsername, credentialId });

  return { revoked: true, credentialId, remainingDevices: devices.length };
}

/**
 * Check whether a user has any registered biometric passkey device.
 */
function getAuthenticationStatus(username) {
  const cleanUsername = assertUsername(username);
  const user = db.getUser(cleanUsername);
  const passkey = getPasskeyData(user);
  return {
    username: cleanUsername,
    registered: passkey.devices.length > 0,
    deviceCount: passkey.devices.length,
    hasPendingTask: !!(passkey.pendingTask && new Date(passkey.pendingTask.expiresAt).getTime() > Date.now()),
  };
}

module.exports = {
  BiometricPasskeyError,
  beginDeviceRegistration,
  completeDeviceRegistration,
  createAuthenticationTask,
  completeAuthenticationTask,
  listDevices,
  revokeDevice,
  getAuthenticationStatus,
};
