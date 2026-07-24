/**
 * Decodes a JWT payload without verifying the signature. This is only used
 * client-side to pull a user id out of the token issued by /api/users/login
 * and /api/users/register so we can fetch the full profile. The backend
 * remains the source of truth for auth.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = typeof window === "undefined" ? Buffer.from(padded, "base64").toString("utf-8") : atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * The backend's JWT payload shape isn't documented in the OpenAPI export,
 * so we try the common field names a user id could be stored under.
 * Adjust this if your token uses a different claim.
 */
export function extractUserId(token: string): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  const candidate = payload.id ?? payload._id ?? payload.sub ?? payload.userId;
  return typeof candidate === "string" ? candidate : null;
}
