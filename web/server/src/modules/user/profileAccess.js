import mongoose from "mongoose";
import User from "./user.model.js";
import Follow from "../follow/follow.model.js";
import ApiError from "../../utils/ApiError.js";

export async function profileAccess(viewer, targetId) {
  if (!mongoose.isObjectIdOrHexString(targetId)) throw new ApiError(400, "Invalid user ID");
  const target = await User.findById(targetId)
    .select("fullName profileImage coverImage bio village district state role isPrivate isBlocked isActive isVerifiedFarmer").lean();
  if (!target || target.isBlocked || target.isActive === false) throw new ApiError(404, "User not found");
  const self = String(viewer._id) === String(targetId);
  const visible = self || viewer.role === "admin" || !target.isPrivate || Boolean(await Follow.exists({
    following: targetId, follower: viewer._id, status: "accepted",
  }));
  const { isBlocked, isActive, ...publicFields } = target;
  return { visible, profile: visible ? publicFields : {
    _id: target._id, fullName: target.fullName, profileImage: target.profileImage, role: target.role, isPrivate: true,
  } };
}
