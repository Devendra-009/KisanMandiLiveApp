import Post from "../post.model.js";
import ApiError from "../../../utils/ApiError.js";
import { createNotificationService } from "../../notification/notification.service.js";


export const likePostService = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post || !post.isActive) {
    throw new ApiError(404, "Post not found");
  }

  const alreadyLiked = post.likes.some(
    (id) => id.toString() === userId.toString()
  );

  if (alreadyLiked) {
    throw new ApiError(400, "Post already liked");
  }

  post.likes.push(userId);
  post.likesCount = post.likes.length;

  await post.save();

  await createNotificationService({
    sender: userId,
    recipient: post.farmer,
    type: "like",
    title: "New Like",
    message: "liked your post",
    post: post._id,
});

  return post;
};

export const unlikePostService = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post || !post.isActive) {
    throw new ApiError(404, "Post not found");
  }

  post.likes = post.likes.filter(
    (id) => id.toString() !== userId.toString()
  );

  post.likesCount = post.likes.length;

  await post.save();

  return post;
};

export const getPostLikesService = async (postId) => {
  const post = await Post.findById(postId).populate(
    "likes",
    "firstName lastName userName profileImage"
  );

  if (!post || !post.isActive) {
    throw new ApiError(404, "Post not found");
  }

  return post.likes;
};