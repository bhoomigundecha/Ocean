/**
 * session.js
 *
 * Database-backed session store.
 * Persists session records in SQLite rather than using volatile in-memory Map.
 *
 * Exports:
 *   createSession(username, req) -> Promise<token>
 *   requireSession               -> Express middleware
 */

"use strict";

const db = require("../../shared/db");

/**
 * Create a new session for the given username and persist in SQLite.
 * Captures context from the request (IP, User-Agent, and User's base Trust Score).
 *
 * @param {string} username
 * @param {import("express").Request} [req]
 * @returns {Promise<string>} session token
 */
async function createSession(username, req) {
  const { nanoid } = await import("nanoid");
  const token = nanoid();
  
  const ipAddress = req ? (req.headers["x-forwarded-for"] || req.ip || "127.0.0.1") : "127.0.0.1";
  const userAgent = req ? (req.headers["user-agent"] || "unknown") : "unknown";
  
  // Set session expiration to 2 hours from now
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  
  // Retrieve the user to fetch their starting base trust score
  const user = db.getUser(username);
  const startTrustScore = user ? user.trustScore : 90;

  db.createDBSession(token, username, ipAddress, userAgent, startTrustScore, expiresAt);
  return token;
}

/**
 * Express middleware that enforces a valid database session.
 * Reads:  Authorization: Bearer <token>
 * Sets:   req.username, req.sessionId, req.session
 * Fails:  401 if header is missing, token is unknown, or session is expired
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
  const dbSession = db.getDBSession(token);

  if (!dbSession) {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }

  // Check if session has expired
  if (new Date(dbSession.expires_at) < new Date()) {
    db.revokeDBSession(token);
    return res.status(401).json({ error: "Session has expired" });
  }

  // Set properties on request object
  req.username = dbSession.username;
  req.sessionId = token;
  req.session = {
    id: dbSession.id,
    username: dbSession.username,
    ipAddress: dbSession.ip_address,
    userAgent: dbSession.user_agent,
    trustScore: dbSession.active_trust_score
  };

  next();
}

module.exports = { createSession, requireSession };
