import { unlink } from "node:fs/promises";
import asyncHandler from "../../utils/asyncHandler.js";
import mongoose from "mongoose";
import Post from "./post.model.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";

import { createPostSchema, updatePostSchema } from "./post.validation.js";

import { createPostService } from "./services/createPost.service.js";
import { updatePostService } from "./services/updatePost.service.js";
import { deletePostService } from "./services/deletePost.service.js";

import { getAllPostsService } from "./services/feed.service.js";

import {
    likePostService,
    unlikePostService,
    getPostLikesService,
} from "./services/like.service.js";

import {
    savePostService,
    unsavePostService,
    getSavedPostsService,
} from "./services/save.service.js";

// ================= CREATE POST =================

export const createPost = asyncHandler(async (req, res) => {
    const imageFiles = req.files || [];
    try {
        const validatedData = createPostSchema.parse(req.body);
        const post = await createPostService({ ...validatedData, images: imageFiles, farmer: req.user._id });
        res.status(201).json(new ApiResponse(201, "Post Created Successfully", post));
    } finally {
        await Promise.allSettled(imageFiles.map(file => unlink(file.path)));
    }
});

// ================= GET ALL POSTS =================

export const getAllPosts = asyncHandler(async (req, res) => {
    const posts = await getAllPostsService(req.query);

    res.status(200).json(
        new ApiResponse(
            200,
            "Posts fetched successfully",
            posts
        )
    );
});

export const getPostById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid post ID");
    const post = await Post.findOne({ _id: id, isActive: true, moderationStatus: "approved" }).select("-moderationNote")
        .populate("farmer", "fullName profileImage role isVerifiedFarmer")
        .populate("crop", "name nameHi category image")
        .populate("mandi", "name nameHi district state address");
    if (!post) throw new ApiError(404, "Post not found");
    res.json(new ApiResponse(200, "Post fetched successfully", post));
});

// ================= UPDATE POST =================

export const updatePost = asyncHandler(async (req, res) => {
    try {
        const validatedData = updatePostSchema.parse(req.body);

        const post = await updatePostService(
            req.params.id,
            req.user._id,
            validatedData
        );

        res.status(200).json(
            new ApiResponse(
                200,
                "Post updated successfully",
                post
            )
        );
    } finally {
        await Promise.allSettled((req.files || []).map(file => unlink(file.path)));
    }
});

// ================= DELETE POST =================

export const deletePost = asyncHandler(async (req, res) => {
    await deletePostService(
        req.params.id,
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Post deleted successfully"
        )
    );
});

// ================= LIKE =================

export const likePost = asyncHandler(async (req, res) => {
    const post = await likePostService(
        req.params.postId,
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Post liked successfully",
            post
        )
    );
});

// ================= UNLIKE =================

export const unlikePost = asyncHandler(async (req, res) => {
    const post = await unlikePostService(
        req.params.postId,
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Post unliked successfully",
            post
        )
    );
});

// ================= GET POST LIKES =================

export const getPostLikes = asyncHandler(async (req, res) => {
    const users = await getPostLikesService(
        req.params.postId
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Likes fetched successfully",
            users
        )
    );
});

// ================= SAVE POST =================

export const savePost = asyncHandler(async (req, res) => {
    const posts = await savePostService(
        req.params.postId,
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Post saved successfully",
            posts
        )
    );
});

// ================= UNSAVE POST =================

export const unsavePost = asyncHandler(async (req, res) => {
    const posts = await unsavePostService(
        req.params.postId,
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Post unsaved successfully",
            posts
        )
    );
});

// ================= SAVED POSTS =================

export const getSavedPosts = asyncHandler(async (req, res) => {
    const posts = await getSavedPostsService(
        req.user._id
    );

    res.status(200).json(
        new ApiResponse(
            200,
            "Saved posts fetched successfully",
            posts
        )
    );
});
export const getMyPosts = asyncHandler(async (req, res) => {
    const page = Math.min(1000, Math.max(1, Math.floor(Number(req.query.page)) || 1));
    const size = 20;
    const posts = await Post.find({ farmer: req.user._id, isActive: true }).select("-moderationNote")
        .populate("crop", "name nameHi").populate("mandi", "name nameHi")
        .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * size).limit(size + 1).lean();
    res.json(new ApiResponse(200, "Your posts", { posts: posts.slice(0, size), nextPage: posts.length > size && page < 1000 ? page + 1 : undefined }));
});
