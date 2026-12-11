import mongoose from "mongoose";

const notificationSchema =
    new mongoose.Schema(
        {
            sender: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: "User",

                required: true,
            },

            recipient: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: "User",

                required: true,
            },

            type: {
    type: String,
    enum: [
        "like",
        "comment",
        "follow",
        "save",
        "post",
        "message",
        "system",
    ],
    required: true,
},

            title: {
                type: String,

                required: true,
            },

            message: {
                type: String,

                required: true,
            },

            post: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: "Post",

                default: null,
            },

            comment: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: "Comment",

                default: null,
            },

            isRead: {
                type: Boolean,

                default: false,
            },
        },

        {
            timestamps: true,
        }
    );

export default mongoose.model(
    "Notification",
    notificationSchema
);