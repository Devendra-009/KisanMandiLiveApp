import {
    sendMessageService,
    getConversationService,
    getConversationsService,
    markConversationAsReadService,
    getUnreadMessageCountService,
    searchChatUsersService,
} from "./chat.service.js";


// ======================================================
// SEND MESSAGE
// ======================================================

export const sendMessage = async (
    req,
    res,
    next
) => {
    try {

        const message =
            await sendMessageService({
                sender: req.user._id,
                receiver: req.body.receiver,
                message: req.body.message,
            });

        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Message sent successfully",
            data: message,
        });

    } catch (error) {
        next(error);
    }
};


// ======================================================
// GET ONE CONVERSATION
// ======================================================

export const getConversation = async (
    req,
    res,
    next
) => {
    try {

        const messages =
            await getConversationService({
                userId: req.user._id,
                otherUserId: req.params.userId,
            });

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Conversation fetched successfully",
            data: messages,
        });

    } catch (error) {
        next(error);
    }
};


// ======================================================
// GET ALL CONVERSATIONS
// ======================================================

export const getConversations = async (
    req,
    res,
    next
) => {
    try {

        const conversations =
            await getConversationsService(
                req.user._id
            );

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Conversations fetched successfully",
            data: conversations,
        });

    } catch (error) {
        next(error);
    }
};


// ======================================================
// MARK CONVERSATION AS READ
// ======================================================

export const markConversationAsRead =
    async (
        req,
        res,
        next
    ) => {

        try {

            await markConversationAsReadService({
                userId: req.user._id,
                otherUserId: req.params.userId,
            });

            res.status(200).json({
                success: true,
                statusCode: 200,
                message: "Messages marked as read",
            });

        } catch (error) {
            next(error);
        }
    };


// ======================================================
// GET UNREAD MESSAGE COUNT
// ======================================================

export const getUnreadMessageCount =
    async (
        req,
        res,
        next
    ) => {

        try {

            const count =
                await getUnreadMessageCountService(
                    req.user._id
                );

            res.status(200).json({
                success: true,
                statusCode: 200,
                data: {
                    count,
                },
            });

        } catch (error) {
            next(error);
        }
    };


// ======================================================
// SEARCH CHAT USERS
// ======================================================

export const searchChatUsers = async (
    req,
    res,
    next
) => {

    try {

        const users =
            await searchChatUsersService({
                userId: req.user._id,
                query: req.query.q || "",
            });

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Chat users fetched successfully",
            data: users,
        });

    } catch (error) {
        next(error);
    }
};