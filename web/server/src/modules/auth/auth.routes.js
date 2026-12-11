import express from "express";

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

router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.post("/google", authLimiter, googleLogin);

// Protected authentication routes

router.get("/me", authMiddleware, getCurrentUser);

// Logout

router.post("/logout", logout);

export default router;