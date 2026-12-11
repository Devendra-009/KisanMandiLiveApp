import express from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import upload from "../../middleware/upload.middleware.js";
import { cropInsights, predict, status } from "./ai.controller.js";
import { aiLimiter } from "../../middleware/rateLimiters.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/status", status);
router.get("/crop/:cropId", cropInsights);
router.post("/predict-crop", aiLimiter, upload.single("image"), predict);

export default router;
