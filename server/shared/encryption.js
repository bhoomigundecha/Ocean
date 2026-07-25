const crypto = require("crypto");

// Encryption key source - hashed to guarantee a 32-byte key for AES-256
const SECRET = process.env.ENCRYPTION_KEY || "oceanbank_super_secret_dev_key_2026";
const ALGORITHM = "aes-256-gcm";
const KEY = crypto.createHash("sha256").update(SECRET).digest();

/**
 * Encrypt plain text using AES-256-GCM
 * @param {string} text - The raw text to encrypt
 * @returns {string} Encrypted payload format: iv.ciphertext.authTag
 */
function encrypt(text) {
  if (text === null || text === undefined) return null;
  
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag().toString("hex");
  
  return `${iv.toString("hex")}.${encrypted}.${authTag}`;
}

/**
 * Decrypt a payload encrypted via encrypt()
 * @param {string} encryptedText - Payload format: iv.ciphertext.authTag
 * @returns {string|null} Decrypted raw text, or null if failed
 */
function decrypt(encryptedText) {
  if (!encryptedText) return null;
  
  try {
    const parts = encryptedText.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted text format");
    }
    
    const iv = Buffer.from(parts[0], "hex");
    const encrypted = parts[1];
    const authTag = Buffer.from(parts[2], "hex");
    
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  } catch (err) {
    console.error("Decryption failed:", err.message);
    return null;
  }
}

module.exports = { encrypt, decrypt };
