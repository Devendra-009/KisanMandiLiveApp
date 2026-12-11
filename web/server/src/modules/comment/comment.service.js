import Comment from "./comment.model.js";
import Post from "../post/post.model.js";
import ApiError from "../../utils/ApiError.js";
import { createNotificationService } from "../notification/notification.service.js";


export const createCommentService = async (
  postId,
  userId,
  text,
  parentComment = null
) => {
  const post = await Post.findById(postId);

  if (!post || !post.isActive) {
    throw new ApiError(404, "Post not found");
  }

  const comment = await Comment.create({
    post: postId,
    user: userId,
    parentComment,
    text,
});

  post.commentsCount += 1;
  await post.save();

  await createNotificationService({
    sender: userId,
    receiver: post.farmer,
    type: "COMMENT",
    post: post._id,
    comment: comment._id,
  });

  return await Comment.findById(comment._id)
    .populate("user", "fullName profileImage");
};

export const getPostCommentsService = async (
  postId,
  page = 1,
  limit = 10
) => {
  const skip = (page - 1) * limit;

  const comments = await Comment.find({
    post: postId,
    parentComment: null,
    isDeleted: false,
  })
    .populate("user", "fullName firstName lastName userName profileImage")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return comments;
};

export const updateCommentService = async (
  commentId,
  userId,
  text
) => {
  const comment = await Comment.findById(commentId);

  if (!comment || comment.isDeleted) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.user.toString() !== userId.toString()) {
    throw new ApiError(403, "Unauthorized");
  }

  comment.text = text;
  comment.isEdited = true;

  await comment.save();

  return comment.populate("user", "fullName firstName lastName userName profileImage");
};

export const deleteCommentService = async (
  commentId,
  userId
) => {
  const comment = await Comment.findById(commentId);

  if (!comment || comment.isDeleted) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.user.toString() !== userId.toString()) {
    throw new ApiError(403, "Unauthorized");
  }

  comment.isDeleted = true;

  await comment.save();

  await Post.findByIdAndUpdate(comment.post, {
    $inc: { commentsCount: -1 },
  });

  return;
};