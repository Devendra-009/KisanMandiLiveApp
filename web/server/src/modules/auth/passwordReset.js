import { createHmac, randomInt } from "node:crypto";
import bcrypt from "bcrypt";
import { z } from "zod";
import User from "../user/user.model.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { disconnectUserSockets } from "../../socket/socket.js";

const emailSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
const resetSchema = emailSchema.extend({
  code: z.string().regex(/^[0-9]{8}$/),
  password: z.string().min(8).max(72).refine(value => Buffer.byteLength(value) <= 72, "Password is too long"),
});
const digest = (email, code) =>
  createHmac("sha256", process.env.RESET_CODE_SECRET || process.env.JWT_SECRET)
    .update("password-reset:" + email + ":" + code).digest("hex");

async function sendCode(email, code) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESET_EMAIL_FROM, to: [email],
      subject: "Kisan Mandi Live password reset",
      text: "Your password reset code is " + code + ". It expires in 10 minutes. If you did not request it, ignore this email.",
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Password reset email provider rejected the request");
}

async function issueCode(email) {
  const now = Date.now();
  const code = String(randomInt(0, 100_000_000)).padStart(8, "0");
  const codeDigest = digest(email, code);
  const user = await User.findOneAndUpdate({
    email, isBlocked: { $ne: true }, isActive: { $ne: false }, authProvider: { $ne: "google" }, password: { $type: "string" },
    $or: [{ resetRequestedAt: { $exists: false } }, { resetRequestedAt: { $lte: new Date(now - 120_000) } }],
  }, { $set: { resetRequestedAt: new Date(now), resetDigest: codeDigest, resetExpiresAt: new Date(now + 600_000), resetAttempts: 5 } },
  { projection: { _id: 1 } });
  if (user) {
    try {
      await sendCode(email, code);
    } catch (error) {
      await User.updateOne({ _id: user._id, resetDigest: codeDigest }, { $unset: { resetDigest: 1, resetExpiresAt: 1, resetAttempts: 1 } });
      throw error;
    }
  }
}

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const { email } = emailSchema.parse(req.body);
  if (!process.env.RESEND_API_KEY || !process.env.RESET_EMAIL_FROM || !(process.env.RESET_CODE_SECRET || process.env.JWT_SECRET)) {
    throw new ApiError(503, "Password recovery email is not configured.");
  }
  // Reply before lookup and email delivery to avoid exposing account existence through timing.
  res.set("Cache-Control", "no-store").status(202).json(new ApiResponse(202, "If eligible, the account will receive a reset code."));
  void issueCode(email).catch(() => console.error("Password reset email request failed"));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, password } = resetSchema.parse(req.body);
  const active = { email, isBlocked: { $ne: true }, isActive: { $ne: false }, authProvider: { $ne: "google" }, resetExpiresAt: { $gt: new Date() }, resetAttempts: { $gt: 0 } };
  const codeDigest = digest(email, code);
  const eligible = await User.exists({ ...active, resetDigest: codeDigest });
  if (!eligible) {
    await User.updateOne({ ...active, resetDigest: { $ne: codeDigest } }, { $inc: { resetAttempts: -1 } });
    throw new ApiError(400, "Invalid or expired reset code.");
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const updated = await User.findOneAndUpdate(
    { ...active, _id: eligible._id, resetExpiresAt: { $gt: new Date() }, resetDigest: codeDigest },
    { $set: { password: passwordHash }, $inc: { sessionVersion: 1 }, $unset: { resetDigest: 1, resetExpiresAt: 1, resetAttempts: 1 } },
    { projection: { _id: 1 } },
  );
  if (!updated) throw new ApiError(400, "Invalid or expired reset code.");
  disconnectUserSockets(updated._id);
  res.set("Cache-Control", "no-store").json(new ApiResponse(200, "Password updated. Sign in again."));
});
