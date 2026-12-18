import { profileAccess } from "./profileAccess.js";
import Post from "../post/post.model.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {
    getProfileService,
    updateUserProfileService,
    calculateProfileCompletionService,
} from "./user.service.js";


// ======================================================
// GET MY PROFILE
// GET /api/users/profile
// ======================================================

export const getProfile = asyncHandler(
    async (req, res) => {

        const user =
            await getProfileService(
                req.user._id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Profile fetched successfully",
                user
            )
        );
    }
);


// ======================================================
// GET ANY USER PROFILE
// GET /api/users/profile/:userId
// ======================================================

export const getUserProfile =
    asyncHandler(
        async (req, res) => {

            const { profile, visible } = await profileAccess(req.user, req.params.userId);
            const filter = { farmer: req.params.userId, isActive: true, moderationStatus: "approved" };
            const [posts, postCount] = visible ? await Promise.all([
                Post.find(filter).populate("farmer", "fullName profileImage")
                  .populate("crop", "name nameHi").populate("mandi", "name nameHi district state")
                  .sort({ createdAt: -1, _id: -1 }).limit(50).lean(),
                Post.countDocuments(filter),
            ]) : [[], 0];
            const user = { ...profile, posts, postCount };

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Profile fetched successfully",
                    user
                )
            );
        }
    );


// ======================================================
// UPDATE MY PROFILE
// PUT /api/users/profile
// ======================================================

export const updateProfile =
    asyncHandler(
        async (req, res) => {

            const updatedUser =
                await updateUserProfileService(
                    req.user._id,
                    req.body,
                    req.files
                );

            const profileCompleted =
                await calculateProfileCompletionService(
                    req.user._id
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Profile updated successfully",
                    {
                        user: updatedUser,
                        profileCompleted,
                    }
                )
            );
        }
    );


// ======================================================
// PROFILE COMPLETION
// GET /api/users/profile/completion
// ======================================================

export const getProfileCompletion =
    asyncHandler(
        async (req, res) => {

            const profileCompleted =
                await calculateProfileCompletionService(
                    req.user._id
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Profile completion fetched successfully",
                    {
                        profileCompleted,
                    }
                )
            );
        }
    );