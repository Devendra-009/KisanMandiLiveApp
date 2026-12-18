import { Expo } from "expo-server-sdk";
import DeviceToken from "./deviceToken.model.js";

export const registerDevice = async (req, res, next) => {
  try {
    const { token, platform } = req.body;

    if (
      typeof token !== "string" ||
      token.length > 512 ||
      !Expo.isExpoPushToken(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid push notification token",
      });
    }

    if (!["android", "ios"].includes(platform)) {
      return res.status(400).json({
        success: false,
        message: "Invalid device platform",
      });
    }

    await DeviceToken.findOneAndUpdate(
      { token },
      {
        $set: {
          user: req.user._id,
          platform,
          isActive: true,
          lastUsedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Device registered successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const unregisterDevice = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (
      typeof token !== "string" ||
      !Expo.isExpoPushToken(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid device token",
      });
    }

    await DeviceToken.deleteOne({
      token,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Device unregistered successfully",
    });
  } catch (error) {
    next(error);
  }
};