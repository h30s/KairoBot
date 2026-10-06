import crypto from "node:crypto";

function getEncryptionKey(): Buffer {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.BETTER_AUTH_SECRET ||
    "kairobot-default-encryption-secret-key-must-be-configured";

  return crypto.createHash("sha256").update(secret).digest();
}

export interface EncryptedData {
  encryptedKey: string;
  iv: string;
  authTag: string;
  keyHint: string;
}

export function encryptApiKey(plaintext: string): EncryptedData {
  const trimmed = plaintext.trim();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);

  let encrypted = cipher.update(trimmed, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag().toString("hex");

  const keyHint = trimmed.length >= 6 ? trimmed.slice(-4) : trimmed.slice(0, 3);

  return {
    encryptedKey: encrypted,
    iv: iv.toString("hex"),
    authTag,
    keyHint,
  };
}

export function decryptApiKey(
  encryptedKey: string,
  ivHex: string,
  authTagHex: string,
): string {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex"),
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  let decrypted = decipher.update(encryptedKey, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
