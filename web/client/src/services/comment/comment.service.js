import api from "@/api/axios";

export const getComments = async (postId) => {
    const res = await api.get(
        `/comments/posts/${postId}/comments`
    );

    return res.data;
};

export const createComment = async ({
    postId,
    text,
}) => {

    const res = await api.post(
        `/comments/posts/${postId}/comments`,
        {
            text,
        }
    );

    return res.data;
};

export const deleteComment = async (
    commentId
) => {

    const res = await api.delete(
        `/comments/${commentId}`
    );

    return res.data;
};