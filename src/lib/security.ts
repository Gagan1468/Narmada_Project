import crypto from "crypto";

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "narmada-watch-hmac-secret-2026";

export const ADMIN_COOKIE_NAME = "narmada_admin_session";

// In-memory sliding window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function sanitizeText(input: unknown, maxLen = 200): string {
  return String(input ?? "")
    .replace(/<[^>]*>?/gm, "") // strip HTML tags
    .replace(/[\u0000-\u001F\u007F]/g, " ") // strip control chars
    .trim()
    .slice(0, maxLen);
}

export function sanitizeImageDataUrl(input: unknown): string | undefined {
  if (typeof input !== "string") return undefined;
  if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(input)) {
    return undefined;
  }
  return input.slice(0, 500_000);
}

export function clampJabalpurCoord(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Number(Math.min(max, Math.max(min, num)).toFixed(5));
}

export function signAdminToken(email: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12h session
  const payload = `${email}|${exp}`;
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${Buffer.from(payload).toString("base64")}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [b64, sig] = token.split(".");
  try {
    const payload = Buffer.from(b64, "base64").toString("utf-8");
    const [, expStr] = payload.split("|");
    if (Number(expStr) < Date.now()) return false;
    const expected = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(payload)
      .digest("hex");
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function isValidAdminRequest(req: Request): boolean {
  const cookieHeader = req.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${ADMIN_COOKIE_NAME}=`));
  if (!match) return false;
  const token = decodeURIComponent(match.split("=").slice(1).join("="));
  return verifyAdminToken(token);
}
