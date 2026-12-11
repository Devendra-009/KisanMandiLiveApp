import express from "express";

import protect from "../../middleware/auth.middleware.js";

import {
    sendMessage,
    getConversation,
    getConversations,
    markConversationAsRead,
    getUnreadMessageCount,
    searchChatUsers,
} from "./chat.controller.js";

const router = express.Router();


// ======================================================
// SEARCH USERS
// ======================================================

router.get(
    "/users/search",
    protect,
    searchChatUsers
);


// ======================================================
// SEND MESSAGE
// ======================================================

router.post(
    "/send",
    protect,
    sendMessage
);


// ======================================================
// GET ALL CONVERSATIONS
// ======================================================

router.get(
    "/conversations",
    protect,
    getConversations
);


// ======================================================
// GET ONE CONVERSATION
// ======================================================

router.get(
    "/conversation/:userId",
    protect,
    getConversation
);


// ======================================================
// MARK CONVERSATION AS READ
// ======================================================

router.patch(
    "/conversation/:userId/read",
    protect,
    markConversationAsRead
);


// ======================================================
// GET TOTAL UNREAD MESSAGE COUNT
// ======================================================

router.get(
    "/unread-count",
    protect,
    getUnreadMessageCount
);


export default router;