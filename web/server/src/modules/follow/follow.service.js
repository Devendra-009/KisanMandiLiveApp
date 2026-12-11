import mongoose from "mongoose";

import Follow from "./follow.model.js";
import User from "../user/user.model.js";
import ApiError from "../../utils/ApiError.js";

import {
    createNotificationService,
} from "../notification/notification.service.js";

import {
    getIO,
    getUserSocket,
} from "../../socket/socket.js";


// ======================================================
// HELPER
// ======================================================

const validateUserId = (userId) => {

    if (
        !mongoose.Types.ObjectId.isValid(userId)
    ) {
        throw new ApiError(
            400,
            "Invalid user ID"
        );
    }
};


// ======================================================
// REAL-TIME EVENT HELPER
// ======================================================

const emitToUser = (
    userId,
    event,
    data
) => {

    try {

        const io = getIO();

        const socketId =
            getUserSocket(userId);

        if (socketId) {

            io.to(socketId).emit(
                event,
                data
            );
        }

    } catch (error) {

        console.error(
            `Socket event failed [${event}]:`,
            error.message
        );
    }
};


// ======================================================
// SEND FOLLOW REQUEST
// ======================================================

export const followUserService = async (
    followerId,
    followingId
) => {

    validateUserId(followingId);

    if (
        followerId.toString() ===
        followingId.toString()
    ) {

        throw new ApiError(
            400,
            "You cannot follow yourself"
        );
    }


    const targetUser =
        await User.findById(
            followingId
        );

    if (!targetUser) {

        throw new ApiError(
            404,
            "User not found"
        );
    }


    const existingFollow =
        await Follow.findOne({
            follower: followerId,
            following: followingId,
        });


    // Already following
    if (
        existingFollow?.status ===
        "accepted"
    ) {

        throw new ApiError(
            400,
            "Already following this user"
        );
    }


    // Request already sent
    if (
        existingFollow?.status ===
        "pending"
    ) {

        throw new ApiError(
            400,
            "Follow request already sent"
        );
    }


    const nextStatus = targetUser.isPrivate ? "pending" : "accepted";
    let followRequest;

    if (existingFollow?.status === "rejected") {
        existingFollow.status = nextStatus;
        followRequest = await existingFollow.save();
    } else {
        followRequest = await Follow.create({
            follower: followerId,
            following: followingId,
            status: nextStatus,
        });
    }


    try {
        await createNotificationService({
            sender: followerId,
            recipient: followingId,
            type: "follow",
            title: nextStatus === "accepted" ? "New follower" : "New follow request",
            message: nextStatus === "accepted" ? "started following you" : "sent you a follow request",
        });
    } catch (error) {
        console.error("Follow notification failed:", error.message);
    }

    if (nextStatus === "accepted") {
        emitToUser(followingId, "followAccepted", {followerId, followingId, status:"accepted"});
        emitToUser(followerId, "followCompleted", {followerId, followingId, status:"accepted"});
    } else {
        emitToUser(followingId, "followRequestReceived", {requestId:followRequest._id,followerId,followingId,status:"pending"});
    }

    return {
        requestId:
            followRequest._id,

        status: nextStatus,
    };
};


// ======================================================
// CANCEL FOLLOW REQUEST
// ======================================================

export const cancelFollowRequestService =
    async (
        followerId,
        followingId
    ) => {

        validateUserId(followingId);


        const request =
            await Follow.findOne({
                follower: followerId,

                following: followingId,

                status: "pending",
            });


        if (!request) {

            throw new ApiError(
                404,
                "Follow request not found"
            );
        }


        await Follow.deleteOne({
            _id: request._id,
        });


        // Real-time update
        emitToUser(
            followingId,
            "followRequestCancelled",
            {
                requestId:
                    request._id,

                followerId,

                followingId,
            }
        );


        return true;
    };


// ======================================================
// ACCEPT FOLLOW REQUEST
// ======================================================

export const acceptFollowRequestService =
    async (
        userId,
        requestId
    ) => {

        if (
            !mongoose.Types.ObjectId.isValid(
                requestId
            )
        ) {

            throw new ApiError(
                400,
                "Invalid request ID"
            );
        }


        const request =
            await Follow.findOne({
                _id: requestId,

                following: userId,

                status: "pending",
            });


        if (!request) {

            throw new ApiError(
                404,
                "Follow request not found"
            );
        }


        request.status =
            "accepted";

        await request.save();


        // ==================================================
        // NOTIFY REQUEST SENDER
        // ==================================================

        try {

            await createNotificationService({
                sender: userId,

                recipient:
                    request.follower,

                type: "follow",

                title:
                    "Follow Request Accepted",

                message:
                    "accepted your follow request",
            });

        } catch (error) {

            console.error(
                "Accept notification failed:",
                error.message
            );
        }


        // ==================================================
        // REAL-TIME ACCEPT EVENT
        // ==================================================

        emitToUser(
            request.follower,
            "followRequestAccepted",
            {
                requestId:
                    request._id,

                followerId:
                    request.follower,

                followingId:
                    request.following,

                status: "accepted",
            }
        );


        // ==================================================
        // UPDATE CURRENT USER
        // ==================================================

        emitToUser(
            userId,
            "followAccepted",
            {
                requestId:
                    request._id,

                followerId:
                    request.follower,

                followingId:
                    request.following,

                status: "accepted",
            }
        );


        return {
            requestId:
                request._id,

            status: "accepted",
        };
    };


