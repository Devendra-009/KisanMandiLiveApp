import { createPublicKey } from "node:crypto";
import jwt from "jsonwebtoken";
import ApiError from "../../utils/ApiError.js";

let keys = new Map();
let expiresAt = 0;
let refreshing;
async function refreshKeys() {
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Google certificate service unavailable");
  const body = await response.json();
  keys = new Map(body.keys.filter(key => key.kty === "RSA" && key.kid)
    .map(key => [key.kid, createPublicKey({ key, format: "jwk" })]));
  const seconds = Number(/max-age=([0-9]+)/.exec(response.headers.get("cache-control") ?? "")?.[1]) || 300;
  expiresAt = Date.now() + Math.min(seconds, 21600) * 1000;
}

export async function verifyGoogleIdentity(token, audiences, nonce) {
  try {
    const parsed = jwt.decode(token, { complete: true });
    if (parsed?.header?.alg !== "RS256" || typeof parsed.header.kid !== "string") throw new Error("Invalid token header");
    if (Date.now() >= expiresAt) {
      refreshing ??= refreshKeys().finally(() => { refreshing = undefined; });
      await refreshing;
    }
    const key = keys.get(parsed.header.kid);
    if (!key) throw new Error("Unknown signing key");
    const payload = jwt.verify(token, key, {
      algorithms: ["RS256"], issuer: ["accounts.google.com", "https://accounts.google.com"], audience: audiences,
    });
    if (!Number.isFinite(payload.exp) || (nonce && payload.nonce !== nonce)) throw new Error("Invalid identity claims");
    return payload;
  } catch {
    throw new ApiError(401, "Invalid Google credential");
  }
}
