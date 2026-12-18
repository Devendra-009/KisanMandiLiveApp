import { verifyGoogleIdentity } from "./googleIdentity.js";
import crypto from "crypto";
import User from "../user/user.model.js";
import ApiError from "../../utils/ApiError.js";

export const registerUserService = async (data) => {
  const normalizedPhone = data.phone?.trim() || undefined;
  const normalizedEmail = data.email?.trim().toLowerCase() || undefined;

  if (normalizedPhone) {
    const existingPhone = await User.findOne({ phone: normalizedPhone });
    if (existingPhone) throw new ApiError(409, "Phone number already exists");
  }

  if (normalizedEmail) {
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) throw new ApiError(409, "Email already exists");
  }

  const role = "farmer";

  const user = await User.create({
    ...data,
    phone: normalizedPhone,
    email: normalizedEmail,
    role,
    authProvider: "local",
    language: data.language || "English",
  });

  return User.findById(user._id).select("-password");
};

export const loginUserService = async ({ identifier, password }) => {
  const value = identifier?.trim();
  const isEmail = value?.includes("@");
  const user = await User.findOne(isEmail ? { email: value.toLowerCase() } : { phone: value }).select("+password");

  if (!user) throw new ApiError(401, "Invalid email/phone or password");
  if (!user.password) throw new ApiError(401, "This account uses Google sign-in");
  if (!(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email/phone or password");
  }
  if (user.isBlocked || user.isActive === false) {
    throw new ApiError(403, "Your account has been blocked by the administrator.");
  }

  return user;
};

export const loginWithGoogleService = async ({ credential }, { nonce, audience } = {}) => {
  const clientIds = [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_MOBILE_CLIENT_IDS]
    .filter(Boolean).flatMap((value) => value.split(",").map((id) => id.trim()).filter(Boolean));
  if (!clientIds.length) throw new ApiError(500, "GOOGLE_CLIENT_ID is missing in server/.env");
  if (typeof credential !== "string" || credential.length > 8192 || !credential) throw new ApiError(400, "Google credential is required");

  const payload = await verifyGoogleIdentity(credential, audience || clientIds, nonce);

  if (!payload.sub || !payload.email) {
    throw new ApiError(401, "Google account information is incomplete");
  }

  if (payload.email_verified !== true && payload.email_verified !== "true") {
    throw new ApiError(401, "Google email is not verified");
  }

  const googleId = payload.sub;
  const email = payload.email.trim().toLowerCase();
  const safeRole = "farmer";

  let user = await User.findOne({ googleId });
  if (user?.isBlocked || user?.isActive === false) throw new ApiError(403, "Account unavailable");
  if (!user && await User.exists({ email })) {
    throw new ApiError(409, "Use the original sign-in method for this account.");
  }

  if (!user) {
    user = await User.create({
      fullName: payload.name || email.split("@")[0],
      email,
      profileImage: payload.picture || "",
      authProvider: "google",
      googleId,
      role: safeRole,
      language: "English",
      // Internal password; Google users don't use it for authentication.
      password: crypto.randomBytes(32).toString("hex"),
    });
  } else {
    user.googleId = googleId;
    user.authProvider = "google";
    if (!user.profileImage && payload.picture) user.profileImage = payload.picture;
    if (!user.fullName && payload.name) user.fullName = payload.name;
    await user.save();
  }

  if (user.isBlocked || user.isActive === false) {
    throw new ApiError(403, "Your account has been blocked by the administrator.");
  }

  return User.findById(user._id).select("-password");
};
