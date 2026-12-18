import mongoose from "mongoose";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import User from "../user/user.model.js";
import { sendSession } from "./auth.controller.js";
import { loginWithGoogleService } from "./auth.service.js";

const Attempt = mongoose.model("MobileGoogleAttempt", new mongoose.Schema({
  state: { type: String, unique: true }, claimHash: { type: String, index: true }, verifier: String,
  nonce: String, ticketHash: String, userId: mongoose.Schema.Types.ObjectId,
  sessionVersion: Number, callbackClaimed: { type: Boolean, default: false },
  expiresAt: { type: Date, index: { expires: 0 } },
}));
const random = () => randomBytes(32).toString("base64url");
const hash = value => createHash("sha256").update(value).digest("base64url");
const stringToken = z.string().regex(/^[a-zA-Z0-9_-]{43}$/);
const deepLink = "kisanmandi://google-auth";
const alive = () => ({ $gt: new Date() });

function config() {
  const { GOOGLE_CLIENT_ID: client, GOOGLE_CLIENT_SECRET: secret, GOOGLE_MOBILE_REDIRECT_URI: redirect } = process.env;
  if (!client || !secret || !redirect) throw new ApiError(503, "Google sign-in has not been configured on the server.");
  let url;
  try { url = new URL(redirect); } catch { throw new ApiError(503, "Google sign-in callback is invalid."); }
  if (url.protocol !== "https:" || url.pathname !== "/api/auth/google/mobile/callback" || url.search || url.hash || url.username || url.password) {
    throw new ApiError(503, "Google sign-in callback is invalid.");
  }
  return { client, secret, redirect };
}

export const beginMobileGoogle = asyncHandler(async (_req, res) => {
  const { client, redirect } = config();
  const state = random(), verifier = random(), nonce = random(), claim = random();
  await Attempt.create({ state, verifier, nonce, claimHash: hash(claim), expiresAt: new Date(Date.now() + 300_000) });
  const query = new URLSearchParams({ client_id: client, redirect_uri: redirect,
    response_type: "code", scope: "openid email profile", state, nonce,
    code_challenge: hash(verifier), code_challenge_method: "S256",
  });
  res.set("Cache-Control", "no-store").json(new ApiResponse(200, "Open Google sign-in", {
    url: "https://accounts.google.com/o/oauth2/v2/auth?" + query, claim, callbackOrigin: new URL(redirect).origin,
  }));
});

export const finishGoogleCallback = asyncHandler(async (req, res) => {
  res.set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  const failure = () => res.status(400).send('<p>Google sign-in could not be completed. If an account already uses a password, sign in with it.</p><a href="kisanmandi://google-auth?error=denied">Return to Kisan Mandi Live</a>');
  const parsed = z.object({ state: stringToken, code: z.string().min(1).max(2048) }).safeParse(req.query);
  if (!parsed.success) return failure();
  const { state, code } = parsed.data;
  const attempt = await Attempt.findOneAndUpdate({ state, expiresAt: alive(), callbackClaimed: false }, { callbackClaimed: true });
  if (!attempt) return failure();
  try {
    const { client, secret, redirect } = config();
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", body: new URLSearchParams({ code, client_id: client, client_secret: secret,
        redirect_uri: redirect, grant_type: "authorization_code", code_verifier: attempt.verifier }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const info = await response.json().catch(() => ({}));
      const reason = ["invalid_client", "invalid_grant", "redirect_uri_mismatch"].includes(info.error) ? info.error : "exchange_failed";
      console.warn("Google OAuth exchange failed", { reason, status: response.status });
      return failure();
    }
    const result = await response.json();
    const user = await loginWithGoogleService({ credential: result.id_token }, { nonce: attempt.nonce, audience: client });
    const ticket = random();
    const updated = await Attempt.updateOne({ _id: attempt._id, expiresAt: alive() }, {
      $set: { ticketHash: hash(ticket), userId: user._id, sessionVersion: user.sessionVersion ?? 0 },
      $unset: { verifier: 1, nonce: 1 },
    });
    if (!updated.matchedCount) return failure();
    res.send('<p>Google sign-in complete.</p><a href="' + deepLink + '?ticket=' + ticket + '">Return to Kisan Mandi Live</a>');
  } catch {
    return failure();
  }
});

export const redeemMobileGoogle = asyncHandler(async (req, res) => {
  const { claim, ticket } = z.object({ claim: stringToken, ticket: stringToken }).parse(req.body);
  const attempt = await Attempt.findOneAndDelete({ claimHash: hash(claim), ticketHash: hash(ticket), expiresAt: alive() });
  if (!attempt?.userId) throw new ApiError(401, "Google sign-in expired. Try again.");
  const user = await User.findById(attempt.userId).select("-password");
  if (!user || user.isBlocked || user.isActive === false || (user.sessionVersion ?? 0) !== attempt.sessionVersion) {
    throw new ApiError(401, "Google sign-in expired. Try again.");
  }
  return sendSession(req, res, 200, "Google login successful", user);
});
