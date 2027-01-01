import crypto from "node:crypto";
import path from "node:path";
import multer from "multer";
import { Router, Response } from "express";
import { appendActivityLog, getDatabase, mutateDatabase, UPLOADS_DIR } from "../db/store.js";
import {
  divisionSchema,
  eventSchema,
  gallerySchema,
  memberSchema,
  newsSchema,
  sanitizeRichText,
  settingsSchema,
  timelineSchema,
} from "../lib/validators.js";
import { AuthenticatedRequest, requireAuth, requireRole } from "../middleware/auth.js";

export const adminRouter = Router();

adminRouter.use(requireAuth);

const ALLOWED_MIME = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME.get(file.mimetype) ?? path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, WebP, and GIF images are allowed."));
      return;
    }
    cb(null, true);
  },
});

adminRouter.post(
  "/upload",
  requireRole("super_admin", "editor"),
  (request: AuthenticatedRequest, response: Response) => {
    upload.single("image")(request, response, async (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        response.status(400).json({ error: message });
        return;
      }
      if (!request.file) {
        response.status(400).json({ error: "No image file provided." });
        return;
      }
      const relativeUrl = `/uploads/${request.file.filename}`;
      const apiBase = process.env.PUBLIC_API_URL ?? `http://localhost:${process.env.PORT ?? 4000}`;
      const url = `${apiBase}${relativeUrl}`;

      await mutateDatabase((db) => {
        appendActivityLog(
          db,
          request.admin!,
          "upload",
          "media",
          `Uploaded image ${request.file!.originalname}`,
          request.file!.filename,
        );
      });

      response.status(201).json({
        url,
        path: relativeUrl,
        filename: request.file.filename,
        size: request.file.size,
      });
    });
  },
);

