import express from "express";

import authMiddleware from "../../middleware/auth.middleware.js";

import {
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
} from "./comment.controller.js";

const router = express.Router();

router.post(
  "/posts/:postId/comments",
  authMiddleware,
  createComment
);

router.get(
  "/posts/:postId/comments",
  getPostComments
);

router.put(
  "/:commentId",
  authMiddleware,
  updateComment
);

router.delete(
  "/:commentId",
  authMiddleware,
  deleteComment
);

export default router;