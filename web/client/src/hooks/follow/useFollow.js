import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    followUser,
    unfollowUser,
    cancelFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    getFollowers,
    getFollowing,
    getFollowRequests,
    getFollowStatus,
    getFollowSuggestions,
} from "@/services/follow/follow.service";


// ======================================================
// FOLLOW STATUS
// ======================================================

export const useFollowStatus = (userId) => {

    return useQuery({

        queryKey: [
            "follow",
            "status",
            userId,
        ],

        queryFn: () =>
            getFollowStatus(userId),

        enabled: !!userId,

    });
};


// ======================================================
// FOLLOWERS
// ======================================================

export const useFollowers = (userId) => {

    return useQuery({

        queryKey: [
            "follow",
            "followers",
            userId,
        ],

        queryFn: () =>
            getFollowers(userId),

        enabled: !!userId,

    });
};


// ======================================================
// FOLLOWING
// ======================================================

export const useFollowing = (userId) => {

    return useQuery({

        queryKey: [
            "follow",
            "following",
            userId,
        ],

        queryFn: () =>
            getFollowing(userId),

        enabled: !!userId,

    });
};


// ======================================================
// FOLLOW REQUESTS
// ======================================================

export const useFollowRequests = () => {

    return useQuery({

        queryKey: [
            "follow",
            "requests",
        ],

        queryFn: getFollowRequests,

    });
};


// ======================================================
// SEND FOLLOW
// ======================================================

export const useFollowUser = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn: followUser,

        onSuccess: (_, userId) => {

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "status",
                    userId,
                ],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "followers",
                ],
            });

        },

    });
};


// ======================================================
// UNFOLLOW
// ======================================================

export const useUnfollowUser = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn: unfollowUser,

        onSuccess: (_, userId) => {

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "status",
                    userId,
                ],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "followers",
                ],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "following",
                ],
            });

        },

    });
};


// ======================================================
// CANCEL REQUEST
// ======================================================

export const useCancelFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn: cancelFollowRequest,

        onSuccess: (_, userId) => {

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "status",
                    userId,
                ],
            });

        },

    });
};


// ======================================================
// ACCEPT REQUEST
// ======================================================

export const useAcceptFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn: acceptFollowRequest,

        onSuccess: () => {

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "requests",
                ],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "followers",
                ],
            });

        },

    });
};


// ======================================================
// REJECT REQUEST
// ======================================================

export const useRejectFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn: rejectFollowRequest,

        onSuccess: () => {

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "requests",
                ],
            });

        },

    });
};


// ======================================================
// SUGGESTIONS
// ======================================================

export const useFollowSuggestions = () => {

    return useQuery({

        queryKey: [
            "follow",
            "suggestions",
        ],

        queryFn: getFollowSuggestions,

    });
};