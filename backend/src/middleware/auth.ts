import { NextFunction, Request, Response } from "express";
import { getDatabase } from "../db/store.js";
import { hashSessionToken, SESSION_COOKIE_NAME, toSafeUser } from "../lib/auth.js";
import { AdminRole, SafeAdminUser } from "../types/cms.js";

export interface AuthenticatedRequest extends Request {
  admin?: SafeAdminUser;
  sessionTokenHash?: string;
}

const loginAttempts = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 12;

export function loginRateLimiter(request: Request, response: Response, next: NextFunction) {
  const ip = request.ip ?? request.socket.remoteAddress ?? "unknown";
  const now = Date.now();
  const timestamps = (loginAttempts.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_ATTEMPTS) {
    response.status(429).json({
      error: "Too many login attempts. Please wait 15 minutes and try again.",
    });
    return;
  }
  timestamps.push(now);
  loginAttempts.set(ip, timestamps);
  next();
}

export function clearLoginRateLimit(ip: string) {
  loginAttempts.delete(ip);
}

export function requireAuth(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
) {
  const rawToken = request.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!rawToken) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  const tokenHash = hashSessionToken(rawToken);
  const db = getDatabase();
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    response.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
    response.status(401).json({ error: "Session expired. Please sign in again." });
    return;
  }

  const user = db.admins.find((a) => a.id === session.userId);
  if (!user) {
    response.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
    response.status(401).json({ error: "Account not found" });
    return;
  }

  request.admin = toSafeUser(user);
  request.sessionTokenHash = tokenHash;
  next();
}

export function requireRole(...roles: AdminRole[]) {
  return (request: AuthenticatedRequest, response: Response, next: NextFunction) => {
    if (!request.admin) {
      response.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(request.admin.role)) {
      response.status(403).json({ error: "You do not have permission for this action." });
      return;
    }
    next();
  };
}
