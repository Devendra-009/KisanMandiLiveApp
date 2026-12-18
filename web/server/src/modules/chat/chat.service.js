import { encryptMessage, readableMessage } from "./chat.crypto.js";
import mongoose from "mongoose";
import {getIO} from "../../socket/socket.js";

import Message from "./chat.model.js";
import User from "../user/user.model.js";
import ApiError from "../../utils/ApiError.js";

import {
    createNotificationService,
} from "../notification/notification.service.js";


// ======================================================
// SEND MESSAGE
// ======================================================

export const sendMessageService = async ({
    sender,
    receiver,
    message,
}) => {

    // --------------------------------------------------
    // Validate receiver
    // --------------------------------------------------

    if (!receiver) {
        throw new ApiError(
            400,
            "Receiver is required"
        );
    }


    // --------------------------------------------------
    // Validate receiver ObjectId
    // --------------------------------------------------

    if (
        !mongoose.Types.ObjectId.isValid(
            receiver
        )
    ) {
        throw new ApiError(
            400,
            "Invalid receiver ID"
        );
    }


    // --------------------------------------------------
    // Validate message
    // --------------------------------------------------

    if (typeof message !== "string" || !message.trim() || message.trim().length > 2000) {
        throw new ApiError(
            400,
            "Enter a message of 1 to 2000 characters"
        );
    }


    // --------------------------------------------------
    // Prevent self messaging
    // --------------------------------------------------

    if (
        sender.toString() ===
        receiver.toString()
    ) {
        throw new ApiError(
            400,
            "You cannot message yourself"
        );
    }


    // --------------------------------------------------
    // Check receiver exists
    // --------------------------------------------------

    const receiverUser =
        await User.findById(receiver)
            .select("_id fullName profileImage role isActive isBlocked");

    if (!receiverUser) {
        throw new ApiError(
            404,
            "Receiver not found"
        );
    }


    // --------------------------------------------------
    // Check receiver account
    // --------------------------------------------------

    if (!receiverUser.isActive) {
        throw new ApiError(
            400,
            "This user account is inactive"
        );
    }


    if (receiverUser.isBlocked) {
        throw new ApiError(
            403,
            "You cannot message this user"
        );
    }


    // --------------------------------------------------
    // Create message
    // --------------------------------------------------

    const messageId = new mongoose.Types.ObjectId();
    const newMessage =
        await Message.create({
            sender,
            receiver,
            _id: messageId,
            message: encryptMessage(message.trim(), messageId, sender, receiver),
            messageEncrypted: true,
        });


    // --------------------------------------------------
    // Create notification
    // IMPORTANT:
    // notification service expects `recipient`
    // --------------------------------------------------

    try {

        await createNotificationService({

            sender,

            recipient: receiver,

            type: "message",

            title: "New Message",

            message: "sent you a message",

        });

    } catch (error) {

        // Notification failure should NOT
        // make the actual message fail.

        console.error(
            "Message notification failed:",
            error.message
        );
    }


    // --------------------------------------------------
    // Return populated message
    // --------------------------------------------------

    const populatedMessage =
        await Message.findById(
            newMessage._id
        )
            .populate(
                "sender",
                "fullName profileImage role"
            )
            .populate(
                "receiver",
                "fullName profileImage role"
            );


    try {
        const io = getIO();
        const chatId = [String(sender), String(receiver)].sort().join("_");
        io.to(`chat:${chatId}`).emit("receiveMessage", readableMessage(populatedMessage));
    } catch (error) {
        console.error("Realtime message emit failed:", error.message);
    }

    return readableMessage(populatedMessage);
};


// ======================================================
// GET ONE CONVERSATION
// ======================================================

