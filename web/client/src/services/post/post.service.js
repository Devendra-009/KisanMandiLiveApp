import api from "@/api/axios";
import { API } from "@/constants/api";

// ================= POSTS =================

export const getAllPosts = async (page = 1, limit = 12, filters = {}) => {
    const res = await api.get(API.POSTS.GET_ALL, {
        params: {
            page,
            limit,
            ...filters,
        },
    });

    return res.data;
};

export const createPost = async (formData) => {
    const res = await api.post(
        API.POSTS.CREATE,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return res.data;
};

export const updatePost = async (postId, formData) => {
    const res = await api.put(
        API.POSTS.UPDATE(postId),
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return res.data;
};

export const deletePost = async (postId) => {
    const res = await api.delete(
        API.POSTS.DELETE(postId)
    );

    return res.data;
};

// ================= LIKE =================

export const likePost = async (postId) => {
    const res = await api.post(
        API.POSTS.LIKE(postId)
    );

    return res.data;
};

export const unlikePost = async (postId) => {
    const res = await api.delete(
        API.POSTS.LIKE(postId)
    );

    return res.data;
};

// ================= SAVE =================

export const savePost = async (postId) => {
    const res = await api.post(
        API.POSTS.SAVE(postId)
    );

    return res.data;
};

export const unsavePost = async (postId) => {
    const res = await api.delete(
        API.POSTS.SAVE(postId)
    );

    return res.data;
};