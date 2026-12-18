import { profileAccess } from "../user/profileAccess.js";
import ApiError from "../../utils/ApiError.js";
import Follow from "./follow.model.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {
    followUserService,
    cancelFollowRequestService,
    acceptFollowRequestService,
    rejectFollowRequestService,
    unfollowUserService,
    getFollowStatusService,
    getFollowersService,
    getFollowingService,
    getFollowRequestsService,
    suggestedFarmersService,
} from "./follow.service.js";

const countFollowers = (userId) => Follow.countDocuments({ following: userId, status: "accepted" });


// ======================================================
// SEND FOLLOW REQUEST
// POST /api/follows/:userId
// ======================================================

export const followUser = asyncHandler(
    async (req, res) => {

        const result =
            await followUserService(
                req.user._id,
                req.params.userId
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Follow request sent successfully",
                { ...result, followersCount: await countFollowers(req.params.userId) }
            )
        );
    }
);


// ======================================================
// CANCEL FOLLOW REQUEST
// DELETE /api/follows/request/:userId
// ======================================================

export const cancelFollowRequest =
    asyncHandler(
        async (req, res) => {

            await cancelFollowRequestService(
                req.user._id,
                req.params.userId
            );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Follow request cancelled successfully"
                )
            );
        }
    );


// ======================================================
// ACCEPT FOLLOW REQUEST
// PATCH /api/follows/request/:requestId/accept
// ======================================================

export const acceptFollowRequest =
    asyncHandler(
        async (req, res) => {

            const result =
                await acceptFollowRequestService(
                    req.user._id,
                    req.params.requestId
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Follow request accepted successfully",
                    result
                )
            );
        }
    );


// ======================================================
// REJECT FOLLOW REQUEST
// DELETE /api/follows/request/:requestId/reject
// ======================================================

export const rejectFollowRequest =
    asyncHandler(
        async (req, res) => {

            const result =
                await rejectFollowRequestService(
                    req.user._id,
                    req.params.requestId
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Follow request rejected successfully",
                    result
                )
            );
        }
    );


// ======================================================
// UNFOLLOW
// DELETE /api/follows/:userId
// ======================================================

export const unfollowUser = asyncHandler(
    async (req, res) => {

        await unfollowUserService(
            req.user._id,
            req.params.userId
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                "User unfollowed successfully"
            )
        );
    }
);


// ======================================================
// FOLLOW STATUS
// GET /api/follows/status/:userId
// ======================================================

export const getFollowStatus =
    asyncHandler(
        async (req, res) => {

            const result =
                await getFollowStatusService(
                    req.user._id,
                    req.params.userId
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Follow status fetched successfully",
                    { ...result, followersCount: await countFollowers(req.params.userId) }
                )
            );
        }
    );


// ======================================================
// FOLLOWERS
// GET /api/follows/followers/:userId
// ======================================================

export const getFollowers =
    asyncHandler(
        async (req, res) => {

            if (!(await profileAccess(req.user, req.params.userId)).visible) throw new ApiError(403, "This profile is private.");
            const followers =
                await getFollowersService(
                    req.params.userId
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Followers fetched successfully",
                    followers
                )
            );
        }
    );


// ======================================================
// FOLLOWING
// GET /api/follows/following/:userId
// ======================================================

export const getFollowing =
    asyncHandler(
        async (req, res) => {

            if (!(await profileAccess(req.user, req.params.userId)).visible) throw new ApiError(403, "This profile is private.");
            const following =
                await getFollowingService(
                    req.params.userId
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Following fetched successfully",
                    following
                )
            );
        }
    );


// ======================================================
// FOLLOW REQUESTS
// GET /api/follows/requests
// ======================================================

export const getFollowRequests =
    asyncHandler(
        async (req, res) => {

            const requests =
                await getFollowRequestsService(
                    req.user._id
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Follow requests fetched successfully",
                    requests
                )
            );
        }
    );


// ======================================================
// SUGGESTIONS
// GET /api/follows/suggestions/me
// ======================================================

export const suggestedFarmers =
    asyncHandler(
        async (req, res) => {

            const users =
                await suggestedFarmersService(
                    req.user._id
                );

            return res.status(200).json(
                new ApiResponse(
                    200,
                    "Suggested users fetched successfully",
                    users
                )
            );
        }
    );