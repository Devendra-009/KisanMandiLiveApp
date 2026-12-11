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

  const role = ["farmer", "buyer"].includes(data.role) ? data.role : "buyer";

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
  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been blocked by the administrator.");
  }

  return user;
};

export const loginWithGoogleService = async ({ credential, role = "buyer" }) => {
  const clientIds = [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_MOBILE_CLIENT_IDS]
    .filter(Boolean).flatMap((value) => value.split(",").map((id) => id.trim()).filter(Boolean));
  if (!clientIds.length) throw new ApiError(500, "GOOGLE_CLIENT_ID is missing in server/.env");
  if (!credential) throw new ApiError(400, "Google credential is required");

  let payload;

  try {
    const response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Google token verification failed:", body);
      throw new Error("Google token rejected");
    }
    payload = body;
  } catch (error) {
    console.error("Google verification error:", error.message);
    throw new ApiError(401, "Invalid Google credential");
  }

  if (!clientIds.includes(payload.aud)) {
    throw new ApiError(401, "Google Client ID does not match");
  }

  if (!payload.sub || !payload.email) {
    throw new ApiError(401, "Google account information is incomplete");
  }

  if (payload.email_verified !== true && payload.email_verified !== "true") {
    throw new ApiError(401, "Google email is not verified");
  }

  const googleId = payload.sub;
  const email = payload.email.trim().toLowerCase();
  const safeRole = ["farmer", "buyer"].includes(role) ? role : "buyer";

  let user = await User.findOne({ googleId });
  if (!user) user = await User.findOne({ email });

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

  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been blocked by the administrator.");
  }

  return User.findById(user._id).select("-password");
};
