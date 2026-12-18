import { Expo } from "expo-server-sdk";
import DeviceToken from "./deviceToken.model.js";
import User from "../user/user.model.js";

const expo = new Expo(
  process.env.EXPO_ACCESS_TOKEN
    ? { accessToken: process.env.EXPO_ACCESS_TOKEN }
    : {}
);

export const sendPushNotification = async ({
  recipient,
  title,
  message,
  data = {},
}) => {
  try {
    if (!recipient) return;

    const user = await User.findById(recipient)
      .select("isActive isBlocked")
      .lean();

    if (!user || !user.isActive || user.isBlocked) {
      return;
    }

    const devices = await DeviceToken.find({
      user: recipient,
      isActive: true,
    }).lean();

    if (!devices.length) return;

    const messages = devices
      .filter((device) =>
        Expo.isExpoPushToken(device.token)
      )
      .map((device) => ({
        to: device.token,
        sound: "default",
        title: String(title || "KisanMandi Live").slice(0, 100),
        body: String(message || "").slice(0, 200),
        data,
        priority: "high",
        channelId: "default",
      }));

    const chunks =
      expo.chunkPushNotifications(messages);

    for (const chunk of chunks) {
      try {
        const tickets =
          await expo.sendPushNotificationsAsync(chunk);

        for (let i = 0; i < tickets.length; i++) {
          const ticket = tickets[i];

          if (
            ticket.status === "error" &&
            ticket.details?.error === "DeviceNotRegistered"
          ) {
            await DeviceToken.updateOne(
              { token: chunk[i].to, user: recipient },
              { $set: { isActive: false } }
            );
          }
        }
      } catch (error) {
        console.error(
          "Push notification delivery failed:",
          error.name
        );
      }
    }
  } catch (error) {
    console.error(
      "Push notification service failed:",
      error.name
    );
  }
};