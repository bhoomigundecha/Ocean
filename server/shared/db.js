const Database = require("better-sqlite3");
const path = require("path");
const encryption = require("./encryption");

const DB_FILE = path.join(__dirname, "ocean_bank.db");
const db = new Database(DB_FILE);

// Use standard journal mode for direct database file updates (supports all GUI viewers)
db.pragma('journal_mode = DELETE');

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    trustScore INTEGER NOT NULL,
    status TEXT NOT NULL,
    credentials TEXT,      -- Encrypted JSON array of WebAuthn credentials
    totpSecret TEXT,       -- Encrypted TOTP secret string
    lastLogin TEXT,
    currentChallenge TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    active_trust_score INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY(username) REFERENCES users(username)
  );

  CREATE TABLE IF NOT EXISTS audit_log (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    hash TEXT NOT NULL,
    prev_hash TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    type TEXT NOT NULL,
    username TEXT NOT NULL,
    detail TEXT NOT NULL     -- Encrypted JSON of action details
  );
`);

function stableStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value
      .map((item) => {
        const serialized = stableStringify(item);
        return serialized === undefined ? "null" : serialized;
      })
      .join(",")}]`;
  }

  return `{${Object.keys(value)
    .sort()
    .map((key) => [key, stableStringify(value[key])])
    .filter(([, serialized]) => serialized !== undefined)
    .map(([key, serialized]) => `${JSON.stringify(key)}:${serialized}`)
    .join(",")}}`;
}

function hashEntry({ seq, prevHash, timestamp, type, username, detail }) {
  const crypto = require("crypto");
  return crypto
    .createHash("sha256")
    .update(stableStringify({ seq, prevHash, timestamp, type, username, detail }))
    .digest("hex");
}

/**
 * Seeder to pre-populate database with default Ocean Bank users and audit logs
 */
