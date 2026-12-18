import Post from "../post.model.js";
import Crop from "../../crop/crop.model.js";
import Mandi from "../../mandi/mandi.model.js";
import User from "../../user/user.model.js";
import ApiError from "../../../utils/ApiError.js";

function parseDate(value) {
  const date = new Date(typeof value === "string" ? value : NaN);
  if (!Number.isFinite(date.getTime())) throw new ApiError(400, "Invalid post date filter");
  return date;
}

export const getAllPostsService = async ({
  page = 1, limit = 12, crop, category, mandi, minPrice, maxPrice,
  search, sort = "latest", createdFrom, createdBefore,
}) => {
  const query = { isActive: true, moderationStatus: "approved" };
  if (crop) query.crop = crop;
  if (mandi) query.mandi = mandi;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (createdFrom || createdBefore) {
    query.createdAt = {};
    if (createdFrom) query.createdAt.$gte = parseDate(createdFrom);
    if (createdBefore) query.createdAt.$lt = parseDate(createdBefore);
    if (query.createdAt.$gte >= query.createdAt.$lt) throw new ApiError(400, "Invalid post date range");
  }
  if (category) {
    const cropIds = await Crop.find({ category, isActive: true }).distinct("_id");
    query.crop = { $in: cropIds };
  }
  const term = typeof search === "string" ? search.trim().slice(0, 80) : "";
  if (term) {
    const literalTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(literalTerm, "i");
    const [crops, mandis, authors] = await Promise.all([
      Crop.find({ $or: [{ name: regex }, { nameHi: regex }], isActive: true }).distinct("_id"),
      Mandi.find({ $or: [{ name: regex }, { nameHi: regex }, { district: regex }, { state: regex }], isActive: true }).distinct("_id"),
      User.find({ fullName: regex, isActive: true, isBlocked: false }).distinct("_id"),
    ]);
    query.$or = [{ description: regex }, { crop: { $in: crops } }, { mandi: { $in: mandis } }, { farmer: { $in: authors } }];
  }

  const sorts = {
    latest: { createdAt: -1 }, priceLow: { price: 1, createdAt: -1 },
    priceHigh: { price: -1, createdAt: -1 }, trending: { likesCount: -1, commentsCount: -1, createdAt: -1 },
  };
  const pageNumber = Math.max(1, Math.floor(Number(page)) || 1);
  const pageSize = Math.min(100, Math.max(1, Math.floor(Number(limit)) || 12));
  const sortQuery = Object.hasOwn(sorts, sort) ? sorts[sort] : sorts.latest;
  const [posts, totalPosts] = await Promise.all([
    Post.find(query).select("-moderationNote")
      .populate("farmer", "fullName profileImage role isVerifiedFarmer")
      .populate("crop", "name nameHi category image")
      .populate("mandi", "name nameHi district state address")
      .sort({ ...sortQuery, _id: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
    Post.countDocuments(query),
  ]);
  return { posts, pagination: { currentPage: pageNumber, totalPages: Math.ceil(totalPosts / pageSize), totalPosts, limit: pageSize } };
};
