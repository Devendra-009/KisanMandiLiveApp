import express from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import upload from "../../middleware/upload.middleware.js";

import {
    createPost,
    getAllPosts,
    getPostById,
    getMyPosts,
    updatePost,
    deletePost,
    likePost,
    unlikePost,
    getPostLikes,
    savePost,
    unsavePost,
    getSavedPosts,
} from "./post.controller.js";

const router = express.Router();

router.get("/", getAllPosts);

router.get("/mine", authMiddleware, getMyPosts);
router.get("/:id", getPostById);

router.post(
    "/",
    authMiddleware,
    upload.array("images", 5),
    createPost
);

router.put(
    "/:id",
    authMiddleware,
    upload.array("images", 5),
    updatePost
);
router.post(
  "/:postId/like",
  authMiddleware,
  likePost
);
router.delete(
  "/:postId/like",
  authMiddleware,
  unlikePost
);

router.get(
  "/:postId/likes",
  getPostLikes
);
router.post(
    "/:postId/save",
    authMiddleware,
    savePost
);

router.delete(
    "/:postId/save",
    authMiddleware,
    unsavePost
);

router.get(
    "/saved/me",
    authMiddleware,
    getSavedPosts
);

router.delete("/:id", authMiddleware, deletePost);

export default router;