import express from "express";

import authMiddleware from "../../middleware/auth.middleware.js";

import {
    followUser,
    cancelFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    unfollowUser,
    getFollowStatus,
    getFollowers,
    getFollowing,
    getFollowRequests,
    suggestedFarmers,
} from "./follow.controller.js";

const router = express.Router();


// ======================================================
// SEND FOLLOW REQUEST
// POST /api/follows/:userId
// ======================================================

router.post(
    "/:userId",
    authMiddleware,
    followUser
);


// ======================================================
// UNFOLLOW
// DELETE /api/follows/:userId
// ======================================================

router.delete(
    "/:userId",
    authMiddleware,
    unfollowUser
);


// ======================================================
// CANCEL FOLLOW REQUEST
// DELETE /api/follows/request/:userId
// ======================================================

router.delete(
    "/request/:userId",
    authMiddleware,
    cancelFollowRequest
);


// ======================================================
// ACCEPT FOLLOW REQUEST
// PATCH /api/follows/request/:requestId/accept
// ======================================================

router.patch(
    "/request/:requestId/accept",
    authMiddleware,
    acceptFollowRequest
);


// ======================================================
// REJECT FOLLOW REQUEST
// DELETE /api/follows/request/:requestId/reject
// ======================================================

router.delete(
    "/request/:requestId/reject",
    authMiddleware,
    rejectFollowRequest
);


// ======================================================
// FOLLOW STATUS
// GET /api/follows/status/:userId
// ======================================================

router.get(
    "/status/:userId",
    authMiddleware,
    getFollowStatus
);


// ======================================================
// FOLLOWERS
// GET /api/follows/followers/:userId
// ======================================================

router.get(
    "/followers/:userId",
    authMiddleware,
    getFollowers
);


// ======================================================
// FOLLOWING
// GET /api/follows/following/:userId
// ======================================================

router.get(
    "/following/:userId",
    authMiddleware,
    getFollowing
);


// ======================================================
// FOLLOW REQUESTS
// GET /api/follows/requests
// ======================================================

router.get(
    "/requests",
    authMiddleware,
    getFollowRequests
);


// ======================================================
// SUGGESTIONS
// GET /api/follows/suggestions/me
// ======================================================

router.get(
    "/suggestions/me",
    authMiddleware,
    suggestedFarmers
);


export default router;