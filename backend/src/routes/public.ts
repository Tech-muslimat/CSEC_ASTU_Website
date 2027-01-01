import { Router } from "express";
import { getDatabase } from "../db/store.js";

export const publicRouter = Router();

publicRouter.get("/content", (_request, response) => {
  const db = getDatabase();

  // Strictly return only published / visible records so drafts never leak publicly
  response.json({
    events: db.events.filter((item) => item.status === "published"),
    news: db.news
      .filter((item) => item.status === "published")
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    members: db.members
      .filter((item) => item.visible)
      .sort((a, b) => a.order - b.order),
    divisions: db.divisions
      .filter((item) => item.visible)
      .sort((a, b) => a.order - b.order),
    gallery: db.gallery.filter((item) => item.status === "published"),
    timeline: db.timeline
      .filter((item) => item.status === "published")
      .sort((a, b) => a.order - b.order),
    settings: db.settings,
  });
});
