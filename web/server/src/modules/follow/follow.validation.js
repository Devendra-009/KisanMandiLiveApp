import { z } from "zod";


// ======================================================
// USER ID PARAM
// ======================================================

const userIdParam = z.object({
    userId: z
        .string()
        .min(1, "User ID is required"),
});


// ======================================================
// REQUEST ID PARAM
// ======================================================

const requestIdParam = z.object({
    requestId: z
        .string()
        .min(1, "Request ID is required"),
});


// ======================================================
// FOLLOW
// ======================================================

export const followUserSchema = z.object({
    params: userIdParam,
});


// ======================================================
// UNFOLLOW
// ======================================================

export const unfollowUserSchema = z.object({
    params: userIdParam,
});


// ======================================================
// CANCEL REQUEST
// ======================================================

export const cancelFollowRequestSchema =
    z.object({
        params: userIdParam,
    });


// ======================================================
// ACCEPT REQUEST
// ======================================================

export const acceptFollowRequestSchema =
    z.object({
        params: requestIdParam,
    });


// ======================================================
// REJECT REQUEST
// ======================================================

export const rejectFollowRequestSchema =
    z.object({
        params: requestIdParam,
    });


// ======================================================
// FOLLOW STATUS
// ======================================================

export const getFollowStatusSchema =
    z.object({
        params: userIdParam,
    });


// ======================================================
// FOLLOWERS
// ======================================================

export const getFollowersSchema =
    z.object({
        params: userIdParam,
    });


// ======================================================
// FOLLOWING
// ======================================================

export const getFollowingSchema =
    z.object({
        params: userIdParam,
    });