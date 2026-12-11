import express from "express";
import mongoose from "mongoose";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import "./config/env.js";

import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import postRoutes from "./modules/post/post.routes.js";
import cropRoutes from "./modules/crop/crop.routes.js";
import mandiRoutes from "./modules/mandi/mandi.routes.js";
import commentRoutes from "./modules/comment/comment.routes.js";
import followRoutes from "./modules/follow/follow.routes.js";
import notificationRoutes from "./modules/notification/notification.routes.js";
import chatRoutes from "./modules/chat/chat.routes.js";
import newsRoutes from "./modules/news/news.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import searchRoutes from "./modules/search/search.routes.js";
import reportRoutes from "./modules/report/report.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import { requestId, verifyRequestOrigin } from "./middleware/requestSecurity.middleware.js";
import { generalLimiter } from "./middleware/rateLimiters.js";

const app = express();
const origins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(requestId);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // Google Identity Services uses window.postMessage between
    // the app and its authentication popup.
    crossOriginOpenerPolicy: {
      policy: "same-origin-allow-popups",
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(verifyRequestOrigin);
app.use("/uploads", express.static(path.resolve("uploads"), { maxAge: "1d" }));

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "healthy",
    service: "Kisan Mandi Live API",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/ready", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  
  res.status(ready ? 200 : 503).json({
    success: ready,
    status: ready ? "ready" : "not_ready",
    timestamp: new Date().toISOString()
  });
});

app.use("/api", generalLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/mandis", mandiRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiRoutes);

app.get("/", (_req, res) => {
  res.json({ success: true, message: "🌾 Kisan Mandi Live API is running" });
});

app.use(errorHandler);

export default app;
