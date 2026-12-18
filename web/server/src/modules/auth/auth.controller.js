import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import generateToken from "../../utils/generateToken.js";
import User from "../user/user.model.js";

import {
  registerSchema,
  loginSchema,
} from "./auth.validation.js";

import {
  registerUserService,
  loginUserService,
  loginWithGoogleService,
} from "./auth.service.js";

// ==========================================
// COOKIE CONFIGURATION
// ==========================================

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

// ==========================================
// WEBSITE AND MOBILE AUTH RESPONSE
// ==========================================

export const sendSession = (req, res, status, message, user, version = user.sessionVersion) => {
  const token = generateToken(user._id, version);
  const mobile = req.get("X-Client-Type")?.toLowerCase() === "mobile";
  res.set("Cache-Control", "no-store");
  if (!mobile) res.cookie("token", token, cookieOptions);
  return res.status(status).json(new ApiResponse(status, message, mobile ? { user, token } : { user }));
};

// ==========================================
// REGISTER USER
// ==========================================

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const user = await registerUserService(data);

  return sendSession(req, res, 201, "User Registered Successfully", user);
});

// ==========================================
// LOGIN USER
// ==========================================

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const user = await loginUserService(data);

  const loggedIn = await User.findById(user._id).select("-password");
  return sendSession(req, res, 200, "Login Successful", loggedIn, user.sessionVersion);
});

// ==========================================
// GOOGLE LOGIN
// ==========================================

export const googleLogin = asyncHandler(async (req, res) => {
  const user = await loginWithGoogleService(req.body);

  return sendSession(req, res, 200, "Google Login Successful", user);
});

// ==========================================
// GET CURRENT USER
// ==========================================

export const getCurrentUser = asyncHandler(
  async (req, res) => {
    return res.status(200).json(
      new ApiResponse(
        200,
        "Current User",
        req.user
      )
    );
  }
);

// ==========================================
// LOGOUT USER
// ==========================================

export const logout = asyncHandler(async (_req, res) => {
  const { maxAge, ...clearCookieOptions } = cookieOptions;

  return res
    .clearCookie("token", clearCookieOptions)
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Logout Successful"
      )
    );
});