import Post from "../post.model.js";
import ApiError from "../../../utils/ApiError.js";

export const updatePostService = async (
  postId,
  userId,
  updateData
) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  if (post.farmer.toString() !== userId.toString()) {
    throw new ApiError(
      403,
      "You are not allowed to update this post"
    );
  }

  Object.assign(post, updateData);

  await post.save();

  return await Post.findById(post._id)
    .populate("farmer", "fullName profileImage")
    .populate("crop", "name")
    .populate("mandi", "name district state");
};