/**
 * session.js
 *
 * In-memory session store: Map<token, username>.
 * Sessions are intentionally non-persistent — they vanish on server restart.
 *
 * Exports:
 *   createSession(username) -> Promise<token>
 *   requireSession           -> Express middleware
 */

"use strict";

// Map<token, username>
const sessions = new Map();

/**
 * Create a new session for the given username.
 * Uses nanoid (ESM-only v5) via dynamic import.
 *
 * @param {string} username
 * @returns {Promise<string>} session token
 */
async function createSession(username) {
  const { nanoid } = await import("nanoid");
  const token = nanoid();
  sessions.set(token, username);
  return token;
}

/**
 * Express middleware that enforces a valid session.
 * Reads:  Authorization: Bearer <token>
 * Sets:   req.username
 * Fails:  401 if header is missing or token is unknown
 *
 * @param {import("express").Request}  req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */
function requireSession(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const match = authHeader.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({ error: "Missing Authorization header" });
  }

  const token = match[1];
  const username = sessions.get(token);

  if (!username) {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }

  req.username = username;
  next();
}

module.exports = { createSession, requireSession };