export const getConversationService = async ({
    userId,
    otherUserId,
}) => {

    // --------------------------------------------------
    // Validate user ID
    // --------------------------------------------------

    if (
        !mongoose.Types.ObjectId.isValid(
            otherUserId
        )
    ) {
        throw new ApiError(
            400,
            "Invalid user ID"
        );
    }


    // --------------------------------------------------
    // Make sure other user exists
    // --------------------------------------------------

    const otherUser =
        await User.findById(otherUserId)
            .select(
                "_id fullName profileImage role isActive isBlocked"
            );

    if (!otherUser) {
        throw new ApiError(
            404,
            "User not found"
        );
    }


    // --------------------------------------------------
    // Fetch messages
    // --------------------------------------------------

    const messages =
        await Message.find({

            $or: [

                {
                    sender: userId,
                    receiver: otherUserId,
                },

                {
                    sender: otherUserId,
                    receiver: userId,
                },

            ],

        })
            .populate(
                "sender",
                "fullName profileImage role"
            )
            .populate(
                "receiver",
                "fullName profileImage role"
            )
            .sort({
                createdAt: 1,
            });


    return messages.map(readableMessage);
};


// ======================================================
// GET ALL CONVERSATIONS
// ======================================================

export const getConversationsService =
    async (userId) => {

        // --------------------------------------------------
        // Fetch all messages involving current user
        // --------------------------------------------------

        const messages =
            await Message.find({

                $or: [

                    {
                        sender: userId,
                    },

                    {
                        receiver: userId,
                    },

                ],

            })
                .populate(
                    "sender",
                    "fullName profileImage role"
                )
                .populate(
                    "receiver",
                    "fullName profileImage role"
                )
                .sort({
                    createdAt: -1,
                });


        const conversations = [];

        const seenUsers = new Set();


        // --------------------------------------------------
        // Build unique conversations
        // --------------------------------------------------

        for (const message of messages) {

            if (
                !message.sender ||
                !message.receiver
            ) {
                continue;
            }


            const otherUser =
                message.sender._id.toString() ===
                userId.toString()

                    ? message.receiver

                    : message.sender;


            if (!otherUser?._id) {
                continue;
            }


            const otherUserId =
                otherUser._id.toString();


            // Already added this conversation
            if (
                seenUsers.has(
                    otherUserId
                )
            ) {
                continue;
            }


            seenUsers.add(
                otherUserId
            );


            // --------------------------------------------------
            // Count unread messages
            // --------------------------------------------------

            const unreadCount =
                await Message.countDocuments({

                    sender: otherUser._id,

                    receiver: userId,

                    isRead: false,

                });


            conversations.push({

                user: otherUser,

                lastMessage: readableMessage(message),

                unreadCount,

            });
        }


        return conversations;
    };


// ======================================================
// SEARCH CHAT USERS
// ======================================================

export const searchChatUsersService = async ({
    userId,
    query,
}) => {

    // --------------------------------------------------
    // Empty search
    // --------------------------------------------------

    if (!query?.trim()) {
        return [];
    }


    // --------------------------------------------------
    // Escape regex special characters
    // --------------------------------------------------

    const escapedQuery =
        query
            .trim()
            .replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );


    const regex =
        new RegExp(
            escapedQuery,
            "i"
        );


    // --------------------------------------------------
    // Search users
    //
    // IMPORTANT:
    // User model does NOT contain userName.
    // --------------------------------------------------

    const users =
        await User.find({

            _id: {
                $ne: userId,
            },

            isActive: true,

            isBlocked: false,

            $or: [

                {
                    fullName: regex,
                },

                {
                    email: regex,
                },

                {
                    phone: regex,
                },

                {
                    village: regex,
                },

                {
                    district: regex,
                },

            ],

        })
            .select(
                "_id fullName email phone profileImage role village district state"
            )
            .limit(20);


    return users;
};


// ======================================================
// MARK CONVERSATION AS READ
// ======================================================

export const markConversationAsReadService =
    async ({
        userId,
        otherUserId,
    }) => {

        if (
            !mongoose.Types.ObjectId.isValid(
                otherUserId
            )
        ) {
            throw new ApiError(
                400,
                "Invalid user ID"
            );
        }


        await Message.updateMany(

            {
                sender: otherUserId,

                receiver: userId,

                isRead: false,
            },

            {
                $set: {
                    isRead: true,
                },
            }

        );


        return true;
    };


// ======================================================
// GET TOTAL UNREAD MESSAGE COUNT
// ======================================================

export const getUnreadMessageCountService =
    async (userId) => {

        const count =
            await Message.countDocuments({

                receiver: userId,

                isRead: false,

            });


        return count;
    };