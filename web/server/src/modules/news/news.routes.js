import express from "express";
import { unlink } from "node:fs/promises";
import { z } from "zod";
import News from "./news.model.js";
import auth from "../../middleware/auth.middleware.js";
import role from "../../middleware/role.middleware.js";
import upload from "../../middleware/upload.middleware.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../../utils/cloudinary.js";
import { recordAudit } from "../audit/audit.service.js";

const router = express.Router();
const admin = [auth, role("admin")];
const schema = z.object({
  title: z.string().trim().min(1).max(120),
  titleHi: z.string().trim().max(120).optional(),
  body: z.string().trim().min(1).max(6000),
  bodyHi: z.string().trim().max(6000).optional(),
  kind: z.enum(["news", "announcement"]),
});
router.get("/", asyncHandler(async (_req, res) => {
  const [items, announcement] = await Promise.all([
    News.find({ isActive: true }).select("-author").sort({ createdAt: -1, _id: -1 }).limit(30).lean(),
    News.findOne({ isActive: true, kind: "announcement" }).select("-author").sort({ createdAt: -1, _id: -1 }).lean(),
  ]);
  res.json(new ApiResponse(200, "News fetched", { items, announcement }));
}));
router.post("/", ...admin, upload.single("image"), asyncHandler(async (req, res) => {
  let photo;
  let article;
  try {
    const data = schema.parse(req.body);
    if (req.file) photo = await uploadOnCloudinary(req.file.path);
    article = await News.create({ ...data, author: req.user._id, imageUrl: photo?.secure_url ?? "" });
  } catch (error) {
    if (req.file) await unlink(req.file.path).catch(() => undefined);
    if (photo) await deleteFromCloudinary(photo.public_id).catch(() => undefined);
    throw error;
  }
  await recordAudit({ actor: req.user._id, action: "news.published", targetType: "News", targetId: article._id, requestId: req.requestId });
  res.status(201).json(new ApiResponse(201, "Published", article));
}));
router.delete("/:id", ...admin, asyncHandler(async (req, res) => {
  const article = await News.findByIdAndUpdate(req.params.id, { isActive: false });
  if (!article) throw new ApiError(404, "Article not found");
  await recordAudit({ actor: req.user._id, action: "news.unpublished", targetType: "News", targetId: article._id, requestId: req.requestId });
  res.json(new ApiResponse(200, "Unpublished"));
}));
export default router;
