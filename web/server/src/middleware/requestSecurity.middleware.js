import crypto from "crypto";
import ApiError from "../utils/ApiError.js";

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const allowedOrigins = () => (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Cookie-authenticated browser requests must originate from one of our UI URLs.
// This complements SameSite cookies for deployments where the UI and API use
// different subdomains. Non-browser clients can use a bearer token instead.
export const verifyRequestOrigin = (req, _res, next) => {
  if (!unsafeMethods.has(req.method) || !req.cookies?.token) return next();
  const origin = req.get("origin");
  if (!origin || !allowedOrigins().includes(origin)) {
    return next(new ApiError(403, "Request origin is not allowed."));
  }
  return next();
};

export const requestId = (req, res, next) => {
  const incoming = req.get("x-request-id");
  req.requestId = /^[a-zA-Z0-9_-]{8,100}$/.test(incoming || "")
    ? incoming
    : crypto.randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  next();
};