// Overview Dashboard Stats (100% computed from live data)
adminRouter.get("/overview", (_request: AuthenticatedRequest, response: Response) => {
  const db = getDatabase();
  const today = new Date().toISOString().slice(0, 10);

  const publishedEvents = db.events.filter((e) => e.status === "published");
  const upcomingEvents = publishedEvents.filter((e) => e.date >= today);
  const draftCount =
    db.events.filter((e) => e.status === "draft").length +
    db.news.filter((n) => n.status === "draft").length +
    db.gallery.filter((g) => g.status === "draft").length +
    db.timeline.filter((t) => t.status === "draft").length;

  const recentPublished = [
    ...publishedEvents.map((e) => ({
      id: e.id,
      type: e.kind === "project" ? "Project" : "Event",
      title: e.title,
      updatedAt: e.updatedAt,
      href: "/admin/events",
    })),
    ...db.news
      .filter((n) => n.status === "published")
      .map((n) => ({
        id: n.id,
        type: "News",
        title: n.title,
        updatedAt: n.updatedAt,
        href: "/admin/news",
      })),
    ...db.gallery
      .filter((g) => g.status === "published")
      .map((g) => ({
        id: g.id,
        type: "Gallery",
        title: g.title,
        updatedAt: g.updatedAt,
        href: "/admin/gallery",
      })),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  response.json({
    stats: {
      totalPublishedEvents: publishedEvents.length,
      upcomingEvents: upcomingEvents.length,
      totalNews: db.news.length,
      totalMembers: db.members.length,
      totalGallery: db.gallery.length,
      totalDivisions: db.divisions.length,
      totalTimeline: db.timeline.length,
      draftCount,
    },
    recentPublished,
    recentActivities: db.activityLogs.slice(0, 8),
  });
});

// Events & Projects CRUD
adminRouter.get("/events", (_req, res) => {
  res.json({ items: getDatabase().events });
});

adminRouter.post("/events", async (req: AuthenticatedRequest, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...parsed.data, createdAt: now, updatedAt: now };
  await mutateDatabase((db) => {
    db.events.unshift(item);
    appendActivityLog(db, req.admin!, "create", "events", `Created ${item.kind} "${item.title}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/events/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.events.findIndex((e) => e.id === req.params.id);
    if (idx === -1) return null;
    const next = { ...db.events[idx]!, ...parsed.data, updatedAt: new Date().toISOString() };
    db.events[idx] = next;
    appendActivityLog(db, req.admin!, "update", "events", `Updated "${next.title}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/events/:id", requireRole("super_admin", "editor"), async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.events.find((e) => e.id === req.params.id);
    if (!target) return null;
    db.events = db.events.filter((e) => e.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "events", `Deleted "${target.title}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json({ ok: true });
});

// News & Announcements CRUD
adminRouter.get("/news", (_req, res) => {
  res.json({ items: getDatabase().news });
});

adminRouter.post("/news", async (req: AuthenticatedRequest, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    ...parsed.data,
    content: sanitizeRichText(parsed.data.content),
    createdAt: now,
    updatedAt: now,
  };
  await mutateDatabase((db) => {
    db.news.unshift(item);
    appendActivityLog(db, req.admin!, "create", "news", `Created article "${item.title}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/news/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) return null;
    const next = {
      ...db.news[idx]!,
      ...parsed.data,
      content: sanitizeRichText(parsed.data.content),
      updatedAt: new Date().toISOString(),
    };
    db.news[idx] = next;
    appendActivityLog(db, req.admin!, "update", "news", `Updated article "${next.title}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/news/:id", async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.news.find((n) => n.id === req.params.id);
    if (!target) return null;
    db.news = db.news.filter((n) => n.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "news", `Deleted article "${target.title}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  res.json({ ok: true });
});

// Members & Leadership CRUD
adminRouter.get("/members", (_req, res) => {
  const items = [...getDatabase().members].sort((a, b) => a.order - b.order);
  res.json({ items });
});

adminRouter.post("/members", async (req: AuthenticatedRequest, res) => {
  const parsed = memberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...parsed.data, createdAt: now, updatedAt: now };
  await mutateDatabase((db) => {
    db.members.push(item);
    appendActivityLog(db, req.admin!, "create", "members", `Added member "${item.fullName}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/members/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = memberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.members.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return null;
    const next = { ...db.members[idx]!, ...parsed.data, updatedAt: new Date().toISOString() };
    db.members[idx] = next;
    appendActivityLog(db, req.admin!, "update", "members", `Updated member "${next.fullName}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/members/:id", async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.members.find((m) => m.id === req.params.id);
    if (!target) return null;
    db.members = db.members.filter((m) => m.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "members", `Removed member "${target.fullName}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Member not found" });
    return;
  }
  res.json({ ok: true });
});

// Divisions & Teams CRUD
adminRouter.get("/divisions", (_req, res) => {
  const items = [...getDatabase().divisions].sort((a, b) => a.order - b.order);
  res.json({ items });
});

adminRouter.post("/divisions", async (req: AuthenticatedRequest, res) => {
  const parsed = divisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...parsed.data, createdAt: now, updatedAt: now };
  await mutateDatabase((db) => {
    db.divisions.push(item);
    appendActivityLog(db, req.admin!, "create", "divisions", `Added division "${item.name}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/divisions/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = divisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.divisions.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return null;
    const next = { ...db.divisions[idx]!, ...parsed.data, updatedAt: new Date().toISOString() };
    db.divisions[idx] = next;
    appendActivityLog(db, req.admin!, "update", "divisions", `Updated division "${next.name}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Division not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/divisions/:id", async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.divisions.find((d) => d.id === req.params.id);
    if (!target) return null;
    db.divisions = db.divisions.filter((d) => d.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "divisions", `Deleted division "${target.name}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Division not found" });
    return;
  }
  res.json({ ok: true });
});

// Gallery CRUD
adminRouter.get("/gallery", (_req, res) => {
  res.json({ items: getDatabase().gallery });
});

adminRouter.post("/gallery", async (req: AuthenticatedRequest, res) => {
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...parsed.data, createdAt: now, updatedAt: now };
  await mutateDatabase((db) => {
    db.gallery.unshift(item);
    appendActivityLog(db, req.admin!, "create", "gallery", `Added gallery image "${item.title}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/gallery/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.gallery.findIndex((g) => g.id === req.params.id);
    if (idx === -1) return null;
    const next = { ...db.gallery[idx]!, ...parsed.data, updatedAt: new Date().toISOString() };
    db.gallery[idx] = next;
    appendActivityLog(db, req.admin!, "update", "gallery", `Updated gallery image "${next.title}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Gallery item not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/gallery/:id", async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.gallery.find((g) => g.id === req.params.id);
    if (!target) return null;
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "gallery", `Deleted gallery image "${target.title}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Gallery item not found" });
    return;
  }
  res.json({ ok: true });
});

// History & Timeline CRUD
adminRouter.get("/timeline", (_req, res) => {
  const items = [...getDatabase().timeline].sort((a, b) => a.order - b.order);
  res.json({ items });
});

adminRouter.post("/timeline", async (req: AuthenticatedRequest, res) => {
  const parsed = timelineSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...parsed.data, createdAt: now, updatedAt: now };
  await mutateDatabase((db) => {
    db.timeline.push(item);
    appendActivityLog(db, req.admin!, "create", "timeline", `Added milestone "${item.title}"`, item.id);
  });
  res.status(201).json({ item });
});

adminRouter.put("/timeline/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = timelineSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await mutateDatabase((db) => {
    const idx = db.timeline.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return null;
    const next = { ...db.timeline[idx]!, ...parsed.data, updatedAt: new Date().toISOString() };
    db.timeline[idx] = next;
    appendActivityLog(db, req.admin!, "update", "timeline", `Updated milestone "${next.title}"`, next.id);
    return next;
  });
  if (!updated) {
    res.status(404).json({ error: "Milestone not found" });
    return;
  }
  res.json({ item: updated });
});

adminRouter.delete("/timeline/:id", async (req: AuthenticatedRequest, res) => {
  const removed = await mutateDatabase((db) => {
    const target = db.timeline.find((t) => t.id === req.params.id);
    if (!target) return null;
    db.timeline = db.timeline.filter((t) => t.id !== req.params.id);
    appendActivityLog(db, req.admin!, "delete", "timeline", `Deleted milestone "${target.title}"`, target.id);
    return target;
  });
  if (!removed) {
    res.status(404).json({ error: "Milestone not found" });
    return;
  }
  res.json({ ok: true });
});

// Website Settings (super_admin + editor)
adminRouter.get("/settings", (_req, res) => {
  res.json({ settings: getDatabase().settings });
});

adminRouter.put("/settings", requireRole("super_admin", "editor"), async (req: AuthenticatedRequest, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten().fieldErrors });
    return;
  }
  const next = await mutateDatabase((db) => {
    db.settings = { ...parsed.data, updatedAt: new Date().toISOString() };
    appendActivityLog(db, req.admin!, "update", "settings", "Updated website settings");
    return db.settings;
  });
  res.json({ settings: next });
});

// Activity Logs
adminRouter.get("/logs", (_req, res) => {
  res.json({ items: getDatabase().activityLogs });
});
