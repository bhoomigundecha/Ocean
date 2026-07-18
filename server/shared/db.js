const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data.json");

function emptyData() {
  return { users: {}, auditLog: [] };
}

function load() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return {
      users: parsed.users || {},
      auditLog: parsed.auditLog || [],
    };
  } catch (error) {
    if (error.code === "ENOENT") return emptyData();
    throw error;
  }
}

let data = load();

function flush() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + "\n");
}

function getUser(username) {
  return data.users[username] || null;
}

function upsertUser(username, patch) {
  const user = { username, ...(data.users[username] || {}), ...patch };
  data.users[username] = user;
  flush();
  return user;
}

function getAuditLog() {
  return data.auditLog;
}

function appendAudit(entry) {
  data.auditLog.push(entry);
  flush();
  return entry;
}

function reset() {
  data = emptyData();
  flush();
}

module.exports = { getUser, upsertUser, getAuditLog, appendAudit, reset };
