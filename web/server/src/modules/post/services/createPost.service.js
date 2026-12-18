import { unlink } from "node:fs/promises";
import Crop from "../../crop/crop.model.js";
import Mandi from "../../mandi/mandi.model.js";
import ApiError from "../../../utils/ApiError.js";
import Post from "../post.model.js";
import { uploadOnCloudinary } from "../../../utils/cloudinary.js";

export const createPostService = async (data) => {
  if (!data.images?.length) throw new ApiError(400, "At least one crop image is required");
  try {
    const [crop, mandi] = await Promise.all([
      data.crop ? Crop.exists({ _id: data.crop, isActive: true }) : true,
      Mandi.exists({ _id: data.mandi, isActive: true }),
    ]);
    if (!crop || !mandi) throw new ApiError(400, "Choose an active crop and mandi.");
  } catch (error) {
    await Promise.allSettled(data.images.map(image => unlink(image.path)));
    throw error;
  }
  const uploadedImages = [];

  if (data.images?.length) {
    for (const file of data.images) {
      const result = await uploadOnCloudinary(file.path);

      uploadedImages.push({
        url: result.secure_url,
        public_id: result.public_id,
      });
    }
  }

  const post = await Post.create({
    ...data,
    images: uploadedImages,
  });

  return await Post.findById(post._id)
    .populate("farmer", "fullName profileImage")
    .populate("crop", "name nameHi")
    .populate("mandi", "name nameHi district state");
};