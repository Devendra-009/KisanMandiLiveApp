import Post from "../post.model.js";
import ApiError from "../../../utils/ApiError.js";

export const deletePostService = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  if (post.farmer.toString() !== userId.toString()) {
    throw new ApiError(
      403,
      "You are not allowed to delete this post"
    );
  }

  post.isActive = false;

  await post.save();
};