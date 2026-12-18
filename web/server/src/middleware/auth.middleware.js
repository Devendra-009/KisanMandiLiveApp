import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const authMiddleware = asyncHandler(async (req, _res, next) => {
  const bearerToken = req.header("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  const token = bearerToken || req.cookies?.token;

  if (!token) throw new ApiError(401, "Unauthorized");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Session expired. Please login again.");
    }
    throw new ApiError(401, "Invalid session. Please login again.");
  }

  if (typeof decoded?.id !== "string" || !/^[a-f0-9]{24}$/i.test(decoded.id) || !Number.isFinite(decoded.exp)) throw new ApiError(401, "Invalid authentication token.");

  const user = await User.findById(decoded.id).select("-password");
  if (!user || (decoded.v ?? 0) !== (user.sessionVersion ?? 0)) throw new ApiError(401, "Invalid or expired session.");
  if (user.isBlocked || user.isActive === false) {
    throw new ApiError(403, "Your account has been blocked by the administrator.");
  }

  req.user = user;
  next();
});

export default authMiddleware;
