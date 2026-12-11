import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {
  createCommentService,
  getPostCommentsService,
  updateCommentService,
  deleteCommentService,
} from "./comment.service.js";

export const createComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { text, parentComment } = req.body;

  const comment = await createCommentService(
    postId,
    req.user._id,
    text,
    parentComment
  );

  return res
    .status(201)
    .json(new ApiResponse(201, "Comment added successfully", comment));
});

export const getPostComments = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const comments = await getPostCommentsService(postId, page, limit);

  return res
    .status(200)
    .json(new ApiResponse(200, "Comments fetched successfully", comments));
});

export const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { text } = req.body;

  const comment = await updateCommentService(
    commentId,
    req.user._id,
    text
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Comment updated successfully", comment));
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  await deleteCommentService(commentId, req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Comment deleted successfully"));
});