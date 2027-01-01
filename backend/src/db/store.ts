import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ActivityLog, CmsDatabase, SafeAdminUser } from "../types/cms.js";
import { createSeedDatabase } from "./seed.js";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "cms.json");
export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

let writeQueue: Promise<unknown> = Promise.resolve();

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readDatabaseSync(): CmsDatabase {
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedDatabase();
    writeDatabaseSync(seed);
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, "utf8");
  const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
  const seed = createSeedDatabase();
  return {
    admins: parsed.admins ?? seed.admins,
    sessions: parsed.sessions ?? seed.sessions,
    events: parsed.events ?? seed.events,
    news: parsed.news ?? seed.news,
    members: parsed.members ?? seed.members,
    divisions: parsed.divisions ?? seed.divisions,
    gallery: parsed.gallery ?? seed.gallery,
    timeline: parsed.timeline ?? seed.timeline,
    settings: parsed.settings ? { ...seed.settings, ...parsed.settings } : seed.settings,
    activityLogs: parsed.activityLogs ?? seed.activityLogs,
  };
}

function writeDatabaseSync(db: CmsDatabase) {
  ensureDirectories();
  const tempPath = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tempPath, DB_FILE);
}

export function getDatabase(): CmsDatabase {
  return readDatabaseSync();
}

export function mutateDatabase<T>(mutator: (db: CmsDatabase) => T): Promise<T> {
  const operation = writeQueue.then(() => {
    const db = readDatabaseSync();
    const result = mutator(db);
    writeDatabaseSync(db);
    return result;
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

export function appendActivityLog(
  db: CmsDatabase,
  actor: Pick<SafeAdminUser, "id" | "name" | "email">,
  action: ActivityLog["action"],
  resource: string,
  summary: string,
  resourceId?: string,
) {
  db.activityLogs.unshift({
    id: crypto.randomUUID(),
    actorId: actor.id,
    actorName: actor.name,
    actorEmail: actor.email,
    action,
    resource,
    resourceId,
    summary,
    createdAt: new Date().toISOString(),
  });
  // Keep latest 500 log entries
  if (db.activityLogs.length > 500) {
    db.activityLogs.length = 500;
  }
}
