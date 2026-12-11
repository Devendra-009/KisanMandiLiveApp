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

        staleTime: 0,

        refetchOnWindowFocus: true,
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

        staleTime: 30000,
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

        staleTime: 30000,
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

        queryFn:
            getFollowRequests,

        staleTime: 0,

        refetchOnWindowFocus: true,
    });
};


// ======================================================
// FOLLOW USER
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

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "following",
                ],
            });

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
// CANCEL FOLLOW REQUEST
// ======================================================

export const useCancelFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn:
            cancelFollowRequest,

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
                    "requests",
                ],
            });
        },
    });
};


// ======================================================
// ACCEPT FOLLOW REQUEST
// ======================================================

export const useAcceptFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn:
            acceptFollowRequest,

        onSuccess: (response) => {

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

            queryClient.invalidateQueries({
                queryKey: [
                    "follow",
                    "following",
                ],
            });

            const requestId =
                response?.data?.requestId;

            if (requestId) {

                queryClient.invalidateQueries({
                    queryKey: [
                        "follow",
                        "status",
                        requestId,
                    ],
                });
            }
        },
    });
};


// ======================================================
// REJECT FOLLOW REQUEST
// ======================================================

export const useRejectFollowRequest = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn:
            rejectFollowRequest,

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
// FOLLOW SUGGESTIONS
// ======================================================

export const useFollowSuggestions = () => {

    return useQuery({
        queryKey: [
            "follow",
            "suggestions",
        ],

        queryFn:
            getFollowSuggestions,

        staleTime: 30000,
    });
};