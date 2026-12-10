import crypto from "node:crypto";

/**
 * AI assistant conversations belong to the browser that started them: an httpOnly cookie
 * (cp_chat, a random 256-bit token) is set on first contact and each conversation stores the
 * SHA-256 of it. A request that names a conversation it does not own gets a fresh one instead.
 */
export const CHAT_COOKIE = "cp_chat";
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export const ownerHash = (token: string) => crypto.createHash("sha256").update(`chat-owner:${token}`).digest("hex");

/** Non-secret reference to a conversation for emails and admin links (the session id is never shown). */
export const chatRef = (sessionId: string) => crypto.createHash("sha256").update(`chat-ref:${sessionId}`).digest("hex").slice(0, 16);

/** The visitor's chat token from the Cookie header, or a new one to set. */
export function chatToken(cookieHeader: string | null): { token: string; isNew: boolean } {
  const m = (cookieHeader ?? "").match(new RegExp(`(?:^|;\\s*)${CHAT_COOKIE}=([^;]+)`));
  const v = m?.[1] ?? "";
  if (TOKEN_RE.test(v)) return { token: v, isNew: false };
  return { token: crypto.randomBytes(32).toString("base64url"), isNew: true };
}

export function chatCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1" ? "; Secure" : "";
  return `${CHAT_COOKIE}=${token}; Path=/api/assistant; Max-Age=${60 * 60 * 24 * 30}; HttpOnly; SameSite=Lax${secure}`;
}

export function sameOwner(stored: string, expected: string): boolean {
  if (!stored || stored.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(stored), Buffer.from(expected));
}
