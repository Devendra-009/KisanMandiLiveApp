import api from "@/api/axios";


// ======================================================
// SEND MESSAGE
// ======================================================

export const sendMessage = async ({
    receiver,
    message,
}) => {

    const response = await api.post(
        "/chats/send",
        {
            receiver,
            message,
        }
    );

    return response.data;
};


// ======================================================
// GET ALL CONVERSATIONS
// ======================================================

export const getConversations = async () => {

    const response = await api.get(
        "/chats/conversations"
    );

    return response.data;
};


// ======================================================
// GET ONE CONVERSATION
// ======================================================

export const getConversation = async (
    userId
) => {

    const response = await api.get(
        `/chats/conversation/${userId}`
    );

    return response.data;
};


// ======================================================
// MARK CONVERSATION AS READ
// ======================================================

export const markConversationAsRead =
    async (userId) => {

        const response = await api.patch(
            `/chats/conversation/${userId}/read`
        );

        return response.data;
    };


// ======================================================
// GET UNREAD MESSAGE COUNT
// ======================================================

export const getUnreadMessageCount =
    async () => {

        const response = await api.get(
            "/chats/unread-count"
        );

        return response.data;
    };


// ======================================================
// SEARCH USERS
// ======================================================

export const searchChatUsers = async (
    query
) => {

    if (!query?.trim()) {
        return {
            success: true,
            data: [],
        };
    }

    const response = await api.get(
        `/chats/users/search?q=${encodeURIComponent(
            query.trim()
        )}`
    );

    return response.data;
};