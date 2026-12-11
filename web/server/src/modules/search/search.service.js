import User from "../user/user.model.js";
import Crop from "../crop/crop.model.js";
import Mandi from "../mandi/mandi.model.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const searchService = async ({ q = "", type = "all" }) => {
  const keyword = String(q).trim().slice(0, 80);
  if (!keyword) return { farmers: [], crops: [], mandis: [] };

  const regex = new RegExp(escapeRegex(keyword), "i");
  const result = { farmers: [], crops: [], mandis: [] };

  if (type === "all" || type === "farmer") {
    result.farmers = await User.find({
      $or: [
        { fullName: regex },
        { village: regex },
        { district: regex },
        { state: regex },
      ],
      isActive: true,
      isBlocked: false,
    })
      .select("fullName profileImage village district state role isVerifiedFarmer")
      .limit(20)
      .lean();
  }

  if (type === "all" || type === "crop") {
    result.crops = await Crop.find({ $or: [{ name: regex }, { nameHi: regex }], isActive: true })
      .limit(20)
      .lean();
  }

  if (type === "all" || type === "mandi") {
    result.mandis = await Mandi.find({
      $or: [{ name: regex }, { nameHi: regex }, { district: regex }, { state: regex }],
      isActive: true,
    })
      .limit(20)
      .lean();
  }

  return result;
};
