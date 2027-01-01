import cookieParser from "cookie-parser";
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { UPLOADS_DIR } from "./db/store.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { publicRouter } from "./routes/public.js";

export function createApp() {
  const app = express();
  const allowedOrigin = process.env.FRONTEND_URL ?? "http://localhost:3000";

  app.disable("x-powered-by");
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  app.use("/uploads", express.static(UPLOADS_DIR));

  app.get("/api/health", (_request, response) => {
    response.status(200).json({
      status: "ok",
      service: "CSEC ASTU API",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/admin", adminRouter);

  app.use((request, response) => {
    response.status(404).json({
      error: "Not found",
      path: request.originalUrl,
    });
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    const status = error instanceof SyntaxError ? 400 : 500;
    response.status(status).json({
      error: status === 400 ? "Invalid JSON payload" : "Internal server error",
    });
  });

  return app;
}