// ======================================================
// REJECT FOLLOW REQUEST
// ======================================================

export const rejectFollowRequestService =
    async (
        userId,
        requestId
    ) => {

        if (
            !mongoose.Types.ObjectId.isValid(
                requestId
            )
        ) {

            throw new ApiError(
                400,
                "Invalid request ID"
            );
        }


        const request =
            await Follow.findOne({
                _id: requestId,

                following: userId,

                status: "pending",
            });


        if (!request) {

            throw new ApiError(
                404,
                "Follow request not found"
            );
        }


        request.status =
            "rejected";

        await request.save();


        // ==================================================
        // REAL-TIME REJECT EVENT
        // ==================================================

        emitToUser(
            request.follower,
            "followRequestRejected",
            {
                requestId:
                    request._id,

                followerId:
                    request.follower,

                followingId:
                    request.following,

                status: "rejected",
            }
        );


        return {
            requestId:
                request._id,

            status: "rejected",
        };
    };


// ======================================================
// UNFOLLOW
// ======================================================

export const unfollowUserService =
    async (
        followerId,
        followingId
    ) => {

        validateUserId(followingId);


        const follow =
            await Follow.findOne({
                follower: followerId,

                following: followingId,

                status: "accepted",
            });


        if (!follow) {

            throw new ApiError(
                404,
                "You are not following this user"
            );
        }


        await Follow.deleteOne({
            _id: follow._id,
        });


        // ==================================================
        // REAL-TIME UNFOLLOW
        // ==================================================

        emitToUser(
            followingId,
            "userUnfollowed",
            {
                followerId,

                followingId,

                status: "none",
            }
        );


        emitToUser(
            followerId,
            "unfollowCompleted",
            {
                followerId,

                followingId,

                status: "none",
            }
        );


        return true;
    };


// ======================================================
// GET FOLLOW STATUS
// ======================================================

export const getFollowStatusService =
    async (
        currentUserId,
        otherUserId
    ) => {

        validateUserId(otherUserId);


        if (
            currentUserId.toString() ===
            otherUserId.toString()
        ) {

            return {
                status: "self",
            };
        }


        // Current user → other user
        const outgoing =
            await Follow.findOne({
                follower:
                    currentUserId,

                following:
                    otherUserId,
            });


        if (
            outgoing?.status ===
            "accepted"
        ) {

            return {
                status: "following",
            };
        }


        if (
            outgoing?.status ===
            "pending"
        ) {

            return {
                status: "requested",
            };
        }


        // Other user → current user
        const incoming =
            await Follow.findOne({
                follower:
                    otherUserId,

                following:
                    currentUserId,

                status: "accepted",
            });


        if (incoming) {

            return {
                status: "follower",
            };
        }


        // Incoming request
        const incomingRequest =
            await Follow.findOne({
                follower:
                    otherUserId,

                following:
                    currentUserId,

                status: "pending",
            });


        if (incomingRequest) {

            return {
                status: "incoming",

                requestId:
                    incomingRequest._id,
            };
        }


        return {
            status: "none",
        };
    };


// ======================================================
// GET FOLLOWERS
// ======================================================

export const getFollowersService =
    async (userId) => {

        validateUserId(userId);


        return await Follow.find({
            following: userId,

            status: "accepted",
        })
            .populate(
                "follower",
                "fullName profileImage role village district state"
            )
            .sort({
                createdAt: -1,
            });
    };


// ======================================================
// GET FOLLOWING
// ======================================================

export const getFollowingService =
    async (userId) => {

        validateUserId(userId);


        return await Follow.find({
            follower: userId,

            status: "accepted",
        })
            .populate(
                "following",
                "fullName profileImage role village district state"
            )
            .sort({
                createdAt: -1,
            });
    };


// ======================================================
// GET FOLLOW REQUESTS
// ======================================================

export const getFollowRequestsService =
    async (userId) => {

        return await Follow.find({
            following: userId,

            status: "pending",
        })
            .populate(
                "follower",
                "fullName profileImage role village district state"
            )
            .sort({
                createdAt: -1,
            });
    };


// ======================================================
// SUGGESTIONS
// ======================================================

export const suggestedFarmersService =
    async (userId) => {

        const following =
            await Follow.find({
                follower: userId,

                status: {
                    $in: [
                        "pending",
                        "accepted",
                    ],
                },
            }).select(
                "following"
            );


        const followers =
            await Follow.find({
                following: userId,

                status: {
                    $in: [
                        "pending",
                        "accepted",
                    ],
                },
            }).select(
                "follower"
            );


        const excludedIds = [

            userId,

            ...following.map(
                (item) =>
                    item.following
            ),

            ...followers.map(
                (item) =>
                    item.follower
            ),

        ];


        return await User.find({

            _id: {
                $nin: excludedIds,
            },

        })
            .select(
                "fullName profileImage role village district state"
            )
            .limit(10);
    };