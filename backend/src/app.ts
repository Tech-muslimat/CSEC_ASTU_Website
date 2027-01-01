import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import morgan from "morgan";

export function createApp() {
  const app = express();
  const allowedOrigin = process.env.FRONTEND_URL ?? "http://localhost:3000";

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json({ limit: "100kb" }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  app.get("/api/health", (_request, response) => {
    response.status(200).json({
      status: "ok",
      service: "CSEC ASTU API",
      timestamp: new Date().toISOString(),
    });
  });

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
