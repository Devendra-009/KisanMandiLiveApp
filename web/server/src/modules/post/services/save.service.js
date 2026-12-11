import User from "../../user/user.model.js";
import Post from "../post.model.js";
import ApiError from "../../../utils/ApiError.js";

export const savePostService = async (postId, userId) => {
  const post = await Post.findById(postId);

  if (!post || !post.isActive) {
    throw new ApiError(404, "Post not found");
  }

  const user = await User.findById(userId);

  const alreadySaved = user.savedPosts.some(
    (id) => id.toString() === postId.toString()
  );

  if (alreadySaved) {
    throw new ApiError(400, "Post already saved");
  }

  user.savedPosts.push(postId);

  await user.save();

  return await user.populate({
    path: "savedPosts",
    populate: [
      {
        path: "farmer",
        select: "firstName lastName userName profileImage",
      },
      {
        path: "crop",
      },
      {
        path: "mandi",
      },
    ],
  });
};

export const unsavePostService = async (postId, userId) => {
  const user = await User.findById(userId);

  user.savedPosts = user.savedPosts.filter(
    (id) => id.toString() !== postId.toString()
  );

  await user.save();

  return await user.populate({
    path: "savedPosts",
    populate: [
      {
        path: "farmer",
        select: "firstName lastName userName profileImage",
      },
      {
        path: "crop",
      },
      {
        path: "mandi",
      },
    ],
  });
};

export const getSavedPostsService = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "savedPosts",
    populate: [
      {
        path: "farmer",
        select: "firstName lastName userName profileImage",
      },
      {
        path: "crop",
      },
      {
        path: "mandi",
      },
    ],
  });

  return user.savedPosts;
};