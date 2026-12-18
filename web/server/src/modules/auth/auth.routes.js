import express from "express";
import { beginMobileGoogle, finishGoogleCallback, redeemMobileGoogle } from "./mobileGoogle.js";
import { rateLimit } from "express-rate-limit";
import { requestPasswordReset, resetPassword } from "./passwordReset.js";

import {
  register,
  login,
  googleLogin,
  logout,
  getCurrentUser,
} from "./auth.controller.js";

import authMiddleware from "../../middleware/auth.middleware.js";

import {
  authLimiter,
} from "../../middleware/rateLimiters.js";

const router = express.Router();

// Public authentication routes

const recoveryLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false,
  message: { success: false, message: "Too many recovery requests. Try again later." } });
router.post("/forgot-password", recoveryLimit, requestPasswordReset);
router.post("/reset-password", recoveryLimit, resetPassword);
router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.post("/google", authLimiter, googleLogin);
router.post("/google/mobile/start", recoveryLimit, beginMobileGoogle);
router.get("/google/mobile/callback", recoveryLimit, finishGoogleCallback);
router.post("/google/mobile/finish", recoveryLimit, redeemMobileGoogle);

// Protected authentication routes

router.get("/me", authMiddleware, getCurrentUser);

// Logout

router.post("/logout", logout);

export default router;