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

            const user =
                await getProfileService(
                    req.params.userId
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