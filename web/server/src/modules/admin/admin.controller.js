import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import { disconnectUserSockets } from "../../socket/socket.js";
import User from "../user/user.model.js";
import Post from "../post/post.model.js";
import Comment from "../comment/comment.model.js";
import Crop from "../crop/crop.model.js";
import Mandi from "../mandi/mandi.model.js";
import Report from "../report/report.model.js";
import AuditLog from "../audit/audit.model.js";
import { recordAudit } from "../audit/audit.service.js";

const audit = (req, action, type, id, metadata = {}) => recordAudit({ actor: req.user._id, action, targetType: type, targetId: id, metadata, requestId: req.requestId });

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalUsers, totalFarmers, totalBuyers, totalPosts, totalComments, totalCrops, totalMandis, totalReports, pendingPosts, blockedUsers] = await Promise.all([User.countDocuments(), User.countDocuments({ role: "farmer" }), User.countDocuments({ role: "buyer" }), Post.countDocuments(), Comment.countDocuments(), Crop.countDocuments(), Mandi.countDocuments(), Report.countDocuments({ status: "open" }), Post.countDocuments({ moderationStatus: "pending" }), User.countDocuments({ isBlocked: true })]);
  res.json(new ApiResponse(200, "Dashboard statistics fetched successfully", { totalUsers, totalFarmers, totalBuyers, totalPosts, totalComments, totalCrops, totalMandis, totalReports, pendingPosts, blockedUsers }));
});
export const getAllUsers = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Users fetched successfully", await User.find().select("-password").sort({ createdAt: -1 }).limit(500))));
const setBlocked = (blocked) => asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.userId) throw new ApiError(400, "Administrators cannot change their own access here.");
  const user = await User.findByIdAndUpdate(req.params.userId, { isBlocked: blocked }, { new: true }).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  if (blocked) disconnectUserSockets(user._id);
  await audit(req, blocked ? "user.blocked" : "user.unblocked", "User", user._id, { email: user.email });
  res.json(new ApiResponse(200, blocked ? "User blocked successfully" : "User unblocked successfully", user));
});
export const blockUser = setBlocked(true);
export const unblockUser = setBlocked(false);
export const getAdminPosts = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Posts fetched successfully", await Post.find().populate("farmer", "fullName profileImage phone").populate("crop", "name category").populate("mandi", "name district state").sort({ reportsCount: -1, createdAt: -1 }).limit(200))));
export const moderatePost = asyncHandler(async (req, res) => {
  if (!["approved", "pending", "rejected"].includes(req.body.status)) throw new ApiError(400, "Invalid moderation status");
  const post = await Post.findByIdAndUpdate(req.params.postId, { moderationStatus: req.body.status, moderationNote: String(req.body.note || "").trim().slice(0, 500), isActive: req.body.status !== "rejected" }, { new: true }).populate("farmer", "fullName profileImage").populate("crop", "name category").populate("mandi", "name district state");
  if (!post) throw new ApiError(404, "Post not found");
  await audit(req, "post.moderated", "Post", post._id, { status: req.body.status });
  res.json(new ApiResponse(200, "Post moderation updated", post));
});
export const getReports = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Reports fetched successfully", await Report.find().populate("post").populate("reporter", "fullName profileImage role").sort({ createdAt: -1 }).limit(200))));
export const reviewReport = asyncHandler(async (req, res) => {
  const status = ["open", "reviewed", "dismissed"].includes(req.body.status) ? req.body.status : "reviewed";
  const report = await Report.findByIdAndUpdate(req.params.reportId, { status, adminNote: String(req.body.note || "").trim().slice(0, 500) }, { new: true }).populate("post");
  if (!report) throw new ApiError(404, "Report not found");
  await audit(req, "report.reviewed", "Report", report._id, { status });
  res.json(new ApiResponse(200, "Report reviewed", report));
});
const catalogChanges = (body) => ({
  ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
  ...(typeof body.nameHi === "string" ? { nameHi: body.nameHi.trim().slice(0, 120) } : {}),
});
export const getAdminCrops = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Crops", await Crop.find().sort({ name: 1 }).lean())));
export const getAdminMandis = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Mandis", await Mandi.find().sort({ name: 1 }).lean())));

export const createCropAdmin = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim(); if (!name) throw new ApiError(400, "Crop name is required");
  if (await Crop.findOne({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") })) throw new ApiError(409, "Crop already exists");
  const crop = await Crop.create({ name, nameHi: String(req.body.nameHi || "").trim().slice(0, 120), category: String(req.body.category || "Other").slice(0, 80), image: String(req.body.image || "").slice(0, 2048) });
  await audit(req, "crop.created", "Crop", crop._id, { name }); res.status(201).json(new ApiResponse(201, "Crop created", crop));
});
export const toggleCrop = asyncHandler(async (req, res) => { const crop = await Crop.findByIdAndUpdate(req.params.cropId, catalogChanges(req.body), { new: true }); if (!crop) throw new ApiError(404, "Crop not found"); await audit(req, "crop.updated", "Crop", crop._id, { isActive: crop.isActive }); res.json(new ApiResponse(200, "Crop updated", crop)); });
export const createMandiAdmin = asyncHandler(async (req, res) => { const data = { name: String(req.body.name || "").trim(), nameHi: String(req.body.nameHi || "").trim().slice(0, 120), district: String(req.body.district || "").trim(), state: String(req.body.state || "").trim(), address: String(req.body.address || "").trim(), isActive: true }; if (!data.name || !data.district || !data.state) throw new ApiError(400, "Name, district and state are required"); if (await Mandi.findOne({ name: data.name, district: data.district, state: data.state })) throw new ApiError(409, "Mandi already exists"); const mandi = await Mandi.create(data); await audit(req, "mandi.created", "Mandi", mandi._id, { name: mandi.name }); res.status(201).json(new ApiResponse(201, "Mandi created", mandi)); });
export const toggleMandi = asyncHandler(async (req, res) => { const mandi = await Mandi.findByIdAndUpdate(req.params.mandiId, catalogChanges(req.body), { new: true }); if (!mandi) throw new ApiError(404, "Mandi not found"); await audit(req, "mandi.updated", "Mandi", mandi._id, { isActive: mandi.isActive }); res.json(new ApiResponse(200, "Mandi updated", mandi)); });
export const getAuditLogs = asyncHandler(async (_req, res) => res.json(new ApiResponse(200, "Audit logs fetched successfully", await AuditLog.find().populate("actor", "fullName email role").sort({ createdAt: -1 }).limit(500))));

export const getAdminPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId)
    .populate("farmer", "fullName profileImage")
    .populate("crop", "name nameHi").populate("mandi", "name nameHi district state").lean();
  if (!post) throw new ApiError(404, "Post not found");
  res.json(new ApiResponse(200, "Post detail", post));
});