function seedData() {
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (username, name, role, department, trustScore, status, credentials, totpSecret, lastLogin)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const defaultUsers = [
      {
        username: "sarah.chen@oceanbank.com",
        name: "Sarah Chen",
        role: "Branch Manager",
        department: "Retail Banking",
        trustScore: 92,
        status: "active",
        lastLogin: "2026-07-18T09:30:00.000Z"
      },
      {
        username: "james.wilson@oceanbank.com",
        name: "James Wilson",
        role: "Security Officer",
        department: "Security & Compliance",
        trustScore: 95,
        status: "active",
        lastLogin: "2026-07-18T08:15:00.000Z"
      },
      {
        username: "maria.garcia@oceanbank.com",
        name: "Maria Garcia",
        role: "Financial Advisor",
        department: "Wealth Management",
        trustScore: 88,
        status: "active",
        lastLogin: "2026-07-18T07:45:00.000Z"
      },
      {
        username: "david.kim@oceanbank.com",
        name: "David Kim",
        role: "Treasury Analyst",
        department: "Treasury Operations",
        trustScore: 78,
        status: "active",
        lastLogin: "2026-07-17T18:20:00.000Z"
      },
      {
        username: "emma.taylor@oceanbank.com",
        name: "Emma Taylor",
        role: "Loan Officer",
        department: "Loan Services",
        trustScore: 85,
        status: "active",
        lastLogin: "2026-07-18T06:30:00.000Z"
      }
    ];

    const runSeeding = db.transaction((usersList) => {
      for (const u of usersList) {
        insertUser.run(
          u.username,
          u.name,
          u.role,
          u.department,
          u.trustScore,
          u.status,
          encryption.encrypt(JSON.stringify([])),
          null,
          u.lastLogin
        );
      }
    });

    runSeeding(defaultUsers);
    console.log("Database seeded with default Ocean Bank employees.");
  }

  const logCount = db.prepare("SELECT COUNT(*) as count FROM audit_log").get().count;
  if (logCount === 0) {
    const rawLogs = [
      {
        timestamp: "2026-07-18T03:20:00.000Z",
        type: "account-access",
        username: "unknown",
        detail: {
          userId: "unknown",
          userName: "Unknown User",
          resource: "customer-accounts",
          result: "failure",
          trustScore: 35,
          riskLevel: "critical",
          ipAddress: "197.210.55.142",
          location: "Lagos, Nigeria",
          device: "Unknown Device",
          metadata: { reason: "Suspicious location and device", attempts: 3, blocked: true }
        }
      },
      {
        timestamp: "2026-07-18T08:45:00.000Z",
        type: "loan-approval",
        username: "emma.taylor@oceanbank.com",
        detail: {
          userId: "5",
          userName: "Emma Taylor",
          resource: "commercial-loan",
          result: "success",
          trustScore: 85,
          riskLevel: "medium",
          ipAddress: "10.100.1.75",
          location: "New York, NY",
          device: "Loan Officer Workstation",
          metadata: { loan_amount: "$750,000", customer_id: "C-89234", type: "commercial" }
        }
      },
      {
        timestamp: "2026-07-18T09:15:00.000Z",
        type: "wire-transfer",
        username: "david.kim@oceanbank.com",
        detail: {
          userId: "4",
          userName: "David Kim",
          resource: "international-wire",
          result: "success",
          trustScore: 78,
          riskLevel: "medium",
          ipAddress: "10.100.2.25",
          location: "New York, NY",
          device: "Treasury Terminal",
          metadata: { amount: "$125,000", destination: "UK", approved_by: "Treasury Manager" }
        }
      },
      {
        timestamp: "2026-07-18T09:30:00.000Z",
        type: "login",
        username: "sarah.chen@oceanbank.com",
        detail: {
          userId: "1",
          userName: "Sarah Chen",
          resource: "banking-portal",
          result: "success",
          trustScore: 92,
          riskLevel: "low",
          ipAddress: "10.100.1.50",
          location: "New York, NY",
          device: "Bank Workstation",
          metadata: { method: "passkey", duration: 450, branch: "HQ-001" }
        }
      }
    ];

    let prevHash = "genesis";
    const insertLog = db.prepare(`
      INSERT INTO audit_log (seq, hash, prev_hash, timestamp, type, username, detail)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const runLogSeeding = db.transaction(() => {
      for (let i = 0; i < rawLogs.length; i++) {
        const log = rawLogs[i];
        const seq = i;
        const entry = {
          seq,
          prevHash,
          timestamp: log.timestamp,
          type: log.type,
          username: log.username,
          detail: log.detail
        };
        
        const hash = hashEntry(entry);
        const encryptedDetail = encryption.encrypt(JSON.stringify(log.detail));
        
        insertLog.run(seq, hash, prevHash, log.timestamp, log.type, log.username, encryptedDetail);
        prevHash = hash;
      }
    });

    runLogSeeding();
    console.log("Database seeded with default Ocean Bank audit logs.");
  }
}

// Run the seeder
seedData();

// --- Database operations (compatibility layer for ReLoop) ---

function getUser(username) {
  const row = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!row) return null;

  let credentials = [];
  if (row.credentials) {
    const decrypted = encryption.decrypt(row.credentials);
    if (decrypted) {
      try {
        credentials = JSON.parse(decrypted);
      } catch (err) {
        console.error("Failed to parse user credentials JSON:", err.message);
      }
    }
  }

  const totpSecret = row.totpSecret ? encryption.decrypt(row.totpSecret) : null;

  return {
    username: row.username,
    name: row.name,
    role: row.role,
    department: row.department,
    trustScore: row.trustScore,
    status: row.status,
    credentials,
    totpSecret,
    lastLogin: row.lastLogin,
    currentChallenge: row.currentChallenge,
    email: row.username,
    id: row.username
  };
}

function getAllUsers() {
  const rows = db.prepare("SELECT * FROM users").all();
  return rows.map((row) => {
    let credentials = [];
    if (row.credentials) {
      const decrypted = encryption.decrypt(row.credentials);
      if (decrypted) {
        try {
          credentials = JSON.parse(decrypted);
        } catch (e) {}
      }
    }
    return {
      username: row.username,
      name: row.name,
      role: row.role,
      department: row.department,
      trustScore: row.trustScore,
      status: row.status,
      credentials,
      totpSecret: row.totpSecret ? encryption.decrypt(row.totpSecret) : null,
      lastLogin: row.lastLogin,
      currentChallenge: row.currentChallenge,
      email: row.username,
      id: row.username
    };
  });
}

function upsertUser(username, patch) {
  const existing = getUser(username);

  const merged = {
    username,
    name: patch.name || (existing ? existing.name : username.split("@")[0]),
    role: patch.role || (existing ? existing.role : "User"),
    department: patch.department || (existing ? existing.department : "General"),
    trustScore: patch.trustScore !== undefined ? patch.trustScore : (existing ? existing.trustScore : 90),
    status: patch.status || (existing ? existing.status : "active"),
    credentials: patch.credentials !== undefined ? patch.credentials : (existing ? existing.credentials : []),
    totpSecret: patch.totpSecret !== undefined ? patch.totpSecret : (existing ? existing.totpSecret : null),
    lastLogin: patch.lastLogin || (existing ? existing.lastLogin : new Date().toISOString()),
    currentChallenge: patch.currentChallenge !== undefined ? patch.currentChallenge : (existing ? existing.currentChallenge : null)
  };

  const encryptedCredentials = encryption.encrypt(JSON.stringify(merged.credentials));
  const encryptedTotpSecret = merged.totpSecret ? encryption.encrypt(merged.totpSecret) : null;

  db.prepare(`
    INSERT INTO users (username, name, role, department, trustScore, status, credentials, totpSecret, lastLogin, currentChallenge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      department = excluded.department,
      trustScore = excluded.trustScore,
      status = excluded.status,
      credentials = excluded.credentials,
      totpSecret = excluded.totpSecret,
      lastLogin = excluded.lastLogin,
      currentChallenge = excluded.currentChallenge
  `).run(
    merged.username,
    merged.name,
    merged.role,
    merged.department,
    merged.trustScore,
    merged.status,
    encryptedCredentials,
    encryptedTotpSecret,
    merged.lastLogin,
    merged.currentChallenge
  );

  return getUser(username);
}

function getAuditLog() {
  const rows = db.prepare("SELECT * FROM audit_log ORDER BY seq ASC").all();
  return rows.map((row) => {
    let detail = {};
    if (row.detail) {
      const decrypted = encryption.decrypt(row.detail);
      if (decrypted) {
        try {
          detail = JSON.parse(decrypted);
        } catch (e) {
          console.error("Failed to parse audit detail:", e.message);
        }
      }
    }
    return {
      seq: row.seq,
      hash: row.hash,
      prevHash: row.prev_hash,
      timestamp: row.timestamp,
      type: row.type,
      username: row.username,
      detail
    };
  });
}

function appendAudit(entry) {
  const encryptedDetail = encryption.encrypt(JSON.stringify(entry.detail || {}));
  db.prepare(`
    INSERT INTO audit_log (seq, hash, prev_hash, timestamp, type, username, detail)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    entry.seq,
    entry.hash,
    entry.prevHash,
    entry.timestamp,
    entry.type,
    entry.username,
    encryptedDetail
  );
  return entry;
}

function reset() {
  db.prepare("DELETE FROM sessions").run();
  db.prepare("DELETE FROM audit_log").run();
  db.prepare("DELETE FROM users").run();
  seedData();
}

// --- Session Store Helpers ---

function createDBSession(id, username, ipAddress, userAgent, trustScore, expiresAt) {
  db.prepare(`
    INSERT INTO sessions (id, username, ip_address, user_agent, created_at, expires_at, active_trust_score, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    username,
    ipAddress,
    userAgent,
    new Date().toISOString(),
    expiresAt,
    trustScore
  );
}

function getDBSession(id) {
  return db.prepare("SELECT * FROM sessions WHERE id = ? AND is_active = 1").get(id);
}

function updateDBSessionTrust(id, trustScore) {
  db.prepare("UPDATE sessions SET active_trust_score = ? WHERE id = ?").run(trustScore, id);
}

function revokeDBSession(id) {
  db.prepare("UPDATE sessions SET is_active = 0 WHERE id = ?").run(id);
}

module.exports = {
  getUser,
  getAllUsers,
  upsertUser,
  getAuditLog,
  appendAudit,
  reset,
  createDBSession,
  getDBSession,
  updateDBSessionTrust,
  revokeDBSession
};
