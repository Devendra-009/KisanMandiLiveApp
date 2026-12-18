import { z } from "zod"; import { unlink } from "node:fs/promises"; import User from "./user.model.js"; import Post from "../post/post.model.js"; import ApiError from "../../utils/ApiError.js"; import {uploadOnCloudinary} from "../../utils/cloudinary.js";
export const getProfileService=async userId=>{const user=await User.findById(userId).populate({path:"savedPosts",populate:[{path:"farmer",select:"fullName profileImage"},{path:"crop",select:"name"},{path:"mandi",select:"name district state"}]}).lean();if(!user)throw new ApiError(404,"User not found");const posts=await Post.find({farmer:userId,isActive:true,moderationStatus:"approved"}).populate("farmer","fullName profileImage").populate("crop","name").populate("mandi","name district state").sort({createdAt:-1}).limit(50).lean();user.posts=posts;user.postCount=posts.length;delete user.password;return user};
export const updateUserProfileService = async (userId, body, files) => {
  const uploads = Object.values(files ?? {}).flat();
  try {
    const user = await User.findById(userId).select("+password");
    if (!user) throw new ApiError(404, "User not found");
    const contacts = z.object({
      email: z.string().trim().toLowerCase().email().max(254).optional().or(z.literal("")),
      phone: z.string().trim().regex(/^[0-9]{10}$/).optional().or(z.literal("")),
      currentPassword: z.string().max(128).optional(),
    }).parse(body);
    for (const field of ["email", "phone"]) {
      const value = contacts[field];
      if (value === undefined || value === (user[field] ?? "")) continue;
      if (user.authProvider === "google" || !contacts.currentPassword || !(await user.comparePassword(contacts.currentPassword))) {
        throw new ApiError(403, "Confirm your current password to change account contact details.");
      }
      if (field === "email" && !value && !(contacts.phone ?? user.phone)) throw new ApiError(400, "Keep at least one sign-in identifier.");
      if (field === "phone" && !value && !(contacts.email ?? user.email)) throw new ApiError(400, "Keep at least one sign-in identifier.");
      user[field] = value || undefined;
      user.resetDigest = undefined;
      user.resetExpiresAt = undefined;
      user.resetAttempts = undefined;
    }
    const allowed = ["fullName","village","district","state","language","bio","experience","farmName","farmSize","farmSizeUnit","farmingType","languages","website","facebook","instagram","linkedin","youtube"];
    for (const field of allowed) if (body[field] !== undefined) user[field] = body[field];
    for (const field of ["profileImage", "coverImage"]) {
      const file = files?.[field]?.[0];
      if (file) user[field] = (await uploadOnCloudinary(file.path)).secure_url;
    }
    await user.save();
    return user;
  } finally {
    await Promise.allSettled(uploads.map(file => unlink(file.path)));
  }
};
export const calculateProfileCompletionService=async userId=>{const user=await User.findById(userId);if(!user)throw new ApiError(404,"User not found");const fields=[user.fullName,user.phone,user.email,user.profileImage,user.coverImage,user.village,user.district,user.state,user.bio,user.farmName,user.farmSize,user.farmingType];const completed=fields.filter(v=>v!==undefined&&v!==null&&v!=="").length;const percentage=Math.round(completed/fields.length*100);user.profileCompleted=percentage;await user.save();return percentage};