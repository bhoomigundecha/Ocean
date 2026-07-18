const crypto = require("crypto");
const db = require("../../shared/db");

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
  return crypto
    .createHash("sha256")
    .update(stableStringify({ seq, prevHash, timestamp, type, username, detail }))
    .digest("hex");
}

function append(type, username, detail = {}) {
  const log = db.getAuditLog();
  const entry = {
    seq: log.length,
    timestamp: new Date().toISOString(),
    type,
    username,
    detail,
    prevHash: log.length === 0 ? "genesis" : log[log.length - 1].hash,
  };

  entry.hash = hashEntry(entry);
  db.appendAudit(entry);
  return entry;
}

function verifyChain() {
  const log = db.getAuditLog();
  let previousHash = "genesis";

  for (let index = 0; index < log.length; index += 1) {
    const entry = log[index];
    const brokenAt = entry && Number.isInteger(entry.seq) ? entry.seq : index;

    if (!entry || entry.prevHash !== previousHash) {
      return { valid: false, brokenAt, reason: "prevHash does not match the previous entry hash" };
    }

    const expectedHash = hashEntry(entry);
    if (entry.hash !== expectedHash) {
      return { valid: false, brokenAt, reason: "entry hash does not match its contents" };
    }

    previousHash = entry.hash;
  }

  return { valid: true, length: log.length };
}

module.exports = { append, verifyChain };
