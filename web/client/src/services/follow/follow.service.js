import api from "@/api/axios";


// ======================================================
// FOLLOW USER
// ======================================================

export const followUser = async (userId) => {

    const response = await api.post(
        `/follows/${userId}`
    );

    return response.data;
};


// ======================================================
// UNFOLLOW USER
// ======================================================

export const unfollowUser = async (userId) => {

    const response = await api.delete(
        `/follows/${userId}`
    );

    return response.data;
};


// ======================================================
// CANCEL FOLLOW REQUEST
// ======================================================

export const cancelFollowRequest = async (
    userId
) => {

    const response = await api.delete(
        `/follows/request/${userId}`
    );

    return response.data;
};


// ======================================================
// ACCEPT FOLLOW REQUEST
// ======================================================

export const acceptFollowRequest = async (
    requestId
) => {

    const response = await api.patch(
        `/follows/request/${requestId}/accept`
    );

    return response.data;
};


// ======================================================
// REJECT FOLLOW REQUEST
// ======================================================

export const rejectFollowRequest = async (
    requestId
) => {

    const response = await api.delete(
        `/follows/request/${requestId}/reject`
    );

    return response.data;
};


// ======================================================
// GET FOLLOWERS
// ======================================================

export const getFollowers = async (
    userId
) => {

    const response = await api.get(
        `/follows/followers/${userId}`
    );

    return response.data;
};


// ======================================================
// GET FOLLOWING
// ======================================================

export const getFollowing = async (
    userId
) => {

    const response = await api.get(
        `/follows/following/${userId}`
    );

    return response.data;
};


// ======================================================
// GET FOLLOW REQUESTS
// ======================================================

export const getFollowRequests = async () => {

    const response = await api.get(
        "/follows/requests"
    );

    return response.data;
};


// ======================================================
// GET FOLLOW STATUS
// ======================================================

export const getFollowStatus = async (
    userId
) => {

    const response = await api.get(
        `/follows/status/${userId}`
    );

    return response.data;
};


// ======================================================
// GET FOLLOW SUGGESTIONS
// ======================================================

export const getFollowSuggestions = async () => {

    const response = await api.get(
        "/follows/suggestions/me"
    );

    return response.data;
};