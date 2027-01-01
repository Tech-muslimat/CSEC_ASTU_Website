import "dotenv/config";
import crypto from "node:crypto";
import { appendActivityLog, mutateDatabase } from "../db/store.js";
import { hashPassword, toSafeUser } from "../lib/auth.js";

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? process.argv[2] ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? process.argv[3] ?? "";
  const name = (process.env.ADMIN_NAME ?? process.argv[4] ?? "CSEC ASTU Admin").trim();

  if (!email || !password || password.length < 8) {
    console.error("Usage: npm run admin:setup -- <email> <password(min 8 chars)> [name]");
    console.error("Or set ADMIN_EMAIL, ADMIN_PASSWORD, and optional ADMIN_NAME in .env");
    process.exit(1);
  }

  const { hash, salt } = hashPassword(password);
  const now = new Date().toISOString();

  await mutateDatabase((db) => {
    const existing = db.admins.find((a) => a.email.toLowerCase() === email);
    if (existing) {
      existing.name = name;
      existing.passwordHash = hash;
      existing.passwordSalt = salt;
      existing.role = "super_admin";
      appendActivityLog(db, toSafeUser(existing), "update", "auth", `Updated admin credentials for ${email}`, existing.id);
      console.log(`Updated super_admin account: ${email}`);
      return;
    }

    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      role: "super_admin" as const,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
    };
    db.admins.push(user);
    appendActivityLog(db, toSafeUser(user), "setup", "auth", `Created super_admin account ${email} via CLI`, user.id);
    console.log(`Created super_admin account: ${email}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
