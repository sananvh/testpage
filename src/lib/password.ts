import crypto from "node:crypto";
import { promisify } from "node:util";

/**
 * scrypt password hashes: "scrypt$<salt b64>$<hash b64>".
 * Request-time hashing (login, password change, new users) uses the asynchronous crypto.scrypt,
 * which runs on the libuv thread pool, so a burst of logins does not block the event loop for
 * other visitors. The stored format is unchanged.
 */
const scrypt = promisify(crypto.scrypt) as (password: crypto.BinaryLike, salt: crypto.BinaryLike, keylen: number) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  if (!expected.length) return false;
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

/**
 * Synchronous variant, only for the one-time admin creation while the database is first opened
 * (src/lib/seed.ts). It runs once at startup, not per request, so visitors cannot trigger it.
 */
export function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}
