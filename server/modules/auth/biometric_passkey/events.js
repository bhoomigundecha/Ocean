"use strict";

const { EventEmitter } = require("events");

/**
 * Singleton event bus for the biometric passkey SDK.
 *
 * Events emitted:
 *   device:registered       { username, device: { id, name, createdAt } }
 *   device:revoked          { username, credentialId }
 *   auth:task_created       { username, taskId, purpose, expiresAt }
 *   auth:completed          { username, taskId, purpose, deviceId }
 *   auth:failed             { username, taskId, code, message }
 *   session:created         { username, token }
 *   session:destroyed       { username, token }
 *
 * Usage:
 *   const { emitter } = require("./events");
 *   emitter.on("auth:completed", ({ username, taskId }) => { ... });
 */

const emitter = new EventEmitter();

// Prevent memory-leak warnings when many listeners are attached by SDK consumers.
emitter.setMaxListeners(50);

/**
 * Safe emit — swallows listener exceptions so an external hook can never
 * crash the auth pipeline.
 */
function emit(event, payload) {
  try {
    emitter.emit(event, payload);
  } catch (err) {
    console.error(`[biometric-passkey] event listener error on "${event}":`, err.message);
  }
}

module.exports = { emitter, emit };
