export const API = {
    AUTH: {
        LOGIN: "/auth/login",
        REGISTER: "/auth/register",
        LOGOUT: "/auth/logout",
        ME: "/auth/me",
    },

    POSTS: {
        GET_ALL: "/posts",
        CREATE: "/posts",
        UPDATE: (id) => `/posts/${id}`,
        DELETE: (id) => `/posts/${id}`,

        LIKE: (id) => `/posts/${id}/like`,
        SAVE: (id) => `/posts/${id}/save`,
    },

    COMMENTS: {
        GET: (postId) =>
            `/comments/posts/${postId}/comments`,

        CREATE: (postId) =>
            `/comments/posts/${postId}/comments`,

        DELETE: (id) =>
            `/comments/${id}`,
    },

    CROPS: {
        GET_ALL: "/crops",
    },

    MANDIS: {
        GET_ALL: "/mandis",
    },
};