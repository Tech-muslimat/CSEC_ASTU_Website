import crypto from "node:crypto";
import { Router, Request, Response } from "express";
import { appendActivityLog, getDatabase, mutateDatabase } from "../db/store.js";
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  toSafeUser,
  verifyPassword,
} from "../lib/auth.js";
import { loginSchema, setupAdminSchema } from "../lib/validators.js";
import {
  AuthenticatedRequest,
  clearLoginRateLimit,
  loginRateLimiter,
  requireAuth,
} from "../middleware/auth.js";

export const authRouter = Router();

function setSessionCookie(response: Response, token: string) {
  response.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS,
  });
}

authRouter.get("/status", (_request: Request, response: Response) => {
  const db = getDatabase();
  response.json({
    setupRequired: db.admins.length === 0,
  });
});

// One-time setup: strictly disabled once the first administrator account exists
authRouter.post("/setup", async (request: Request, response: Response) => {
  const parsed = setupAdminSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { name, email, password } = parsed.data;
  const result = await mutateDatabase((db) => {
    if (db.admins.length > 0) {
      return { alreadyConfigured: true as const };
    }
    const { hash, salt } = hashPassword(password);
    const now = new Date().toISOString();
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      role: "super_admin" as const,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
      lastLoginAt: now,
    };
    db.admins.push(user);

    const token = generateSessionToken();
    db.sessions.push({
      id: crypto.randomUUID(),
      tokenHash: hashSessionToken(token),
      userId: user.id,
      createdAt: now,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    });

    appendActivityLog(
      db,
      toSafeUser(user),
      "setup",
      "auth",
      `Initial super admin account created for ${email}`,
      user.id,
    );

    return { alreadyConfigured: false as const, user: toSafeUser(user), token };
  });

  if (result.alreadyConfigured) {
    response.status(403).json({
      error: "Administrator setup is already complete. Please sign in.",
    });
    return;
  }

  setSessionCookie(response, result.token);
  response.status(201).json({ user: result.user });
});

authRouter.post("/login", loginRateLimiter, async (request: Request, response: Response) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Please enter a valid email and password.",
    });
    return;
  }

  const { email, password } = parsed.data;
  const db = getDatabase();
  const user = db.admins.find((a) => a.email.toLowerCase() === email.toLowerCase());

  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    response.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const token = generateSessionToken();
  const now = new Date().toISOString();

  await mutateDatabase((draft) => {
    // Prune expired sessions
    draft.sessions = draft.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > Date.now(),
    );
    const target = draft.admins.find((a) => a.id === user.id);
    if (target) target.lastLoginAt = now;

    draft.sessions.push({
      id: crypto.randomUUID(),
      tokenHash: hashSessionToken(token),
      userId: user.id,
      createdAt: now,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    });

    appendActivityLog(
      draft,
      toSafeUser(user),
      "login",
      "auth",
      `${user.email} signed in to the admin dashboard`,
      user.id,
    );
  });

  clearLoginRateLimit(request.ip ?? request.socket.remoteAddress ?? "unknown");
  setSessionCookie(response, token);
  response.json({ user: toSafeUser(user) });
});

authRouter.post("/logout", async (request: Request, response: Response) => {
  const rawToken = request.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await mutateDatabase((db) => {
      const session = db.sessions.find((s) => s.tokenHash === tokenHash);
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
      if (session) {
        const user = db.admins.find((a) => a.id === session.userId);
        if (user) {
          appendActivityLog(db, toSafeUser(user), "logout", "auth", `${user.email} signed out`, user.id);
        }
      }
    });
  }

  response.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
  response.json({ ok: true });
});

authRouter.get("/me", requireAuth, (request: AuthenticatedRequest, response: Response) => {
  response.json({ user: request.admin });
});
