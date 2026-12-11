import mongoose from "mongoose";

const followSchema = new mongoose.Schema(
    {
        // User who sends the follow request
        follower: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // User who receives the follow request
        following: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Instagram-style request status
        status: {
            type: String,
            enum: [
                "pending",
                "accepted",
                "rejected",
            ],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);


// ======================================================
// PREVENT DUPLICATE REQUESTS
// ======================================================

followSchema.index(
    {
        follower: 1,
        following: 1,
    },
    {
        unique: true,
    }
);


// ======================================================
// FAST QUERIES
// ======================================================

followSchema.index({
    following: 1,
    status: 1,
});

followSchema.index({
    follower: 1,
    status: 1,
});


export default mongoose.model(
    "Follow",
    followSchema
);